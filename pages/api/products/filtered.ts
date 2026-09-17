/**
 * API Route para obtener productos filtrados con paginación
 */

import type { NextApiRequest, NextApiResponse } from 'next';
import { PRODUCTS_DATABASE, ProductData } from '@lib/products-database';
import {
  enrichProductsWithRankings,
  ProductDataWithRankings,
} from '@lib/utils/enrich-products';
import {
  applyProductFilters,
  ExtendedProductFilters,
  sortProducts,
  type ProductSortBy,
} from '@lib/utils/product-filters';
import { convertChatPreferencesToFilters } from '@lib/utils/chat-preferences-to-filters';
import { getProductKey } from '@lib/utils/product-key';

export interface FilteredProductsRequest {
  offset?: number;
  limit?: number;
  filters?: ExtendedProductFilters;
  chatPreferences?: Record<string, string[]>;
  // Solo los criterios realmente implementados en sortProducts: 'rank' y
  // 'year' se aceptaban y se ignoraban en silencio.
  sortBy?: ProductSortBy;
  sortOrder?: 'asc' | 'desc';
  /**
   * Claves (getProductKey) de lo que el cliente YA está mostrando.
   *
   * Sin esto, "cargar más" pide 5 POSICIONES, no 5 productos nuevos: los que ya
   * estaban en pantalla -por ejemplo los que llegan del chat- se descartan al
   * deduplicar en el cliente y el usuario ve aparecer 1 tarjeta en vez de 5.
   * Excluyéndolos aquí, antes de recortar, cada página trae siempre `limit`
   * productos que el usuario no ha visto.
   *
   * El catálogo son 80 productos, así que la lista nunca pasa de unos pocos KB.
   */
  excludeKeys?: string[];
}

