import { Html, Head, Main, NextScript } from "next/document";

export default function Document() {
  return (
    <Html lang="es">
      <Head>
        <meta charSet="utf-8" />
        <meta name="google-site-verification" content="AF-hE_N0vapUf2NXZ3DPFPDNGIKfXXPO9DOKpxEib1k" />
        <link rel="icon" href="/favicon.ico" />
        <link rel="apple-touch-icon" href="/favicon.ico" />
        
        {/* Preload imagen hero crítica para mejorar Speed Index */}
        <link
          rel="preload"
          as="image"
          href="/img/hero.jpg"
          imageSizes="100vw"
          imageSrcSet="/img/hero.jpg"
        />
        
        {/* Resource hints para recursos externos */}
        <link rel="dns-prefetch" href="https://www.googletagmanager.com" />
        <link rel="preconnect" href="https://www.googletagmanager.com" crossOrigin="anonymous" />
      </Head>
      <body className="antialiased">
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
