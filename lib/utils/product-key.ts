/**
 * Clave de identidad de un producto, compartida entre cliente y servidor.
 *
 * Vive en su propio módulo, sin importar nada de React, porque la usan tanto los
 * componentes como las API routes. Si se definiera en deduplicate-products.ts,
 * que importa el tipo `Product` de un componente, las rutas de API arrastrarían
 * ese fichero al bundle del servidor.
 *
 * El criterio, y el motivo de que el ASIN NO vaya primero: el catálogo tiene
 * ASIN repetidos entre juegos distintos (Sushi Go y Love Letter comparten
 * B00J57VZ88, entre otros cuatro casos). Usarlo como clave borraba juegos buenos
 * de los listados y, en el chat, colaba recomendaciones que no cumplían los
 * filtros. gameName es único en el catálogo y es lo que el usuario entiende por
 * "el mismo producto". Ver `yarn check:catalog`.
 */
export interface ProductoIdentificable {
  gameName?: string;
  asin?: string;
  title?: string;
  id?: string;
}

export const getProductKey = (product: ProductoIdentificable): string => {
  if (product.gameName) {
    return `juego:${product.gameName}`;
  }
  if (product.asin) {
    return product.asin;
  }
  if (product.title) {
    return product.title;
  }
  return product.id || '';
};
