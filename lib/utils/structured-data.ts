import { Product } from '@client/chat/components/product-carousel';
import { getSiteDomain } from '@lib/seo';
import { isMeaningfulBGGNumber } from '@lib/utils/enrich-products';

/**
 * Genera JSON-LD estructurado para una lista de productos recomendados (ItemList)
 * Similar al patrón usado en Instant-Rate pero adaptado para juegos de mesa
 */
export function generateProductsItemListJsonLd(
  products: Product[],
  pageTitle: string = 'Recomendaciones de Juegos de Mesa'
) {
  const siteDomain = getSiteDomain();

  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: pageTitle,
    description:
      'Recomendaciones personalizadas de juegos de mesa basadas en tus preferencias y respuestas',
    itemListElement: products.map((product, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: generateProductJsonLd(product, siteDomain),
    })),
  };
}

/**
 * Genera JSON-LD estructurado para un producto individual (Product)
 */
export function generateProductJsonLd(
  product: Product,
  siteDomain?: string
): any {
  const domain = siteDomain || getSiteDomain();

  // Extraer precio numérico si está disponible
  let priceValue: number | undefined;
  let priceCurrency = 'EUR';

  if (product.price) {
    // Intentar extraer el precio numérico (ej: "25,99 €" -> 25.99)
    const priceMatch = product.price.match(/[\d,]+\.?\d*/);
    if (priceMatch) {
      priceValue = parseFloat(priceMatch[0].replace(',', '.'));
    }
  }

  // Construir URL de la imagen (absoluta)
  const imageUrl = product.imageUrl
    ? product.imageUrl.startsWith('http')
      ? product.imageUrl
      : `${domain}${product.imageUrl}`
    : undefined;

  // Construir URL del producto
  const productUrl = product.amazonUrl || `${domain}/products`;

  // Construir descripción del producto (solo incluir BGG si hay datos válidos)
  const description = product.rankingInfo
    ? `Juego de mesa ${product.title}. ${
        isMeaningfulBGGNumber(product.rankingInfo.rank)
          ? `Ranking #${product.rankingInfo.rank} en BoardGameGeek. `
          : ''
      }${
        isMeaningfulBGGNumber(product.rankingInfo.bayesaverage)
          ? `Valoración: ${Number(product.rankingInfo.bayesaverage).toFixed(1)}/10. `
          : ''
      }Recomendado especialmente para ti basado en tus preferencias.`
    : `Juego de mesa ${product.title}. Recomendado especialmente para ti basado en tus preferencias.`;

  const productJsonLd: any = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.title,
    description: description,
    image: imageUrl,
    url: productUrl,
    brand: {
      '@type': 'Brand',
      name: product.gameName || product.title,
    },
    category: 'Juegos de Mesa',
    offers: {
      '@type': 'Offer',
      url: productUrl,
      priceCurrency: priceCurrency,
      availability: 'https://schema.org/InStock',
      seller: {
        '@type': 'Organization',
        name: 'Amazon',
        url: 'https://www.amazon.es',
      },
      priceValidUntil: new Date(
        Date.now() + 365 * 24 * 60 * 60 * 1000
      ).toISOString(), // Válido por 1 año
    },
  };

  // Añadir precio si está disponible
  if (priceValue !== undefined) {
    productJsonLd.offers.price = priceValue;
  }

  // Añadir rating si está disponible
  if (product.rating !== undefined) {
    productJsonLd.aggregateRating = {
      '@type': 'AggregateRating',
      ratingValue: product.rating,
      bestRating: 5,
      worstRating: 1,
    };
  }

  // Añadir información de BoardGameGeek solo si hay datos válidos (evitar 0, "00")
  if (product.rankingInfo) {
    if (isMeaningfulBGGNumber(product.rankingInfo.bayesaverage)) {
      productJsonLd.aggregateRating = {
        '@type': 'AggregateRating',
        ratingValue: product.rankingInfo.bayesaverage,
        bestRating: 10,
        worstRating: 1,
        ratingCount: product.rankingInfo.usersrated || undefined,
      };
    }

    if (isMeaningfulBGGNumber(product.rankingInfo.yearpublished)) {
      productJsonLd.releaseDate = product.rankingInfo.yearpublished.toString();
    }

    // Añadir identificador de BGG si está disponible
    // if (product.rankingInfo.id) {
    //   productJsonLd.identifier = {
    //     '@type': 'PropertyValue',
    //     name: 'BoardGameGeek ID',
    //     value: product.rankingInfo.id.toString(),
    //   };
    // }
  }

  return productJsonLd;
}

/**
 * Nodo SoftwareApplication para @graph (sin @context). Incluye @id y author por @id.
 */
export function getSoftwareApplicationNode(baseUrl?: string) {
  const siteDomain = baseUrl ?? getSiteDomain();
  return {
    '@type': 'SoftwareApplication' as const,
    '@id': `${siteDomain}/#software`,
    name: 'QueJuegoRegalar',
    applicationCategory: 'WebApplication',
    operatingSystem: 'Web',
    offers: {
      '@type': 'Offer' as const,
      price: '0',
      priceCurrency: 'EUR',
    },
    description:
      'Herramienta de inteligencia artificial que ayuda a encontrar el juego de mesa perfecto para regalar mediante recomendaciones personalizadas basadas en edad, gustos y preferencias.',
    url: siteDomain,
    author: { '@id': `${siteDomain}/#organization` },
    featureList: [
      'Recomendaciones personalizadas con IA',
      'Búsqueda por edad, jugadores y preferencias',
      'Integración con BoardGameGeek para ratings',
      'Enlaces de afiliado a Amazon',
      'Interfaz conversacional intuitiva',
    ],
    aggregateRating: {
      '@type': 'AggregateRating' as const,
      ratingValue: '4.5',
      ratingCount: '100',
    },
  };
}

