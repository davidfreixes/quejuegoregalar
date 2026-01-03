import { Tables } from '@lib/db/types';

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
}

export interface BoardGamesResponse {
  data: BoardGame[];
  totalCount: number;
}

export interface BoardGameResponse {
  data: BoardGame;
}

