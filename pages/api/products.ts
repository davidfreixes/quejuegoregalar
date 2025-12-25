/**
 * API Route para obtener información de productos de Amazon
 * Usa Amazon Product Advertising API 5.0 (PA-API) o base de datos local
 */

import type { NextApiRequest, NextApiResponse } from 'next';
import { 
  findProductsByGameName, 
  getRandomProducts, 
  addAffiliateTag 
} from '@lib/products-database';
import { ENV_CONFIG } from '@lib/env.config';

export interface AmazonProduct {
  asin: string;
  title: string;
  price?: string;
  imageUrl?: string;
  amazonUrl: string;
  delivery?: string;
  rating?: number;
  reviewsCount?: number;
}

export interface ProductsRequest {
  searchTerms: string[];
  marketplace?: string; // 'es' para España
}

export interface ProductsResponse {
  success: boolean;
  products?: AmazonProduct[];
  error?: string;
}

// Configuración de Amazon PA-API
// Necesitas obtener estas credenciales desde:
// https://affiliate-program.amazon.com/home
const AMAZON_CONFIG = {
  accessKey: process.env.AMAZON_ACCESS_KEY || '',
  secretKey: process.env.AMAZON_SECRET_KEY || '',
  partnerTag: ENV_CONFIG.AMAZON_PARTNER_TAG || '', // Tu tag de afiliado
  marketplace: process.env.AMAZON_MARKETPLACE || 'www.amazon.es',
  region: process.env.AMAZON_REGION || 'eu-west-1',
};

/**
 * Función para buscar productos en Amazon usando PA-API 5.0
 * 
 * IMPORTANTE: Para usar esta API necesitas:
 * 1. Ser miembro del Amazon Associates Program
 * 2. Tener al menos 3 ventas en los últimos 180 días
 * 3. Obtener Access Key y Secret Key desde el portal de afiliados
 * 
 * Alternativa sin API oficial (scraping - no recomendado):
 * - Usar servicios de terceros como RapidAPI
 * - Usar Amazon Product Links API (solo para generar links)
 */
