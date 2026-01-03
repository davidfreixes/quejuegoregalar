import { Database } from '@lib/db/types';
import { createServerClient } from '@supabase/ssr';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { NextApiRequest, NextApiResponse } from 'next';

export const getSupabaseClient = ({
  req,
  res,
}: {
  req: NextApiRequest;
  res: NextApiResponse;
}): SupabaseClient<Database> => {
  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return Object.keys(req.cookies).map((name) => ({
            name,
            value: req.cookies[name] || '',
          }));
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            res.appendHeader(
              'Set-Cookie',
              `${name}=${value}; ${Object.entries(options || {})
                .map(([key, val]) => `${key}=${val}`)
                .join('; ')}`
            );
          });
        },
      },
    }
  ) as unknown as SupabaseClient<Database>;
};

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

