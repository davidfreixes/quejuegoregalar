import "@styles/globals.css";
import type { AppProps } from "next/app";
import Head from "next/head";
import dynamic from "next/dynamic";
import { useRouter } from "next/router";
import { generateDefaultSeo } from "next-seo/pages";
import { defaultSEO } from "@lib/seo";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import { GoogleAnalytics } from "@client/general/components/google-analytics";
import { ConsentProvider } from "@client/legal/components/consent-context";
import CookieBanner from "@client/legal/components/cookie-banner";

/**
 * AuthProvider se carga de forma diferida y solo en las rutas que lo usan.
 *
 * useAuth() únicamente se consume en /login y /app/*, pero el provider envolvía
 * toda la aplicación: eso metía @supabase/supabase-js (~216 KB sin comprimir) en
 * el bundle de _app, es decir, en todas las páginas del sitio, incluidas las
 * guías estáticas que no tienen nada que autenticar.
 *
 * Se mantiene ssr: true para que /login y el panel sigan renderizándose en el
 * servidor: con ssr: false el provider no monta en el primer render y sus hijos
 * —el formulario de login— no llegarían en el HTML. next/dynamic añade el chunk
 * solo a las páginas que realmente renderizan el componente, así que el ahorro
 * en el resto del sitio es el mismo.
 */
const AuthProvider = dynamic(
  () => import("@context/AuthContext").then((m) => m.AuthProvider),
  { ssr: true }
);

/** Rutas que necesitan el contexto de autenticación. */
function needsAuth(pathname: string): boolean {
  return pathname === "/login" || pathname.startsWith("/app");
}

export default function App({ Component, pageProps }: AppProps) {
  const router = useRouter();

  // Create QueryClient instance with default options
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 5 * 60 * 1000, // 5 minutes
            refetchOnWindowFocus: false,
          },
        },
      })
  );

  const page = <Component {...pageProps} />;

  return (
    <>
      <Head>
        {generateDefaultSeo(defaultSEO)}
      </Head>
      <ConsentProvider>
        <GoogleAnalytics />
        <QueryClientProvider client={queryClient}>
          {needsAuth(router.pathname) ? (
            <AuthProvider>{page}</AuthProvider>
          ) : (
            page
          )}
        </QueryClientProvider>
        <CookieBanner />
      </ConsentProvider>
    </>
  );
}
