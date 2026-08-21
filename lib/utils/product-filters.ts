/**
 * Utilidades para filtrar productos según criterios
 */

import { ProductData } from '../products-database';
import { ProductFilters } from './chat-preferences-to-filters';

export interface ExtendedProductFilters extends ProductFilters {
  minRank?: number;
  maxRank?: number;
  minBayesianAverage?: number;
  minUsersRated?: number;
  minYear?: number;
  maxYear?: number;
  minPrice?: number;
  maxPrice?: number;
  categoryRankings?: {
    category: string;
    minRank?: number;
  }[];
}

export type { ProductFilters };

/**
 * Aplica filtros a un array de productos
 */
export function applyProductFilters(
  products: ProductData[],
  filters: ExtendedProductFilters
): ProductData[] {
  return products.filter((product) => {
    // Filtro por jugadores
    if (filters.minPlayers !== undefined) {
      if (product.maxPlayers < filters.minPlayers) {
        return false;
      }
    }
    if (filters.maxPlayers !== null && filters.maxPlayers !== undefined) {
      if (product.minPlayers > filters.maxPlayers) {
        return false;
      }
    }

    // Filtro por duración
    if (filters.minDuration !== undefined) {
      if (product.maxDuration < filters.minDuration) {
        return false;
      }
    }
    if (filters.maxDuration !== null && filters.maxDuration !== undefined) {
      if (product.minDuration > filters.maxDuration) {
        return false;
      }
    }

    // Filtro por nivel de experiencia
    if (filters.experienceLevel && filters.experienceLevel.length > 0) {
      if (!filters.experienceLevel.includes(product.experienceLevel)) {
        return false;
      }
    }

    // Filtro por feeling (tipo de juego)
    if (filters.feeling && filters.feeling.length > 0) {
      const hasMatchingFeeling = filters.feeling.some((feeling) =>
        product.feeling.includes(feeling)
      );
      if (!hasMatchingFeeling) {
        return false;
      }
    }

    // Filtro por theme (tema/mundo)
    if (filters.theme && filters.theme.length > 0) {
      const hasMatchingTheme = filters.theme.some((theme) =>
        product.theme.includes(theme)
      );
      if (!hasMatchingTheme) {
        return false;
      }
    }

    // Filtro por rango de precio
    if (filters.priceRange && filters.priceRange.length > 0) {
      const hasMatchingPriceRange = filters.priceRange.includes(product.priceRange);
      if (!hasMatchingPriceRange) {
        return false;
      }
    }

    // Filtro por rango de edad
    if (filters.ageRange && filters.ageRange.length > 0) {
      const hasMatchingAgeRange = filters.ageRange.some((ageRange) =>
        product.ageRange.includes(ageRange)
      );
      if (!hasMatchingAgeRange) {
        return false;
      }
    }

    // Filtro por precio numérico (si se proporciona)
    if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
      const productPrice = extractPrice(product.price);
      if (productPrice === null) {
        return false; // Si no hay precio, excluir
      }
      if (filters.minPrice !== undefined && productPrice < filters.minPrice) {
        return false;
      }
      if (filters.maxPrice !== undefined && productPrice > filters.maxPrice) {
        return false;
      }
    }

    return true;
  });
}

/**
 * Extrae el precio numérico de un string de precio
 */
function extractPrice(priceString?: string): number | null {
  if (!priceString) return null;

  // Buscar números en el string (ej: "37.86€" -> 37.86)
  const match = priceString.match(/(\d+[.,]?\d*)/);
  if (match) {
    return parseFloat(match[1].replace(',', '.'));
  }

  return null;
}

/**
 * Ordena productos según un criterio
 */
/**
 * Criterios de ordenación realmente implementados.
 *
 * Antes el tipo admitía también 'rank' y 'year': 'rank' ordenaba por nombre y
 * 'year' devolvía 0, así que la API aceptaba un orden que se ignoraba en
 * silencio. Para reintroducirlos hay que ordenar por rankingInfo, que se calcula
 * unas líneas más arriba en la ruta de API.
 */
export type ProductSortBy = 'rating' | 'price';

export function sortProducts(
  products: ProductData[],
  sortBy: ProductSortBy,
  sortOrder: 'asc' | 'desc' = 'asc'
): ProductData[] {
  const sorted = [...products];

  sorted.sort((a, b) => {
    let comparison = 0;

    switch (sortBy) {
      case 'rating':
        comparison = (a.rating || 0) - (b.rating || 0);
        break;
      case 'price':
        const priceA = extractPrice(a.price) || 0;
        const priceB = extractPrice(b.price) || 0;
        comparison = priceA - priceB;
        break;
    }

    return sortOrder === 'asc' ? comparison : -comparison;
  });

  return sorted;
}