export interface FilteredProductsResponse {
  success: boolean;
  products?: ProductData[];
  total?: number;
  hasMore?: boolean;
  error?: string;
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<FilteredProductsResponse>
) {
  if (req.method !== 'POST') {
    return res
      .status(405)
      .json({ success: false, error: 'Method not allowed' });
  }

  try {
    const {
      offset = 0,
      limit = 20,
      filters = {},
      chatPreferences,
      sortBy = 'rating',
      sortOrder = 'desc',
      excludeKeys = [],
    } = req.body as FilteredProductsRequest;

    // Debug: Log request parameters
    if (process.env.NODE_ENV === 'development') {
      console.log('[API /products/filtered] Received request:', {
        offset,
        limit,
        hasChatPreferences: chatPreferences && Object.keys(chatPreferences).length > 0,
        hasFilters: Object.keys(filters).length > 0,
        chatPreferencesKeys: chatPreferences ? Object.keys(chatPreferences) : [],
        filtersKeys: Object.keys(filters),
      });
    }

    // Convertir preferencias del chat a filtros si están presentes
    let baseFilters: ExtendedProductFilters = {};
    if (chatPreferences && Object.keys(chatPreferences).length > 0) {
      baseFilters = convertChatPreferencesToFilters(chatPreferences);
    }

    // Combinar filtros del chat con filtros adicionales del usuario
    // Los filtros del usuario pueden ajustar los del chat, pero los del chat tienen prioridad
    const combinedFilters: ExtendedProductFilters = {
      ...baseFilters,
      ...filters,
      // Asegurar que los filtros del chat no se sobrescriban completamente
      minPlayers: filters.minPlayers ?? baseFilters.minPlayers,
      maxPlayers: filters.maxPlayers ?? baseFilters.maxPlayers,
      minDuration: filters.minDuration ?? baseFilters.minDuration,
      maxDuration: filters.maxDuration ?? baseFilters.maxDuration,
      experienceLevel: filters.experienceLevel ?? baseFilters.experienceLevel,
      feeling: filters.feeling ?? baseFilters.feeling,
      priceRange: filters.priceRange ?? baseFilters.priceRange,
      ageRange: filters.ageRange ?? baseFilters.ageRange,
    };

    // Obtener todos los productos de la base de datos
    const allProducts: ProductData[] = [...PRODUCTS_DATABASE];

    // Aplicar filtros
    const filteredProducts = applyProductFilters(allProducts, combinedFilters);

    // Aplicar filtros adicionales de ranking si están presentes
    // Primero enriquecer todos los productos filtrados una sola vez
    const needsRankingInfo =
      combinedFilters.minRank !== undefined ||
      combinedFilters.maxRank !== undefined ||
      combinedFilters.minBayesianAverage !== undefined ||
      combinedFilters.minUsersRated !== undefined ||
      combinedFilters.minYear !== undefined ||
      combinedFilters.maxYear !== undefined;

    let finalProducts: ProductDataWithRankings[] = filteredProducts;

    // Solo enriquecer si necesitamos información de ranking para los filtros
    if (needsRankingInfo) {
      finalProducts = await enrichProductsWithRankings(finalProducts);
    }

    // Filtrar por ranking si está especificado
    if (
      combinedFilters.minRank !== undefined ||
      combinedFilters.maxRank !== undefined
    ) {
      finalProducts = finalProducts.filter((product) => {
        if (!product.rankingInfo) return false;
        const rank = product.rankingInfo.rank;
        if (rank === null) return false;
        if (
          combinedFilters.minRank !== undefined &&
          rank < combinedFilters.minRank
        ) {
          return false;
        }
        if (
          combinedFilters.maxRank !== undefined &&
          rank > combinedFilters.maxRank
        ) {
          return false;
        }
        return true;
      });
    }

    // Filtrar por Bayesian average si está especificado
    if (combinedFilters.minBayesianAverage !== undefined) {
      finalProducts = finalProducts.filter((product) => {
        if (!product.rankingInfo) return false;
        const bayesianAverage = product.rankingInfo.bayesaverage;
        if (bayesianAverage === null) return false;
        return bayesianAverage >= combinedFilters.minBayesianAverage!;
      });
    }

    // Filtrar por número de valoraciones si está especificado
    if (combinedFilters.minUsersRated !== undefined) {
      finalProducts = finalProducts.filter((product) => {
        if (!product.rankingInfo) return false;
        const usersRated = product.rankingInfo.usersrated;
        if (usersRated === null) return false;
        return usersRated >= combinedFilters.minUsersRated!;
      });
    }

    // Filtrar por año si está especificado
    if (
      combinedFilters.minYear !== undefined ||
      combinedFilters.maxYear !== undefined
    ) {
      finalProducts = finalProducts.filter((product) => {
        if (!product.rankingInfo) return false;
        const year = product.rankingInfo.yearpublished;
        if (year === null) return false;
        if (
          combinedFilters.minYear !== undefined &&
          year < combinedFilters.minYear
        ) {
          return false;
        }
        if (
          combinedFilters.maxYear !== undefined &&
          year > combinedFilters.maxYear
        ) {
          return false;
        }
        return true;
      });
    }

    // Ordenar productos
    const sortedProducts = sortProducts(finalProducts, sortBy, sortOrder);

    // Quitar lo que el cliente ya tiene en pantalla, ANTES de recortar. Así la
    // página siempre sale llena de productos nuevos.
    const yaMostrados = new Set(excludeKeys);
    const pendientes =
      yaMostrados.size > 0
        ? sortedProducts.filter((p) => !yaMostrados.has(getProductKey(p)))
        : sortedProducts;

    // Aplicar paginación sobre lo que queda por enseñar.
    //
    // El `offset` se mantiene por compatibilidad con quien no envíe
    // excludeKeys; cuando se envían, la propia exclusión hace de cursor y el
    // offset sobra, porque lo ya servido deja de estar en la lista.
    const paginatedProducts =
      yaMostrados.size > 0
        ? pendientes.slice(0, limit)
        : pendientes.slice(offset, offset + limit);

    // Enriquecer productos con rankings antes de retornar (solo si no se enriquecieron antes)
    const enrichedProducts: ProductDataWithRankings[] = needsRankingInfo
      ? paginatedProducts
      : await enrichProductsWithRankings(paginatedProducts);

    // Convertir a formato Product para el frontend
    const formattedProducts = enrichedProducts.map((product): any => {
      return {
        // Estable: un id aleatorio rompe la key de React en el cliente y la
        // identificación de favoritos entre recargas.
        //
        // gameName primero, no el ASIN: hay ASIN repetidos entre juegos
        // distintos, así que dos productos diferentes recibían el mismo id y,
        // con él, la misma key de React. Mismo criterio que getProductKey.
        id: product.gameName || product.asin || product.title,
        title: product.title || product.gameName || 'Producto sin título',
        price: product.price,
        imageUrl: product.imageUrl,
        amazonUrl: product.amazonUrl,
        delivery: product.delivery || 'Entrega rápida',
        asin: product.asin,
        gameName: product.gameName,
        rankingInfo: product.rankingInfo,
      };
    });

    const hasMore =
      yaMostrados.size > 0
        ? pendientes.length > limit
        : offset + limit < sortedProducts.length;
    
    // Debug: Log response info
    if (process.env.NODE_ENV === 'development') {
      console.log('[API /products/filtered] Response:', {
        offset,
        limit,
        totalProducts: sortedProducts.length,
        returnedProducts: formattedProducts.length,
        hasMore,
        calculation: `${offset} + ${limit} < ${sortedProducts.length} = ${hasMore}`,
      });
    }

    return res.status(200).json({
      success: true,
      products: formattedProducts,
      total: sortedProducts.length,
      hasMore,
    });
  } catch (error) {
    console.error('Error fetching filtered products:', error);
    return res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Error desconocido',
    });
  }
}
