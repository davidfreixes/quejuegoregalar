import { Product } from '@client/chat/components/product-carousel';

/**
 * Gets a unique key for a product to use for deduplication
 */
export const getProductKey = (product: Product): string => {
  // El juego es la identidad del producto, y por eso va primero.
  //
  // Antes mandaba el ASIN, que parecía el identificador más fiable. No lo es:
  // el catálogo tiene ASIN repetidos entre juegos DISTINTOS (Sushi Go y Love
  // Letter comparten B00J57VZ88, Cascadia y Terraforming Mars Ares Expedition
  // comparten B09HJ8QZ5H...), así que deduplicar por ASIN borraba juegos buenos
  // en silencio: de 74 productos que cumplían el filtro solo llegaban 70 a la
  // pantalla, y los que faltaban no reaparecían nunca.
  //
  // gameName es único en el catálogo (80 de 80) y es lo que el usuario entiende
  // por "el mismo producto". El ASIN queda de reserva para lo que venga sin
  // nombre de juego.
  if (product.gameName) {
    return `juego:${product.gameName}`;
  }
  if (product.asin) {
    return product.asin;
  }
  if (product.title) {
    return product.title;
  }
  // Last resort: use id if available
  return product.id || '';
};

/**
 * Identificador estable de un producto, para usar como `key` de React y como
 * clave de favoritos.
 *
 * Antes se generaba con `product-${Date.now()}-${Math.random()}` cuando faltaba
 * el ASIN. Como el .map() que lo construía no estaba memoizado, se reevaluaba en
 * cada render: el producto recibía una key distinta cada vez (remontándose sin
 * parar) y los favoritos, que se identifican por ese id, no se podían quitar
 * porque el id ya no coincidía con el guardado.
 *
 * Se reutiliza getProductKey, que ya define la cadena de identificadores
 * fiables. Solo si no hay absolutamente nada se cae en un valor derivado del
 * índice, que al menos es estable dentro de la lista.
 */
export const getStableProductId = (
  product: Partial<Product> & Record<string, any>,
  index?: number
): string => {
  const key = getProductKey(product as Product);
  if (key) return key;
  return index !== undefined ? `product-${index}` : 'product-unknown';
};

/**
 * Deduplicates an array of products based on ASIN, title+gameName, or title
 * Maintains the order of first occurrence
 */
export const deduplicateProducts = (products: Product[]): Product[] => {
  const seen = new Set<string>();
  const result: Product[] = [];

  for (const product of products) {
    const key = getProductKey(product);
    // Skip if key is empty or already seen
    if (!key || seen.has(key)) {
      continue;
    }
    seen.add(key);
    result.push(product);
  }

  return result;
};

/**
 * Merges two arrays of products, removing duplicates
 * Products from first array take precedence
 */
export const mergeProductsWithoutDuplicates = (
  products1: Product[],
  products2: Product[]
): Product[] => {
  const seen = new Set<string>();
  const result: Product[] = [];

  // Add products from first array
  for (const product of products1) {
    const key = getProductKey(product);
    if (key && !seen.has(key)) {
      seen.add(key);
      result.push(product);
    }
  }

  // Add products from second array that aren't duplicates
  for (const product of products2) {
    const key = getProductKey(product);
    if (key && !seen.has(key)) {
      seen.add(key);
      result.push(product);
    }
  }

  return result;
};
