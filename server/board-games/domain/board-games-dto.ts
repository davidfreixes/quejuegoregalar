import * as yup from 'yup';
import { BoardGameCategory } from '@lib/types/board-game-rankings';

export const getBoardGamesQuerySchema = yup.object({
  page: yup.number().min(0).optional(),
  limit: yup.number().min(1).max(1000).optional(),
  search: yup.string().optional(),
  sortBy: yup.string().oneOf(['rank', 'name', 'yearpublished', 'bayesaverage', 'average', 'created_at']).optional(),
  sortOrder: yup.string().oneOf(['asc', 'desc']).optional(),
  minRank: yup.number().min(1).optional(),
  maxRank: yup.number().min(1).optional(),
  yearpublished: yup.number().min(1900).max(2100).optional(),
  isExpansion: yup.boolean().optional(),
  categoryRankings: yup.array().of(
    yup.string().oneOf([
      'abstracts',
      'cgs',
      'childrensgames',
      'familygames',
      'partygames',
      'strategygames',
      'thematic',
      'wargames',
    ])
  ).optional(),
});

export interface GetBoardGamesQueryDTO
  extends yup.InferType<typeof getBoardGamesQuerySchema> {}

