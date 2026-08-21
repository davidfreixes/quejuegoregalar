import { GetServerSideProps } from 'next';
import {
  getIndexableRoutes,
  getContentRoutes,
  STATIC_ROUTE_LASTMOD,
} from '@utils/navigation';
import { getSiteDomain } from '@lib/seo';

/** Incluir rutas de contenido (guías, tops) en sitemap. Activar cuando existan las páginas. */
const INCLUDE_CONTENT_PAGES_IN_SITEMAP = true;

/** Imágenes clave por ruta para image sitemap (solo contenido indexable). */
function getImageForPage(page: string, baseUrl: string): string {
  const ogImage = `${baseUrl}/img/og-image.jpg`;
  const heroImage = `${baseUrl}/img/hero.webp`;
  if (page === '/') return `<image:image><image:loc>${heroImage}</image:loc><image:caption>Recomendador de juegos de mesa con IA - QueJuegoRegalar</image:caption></image:image><image:image><image:loc>${ogImage}</image:loc><image:caption>QueJuegoRegalar - Recomendaciones de Juegos de Mesa con IA</image:caption></image:image>`;
  return `<image:image><image:loc>${ogImage}</image:loc><image:caption>QueJuegoRegalar</image:caption></image:image>`;
}

const Sitemap = () => {
  return null;
};

export const getServerSideProps: GetServerSideProps = async ({ res }) => {
  const baseUrl = getSiteDomain();
  // Sin new Date(): usar la fecha de generación para todas las URLs equivale a
  // decirle a Google que las 21 páginas cambian en cada rastreo, y lastmod deja
  // de valer como señal. Las fechas reales viven en utils/navigation.ts.
  const FALLBACK_LASTMOD = '2026-08-21';

  // Lista explícita de rutas indexables en lugar del menú de navegación entero:
  // /login, /results y /products no deben anunciarse a Google.
  const staticPages = getIndexableRoutes();

  const urls: string[] = staticPages.map(
    (page) => {
      const loc = page === '/' ? baseUrl : `${baseUrl}${page}`;
      const lastmod = STATIC_ROUTE_LASTMOD[page] ?? FALLBACK_LASTMOD;
      return `<url>
<loc>${loc}</loc>
<lastmod>${lastmod}</lastmod>
<changefreq>${getChangeFreq(page)}</changefreq>
<priority>${getPriority(page)}</priority>
${getImageForPage(page, baseUrl)}
</url>`
  });

  if (INCLUDE_CONTENT_PAGES_IN_SITEMAP) {
    const contentRoutes = getContentRoutes();
    contentRoutes.forEach((r) => {
      urls.push(`<url>
<loc>${baseUrl}${r.path}</loc>
<lastmod>${r.lastmod}</lastmod>
<changefreq>${r.changefreq}</changefreq>
<priority>${r.priority.toFixed(2)}</priority>
${getImageForPage(r.path, baseUrl)}
</url>`);
    });
  }

  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset
  xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
  xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"
  xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
  xsi:schemaLocation="
    http://www.sitemaps.org/schemas/sitemap/0.9
    http://www.sitemaps.org/schemas/sitemap/0.9/sitemap.xsd
  "
>
  ${urls.join('\n')}
</urlset>`.trim();

  res.setHeader('Content-Type', 'application/xml');
  res.write(sitemapXml);
  res.end();

  return {
    props: {},
  };
};

function getChangeFreq(page: string): string {
  if (page === '/') return 'daily';
  if (page === '/chat' || page === '/results') return 'weekly';
  if (page === '/products') return 'daily';
  if (page === '/faq') return 'monthly';
  return 'monthly';
}

function getPriority(page: string): string {
  if (page === '/') return '1.0';
  if (page === '/chat') return '0.9';
  if (page === '/results' || page === '/products') return '0.8';
  if (page === '/faq') return '0.8';
  return '0.7';
}

export default Sitemap;
