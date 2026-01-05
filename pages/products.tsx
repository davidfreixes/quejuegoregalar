'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/router';
import ChatHeader from '@client/chat/components/chat-header';
import FavoritesSidebar from '@client/chat/components/favorites-sidebar';
import ProductGrid from '@client/products/components/product-grid';
import ProductFiltersComponent from '@client/products/components/product-filters';
import { Product } from '@client/chat/components/product-carousel';
import { convertChatPreferencesToFilters } from '@lib/utils/chat-preferences-to-filters';
import { ExtendedProductFilters } from '@lib/utils/product-filters';
import { WEBSITE_NAVIGATION } from '@utils/navigation';

const PRODUCTS_PER_PAGE = 10;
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
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [currentOffset, setCurrentOffset] = useState(0);
  const [chatPreferences, setChatPreferences] = useState<
    Record<string, string[]>
  >({});
  const [baseFilters, setBaseFilters] = useState<ExtendedProductFilters>({});
  const [filters, setFilters] = useState<ExtendedProductFilters>({});
  const [favoriteProducts, setFavoriteProducts] = useState<Product[]>([]);
  const [isFavoritesSidebarOpen, setIsFavoritesSidebarOpen] = useState(false);
  const observerTarget = useRef<HTMLDivElement>(null);
  const loadMoreProductsRef = useRef<
    ((forceOffset?: number) => Promise<void>) | null
  >(null);
  const isObservingRef = useRef(false);
  const allProductsLengthRef = useRef(0);
  const observerInstanceRef = useRef<IntersectionObserver | null>(null);
  const isLoadingMoreRef = useRef(false);
  const hasMoreRef = useRef(true);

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
          const validatedProducts = parsedProducts.map((p: any) => {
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
              id: p.asin || p.id || `product-${Date.now()}-${Math.random()}`,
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
          setAllProducts(validatedProducts);
          setCurrentOffset(validatedProducts.length);
          allProductsLengthRef.current = validatedProducts.length;
          hasMoreRef.current = true; // Inicializar como true
          isLoadingMoreRef.current = false;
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

    setIsLoading(false);

    // Si no hay productos, redirigir al chat
    if (!savedProducts) {
      setTimeout(() => {
        router.push('/chat');
      }, 2000);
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

  // Función para cargar más productos
  const loadMoreProducts = useCallback(
    async (forceOffset?: number) => {
      // Usar refs para verificar el estado actual sin depender del closure
      if (isLoadingMoreRef.current) {
        console.log('Ya está cargando (ref), ignorando solicitud');
        return;
      }
      if (!hasMoreRef.current && forceOffset === undefined) {
        console.log('No hay más productos (ref), ignorando solicitud');
        return;
      }

      isLoadingMoreRef.current = true;
      setIsLoadingMore(true);
      isObservingRef.current = true; // Marcar que estamos observando/cargando

      try {
        // Calcular el offset correcto usando el ref que se actualiza con el estado
        let effectiveOffset: number;
        if (forceOffset !== undefined) {
          effectiveOffset = forceOffset;
        } else {
          // Usar el ref que se mantiene actualizado
          effectiveOffset = allProductsLengthRef.current;
        }

        console.log(
          'Cargando productos con offset:',
          effectiveOffset,
          'productos actuales (ref):',
          allProductsLengthRef.current,
          'hasMore:',
          hasMore
        );

        const response = await fetch('/api/products/filtered', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            offset: effectiveOffset,
            limit: PRODUCTS_PER_PAGE,
            filters: filters,
            chatPreferences: chatPreferences,
            sortBy: 'rating',
            sortOrder: 'desc',
          }),
        });

        const data = await response.json();

        if (data.success && data.products && data.products.length > 0) {
          // Validar y limpiar productos
          const validatedProducts = data.products.map((p: any) => {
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
              id: p.asin || p.id || `product-${Date.now()}-${Math.random()}`,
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

          // Filtrar productos duplicados usando el estado actual
          setAllProducts((prevProducts) => {
            // Crear un Set de IDs existentes para evitar duplicados
            const existingIds = new Set(
              prevProducts.map((p) => p.id || p.asin || p.title)
            );

            // Filtrar productos duplicados
            const newProducts = validatedProducts.filter(
              (p) => !existingIds.has(p.id || p.asin || p.title)
            );

            console.log(
              `Productos recibidos: ${validatedProducts.length}, nuevos: ${
                newProducts.length
              }, duplicados: ${validatedProducts.length - newProducts.length}`
            );

            if (newProducts.length === 0) {
              console.log(
                'No hay productos nuevos, marcando como sin más productos'
              );
              hasMoreRef.current = false;
              setHasMore(false);
              setTimeout(() => {
                isLoadingMoreRef.current = false;
                setIsLoadingMore(false);
                isObservingRef.current = false;
                console.log('Flags reseteados (sin productos nuevos)');
              }, 500);
              return prevProducts; // No cambiar los productos si no hay nuevos
            }

            // Si hay filtros adicionales y es una carga forzada, reemplazar productos
            const hasAdditionalFilters =
              Object.keys(filters).length > Object.keys(baseFilters).length;

            let updatedProducts;
            if (
              hasAdditionalFilters &&
              forceOffset === initialProducts.length
            ) {
              updatedProducts = [...initialProducts, ...newProducts];
              setCurrentOffset(initialProducts.length + newProducts.length);
            } else {
              updatedProducts = [...prevProducts, ...newProducts];
              setCurrentOffset((prevOffset) => prevOffset + newProducts.length);
            }

            // Actualizar el ref con el nuevo número de productos
            allProductsLengthRef.current = updatedProducts.length;

            // Actualizar hasMore basado en la respuesta
            const newHasMore = data.hasMore === true && newProducts.length > 0;
            hasMoreRef.current = newHasMore;
            setHasMore(newHasMore);

            console.log(
              'Productos cargados:',
              newProducts.length,
              'total productos:',
              updatedProducts.length,
              'hasMore:',
              newHasMore
            );

            if (!newHasMore) {
              console.log('No hay más productos para cargar');
            }

            // Resetear flags después de un delay para permitir que el estado se actualice
            // y que el observer se pueda reconectar si hay más productos
            setTimeout(() => {
              isLoadingMoreRef.current = false;
              setIsLoadingMore(false);
              isObservingRef.current = false;
              console.log(
                'Flags reseteados, observer puede reconectarse si hay más productos'
              );
            }, 500);

            return updatedProducts;
          });
        } else {
          // Si no hay productos o la respuesta no es exitosa, marcar que no hay más
          console.log(
            'No hay productos en la respuesta o respuesta no exitosa'
          );
          hasMoreRef.current = false;
          setHasMore(false);
          setTimeout(() => {
            isLoadingMoreRef.current = false;
            setIsLoadingMore(false);
            isObservingRef.current = false;
            console.log('Flags reseteados (error o sin productos)');
          }, 500);
        }
      } catch (error) {
        console.error('Error loading more products:', error);
        // En caso de error, no intentar cargar más para evitar loops infinitos
        hasMoreRef.current = false;
        setHasMore(false);
        setTimeout(() => {
          isLoadingMoreRef.current = false;
          setIsLoadingMore(false);
          isObservingRef.current = false;
          console.log('Flags reseteados (error)');
        }, 500);
      }
    },
    [filters, chatPreferences, baseFilters, initialProducts.length]
  );

  // Exponer loadMoreProducts para uso externo
  useEffect(() => {
    loadMoreProductsRef.current = loadMoreProducts;
  }, [loadMoreProducts]);

  // Intersection Observer para scroll infinito
  useEffect(() => {
    // Solo crear observer si hay más productos y no está cargando
    // Usar refs para verificar el estado actual
    if (!hasMoreRef.current) {
      console.log('No hay más productos (ref), limpiando observer');
      if (observerInstanceRef.current && observerTarget.current) {
        observerInstanceRef.current.unobserve(observerTarget.current);
        observerInstanceRef.current.disconnect();
        observerInstanceRef.current = null;
      }
      isObservingRef.current = false;
      return;
    }

    if (isLoadingMoreRef.current) {
      console.log('Ya está cargando (ref), no creando observer');
      return;
    }

    // Si ya hay un observer activo, no crear otro
    if (observerInstanceRef.current) {
      console.log('Ya hay un observer activo, no creando otro');
      return;
    }

    // Limpiar observer anterior si existe (por si acaso)
    if (observerInstanceRef.current && observerTarget.current) {
      observerInstanceRef.current.unobserve(observerTarget.current);
      observerInstanceRef.current.disconnect();
      observerInstanceRef.current = null;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        // Usar refs para verificar el estado actual sin depender del closure
        if (
          entry.isIntersecting &&
          hasMoreRef.current &&
          !isLoadingMoreRef.current &&
          !isObservingRef.current
        ) {
          isObservingRef.current = true;
          isLoadingMoreRef.current = true;
          console.log(
            'Observer detectó scroll, desconectando y cargando más productos...'
          );

          // Desconectar observer inmediatamente para evitar múltiples disparos
          if (observerInstanceRef.current && observerTarget.current) {
            observerInstanceRef.current.unobserve(observerTarget.current);
            observerInstanceRef.current.disconnect();
            observerInstanceRef.current = null;
          }

          // Cargar productos
          loadMoreProducts();
        }
      },
      {
        // Reducir rootMargin para que espere más antes de cargar
        rootMargin: '200px', // Cargar cuando el elemento está a 200px de ser visible
        threshold: 0.1,
      }
    );

    observerInstanceRef.current = observer;

    const currentTarget = observerTarget.current;
    if (currentTarget) {
      observer.observe(currentTarget);
      console.log('Observer creado y observando');
    }

    return () => {
      if (observerInstanceRef.current && currentTarget) {
        observerInstanceRef.current.unobserve(currentTarget);
        observerInstanceRef.current.disconnect();
        observerInstanceRef.current = null;
        console.log('Observer desconectado en cleanup');
      }
    };
  }, [hasMore, isLoadingMore, loadMoreProducts]);

  // Manejar cambios en filtros
  const handleFiltersChange = useCallback(
    (newFilters: ExtendedProductFilters) => {
      // Desconectar observer antes de cambiar filtros
      if (observerInstanceRef.current && observerTarget.current) {
        observerInstanceRef.current.unobserve(observerTarget.current);
        observerInstanceRef.current.disconnect();
        observerInstanceRef.current = null;
        console.log('Observer desconectado por cambio de filtros');
      }

      setFilters(newFilters);
      // Resetear paginación cuando cambian los filtros
      setCurrentOffset(initialProducts.length); // Empezar desde después de los productos iniciales
      setAllProducts(initialProducts); // Mantener solo los productos iniciales
      allProductsLengthRef.current = initialProducts.length; // Actualizar ref
      hasMoreRef.current = true; // Resetear ref
      setHasMore(true);
      isLoadingMoreRef.current = false;
      setIsLoadingMore(false);
      isObservingRef.current = false; // Resetear el flag de observación

      // Si hay filtros adicionales diferentes a los del chat, cargar productos inmediatamente
      const hasAdditionalFilters =
        Object.keys(newFilters).length > Object.keys(baseFilters).length ||
        JSON.stringify(newFilters) !== JSON.stringify(baseFilters);

      if (
        hasAdditionalFilters &&
        !isLoadingMore &&
        loadMoreProductsRef.current
      ) {
        // Cargar productos con nuevos filtros desde el principio (después de los iniciales)
        setTimeout(() => {
          loadMoreProductsRef.current?.(initialProducts.length);
        }, 100);
      }
    },
    [initialProducts, baseFilters, isLoadingMore]
  );

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-orange-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto mb-4"></div>
          <p className="text-lg font-semibold text-slate-900">
            Cargando productos...
          </p>
        </div>
      </div>
    );
  }

  if (initialProducts.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-orange-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-lg font-semibold text-slate-900 mb-2">
            No hay productos para mostrar
          </p>
          <p className="text-slate-600 mb-4">Redirigiendo al chat...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-orange-50">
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
            Encuentra el juego de mesa perfecto con nuestros filtros avanzados
          </p>
        </div>

        {/* Filtros */}
        <ProductFiltersComponent
          chatFilters={baseFilters}
          onFiltersChange={handleFiltersChange}
        />

        {/* Grid de productos */}
        <ProductGrid
          products={allProducts}
          isLoading={isLoadingMore}
          onFavorite={handleAddFavorite}
          onShare={(product) => {
            // Producto compartido - la funcionalidad está en el componente
          }}
          favoriteProductIds={favoriteProductIds}
        />

        {/* Indicador de carga y target para scroll infinito */}
        {hasMore ? (
          <div ref={observerTarget} className="py-8 text-center">
            {isLoadingMore && (
              <div className="flex items-center justify-center gap-3">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-orange-500"></div>
                <p className="text-slate-600">Cargando más productos...</p>
              </div>
            )}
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
