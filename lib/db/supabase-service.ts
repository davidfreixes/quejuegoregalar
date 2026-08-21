import { PostgrestError, SupabaseClient, User } from '@supabase/supabase-js';
import { createBrowserClient } from '@supabase/ssr';
import { logError } from '../../middlewares/error';
import { Nullable } from '@utils/nullable';
import { Database } from './types';

export type SupabaseResponse<T> = {
  data: T;
  error: Nullable<string>;
  status: number;
  totalCount: number;
};

type DbTables = Database['public']['Tables'];
type DbViews = Database['public']['Views'];
export type TableName = keyof DbTables;
export type ViewName = keyof DbViews;
type DbTable<T extends TableName> = DbTables[T]['Row'];
type DbView<T extends ViewName> = DbViews[T]['Row'];
export type DbInsert<T extends TableName> = DbTables[T]['Insert'];
export type DbUpdate<T extends TableName> = DbTables[T]['Update'];
type ReferencedRelations<T extends TableName> = Extract<
  DbTables[T]['Relationships'][number],
  { referencedRelation: string }
>['referencedRelation'];
type ReferencedRelationsView<T extends ViewName> = Extract<
  DbViews[T]['Relationships'][number],
  { referencedRelation: string }
>['referencedRelation'];

type DbTableColumns<T extends TableName> = keyof DbTable<T>;
type ColumnSelection<T extends TableName> = DbTableColumns<T> | '*';

type ColumnList = string;
type ReferencedRelationColumns = ColumnList; // Typescript cannot infer attributes from the table, we leave it as a string for now
type RelatedColumnSelection<
  T extends TableName,
  R extends ReferencedRelations<T>
> = `${R}(${ReferencedRelationColumns})`;
export type AnyColumnSelection<T extends TableName> =
  | ColumnSelection<T>
  | RelatedColumnSelection<T, ReferencedRelations<T>>
  | ReferencedRelations<T>
  | `${TableName}(${string})`
  | `${TableName}:${string}(${string})`
  | `${string}:${TableName}(${string})`
  | `${TableName}.${string}`
  | `${TableName}!inner(${string})`
  | `${TableName}!${string}`
  | `${string}:${TableName}!${string}`;

export type AllColumns<T extends TableName> = DbTable<T> & {
  [R in ReferencedRelations<T>]?: DbTable<Extract<R, TableName>>;
} & { [key: string]: any };
export type AllColumnsView<T extends ViewName> = DbView<T> & {
  [R in ReferencedRelationsView<T>]?: DbTable<Extract<R, TableName>>;
} & { [key: string]: any };

export type FilterOperator =
  | 'eq'
  | 'neq'
  | 'gt'
  | 'gte'
  | 'lt'
  | 'lte'
  | 'like'
  | 'ilike'
  | 'is'
  | 'not.is'
  | 'in'
  | 'contains'
  | 'containedBy';
export type SupabaseFilter<T extends TableName> = {
  column: AnyColumnSelection<T>;
  operator: FilterOperator;
  value: string | number | boolean | string[] | number[] | boolean[] | Date;
};

export type AllEnums = Database['public']['Enums'];

export type DynamicSelectedColumns<
  T extends TableName,
  Columns extends AnyColumnSelection<T>[]
> = {
  [P in Columns[number]]: DbTable<T>[Extract<P, keyof DbTable<T>>];
};

export type SupabaseOptions<T extends TableName> = {
  selectColumns?: AnyColumnSelection<T>[];
  filters?: SupabaseFilter<T>[];
  page?: number;
  limit?: number;
  /**
   * Si es false, getMany no lanza la consulta extra de count y totalCount vale
   * el número de filas devueltas. Por defecto true por compatibilidad, pero
   * conviene desactivarlo cuando nadie usa el total: duplicaba los viajes a la
   * base de datos en todas las llamadas.
   */
  withCount?: boolean;
  orderBy?: {
    column: AnyColumnSelection<T>;
    ascending: boolean;
  };
  user?: User;
};

// TODO: To be refactored when using RLS
const protectedTables: string[] = [];

export class SupabaseService<T extends TableName> {
  protected tableName: TableName;
  protected supabaseClient: SupabaseClient<Database>;
  protected caller?: User;

  constructor(
    tableName: TableName,
    supabaseClient?: SupabaseClient<Database>,
    caller?: User
  ) {
    this.tableName = tableName;
    this.supabaseClient = (supabaseClient ||
      createBrowserClient<Database>(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
      )) as unknown as SupabaseClient<Database>;
    this.caller = caller;
  }

  protected addAuth(query: any, user?: User) {
    const authUser = user || this.caller;
    if (protectedTables.includes(this.tableName)) {
      if (authUser) {
        // Add auth logic here if needed
      }
    }
    return query;
  }

