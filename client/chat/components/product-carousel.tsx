'use client';

import React, { useRef, useState, useEffect, useCallback } from 'react';
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  ShareIcon,
  HeartIcon,
  StarIcon,
} from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolidIcon } from '@heroicons/react/24/solid';
import Image from 'next/image';
import {
  BoardGameRankingInfo,
  hasMeaningfulBGGData,
  isMeaningfulBGGNumber,
} from '@lib/utils/enrich-products';
import {
  getActiveCategoryRankings,
  getCategoryDisplayName,
} from '@lib/types/board-game-rankings';

export interface Product {
  id?: string;
  title: string;
  price?: string;
  imageUrl?: string;
  amazonUrl?: string;
  delivery?: string;
  rating?: number;
  asin?: string; // Amazon Standard Identification Number
  gameName?: string; // Nombre del juego para matching con rankings
  rankingInfo?: BoardGameRankingInfo; // Información de rankings de board_games
}

interface ProductCarouselProps {
  products: Product[];
  onFavorite?: (product: Product) => void;
  onShare?: (product: Product) => void;
  favoriteProductIds?: Set<string>;
  onLoadMore?: () => void;
  hasMore?: boolean;
  isLoadingMore?: boolean;
}

export default function ProductCarousel({
  products,
  onFavorite,
  onShare,
  favoriteProductIds = new Set(),
  onLoadMore,
  hasMore = false,
  isLoadingMore = false,
}: ProductCarouselProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [failedImages, setFailedImages] = useState<Set<string>>(new Set());
  const scrollTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isLoadingMoreRef = useRef(false);


  const scroll = (direction: 'left' | 'right') => {
    if (!scrollContainerRef.current) return;

    const scrollAmount = 400; // Pixels to scroll
    const container = scrollContainerRef.current;
    const currentScroll = container.scrollLeft;
    const { scrollWidth, clientWidth } = container;

    const newScroll =
      direction === 'left'
        ? currentScroll - scrollAmount
        : currentScroll + scrollAmount;

    container.scrollTo({
      left: newScroll,
      behavior: 'smooth',
    });

    // If scrolling right, check if we're at the end after a short delay
    // This allows the scroll to complete and then check the position
    if (direction === 'right' && onLoadMore && hasMore && !isLoadingMore && !isLoadingMoreRef.current) {
      setTimeout(() => {
        if (!scrollContainerRef.current) return;

        const { scrollLeft, scrollWidth: newScrollWidth, clientWidth: newClientWidth } = scrollContainerRef.current;
        // Check if we're at or very close to the end (within 100px)
        const isAtEnd = scrollLeft + newClientWidth >= newScrollWidth - 100;

        if (isAtEnd && !isLoadingMoreRef.current) {
          isLoadingMoreRef.current = true;
          onLoadMore();
          // Reset flag after a delay to allow next load
          setTimeout(() => {
            isLoadingMoreRef.current = false;
          }, 1000);
        }
      }, 300); // Wait for smooth scroll to complete
    }
  };

  const handleFavorite = (product: Product) => {
    onFavorite?.(product);
  };

  const handleShare = (product: Product) => {
    if (navigator.share && product.amazonUrl) {
      navigator
        .share({
          title: product.title,
          text: `Mira este producto: ${product.title}`,
          url: product.amazonUrl,
        })
        .catch(console.error);
    } else if (product.amazonUrl) {
      navigator.clipboard
        .writeText(product.amazonUrl)
        .then(() => {
          alert('Link copiado al portapapeles');
        })
        .catch(console.error);
    }
    onShare?.(product);
  };

  // Removed automatic scroll detection - now only loads when clicking right button at the end

  // Update loading ref when prop changes
  useEffect(() => {
    if (!isLoadingMore) {
      isLoadingMoreRef.current = false;
    }
  }, [isLoadingMore]);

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
        className="cursor-pointer absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white rounded-full p-2 shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-110 border border-slate-200"
        aria-label="Desplazar izquierda"
      >
        <ChevronLeftIcon className="w-6 h-6 text-slate-700" />
      </button>

      {/* Contenedor de scroll */}
      <div
        ref={scrollContainerRef}
        className="flex gap-4 overflow-x-auto scrollbar-hide scroll-smooth pb-4 px-12"
        style={{
          scrollbarWidth: 'none',
          msOverflowStyle: 'none',
        }}
      >
        {products.map((product, index) => {
          const productId = product.id || product.title;
          const isFavorite = favoriteProductIds.has(productId);

          return (
            <div
              key={productId || index}
              className="flex-shrink-0 w-64 bg-white/90 backdrop-blur-sm rounded-xl shadow-md border border-slate-200 overflow-hidden hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300"
            >
              {/* Imagen del producto */}
              <div className="w-full h-48 bg-slate-100 flex items-center justify-center overflow-hidden relative">
                {product.imageUrl && !failedImages.has(productId) ? (
                  <Image
                    src={product.imageUrl}
                    alt={product.title}
                    width={256}
                    height={192}
                    className="w-auto h-auto max-w-full max-h-full object-cover"
                    unoptimized={true}
                    priority={index < 3} // Priorizar las primeras 3 imágenes
                    onError={(e) => {
                      console.error(
                        `Error loading image for ${product.title}:`,
                        product.imageUrl
                      );
                      console.error('Error details:', e);
                      // Marcar esta imagen como fallida
                      setFailedImages((prev) => new Set(prev).add(productId));
                    }}
                    onLoad={() => {
                      // Imagen cargada exitosamente
                    }}
                  />
                ) : (
                  <div className="text-slate-400 text-xs absolute inset-0 flex items-center justify-center bg-slate-100">
                    {product.imageUrl ? 'Imagen no disponible' : 'Sin imagen'}
                  </div>
                )}
              </div>

              {/* Contenido */}
              <div className="p-3">
                {/* Título */}
                <h3 className="text-sm font-semibold text-slate-900 mb-1.5 line-clamp-2 leading-tight">
                  {product.title}
                </h3>

                {/* Precio */}
                {product.price && (
                  <p className="text-lg font-bold text-orange-500 mb-1">
                    {product.price}
                  </p>
                )}

                {/* Información de Rankings */}
                {product.rankingInfo && (
                  <div className="mb-2 space-y-1">
                    {!hasMeaningfulBGGData(product.rankingInfo) ? (
                      <p className="text-xs text-slate-500 italic">
                        No hay información de este juego en BoardGameGeek
                      </p>
                    ) : (
                      <>
                        {/* Ranking general */}
                        {isMeaningfulBGGNumber(product.rankingInfo.rank) && (
                          <div className="flex items-center gap-1 text-xs">
                            <span className="font-semibold text-slate-700">
                              # {product.rankingInfo.rank}
                            </span>
                            <span className="text-slate-500">en BoardGameGeek</span>
                          </div>
                        )}

                        {/* Rating BGG (escala 1-10) */}
                        {isMeaningfulBGGNumber(product.rankingInfo.bayesaverage) && (
                          <div className="flex items-center gap-1 text-xs">
                            <StarIcon className="w-3 h-3 text-yellow-500 fill-yellow-500" />
                            <span className="font-semibold text-slate-700">
                              {Number(product.rankingInfo.bayesaverage).toFixed(1)}/10
                            </span>
                            {product.rankingInfo.usersrated && (
                              <span className="text-slate-500">
                                ({product.rankingInfo.usersrated.toLocaleString()}{' '}
                                votos)
                              </span>
                            )}
                          </div>
                        )}

                        {/* Año de publicación */}
                        {isMeaningfulBGGNumber(product.rankingInfo.yearpublished) && (
                          <div className="text-xs text-slate-500">
                            Año: {product.rankingInfo.yearpublished}
                          </div>
                        )}

                        {/* Rankings de categorías */}
                        {(() => {
                          const activeRankings = getActiveCategoryRankings(
                            product.rankingInfo.categoryRankings
                          ).filter((r) => isMeaningfulBGGNumber(r.rank));
                          if (activeRankings.length > 0) {
                            return (
                              <div className="mt-1.5 pt-1.5 border-t border-slate-200">
                                <div className="text-xs text-slate-600 font-medium mb-0.5">
                                  Categorías:
                                </div>
                                <div className="flex flex-wrap gap-1">
                                  {activeRankings.slice(0, 3).map((catRank) => (
                                    <span
                                      key={catRank.category}
                                      className="inline-block px-1.5 py-0.5 bg-blue-50 text-blue-700 rounded text-xs"
                                      title={`#${catRank.rank} en ${getCategoryDisplayName(
                                        catRank.category
                                      )}`}
                                    >
                                      {getCategoryDisplayName(catRank.category)} #
                                      {catRank.rank}
                                    </span>
                                  ))}
                                  {activeRankings.length > 3 && (
                                    <span className="inline-block px-1.5 py-0.5 bg-slate-50 text-slate-600 rounded text-xs">
                                      +{activeRankings.length - 3} más
                                    </span>
                                  )}
                                </div>
                              </div>
                            );
                          }
                          return null;
                        })()}
                      </>
                    )}
                  </div>
                )}

                {/* Entrega */}
                {product.delivery && (
                  <p className="text-xs text-slate-600 mb-2">
                    {product.delivery}
                  </p>
                )}

                {/* ¿Por qué regalar esto? */}
                {/* <details className="mb-2">
                  <summary className="text-xs text-blue-600 cursor-pointer hover:text-blue-700 flex items-center gap-1">
                    ¿Por qué regalar esto?
                    <span className="text-xs">▼</span>
                  </summary>
                  <p className="text-xs text-slate-600 mt-1.5">
                    Este producto ha sido seleccionado especialmente para ti
                    basado en tus preferencias.
                  </p>
                </details> */}

                {/* Botón Ver más en Amazon */}
                {product.amazonUrl ? (
                  <a
                    href={product.amazonUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block w-full text-center px-3 py-2 text-xs font-semibold bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-lg hover:from-orange-600 hover:to-orange-700 transition-all duration-200 shadow-sm hover:shadow-md hover:-translate-y-0.5 mb-2"
                    onClick={(e) => {
                      // Verificar que la URL sea válida antes de abrir
                      if (
                        !product.amazonUrl ||
                        !product.amazonUrl.startsWith('http')
                      ) {
                        e.preventDefault();
                        console.error('Invalid Amazon URL:', product.amazonUrl);
                        alert('URL de Amazon no válida');
                      }
                    }}
                  >
                    Ver más en Amazon
                  </a>
                ) : (
                  <div className="text-xs text-slate-500 text-center mb-2">
                    Enlace no disponible
                  </div>
                )}

                {/* Iconos de interacción */}
                <div className="flex items-center justify-between pt-2 border-t border-slate-200">
                  <button
                    onClick={() => handleShare(product)}
                    className="cursor-pointer p-1.5 hover:bg-slate-100 rounded-lg transition-colors"
                    aria-label="Compartir"
                  >
                    <ShareIcon className="w-4 h-4 text-slate-600" />
                  </button>

                  <button
                    onClick={() => handleFavorite(product)}
                    className={`cursor-pointer p-1.5 rounded-lg transition-colors ${isFavorite
                      ? 'bg-orange-100 text-orange-600'
                      : 'hover:bg-slate-100 text-slate-600'
                      }`}
                    aria-label="Favorito"
                  >
                    {isFavorite ? (
                      <HeartSolidIcon className="w-4 h-4" />
                    ) : (
                      <HeartIcon className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          );
        })}

        {/* Loading indicator at the end */}
        {isLoadingMore && (
          <div className="flex-shrink-0 w-64 flex items-center justify-center">
            <div className="flex flex-col items-center gap-2">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
              <p className="text-xs text-slate-600">Cargando más productos...</p>
            </div>
          </div>
        )}
      </div>

      {/* Botón derecho */}
      <button
        onClick={() => scroll('right')}
        disabled={isLoadingMore}
        className="cursor-pointer absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white rounded-full p-2 shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-110 border border-slate-200 disabled:opacity-50 disabled:cursor-not-allowed"
        aria-label="Desplazar derecha"
      >
        {isLoadingMore ? (
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-orange-500"></div>
        ) : (
          <ChevronRightIcon className="w-6 h-6 text-slate-700" />
        )}
      </button>

      <style jsx>{`
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </div>
  );
}
