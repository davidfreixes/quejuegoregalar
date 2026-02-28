export interface OGPreset {
  title: string;
  description: string;
  /** Ruta relativa (ej. /img/og-home.jpg). PageHead añade el dominio. */
  image: string;
  alt: string;
  /** Path relativo (ej. /faq) para canonical/og:url */
  path?: string;
}

/** Imagen OG por defecto hasta tener imágenes específicas 1200×630 en /public/img/ */
export const DEFAULT_OG_IMAGE = '/img/og-image.jpg';

/**
 * Presets de Open Graph y Twitter para redes sociales.
 * Ver docs/SEO_ESTRATEGIA_CONTENIDOS.md §7.
 * Crear imágenes 1200×630 en /public/img/ (og-home.jpg, og-chat.jpg, etc.) y sustituir DEFAULT_OG_IMAGE por la ruta correspondiente.
 */
export const OG_PRESETS: Record<string, OGPreset> = {
  home: {
    title: 'Qué Juego de Mesa Regalar 2026 | Recomendaciones con IA en 1 Minuto',
    description:
      '¿Qué juego de mesa regalar? Usa nuestra IA para obtener recomendaciones personalizadas en 1 minuto. Por edad, jugadores y preferencias. Enlaces a Amazon. Gratis.',
    image: DEFAULT_OG_IMAGE,
    alt: 'QueJuegoRegalar - Qué juego de mesa regalar | Recomendaciones con IA en 1 minuto',
    path: '/',
  },
  chat: {
    title: 'Encuentra tu Juego de Mesa Ideal | Recomendador con IA',
    description:
      'Responde 5 preguntas y recibe recomendaciones personalizadas de juegos de mesa en menos de 1 minuto. Gratis.',
    image: DEFAULT_OG_IMAGE,
    alt: 'QueJuegoRegalar - Recomendador de juegos de mesa con IA',
    path: '/chat',
  },
  faq: {
    title: 'FAQ | Qué Juego de Mesa Regalar, Dónde Comprar, Cómo Elegir',
    description:
      'Resolvemos tus dudas: qué juego de mesa regalar, cuál es el mejor, dónde comprar barato, cómo elegir y más.',
    image: DEFAULT_OG_IMAGE,
    alt: 'FAQ - Qué juego de mesa regalar, dónde comprar, cómo elegir',
    path: '/faq',
  },
  guiaRegalos: {
    title: 'Guía: Qué Juego de Mesa Regalar | Por Persona y Ocasión',
    description:
      'Aprende qué juego de mesa regalar a niños, adultos, parejas o familias. Ideas para Navidad y más. Recomendaciones con IA.',
    image: DEFAULT_OG_IMAGE,
    alt: 'Guía: qué juego de mesa regalar por persona y ocasión',
    path: '/guia/regalos-juegos-mesa',
  },
  guiaComoElegir: {
    title: 'Cómo Elegir un Juego de Mesa para Regalar | Guía en 4 Pasos',
    description:
      'Aprende cómo elegir un juego de mesa para regalar en 4 pasos: responde preguntas, recibe recomendaciones con IA, compara y compra en Amazon. Guía rápida y gratis.',
    image: DEFAULT_OG_IMAGE,
    alt: 'Cómo elegir un juego de mesa para regalar en 4 pasos',
    path: '/guia/como-elegir-juego-mesa',
  },
  guiaNavidad: {
    title: 'Juegos de Mesa para Regalar en Navidad | Ideas y Recomendaciones',
    description:
      'Qué juego de mesa regalar en Navidad o Reyes. Ideas para niños, familias y adultos. Recomendaciones con IA en 1 minuto. Enlaces a Amazon.',
    image: DEFAULT_OG_IMAGE,
    alt: 'Juegos de mesa para regalar en Navidad y Reyes',
    path: '/guia/juegos-mesa-navidad',
  },
  top10: {
    title: 'Top 10 Mejores Juegos de Mesa 2026 | Según BoardGameGeek',
    description:
      'Los 10 mejores juegos de mesa de 2026 según BoardGameGeek. Valoraciones, enlaces a Amazon y recomendaciones.',
    image: DEFAULT_OG_IMAGE,
    alt: 'Top 10 mejores juegos de mesa 2026 según BoardGameGeek',
    path: '/top-10-juegos-mesa-2026',
  },
  results: {
    title: 'Tus Recomendaciones de Juegos de Mesa | QueJuegoRegalar',
    description:
      'Recomendaciones personalizadas de juegos de mesa según tus respuestas. Compara y compra en Amazon.',
    image: DEFAULT_OG_IMAGE,
    alt: 'Recomendaciones de juegos de mesa - QueJuegoRegalar',
    path: '/results',
  },
  products: {
    title: 'Explorar Juegos de Mesa | Catálogo con Filtros | QueJuegoRegalar',
    description:
      'Explora todos los juegos de mesa recomendados. Filtra por preferencias y encuentra el juego ideal para regalar.',
    image: DEFAULT_OG_IMAGE,
    alt: 'Catálogo de juegos de mesa - QueJuegoRegalar',
    path: '/products',
  },
};

export function getOGPreset(key: keyof typeof OG_PRESETS): OGPreset {
  return OG_PRESETS[key];
}
