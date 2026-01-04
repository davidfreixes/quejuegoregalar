import type { NextRouter } from 'next/router';
import type { MouseEvent } from 'react';

// Navigation links for public pages
export const WEBSITE_NAVIGATION = {
  HOME: '/',
  CHAT: '/chat',
  RESULTS: '/results',
  PRODUCTS: '/products',
  // Add more routes as needed
  // ABOUT: '/about',
  // CONTACT: '/contact',
  // PRIVACY: '/privacy',
  // TERMS: '/terms',
};

// Navigation links for app pages (if you add authenticated sections later)
export const APP_NAVIGATION = {
  HOME: '/',
  CHAT: '/chat',
  RESULTS: '/results',
  PRODUCTS: '/products',
  // Add authenticated routes here when needed
  // DASHBOARD: '/app/dashboard',
  // PROFILE: '/app/profile',
};

// Utility function for handling clicks with Ctrl key
export function controlClick(
  url: string,
  router: NextRouter,
  e: MouseEvent<any>
) {
  e.ctrlKey ? window.open(url, '_blank') : router.push(url);
}

/**
 * Get all public routes for sitemap generation
 */
export function getPublicRoutes(): string[] {
  return Object.values(WEBSITE_NAVIGATION).filter(
    (route) => typeof route === 'string'
  ) as string[];
}

/**
 * Get all app routes for sitemap generation
 */
export function getAppRoutes(): string[] {
  return Object.values(APP_NAVIGATION).filter(
    (route) => typeof route === 'string'
  ) as string[];
}

