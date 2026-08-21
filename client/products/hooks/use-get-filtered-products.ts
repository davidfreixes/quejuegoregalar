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

interface UseGetFilteredProductsParams {
    chatPreferences?: Record<string, string[]>;
    filters?: ExtendedProductFilters;
    sortBy?: 'rank' | 'rating' | 'price' | 'year';
    sortOrder?: 'asc' | 'desc';
    enabled?: boolean;
    initialLimit?: number; // First page size (default: 10)
    pageSize?: number; // Subsequent page size (default: 5)
    initialOffset?: number; // Starting offset if products are already loaded (default: 0)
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
    params: FilteredProductsRequest & { pageParam?: number }
): Promise<FilteredProductsResponse> => {
    const { pageParam = 0, ...restParams } = params;
    const response = await axios.post<FilteredProductsResponse>(
        '/api/products/filtered',
        {
            ...restParams,
            offset: pageParam,
        }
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
        initialOffset = 0,
    } = params;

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
        initialPageParam: initialOffset, // Required in React Query v5+
        queryFn: ({ pageParam }) => {
            // pageParam is the offset to use (starts at initialOffset)
            const actualOffset = pageParam as number;

            // First page uses initialLimit, subsequent pages use pageSize
            // But if we're starting from initialOffset, the first "page" should use pageSize
            const limit = (pageParam === initialOffset && initialOffset === 0) ? initialLimit : pageSize;

            // Always pass both chatPreferences and filters, even if empty
            const requestParams = {
                offset: actualOffset,
                limit,
                filters: filters || {},
                chatPreferences: chatPreferences || {},
                sortBy,
                sortOrder,
            };

            // Debug: Log request parameters to verify they're being passed correctly
            if (process.env.NODE_ENV === 'development') {
                console.log('[useGetFilteredProducts] Fetching products with params:', {
                    pageParam,
                    initialOffset,
                    actualOffset: requestParams.offset,
                    limit: requestParams.limit,
                    hasChatPreferences: Object.keys(requestParams.chatPreferences).length > 0,
                    hasFilters: Object.keys(requestParams.filters).length > 0,
                    chatPreferencesKeys: Object.keys(requestParams.chatPreferences),
                    filtersKeys: Object.keys(requestParams.filters),
                });
            }

            return fetchFilteredProducts(requestParams);
        },
        getNextPageParam: (lastPage, allPages) => {
            if (!lastPage.success || !lastPage.hasMore) {
                return undefined;
            }

            // Calculate total products loaded so far (before deduplication)
            // The API uses offset based on total products in the filtered list
            const totalLoaded = allPages.reduce(
                (sum, page) => sum + (page.products?.length || 0),
                0
            );

            // Return next offset: initialOffset + totalLoaded
            // This ensures we continue from where we started (after initial products)
            const nextOffset = initialOffset + totalLoaded;
            return nextOffset;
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
