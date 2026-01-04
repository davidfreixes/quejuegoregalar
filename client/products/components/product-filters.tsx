'use client';

import React, { useState, useEffect } from 'react';
import { FunnelIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { ProductFilters } from '@lib/utils/chat-preferences-to-filters';
import { ExtendedProductFilters } from '@lib/utils/product-filters';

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
    <div className="bg-white/90 backdrop-blur-sm rounded-xl border border-slate-200 shadow-md p-4 mb-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <FunnelIcon className="w-5 h-5 text-slate-600" />
          <h2 className="text-lg font-semibold text-slate-900">Filtros</h2>
          {hasChatFilters && (
            <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-700 rounded-full">
              Basado en tus preferencias
            </span>
          )}
        </div>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="text-slate-600 hover:text-slate-900 transition-colors"
        >
          {isOpen ? (
            <XMarkIcon className="w-5 h-5" />
          ) : (
            <FunnelIcon className="w-5 h-5" />
          )}
        </button>
      </div>

      {isOpen && (
        <div className="space-y-6">
          {/* Filtros del chat (solo lectura informativa) */}
          {hasChatFilters && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
              <p className="text-sm font-medium text-blue-900 mb-2">
                Filtros basados en tus preferencias del chat:
              </p>
              <div className="flex flex-wrap gap-2">
                {chatFilters.minPlayers !== undefined && (
                  <span className="px-2 py-1 text-xs bg-blue-100 text-blue-700 rounded">
                    {chatFilters.minPlayers}
                    {chatFilters.maxPlayers !== null
                      ? `-${chatFilters.maxPlayers}`
                      : '+'}{' '}
                    jugadores
                  </span>
                )}
                {chatFilters.minDuration !== undefined && (
                  <span className="px-2 py-1 text-xs bg-blue-100 text-blue-700 rounded">
                    {chatFilters.minDuration}
                    {chatFilters.maxDuration !== null
                      ? `-${chatFilters.maxDuration}`
                      : '+'}{' '}
                    min
                  </span>
                )}
                {chatFilters.experienceLevel && (
                  <span className="px-2 py-1 text-xs bg-blue-100 text-blue-700 rounded">
                    {chatFilters.experienceLevel.join(', ')}
                  </span>
                )}
                {chatFilters.feeling && (
                  <span className="px-2 py-1 text-xs bg-blue-100 text-blue-700 rounded">
                    {chatFilters.feeling.join(', ')}
                  </span>
                )}
                {chatFilters.priceRange && (
                  <span className="px-2 py-1 text-xs bg-blue-100 text-blue-700 rounded">
                    {chatFilters.priceRange.join(', ')}
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Ranking general */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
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
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
            >
              <option value="all">Todos</option>
              <option value="top-100">Top 100</option>
              <option value="top-500">Top 500</option>
              <option value="top-1000">Top 1000</option>
            </select>
          </div>

          {/* Rating */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Rating mínimo (Bayesian average)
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
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
            >
              <option value="">Sin filtro</option>
              <option value="7.0">7.0+</option>
              <option value="7.5">7.5+</option>
              <option value="8.0">8.0+</option>
              <option value="8.5">8.5+</option>
              <option value="9.0">9.0+</option>
            </select>
          </div>

          {/* Valoraciones mínimas */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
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
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
            >
              <option value="">Sin filtro</option>
              <option value="100">100+</option>
              <option value="500">500+</option>
              <option value="1000">1000+</option>
              <option value="5000">5000+</option>
            </select>
          </div>

          {/* Año de publicación */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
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
                className="px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
              <input
                type="number"
                placeholder="Hasta"
                value={filters.maxYear || ''}
                onChange={(e) => {
                  const value = e.target.value;
                  updateFilter('maxYear', value ? parseInt(value) : undefined);
                }}
                className="px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>
          </div>

          {/* Botones de acción */}
          <div className="flex gap-2 pt-2 border-t border-slate-200">
            {hasChatFilters && (
              <button
                onClick={resetToChatFilters}
                className="flex-1 px-4 py-2 bg-blue-100 text-blue-700 font-medium rounded-lg hover:bg-blue-200 transition-colors"
              >
                Restablecer a preferencias del chat
              </button>
            )}
            {hasActiveFilters && (
              <button
                onClick={clearAllFilters}
                className="flex-1 px-4 py-2 bg-slate-100 text-slate-700 font-medium rounded-lg hover:bg-slate-200 transition-colors"
              >
                Limpiar todos los filtros
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
