import { Html, Head, Main, NextScript } from "next/document";

export default function Document() {
  return (
    <Html lang="es">
      <Head>
        <meta charSet="utf-8" />
        <meta name="google-site-verification" content="AF-hE_N0vapUf2NXZ3DPFPDNGIKfXXPO9DOKpxEib1k" />
        <link rel="icon" href="/favicon.ico" />
        <link rel="apple-touch-icon" href="/favicon.ico" />

        {/* El preload del hero vive en pages/index.tsx, no aquí: _document se
            aplica a TODAS las páginas y el hero solo existe en la portada, así
            que precargarlo globalmente descargaba ~300 KB inútiles en cada guía,
            en /faq y en /contact, compitiendo con el LCP real de esas páginas. */}

        {/* Sin resource hints a googletagmanager: Analytics solo se carga si el
            usuario acepta las cookies, así que preconectar de entrada abre una
            conexión con Google incluso para quien las rechaza. next/script se
            encarga de la conexión cuando toca. */}

        {/* Tampoco hay preconnect/dns-prefetch al propio dominio: ambos exigen un
            origen absoluto y distinto del actual, así que <link rel="preconnect"
            href="/"> y href="/_next" no hacían nada. */}
      </Head>
      <body className="antialiased">
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
