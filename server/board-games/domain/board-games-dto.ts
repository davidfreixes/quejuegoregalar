import * as yup from 'yup';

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
});

export interface GetBoardGamesQueryDTO
  extends yup.InferType<typeof getBoardGamesQuerySchema> {}

