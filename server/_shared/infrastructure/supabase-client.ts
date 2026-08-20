import { Database } from '@lib/db/types';
import { createClient } from '@supabase/supabase-js';

// Nota: aquí vivía también un getSupabaseClient() basado en cookies que nadie
// usaba y que serializaba las cookies a mano de forma incorrecta. Para un
// cliente ligado a la sesión de la petición, usar createClient de
// @utils/supabase/server.

export const getSupabaseAdminClient = <T = Database>(
  isTestExecution = false
) => {
  return createClient<T>(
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
};
