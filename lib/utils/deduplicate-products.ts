import { Product } from '@client/chat/components/product-carousel';

// La clave vive en lib/utils/product-key.ts para que también puedan usarla las
// API routes sin arrastrar el tipo de un componente al bundle del servidor.
// Se reexporta para no tocar a los consumidores que ya la importaban de aquí.
export { getProductKey } from './product-key';
import { getProductKey } from './product-key';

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
