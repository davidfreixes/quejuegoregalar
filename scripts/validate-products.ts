/**
 * Script para validar la coherencia de los productos en la base de datos
 * Ejecutar con: npx ts-node scripts/validate-products.ts
 */

import {
  validateAllProducts,
  PRODUCTS_DATABASE,
} from '../lib/products-database';

console.log('🔍 Validando productos en la base de datos...\n');

const validation = validateAllProducts();

console.log(`📊 Resumen de validación:`);
console.log(`   Total de productos: ${validation.total}`);
console.log(`   ✅ Válidos: ${validation.valid}`);
console.log(`   ❌ Inválidos: ${validation.invalid}\n`);

if (validation.errors.length > 0) {
  console.log('❌ Errores encontrados:\n');
  validation.errors.forEach((error, index) => {
    console.log(`${index + 1}. ${error.gameName}:`);
    error.errors.forEach((err) => {
      console.log(`   - ${err}`);
    });
    console.log('');
  });
} else {
  console.log('✅ Todos los productos son válidos!\n');
}

// Validar imágenes
console.log('🖼️  Validando URLs de imágenes...\n');
let imagesWithUrl = 0;
let imagesWithoutUrl = 0;

PRODUCTS_DATABASE.forEach((product) => {
  if (product.imageUrl && product.imageUrl.startsWith('https://')) {
    imagesWithUrl++;
  } else {
    imagesWithoutUrl++;
    console.log(`⚠️  ${product.gameName}: Sin URL de imagen válida`);
  }
});

console.log(`\n📊 Resumen de imágenes:`);
console.log(`   ✅ Con URL: ${imagesWithUrl}`);
console.log(`   ❌ Sin URL: ${imagesWithoutUrl}\n`);

// Validar ASINs
console.log('🔢 Validando ASINs...\n');
let validAsins = 0;
let invalidAsins = 0;

PRODUCTS_DATABASE.forEach((product) => {
  if (/^[A-Z0-9]{10}$/.test(product.asin)) {
    validAsins++;
  } else {
    invalidAsins++;
    console.log(`⚠️  ${product.gameName}: ASIN inválido (${product.asin})`);
  }
});

console.log(`\n📊 Resumen de ASINs:`);
console.log(`   ✅ Válidos: ${validAsins}`);
console.log(`   ❌ Inválidos: ${invalidAsins}\n`);

// Validar características de filtrado
console.log('🎯 Validando características de filtrado...\n');
let issues = 0;

PRODUCTS_DATABASE.forEach((product) => {
  // Validar que minPlayers <= maxPlayers
  if (product.minPlayers > product.maxPlayers) {
    console.log(
      `⚠️  ${product.gameName}: minPlayers (${product.minPlayers}) > maxPlayers (${product.maxPlayers})`
    );
    issues++;
  }

  // Validar que minDuration <= maxDuration
  if (product.minDuration > product.maxDuration) {
    console.log(
      `⚠️  ${product.gameName}: minDuration (${product.minDuration}) > maxDuration (${product.maxDuration})`
    );
    issues++;
  }

  // Validar que ageRange no esté vacío
  if (product.ageRange.length === 0) {
    console.log(`⚠️  ${product.gameName}: ageRange está vacío`);
    issues++;
  }

  // Validar que feeling no esté vacío
  if (product.feeling.length === 0) {
    console.log(`⚠️  ${product.gameName}: feeling está vacío`);
    issues++;
  }
});

if (issues === 0) {
  console.log('✅ Todas las características de filtrado son coherentes!\n');
} else {
  console.log(
    `\n⚠️  Se encontraron ${issues} problemas con las características de filtrado\n`
  );
}

console.log('✨ Validación completada!');
