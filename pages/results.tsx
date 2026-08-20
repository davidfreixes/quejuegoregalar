'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import PageHead from '@client/general/components/page-head';
import ModernHeader from '@client/landing/components/modern-header';
import ProductCarousel, {
  Product,
} from '@client/chat/components/product-carousel';
import {
  generateProductsItemListJsonLd,
  generateProductJsonLd,
} from '@lib/utils/structured-data';
import { getOGPreset } from '@lib/og-presets';
import { getSiteDomain } from '@lib/seo';
import { getStableProductId } from '@lib/utils/deduplicate-products';

export default function ResultsPage() {
  const router = useRouter();
  const [games, setGames] = useState<string[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoadingProducts, setIsLoadingProducts] = useState(false);

  const fetchProducts = async (gameNames: string[]) => {
    setIsLoadingProducts(true);
    try {
      const response = await fetch('/api/products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          searchTerms: gameNames.map((name) => `${name} juego de mesa`),
          marketplace: 'es',
        }),
      });

      const data = await response.json();

      if (data.success && data.products) {
        // Validar y limpiar productos antes de establecerlos
        const validatedProducts = data.products.map((p: any, index: number) => {
          // Asegurar que amazonUrl sea válida
          let amazonUrl = p.amazonUrl;
          if (!amazonUrl || !amazonUrl.startsWith('http')) {
            // Si no hay URL válida, crear una basada en el ASIN o nombre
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
            gameName: p.gameName, // Incluir gameName para matching
            rankingInfo: p.rankingInfo, // Incluir rankingInfo
          };
        });

        setProducts(validatedProducts);
      } else {
        console.error('Error fetching products:', data.error);
        // Crear productos básicos con los nombres de los juegos
        const affiliateTag = process.env.NEXT_PUBLIC_AMAZON_PARTNER_TAG || '';
        setProducts(
          gameNames.map((name, index) => {
            const baseUrl = `https://www.amazon.es/s?k=${encodeURIComponent(
              name + ' juego de mesa'
            )}`;
            const amazonUrl = affiliateTag
              ? baseUrl.includes('?')
                ? `${baseUrl}&tag=${affiliateTag}`
                : `${baseUrl}?tag=${affiliateTag}`
              : baseUrl;

            return {
              id: `game-${index}`,
              title: name,
              price: undefined,
              imageUrl: undefined,
              amazonUrl: amazonUrl,
              delivery: 'Entrega rápida',
            };
          })
        );
      }
    } catch (error) {
      console.error('Error fetching products:', error);
      // Crear productos básicos en caso de error
      const affiliateTag = process.env.NEXT_PUBLIC_AMAZON_PARTNER_TAG || '';
      setProducts(
        gameNames.map((name, index) => {
          const baseUrl = `https://www.amazon.es/s?k=${encodeURIComponent(
            name + ' juego de mesa'
          )}`;
          const amazonUrl = affiliateTag
            ? baseUrl.includes('?')
              ? `${baseUrl}&tag=${affiliateTag}`
              : `${baseUrl}?tag=${affiliateTag}`
            : baseUrl;

          return {
            id: `game-${index}`,
            title: name,
            price: undefined,
            imageUrl: undefined,
            amazonUrl: amazonUrl,
            delivery: 'Entrega rápida',
          };
        })
      );
    } finally {
      setIsLoadingProducts(false);
    }
  };

  useEffect(() => {
    // Obtener datos del sessionStorage
    const savedProducts = sessionStorage.getItem('recommendedProducts');
    const savedGames = sessionStorage.getItem('recommendedGames');
    const savedAnswers = sessionStorage.getItem('chatAnswers');

    // Prioridad 1: Usar productos completos si están disponibles
    if (savedProducts) {
      try {
        const parsedProducts = JSON.parse(savedProducts);
        if (Array.isArray(parsedProducts) && parsedProducts.length > 0) {
          // Convertir productos al formato esperado
          // Convertir productos al formato esperado y validar URLs
          setProducts(
            parsedProducts.map((p: any, index: number) => {
              // Asegurar que amazonUrl sea válida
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
                gameName: p.gameName, // Incluir gameName para matching
                rankingInfo: p.rankingInfo, // Incluir rankingInfo
              };
            })
          );

          // También guardar nombres de juegos para compatibilidad
          if (parsedProducts[0]?.gameName) {
            setGames(parsedProducts.map((p: any) => p.gameName));
          }

          setIsLoading(false);

          if (savedAnswers) {
            try {
              setAnswers(JSON.parse(savedAnswers));
            } catch (error) {
              console.error('Error parsing answers:', error);
            }
          }

          return; // Salir temprano si tenemos productos
        }
      } catch (error) {
        console.error('Error parsing products:', error);
      }
    }

    // Prioridad 2: Si no hay productos, buscar por nombres de juegos
    if (savedGames) {
      try {
        const parsedGames = JSON.parse(savedGames);
        setGames(parsedGames);

        // Cargar productos de Amazon para los juegos recomendados
        if (Array.isArray(parsedGames) && parsedGames.length > 0) {
          fetchProducts(parsedGames);
        }
      } catch (error) {
        console.error('Error parsing games:', error);
      }
    }

    if (savedAnswers) {
      try {
        setAnswers(JSON.parse(savedAnswers));
      } catch (error) {
        console.error('Error parsing answers:', error);
      }
    }

    setIsLoading(false);

    // Si no hay datos, redirigir al inicio
    if (!savedProducts && !savedGames) {
      router.push('/');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router]);

  const handleStartOver = () => {
    sessionStorage.removeItem('recommendedGames');
    sessionStorage.removeItem('recommendedProducts');
    sessionStorage.removeItem('chatAnswers');
    router.push('/chat');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-orange-50 flex items-center justify-center">
        {/* Esta página es noindex (NON_INDEXABLE_ROUTES). La directiva se repite
            en cada rama de retorno porque el prerenderizado devuelve la rama de
            carga: si solo estuviera en la rama principal, el rastreador
            recibiría HTML sin ninguna directiva. La cabecera X-Robots-Tag de
            next.config.ts lo cubre igualmente. */}
        <PageHead
          title="Tus recomendaciones | QueJuegoRegalar"
          description="Recomendaciones personalizadas de juegos de mesa."
          noindex
        />
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto mb-4"></div>
          <p className="text-lg font-semibold text-slate-900">
            Cargando resultados...
          </p>
        </div>
      </div>
    );
  }

  // Generar JSON-LD estructurado para SEO
  const itemListJsonLd =
    products.length > 0
      ? generateProductsItemListJsonLd(
        products,
        'Tus recomendaciones de juegos de mesa'
      )
      : null;

  const resultsPreset = getOGPreset('results');
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-orange-50">
      {/* noindex: el contenido depende de sessionStorage, así que un rastreador
          solo ve el estado vacío. Ver NON_INDEXABLE_ROUTES en utils/navigation. */}
      <PageHead
        title={resultsPreset.title}
        description={resultsPreset.description}
        fullUrl={`${getSiteDomain()}${resultsPreset.path ?? '/results'}`}
        openGraphImage={{
          url: resultsPreset.image,
          width: 1200,
          height: 630,
          alt: resultsPreset.alt,
        }}
        keywords="recomendaciones juegos de mesa, resultados recomendador, comprar juegos mesa"
        noindex
      />
      <Head>
        {/* JSON-LD para ItemList (lista de recomendaciones) */}
        {itemListJsonLd && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(itemListJsonLd),
            }}
          />
        )}
        {/* JSON-LD individual para cada producto */}
        {products.length > 0 &&
          products.map((product, index) => {
            // Solo generar JSON-LD para los primeros 10 productos para evitar sobrecarga
            if (index >= 10) return null;
            const productJsonLd = generateProductJsonLd(product);
            return (
              <script
                key={`product-${product.id || index}`}
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                  __html: JSON.stringify(productJsonLd),
                }}
              />
            );
          })}
      </Head>
      <ModernHeader />

      <div className="max-w-5xl mx-auto px-4 py-12 pt-24">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">
            Tus recomendaciones de juegos
          </h1>
          <p className="text-lg text-slate-600">
            Basadas en tus respuestas, estos son los juegos perfectos para ti
          </p>
        </div>

        {/* Productos en carrusel */}
        {isLoadingProducts ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto mb-4"></div>
            <p className="text-lg font-semibold text-slate-900">
              Cargando productos...
            </p>
          </div>
        ) : products.length > 0 ? (
          <div className="mb-12">
            <ProductCarousel
              products={products}
              onFavorite={(product) => {
                console.log('Producto favorited:', product);
              }}
              onShare={(product) => {
                console.log('Producto shared:', product);
              }}
              favoriteProductIds={new Set()}
            />
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-slate-600">No se encontraron productos</p>
          </div>
        )}

        {/* Actions */}
        <div className="text-center">
          <button
            onClick={handleStartOver}
            className="px-8 py-3 bg-slate-200 text-slate-700 font-semibold rounded-xl hover:bg-slate-300 transition-all duration-200"
          >
            Empezar de nuevo
          </button>
        </div>

        {/* Info Box */}
        <div className="mt-12 bg-blue-50 border border-blue-200 rounded-xl p-6">
          <p className="text-sm text-slate-700 text-center">
            <strong>Nota:</strong> Los juegos están ordenados por recomendación
            de nuestra IA. Los links de Amazon son de afiliados y nos ayudan a
            mantener el servicio gratuito.
          </p>
        </div>
      </div>
    </div>
  );
}
