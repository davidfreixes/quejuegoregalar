/**
 * Rutas de las páginas legales, en su propio módulo.
 *
 * Está separado de legal-config.ts a propósito: el footer aparece en todas las
 * páginas y solo necesita las rutas. Si importara legal-config entero,
 * arrastraría al bundle de cada página los datos del titular, la tabla de
 * encargados del tratamiento y el resto de constantes. Mismo criterio que con
 * las utilidades de BGG: los módulos que se importan desde componentes de
 * cliente no deben traer nada que no se use ahí.
 */
export const LEGAL_ROUTES = {
  NOTICE: '/legal/aviso-legal',
  PRIVACY: '/legal/privacidad',
  COOKIES: '/legal/cookies',
  TERMS: '/legal/terminos',
} as const;
