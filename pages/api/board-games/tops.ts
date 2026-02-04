import { NextApiRequest, NextApiResponse } from 'next';
import { getSupabaseAdminClient } from '@server/_shared/infrastructure/supabase-client';
import { BoardGamesService } from '@server/board-games/application/board-games-service';

export interface TopBoardGame {
  id: number;
  name: string;
  rank: number | null;
  bayesaverage: number | null;
  yearpublished: number | null;
  categoryRank?: number | null;
}

export interface TopsResponse {
  success: boolean;
  general?: TopBoardGame[];
  family?: TopBoardGame[];
  strategy?: TopBoardGame[];
  party?: TopBoardGame[];
  thematic?: TopBoardGame[];
  abstracts?: TopBoardGame[];
  children?: TopBoardGame[];
  cgs?: TopBoardGame[];
  wargames?: TopBoardGame[];
  error?: string;
}

const buildBoardGamesService = () => {
  const supabaseAdmin = getSupabaseAdminClient();
  return new BoardGamesService(supabaseAdmin);
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<TopsResponse>
) {
  if (req.method !== 'GET') {
    return res.status(405).json({ success: false, error: 'Method not allowed' });
  }

  try {
    const boardGamesService = buildBoardGamesService();
    const limit = parseInt((req.query.limit as string) || '10', 10);

    // Top General (por rank)
    // Usar neq true para incluir is_expansion false y null (evitar excluir juegos sin valor)
    const generalTop = await boardGamesService.getMany({
      filters: [
        { column: 'rank', operator: 'not.is', value: null },
        { column: 'is_expansion', operator: 'neq', value: true },
      ],
      limit,
      orderBy: { column: 'rank', ascending: true },
    });

    // Top Familia (por familygames_rank)
    const familyTop = await boardGamesService.getMany({
      filters: [
        { column: 'familygames_rank', operator: 'not.is', value: null },
        { column: 'is_expansion', operator: 'eq', value: false },
      ],
      limit,
      orderBy: { column: 'familygames_rank', ascending: true },
    });

    // Top Estrategia (por strategygames_rank)
    const strategyTop = await boardGamesService.getMany({
      filters: [
        { column: 'strategygames_rank', operator: 'not.is', value: null },
        { column: 'is_expansion', operator: 'eq', value: false },
      ],
      limit,
      orderBy: { column: 'strategygames_rank', ascending: true },
    });

    // Top Party (por partygames_rank)
    const partyTop = await boardGamesService.getMany({
      filters: [
        { column: 'partygames_rank', operator: 'not.is', value: null },
        { column: 'is_expansion', operator: 'eq', value: false },
      ],
      limit,
      orderBy: { column: 'partygames_rank', ascending: true },
    });

    // Top Temático (por thematic_rank)
    const thematicTop = await boardGamesService.getMany({
      filters: [
        { column: 'thematic_rank', operator: 'not.is', value: null },
        { column: 'is_expansion', operator: 'eq', value: false },
      ],
      limit,
      orderBy: { column: 'thematic_rank', ascending: true },
    });

    // Top Abstractos (por abstracts_rank)
    const abstractsTop = await boardGamesService.getMany({
      filters: [
        { column: 'abstracts_rank', operator: 'not.is', value: null },
        { column: 'is_expansion', operator: 'eq', value: false },
      ],
      limit,
      orderBy: { column: 'abstracts_rank', ascending: true },
    });

    // Top Niños (por childrensgames_rank)
    const childrenTop = await boardGamesService.getMany({
      filters: [
        { column: 'childrensgames_rank', operator: 'not.is', value: null },
        { column: 'is_expansion', operator: 'eq', value: false },
      ],
      limit,
      orderBy: { column: 'childrensgames_rank', ascending: true },
    });

    // Top CGS (por cgs_rank)
    const cgsTop = await boardGamesService.getMany({
      filters: [
        { column: 'cgs_rank', operator: 'not.is', value: null },
        { column: 'is_expansion', operator: 'eq', value: false },
      ],
      limit,
      orderBy: { column: 'cgs_rank', ascending: true },
    });

    // Top Wargames (por wargames_rank)
    const wargamesTop = await boardGamesService.getMany({
      filters: [
        { column: 'wargames_rank', operator: 'not.is', value: null },
        { column: 'is_expansion', operator: 'eq', value: false },
      ],
      limit,
      orderBy: { column: 'wargames_rank', ascending: true },
    });

    // Mapear resultados con categoryRank y validar datos
    const mapWithCategoryRank = (
      games: any[],
      categoryField: string
    ): TopBoardGame[] => {
      return games
        .filter(
          (game) =>
            game.name &&
            game[categoryField] !== null &&
            game[categoryField] !== undefined
        )
        .map((game) => ({
          id: game.id,
          name: game.name,
          rank: game.rank,
          bayesaverage: game.bayesaverage,
          yearpublished: game.yearpublished,
          categoryRank: game[categoryField],
        }));
    };

    // Validar que el top general tenga la información mínima necesaria
    // Excluir juegos con rating 0 o sin nota válida; yearpublished es opcional (la UI lo maneja)
    const validateGeneralTop = (games: any[]): TopBoardGame[] => {
      return games
        .filter(
          (game) =>
            game.name &&
            game.rank != null &&
            game.rank > 0 &&
            game.bayesaverage != null &&
            typeof game.bayesaverage === 'number' &&
            game.bayesaverage > 0 // Excluir ratings de 0.00
        )
        .map((game) => ({
          id: game.id,
          name: game.name,
          rank: game.rank,
          bayesaverage: game.bayesaverage,
          yearpublished: game.yearpublished,
          categoryRank: game.rank,
        }));
    };

    let validatedGeneral = generalTop.data
      ? validateGeneralTop(generalTop.data)
      : [];

    // Fallback: si general está vacío pero strategy tiene datos, usar strategy (top global suele coincidir)
    if (validatedGeneral.length === 0) {
      const strategyData = mapWithCategoryRank(
        strategyTop.data || [],
        'strategygames_rank'
      );
      if (strategyData.length > 0) {
        validatedGeneral = strategyData.slice(0, limit).map((g) => ({
          ...g,
          categoryRank: g.rank,
        }));
      }
    }

    return res.status(200).json({
      success: true,
      // Siempre incluir general si hay datos (validados o fallback)
      ...(validatedGeneral.length > 0 && { general: validatedGeneral }),
      family: mapWithCategoryRank(familyTop.data || [], 'familygames_rank'),
      strategy: mapWithCategoryRank(strategyTop.data || [], 'strategygames_rank'),
      party: mapWithCategoryRank(partyTop.data || [], 'partygames_rank'),
      thematic: mapWithCategoryRank(thematicTop.data || [], 'thematic_rank'),
      abstracts: mapWithCategoryRank(abstractsTop.data || [], 'abstracts_rank'),
      children: mapWithCategoryRank(childrenTop.data || [], 'childrensgames_rank'),
      cgs: mapWithCategoryRank(cgsTop.data || [], 'cgs_rank'),
      wargames: mapWithCategoryRank(wargamesTop.data || [], 'wargames_rank'),
    });
  } catch (error) {
    console.error('Error fetching tops:', error);
    return res.status(500).json({
      success: false,
      error: 'Error al obtener los tops de BoardGameGeek',
    });
  }
}
