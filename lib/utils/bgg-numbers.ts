/**
 * Utilidades puras para interpretar los números que devuelve BoardGameGeek.
 *
 * Están en su propio módulo, sin ningún import de servidor, porque las usan
 * componentes de cliente (product-grid, product-carousel) y structured-data.
 *
 * Antes vivían en lib/utils/enrich-products.ts, que importa
 * getSupabaseAdminClient. Como structured-data.ts importaba de ahí
 * isMeaningfulBGGNumber —una función de tres líneas que compara un número— la
 * cadena PageHead → page-schema → structured-data → enrich-products metía
 * @supabase/ssr y @supabase/supabase-js en el bundle de TODAS las páginas,
 * incluidas las ocho guías estáticas que no tocan la base de datos: 216 KB
 * (~70 KB gzip) por página.
 */

import {
  BoardGameCategoryRankings,
  getActiveCategoryRankings,
} from '../types/board-game-rankings';

export type BoardGameRankingInfo = {
  rank: number | null;
  bayesaverage: number | null;
  average: number | null;
  usersrated: number | null;
  yearpublished: number | null;
  categoryRankings: BoardGameCategoryRankings;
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
