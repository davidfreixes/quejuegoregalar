import { type GetServerSidePropsContext } from 'next';
import {
  createServerClient,
  parseCookieHeader,
  serializeCookieHeader,
} from '@supabase/ssr';
import { Database } from '@lib/db/types';

export function createClient({ req, res }: Partial<GetServerSidePropsContext>) {
  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return parseCookieHeader(req?.headers.cookie ?? '').map(
            (cookie) => ({
              name: cookie.name,
              value: cookie.value ?? '',
            })
          );
        },
        setAll(cookiesToSet) {
          if (!res) return;
          // Supabase emite varias cookies a la vez (el token de acceso va
          // troceado en -auth-token.0, .1, ...). setHeader reemplaza en lugar de
          // acumular, así que hay que asignar la lista completa de una vez; y la
          // serialización tiene que hacerla serializeCookieHeader, no una
          // concatenación manual, para que HttpOnly/Secure salgan como flags y
          // Max-Age con el nombre correcto.
          // Se conserva lo que ya hubiera en Set-Cookie por si setAll se llama
          // más de una vez durante la misma petición.
          const existing = res.getHeader('Set-Cookie');
          const previous = Array.isArray(existing)
            ? existing
            : typeof existing === 'string'
              ? [existing]
              : [];

          res.setHeader('Set-Cookie', [
            ...previous,
            ...cookiesToSet.map(({ name, value, options }) =>
              serializeCookieHeader(name, value, options)
            ),
          ]);
        },
      },
    }
  );

  return supabase;
}
