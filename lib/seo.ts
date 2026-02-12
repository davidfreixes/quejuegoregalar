import { DefaultSeoProps } from 'next-seo/pages';

const SITE_NAME = 'QueJuegoRegalar';
/** URL canónica del sitio (con www). En producción definir NEXT_PUBLIC_SITE_URL=https://www.quejuegoregalar.com */
const SITE_DOMAIN = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.quejuegoregalar.com';
const DEFAULT_DESCRIPTION = 'Encuentra el juego de mesa perfecto para regalar usando inteligencia artificial. Recomendaciones personalizadas basadas en edad, gustos y preferencias.';
const DEFAULT_KEYWORDS = 'juegos de mesa, regalos, recomendaciones, IA, inteligencia artificial, board games, juegos familiares, juegos para niños, juegos para adultos';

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
    {
      name: 'keywords',
      content: DEFAULT_KEYWORDS,
    },
    {
      name: 'author',
      content: SITE_NAME,
    },
    {
      name: 'robots',
      content: 'index, follow',
    },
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
