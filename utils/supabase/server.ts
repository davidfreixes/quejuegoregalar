import { type GetServerSidePropsContext } from 'next';
import { createServerClient } from '@supabase/ssr';
import { Database } from '@lib/db/types';

export function createClient({ req, res }: Partial<GetServerSidePropsContext>) {
  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return Object.keys(req?.cookies || {}).map((name) => ({
            name,
            value: req?.cookies[name] || '',
          }));
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            if (res) {
              res.setHeader(
                'Set-Cookie',
                `${name}=${value}; ${Object.entries(options || {})
                  .map(([key, val]) => `${key}=${val}`)
                  .join('; ')}`
              );
            }
          });
        },
      },
    }
  );

  return supabase;
}
