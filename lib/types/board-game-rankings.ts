/**
 * Tipos para rankings de categorías de juegos de mesa
 */

export type BoardGameCategoryRankings = {
  abstracts_rank: number | null;
  cgs_rank: number | null;
  childrensgames_rank: number | null;
  familygames_rank: number | null;
  partygames_rank: number | null;
  strategygames_rank: number | null;
  thematic_rank: number | null;
  wargames_rank: number | null;
};

export type BoardGameCategory =
  | 'abstracts'
  | 'cgs'
  | 'childrensgames'
  | 'familygames'
  | 'partygames'
  | 'strategygames'
  | 'thematic'
  | 'wargames';

export type CategoryRanking = {
  category: BoardGameCategory;
  rank: number;
};

/**
 * Obtiene los rankings de categorías que existen (no son null)
 */
export function getActiveCategoryRankings(
  rankings: BoardGameCategoryRankings
): CategoryRanking[] {
  const activeRankings: CategoryRanking[] = [];

  if (rankings.abstracts_rank !== null) {
    activeRankings.push({ category: 'abstracts', rank: rankings.abstracts_rank });
  }
  if (rankings.cgs_rank !== null) {
    activeRankings.push({ category: 'cgs', rank: rankings.cgs_rank });
  }
  if (rankings.childrensgames_rank !== null) {
    activeRankings.push({
      category: 'childrensgames',
      rank: rankings.childrensgames_rank,
    });
  }
  if (rankings.familygames_rank !== null) {
    activeRankings.push({
      category: 'familygames',
      rank: rankings.familygames_rank,
    });
  }
  if (rankings.partygames_rank !== null) {
    activeRankings.push({ category: 'partygames', rank: rankings.partygames_rank });
  }
  if (rankings.strategygames_rank !== null) {
    activeRankings.push({
      category: 'strategygames',
      rank: rankings.strategygames_rank,
    });
  }
  if (rankings.thematic_rank !== null) {
    activeRankings.push({ category: 'thematic', rank: rankings.thematic_rank });
  }
  if (rankings.wargames_rank !== null) {
    activeRankings.push({ category: 'wargames', rank: rankings.wargames_rank });
  }

  return activeRankings.sort((a, b) => a.rank - b.rank);
}

/**
 * Obtiene el nombre legible de una categoría
 */
export function getCategoryDisplayName(category: BoardGameCategory): string {
  const displayNames: Record<BoardGameCategory, string> = {
    abstracts: 'Abstractos',
    cgs: 'Juegos de Cartas/Coleccionables',
    childrensgames: 'Juegos Infantiles',
    familygames: 'Juegos Familiares',
    partygames: 'Juegos de Fiesta',
    strategygames: 'Juegos de Estrategia',
    thematic: 'Juegos Temáticos',
    wargames: 'Juegos de Guerra',
  };
  return displayNames[category];
}

