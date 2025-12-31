import type { NextApiRequest, NextApiResponse } from 'next';
import { PRODUCTS_DATABASE, filterProductsByPreferences } from '@lib/products-database';

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  const results: any = {
    totalProducts: PRODUCTS_DATABASE.length,
    tests: {},
  };

  // Test 1: Sin filtros (debería devolver todos)
  const allProducts = filterProductsByPreferences({});
  results.tests.noFilters = {
    expected: PRODUCTS_DATABASE.length,
    actual: allProducts.length,
    pass: allProducts.length === PRODUCTS_DATABASE.length,
  };

  // Test 2: Filtro por edad
  const testAges = ['2–4 años', '5–7 años', '8–11 años', '12+ años', 'Familia'];
  results.tests.ageFilters = {};
  testAges.forEach(age => {
    const filtered = filterProductsByPreferences({ age });
    results.tests.ageFilters[age] = filtered.length;
  });

  // Test 3: Filtro por jugadores
  const testPlayers = ['1', '2', '3–4', '5 o más'];
  results.tests.playerFilters = {};
  testPlayers.forEach(players => {
    const filtered = filterProductsByPreferences({ players });
    results.tests.playerFilters[players] = filtered.length;
  });

  // Test 4: Filtro por duración
  const testDurations = ['15-30 minutos', '30-60 minutos', '1-2 horas', 'Más de 2 horas'];
  results.tests.durationFilters = {};
  testDurations.forEach(duration => {
    const filtered = filterProductsByPreferences({ duration });
    results.tests.durationFilters[duration] = filtered.length;
  });

  // Test 5: Filtro por experiencia
  const testExperiences = ['No / casi nada', 'Un poco', 'Sí, pero no expertos', 'Expertos'];
  results.tests.experienceFilters = {};
  testExperiences.forEach(experience => {
    const filtered = filterProductsByPreferences({ experience });
    results.tests.experienceFilters[experience] = filtered.length;
  });

  // Test 6: Filtro por feeling
  const testFeelings = ['Reírse y pasarlo bien', 'Jugar todos juntos', 'Algo tranquilo', 'Algo diferente'];
  results.tests.feelingFilters = {};
  testFeelings.forEach(feeling => {
    const filtered = filterProductsByPreferences({ feeling });
    results.tests.feelingFilters[feeling] = filtered.length;
  });

  // Test 7: Filtro por presupuesto
  const testBudgets = ['<20 €', '20–30 €', '30–45 €', 'Me da igual'];
  results.tests.budgetFilters = {};
  testBudgets.forEach(budget => {
    const filtered = filterProductsByPreferences({ budget });
    results.tests.budgetFilters[budget] = filtered.length;
  });

  // Test 8: Combinaciones estrictas
  const strictCombinations = [
    { age: '2–4 años', players: '5 o más', budget: '<20 €' },
    { age: '5–7 años', players: '5 o más', duration: 'Más de 2 horas', budget: '<20 €' },
    { age: '12+ años', players: '2', duration: '15-30 minutos', experience: 'Expertos', feeling: 'Algo diferente', budget: '<20 €' },
    { age: '2–4 años', players: '5 o más', duration: 'Más de 2 horas', experience: 'Expertos', feeling: 'Algo diferente', budget: '<20 €' },
  ];
  results.tests.strictCombinations = [];
  strictCombinations.forEach((combo, index) => {
    const filtered = filterProductsByPreferences(combo);
    results.tests.strictCombinations.push({
      combination: index + 1,
      filters: combo,
      results: filtered.length,
      warning: filtered.length === 0 ? 'Esta combinación da 0 resultados' : null,
    });
  });

  // Test 9: Distribución de características
  const ageCounts: Record<string, number> = {};
  const budgetCounts: Record<string, number> = {};
  const feelingCounts: Record<string, number> = {};

  PRODUCTS_DATABASE.forEach(product => {
    product.ageRange.forEach(age => {
      ageCounts[age] = (ageCounts[age] || 0) + 1;
    });
    budgetCounts[product.priceRange] = (budgetCounts[product.priceRange] || 0) + 1;
    product.feeling.forEach(feeling => {
      feelingCounts[feeling] = (feelingCounts[feeling] || 0) + 1;
    });
  });

  results.distribution = {
    age: ageCounts,
    budget: budgetCounts,
    feeling: feelingCounts,
  };

  res.status(200).json(results);
}

