import {
  PRODUCTS_DATABASE,
  filterProductsByPreferences,
} from '../lib/products-database';

console.log('=== TEST DE FILTRADO DE PRODUCTOS ===\n');
console.log(
  `Total de productos en la base de datos: ${PRODUCTS_DATABASE.length}\n`
);

// Test 1: Sin filtros (debería devolver todos)
console.log('Test 1: Sin filtros');
const allProducts = filterProductsByPreferences({});
console.log(`Resultados: ${allProducts.length}/${PRODUCTS_DATABASE.length}`);
console.log(
  '✓' + (allProducts.length === PRODUCTS_DATABASE.length ? ' PASS' : ' FAIL')
);
console.log('');

// Test 2: Filtro por edad
console.log('Test 2: Filtro por edad');
const testAges = ['2–4 años', '5–7 años', '8–11 años', '12+ años', 'Familia'];
testAges.forEach((age) => {
  const filtered = filterProductsByPreferences({ age });
  console.log(`  ${age}: ${filtered.length} productos`);
});
console.log('');

// Test 3: Filtro por jugadores
console.log('Test 3: Filtro por jugadores');
const testPlayers = ['1', '2', '3–4', '5 o más'];
testPlayers.forEach((players) => {
  const filtered = filterProductsByPreferences({ players });
  console.log(`  ${players}: ${filtered.length} productos`);
});
console.log('');

// Test 4: Filtro por duración
console.log('Test 4: Filtro por duración');
const testDurations = [
  '15-30 minutos',
  '30-60 minutos',
  '1-2 horas',
  'Más de 2 horas',
];
testDurations.forEach((duration) => {
  const filtered = filterProductsByPreferences({ duration });
  console.log(`  ${duration}: ${filtered.length} productos`);
});
console.log('');

// Test 5: Filtro por experiencia
console.log('Test 5: Filtro por experiencia');
const testExperiences = [
  'No / casi nada',
  'Un poco',
  'Sí, pero no expertos',
  'Expertos',
];
testExperiences.forEach((experience) => {
  const filtered = filterProductsByPreferences({ experience });
  console.log(`  ${experience}: ${filtered.length} productos`);
});
console.log('');

// Test 6: Filtro por feeling (nuevos tipos)
console.log('Test 6: Filtro por feeling');
const testFeelings = [
  'Pensar y planificar',
  'Resolver retos o acertijos',
  'Competir de forma ligera',
  'Jugar cooperando',
  'Reírse y sorprenderse',
  'No lo sé / algo sencillo',
];
testFeelings.forEach((feeling) => {
  const filtered = filterProductsByPreferences({ feeling });
  console.log(`  ${feeling}: ${filtered.length} productos`);
});
console.log('');

// Test 6b: Filtro por feeling con selecciones múltiples
console.log('Test 6b: Filtro por feeling (selecciones múltiples)');
const multipleFeelings = [
  ['Pensar y planificar', 'Competir de forma ligera'],
  ['Resolver retos o acertijos', 'Jugar cooperando'],
  ['Reírse y sorprenderse', 'Competir de forma ligera'],
];
multipleFeelings.forEach((feelings, index) => {
  const filtered = filterProductsByPreferences({ feeling: feelings });
  console.log(`  Combinación ${index + 1} (${feelings.join(' + ')}): ${filtered.length} productos`);
  if (filtered.length > 0) {
    console.log(`    Ejemplos: ${filtered.slice(0, 3).map(p => p.gameName).join(', ')}`);
  }
});
console.log('');

// Test 7: Filtro por presupuesto
console.log('Test 7: Filtro por presupuesto');
const testBudgets = ['<20 €', '20–30 €', '30–45 €', 'Me da igual'];
testBudgets.forEach((budget) => {
  const filtered = filterProductsByPreferences({ budget });
  console.log(`  ${budget}: ${filtered.length} productos`);
});
console.log('');

// Test 8: Combinaciones que podrían dar 0 resultados
console.log('Test 8: Combinaciones estrictas (pueden dar 0 resultados)');
const strictCombinations = [
  { age: '2–4 años', players: '5 o más', budget: '<20 €' },
  {
    age: '5–7 años',
    players: '5 o más',
    duration: 'Más de 2 horas',
    budget: '<20 €',
  },
  {
    age: '12+ años',
    players: '2',
    duration: '15-30 minutos',
    experience: 'Expertos',
    feeling: 'Resolver retos o acertijos',
    budget: '<20 €',
  },
  {
    age: '2–4 años',
    players: '5 o más',
    duration: 'Más de 2 horas',
    experience: 'Expertos',
    feeling: 'Resolver retos o acertijos',
    budget: '<20 €',
  },
];

strictCombinations.forEach((combo, index) => {
  const filtered = filterProductsByPreferences(combo);
  console.log(`  Combinación ${index + 1}: ${filtered.length} productos`);
  if (filtered.length === 0) {
    console.log(
      `    ⚠️  Esta combinación da 0 resultados (se relajarán filtros en producción)`
    );
  }
});
console.log('');

// Test 9: Verificar distribución de características
console.log('Test 9: Distribución de características en la base de datos');
const ageCounts: Record<string, number> = {};
const budgetCounts: Record<string, number> = {};
const feelingCounts: Record<string, number> = {};

PRODUCTS_DATABASE.forEach((product) => {
  product.ageRange.forEach((age) => {
    ageCounts[age] = (ageCounts[age] || 0) + 1;
  });
  budgetCounts[product.priceRange] =
    (budgetCounts[product.priceRange] || 0) + 1;
  product.feeling.forEach((feeling) => {
    feelingCounts[feeling] = (feelingCounts[feeling] || 0) + 1;
  });
});

console.log('  Distribución por edad:');
Object.entries(ageCounts).forEach(([age, count]) => {
  console.log(`    ${age}: ${count} productos`);
});
console.log('  Distribución por presupuesto:');
Object.entries(budgetCounts).forEach(([budget, count]) => {
  console.log(`    ${budget}: ${count} productos`);
});
console.log('  Distribución por feeling:');
Object.entries(feelingCounts).forEach(([feeling, count]) => {
  console.log(`    ${feeling}: ${count} productos`);
});

console.log('\n=== FIN DEL TEST ===');
