/**
 * API Route para validar productos en la base de datos
 * Útil para verificar la coherencia de los datos durante el desarrollo
 */

import type { NextApiRequest, NextApiResponse } from 'next';
import { validateAllProducts, PRODUCTS_DATABASE } from '@lib/products-database';

export interface ValidationResponse {
  success: boolean;
  summary: {
    total: number;
    valid: number;
    invalid: number;
  };
  errors?: Array<{
    gameName: string;
    errors: string[];
  }>;
  imageStats?: {
    withUrl: number;
    withoutUrl: number;
  };
  asinStats?: {
    valid: number;
    invalid: number;
  };
  error?: string;
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<ValidationResponse>
) {
  if (req.method !== 'GET') {
    return res.status(405).json({
      success: false,
      summary: { total: 0, valid: 0, invalid: 0 },
      error: 'Method not allowed',
    });
  }

  try {
    // Validar todos los productos
    const validation = validateAllProducts();

    // Estadísticas de imágenes
    let imagesWithUrl = 0;
    let imagesWithoutUrl = 0;

    PRODUCTS_DATABASE.forEach((product) => {
      if (product.imageUrl && product.imageUrl.startsWith('https://')) {
        imagesWithUrl++;
      } else {
        imagesWithoutUrl++;
      }
    });

    // Estadísticas de ASINs
    let validAsins = 0;
    let invalidAsins = 0;

    PRODUCTS_DATABASE.forEach((product) => {
      if (/^[A-Z0-9]{10}$/.test(product.asin)) {
        validAsins++;
      } else {
        invalidAsins++;
      }
    });

    return res.status(200).json({
      success: true,
      summary: {
        total: validation.total,
        valid: validation.valid,
        invalid: validation.invalid,
      },
      errors: validation.errors.length > 0 ? validation.errors : undefined,
      imageStats: {
        withUrl: imagesWithUrl,
        withoutUrl: imagesWithoutUrl,
      },
      asinStats: {
        valid: validAsins,
        invalid: invalidAsins,
      },
    });
  } catch (error) {
    console.error('Error validating products:', error);
    return res.status(500).json({
      success: false,
      summary: { total: 0, valid: 0, invalid: 0 },
      error: error instanceof Error ? error.message : 'Error desconocido',
    });
  }
}

