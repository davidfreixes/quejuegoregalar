/**
 * Script para verificar que los priceRange coincidan con los precios reales
 */

import { PRODUCTS_DATABASE } from '../lib/products-database';

console.log('🔍 Verificando coherencia entre precios y priceRange...\n');

const issues: Array<{ gameName: string; price: string; priceRange: string; expectedRange: string }> = [];

PRODUCTS_DATABASE.forEach((product) => {
  if (!product.price) return;
  
  // Extraer el número del precio (ej: "39.99€" -> 39.99)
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
    issues.push({
      gameName: product.gameName,
      price: product.price,
      priceRange: product.priceRange,
      expectedRange: expectedRange,
    });
  }
});

if (issues.length > 0) {
  console.log(`❌ Se encontraron ${issues.length} productos con priceRange incorrecto:\n`);
  issues.forEach((issue, index) => {
    console.log(`${index + 1}. ${issue.gameName}`);
    console.log(`   Precio: ${issue.price}`);
    console.log(`   priceRange actual: ${issue.priceRange}`);
    console.log(`   priceRange esperado: ${issue.expectedRange}\n`);
  });
} else {
  console.log('✅ Todos los productos tienen priceRange correcto!\n');
}

