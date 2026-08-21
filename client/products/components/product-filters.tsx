'use client';

import React, { useState, useEffect } from 'react';
import { Filter, FunnelIcon, X } from 'lucide-react';
import { ProductFilters } from '@lib/utils/chat-preferences-to-filters';
// import type: product-filters importa products-database, que a su vez
// re-exporta enrich-products (y con él el cliente admin de Supabase). Como aquí
// solo se usa el tipo, `import type` corta la cadena en tiempo de compilación.
import type { ExtendedProductFilters } from '@lib/utils/product-filters';

interface ProductFiltersProps {
  chatFilters?: ProductFilters;
  onFiltersChange: (filters: ExtendedProductFilters) => void;
}

export default function ProductFiltersComponent({
  chatFilters,
  onFiltersChange,
}: ProductFiltersProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [filters, setFilters] = useState<ExtendedProductFilters>(() => {
    // Inicializar con filtros del chat si existen
    return chatFilters || {};
  });

  useEffect(() => {
    // Cuando cambian los filtros del chat, actualizar los filtros locales
    if (chatFilters) {
      setFilters((prev) => ({ ...prev, ...chatFilters }));
    }
  }, [chatFilters]);

  useEffect(() => {
    // Notificar cambios de filtros al componente padre
    onFiltersChange(filters);
  }, [filters, onFiltersChange]);

  const hasChatFilters = chatFilters && Object.keys(chatFilters).length > 0;
  const hasActiveFilters =
    Object.keys(filters).length > 0 &&
    Object.values(filters).some((v) => {
      if (Array.isArray(v)) return v.length > 0;
      return v !== null && v !== undefined;
    });

  const resetToChatFilters = () => {
    setFilters(chatFilters || {});
  };

  const clearAllFilters = () => {
    setFilters({});
  };

  const updateFilter = <K extends keyof ExtendedProductFilters>(
    key: K,
    value: ExtendedProductFilters[K]
  ) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <>
      {/* Botón de filtros a la derecha */}
      <div className="flex justify-end mb-6">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-lg font-medium transition-all duration-200 shadow-md hover:shadow-lg ${
            hasActiveFilters
              ? 'bg-orange-500 text-white hover:bg-orange-600'
              : 'bg-white text-slate-700 border border-slate-300 hover:bg-slate-50'
          }`}
        >
          <FunnelIcon className="w-5 h-5" />
          <span>Filtros</span>
          {hasActiveFilters && (
            <span className="ml-1 px-2 py-0.5 bg-white/20 text-white text-xs font-semibold rounded-full">
              Activos
            </span>
          )}
        </button>
      </div>

      {/* Panel de filtros centrado - aparece cuando isOpen es true */}
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
          onClick={(e) => {
            // Cerrar si se hace clic fuera del panel
            if (e.target === e.currentTarget) {
              setIsOpen(false);
            }
          }}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-2xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header del panel */}
            <div className="sticky top-0 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between z-10">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-orange-100 rounded-lg">
                  <FunnelIcon className="w-6 h-6 text-orange-600" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Filtros</h2>
                  {hasChatFilters && (
                    <p className="text-xs text-slate-500 mt-0.5">
                      Basado en tus preferencias del chat
                    </p>
                  )}
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                aria-label="Cerrar filtros"
              >
                <X className="w-6 h-6 text-slate-600" />
              </button>
            </div>

            {/* Contenido del panel */}
            <div className="p-6 space-y-6">
              {/* Filtros del chat (solo lectura informativa) */}
              {hasChatFilters && (
                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-4">
                  <div className="flex items-start gap-2 mb-3">
                    <div className="p-1.5 bg-blue-100 rounded-lg">
                      <FunnelIcon className="w-4 h-4 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-blue-900">
                        Filtros basados en tus preferencias del chat
                      </p>
                      <p className="text-xs text-blue-600 mt-0.5">
                        Estos filtros se aplicaron automáticamente
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {chatFilters.minPlayers !== undefined && (
                      <span className="px-3 py-1.5 text-xs font-medium bg-blue-100 text-blue-700 rounded-lg border border-blue-200">
                        {chatFilters.minPlayers}
                        {chatFilters.maxPlayers !== null
                          ? `-${chatFilters.maxPlayers}`
                          : '+'}{' '}
                        jugadores
                      </span>
                    )}
                    {chatFilters.minDuration !== undefined && (
                      <span className="px-3 py-1.5 text-xs font-medium bg-blue-100 text-blue-700 rounded-lg border border-blue-200">
                        {chatFilters.minDuration}
                        {chatFilters.maxDuration !== null
                          ? `-${chatFilters.maxDuration}`
                          : '+'}{' '}
                        min
                      </span>
                    )}
                    {chatFilters.experienceLevel && (
                      <span className="px-3 py-1.5 text-xs font-medium bg-blue-100 text-blue-700 rounded-lg border border-blue-200">
                        {chatFilters.experienceLevel.join(', ')}
                      </span>
                    )}
                    {chatFilters.feeling && (
                      <span className="px-3 py-1.5 text-xs font-medium bg-blue-100 text-blue-700 rounded-lg border border-blue-200">
                        {chatFilters.feeling.join(', ')}
                      </span>
                    )}
                    {chatFilters.priceRange && (
                      <span className="px-3 py-1.5 text-xs font-medium bg-blue-100 text-blue-700 rounded-lg border border-blue-200">
                        {chatFilters.priceRange.join(', ')}
                      </span>
                    )}
                  </div>
                </div>
              )}

              {/* Grid de filtros */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Ranking general */}
                <div>
                  <label className="block text-sm font-semibold text-slate-900 mb-2">
                    Ranking general (BGG)
                  </label>
                  <select
                    value={filters.minRank ? `top-${filters.maxRank}` : 'all'}
                    onChange={(e) => {
                      const value = e.target.value;
                      if (value === 'all') {
                        updateFilter('minRank', undefined);
                        updateFilter('maxRank', undefined);
                      } else {
                        const rank = parseInt(value.replace('top-', ''));
                        updateFilter('minRank', 1);
                        updateFilter('maxRank', rank);
                      }
                    }}
                    className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 bg-white text-slate-900 transition-all"
                  >
                    <option value="all">Todos los rankings</option>
                    <option value="top-100">Top 100</option>
                    <option value="top-500">Top 500</option>
                    <option value="top-1000">Top 1000</option>
                  </select>
                </div>

                {/* Rating */}
                <div>
                  <label className="block text-sm font-semibold text-slate-900 mb-2">
                    Rating mínimo
                  </label>
                  <select
                    value={filters.minBayesianAverage || ''}
                    onChange={(e) => {
                      const value = e.target.value;
                      updateFilter(
                        'minBayesianAverage',
                        value ? parseFloat(value) : undefined
                      );
                    }}
                    className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 bg-white text-slate-900 transition-all"
                  >
                    <option value="">Sin filtro</option>
                    <option value="7.0">7.0 o superior</option>
                    <option value="7.5">7.5 o superior</option>
                    <option value="8.0">8.0 o superior</option>
                    <option value="8.5">8.5 o superior</option>
                    <option value="9.0">9.0 o superior</option>
                  </select>
                </div>

                {/* Valoraciones mínimas */}
                <div>
                  <label className="block text-sm font-semibold text-slate-900 mb-2">
                    Valoraciones mínimas
                  </label>
                  <select
                    value={filters.minUsersRated || ''}
                    onChange={(e) => {
                      const value = e.target.value;
                      updateFilter(
                        'minUsersRated',
                        value ? parseInt(value) : undefined
                      );
                    }}
                    className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 bg-white text-slate-900 transition-all"
                  >
                    <option value="">Sin filtro</option>
                    <option value="100">100+ valoraciones</option>
                    <option value="500">500+ valoraciones</option>
                    <option value="1000">1000+ valoraciones</option>
                    <option value="5000">5000+ valoraciones</option>
                  </select>
                </div>

                {/* Año de publicación */}
                <div>
                  <label className="block text-sm font-semibold text-slate-900 mb-2">
                    Año de publicación
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="number"
                      placeholder="Desde"
                      value={filters.minYear || ''}
                      onChange={(e) => {
                        const value = e.target.value;
                        updateFilter('minYear', value ? parseInt(value) : undefined);
                      }}
                      className="px-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 bg-white text-slate-900 transition-all"
                    />
                    <input
                      type="number"
                      placeholder="Hasta"
                      value={filters.maxYear || ''}
                      onChange={(e) => {
                        const value = e.target.value;
                        updateFilter('maxYear', value ? parseInt(value) : undefined);
                      }}
                      className="px-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 bg-white text-slate-900 transition-all"
                    />
                  </div>
                </div>
              </div>

              {/* Botones de acción */}
              <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-slate-200">
                {hasChatFilters && (
                  <button
                    onClick={resetToChatFilters}
                    className="flex-1 px-4 py-2.5 bg-blue-50 text-blue-700 font-semibold rounded-lg hover:bg-blue-100 border border-blue-200 transition-all duration-200"
                  >
                    Restablecer a preferencias del chat
                  </button>
                )}
                {hasActiveFilters && (
                  <button
                    onClick={clearAllFilters}
                    className="flex-1 px-4 py-2.5 bg-slate-100 text-slate-700 font-semibold rounded-lg hover:bg-slate-200 border border-slate-300 transition-all duration-200"
                  >
                    Limpiar todos los filtros
                  </button>
                )}
                <button
                  onClick={() => setIsOpen(false)}
                  className="flex-1 px-4 py-2.5 bg-gradient-to-r from-orange-500 to-orange-600 text-white font-semibold rounded-lg hover:from-orange-600 hover:to-orange-700 shadow-md hover:shadow-lg transition-all duration-200"
                >
                  Aplicar filtros
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
