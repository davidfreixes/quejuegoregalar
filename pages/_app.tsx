import "@styles/globals.css";
import type { AppProps } from "next/app";
import Head from "next/head";
import { useRouter } from "next/router";
import { generateDefaultSeo } from "next-seo/pages";
import { defaultSEO } from "@lib/seo";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import { GoogleAnalytics } from "@client/general/components/google-analytics";
import { ConsentProvider } from "@client/legal/components/consent-context";
import { AuthProvider } from "@context/AuthContext";
import CookieBanner from "@client/legal/components/cookie-banner";

/**
 * AuthProvider se importa de forma ESTÁTICA. No convertirlo en next/dynamic.
 *
 * Estuvo diferido con dynamic(..., { ssr: true }) para sacar @supabase/supabase-js
 * del bundle de _app, y eso dejó /login y /app/* sin hidratar durante semanas:
 * next/dynamic es un React.lazy, y este provider envuelve la página entera. Al
 * hidratar, el chunk todavía no ha resuelto y React suspende; como el HTML del
 * Pages Router no lleva marcadores de Suspense (no hay streaming), no hay
 * frontera contra la que casar, así que React abandona el HTML del servidor y
 * monta una segunda copia al lado. Quedaban dos formularios: el de arriba, el
 * del servidor, sin ningún handler.
 *
 * El síntoma era mudo -no hay mismatch, así que no se registra ningún error en
 * consola- y caro: al enviar el formulario muerto, el navegador hacía el submit
 * nativo por GET y la contraseña acababa en la barra de direcciones.
 *
 * Si hay que recuperar el ahorro de bundle, el camino es diferir el cliente de
 * Supabase DENTRO de AuthContext (un import() dinámico en el efecto), nunca el
 * provider que envuelve a la página.
 */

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
