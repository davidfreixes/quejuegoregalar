import { GetServerSideProps } from 'next';
import { WEBSITE_NAVIGATION } from '@utils/navigation';
import { getSiteDomain } from '@lib/seo';

const Sitemap = () => {
  return null;
};

export const getServerSideProps: GetServerSideProps = async ({ res }) => {
  const baseUrl = getSiteDomain();
  const currentDate = new Date().toISOString();

  // Get all public routes from navigation
  const staticPages = Object.values(WEBSITE_NAVIGATION).filter(
    (route) => typeof route === 'string'
  ) as string[];

  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset
  xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
  xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
  xsi:schemaLocation="
    http://www.sitemaps.org/schemas/sitemap/0.9
    http://www.sitemaps.org/schemas/sitemap/0.9/sitemap.xsd
  "
>
  ${staticPages
    .map((page) => {
      return `<url>
<loc>${baseUrl}${page}</loc>
<lastmod>${currentDate}</lastmod>
<changefreq>${getChangeFreq(page)}</changefreq>
<priority>${getPriority(page)}</priority>
</url>`;
    })
    .join('\n')}
</urlset>`.trim();

  res.setHeader('Content-Type', 'application/xml');
  res.write(sitemapXml);
  res.end();

  return {
    props: {},
  };
};

/**
 * Get change frequency for a page
 */
function getChangeFreq(page: string): string {
  if (page === '/') return 'daily';
  if (page === '/chat' || page === '/results') return 'weekly';
  if (page === '/products') return 'daily';
  return 'monthly';
}

/**
 * Get priority for a page (0.0 to 1.0)
 */
function getPriority(page: string): string {
  if (page === '/') return '1.0';
  if (page === '/chat') return '0.9';
  if (page === '/results' || page === '/products') return '0.8';
  return '0.7';
}

export default Sitemap;
