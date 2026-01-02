'use client';

import React from 'react';
import { XMarkIcon, HeartIcon, TrashIcon } from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolidIcon } from '@heroicons/react/24/solid';
import Image from 'next/image';
import { Product } from './product-carousel';

interface FavoritesSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  favorites: Product[];
  onRemoveFavorite: (product: Product) => void;
}

const FavoritesSidebar: React.FC<FavoritesSidebarProps> = ({
  isOpen,
  onClose,
  favorites,
  onRemoveFavorite,
}) => {
  return (
    <>
      {/* Overlay */}
      <div
        className={`fixed inset-0 bg-black/50 z-40 transition-opacity duration-300 ease-in-out ${
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onClose}
        aria-hidden={!isOpen}
      />

      {/* Sidebar */}
      <div
        className={`fixed right-0 top-0 h-full w-full max-w-md bg-white shadow-2xl z-50 transform transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
        aria-hidden={!isOpen}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-slate-200 bg-gradient-to-r from-orange-50 to-orange-100/50">
            <div className="flex items-center gap-3">
              <HeartSolidIcon className="w-6 h-6 text-orange-500" />
              <h2 className="text-xl font-bold text-slate-900">
                Favoritos
                {favorites.length > 0 && (
                  <span className="ml-2 text-sm font-normal text-slate-600">
                    ({favorites.length})
                  </span>
                )}
              </h2>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white/80 rounded-lg transition-colors"
              aria-label="Cerrar"
            >
              <XMarkIcon className="w-5 h-5 text-slate-600" />
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-4">
            {favorites.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center">
                <HeartIcon className="w-16 h-16 text-slate-300 mb-4" />
                <p className="text-slate-600 font-medium mb-1">No hay favoritos aún</p>
                <p className="text-sm text-slate-500">
                  Haz clic en el corazón de un producto para añadirlo a favoritos
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {favorites.map((product) => {
                  const productId = product.id || product.title;
                  return (
                    <div
                      key={productId}
                      className="bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden"
                    >
                      <div className="flex gap-4 p-4">
                        {/* Imagen */}
                        <div className="flex-shrink-0 w-24 h-24 bg-slate-100 rounded-lg overflow-hidden relative">
                          {product.imageUrl ? (
                            <Image
                              src={product.imageUrl}
                              alt={product.title}
                              width={96}
                              height={96}
                              className="w-full h-full object-cover"
                              unoptimized={true}
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-slate-400 text-xs">
                              Sin imagen
                            </div>
                          )}
                        </div>

                        {/* Contenido */}
                        <div className="flex-1 min-w-0">
                          <h3 className="text-sm font-semibold text-slate-900 mb-1 line-clamp-2">
                            {product.title}
                          </h3>
                          {product.price && (
                            <p className="text-base font-bold text-orange-500 mb-1">
                              {product.price}
                            </p>
                          )}
                          {product.delivery && (
                            <p className="text-xs text-slate-600 mb-2">
                              {product.delivery}
                            </p>
                          )}
                          <div className="flex items-center gap-2 mt-2">
                            {product.amazonUrl && (
                              <a
                                href={product.amazonUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex-1 text-center px-3 py-1.5 text-xs font-semibold bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-lg hover:from-orange-600 hover:to-orange-700 transition-all duration-200"
                                onClick={(e) => {
                                  if (!product.amazonUrl || !product.amazonUrl.startsWith('http')) {
                                    e.preventDefault();
                                    alert('URL de Amazon no válida');
                                  }
                                }}
                              >
                                Ver en Amazon
                              </a>
                            )}
                            <button
                              onClick={() => onRemoveFavorite(product)}
                              className="p-1.5 hover:bg-red-50 rounded-lg transition-colors text-red-600"
                              aria-label="Eliminar de favoritos"
                            >
                              <TrashIcon className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default FavoritesSidebar;
