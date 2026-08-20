import { Html, Head, Main, NextScript } from "next/document";

export default function Document() {
  return (
    <Html lang="es">
      <Head>
        <meta charSet="utf-8" />
        <meta name="google-site-verification" content="AF-hE_N0vapUf2NXZ3DPFPDNGIKfXXPO9DOKpxEib1k" />
        <link rel="icon" href="/favicon.ico" />
        <link rel="apple-touch-icon" href="/favicon.ico" />

        {/* Preload imagen hero crítica para mejorar LCP - optimizado por tamaño */}
        <link
          rel="preload"
          as="image"
          href="/_next/image?url=%2Fimg%2Fhero.webp&w=640&q=40"
          fetchPriority="high"
          media="(max-width: 640px)"
        />
        <link
          rel="preload"
          as="image"
          href="/_next/image?url=%2Fimg%2Fhero.webp&w=1024&q=40"
          fetchPriority="high"
          media="(min-width: 641px)"
        />

        {/* Preconnect a dominio propio para mejorar carga de imágenes */}
        <link rel="preconnect" href="/" />
        <link rel="dns-prefetch" href="/" />

        {/* Sin resource hints a googletagmanager: Analytics solo se carga si el
            usuario acepta las cookies, así que preconectar de entrada abre una
            conexión con Google incluso para quien las rechaza. next/script se
            encarga de la conexión cuando toca. */}

        {/* Preconnect a _next para mejorar carga de assets optimizados */}
        <link rel="preconnect" href="/_next" />
      </Head>
      <body className="antialiased">
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