  // query type "PostgrestFilterBuilder" is not exported from supabase client, but type is inferred from instantiation
  protected applyFilters = (query: any, filters: any[]) => {
    filters.forEach(({ column, operator, value }) => {
      switch (operator) {
        case 'eq':
          query = query.eq(column, value);
          break;
        case 'neq':
          query = query.neq(column, value);
          break;
        case 'gt':
          query = query.gt(column, value);
          break;
        case 'gte':
          query = query.gte(column, value);
          break;
        case 'lt':
          query = query.lt(column, value);
          break;
        case 'lte':
          query = query.lte(column, value);
          break;
        case 'like':
          query = query.like(column, value);
          break;
        case 'ilike':
          query = query.ilike(column, value);
          break;
        case 'is':
          query = query.is(column, value);
          break;
        case 'in':
          query = query.in(column, value);
          break;
        case 'contains':
          query = query.contains(column, value);
          break;
        case 'containedBy':
          query = query.containedBy(column, value);
          break;
        case 'not.is':
          query = query.not(column, 'is', value);
          break;
        default:
          break;
      }
    });
    return query;
  };

  protected handleQueryError = (
    error: PostgrestError
  ): SupabaseResponse<null> => {
    logError(error);
    return {
      data: null,
      error: error.message,
      status: 500,
      totalCount: 0,
    };
  };

  create = async (
    insertData: any,
    { selectColumns = ['*'] }: any = { selectColumns: ['*'] }
  ): Promise<SupabaseResponse<Nullable<AllColumns<T>>>> => {
    try {
      let query = this.supabaseClient.from(this.tableName).insert(insertData);
      if (selectColumns !== null) {
        // @ts-expect-error el tipo de retorno cambia al encadenar select().single()
        // sobre un insert(); PostgREST lo admite pero los tipos generados no lo
        // modelan.
        query = query.select(selectColumns.join(',')).single();
      }
      const { data, status } = await query.throwOnError();
      return {
        data: data as unknown as AllColumns<T>,
        error: null,
        status,
        totalCount: 1,
      };
    } catch (e) {
      return this.handleQueryError(e as PostgrestError);
    }
  };

  createMany = async (
    insertData: DbInsert<T>[],
    { selectColumns = ['*'] }: SupabaseOptions<T> = { selectColumns: ['*'] }
  ): Promise<SupabaseResponse<Nullable<AllColumns<T>[]>>> => {
    try {
      // Sin `error`: throwOnError() lanza, así que el error se maneja en el catch.
      const { data, status } = await this.supabaseClient
        .from(this.tableName)
        // @ts-expect-error supabase-js 2.112 introdujo RejectExcessProperties para
        // rechazar campos que no existen en la tabla. Ese tipo no puede resolverse
        // contra la genérica T de este wrapper, que por diseño no se concreta
        // hasta la instanciación. El tipado de cara al llamante lo dan DbInsert<T>
        // y DbUpdate<T>, que sí son estrictos.
        .insert(insertData)
        .select(selectColumns.join(','))
        .throwOnError();
      return {
        data: data as unknown as AllColumns<T>[],
        error: null,
        status,
        totalCount: data?.length || 0,
      };
    } catch (e) {
      return this.handleQueryError(e as PostgrestError);
    }
  };

  delete = async (
    { filters = [] }: SupabaseOptions<T> = { filters: [] }
  ): Promise<SupabaseResponse<Nullable<void>>> => {
    try {
      let query = this.supabaseClient.from(this.tableName).delete();
      query = this.applyFilters(query, filters);
      query = this.addAuth(query);
      const { data, status } = await query.throwOnError();
      return {
        data,
        error: null,
        status,
        totalCount: 1,
      };
    } catch (e) {
      return this.handleQueryError(e as PostgrestError);
    }
  };

  update = async (
    updateData: DbUpdate<T>,
    { filters = [], selectColumns = ['*'] }: SupabaseOptions<T> = {
      filters: [],
      selectColumns: ['*'],
    }
  ): Promise<SupabaseResponse<Nullable<AllColumns<T>>>> => {
    try {
      // @ts-expect-error ver la nota de createMany: RejectExcessProperties no se
      // resuelve contra la genérica T de este wrapper.
      let query = this.supabaseClient.from(this.tableName).update(updateData);
      query = this.applyFilters(query, filters);
      query = this.addAuth(query);
      const { data, status } = await query
        .select(selectColumns.join(','))
        .single()
        .throwOnError();
      return {
        data: data as unknown as AllColumns<T>,
        error: null,
        status,
        totalCount: 1,
      };
    } catch (e) {
      return this.handleQueryError(e as PostgrestError);
    }
  };

  updateMany = async (
    updateData: DbUpdate<T>,
    { filters = [], selectColumns = ['*'] }: SupabaseOptions<T> = {
      filters: [],
      selectColumns: ['*'],
    }
  ): Promise<SupabaseResponse<Nullable<AllColumns<T>[]>>> => {
    try {
      // @ts-expect-error ver la nota de createMany: RejectExcessProperties no se
      // resuelve contra la genérica T de este wrapper.
      let query = this.supabaseClient.from(this.tableName).update(updateData);
      query = this.applyFilters(query, filters);
      query = this.addAuth(query);
      const { data, status } = await query
        .select(selectColumns.join(','))
        .throwOnError();
      return {
        data: data as unknown[] as AllColumns<T>[],
        error: null,
        status,
        totalCount: data?.length || 0,
      };
    } catch (e) {
      return this.handleQueryError(e as PostgrestError);
    }
  };