async function searchAmazonProducts(
  searchTerm: string
): Promise<AmazonProduct[]> {
  // Si no hay credenciales configuradas, usar base de datos local
  if (!AMAZON_CONFIG.accessKey || !AMAZON_CONFIG.secretKey) {
    console.warn('Amazon PA-API credentials not configured. Using local database.');
    
    // Extraer el nombre del juego del término de búsqueda
    // Ejemplo: "Catan juego de mesa" -> "Catan"
    const gameName = searchTerm
      .replace(/juego de mesa/gi, '')
      .replace(/board game/gi, '')
      .trim();
    
    // Buscar en la base de datos local
    const localProducts = findProductsByGameName(gameName);
    
    if (localProducts.length > 0) {
      // Convertir ProductData a AmazonProduct y agregar tag de afiliado
      return localProducts.map((product): AmazonProduct => {
        // Validar URLs
        let imageUrl = product.imageUrl;
        if (imageUrl && !imageUrl.startsWith('http')) {
          console.warn(`Invalid imageUrl for ${product.gameName}: ${imageUrl}`);
          imageUrl = undefined;
        }
        
        let amazonUrl = product.amazonUrl;
        if (!amazonUrl || !amazonUrl.startsWith('http')) {
          // Si no hay URL válida, crear una basada en el ASIN
          amazonUrl = `https://www.amazon.es/dp/${product.asin}`;
        }
        
        // Agregar tag de afiliado
        amazonUrl = addAffiliateTag(amazonUrl, AMAZON_CONFIG.partnerTag);
        
        return {
          asin: product.asin,
          title: product.title,
          price: product.price,
          imageUrl: imageUrl,
          amazonUrl: amazonUrl,
          delivery: product.delivery || 'Entrega rápida',
          rating: product.rating,
          reviewsCount: product.reviewsCount,
        };
      });
    }
    
    // Si no hay coincidencias, retornar productos aleatorios
    const randomProducts = getRandomProducts(2);
    if (randomProducts.length > 0) {
      return randomProducts.map((product): AmazonProduct => {
        // Validar URLs
        let imageUrl = product.imageUrl;
        if (imageUrl && !imageUrl.startsWith('http')) {
          console.warn(`Invalid imageUrl for ${product.gameName}: ${imageUrl}`);
          imageUrl = undefined;
        }
        
        let amazonUrl = product.amazonUrl;
        if (!amazonUrl || !amazonUrl.startsWith('http')) {
          // Si no hay URL válida, crear una basada en el ASIN
          amazonUrl = `https://www.amazon.es/dp/${product.asin}`;
        }
        
        // Agregar tag de afiliado
        amazonUrl = addAffiliateTag(amazonUrl, AMAZON_CONFIG.partnerTag);
        
        return {
          asin: product.asin,
          title: product.title,
          price: product.price,
          imageUrl: imageUrl,
          amazonUrl: amazonUrl,
          delivery: product.delivery || 'Entrega rápida',
          rating: product.rating,
          reviewsCount: product.reviewsCount,
        };
      });
    }
    
    // Fallback a datos mock con tag de afiliado
    return getMockProducts(searchTerm, AMAZON_CONFIG.partnerTag);
  }

  try {
    // Implementación de PA-API 5.0
    // Necesitarías instalar: npm install paapi5-nodejs-sdk
    // O hacer las llamadas HTTP directamente
    
    // Ejemplo de estructura de request para PA-API 5.0:
    const requestBody = {
      Keywords: searchTerm,
      SearchIndex: 'ToysAndGames', // Para juegos de mesa
      ItemCount: 5,
      Resources: [
        'Images.Primary.Large',
        'ItemInfo.Title',
        'ItemInfo.ByLineInfo',
        'ItemInfo.Classifications',
        'ItemInfo.ContentInfo',
        'ItemInfo.ContentRating',
        'ItemInfo.ExternalIds',
        'ItemInfo.Features',
        'ItemInfo.ManufactureInfo',
        'ItemInfo.ProductInfo',
        'ItemInfo.TechnicalInfo',
        'ItemInfo.TradeInInfo',
        'Offers.Listings.Availability.MaxOrderQuantity',
        'Offers.Listings.Availability.Message',
        'Offers.Listings.Availability.MinOrderQuantity',
        'Offers.Listings.Availability.Type',
        'Offers.Listings.Condition',
        'Offers.Listings.Condition.SubCondition',
        'Offers.Listings.DeliveryInfo.IsAmazonFulfilled',
        'Offers.Listings.DeliveryInfo.IsFreeShippingEligible',
        'Offers.Listings.DeliveryInfo.IsPrimeEligible',
        'Offers.Listings.MerchantInfo',
        'Offers.Listings.Price',
        'Offers.Listings.ProgramEligibility.IsPrimeExclusive',
        'Offers.Listings.ProgramEligibility.IsPrimePantry',
        'Offers.Listings.Promotions',
        'Offers.Listings.SavingBasis',
        'Offers.Summaries.HighestPrice',
        'Offers.Summaries.LowestPrice',
        'Offers.Summaries.OfferCount',
        'ParentASIN',
        'CustomerReviews.StarRating',
        'CustomerReviews.Count',
      ],
    };

    // Aquí iría la implementación real de la llamada a PA-API
    // Por ahora retornamos datos mock con tag de afiliado
    return getMockProducts(searchTerm, AMAZON_CONFIG.partnerTag);
  } catch (error) {
    console.error('Error searching Amazon products:', error);
    return getMockProducts(searchTerm, AMAZON_CONFIG.partnerTag);
  }
}

/**
 * Función auxiliar que retorna datos mock cuando no hay API configurada
 * Incluye el tag de afiliado en los enlaces
 */
function getMockProducts(searchTerm: string, affiliateTag: string): AmazonProduct[] {
  const baseUrl = `https://www.amazon.es/s?k=${encodeURIComponent(searchTerm + ' juego de mesa')}`;
  const amazonUrl = addAffiliateTag(baseUrl, affiliateTag);
  
  // Datos de ejemplo basados en la imagen proporcionada
  return [
    {
      asin: 'MOCK001',
      title: `${searchTerm} - Juego de Mesa Premium`,
      price: '29.99€',
      imageUrl: 'https://via.placeholder.com/300x300?text=Producto+1',
      amazonUrl: amazonUrl,
      delivery: 'Entrega rápida',
      rating: 4.5,
      reviewsCount: 123,
    },
    {
      asin: 'MOCK002',
      title: `${searchTerm} - Edición Especial`,
      price: '34.99€',
      imageUrl: 'https://via.placeholder.com/300x300?text=Producto+2',
      amazonUrl: amazonUrl,
      delivery: 'Entrega rápida',
      rating: 4.7,
      reviewsCount: 89,
    },
  ];
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<ProductsResponse>
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Method not allowed' });
  }

  try {
    const { searchTerms, marketplace } = req.body as ProductsRequest;

    if (!searchTerms || !Array.isArray(searchTerms) || searchTerms.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'searchTerms debe ser un array no vacío',
      });
    }

    // Buscar productos para cada término de búsqueda
    const allProducts: AmazonProduct[] = [];
    
    for (const searchTerm of searchTerms) {
      const products = await searchAmazonProducts(searchTerm);
      allProducts.push(...products);
    }

    // Limitar a un máximo de productos
    const limitedProducts = allProducts.slice(0, 10);

    return res.status(200).json({
      success: true,
      products: limitedProducts,
    });
  } catch (error) {
    console.error('Error fetching products:', error);
    return res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Error desconocido',
    });
  }
}

