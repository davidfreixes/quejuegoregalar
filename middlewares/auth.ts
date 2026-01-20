// middlewares/auth.ts
import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { Auth } from '../entities/auth/auth.service';

export async function authMiddleware(req: NextRequest) {
  const res = NextResponse.next();
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return req.cookies.getAll().map((cookie) => ({
            name: cookie.name,
            value: cookie.value,
          }));
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            res.cookies.set(name, value, options);
          });
        },
      },
    }
  );
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  // Protect /app/* routes - only admins can access
  if (req.nextUrl.pathname.startsWith('/app')) {
    if (user && !authError) {
      // Verify that the user is an admin
      if (Auth.isAdmin(user)) {
        return res;
      } else {
        // User is authenticated but not admin, redirect to login
        return NextResponse.redirect(new URL('/login', req.nextUrl));
      }
    }
    // User is not authenticated, redirect to login
    return NextResponse.redirect(new URL('/login', req.nextUrl));
  }

  return res;
}
