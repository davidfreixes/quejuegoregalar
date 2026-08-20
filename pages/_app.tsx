import "@styles/globals.css";
import type { AppProps } from "next/app";
import Head from "next/head";
import { generateDefaultSeo } from "next-seo/pages";
import { defaultSEO } from "@lib/seo";
import { AuthProvider } from "@context/AuthContext";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import { GoogleAnalytics } from "@client/general/components/google-analytics";
import { ConsentProvider } from "@client/legal/components/consent-context";
import CookieBanner from "@client/legal/components/cookie-banner";

export default function App({ Component, pageProps }: AppProps) {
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

  return (
    <>
      <Head>
        {generateDefaultSeo(defaultSEO)}
      </Head>
      <ConsentProvider>
        <GoogleAnalytics />
        <QueryClientProvider client={queryClient}>
          <AuthProvider>
            <Component {...pageProps} />
          </AuthProvider>
        </QueryClientProvider>
        <CookieBanner />
      </ConsentProvider>
    </>
  );
}
