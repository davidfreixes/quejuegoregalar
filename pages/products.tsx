'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useRouter } from 'next/router';
import PageHead from '@client/general/components/page-head';
import ChatHeader from '@client/chat/components/chat-header';
import FavoritesSidebar from '@client/chat/components/favorites-sidebar';
import ProductGrid from '@client/products/components/product-grid';
// import ProductFiltersComponent from '@client/products/components/product-filters';
import { Product } from '@client/chat/components/product-carousel';
import { convertChatPreferencesToFilters } from '@lib/utils/chat-preferences-to-filters';
import type { ExtendedProductFilters } from '@lib/utils/product-filters';
import { WEBSITE_NAVIGATION } from '@utils/navigation';
import { useGetFilteredProducts } from '@client/products/hooks/use-get-filtered-products';
import {
  mergeProductsWithoutDuplicates,
  getStableProductId,
} from '@lib/utils/deduplicate-products';
import { getProductKey } from '@lib/utils/product-key';
import { getOGPreset } from '@lib/og-presets';
import { getSiteDomain } from '@lib/seo';

const FAVORITES_STORAGE_KEY = 'favoriteProducts';

// Helper para verificar si localStorage está disponible
const isLocalStorageAvailable = (): boolean => {
  if (typeof window === 'undefined') return false;
  try {
    const test = '__localStorage_test__';
    localStorage.setItem(test, test);
    localStorage.removeItem(test);
    return true;
  } catch {
    return false;
  }
};

// Helper para guardar en localStorage de forma segura
const saveToLocalStorage = (key: string, value: string): boolean => {
  if (!isLocalStorageAvailable()) {
    return false;
  }
  try {
    localStorage.setItem(key, value);
    return true;
  } catch (error) {
    console.error('Error guardando en localStorage:', error);
    return false;
  }
};

// Helper para leer de localStorage de forma segura
const getFromLocalStorage = (key: string): string | null => {
  if (!isLocalStorageAvailable()) {
    return null;
  }
  try {
    return localStorage.getItem(key);
  } catch (error) {
    console.error('Error leyendo de localStorage:', error);
    return null;
  }
};

