/**
 * Comprobaciones de integridad del catálogo de productos.
 *
 * Existe porque una de estas invariantes se rompió sin que nadie se enterara: el
 * catálogo tiene el mismo ASIN en juegos distintos. No afecta a los enlaces -cada
 * juego tiene su propia amazonUrl acortada y las 80 son distintas-, pero sí a
 * todo el código que tomaba el ASIN por identificador único. Salían menos
 * productos de los que cumplían el filtro, y en el chat un juego podía colarse
 * aprobando filtros que no cumplía, o descartarse por repetido sin serlo.
 *
 * El código ya no depende de ello (la identidad va por gameName), pero un ASIN
 * que pertenece a otro producto sigue siendo un dato incorrecto, y volvería a
 * morder en cuanto se use para pedir precio o imagen a la PA-API de Amazon.
 *
 *   yarn check:catalog
 */

import { PRODUCTS_DATABASE } from '../lib/products-database';

type Fila = { indice: number; gameName?: string; title?: string; asin?: string };

const catalogo: Fila[] = (PRODUCTS_DATABASE as unknown as Fila[]).map(
  (p, indice) => ({ ...p, indice })
);

let fallos = 0;

function agrupar<T>(filas: T[], clave: (f: T) => string | undefined) {
  const mapa = new Map<string, T[]>();
  for (const fila of filas) {
    const k = clave(fila);
    if (!k) continue;
    const actual = mapa.get(k);
    if (actual) actual.push(fila);
    else mapa.set(k, [fila]);
  }
  return mapa;
}

// 1. Un ASIN identifica una ficha de Amazon. Dos juegos distintos no pueden
//    compartirlo: uno de los dos enlaza al producto equivocado.
const porAsin = agrupar(catalogo, (p) => p.asin);
for (const [asin, filas] of porAsin) {
  const juegos = [...new Set(filas.map((f) => f.gameName ?? f.title ?? '?'))];
  if (juegos.length > 1) {
    fallos++;
    console.error(
      `✗ ASIN ${asin} compartido por juegos distintos: ${juegos.join(' | ')}`
    );
  }
}

// 2. gameName es la clave de deduplicación (ver lib/utils/deduplicate-products).
//    Si se repite, se pierden productos en los listados.
const porJuego = agrupar(catalogo, (p) => p.gameName);
for (const [juego, filas] of porJuego) {
  if (filas.length > 1) {
    fallos++;
    console.error(
      `✗ gameName repetido: "${juego}" aparece ${filas.length} veces (índices ${filas
        .map((f) => f.indice)
        .join(', ')})`
    );
  }
}

// 3. Sin ASIN no hay enlace de afiliado, solo una búsqueda genérica.
const sinAsin = catalogo.filter((p) => !p.asin);
for (const fila of sinAsin) {
  fallos++;
  console.error(
    `✗ sin ASIN: "${fila.gameName ?? fila.title}" (índice ${fila.indice})`
  );
}

// 4. Un ASIN de Amazon son 10 caracteres alfanuméricos (o un ISBN-10). Lo que
//    no tiene esa forma es un código de editorial o un dato inventado.
const FORMATO_ASIN = /^[A-Z0-9]{10}$/;
for (const fila of catalogo) {
  if (fila.asin && !FORMATO_ASIN.test(fila.asin)) {
    fallos++;
    console.error(
      `✗ ASIN con formato inválido: "${fila.gameName ?? fila.title}" tiene "${fila.asin}"`
    );
  }
}

/**
 * 5. (--online) El ASIN tiene que ser el del producto al que lleva el enlace.
 *
 * En dic. 2026, 73 de 80 ASIN no coincidían con su propio enlace de afiliado:
 * los enlaces iban bien, pero el campo asin era de otro producto. Esta
 * comprobación sigue cada enlace acortado (amzn.to) y lee el ASIN de la URL
 * final de Amazon. Va aparte porque necesita red.
 */
async function comprobarEnlaces() {
  const filas = PRODUCTS_DATABASE as unknown as (Fila & { amazonUrl?: string })[];
  const asinDelEnlace = new Map<string, string[]>();

  for (const fila of filas) {
    if (!fila.amazonUrl) continue;
    const nombre = fila.gameName ?? fila.title ?? '?';
    let destino = '';
    try {
      const res = await fetch(fila.amazonUrl, { method: 'HEAD', redirect: 'manual' });
      destino = res.headers.get('location') ?? fila.amazonUrl;
    } catch {
      fallos++;
      console.error(`✗ enlace sin respuesta: "${nombre}" (${fila.amazonUrl})`);
      continue;
    }
    const real = destino.match(/\/(?:dp|gp\/product)\/([A-Z0-9]{10})/)?.[1];
    if (!real) {
      fallos++;
      console.error(`✗ el enlace de "${nombre}" no lleva a una ficha de producto`);
      continue;
    }
    asinDelEnlace.set(real, [...(asinDelEnlace.get(real) ?? []), nombre]);
    if (real !== fila.asin) {
      fallos++;
      console.error(
        `✗ "${nombre}": el ASIN es ${fila.asin} pero su enlace lleva a ${real}`
      );
    }
  }

  for (const [asin, juegos] of asinDelEnlace) {
    if (juegos.length > 1) {
      fallos++;
      console.error(
        `✗ el mismo producto de Amazon (${asin}) enlazado desde: ${juegos.join(' | ')}`
      );
    }
  }
}

async function main() {
  if (process.argv.includes('--online')) await comprobarEnlaces();

  console.log(
    `\n${catalogo.length} productos, ${porJuego.size} juegos, ${porAsin.size} ASIN distintos.`
  );

  if (fallos > 0) {
    console.error(`\n${fallos} problema(s) en el catálogo.`);
    process.exit(1);
  }

  console.log('Catálogo correcto.');
}

main();
