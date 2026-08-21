import { getSupabaseAdminClient } from '@server/_shared/infrastructure/supabase-client';
import { BoardGamesService } from '@server/board-games/application/board-games-service';
import { findProductsByGameName } from '@lib/products-database';

export interface TopBoardGame {
  id: number;
  name: string;
  rank: number | null;
  bayesaverage: number | null;
  yearpublished: number | null;
  categoryRank?: number | null;
  amazonUrl?: string | null;
  price?: string | null;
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

const resolveProductData = (name: string): { amazonUrl: string | null; price: string | null } => {
  const matches = findProductsByGameName(name);
  if (matches.length === 0) return { amazonUrl: null, price: null };
  return { amazonUrl: matches[0].amazonUrl, price: matches[0].price ?? null };
};

const mapWithCategoryRank = (
  games: Record<string, unknown>[],
  categoryField: string
): TopBoardGame[] => {
  return games
    .filter(
      (game) =>
        game.name &&
        game[categoryField] !== null &&
        game[categoryField] !== undefined
    )
    .map((game) => {
      const { amazonUrl, price } = resolveProductData(game.name as string);
      return {
        id: game.id as number,
        name: game.name as string,
        rank: game.rank as number | null,
        bayesaverage: game.bayesaverage as number | null,
        yearpublished: game.yearpublished as number | null,
        categoryRank: game[categoryField] as number | null,
        amazonUrl,
        price,
      };
    });
};

const validateGeneralTop = (games: Record<string, unknown>[]): TopBoardGame[] => {
  return games
    .filter(
      (game) =>
        game.name &&
        game.rank != null &&
        (game.rank as number) > 0 &&
        game.bayesaverage != null &&
        typeof game.bayesaverage === 'number' &&
        (game.bayesaverage as number) > 0
    )
    .map((game) => {
      const { amazonUrl, price } = resolveProductData(game.name as string);
      return {
        id: game.id as number,
        name: game.name as string,
        rank: game.rank as number,
        bayesaverage: game.bayesaverage as number,
        yearpublished: game.yearpublished as number | null,
        categoryRank: game.rank as number,
        amazonUrl,
        price,
      };
    });
};

/** Columna de ranking de cada categoría. */
const CATEGORY_COLUMNS = {
  family: 'familygames_rank',
  strategy: 'strategygames_rank',
  party: 'partygames_rank',
  thematic: 'thematic_rank',
  abstracts: 'abstracts_rank',
  children: 'childrensgames_rank',
  cgs: 'cgs_rank',
  wargames: 'wargames_rank',
} as const;

export type TopsCategory = keyof typeof CATEGORY_COLUMNS;

/**
 * Trae UNA categoría de tops.
 *
 * getTopsData lanza nueve consultas (más su count cada una: 18 viajes a la base
 * de datos). Las páginas /tops/[slug] y /top-10-juegos-mesa-2026 lo llamaban
 * para quedarse con una sola categoría, y al ser getServerSideProps eso se
 * repetía en cada visita y en cada rastreo.
 */
export async function getTopsCategory(
  category: TopsCategory,
  limit: number = 10
): Promise<TopBoardGame[]> {
  try {
    const supabaseAdmin = getSupabaseAdminClient();
    const boardGamesService = new BoardGamesService(supabaseAdmin);
    const column = CATEGORY_COLUMNS[category];

    const { data } = await boardGamesService.getMany({
      filters: [
        { column, operator: 'not.is', value: null },
        { column: 'is_expansion', operator: 'eq', value: false },
      ],
      limit,
      orderBy: { column, ascending: true },
      withCount: false,
    });

    return mapWithCategoryRank((data || []) as Record<string, unknown>[], column);
  } catch (error) {
    console.error(`Error en getTopsCategory(${category}):`, error);
    return [];
  }
}

/**
 * Trae el top general (por ranking global de BGG).
 */
export async function getTopsGeneral(
  limit: number = 10
): Promise<TopBoardGame[]> {
  try {
    const supabaseAdmin = getSupabaseAdminClient();
    const boardGamesService = new BoardGamesService(supabaseAdmin);

    const { data } = await boardGamesService.getMany({
      // rank > 0, no "not null": BoardGameGeek marca los juegos sin clasificar
      // con rank = 0, y en esta tabla son 142.532 de 172.431 filas. Con el
      // filtro anterior la consulta traía justo esas —el orden ascendente pone
      // los ceros primero— y validateGeneralTop las descartaba todas, así que el
      // top general salía vacío.
      filters: [
        { column: 'rank', operator: 'gt', value: 0 },
        { column: 'is_expansion', operator: 'neq', value: true },
      ],
      limit,
      orderBy: { column: 'rank', ascending: true },
      withCount: false,
    });

    return validateGeneralTop((data || []) as Record<string, unknown>[]);
  } catch (error) {
    console.error('Error en getTopsGeneral:', error);
    return [];
  }
}

/**
 * Fetches all BGG tops data (general + category rankings). Used by API route and getStaticProps.
 */
export async function getTopsData(
  limit: number = 10
): Promise<TopsResponse> {
  try {
    const supabaseAdmin = getSupabaseAdminClient();
    const boardGamesService = new BoardGamesService(supabaseAdmin);

    const [
      generalTop,
      familyTop,
      strategyTop,
      partyTop,
      thematicTop,
      abstractsTop,
      childrenTop,
      cgsTop,
      wargamesTop,
    ] = await Promise.all([
      boardGamesService.getMany({
        // Ver getTopsGeneral: rank = 0 significa "sin clasificar" en BGG.
        filters: [
          { column: 'rank', operator: 'gt', value: 0 },
          { column: 'is_expansion', operator: 'neq', value: true },
        ],
        limit,
        orderBy: { column: 'rank', ascending: true },
        withCount: false,
      }),
      boardGamesService.getMany({
        filters: [
          { column: 'familygames_rank', operator: 'not.is', value: null },
          { column: 'is_expansion', operator: 'eq', value: false },
        ],
        limit,
        orderBy: { column: 'familygames_rank', ascending: true },
        withCount: false,
      }),
      boardGamesService.getMany({
        filters: [
          { column: 'strategygames_rank', operator: 'not.is', value: null },
          { column: 'is_expansion', operator: 'eq', value: false },
        ],
        limit,
        orderBy: { column: 'strategygames_rank', ascending: true },
        withCount: false,
      }),
      boardGamesService.getMany({
        filters: [
          { column: 'partygames_rank', operator: 'not.is', value: null },
          { column: 'is_expansion', operator: 'eq', value: false },
        ],
        limit,
        orderBy: { column: 'partygames_rank', ascending: true },
        withCount: false,
      }),
      boardGamesService.getMany({
        filters: [
          { column: 'thematic_rank', operator: 'not.is', value: null },
          { column: 'is_expansion', operator: 'eq', value: false },
        ],
        limit,
        orderBy: { column: 'thematic_rank', ascending: true },
        withCount: false,
      }),
      boardGamesService.getMany({
        filters: [
          { column: 'abstracts_rank', operator: 'not.is', value: null },
          { column: 'is_expansion', operator: 'eq', value: false },
        ],
        limit,
        orderBy: { column: 'abstracts_rank', ascending: true },
        withCount: false,
      }),
      boardGamesService.getMany({
        filters: [
          { column: 'childrensgames_rank', operator: 'not.is', value: null },
          { column: 'is_expansion', operator: 'eq', value: false },
        ],
        limit,
        orderBy: { column: 'childrensgames_rank', ascending: true },
        withCount: false,
      }),
      boardGamesService.getMany({
        filters: [
          { column: 'cgs_rank', operator: 'not.is', value: null },
          { column: 'is_expansion', operator: 'eq', value: false },
        ],
        limit,
        orderBy: { column: 'cgs_rank', ascending: true },
        withCount: false,
      }),
      boardGamesService.getMany({
        filters: [
          { column: 'wargames_rank', operator: 'not.is', value: null },
          { column: 'is_expansion', operator: 'eq', value: false },
        ],
        limit,
        orderBy: { column: 'wargames_rank', ascending: true },
        withCount: false,
      }),
    ]);

    // Antes, si el top general salía vacío se rellenaba con el de estrategia.
    // Eso enmascaraba el bug del rank = 0: la portada y /top-10-juegos-mesa-2026
    // llevaban tiempo mostrando juegos de estrategia etiquetados como el Top 10
    // general de BoardGameGeek. Con el filtro corregido el fallback ya no hace
    // falta, y sustituir un ranking por otro distinto sin avisar es peor que no
    // mostrar nada.
    const validatedGeneral = generalTop.data
      ? validateGeneralTop(generalTop.data as Record<string, unknown>[])
      : [];

    return {
      success: true,
      ...(validatedGeneral.length > 0 && { general: validatedGeneral }),
      family: mapWithCategoryRank(
        (familyTop.data || []) as Record<string, unknown>[],
        'familygames_rank'
      ),
      strategy: mapWithCategoryRank(
        (strategyTop.data || []) as Record<string, unknown>[],
        'strategygames_rank'
      ),
      party: mapWithCategoryRank(
        (partyTop.data || []) as Record<string, unknown>[],
        'partygames_rank'
      ),
      thematic: mapWithCategoryRank(
        (thematicTop.data || []) as Record<string, unknown>[],
        'thematic_rank'
      ),
      abstracts: mapWithCategoryRank(
        (abstractsTop.data || []) as Record<string, unknown>[],
        'abstracts_rank'
      ),
      children: mapWithCategoryRank(
        (childrenTop.data || []) as Record<string, unknown>[],
        'childrensgames_rank'
      ),
      cgs: mapWithCategoryRank(
        (cgsTop.data || []) as Record<string, unknown>[],
        'cgs_rank'
      ),
      wargames: mapWithCategoryRank(
        (wargamesTop.data || []) as Record<string, unknown>[],
        'wargames_rank'
      ),
    };
  } catch (error) {
    console.error('Error in getTopsData:', error);
    return {
      success: false,
      error: 'Error al obtener los tops de BoardGameGeek',
    };
  }
}