export default function ProductsPage() {
  const router = useRouter();
  const [initialProducts, setInitialProducts] = useState<Product[]>([]);
  const [chatPreferences, setChatPreferences] = useState<
    Record<string, string[]>
  >({});
  // baseFilters y handleFiltersChange (más abajo) solo se referencian dentro del
  // bloque de <ProductFiltersComponent /> que está comentado, así que ESLint los
  // ve sin usar. Se conservan para poder reactivar los filtros sin rehacerlos.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [baseFilters, setBaseFilters] = useState<ExtendedProductFilters>({});
  const [filters, setFilters] = useState<ExtendedProductFilters>({});
  const [favoriteProducts, setFavoriteProducts] = useState<Product[]>([]);
  const [isFavoritesSidebarOpen, setIsFavoritesSidebarOpen] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);

  // Claves de lo que ya se muestra por venir del chat. El servidor las excluye,
  // de modo que cada tanda de "cargar más" llega llena de productos nuevos.
  const initialProductKeys = useMemo(
    () => initialProducts.map((p) => getProductKey(p)),
    [initialProducts]
  );

  // Use the pagination hook
  // Always pass chatPreferences even if filters change, so the API can combine them correctly
  const {
    products: hookProducts,
    isLoading: isLoadingProducts,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
  } = useGetFilteredProducts({
    chatPreferences: chatPreferences || {}, // Always pass, even if empty
    filters: filters || {}, // Always pass, even if empty
    sortBy: 'rating',
    sortOrder: 'desc',
    enabled: !isInitializing && (Object.keys(chatPreferences || {}).length > 0 || Object.keys(filters || {}).length > 0),
    initialLimit: 10,
    pageSize: 5,
    // Se le dice al servidor qué está ya en pantalla en vez de saltarse un
    // número de posiciones.
    //
    // Antes esto era `initialOffset: initialProducts.length`, dando por hecho
    // que los productos que llegan del chat por sessionStorage son justo los N
    // primeros de este listado. No lo son: salen de otro camino (nombres de
    // juego del LLM -> productos), así que saltarse N posiciones descartaba N
    // productos que sí cumplían los filtros y que ya no aparecían por ningún
    // lado. Medido con un filtro real: 74 coincidencias y 6 inalcanzables.
    //
    // Excluyendo por clave se arreglan las dos cosas a la vez: no se pierde
    // ninguno, y cada tanda de "cargar más" llega completa, porque el servidor
    // descarta los repetidos antes de recortar y no después.
    initialExcludeKeys: initialProductKeys,
  });

  // Combine initial products from sessionStorage with hook products, removing duplicates
  const allProducts = mergeProductsWithoutDuplicates(initialProducts, hookProducts);

  // Cargar productos iniciales y preferencias del chat
  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Cargar productos iniciales desde sessionStorage
    const savedProducts = sessionStorage.getItem('recommendedProducts');
    if (savedProducts) {
      try {
        const parsedProducts = JSON.parse(savedProducts);
        if (Array.isArray(parsedProducts) && parsedProducts.length > 0) {
          // Validar y limpiar productos
          const validatedProducts = parsedProducts.map((p: any, index: number) => {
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
              // Id derivado del producto, no aleatorio: si no es estable entre
              // recargas, los favoritos guardados dejan de coincidir.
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
          });

          setInitialProducts(validatedProducts);
        }
      } catch (error) {
        console.error('Error parsing products:', error);
      }
    }

    // Cargar preferencias del chat
    const savedPreferences = sessionStorage.getItem('chatPreferences');
    if (savedPreferences) {
      try {
        const parsedPreferences = JSON.parse(savedPreferences);
        setChatPreferences(parsedPreferences);
        const filters = convertChatPreferencesToFilters(parsedPreferences);
        setBaseFilters(filters);
        setFilters(filters);
      } catch (error) {
        console.error('Error parsing chat preferences:', error);
      }
    }

    // Cargar favoritos desde localStorage
    const savedFavorites = getFromLocalStorage(FAVORITES_STORAGE_KEY);
    if (savedFavorites) {
      try {
        const parsed = JSON.parse(savedFavorites);
        if (Array.isArray(parsed)) {
          setFavoriteProducts(parsed);
        }
      } catch (error) {
        console.error('Error parsing favorites:', error);
      }
    }

    setIsInitializing(false);

    // Si no hay productos, redirigir al chat.
    // El timeout se limpia al desmontar: sin esto, navegar a otra página en esos
    // dos segundos expulsaba al usuario de la página nueva.
    if (!savedProducts) {
      const timeoutId = setTimeout(() => {
        router.push('/chat');
      }, 2000);
      return () => clearTimeout(timeoutId);
    }
  }, [router]);

  // Guardar favoritos en localStorage cuando cambien
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const serialized = JSON.stringify(favoriteProducts);
      saveToLocalStorage(FAVORITES_STORAGE_KEY, serialized);
    } catch (error) {
      console.error('Error guardando favoritos:', error);
    }
  }, [favoriteProducts]);

  // Manejar agregar/quitar favoritos
  const handleAddFavorite = (product: Product) => {
    const productId = product.id || product.title;
    const isFavorite = favoriteProducts.some(
      (p) => (p.id || p.title) === productId
    );

    if (isFavorite) {
      setFavoriteProducts((prev) =>
        prev.filter((p) => (p.id || p.title) !== productId)
      );
    } else {
      setFavoriteProducts((prev) => [...prev, product]);
      // Abrir sidebar cuando se agrega un favorito
      setIsFavoritesSidebarOpen(true);
    }
  };

  const handleRemoveFavorite = (product: Product) => {
    const productId = product.id || product.title;
    setFavoriteProducts((prev) =>
      prev.filter((p) => (p.id || p.title) !== productId)
    );
  };

  const handleToggleFavoritesSidebar = () => {
    setIsFavoritesSidebarOpen((prev) => !prev);
  };

  const handleGoBackToHome = () => {
    router.push(WEBSITE_NAVIGATION.HOME);
  };

  // Crear Set de IDs de favoritos para pasar al ProductGrid
  const favoriteProductIds = new Set(
    favoriteProducts.map((p) => p.id || p.title)
  );

  // Manejar cambios en filtros
  // Ver la nota de baseFilters: pertenece al componente de filtros comentado.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const handleFiltersChange = useCallback(
    (newFilters: ExtendedProductFilters) => {
      setFilters(newFilters);
    },
    []
  );

  // Handle Load More button click
  const handleLoadMore = () => {
    if (hasNextPage && !isFetchingNextPage) {
      // Debug: Log current state before fetching more
      if (process.env.NODE_ENV === 'development') {
        console.log('[ProductsPage] Loading more products with:', {
          hasChatPreferences: Object.keys(chatPreferences).length > 0,
          hasFilters: Object.keys(filters).length > 0,
          chatPreferencesKeys: Object.keys(chatPreferences),
          filtersKeys: Object.keys(filters),
        });
      }
      fetchNextPage();
    }
  };

  const isLoading = isInitializing || (isLoadingProducts && allProducts.length === 0);
  const isLoadingMore = isFetchingNextPage;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-orange-50 flex items-center justify-center">
      {/* Estas páginas son noindex (NON_INDEXABLE_ROUTES). La directiva se
          repite en cada rama de retorno porque el prerenderizado devuelve la
          rama de carga: si solo estuviera en la rama principal, el rastreador
          recibiría HTML sin ninguna directiva. La cabecera X-Robots-Tag de
          next.config.ts lo cubre igualmente. */}
      <PageHead
        title="Explorar juegos de mesa | QueJuegoRegalar"
        description="Catálogo de juegos de mesa recomendados."
        noindex
      />

        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto mb-4"></div>
          <p className="text-lg font-semibold text-slate-900">
            Cargando productos...
          </p>
        </div>
      </div>
    );
  }

  if (initialProducts.length === 0 && allProducts.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-orange-50 flex items-center justify-center">
      {/* Estas páginas son noindex (NON_INDEXABLE_ROUTES). La directiva se
          repite en cada rama de retorno porque el prerenderizado devuelve la
          rama de carga: si solo estuviera en la rama principal, el rastreador
          recibiría HTML sin ninguna directiva. La cabecera X-Robots-Tag de
          next.config.ts lo cubre igualmente. */}
      <PageHead
        title="Explorar juegos de mesa | QueJuegoRegalar"
        description="Catálogo de juegos de mesa recomendados."
        noindex
      />

        <div className="text-center">
          <p className="text-lg font-semibold text-slate-900 mb-2">
            No hay productos para mostrar
          </p>
          <p className="text-slate-600 mb-4">Redirigiendo al chat...</p>
        </div>
      </div>
    );
  }

  const productsPreset = getOGPreset('products');
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-orange-50">
      {/* noindex: el contenido depende de sessionStorage, así que un rastreador
          solo ve el estado vacío. Ver NON_INDEXABLE_ROUTES en utils/navigation. */}
      <PageHead
        title={productsPreset.title}
        description={productsPreset.description}
        fullUrl={`${getSiteDomain()}${productsPreset.path ?? '/products'}`}
        openGraphImage={{
          url: productsPreset.image,
          width: 1200,
          height: 630,
          alt: productsPreset.alt,
        }}
        noindex
      />
      <ChatHeader
        onGoBack={handleGoBackToHome}
        onToggleFavorites={handleToggleFavoritesSidebar}
      />

      {/* Sidebar de Favoritos */}
      <FavoritesSidebar
        isOpen={isFavoritesSidebarOpen}
        onClose={() => setIsFavoritesSidebarOpen(false)}
        favorites={favoriteProducts}
        onRemoveFavorite={handleRemoveFavorite}
      />

      <div className="max-w-7xl mx-auto px-4 py-12 pt-24">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">
            Explora todos los productos
          </h1>
          <p className="text-lg text-slate-600">
            Encuentra el juego de mesa perfecto
          </p>
        </div>

        {/* Filtros - Temporalmente deshabilitados */}
        {/* <ProductFiltersComponent
          chatFilters={baseFilters}
          onFiltersChange={handleFiltersChange}
        /> */}

        {/* Grid de productos */}
        <ProductGrid
          products={allProducts}
          isLoading={isLoadingMore}
          onFavorite={handleAddFavorite}
          onShare={() => {
            // Compartir se gestiona dentro del propio componente
          }}
          favoriteProductIds={favoriteProductIds}
        />

        {/* Load More Button */}
        {hasNextPage ? (
          <div className="py-8 text-center">
            <button
              onClick={handleLoadMore}
              disabled={isLoadingMore}
              className="cursor-pointer px-8 py-3 bg-gradient-to-r from-orange-500 to-orange-600 text-white font-semibold rounded-xl hover:from-orange-600 hover:to-orange-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg flex items-center gap-2 mx-auto"
            >
              {isLoadingMore ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  <span>Cargando más productos...</span>
                </>
              ) : (
                <span>Cargar más productos</span>
              )}
            </button>
          </div>
        ) : allProducts.length > 0 ? (
          <div className="py-8 text-center">
            <p className="text-slate-600">No hay más productos para mostrar</p>
          </div>
        ) : null}
      </div>
    </div>
  );
}
