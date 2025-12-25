'use client';

import React, { useRef, useState } from 'react';
import { ChevronLeftIcon, ChevronRightIcon, ShareIcon, HeartIcon, CheckIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolidIcon } from '@heroicons/react/24/solid';
import Image from 'next/image';

export interface Product {
  id?: string;
  title: string;
  price?: string;
  imageUrl?: string;
  amazonUrl?: string;
  delivery?: string;
  rating?: number;
  asin?: string; // Amazon Standard Identification Number
}

interface ProductCarouselProps {
  products: Product[];
  onLike?: (product: Product) => void;
  onDislike?: (product: Product) => void;
  onFavorite?: (product: Product) => void;
  onShare?: (product: Product) => void;
}

export default function ProductCarousel({
  products,
  onLike,
  onDislike,
  onFavorite,
  onShare,
}: ProductCarouselProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [likedProducts, setLikedProducts] = useState<Set<string>>(new Set());
  const [dislikedProducts, setDislikedProducts] = useState<Set<string>>(new Set());
  const [favoriteProducts, setFavoriteProducts] = useState<Set<string>>(new Set());

  const scroll = (direction: 'left' | 'right') => {
    if (!scrollContainerRef.current) return;

    const scrollAmount = 400; // Pixels to scroll
    const currentScroll = scrollContainerRef.current.scrollLeft;
    const newScroll = direction === 'left' 
      ? currentScroll - scrollAmount 
      : currentScroll + scrollAmount;

    scrollContainerRef.current.scrollTo({
      left: newScroll,
      behavior: 'smooth',
    });
  };

  const handleLike = (product: Product) => {
    const productId = product.id || product.title;
    setLikedProducts(prev => {
      const newSet = new Set(prev);
      if (newSet.has(productId)) {
        newSet.delete(productId);
      } else {
        newSet.add(productId);
        setDislikedProducts(prevDis => {
          const newDisSet = new Set(prevDis);
          newDisSet.delete(productId);
          return newDisSet;
        });
      }
      return newSet;
    });
    onLike?.(product);
  };

  const handleDislike = (product: Product) => {
    const productId = product.id || product.title;
    setDislikedProducts(prev => {
      const newSet = new Set(prev);
      if (newSet.has(productId)) {
        newSet.delete(productId);
      } else {
        newSet.add(productId);
        setLikedProducts(prevLike => {
          const newLikeSet = new Set(prevLike);
          newLikeSet.delete(productId);
          return newLikeSet;
        });
      }
      return newSet;
    });
    onDislike?.(product);
  };

  const handleFavorite = (product: Product) => {
    const productId = product.id || product.title;
    setFavoriteProducts(prev => {
      const newSet = new Set(prev);
      if (newSet.has(productId)) {
        newSet.delete(productId);
      } else {
        newSet.add(productId);
      }
      return newSet;
    });
    onFavorite?.(product);
  };

  const handleShare = (product: Product) => {
    if (navigator.share && product.amazonUrl) {
      navigator.share({
        title: product.title,
        text: `Mira este producto: ${product.title}`,
        url: product.amazonUrl,
      }).catch(console.error);
    } else if (product.amazonUrl) {
      navigator.clipboard.writeText(product.amazonUrl).then(() => {
        alert('Link copiado al portapapeles');
      }).catch(console.error);
    }
    onShare?.(product);
  };

  if (products.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-slate-600">No hay productos para mostrar</p>
      </div>
    );
  }

  return (
    <div className="relative w-full">
      {/* Botón izquierdo */}
      <button
        onClick={() => scroll('left')}
        className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white rounded-full p-2 shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-110 border border-slate-200"
        aria-label="Desplazar izquierda"
      >
        <ChevronLeftIcon className="w-6 h-6 text-slate-700" />
      </button>

      {/* Contenedor de scroll */}
      <div
        ref={scrollContainerRef}
        className="flex gap-6 overflow-x-auto scrollbar-hide scroll-smooth pb-4 px-12"
        style={{
          scrollbarWidth: 'none',
          msOverflowStyle: 'none',
        }}
      >
        {products.map((product, index) => {
          const productId = product.id || product.title;
          const isLiked = likedProducts.has(productId);
          const isDisliked = dislikedProducts.has(productId);
          const isFavorite = favoriteProducts.has(productId);

          return (
            <div
              key={productId || index}
              className="flex-shrink-0 w-80 bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden hover:shadow-xl transition-all duration-300"
            >
              {/* Imagen del producto */}
              <div className="w-full h-64 bg-slate-100 flex items-center justify-center overflow-hidden">
                {product.imageUrl ? (
                  <Image
                    src={product.imageUrl}
                    alt={product.title}
                    width={320}
                    height={256}
                    className="w-auto h-auto max-w-full max-h-full object-cover"
                    unoptimized
                  />
                ) : (
                  <div className="text-slate-400 text-sm">Sin imagen</div>
                )}
              </div>

              {/* Contenido */}
              <div className="p-5">
                {/* Título */}
                <h3 className="text-lg font-semibold text-slate-900 mb-2 line-clamp-2">
                  {product.title}
                </h3>

                {/* Precio */}
                {product.price && (
                  <p className="text-2xl font-bold text-orange-500 mb-2">
                    {product.price}
                  </p>
                )}

                {/* Entrega */}
                {product.delivery && (
                  <p className="text-sm text-slate-600 mb-4">
                    {product.delivery}
                  </p>
                )}

                {/* ¿Por qué regalar esto? */}
                <details className="mb-4">
                  <summary className="text-sm text-blue-600 cursor-pointer hover:text-blue-700 flex items-center gap-1">
                    ¿Por qué regalar esto?
                    <span className="text-xs">▼</span>
                  </summary>
                  <p className="text-sm text-slate-600 mt-2">
                    Este producto ha sido seleccionado especialmente para ti basado en tus preferencias.
                  </p>
                </details>

                {/* Botón Ver más en Amazon */}
                {product.amazonUrl && (
                  <a
                    href={product.amazonUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block w-full text-center px-4 py-3 bg-pink-500 text-white font-semibold rounded-xl hover:bg-pink-600 transition-all duration-200 shadow-md hover:shadow-lg mb-4"
                  >
                    Ver más en Amazon
                  </a>
                )}

                {/* Iconos de interacción */}
                <div className="flex items-center justify-between pt-3 border-t border-slate-200">
                  <button
                    onClick={() => handleShare(product)}
                    className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                    aria-label="Compartir"
                  >
                    <ShareIcon className="w-5 h-5 text-slate-600" />
                  </button>

                  <button
                    onClick={() => handleDislike(product)}
                    className={`p-2 rounded-lg transition-colors ${
                      isDisliked
                        ? 'bg-red-100 text-red-600'
                        : 'hover:bg-slate-100 text-slate-600'
                    }`}
                    aria-label="No me gusta"
                  >
                    <XMarkIcon className="w-5 h-5" />
                  </button>

                  <button
                    onClick={() => handleLike(product)}
                    className={`p-2 rounded-lg transition-colors ${
                      isLiked
                        ? 'bg-green-100 text-green-600'
                        : 'hover:bg-slate-100 text-slate-600'
                    }`}
                    aria-label="Me gusta"
                  >
                    <CheckIcon className="w-5 h-5" />
                  </button>

                  <button
                    onClick={() => handleFavorite(product)}
                    className={`p-2 rounded-lg transition-colors ${
                      isFavorite
                        ? 'bg-pink-100 text-pink-600'
                        : 'hover:bg-slate-100 text-slate-600'
                    }`}
                    aria-label="Favorito"
                  >
                    {isFavorite ? (
                      <HeartSolidIcon className="w-5 h-5" />
                    ) : (
                      <HeartIcon className="w-5 h-5" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Botón derecho */}
      <button
        onClick={() => scroll('right')}
        className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white rounded-full p-2 shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-110 border border-slate-200"
        aria-label="Desplazar derecha"
      >
        <ChevronRightIcon className="w-6 h-6 text-slate-700" />
      </button>

      <style jsx>{`
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </div>
  );
}


