// Constantes para RegalarJuego.com

export const COLORS = {
  primary: {
    dark: '#1e3a8a', // slate-900
    light: '#3b82f6', // blue-500
  },
  accent: {
    orange: '#f97316', // orange-500
    orangeDark: '#ea580c', // orange-600
  },
  text: {
    dark: '#334155', // slate-700
    light: '#64748b', // slate-500
  },
} as const;

export const TEXT = {
  hero: {
    headline: 'La IA que te ayuda a acertar con un juego de mesa en 1 minuto',
    aiHighlight: 'IA',
    subtitle: 'Sin saber de juegos. Resultados muy seguros.',
  },
  search: {
    placeholder: 'Para quién es el regalo?',
    button: 'EMPEZAR',
  },
  audience: {
    child: 'Para un niño/a',
    teenager: 'Para un adolescente',
    adult: 'Para un adulto',
    family: 'Para una familia',
  },
  features: {
    wellRated: 'Bien valorados',
    worksForEveryone: 'Funciona para casi todo el mundo',
    easyToPlay: 'Fáciles de explicar y jugar',
  },
} as const;

export type AudienceType = 'child' | 'teenager' | 'adult' | 'family';

