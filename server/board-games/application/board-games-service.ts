import { SupabaseClient } from '@supabase/supabase-js';
import { Database } from '@lib/db/types';
import {
  AnyColumnSelection,
  SupabaseService,
  SupabaseOptions,
} from '@lib/db/supabase-service';
import { GetBoardGamesQueryDTO } from '../domain/board-games-dto';

export class BoardGamesService extends SupabaseService<'board_games'> {
  constructor(supabaseClient: SupabaseClient<Database>, user?: any) {
    super('board_games', supabaseClient, user);
  }

  async getAllBoardGames(queryParams: GetBoardGamesQueryDTO = {}) {
    const {
      page = 0,
      limit = 100,
      search,
      sortBy = 'rank',
      sortOrder = 'asc',
      minRank,
      maxRank,
      yearpublished,
      isExpansion,
    } = queryParams;

    const filters: SupabaseOptions<'board_games'>['filters'] = [];

    if (search) {
      filters.push({
        column: 'name',
        operator: 'ilike',
        value: `%${search}%`,
      });
    }

    if (minRank !== undefined) {
      filters.push({
        column: 'rank',
        operator: 'gte',
        value: minRank,
      });
    }

    if (maxRank !== undefined) {
      filters.push({
        column: 'rank',
        operator: 'lte',
        value: maxRank,
      });
    }

    if (yearpublished !== undefined) {
      filters.push({
        column: 'yearpublished',
        operator: 'eq',
        value: yearpublished,
      });
    }

    if (isExpansion !== undefined) {
      filters.push({
        column: 'is_expansion',
        operator: 'eq',
        value: isExpansion,
      });
    }

    return this.getMany({
      filters,
      page,
      limit,
      orderBy: {
        column: sortBy as AnyColumnSelection<'board_games'>,
        ascending: sortOrder === 'asc',
      },
    });
  }

  async getBoardGameById(id: number) {
    return this.get({
      filters: [
        {
          column: 'id',
          operator: 'eq',
          value: id,
        },
      ],
    });
  }
}
