import type { NextRouter } from 'next/router';
import type { MouseEvent } from 'react';

// Navigation links for public pages
export const WEBSITE_NAVIGATION = {
  HOME: '/',
  CHAT: '/chat',
  RESULTS: '/results',
  PRODUCTS: '/products',
  CONTACT: '/contact',
  LOGIN: '/login',
  FAQ: '/faq',
};

/**
 * Rutas de contenido SEO (guías, tops). Incluir en sitemap cuando las páginas existan.
 * Ver docs/SEO_ESTRATEGIA_CONTENIDOS.md §5.
 */
export interface ContentRoute {
  path: string;
  changefreq: 'weekly' | 'monthly';
  priority: number;
  /**
   * Fecha de última modificación real (YYYY-MM-DD).
   *
   * El sitemap usaba new Date() para todas las URLs, y al generarse en cada
   * petición eso significaba anunciar a Google que las 21 páginas se modifican
   * en cada rastreo: lastmod dejaba de valer como señal. Actualizar a mano al
   * cambiar el contenido de una página.
   */
  lastmod: string;
}

// Solo rutas con página existente en pages/guia/ o pages/tops/[slug].tsx
export const CONTENT_ROUTES: ContentRoute[] = [
  { path: '/guia/regalos-juegos-mesa', changefreq: 'weekly', priority: 0.9 , lastmod: '2026-02-28' },
  { path: '/guia/como-elegir-juego-mesa', changefreq: 'weekly', priority: 0.85 , lastmod: '2026-02-28' },
  { path: '/guia/juegos-mesa-navidad', changefreq: 'weekly', priority: 0.85 , lastmod: '2026-02-28' },
  { path: '/guia/donde-comprar-juegos-mesa', changefreq: 'monthly', priority: 0.8 , lastmod: '2026-02-28' },
  { path: '/guia/juegos-mesa-adultos', changefreq: 'weekly', priority: 0.85 , lastmod: '2026-02-28' },
  { path: '/guia/juegos-mesa-familia', changefreq: 'weekly', priority: 0.85 , lastmod: '2026-02-28' },
  { path: '/guia/juegos-mesa-parejas', changefreq: 'weekly', priority: 0.85 , lastmod: '2026-02-28' },
  { path: '/guia/juegos-mesa-ninos', changefreq: 'weekly', priority: 0.85 , lastmod: '2026-02-28' },
  { path: '/top-10-juegos-mesa-2026', changefreq: 'weekly', priority: 0.9 , lastmod: '2026-08-21' },
  { path: '/tops/familia', changefreq: 'weekly', priority: 0.85 , lastmod: '2026-08-21' },
  { path: '/tops/estrategia', changefreq: 'weekly', priority: 0.85 , lastmod: '2026-08-21' },
  { path: '/tops/party', changefreq: 'weekly', priority: 0.85 , lastmod: '2026-08-21' },
  // 2-jugadores no es un ranking de BGG, pero tiene su propio contenido y CTA.
  { path: '/tops/2-jugadores', changefreq: 'monthly', priority: 0.8 , lastmod: '2026-08-21' },
  // Páginas legales: indexables (Google espera encontrarlas en un sitio que
  // monetiza), pero con prioridad baja porque no son contenido de captación.
  { path: '/legal/aviso-legal', changefreq: 'monthly', priority: 0.3 , lastmod: '2026-08-21' },
  { path: '/legal/privacidad', changefreq: 'monthly', priority: 0.3 , lastmod: '2026-08-21' },
  { path: '/legal/cookies', changefreq: 'monthly', priority: 0.3 , lastmod: '2026-08-21' },
  { path: '/legal/terminos', changefreq: 'monthly', priority: 0.3 , lastmod: '2026-08-21' },
];

// Navigation links for app pages (authenticated sections)
export const APP_NAVIGATION = {
  HOME: '/',
  CHAT: '/chat',
  RESULTS: '/results',
  PRODUCTS: '/products',
  DASHBOARD: '/app/dashboard',
  // Add more authenticated routes here when needed
  // PROFILE: '/app/profile',
};

// Utility function for handling clicks with Ctrl key
export function controlClick(
  url: string,
  router: NextRouter,
  e: MouseEvent<any>
) {
  // if/else en lugar de un ternario como sentencia: un ternario evalúa a un
  // valor que aquí se descarta, y eso es justo lo que marca no-unused-expressions.
  if (e.ctrlKey) {
    window.open(url, '_blank');
  } else {
    router.push(url);
  }
}

/**
 * Rutas de WEBSITE_NAVIGATION que NO deben aparecer en el sitemap ni indexarse.
 *
 * El sitemap se generaba a partir del menú de navegación, y eso metía en él
 * páginas que no son contenido rastreable:
 *  - /login es el acceso al panel de administración.
 *  - /results y /products dependen al 100 % de sessionStorage, así que un
 *    rastreador solo ve "No hay productos para mostrar · Redirigiendo al chat".
 *    Además /products está huérfana: su único enlace de entrada está comentado.
 */
export const NON_INDEXABLE_ROUTES: string[] = [
  '/login',
  '/results',
  '/products',
];

/**
 * Get all public routes for sitemap generation
 */
export function getPublicRoutes(): string[] {
  return Object.values(WEBSITE_NAVIGATION).filter(
    (route) => typeof route === 'string'
  ) as string[];
}

/**
 * Fecha de última modificación de las páginas estáticas del menú.
 * Mismo criterio que ContentRoute.lastmod: valores reales, no new Date().
 */
export const STATIC_ROUTE_LASTMOD: Record<string, string> = {
  '/': '2026-08-21',
  '/chat': '2026-08-21',
  '/faq': '2026-02-28',
  '/contact': '2026-08-21',
};

/** Rutas del menú que sí deben entrar en el sitemap. */
export function getIndexableRoutes(): string[] {
  return getPublicRoutes().filter(
    (route) => !NON_INDEXABLE_ROUTES.includes(route)
  );
}

/**
 * Get content routes (guías, tops) for sitemap. Activar en sitemap cuando las páginas existan.
 */
export function getContentRoutes(): ContentRoute[] {
  return CONTENT_ROUTES;
}

/**
 * Get all app routes for sitemap generation
 */
export function getAppRoutes(): string[] {
  return Object.values(APP_NAVIGATION).filter(
    (route) => typeof route === 'string'
  ) as string[];
}

