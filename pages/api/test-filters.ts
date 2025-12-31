/**
 * API Route para probar todos los filtros y verificar que funcionen correctamente
 */

import type { NextApiRequest, NextApiResponse } from 'next';
import { filterProductsByPreferences, PRODUCTS_DATABASE, validateAllProducts } from '@lib/products-database';

export interface TestFiltersResponse {
  success: boolean;
  tests: {
    budget?: {
      '20-30': number;
      '30-45': number;
      '45+': number;
      errors?: string[];
    };
    age?: {
      '2-4': number;
      '5-7': number;
      '8-11': number;
      '12+': number;
      'Familia': number;
    };
    players?: {
      '2': number;
      '3-4': number;
      '5 o más': number;
    };
    validation?: {
      total: number;
      valid: number;
      invalid: number;
      errors: Array<{ gameName: string; errors: string[] }>;
    };
    priceRanges?: Array<{ gameName: string; price: string; priceRange: string; expectedRange: string }>;
  };
  error?: string;
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<TestFiltersResponse>
) {
  if (req.method !== 'GET') {
    return res.status(405).json({
      success: false,
      tests: {},
      error: 'Method not allowed',
    });
  }

  try {
    const tests: TestFiltersResponse['tests'] = {};

    // Test 1: Validar todos los productos
    const validation = validateAllProducts();
    tests.validation = {
      total: validation.total,
      valid: validation.valid,
      invalid: validation.invalid,
      errors: validation.errors,
    };

    // Test 2: Verificar coherencia de precios y priceRange
    const priceIssues: Array<{ gameName: string; price: string; priceRange: string; expectedRange: string }> = [];
    
    PRODUCTS_DATABASE.forEach((product) => {
      if (!product.price) return;
      
      const priceMatch = product.price.match(/(\d+\.?\d*)/);
      if (!priceMatch) return;
      
      const priceValue = parseFloat(priceMatch[1]);
      let expectedRange: string;
      
      if (priceValue < 20) {
        expectedRange = '<20';
      } else if (priceValue >= 20 && priceValue <= 30) {
        expectedRange = '20-30';
      } else if (priceValue > 30 && priceValue <= 45) {
        expectedRange = '30-45';
      } else {
        expectedRange = '45+';
      }
      
      if (product.priceRange !== expectedRange) {
        priceIssues.push({
          gameName: product.gameName,
          price: product.price,
          priceRange: product.priceRange,
          expectedRange: expectedRange,
        });
      }
    });

    tests.priceRanges = priceIssues;

    // Test 3: Probar filtro de presupuesto "20–30 €"
    const budget20_30 = filterProductsByPreferences({ budget: '20–30 €' });
    const budget20_30Counts = {
      '20-30': 0,
      '30-45': 0,
      '45+': 0,
    };
    const budget20_30Errors: string[] = [];

    budget20_30.forEach((product) => {
      if (product.priceRange === '20-30') budget20_30Counts['20-30']++;
      else if (product.priceRange === '30-45') {
        budget20_30Counts['30-45']++;
        budget20_30Errors.push(`${product.gameName} (${product.price}, ${product.priceRange}) no debería aparecer con presupuesto 20-30€`);
      } else if (product.priceRange === '45+') {
        budget20_30Counts['45+']++;
        budget20_30Errors.push(`${product.gameName} (${product.price}, ${product.priceRange}) no debería aparecer con presupuesto 20-30€`);
      }
    });

    tests.budget = {
      '20-30': budget20_30Counts['20-30'],
      '30-45': budget20_30Counts['30-45'],
      '45+': budget20_30Counts['45+'],
      errors: budget20_30Errors.length > 0 ? budget20_30Errors : undefined,
    };

    // Test 4: Probar filtro de edad
    const ageTests: Record<string, number> = {};
    const ageOptions = ['2–4 años', '5–7 años', '8–11 años', '12+ años', 'Familia'];
    
    ageOptions.forEach((age) => {
      const filtered = filterProductsByPreferences({ age });
      ageTests[age] = filtered.length;
    });

    tests.age = ageTests as any;

    // Test 5: Probar filtro de jugadores
    const playerTests: Record<string, number> = {};
    const playerOptions = ['1', '2', '3–4', '5 o más'];
    
    playerOptions.forEach((players) => {
      const filtered = filterProductsByPreferences({ players });
      playerTests[players] = filtered.length;
    });

    tests.players = playerTests as any;

    return res.status(200).json({
      success: true,
      tests,
    });
  } catch (error) {
    console.error('Error testing filters:', error);
    return res.status(500).json({
      success: false,
      tests: {},
      error: error instanceof Error ? error.message : 'Error desconocido',
    });
  }
}

