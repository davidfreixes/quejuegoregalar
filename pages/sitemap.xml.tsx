import { GetServerSideProps } from 'next';
import {
  WEBSITE_NAVIGATION,
  getContentRoutes,
} from '@utils/navigation';
import { getSiteDomain } from '@lib/seo';

/** Incluir rutas de contenido (guías, tops) en sitemap. Activar cuando existan las páginas. */
const INCLUDE_CONTENT_PAGES_IN_SITEMAP = true;

const Sitemap = () => {
  return null;
};

export const getServerSideProps: GetServerSideProps = async ({ res }) => {
  const baseUrl = getSiteDomain();
  const currentDate = new Date().toISOString();

  const staticPages = Object.values(WEBSITE_NAVIGATION).filter(
    (route) => typeof route === 'string'
  ) as string[];

  const urls: string[] = staticPages.map(
    (page) => {
      const loc = page === '/' ? baseUrl : `${baseUrl}${page}`;
      return `<url>
<loc>${loc}</loc>
<lastmod>${currentDate}</lastmod>
<changefreq>${getChangeFreq(page)}</changefreq>
<priority>${getPriority(page)}</priority>
</url>`;
    }
  );

  if (INCLUDE_CONTENT_PAGES_IN_SITEMAP) {
    const contentRoutes = getContentRoutes();
    contentRoutes.forEach((r) => {
      urls.push(`<url>
<loc>${baseUrl}${r.path}</loc>
<lastmod>${currentDate}</lastmod>
<changefreq>${r.changefreq}</changefreq>
<priority>${r.priority.toFixed(2)}</priority>
</url>`);
    });
  }

  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset
  xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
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
