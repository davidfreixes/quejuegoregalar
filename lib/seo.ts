import { DefaultSeoProps } from 'next-seo/pages';

const SITE_NAME = 'QueJuegoRegalar';
/**
 * Host canónico del sitio.
 *
 * Se normaliza a propósito, y en particular se quita el `www.`: Vercel redirige
 * www -> sin www con un 308, así que el host canónico es quejuegoregalar.com. Si
 * NEXT_PUBLIC_SITE_URL llega con www (pasa: estaba así en la configuración de
 * secretos), todas las canónicas, los og:url, el sitemap y los @id del JSON-LD
 * apuntarían a URLs que redirigen. Google las sigue, pero es un lío de señales
 * autoinfligido y Search Console lo reporta como aviso en el sitemap.
 *
 * Normalizar aquí evita que un valor mal puesto en el entorno se propague a las
 * ~60 URLs que se derivan de esta constante.
 */
function normalizeSiteDomain(raw: string): string {
  return raw
    .trim()
    .replace(/\/+$/, '')
    .replace(/^(https?:\/\/)www\./i, '$1');
}

const SITE_DOMAIN = normalizeSiteDomain(
  process.env.NEXT_PUBLIC_SITE_URL || 'https://quejuegoregalar.com'
);
const DEFAULT_DESCRIPTION = 'Encuentra el juego de mesa perfecto para regalar usando inteligencia artificial. Recomendaciones personalizadas basadas en edad, gustos y preferencias.';

export const defaultSEO: DefaultSeoProps = {
  title: `${SITE_NAME} - Encuentra el Juego de Mesa Perfecto con IA`,
  titleTemplate: `%s | ${SITE_NAME}`,
  description: DEFAULT_DESCRIPTION,
  canonical: SITE_DOMAIN,
  openGraph: {
    type: 'website',
    locale: 'es_ES',
    url: SITE_DOMAIN,
    siteName: SITE_NAME,
    title: `${SITE_NAME} - Encuentra el Juego de Mesa Perfecto con IA`,
    description: DEFAULT_DESCRIPTION,
    images: [
      {
        url: `${SITE_DOMAIN}/img/og-image.jpg`,
        width: 1200,
        height: 630,
        alt: `${SITE_NAME} - Recomendaciones de Juegos de Mesa con IA`,
      },
    ],
  },
  twitter: {
    handle: '@quejuegoregalar',
    site: '@quejuegoregalar',
    cardType: 'summary_large_image',
  },
  additionalMetaTags: [
    // Sin meta 'keywords': ningún buscador la usa desde 2009. Eran bytes y
    // mantenimiento a cambio de nada, y daban una falsa sensación de trabajo
    // hecho de SEO on-page. El esfuerzo rinde en title y description, que ya
    // están trabajados en lib/og-presets.ts.
    {
      name: 'author',
      content: SITE_NAME,
    },
    // Sin meta 'robots' aquí: next-seo ya emite una por página según los props
    // noindex/nofollow. Al declararla también como additionalMetaTags salían dos
    // etiquetas robots en cada página, y en las marcadas noindex se contradecían.
    {
      name: 'viewport',
      content: 'width=device-width, initial-scale=1.0',
    },
    {
      name: 'theme-color',
      content: '#FF6B35',
    },
    {
      name: 'msapplication-TileColor',
      content: '#FF6B35',
    },
    {
      name: 'format-detection',
      content: 'telephone=no',
    },
    {
      name: 'mobile-web-app-capable',
      content: 'yes',
    },
    {
      name: 'apple-mobile-web-app-capable',
      content: 'yes',
    },
    {
      name: 'apple-mobile-web-app-status-bar-style',
      content: 'default',
    },
    {
      name: 'apple-mobile-web-app-title',
      content: SITE_NAME,
    },
    {
      name: 'geo.region',
      content: 'ES',
    },
    {
      name: 'geo.placename',
      content: 'España',
    },
  ],
  additionalLinkTags: [
    {
      rel: 'icon',
      href: '/favicon.ico',
    },
    {
      rel: 'apple-touch-icon',
      href: '/favicon.ico',
    },
  ],
};

export const getSiteName = () => SITE_NAME;
export const getSiteDomain = () => SITE_DOMAIN;
