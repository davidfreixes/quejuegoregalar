/**
 * Utilidades para matching flexible de nombres de juegos de mesa
 */

/**
 * Normaliza un nombre de juego para comparación
 * - Convierte a minúsculas
 * - Quita caracteres especiales (guiones, dos puntos, etc.)
 * - Normaliza espacios múltiples
 * - Quita palabras comunes como "juego", "de", "mesa", "board", "game"
 */
export function normalizeGameName(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // Quitar acentos
    .replace(/[^\w\s]/g, ' ') // Reemplazar caracteres especiales con espacios
    .replace(/\s+/g, ' ') // Normalizar espacios múltiples
    .trim()
    .split(' ')
    .filter(
      (word) =>
        !['el', 'la', 'los', 'las', 'de', 'del', 'y', 'e', 'o', 'u', 'juego', 'juegos', 'mesa', 'board', 'game', 'games', 'edition', 'edicion', 'expansion', 'expansion'].includes(
          word
        )
    )
    .join(' ');
}

/**
 * Extrae palabras clave principales de un nombre (primeras 2-3 palabras significativas)
 */
export function extractKeyWords(name: string): string[] {
  const normalized = normalizeGameName(name);
  const words = normalized.split(' ').filter((w) => w.length > 2);
  return words.slice(0, 3); // Primeras 3 palabras clave
}

/**
 * Calcula similitud entre dos nombres normalizados
 * Retorna un score entre 0 y 1
 */
export function calculateNameSimilarity(
  name1: string,
  name2: string
): number {
  const normalized1 = normalizeGameName(name1);
  const normalized2 = normalizeGameName(name2);

  // Coincidencia exacta
  if (normalized1 === normalized2) {
    return 1.0;
  }

  // Una contiene a la otra
  if (normalized1.includes(normalized2) || normalized2.includes(normalized1)) {
    return 0.8;
  }

  // Coincidencia por palabras clave
  const keywords1 = extractKeyWords(name1);
  const keywords2 = extractKeyWords(name2);

  const matchingKeywords = keywords1.filter((kw) =>
    keywords2.some((kw2) => kw2.includes(kw) || kw.includes(kw2))
  );

  if (matchingKeywords.length > 0) {
    return 0.6 + matchingKeywords.length * 0.1;
  }

  return 0;
}

/**
 * Estrategias de matching para nombres de juegos
 */
export type MatchingStrategy = 'exact' | 'partial' | 'normalized' | 'keywords';

/**
 * Compara dos nombres usando diferentes estrategias
 */
export function matchGameNames(
  name1: string,
  name2: string,
  strategy: MatchingStrategy = 'normalized'
): boolean {
  switch (strategy) {
    case 'exact':
      return name1.toLowerCase().trim() === name2.toLowerCase().trim();

    case 'partial':
      const lower1 = name1.toLowerCase();
      const lower2 = name2.toLowerCase();
      return lower1.includes(lower2) || lower2.includes(lower1);

    case 'normalized':
      return normalizeGameName(name1) === normalizeGameName(name2);

    case 'keywords':
      const keywords1 = extractKeyWords(name1);
      const keywords2 = extractKeyWords(name2);
      return keywords1.some((kw) =>
        keywords2.some((kw2) => kw2.includes(kw) || kw.includes(kw2))
      );

    default:
      return false;
  }
}

