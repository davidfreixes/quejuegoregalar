// Base de datos local de productos populares de juegos de mesa
// Puedes actualizar este archivo manualmente con productos reales de Amazon

export interface ProductData {
  gameName: string; // Nombre del juego (puede ser parcial para matching)
  asin: string; // ASIN de Amazon
  title: string;
  price?: string;
  imageUrl?: string;
  amazonUrl: string; // URL sin tag de afiliado (se agregará automáticamente)
  delivery?: string;
  rating?: number;
  reviewsCount?: number;
}

// Base de datos de productos populares
export const PRODUCTS_DATABASE: ProductData[] = [
  {
    gameName: "Catan",
    asin: "B00U26V4VQ",
    title: "Catan - Juego de Mesa (Edición en Español)",
    price: "39.99€",
    imageUrl: "https://m.media-amazon.com/images/I/81qYpf1Sm2L._AC_SL1500_.jpg",
    amazonUrl: "https://www.amazon.es/dp/B00U26V4VQ",
    delivery: "Entrega rápida",
    rating: 4.7,
    reviewsCount: 5234,
  },
  {
    gameName: "Ticket to Ride",
    asin: "B000809OAO",
    title: "Ticket to Ride - Juego de Mesa",
    price: "44.99€",
    imageUrl: "https://m.media-amazon.com/images/I/91YNJM4oyhL._AC_SL1500_.jpg",
    amazonUrl: "https://www.amazon.es/dp/B000809OAO",
    delivery: "Entrega rápida",
    rating: 4.8,
    reviewsCount: 3124,
  },
  {
    gameName: "Azul",
    asin: "B07B4K8X5H",
    title: "Azul - Juego de Mesa",
    price: "34.99€",
    imageUrl: "https://m.media-amazon.com/images/I/81vKZ8Qq+5L._AC_SL1500_.jpg",
    amazonUrl: "https://www.amazon.es/dp/B07B4K8X5H",
    delivery: "Entrega rápida",
    rating: 4.6,
    reviewsCount: 2891,
  },
  {
    gameName: "Codenames",
    asin: "B014Q1XX9S",
    title: "Codenames - Juego de Mesa",
    price: "19.99€",
    imageUrl: "https://m.media-amazon.com/images/I/81vKZ8Qq+5L._AC_SL1500_.jpg",
    amazonUrl: "https://www.amazon.es/dp/B014Q1XX9S",
    delivery: "Entrega rápida",
    rating: 4.5,
    reviewsCount: 4567,
  },
  {
    gameName: "Wingspan",
    asin: "B07M7Q1Z1Y",
    title: "Wingspan - Juego de Mesa",
    price: "59.99€",
    imageUrl: "https://m.media-amazon.com/images/I/91YNJM4oyhL._AC_SL1500_.jpg",
    amazonUrl: "https://www.amazon.es/dp/B07M7Q1Z1Y",
    delivery: "Entrega rápida",
    rating: 4.8,
    reviewsCount: 1234,
  },
  {
    gameName: "Pandemic",
    asin: "B00A2HD40E",
    title: "Pandemic - Juego de Mesa Cooperativo",
    price: "39.99€",
    imageUrl: "https://m.media-amazon.com/images/I/81qYpf1Sm2L._AC_SL1500_.jpg",
    amazonUrl: "https://www.amazon.es/dp/B00A2HD40E",
    delivery: "Entrega rápida",
    rating: 4.6,
    reviewsCount: 3456,
  },
  {
    gameName: "Splendor",
    asin: "B00IZE0I5I",
    title: "Splendor - Juego de Mesa",
    price: "29.99€",
    imageUrl: "https://m.media-amazon.com/images/I/81vKZ8Qq+5L._AC_SL1500_.jpg",
    amazonUrl: "https://www.amazon.es/dp/B00IZE0I5I",
    delivery: "Entrega rápida",
    rating: 4.7,
    reviewsCount: 2345,
  },
  {
    gameName: "7 Wonders",
    asin: "B003D7F44Y",
    title: "7 Wonders - Juego de Mesa",
    price: "49.99€",
    imageUrl: "https://m.media-amazon.com/images/I/91YNJM4oyhL._AC_SL1500_.jpg",
    amazonUrl: "https://www.amazon.es/dp/B003D7F44Y",
    delivery: "Entrega rápida",
    rating: 4.6,
    reviewsCount: 4123,
  },
  {
    gameName: "Dixit",
    asin: "B003NS4Q8I",
    title: "Dixit - Juego de Mesa",
    price: "32.99€",
    imageUrl: "https://m.media-amazon.com/images/I/81qYpf1Sm2L._AC_SL1500_.jpg",
    amazonUrl: "https://www.amazon.es/dp/B003NS4Q8I",
    delivery: "Entrega rápida",
    rating: 4.7,
    reviewsCount: 5678,
  },
  {
    gameName: "Carcassonne",
    asin: "B000809OAE",
    title: "Carcassonne - Juego de Mesa",
    price: "24.99€",
    imageUrl: "https://m.media-amazon.com/images/I/91YNJM4oyhL._AC_SL1500_.jpg",
    amazonUrl: "https://www.amazon.es/dp/B000809OAE",
    delivery: "Entrega rápida",
    rating: 4.6,
    reviewsCount: 6789,
  },
  {
    gameName: "King of Tokyo",
    asin: "B0074V37H4",
    title: "King of Tokyo - Juego de Mesa",
    price: "34.99€",
    imageUrl: "https://m.media-amazon.com/images/I/81vKZ8Qq+5L._AC_SL1500_.jpg",
    amazonUrl: "https://www.amazon.es/dp/B0074V37H4",
    delivery: "Entrega rápida",
    rating: 4.5,
    reviewsCount: 3456,
  },
  {
    gameName: "Sushi Go",
    asin: "B00J57VZ88",
    title: "Sushi Go! - Juego de Cartas",
    price: "14.99€",
    imageUrl: "https://m.media-amazon.com/images/I/81qYpf1Sm2L._AC_SL1500_.jpg",
    amazonUrl: "https://www.amazon.es/dp/B00J57VZ88",
    delivery: "Entrega rápida",
    rating: 4.6,
    reviewsCount: 2345,
  },
  {
    gameName: "Love Letter",
    asin: "B00J57VZ88",
    title: "Love Letter - Juego de Cartas",
    price: "12.99€",
    imageUrl: "https://m.media-amazon.com/images/I/91YNJM4oyhL._AC_SL1500_.jpg",
    amazonUrl: "https://www.amazon.es/dp/B00J57VZ88",
    delivery: "Entrega rápida",
    rating: 4.5,
    reviewsCount: 1890,
  },
  {
    gameName: "The Resistance",
    asin: "B0049KN5Y8",
    title: "The Resistance - Juego de Mesa",
    price: "19.99€",
    imageUrl: "https://m.media-amazon.com/images/I/81vKZ8Qq+5L._AC_SL1500_.jpg",
    amazonUrl: "https://www.amazon.es/dp/B0049KN5Y8",
    delivery: "Entrega rápida",
    rating: 4.6,
    reviewsCount: 1234,
  },
  {
    gameName: "Mysterium",
    asin: "B00VQ3T7O0",
    title: "Mysterium - Juego de Mesa",
    price: "44.99€",
    imageUrl: "https://m.media-amazon.com/images/I/81qYpf1Sm2L._AC_SL1500_.jpg",
    amazonUrl: "https://www.amazon.es/dp/B00VQ3T7O0",
    delivery: "Entrega rápida",
    rating: 4.7,
    reviewsCount: 2345,
  },
  {
    gameName: "Patchwork",
    asin: "B00VQ3T7O0",
    title: "Patchwork - Juego de Mesa para 2",
    price: "24.99€",
    imageUrl: "https://m.media-amazon.com/images/I/91YNJM4oyhL._AC_SL1500_.jpg",
    amazonUrl: "https://www.amazon.es/dp/B00VQ3T7O0",
    delivery: "Entrega rápida",
    rating: 4.8,
    reviewsCount: 3456,
  },
  // Puedes agregar más productos aquí manualmente
];

