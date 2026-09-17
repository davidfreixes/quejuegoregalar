import { useInfiniteQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import axios, { AxiosError } from 'axios';
import { Product } from '@client/chat/components/product-carousel';
import type { ExtendedProductFilters } from '@lib/utils/product-filters';
// import type: sin él, este hook de cliente importaría el handler de la API
// route completo, con Supabase y el catálogo dentro.
import type {
    FilteredProductsRequest,
    FilteredProductsResponse,
} from '@pages/api/products/filtered';
import {
    deduplicateProducts,
    getStableProductId,
} from '@lib/utils/deduplicate-products';
import { getProductKey } from '@lib/utils/product-key';

interface UseGetFilteredProductsParams {
    chatPreferences?: Record<string, string[]>;
    filters?: ExtendedProductFilters;
    sortBy?: 'rating' | 'price';
    sortOrder?: 'asc' | 'desc';
    enabled?: boolean;
    initialLimit?: number; // First page size (default: 10)
    pageSize?: number; // Subsequent page size (default: 5)
    /**
     * Claves de los productos que la página ya muestra por su cuenta (los que
     * llegan del chat por sessionStorage). Se excluyen en el servidor para que
     * cada página traiga productos nuevos de verdad.
     */
    initialExcludeKeys?: string[];
}

/**
 * Lo que se pasa de una página a la siguiente.
 *
 * Antes era un offset numérico, y con él "cargar más" pedía N POSICIONES del
 * listado, no N productos nuevos: los que ya estaban en pantalla se caían al
 * deduplicar en el cliente y la tanda llegaba a medias -a veces con una sola
 * tarjeta-. Pasando las claves ya vistas, la exclusión hace de cursor y cada
 * tanda sale completa.
 */
interface ParametroDePagina {
    exclude: string[];
    limit: number;
}

interface UseGetFilteredProductsResult {
    products: Product[];
    isLoading: boolean;
    isFetchingNextPage: boolean;
    hasNextPage: boolean;
    fetchNextPage: () => void;
    error: Error | null;
    total: number | undefined;
}

const fetchFilteredProducts = async (
    params: FilteredProductsRequest
): Promise<FilteredProductsResponse> => {
    const response = await axios.post<FilteredProductsResponse>(
        '/api/products/filtered',
        params
    );
    return response.data;
};

export const useGetFilteredProducts = (
    params: UseGetFilteredProductsParams = {}
): UseGetFilteredProductsResult => {
    const {
        chatPreferences = {},
        filters = {},
        sortBy = 'rating',
        sortOrder = 'desc',
        enabled = true,
        initialLimit = 10,
        pageSize = 5,
        initialExcludeKeys = [],
    } = params;

    // Serializado para que la identidad del array no dispare peticiones nuevas
    // en cada render de la página.
    const excluidasIniciales = useMemo(
        () => initialExcludeKeys,
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [JSON.stringify(initialExcludeKeys)]
    );

    const {
        data,
        isLoading,
        isFetchingNextPage,
        hasNextPage,
        fetchNextPage,
        error,
    } = useInfiniteQuery<FilteredProductsResponse, AxiosError>({
        queryKey: [
            'filtered-products',
            JSON.stringify(chatPreferences), // Serialize for stable key
            JSON.stringify(filters), // Serialize for stable key
            sortBy,
            sortOrder,
        ],
        initialPageParam: {
            exclude: excluidasIniciales,
            limit: initialLimit,
        } as ParametroDePagina,
        queryFn: ({ pageParam }) => {
            const { exclude, limit } = pageParam as ParametroDePagina;

            // Always pass both chatPreferences and filters, even if empty
            const requestParams = {
                limit,
                excludeKeys: exclude,
                filters: filters || {},
                chatPreferences: chatPreferences || {},
                sortBy,
                sortOrder,
            };

            // Debug: Log request parameters to verify they're being passed correctly
            if (process.env.NODE_ENV === 'development') {
                console.log('[useGetFilteredProducts] Fetching products with params:', {
                    limit: requestParams.limit,
                    excluidos: exclude.length,
                    hasChatPreferences: Object.keys(requestParams.chatPreferences).length > 0,
                    hasFilters: Object.keys(requestParams.filters).length > 0,
                    chatPreferencesKeys: Object.keys(requestParams.chatPreferences),
                    filtersKeys: Object.keys(requestParams.filters),
                });
            }

            return fetchFilteredProducts(requestParams);
        },
        getNextPageParam: (lastPage, allPages): ParametroDePagina | undefined => {
            if (!lastPage.success || !lastPage.hasMore) {
                return undefined;
            }

            // La siguiente página excluye todo lo ya servido: lo que la página
            // traía de partida más lo de todas las páginas pedidas hasta ahora.
            // Así el servidor siempre puede devolver `pageSize` productos que el
            // usuario no ha visto, en vez de `pageSize` posiciones de las que
            // algunas se caerán al deduplicar.
            const yaServidas = allPages.flatMap((page) =>
                (page.products || []).map((p) => getProductKey(p))
            );

            return {
                exclude: [...excluidasIniciales, ...yaServidas],
                limit: pageSize,
            };
        },
        enabled,
        staleTime: 5 * 60 * 1000, // 5 minutes
    });

    // Flatten all pages into a single products array and deduplicate.
    // Memoizado: sin useMemo este .map() se reevaluaba en cada render y devolvía
    // objetos nuevos, forzando a React a remontar todas las tarjetas.
    const allProductsRaw = useMemo(() =>
        data?.pages
            .flatMap((page) => page.products || [])
            .map((p: any, index: number) => {
                // Ensure amazonUrl is valid
                let amazonUrl = p.amazonUrl;
                if (!amazonUrl || !amazonUrl.startsWith('http')) {
                    if (p.asin) {
                        amazonUrl = `https://www.amazon.es/dp/${p.asin}`;
                    } else {
                        amazonUrl = `https://www.amazon.es/s?k=${encodeURIComponent(
                            p.title || p.gameName || 'juego de mesa'
                        )}`;
                    }
                }

                return {
                    id: getStableProductId(p, index),
                    title: p.title || p.gameName || 'Producto sin título',
                    price: p.price,
                    imageUrl: p.imageUrl,
                    amazonUrl: amazonUrl,
                    delivery: p.delivery || 'Entrega rápida',
                    asin: p.asin,
                    gameName: p.gameName,
                    rankingInfo: p.rankingInfo,
                };
            }) || [], [data?.pages]);

    // Deduplicate products to avoid showing the same product multiple times
    const products: Product[] = useMemo(
        () => deduplicateProducts(allProductsRaw),
        [allProductsRaw]
    );

    // Check if there are actually more products available
    // This considers both the API response and whether we have duplicates
    const lastPage = data?.pages && data.pages.length > 0 ? data.pages[data.pages.length - 1] : null;
    const actualHasNextPage = lastPage?.hasMore === true;

    // Debug: Log pagination info
    if (process.env.NODE_ENV === 'development' && data?.pages) {
        console.log('[useGetFilteredProducts] Pagination info:', {
            totalPages: data.pages.length,
            lastPageHasMore: lastPage?.hasMore,
            lastPageTotal: lastPage?.total,
            lastPageProductsCount: lastPage?.products?.length,
            tanstackHasNextPage: hasNextPage,
            actualHasNextPage,
            totalProductsLoaded: allProductsRaw.length,
            uniqueProductsLoaded: products.length,
        });
    }

    return {
        products,
        isLoading,
        isFetchingNextPage,
        hasNextPage: actualHasNextPage ?? false,
        fetchNextPage,
        error: error ? (error as Error) : null,
        total: data?.pages[0]?.total,
    };
};
