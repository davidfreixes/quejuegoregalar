/**
 * Enriquecimiento de productos con los rankings de board_games.
 *
 * OJO: este módulo importa el cliente admin de Supabase, así que NO debe
 * importarse desde componentes de cliente. Las utilidades puras que antes vivían
 * aquí (isMeaningfulBGGNumber, hasMeaningfulBGGData) están en
 * lib/utils/bgg-numbers.ts precisamente por eso.
 */

import { ProductData } from '../products-database';
import { getSupabaseAdminClient } from '@server/_shared/infrastructure/supabase-client';
import { BoardGamesService } from '@server/board-games/application/board-games-service';
import { normalizeGameName } from './game-name-matcher';

/**
 * Cuántos productos sin coincidencia exacta se resuelven con búsqueda difusa.
 * Por encima de este número se devuelven sin rankings, para no reintroducir el
 * N+1 que esta función vino a eliminar.
 */
const FUZZY_FALLBACK_LIMIT = 5;

// Se re-exportan para no romper a los consumidores de servidor que ya los
// importaban desde aquí.
export type { BoardGameRankingInfo } from './bgg-numbers';
export { isMeaningfulBGGNumber, hasMeaningfulBGGData } from './bgg-numbers';

import type { BoardGameRankingInfo } from './bgg-numbers';

export type ProductDataWithRankings = ProductData & {
  rankingInfo?: BoardGameRankingInfo;
};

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
 * Enriquece múltiples productos con información de rankings.
 *
 * Una sola consulta para todo el lote.
 *
 * Antes esta función iteraba los productos llamando a
 * enrichProductWithRankings, y cada llamada ejecutaba findBoardGameByName, que
 * hace hasta 2 + N_keywords consultas de matching difuso. Y cada getMany del
 * servicio lanzaba además su propio count. Para una página de 20 productos eran
 * fácilmente más de 100 viajes a la base de datos en una única petición HTTP.
 *
 * Ahora se traen de golpe todos los juegos cuyo nombre normalizado coincide con
 * alguno de los productos, y el emparejamiento se hace en memoria. El coste pasa
 * de O(productos × consultas) a una consulta constante.
 */
export async function enrichProductsWithRankings(
  products: ProductData[]
): Promise<ProductDataWithRankings[]> {
  if (products.length === 0) return [];

  try {
    const supabaseAdmin = getSupabaseAdminClient();
    const boardGamesService = new BoardGamesService(supabaseAdmin);

    // Una consulta: todos los juegos cuyo nombre coincida exactamente
    // (case-insensitive) con alguno de los productos del lote.
    const names = Array.from(
      new Set(products.map((p) => p.gameName.trim()).filter(Boolean))
    );

    const { data } = await boardGamesService.getMany({
      filters: [{ column: 'name', operator: 'in', value: names }],
      limit: Math.max(names.length * 4, 50),
      withCount: false,
    });

    const rows = (data || []) as Array<Record<string, any>>;

    // Índice por nombre normalizado para emparejar en memoria.
    const byNormalizedName = new Map<string, Record<string, any>>();
    for (const row of rows) {
      if (!row?.name) continue;
      const key = normalizeGameName(row.name);
      // Si dos filas normalizan igual, gana la de mejor ranking.
      const existing = byNormalizedName.get(key);
      if (!existing || (row.rank != null && (existing.rank == null || row.rank < existing.rank))) {
        byNormalizedName.set(key, row);
      }
    }

    const toRankingInfo = (row: Record<string, any>): BoardGameRankingInfo => ({
      rank: row.rank,
      bayesaverage: row.bayesaverage,
      average: row.average,
      usersrated: row.usersrated,
      yearpublished: row.yearpublished,
      categoryRankings: {
        abstracts_rank: row.abstracts_rank,
        cgs_rank: row.cgs_rank,
        childrensgames_rank: row.childrensgames_rank,
        familygames_rank: row.familygames_rank,
        partygames_rank: row.partygames_rank,
        strategygames_rank: row.strategygames_rank,
        thematic_rank: row.thematic_rank,
        wargames_rank: row.wargames_rank,
      },
    });

    const enriched: ProductDataWithRankings[] = products.map((product) => {
      const row = byNormalizedName.get(normalizeGameName(product.gameName));
      return row ? { ...product, rankingInfo: toRankingInfo(row) } : product;
    });

    // Los que no han encajado por nombre exacto se resuelven con la búsqueda
    // difusa, pero solo esos: en la práctica son pocos, así que el N+1 queda
    // acotado en lugar de aplicarse a todo el lote.
    const unmatched = enriched.filter((p) => !p.rankingInfo);
    if (unmatched.length > 0 && unmatched.length <= FUZZY_FALLBACK_LIMIT) {
      const resolved = await Promise.all(
        unmatched.map(async (product) => {
          const boardGame = await boardGamesService.findBoardGameByName(
            product.gameName
          );
          return boardGame
            ? { gameName: product.gameName, info: toRankingInfo(boardGame as any) }
            : null;
        })
      );

      const fuzzy = new Map(
        resolved.filter(Boolean).map((r) => [r!.gameName, r!.info])
      );

      return enriched.map((p) =>
        p.rankingInfo || !fuzzy.has(p.gameName)
          ? p
          : { ...p, rankingInfo: fuzzy.get(p.gameName) }
      );
    }

    return enriched;
  } catch (error) {
    console.error('[enrich-products] Error enriqueciendo el lote:', error);
    // Sin rankings el producto sigue siendo utilizable, así que se devuelve tal cual.
    return products;
  }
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

