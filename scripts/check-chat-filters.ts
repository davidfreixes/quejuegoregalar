/**
 * Comprobaciones de convertChatPreferencesToFilters.
 *
 * Fija el comportamiento de los dos bugs corregidos en la fase 2:
 *  - el "sin techo" (max: null) no debe perderse según el orden de selección
 *  - "sin preferencia" (todas las opciones marcadas) no debe filtrar
 *
 * Ejecutar:  npx tsx scripts/check-chat-filters.ts
 */

import { convertChatPreferencesToFilters } from '../lib/utils/chat-preferences-to-filters';
import { applyProductFilters } from '../lib/utils/product-filters';
import { PRODUCTS_DATABASE } from '../lib/products-database';

let failures = 0;

function check(label: string, condition: boolean, detail?: string) {
  if (condition) {
    console.log(`  ✓ ${label}`);
  } else {
    failures++;
    console.log(`  ✗ ${label}${detail ? `\n      ${detail}` : ''}`);
  }
}

function section(name: string) {
  console.log(`\n${name}`);
}

// ---------------------------------------------------------------------------
section('Jugadores: "sin techo" independiente del orden');

const soloThenMany = convertChatPreferencesToFilters({
  players: ['Solo', '5 o más'],
});
const manyThenSolo = convertChatPreferencesToFilters({
  players: ['5 o más', 'Solo'],
});

check(
  '"Solo" + "5 o más" deja maxPlayers sin límite',
  soloThenMany.maxPlayers === null,
  `maxPlayers = ${JSON.stringify(soloThenMany.maxPlayers)}`
);
check(
  'el resultado no depende del orden',
  JSON.stringify(soloThenMany) === JSON.stringify(manyThenSolo),
  `${JSON.stringify(soloThenMany)} vs ${JSON.stringify(manyThenSolo)}`
);
check(
  'minPlayers baja a 1',
  soloThenMany.minPlayers === 1,
  `minPlayers = ${soloThenMany.minPlayers}`
);

// Con el bug, este filtro dejaba fuera todos los juegos de más de 1 jugador.
const groupGames = applyProductFilters(PRODUCTS_DATABASE, soloThenMany).filter(
  (p) => p.maxPlayers >= 5
);
check(
  'siguen apareciendo juegos de 5+ jugadores',
  groupGames.length > 0,
  `encontrados: ${groupGames.length}`
);

// ---------------------------------------------------------------------------
section('Duración: mismo patrón');

const shortAndLong = convertChatPreferencesToFilters({
  duration: ['15-30 minutos', 'Más de 2 horas'],
});
check(
  '"15-30 min" + "Más de 2 horas" deja maxDuration sin límite',
  shortAndLong.maxDuration === null,
  `maxDuration = ${JSON.stringify(shortAndLong.maxDuration)}`
);
check(
  'minDuration baja a 15',
  shortAndLong.minDuration === 15,
  `minDuration = ${shortAndLong.minDuration}`
);

// ---------------------------------------------------------------------------
section('Presupuesto: selección múltiple y "sin preferencia"');

const twoBudgets = convertChatPreferencesToFilters({
  budget: ['20–30 €', '30–45 €'],
});
check(
  'dos rangos marcados producen dos rangos de filtro',
  twoBudgets.priceRange?.length === 2 &&
    twoBudgets.priceRange.includes('20-30') &&
    twoBudgets.priceRange.includes('30-45'),
  `priceRange = ${JSON.stringify(twoBudgets.priceRange)}`
);

const allBudgets = convertChatPreferencesToFilters({
  budget: ['<20 €', '20–30 €', '30–45 €', '>45 €', 'Me da igual'],
});
check(
  'todas las opciones = sin filtro de precio',
  allBudgets.priceRange === undefined,
  `priceRange = ${JSON.stringify(allBudgets.priceRange)}`
);

const dontCare = convertChatPreferencesToFilters({ budget: ['Me da igual'] });
check(
  '"Me da igual" solo = sin filtro de precio',
  dontCare.priceRange === undefined,
  `priceRange = ${JSON.stringify(dontCare.priceRange)}`
);

// Guion corto en lugar de largo: debe interpretarse igual.
const shortDash = convertChatPreferencesToFilters({ budget: ['20-30 €'] });
check(
  'el guion corto se interpreta como el largo',
  shortDash.priceRange?.[0] === '20-30',
  `priceRange = ${JSON.stringify(shortDash.priceRange)}`
);

// ---------------------------------------------------------------------------
section('Experiencia: selección múltiple');

const allExperience = convertChatPreferencesToFilters({
  experience: ['No / casi nada', 'Un poco', 'Sí, pero no expertos', 'Expertos'],
});
check(
  'todas las opciones = sin filtro de experiencia',
  allExperience.experienceLevel === undefined,
  `experienceLevel = ${JSON.stringify(allExperience.experienceLevel)}`
);

const twoExperience = convertChatPreferencesToFilters({
  experience: ['No / casi nada', 'Expertos'],
});
check(
  'dos opciones acumulan sus niveles sin duplicar',
  twoExperience.experienceLevel?.length === 3 &&
    twoExperience.experienceLevel.includes('beginner') &&
    twoExperience.experienceLevel.includes('expert'),
  `experienceLevel = ${JSON.stringify(twoExperience.experienceLevel)}`
);

// ---------------------------------------------------------------------------
section('Jugadores: "No lo sé" y sin preferencia');

const dontKnow = convertChatPreferencesToFilters({ players: ['No lo sé'] });
check(
  '"No lo sé" solo = sin filtro de jugadores',
  dontKnow.minPlayers === undefined && dontKnow.maxPlayers === undefined,
  JSON.stringify(dontKnow)
);

const allPlayers = convertChatPreferencesToFilters({
  players: ['Solo', '2 personas', '3–4 personas', '5 o más', 'No lo sé'],
});
check(
  'todas las opciones = sin filtro de jugadores',
  allPlayers.minPlayers === undefined && allPlayers.maxPlayers === undefined,
  JSON.stringify(allPlayers)
);

// ---------------------------------------------------------------------------
section('Ninguna combinación razonable debe dejar 0 resultados');

const combos: Array<{ label: string; prefs: Record<string, string[]> }> = [
  { label: 'familia + 3-4 jugadores', prefs: { recipient: ['Para una familia'], players: ['3–4 personas'] } },
  { label: 'niño + corto', prefs: { recipient: ['Para un niño/a'], duration: ['15-30 minutos'] } },
  { label: 'adulto + expertos', prefs: { recipient: ['Para un adulto'], experience: ['Expertos'] } },
  { label: 'pareja (2 jugadores) + barato', prefs: { players: ['2 personas'], budget: ['<20 €'] } },
  { label: 'solo + 5 o más (el caso del bug)', prefs: { players: ['Solo', '5 o más'] } },
];

for (const { label, prefs } of combos) {
  const filters = convertChatPreferencesToFilters(prefs);
  const results = applyProductFilters(PRODUCTS_DATABASE, filters);
  check(`${label}: ${results.length} resultados`, results.length > 0);
}

// ---------------------------------------------------------------------------
console.log(
  failures === 0
    ? '\n✅ Todas las comprobaciones pasan\n'
    : `\n❌ ${failures} comprobación(es) fallidas\n`
);
process.exit(failures === 0 ? 0 : 1);
