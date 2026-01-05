'use client';

import React from 'react';
import Image from 'next/image';
import { StarIcon } from '@heroicons/react/24/outline';
import { Product } from '@client/chat/components/product-carousel';
import {
  getActiveCategoryRankings,
  getCategoryDisplayName,
} from '@lib/types/board-game-rankings';

interface ProductGridProps {
  products: Product[];
  onFavorite?: (product: Product) => void;
  onShare?: (product: Product) => void;
  favoriteProductIds?: Set<string>;
  isLoading?: boolean;
}

export default function ProductGrid({
  products,
  onFavorite,
  onShare,
  favoriteProductIds = new Set(),
  isLoading = false,
}: ProductGridProps) {
  if (products.length === 0 && !isLoading) {
    return (
      <div className="text-center py-12">
        <p className="text-slate-600">No hay productos para mostrar</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-4">
      {products.map((product, index) => {
        const productId = product.id || product.title;
        const isFavorite = favoriteProductIds.has(productId);

        return (
          <div
            key={productId || index}
            className="bg-white/90 backdrop-blur-sm rounded-lg shadow-md border border-slate-200 overflow-hidden hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 flex flex-col"
          >
            {product.amazonUrl ? (
              <a
                href={product.amazonUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-col h-full cursor-pointer"
                onClick={(e) => {
                  // Prevenir que el clic en el botón interno propague el evento
                  if ((e.target as HTMLElement).closest('button')) {
                    e.stopPropagation();
                  }
                }}
              >
                {/* Imagen del producto */}
                <div className="w-full h-48 bg-slate-100 flex items-center justify-center overflow-hidden relative">
                  {product.imageUrl ? (
                    <Image
                      src={product.imageUrl}
                      alt={product.title}
                      width={256}
                      height={192}
                      className="w-auto h-auto max-w-full max-h-full object-cover"
                      unoptimized={true}
                      priority={index < 4}
                    />
                  ) : (
                    <div className="text-slate-400 text-sm absolute inset-0 flex items-center justify-center bg-slate-100">
                      Imagen no disponible
                    </div>
                  )}
                </div>

                {/* Contenido */}
                <div className="p-3 flex-1 flex flex-col">
                  {/* Título */}
                  <h3 className="text-sm font-semibold text-slate-900 mb-1.5 line-clamp-2 leading-tight">
                    {product.title}
                  </h3>

                  {/* Precio */}
                  {product.price && (
                    <p className="text-lg font-bold text-orange-500 mb-1.5">
                      {product.price}
                    </p>
                  )}

                  {/* Información de Rankings */}
                  {product.rankingInfo && (
                    <div className="mb-2 space-y-1 flex-1">
                      {/* Ranking general */}
                      {product.rankingInfo.rank && (
                        <div className="flex items-center gap-1 text-xs">
                          <span className="font-semibold text-slate-700">
                            # {product.rankingInfo.rank}
                          </span>
                          <span className="text-slate-500 text-[10px]">
                            en BGG
                          </span>
                        </div>
                      )}

                      {/* Rating */}
                      {product.rankingInfo.bayesaverage && (
                        <div className="flex items-center gap-1 text-xs">
                          <StarIcon className="w-3 h-3 text-yellow-500 fill-yellow-500" />
                          <span className="font-semibold text-slate-700">
                            {product.rankingInfo.bayesaverage.toFixed(2)}
                          </span>
                          {product.rankingInfo.usersrated && (
                            <span className="text-slate-500">
                              ({product.rankingInfo.usersrated.toLocaleString()}{' '}
                              valoraciones)
                            </span>
                          )}
                        </div>
                      )}

                      {/* Año de publicación */}
                      {product.rankingInfo.yearpublished && (
                        <div className="text-[10px] text-slate-500">
                          {product.rankingInfo.yearpublished}
                        </div>
                      )}

                      {/* Rankings de categorías */}
                      {(() => {
                        const activeRankings = getActiveCategoryRankings(
                          product.rankingInfo.categoryRankings
                        );
                        if (activeRankings.length > 0) {
                          return (
                            <div className="mt-1.5 pt-1.5 border-t border-slate-200">
                              <div className="text-[10px] text-slate-600 font-medium mb-0.5">
                                Categorías:
                              </div>
                              <div className="flex flex-wrap gap-0.5">
                                {activeRankings.slice(0, 2).map((catRank) => (
                                  <span
                                    key={catRank.category}
                                    className="inline-block px-1 py-0.5 bg-blue-50 text-blue-700 rounded text-[10px]"
                                    title={`#${
                                      catRank.rank
                                    } en ${getCategoryDisplayName(
                                      catRank.category
                                    )}`}
                                  >
                                    {getCategoryDisplayName(catRank.category)} #
                                    {catRank.rank}
                                  </span>
                                ))}
                                {activeRankings.length > 2 && (
                                  <span className="inline-block px-1 py-0.5 bg-slate-50 text-slate-600 rounded text-[10px]">
                                    +{activeRankings.length - 2}
                                  </span>
                                )}
                              </div>
                            </div>
                          );
                        }
                        return null;
                      })()}
                    </div>
                  )}

                  {/* Entrega */}
                  {product.delivery && (
                    <p className="text-[10px] text-slate-600 mb-2">
                      {product.delivery}
                    </p>
                  )}

                  {/* Botón Ver más en Amazon - solo visual, toda la card es clicable */}
                  {product.amazonUrl ? (
                    <div className="block w-full text-center px-2 py-1.5 text-xs font-semibold bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-md">
                      Ver en Amazon
                    </div>
                  ) : (
                    <div className="text-[10px] text-slate-500 text-center">
                      Enlace no disponible
                    </div>
                  )}
                </div>
              </a>
            ) : (
              <div className="flex flex-col h-full">
                {/* Contenido sin enlace cuando no hay amazonUrl */}
                <div className="p-3 flex-1 flex flex-col">
                  {/* Título */}
                  <h3 className="text-sm font-semibold text-slate-900 mb-1.5 line-clamp-2 leading-tight">
                    {product.title}
                  </h3>

                  {/* Precio */}
                  {product.price && (
                    <p className="text-lg font-bold text-orange-500 mb-1.5">
                      {product.price}
                    </p>
                  )}

                  {/* Información de Rankings */}
                  {product.rankingInfo && (
                    <div className="mb-2 space-y-1 flex-1">
                      {/* Ranking general */}
                      {product.rankingInfo.rank && (
                        <div className="flex items-center gap-1 text-xs">
                          <span className="font-semibold text-slate-700">
                            # {product.rankingInfo.rank}
                          </span>
                          <span className="text-slate-500 text-[10px]">
                            en BGG
                          </span>
                        </div>
                      )}

                      {/* Rating */}
                      {product.rankingInfo.bayesaverage && (
                        <div className="flex items-center gap-1 text-xs">
                          <StarIcon className="w-3 h-3 text-yellow-500 fill-yellow-500" />
                          <span className="font-semibold text-slate-700">
                            {product.rankingInfo.bayesaverage.toFixed(2)}
                          </span>
                          {product.rankingInfo.usersrated && (
                            <span className="text-slate-500">
                              ({product.rankingInfo.usersrated.toLocaleString()}{' '}
                              valoraciones)
                            </span>
                          )}
                        </div>
                      )}

                      {/* Año de publicación */}
                      {product.rankingInfo.yearpublished && (
                        <div className="text-[10px] text-slate-500">
                          {product.rankingInfo.yearpublished}
                        </div>
                      )}

                      {/* Rankings de categorías */}
                      {(() => {
                        const activeRankings = getActiveCategoryRankings(
                          product.rankingInfo.categoryRankings
                        );
                        if (activeRankings.length > 0) {
                          return (
                            <div className="mt-1.5 pt-1.5 border-t border-slate-200">
                              <div className="text-[10px] text-slate-600 font-medium mb-0.5">
                                Categorías:
                              </div>
                              <div className="flex flex-wrap gap-0.5">
                                {activeRankings.slice(0, 2).map((catRank) => (
                                  <span
                                    key={catRank.category}
                                    className="inline-block px-1 py-0.5 bg-blue-50 text-blue-700 rounded text-[10px]"
                                    title={`#${
                                      catRank.rank
                                    } en ${getCategoryDisplayName(
                                      catRank.category
                                    )}`}
                                  >
                                    {getCategoryDisplayName(catRank.category)} #
                                    {catRank.rank}
                                  </span>
                                ))}
                                {activeRankings.length > 2 && (
                                  <span className="inline-block px-1 py-0.5 bg-slate-50 text-slate-600 rounded text-[10px]">
                                    +{activeRankings.length - 2}
                                  </span>
                                )}
                              </div>
                            </div>
                          );
                        }
                        return null;
                      })()}
                    </div>
                  )}

                  {/* Entrega */}
                  {product.delivery && (
                    <p className="text-[10px] text-slate-600 mb-2">
                      {product.delivery}
                    </p>
                  )}

                  <div className="text-[10px] text-slate-500 text-center">
                    Enlace no disponible
                  </div>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
