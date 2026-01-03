import { Tables } from '@lib/db/types';
import { BoardGameCategoryRankings, BoardGameCategory } from '@lib/types/board-game-rankings';

export type BoardGame = Tables<'board_games'>;

export interface BoardGamesFilters {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: 'rank' | 'name' | 'yearpublished' | 'bayesaverage' | 'average' | 'created_at';
  sortOrder?: 'asc' | 'desc';
  minRank?: number;
  maxRank?: number;
  yearpublished?: number;
  isExpansion?: boolean;
  // Filtros por categorías de rankings
  categoryRankings?: BoardGameCategory[];
}

export interface BoardGamesResponse {
  data: BoardGame[];
  totalCount: number;
}

export interface BoardGameResponse {
  data: BoardGame;
}

// Re-exportar tipos de rankings para uso en componentes
export type { BoardGameCategoryRankings, BoardGameCategory } from '@lib/types/board-game-rankings';

