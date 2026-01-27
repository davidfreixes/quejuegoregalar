import { Product } from '@client/chat/components/product-carousel';

/**
 * Gets a unique key for a product to use for deduplication
 */
export const getProductKey = (product: Product): string => {
  // Prefer ASIN as it's the most reliable unique identifier
  if (product.asin) {
    return product.asin;
  }
  // Fallback to title + gameName combination
  if (product.title && product.gameName) {
    return `${product.title}_${product.gameName}`;
  }
  // Fallback to title only
  if (product.title) {
    return product.title;
  }
  // Last resort: use id if available
  return product.id || '';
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
