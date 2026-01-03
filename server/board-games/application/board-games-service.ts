import { SupabaseClient } from '@supabase/supabase-js';
import { Database } from '@lib/db/types';
import {
  AnyColumnSelection,
  SupabaseService,
  SupabaseOptions,
} from '@lib/db/supabase-service';
import { GetBoardGamesQueryDTO } from '../domain/board-games-dto';
import {
  normalizeGameName,
  extractKeyWords,
  calculateNameSimilarity,
} from '../../../lib/utils/game-name-matcher';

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
      categoryRankings,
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

    // Filtrar por categorías de rankings (si tiene ranking en esa categoría)
    // Nota: Supabase filters no soporta OR directamente, así que aplicamos
    // el filtro de la primera categoría. Para múltiples categorías con OR,
    // se necesitaría hacer múltiples queries y combinar resultados.
    if (categoryRankings && categoryRankings.length > 0) {
      const columnMap: Record<string, AnyColumnSelection<'board_games'>> = {
        abstracts: 'abstracts_rank',
        cgs: 'cgs_rank',
        childrensgames: 'childrensgames_rank',
        familygames: 'familygames_rank',
        partygames: 'partygames_rank',
        strategygames: 'strategygames_rank',
        thematic: 'thematic_rank',
        wargames: 'wargames_rank',
      };

      const firstCategory = categoryRankings[0];
      const column = columnMap[firstCategory];
      if (column) {
        filters.push({
          column,
          operator: 'not.is',
          value: null,
        } as any);
      }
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

  /**
   * Busca un juego de mesa por nombre con matching flexible
   * Intenta múltiples estrategias: exacto, parcial, normalizado, palabras clave
   */
  async findBoardGameByName(gameName: string) {
    console.log(`🔍 [BoardGamesService] Searching for game: "${gameName}"`);

    const normalizedSearch = normalizeGameName(gameName);
    const keywords = extractKeyWords(gameName);

    console.log(
      `🔧 [BoardGamesService] Normalized name: "${normalizedSearch}"`
    );
    console.log(`🔑 [BoardGamesService] Keywords:`, keywords);

    // Estrategia 1: Búsqueda exacta (case-insensitive)
    console.log(`📋 [BoardGamesService] Strategy 1: Exact match`);
    const exactMatch = await this.getMany({
      filters: [
        {
          column: 'name',
          operator: 'ilike',
          value: gameName.trim(),
        },
      ],
      limit: 1,
    });

    if (exactMatch.data && exactMatch.data.length > 0) {
      console.log(
        `✅ [BoardGamesService] Found exact match: "${exactMatch.data[0].name}"`
      );
      return exactMatch.data[0];
    }
    console.log(`❌ [BoardGamesService] No exact match found`);

    // Estrategia 2: Búsqueda parcial con ILIKE
    console.log(`📋 [BoardGamesService] Strategy 2: Partial match`);
    const partialMatch = await this.getMany({
      filters: [
        {
          column: 'name',
          operator: 'ilike',
          value: `%${gameName.trim()}%`,
        },
      ],
      limit: 10,
    });

    if (partialMatch.data && partialMatch.data.length > 0) {
      console.log(
        `📊 [BoardGamesService] Found ${partialMatch.data.length} partial matches`
      );

      // Si hay múltiples resultados, buscar el más similar
      if (partialMatch.data.length === 1) {
        console.log(
          `✅ [BoardGamesService] Single partial match: "${partialMatch.data[0].name}"`
        );
        return partialMatch.data[0];
      }

      // Calcular similitud y retornar el mejor match
      let bestMatch = partialMatch.data[0];
      let bestScore = calculateNameSimilarity(gameName, bestMatch.name);

      for (const game of partialMatch.data.slice(1)) {
        const score = calculateNameSimilarity(gameName, game.name);
        if (score > bestScore) {
          bestScore = score;
          bestMatch = game;
        }
      }

      console.log(
        `📈 [BoardGamesService] Best similarity score: ${bestScore.toFixed(2)}`
      );

      // Solo retornar si la similitud es razonable (>= 0.6)
      if (bestScore >= 0.6) {
        console.log(
          `✅ [BoardGamesService] Found partial match: "${
            bestMatch.name
          }" (score: ${bestScore.toFixed(2)})`
        );
        return bestMatch;
      }
      console.log(
        `❌ [BoardGamesService] Similarity score too low (${bestScore.toFixed(
          2
        )} < 0.6)`
      );
    }

    // Estrategia 3: Búsqueda por palabras clave principales
    // Buscar por cada keyword y combinar resultados únicos
    if (keywords.length > 0) {
      console.log(`📋 [BoardGamesService] Strategy 3: Keyword search`);
      const allMatches: any[] = [];
      const seenIds = new Set<number>();

      // Buscar por cada keyword y combinar resultados únicos
      for (const keyword of keywords) {
        console.log(
          `🔑 [BoardGamesService] Searching for keyword: "${keyword}"`
        );
        const keywordSearch = await this.getMany({
          filters: [
            {
              column: 'name',
              operator: 'ilike',
              value: `%${keyword}%`,
            },
          ],
          limit: 10,
        });

        if (keywordSearch.data) {
          console.log(
            `📊 [BoardGamesService] Found ${keywordSearch.data.length} matches for keyword "${keyword}"`
          );
          for (const game of keywordSearch.data) {
            if (!seenIds.has(game.id)) {
              seenIds.add(game.id);
              allMatches.push(game);
            }
          }
        }
      }

      if (allMatches.length > 0) {
        console.log(
          `📊 [BoardGamesService] Total unique keyword matches: ${allMatches.length}`
        );

        // Buscar el mejor match por similitud
        let bestMatch = allMatches[0];
        let bestScore = calculateNameSimilarity(gameName, bestMatch.name);

        for (const game of allMatches.slice(1)) {
          const score = calculateNameSimilarity(gameName, game.name);
          if (score > bestScore) {
            bestScore = score;
            bestMatch = game;
          }
        }

        console.log(
          `📈 [BoardGamesService] Best keyword similarity score: ${bestScore.toFixed(
            2
          )}`
        );

        // Solo retornar si la similitud es razonable (>= 0.5)
        if (bestScore >= 0.5) {
          console.log(
            `✅ [BoardGamesService] Found keyword match: "${
              bestMatch.name
            }" (score: ${bestScore.toFixed(2)})`
          );
          return bestMatch;
        }
        console.log(
          `❌ [BoardGamesService] Keyword similarity score too low (${bestScore.toFixed(
            2
          )} < 0.5)`
        );
      }
    }

    console.log(`❌ [BoardGamesService] No match found for: "${gameName}"`);
    return null;
  }
}