/**
 * Agrega el tag de afiliado a una URL de Amazon
 */
export function addAffiliateTag(url: string, tag?: string): string {
  if (!tag || tag.trim() === '') return url;
  
  // Si la URL ya tiene parámetros
  if (url.includes('?')) {
    // Verificar si ya tiene un tag
    if (url.includes('tag=')) {
      // Reemplazar el tag existente
      return url.replace(/tag=[^&]*/, `tag=${tag}`);
    }
    // Agregar el tag
    return `${url}&tag=${tag}`;
  }
  
  // Si no tiene parámetros, agregar el tag
  return `${url}?tag=${tag}`;
}

/**
 * Busca productos en la base de datos local por nombre de juego
 */
export function findProductsByGameName(gameName: string): ProductData[] {
  const normalizedSearch = gameName.toLowerCase().trim();
  
  // Buscar coincidencias exactas primero
  const exactMatches = PRODUCTS_DATABASE.filter(
    (product) => product.gameName.toLowerCase() === normalizedSearch
  );
  
  if (exactMatches.length > 0) {
    return exactMatches;
  }
  
  // Buscar coincidencias parciales
  const partialMatches = PRODUCTS_DATABASE.filter(
    (product) => 
      product.gameName.toLowerCase().includes(normalizedSearch) ||
      normalizedSearch.includes(product.gameName.toLowerCase())
  );
  
  return partialMatches;
}

/**
 * Obtiene productos aleatorios de la base de datos si no hay coincidencias
 */
export function getRandomProducts(count: number = 2): ProductData[] {
  const shuffled = [...PRODUCTS_DATABASE].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
}