  upsert = async (
    onConflictColumns: DbTableColumns<T>,
    updateData: DbUpdate<T>,
    { filters = [], selectColumns = ['*'] }: SupabaseOptions<T> = {
      filters: [],
      selectColumns: ['*'],
    }
  ): Promise<SupabaseResponse<Nullable<AllColumns<T>>>> => {
    try {
      let query = this.supabaseClient
        .from(this.tableName)
        .upsert(updateData as any, { onConflict: String(onConflictColumns) });
      query = this.applyFilters(query, filters);
      query = this.addAuth(query);
      const { data, status } = await query
        .select(selectColumns.join(','))
        .single()
        .throwOnError();
      return {
        data: data as unknown as AllColumns<T>,
        error: null,
        status,
        totalCount: 1,
      };
    } catch (e) {
      return this.handleQueryError(e as PostgrestError);
    }
  };

  upsertMany = async (
    onConflictColumns: DbTableColumns<T>,
    updateData: DbUpdate<T>[],
    { filters = [], selectColumns = ['*'] }: SupabaseOptions<T> = {
      filters: [],
      selectColumns: ['*'],
    }
  ): Promise<SupabaseResponse<Nullable<AllColumns<T>[]>>> => {
    try {
      let query = this.supabaseClient
        .from(this.tableName)
        .upsert(updateData as any, { onConflict: String(onConflictColumns) });
      query = this.applyFilters(query, filters);
      query = this.addAuth(query);
      const { data, status } = await query
        .select(selectColumns.join(','))
        .throwOnError();
      return {
        data: data as unknown as AllColumns<T>[],
        error: null,
        status,
        totalCount: data?.length || 0,
      };
    } catch (e) {
      return this.handleQueryError(e as PostgrestError);
    }
  };

  get = async (
    { filters = [], selectColumns = ['*'], user }: SupabaseOptions<T> = {
      filters: [],
      selectColumns: ['*'],
    }
  ): Promise<SupabaseResponse<Nullable<AllColumns<T>>>> => {
    try {
      let query = this.supabaseClient
        .from(this.tableName)
        .select(selectColumns.join(','));
      query = this.applyFilters(query, filters);
      query = this.addAuth(query, user);
      // maybeSingle en lugar de single: single() devuelve error (PGRST116)
      // cuando no hay filas, así que "no encontrado" ensuciaba los logs con un
      // error de Postgres en un caso perfectamente normal.
      const { data, status, error } = await query.maybeSingle();
      return {
        data: data as unknown as AllColumns<T>,
        error: error?.message || null,
        status,
        totalCount: data ? 1 : 0,
      };
    } catch (e) {
      return this.handleQueryError(e as PostgrestError);
    }
  };

  getMany = async (
    {
      filters = [],
      selectColumns = ['*'],
      page = 0,
      limit = 10000,
      orderBy,
      user,
      withCount = true,
    }: SupabaseOptions<T> = {
      filters: [],
      selectColumns: ['*'],
      page: 0,
      limit: 10000,
    }
  ): Promise<SupabaseResponse<Nullable<AllColumns<T>[]>>> => {
    try {
      let query = this.supabaseClient
        .from(this.tableName)
        .select(selectColumns.join(','));
      query = this.applyFilters(query, filters);
      query = this.addAuth(query, user);
      if (orderBy && orderBy.column) {
        // @ts-expect-error orderBy.column es AnyColumnSelection, que admite
        // referencias a relaciones ("tabla(campo)"); order() solo acepta columnas
        // literales de la tabla.
        query = query.order(orderBy.column, { ascending: orderBy.ascending });
      }
      const { data, error, status } = await query.range(
        page * limit,
        (page + 1) * limit - 1
      );
      // La consulta de count solo si alguien la va a usar.
      const totalCount = withCount
        ? (await this.count({ filters, user, selectColumns })).data || 0
        : data?.length || 0;
      return {
        data: data as unknown as AllColumns<T>[],
        error: error?.message || null,
        status,
        totalCount,
      };
    } catch (e) {
      return this.handleQueryError(e as PostgrestError);
    }
  };

  /**
   * Count the number of rows in the table
   * WARNING: Provide selectColumns in filters to avoid fetching all columns and improve query performance
   * @param param0 Object containing filters
   * @returns The number of rows in the table that match those filters
   */
  count = async (
    { filters = [], user, selectColumns = ['*'] }: SupabaseOptions<T> = {
      filters: [],
    }
  ): Promise<SupabaseResponse<Nullable<number>>> => {
    try {
      let query = this.supabaseClient
        .from(this.tableName)
        .select(selectColumns.join(','), { count: 'exact', head: true });
      query = this.applyFilters(query, filters);
      query = this.addAuth(query, user);
      const { status, count } = await query;
      return {
        data: count as unknown as number,
        error: null,
        status,
        totalCount: count || 0,
      };
    } catch (e) {
      return this.handleQueryError(e as PostgrestError);
    }
  };

  get supabase() {
    return this.supabaseClient;
  }
}
