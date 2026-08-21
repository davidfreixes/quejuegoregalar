import { Database } from '@lib/db/types';
import { createClient } from '@supabase/supabase-js';

// Nota: aquí vivía también un getSupabaseClient() basado en cookies que nadie
// usaba y que serializaba las cookies a mano de forma incorrecta. Para un
// cliente ligado a la sesión de la petición, usar createClient de
// @utils/supabase/server.

/**
 * Cliente admin reutilizado entre llamadas.
 *
 * Antes se creaba uno nuevo en cada invocación, y enrich-products llamaba a esta
 * función UNA VEZ POR PRODUCTO: enriquecer una página de 20 productos construía
 * 20 clientes de Supabase, cada uno con su propio pool y su propia
 * inicialización.
 */
const clientCache = new Map<string, unknown>();

export const getSupabaseAdminClient = <T = Database>(
  isTestExecution = false
) => {
  const cacheKey = isTestExecution ? 'test' : 'default';
  const cached = clientCache.get(cacheKey);
  if (cached) {
    return cached as ReturnType<typeof createClient<T>>;
  }

  const client = createClient<T>(
    isTestExecution
      ? process.env.NEXT_PUBLIC_SUPABASE_TEST_URL!
      : process.env.NEXT_PUBLIC_SUPABASE_URL!,
    isTestExecution
      ? process.env.SUPABASE_TEST_SERVICE_ROLE_KEY!
      : process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      auth: {
        persistSession: false,
      },
    }
  );

  clientCache.set(cacheKey, client);
  return client;
};
