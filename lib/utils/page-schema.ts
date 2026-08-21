import { getSiteDomain, getSiteName } from '@lib/seo';
import {
  getSoftwareApplicationNode,
  getFAQPageNode,
  getHowToNode,
  type FAQItem,
} from '@lib/utils/structured-data';

const SITE_NAME = getSiteName();
const BASE_URL = getSiteDomain().replace(/\/$/, '');

export interface BreadcrumbItem {
  name: string;
  url: string;
}

export interface BuildPageSchemaGraphParams {
  baseUrl?: string;
  siteName?: string;
  pageUrl: string;
  title: string;
  description: string;
  primaryImageUrl?: string;
  breadcrumbItems?: BreadcrumbItem[];
}

/**
 * Nodo Organization para @graph. Incluye @id para referencias.
 */
export function getOrganizationNode(baseUrl: string = BASE_URL) {
  return {
    '@type': 'Organization' as const,
    '@id': `${baseUrl}/#organization`,
    name: SITE_NAME,
    url: baseUrl,
    logo: {
      '@type': 'ImageObject' as const,
      url: `${baseUrl}/img/og-image.jpg`,
    },
    description: 'Plataforma de recomendación de juegos de mesa usando IA para ayudar a encontrar el regalo perfecto.',
  };
}

/**
 * Nodo WebSite para @graph. Referencia Organization por @id.
 */
export function getWebSiteNode(baseUrl: string = BASE_URL) {
  return {
    '@type': 'WebSite' as const,
    '@id': `${baseUrl}/#website`,
    url: baseUrl,
    name: SITE_NAME,
    publisher: { '@id': `${baseUrl}/#organization` },
    description: 'Plataforma de recomendación de juegos de mesa usando IA para ayudar a encontrar el regalo perfecto.',
    inLanguage: 'es-ES',
  };
}

/**
 * Nodo WebPage para @graph. Referencia WebSite por @id; opcional breadcrumb e image.
 */
export function getWebPageNode(params: {
  baseUrl?: string;
  pageUrl: string;
  title: string;
  description: string;
  primaryImageUrl?: string;
  hasBreadcrumb?: boolean;
}) {
  const baseUrl = params.baseUrl ?? BASE_URL;
  const webpage: Record<string, unknown> = {
    '@type': 'WebPage',
    '@id': `${params.pageUrl}#webpage`,
    url: params.pageUrl,
    name: params.title,
    description: params.description,
    isPartOf: { '@id': `${baseUrl}/#website` },
  };
  if (params.primaryImageUrl) {
    webpage.image = {
      '@type': 'ImageObject',
      url: params.primaryImageUrl,
    };
  }
  if (params.hasBreadcrumb) {
    webpage.breadcrumb = { '@id': `${params.pageUrl}#breadcrumb` };
  }
  return webpage;
}

/**
 * Nodo BreadcrumbList para @graph. itemListElement con ListItem (item con @id y name).
 */
export function getBreadcrumbNode(pageUrl: string, items: BreadcrumbItem[]) {
  return {
    '@type': 'BreadcrumbList' as const,
    '@id': `${pageUrl}#breadcrumb`,
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem' as const,
      position: index + 1,
      name: item.name,
      // Google espera en `item` o una URL en string, o un objeto con @type.
      // Sin el @type el rich result de migas de pan puede no validar.
      item: {
        '@type': 'WebPage' as const,
        '@id': item.url,
        name: item.name,
      },
    })),
  };
}

/**
 * Construye el objeto completo { '@context', '@graph' } para una página estándar.
 * Incluye Organization, WebSite, WebPage y opcionalmente BreadcrumbList.
 */
export function buildPageSchemaGraph(params: BuildPageSchemaGraphParams) {
  const baseUrl = params.baseUrl ?? BASE_URL;
  const siteName = params.siteName ?? SITE_NAME;
  const pageUrl = params.pageUrl.replace(/\/$/, '') || baseUrl;
  const hasBreadcrumb = Boolean(params.breadcrumbItems?.length);

  const graph: object[] = [
    getOrganizationNode(baseUrl),
    getWebSiteNode(baseUrl),
    getWebPageNode({
      baseUrl,
      pageUrl,
      title: params.title,
      description: params.description,
      primaryImageUrl: params.primaryImageUrl,
      hasBreadcrumb,
    }),
  ];

  if (params.breadcrumbItems?.length) {
    graph.push(getBreadcrumbNode(pageUrl, params.breadcrumbItems));
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}

export interface BuildHomePageSchemaGraphParams {
  baseUrl?: string;
  pageUrl: string;
  title: string;
  description: string;
  primaryImageUrl?: string;
  faqItems?: FAQItem[];
}

/**
 * Construye el objeto completo { '@context', '@graph' } para la home.
 * Incluye Organization, WebSite, WebPage, SoftwareApplication, FAQPage (si faqItems), HowTo.
 */
export function buildHomePageSchemaGraph(params: BuildHomePageSchemaGraphParams) {
  const baseUrl = params.baseUrl ?? BASE_URL;
  const pageUrl = params.pageUrl.replace(/\/$/, '') || baseUrl;

  const graph: object[] = [
    getOrganizationNode(baseUrl),
    getWebSiteNode(baseUrl),
    getWebPageNode({
      baseUrl,
      pageUrl,
      title: params.title,
      description: params.description,
      primaryImageUrl: params.primaryImageUrl,
      hasBreadcrumb: false,
    }),
    getSoftwareApplicationNode(baseUrl),
    getHowToNode(baseUrl),
  ];

  // El nodo FAQPage NO se añade aquí a propósito: /faq emite su propio FAQPage
  // con las mismas preguntas, y publicar el mismo bloque en dos URLs hace que
  // Google elija una y descarte la otra. La home conserva el resto del grafo
  // (SoftwareApplication, HowTo), que sí le es propio.
  //
  // params.faqItems se mantiene en la firma para no romper la llamada desde
  // index.tsx y para poder revertir esta decisión en un solo sitio.

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}
