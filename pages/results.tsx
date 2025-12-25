'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import ModernHeader from '@client/landing/components/modern-header';
import ProductCarousel, { Product } from '@client/landing/components/product-carousel';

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
          searchTerms: gameNames.map(name => `${name} juego de mesa`),
          marketplace: 'es',
        }),
      });

      const data = await response.json();

      if (data.success && data.products) {
        setProducts(data.products);
      } else {
        console.error('Error fetching products:', data.error);
        // Crear productos básicos con los nombres de los juegos
        const affiliateTag = process.env.NEXT_PUBLIC_AMAZON_PARTNER_TAG || '';
        setProducts(
          gameNames.map((name, index) => {
            const baseUrl = `https://www.amazon.es/s?k=${encodeURIComponent(name + ' juego de mesa')}`;
            const amazonUrl = affiliateTag 
              ? (baseUrl.includes('?') 
                  ? `${baseUrl}&tag=${affiliateTag}`
                  : `${baseUrl}?tag=${affiliateTag}`)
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
          const baseUrl = `https://www.amazon.es/s?k=${encodeURIComponent(name + ' juego de mesa')}`;
          const amazonUrl = affiliateTag 
            ? (baseUrl.includes('?') 
                ? `${baseUrl}&tag=${affiliateTag}`
                : `${baseUrl}?tag=${affiliateTag}`)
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
    const savedGames = sessionStorage.getItem('recommendedGames');
    const savedAnswers = sessionStorage.getItem('chatAnswers');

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
    if (!savedGames) {
      router.push('/');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router]);

  const handleStartOver = () => {
    sessionStorage.removeItem('recommendedGames');
    sessionStorage.removeItem('chatAnswers');
    router.push('/chat');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-orange-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto mb-4"></div>
          <p className="text-lg font-semibold text-slate-900">Cargando resultados...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-orange-50">
      <ModernHeader onStart={() => router.push('/')} />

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
            <p className="text-lg font-semibold text-slate-900">Cargando productos...</p>
          </div>
        ) : products.length > 0 ? (
          <div className="mb-12">
            <ProductCarousel
              products={products}
              onLike={(product) => {
                console.log('Producto liked:', product);
              }}
              onDislike={(product) => {
                console.log('Producto disliked:', product);
              }}
              onFavorite={(product) => {
                console.log('Producto favorited:', product);
              }}
              onShare={(product) => {
                console.log('Producto shared:', product);
              }}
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
            <strong>Nota:</strong> Los juegos están ordenados por recomendación de nuestra IA.
            Los links de Amazon son de afiliados y nos ayudan a mantener el servicio gratuito.
          </p>
        </div>
      </div>
    </div>
  );
}

