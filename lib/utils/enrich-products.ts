/**
 * Funciones para enriquecer productos con información de rankings de board_games
 */

import { ProductData } from '../products-database';
import { Tables } from '../db/types';
import {
  BoardGameCategoryRankings,
  getActiveCategoryRankings,
} from '../types/board-game-rankings';
import { getSupabaseAdminClient } from '@server/_shared/infrastructure/supabase-client';
import { BoardGamesService } from '@server/board-games/application/board-games-service';

export type BoardGameRankingInfo = {
  rank: number | null;
  bayesaverage: number | null;
  average: number | null;
  usersrated: number | null;
  yearpublished: number | null;
  categoryRankings: BoardGameCategoryRankings;
};

export type ProductDataWithRankings = ProductData & {
  rankingInfo?: BoardGameRankingInfo;
};

/**
 * Comprueba si un valor numérico de BGG es válido para mostrar.
 * Considera inválidos: null, undefined, 0, "0", "00", NaN.
 */
export function isMeaningfulBGGNumber(
  value: number | string | null | undefined
): boolean {
  if (value === null || value === undefined) return false;
  const n = typeof value === 'string' ? parseFloat(value) : value;
  if (isNaN(n)) return false;
  return n > 0;
}

/**
 * Comprueba si hay datos útiles de BGG para mostrar.
 * Si todo son 0 / "00" / null, no hay información real del juego en BGG.
 */
export function hasMeaningfulBGGData(
  info: BoardGameRankingInfo | null | undefined
): boolean {
  if (!info) return false;
  if (isMeaningfulBGGNumber(info.rank)) return true;
  if (isMeaningfulBGGNumber(info.bayesaverage)) return true;
  if (isMeaningfulBGGNumber(info.yearpublished)) return true;
  const cats = getActiveCategoryRankings(info.categoryRankings);
  return cats.some((c) => isMeaningfulBGGNumber(c.rank));
}

/**
 * Enriquece un producto con información de rankings de board_games
 */
export async function enrichProductWithRankings(
  product: ProductData
): Promise<ProductDataWithRankings> {
  console.log(`🔍 [enrich-products] Starting enrichment for: "${product.gameName}"`);
  
  try {
    const supabaseAdmin = getSupabaseAdminClient();
    const boardGamesService = new BoardGamesService(supabaseAdmin);

    console.log(`🔎 [enrich-products] Searching board game in database for: "${product.gameName}"`);
    const boardGame = await boardGamesService.findBoardGameByName(
      product.gameName
    );

    if (!boardGame) {
      console.log(`❌ [enrich-products] No board game found for: "${product.gameName}"`);
      return product;
    }

    console.log(`✅ [enrich-products] Found board game:`, {
      name: boardGame.name,
      rank: boardGame.rank,
      bayesaverage: boardGame.bayesaverage,
      hasCategoryRankings: !!(
        boardGame.abstracts_rank ||
        boardGame.cgs_rank ||
        boardGame.childrensgames_rank ||
        boardGame.familygames_rank ||
        boardGame.partygames_rank ||
        boardGame.strategygames_rank ||
        boardGame.thematic_rank ||
        boardGame.wargames_rank
      ),
    });

    const rankingInfo: BoardGameRankingInfo = {
      rank: boardGame.rank,
      bayesaverage: boardGame.bayesaverage,
      average: boardGame.average,
      usersrated: boardGame.usersrated,
      yearpublished: boardGame.yearpublished,
      categoryRankings: {
        abstracts_rank: boardGame.abstracts_rank,
        cgs_rank: boardGame.cgs_rank,
        childrensgames_rank: boardGame.childrensgames_rank,
        familygames_rank: boardGame.familygames_rank,
        partygames_rank: boardGame.partygames_rank,
        strategygames_rank: boardGame.strategygames_rank,
        thematic_rank: boardGame.thematic_rank,
        wargames_rank: boardGame.wargames_rank,
      },
    };

    const enrichedProduct = {
      ...product,
      rankingInfo,
    };
    
    console.log(`✅ [enrich-products] Successfully enriched product: "${product.gameName}"`, {
      rank: rankingInfo.rank,
      bayesaverage: rankingInfo.bayesaverage,
      categoryRankingsCount: Object.values(rankingInfo.categoryRankings).filter(
        (r) => r !== null
      ).length,
    });

    return enrichedProduct;
  } catch (error) {
    console.error(
      `❌ [enrich-products] Error enriching product ${product.gameName} with rankings:`,
      error
    );
    return product;
  }
}

/**
 * Enriquece múltiples productos con información de rankings
 * Optimizado para hacer búsquedas en batch
 */
export async function enrichProductsWithRankings(
  products: ProductData[]
): Promise<ProductDataWithRankings[]> {
  console.log(`🚀 [enrich-products] Starting batch enrichment for ${products.length} products`);
  
  const supabaseAdmin = getSupabaseAdminClient();
  const boardGamesService = new BoardGamesService(supabaseAdmin);

  // Procesar en paralelo con límite de concurrencia
  const BATCH_SIZE = 10;
  const enrichedProducts: ProductDataWithRankings[] = [];

  for (let i = 0; i < products.length; i += BATCH_SIZE) {
    const batch = products.slice(i, i + BATCH_SIZE);
    console.log(`📦 [enrich-products] Processing batch ${Math.floor(i / BATCH_SIZE) + 1} (${batch.length} products)`);
    
    const batchPromises = batch.map((product) =>
      enrichProductWithRankings(product)
    );
    const batchResults = await Promise.all(batchPromises);
    enrichedProducts.push(...batchResults);
    
    console.log(`✅ [enrich-products] Completed batch ${Math.floor(i / BATCH_SIZE) + 1}`);
  }

  const enrichedCount = enrichedProducts.filter((p) => p.rankingInfo).length;
  console.log(`🎉 [enrich-products] Batch enrichment complete: ${enrichedCount}/${products.length} products enriched`);

  return enrichedProducts;
}

/**
 * Obtiene información de ranking para un producto específico
 * Útil cuando solo necesitas los rankings sin el producto completo
 */
export async function getRankingInfoForProduct(
  gameName: string
): Promise<BoardGameRankingInfo | null> {
  try {
    const supabaseAdmin = getSupabaseAdminClient();
    const boardGamesService = new BoardGamesService(supabaseAdmin);

    const boardGame = await boardGamesService.findBoardGameByName(gameName);

    if (!boardGame) {
      return null;
    }

    return {
      rank: boardGame.rank,
      bayesaverage: boardGame.bayesaverage,
      average: boardGame.average,
      usersrated: boardGame.usersrated,
      yearpublished: boardGame.yearpublished,
      categoryRankings: {
        abstracts_rank: boardGame.abstracts_rank,
        cgs_rank: boardGame.cgs_rank,
        childrensgames_rank: boardGame.childrensgames_rank,
        familygames_rank: boardGame.familygames_rank,
        partygames_rank: boardGame.partygames_rank,
        strategygames_rank: boardGame.strategygames_rank,
        thematic_rank: boardGame.thematic_rank,
        wargames_rank: boardGame.wargames_rank,
      },
    };
  } catch (error) {
    console.error(`Error getting ranking info for ${gameName}:`, error);
    return null;
  }
}

