import "@styles/globals.css";
import type { AppProps } from "next/app";
import Head from "next/head";
import Script from "next/script";
import { generateDefaultSeo } from "next-seo/pages";
import { defaultSEO } from "@lib/seo";
import { AuthProvider } from "@context/AuthContext";

export default function App({ Component, pageProps }: AppProps) {
  return (
    <>
      <Head>
        {generateDefaultSeo(defaultSEO)}
      </Head>
      <Script
        src="https://www.googletagmanager.com/gtag/js?id=G-MHLP1R4JY9"
        strategy="afterInteractive"
      />
      <Script id="google-analytics" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', 'G-MHLP1R4JY9');
        `}
      </Script>
      <AuthProvider>
        <Component {...pageProps} />
      </AuthProvider>
    </>
  );
}
