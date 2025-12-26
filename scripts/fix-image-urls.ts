// Script para generar los nombres correctos de imágenes basados en gameName
// Este script solo muestra los reemplazos necesarios, no modifica el archivo

const gameNameToImageUrl = (gameName: string): string => {
  return `img/products/${gameName
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
    .replace(/:+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')}.jpg`;
};

// Ejemplos de conversión
const examples = [
  'Everdell',
  'The Crew',
  'Cascadia',
  'Quacks of Quedlinburg',
  'Viticulture',
  'Agricola',
  'Puerto Rico',
  'Power Grid',
  'Gloomhaven',
  'Forbidden Island',
  'Forbidden Desert',
  'Hanabi',
  'Sherlock Holmes',
  'Betrayal at House on the Hill',
  'Dead of Winter',
  'Scythe',
  'Spirit Island',
  'Gloomhaven Jaws of the Lion',
  'Terraforming Mars Ares Expedition',
  'The Mind',
  'Just One',
  'Wavelength',
  'Telestrations',
  'Skull',
  'Cockroach Poker',
  'No Thanks',
  '6 Nimmt',
  'Kingdomino',
  'Queendomino',
  'Sagrada',
  'Calico',
  'Parks',
  'Wingspan Oceania',
  'Race for the Galaxy',
  'San Juan',
  'Concordia',
  'Great Western Trail',
  'Brass Birmingham',
  'Twilight Imperium',
  'Root',
  'Vast: The Crystal Caverns',
  "Tzolk'in",
  'The Castles of Burgundy',
  'Orléans',
  'Alhambra',
  'Stone Age',
  'Lords of Waterdeep',
  'Five Tribes',
  'Isle of Skye',
  'Bärenpark',
  'My City',
  'Dorfromantik',
  'Camel Up',
  'Colt Express',
  'Takenoko',
  'Photosynthesis',
  'Planet',
  'Tokaido',
  'Jaipur',
  '7 Wonders Duel',
  'Onitama',
  'Hive',
  'Santorini',
  'Azul: Summer Pavilion',
  'Azul: Stained Glass of Sintra',
];

console.log('Conversiones de gameName a imageUrl:');
examples.forEach((name) => {
  console.log(`${name} -> ${gameNameToImageUrl(name)}`);
});