/**
 * Genera JSON-LD para la herramienta de IA (SoftwareApplication)
 * Útil para la página principal o páginas de información (standalone con @context)
 */
export function generateSoftwareApplicationJsonLd() {
  const siteDomain = getSiteDomain();
  const node = getSoftwareApplicationNode(siteDomain);
  const { '@id': _id, ...rest } = node;
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    ...rest,
    author: {
      '@type': 'Organization',
      name: 'QueJuegoRegalar',
      url: siteDomain,
    },
  };
}

/**
 * Interfaz para preguntas frecuentes
 */
export interface FAQItem {
  question: string;
  answer: string;
}

/**
 * Nodo FAQPage para @graph (sin @context). Incluye @id.
 */
export function getFAQPageNode(faqs: FAQItem[], baseUrl?: string) {
  const siteDomain = baseUrl ?? getSiteDomain();
  return {
    '@type': 'FAQPage' as const,
    '@id': `${siteDomain}/#faq`,
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question' as const,
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer' as const,
        text: faq.answer,
      },
    })),
  };
}

/**
 * Genera JSON-LD estructurado para FAQPage (FAQ Schema)
 * Mejora el SEO y permite rich snippets en Google
 */
export function generateFAQPageJsonLd(faqs: FAQItem[]) {
  const node = getFAQPageNode(faqs);
  const { '@id': _id, ...rest } = node;
  return {
    '@context': 'https://schema.org',
    ...rest,
  };
}

/**
 * Nodo HowTo para @graph (sin @context). Incluye @id.
 */
export function getHowToNode(baseUrl?: string) {
  const siteDomain = baseUrl ?? getSiteDomain();
  return {
    '@type': 'HowTo' as const,
    '@id': `${siteDomain}/#howto`,
    name: 'Cómo encontrar el juego de mesa perfecto para regalar',
    description:
      'Guía paso a paso para encontrar el juego de mesa ideal usando inteligencia artificial y recomendaciones personalizadas.',
    image: `${siteDomain}/img/og-image.jpg`,
    totalTime: 'PT1M', // 1 minuto en formato ISO 8601
    estimatedCost: {
      '@type': 'MonetaryAmount' as const,
      currency: 'EUR',
      value: '0',
    },
    step: [
      {
        '@type': 'HowToStep' as const,
        position: 1,
        name: 'Responde 5 preguntas',
        text: 'Cuéntanos sobre la persona, edad, número de jugadores y preferencias. El proceso es rápido y sencillo.',
        image: `${siteDomain}/img/og-image.jpg`,
      },
      {
        '@type': 'HowToStep' as const,
        position: 2,
        name: 'IA analiza y recomienda',
        text: 'Nuestra inteligencia artificial analiza miles de juegos de BoardGameGeek y encuentra los perfectos para ti.',
        image: `${siteDomain}/img/og-image.jpg`,
      },
      {
        '@type': 'HowToStep' as const,
        position: 3,
        name: 'Recibe recomendaciones',
        text: 'Obtén una lista personalizada de juegos ordenados por rating, con toda la información que necesitas.',
        image: `${siteDomain}/img/og-image.jpg`,
      },
      {
        '@type': 'HowToStep' as const,
        position: 4,
        name: 'Compra directamente',
        text: 'Cada recomendación incluye links directos a Amazon para comprar el juego perfecto al mejor precio.',
        image: `${siteDomain}/img/og-image.jpg`,
      },
    ],
  };
}

/**
 * Genera JSON-LD estructurado para HowTo (proceso paso a paso)
 * Basado en los pasos del proceso de recomendación
 */
export function generateHowToJsonLd() {
  const node = getHowToNode();
  const { '@id': _id, ...rest } = node;
  return {
    '@context': 'https://schema.org',
    ...rest,
  };
}
