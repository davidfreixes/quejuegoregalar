/**
 * API Route para el chat conversacional con la IA
 */

import type { NextApiRequest, NextApiResponse } from 'next';
import { getNvidiaAIService } from '@server/ai/nvidia-service';
import {
  filterProductsByPreferences,
  addAffiliateTag,
  findProductsByGameName,
  getRandomProducts,
  interpretBudgetRange,
  enrichProductsWithRankings,
  sortByPlayerFlexibility,
  shouldPrioritizeFlexiblePlayers,
  PRODUCTS_DATABASE,
  type ProductData,
} from '@lib/products-database';
import { ENV_CONFIG } from '@lib/env.config';
import { getSupabaseAdminClient } from '@server/_shared/infrastructure/supabase-client';
import { ChatDataService } from '@server/chat-data/application/chat-data-service';
import { waitUntil } from '@vercel/functions';

/**
 * Guarda en Supabase sin hacer esperar al usuario.
 *
 * Cada turno hacía hasta 7 escrituras seguidas (sesión, contador, mensajes,
 * preferencias, recomendaciones) ANTES de contestar, y ninguna cambia la
 * respuesta. En producción eso eran ~2 s por turno. waitUntil deja que la
 * función conteste ya y siga viva hasta que terminen. Pages Router no admite
 * after() de Next, por eso se usa la primitiva de Vercel directamente.
 */
function guardarEnSegundoPlano(
  descripcion: string,
  tarea: () => Promise<unknown>
): void {
  waitUntil(
    tarea().catch((error) => {
      console.error(`Error guardando ${descripcion}:`, error);
    })
  );
}
import { enforceRateLimit } from '@lib/rate-limit';

// El cuerpo de una conversación son unos pocos KB. Un tope explícito evita que
// se pueda enviar un payload grande para forzar trabajo en el servidor.
export const config = {
  api: {
    bodyParser: { sizeLimit: '64kb' },
  },
};

// Cada turno del chat puede acabar en varias llamadas al LLM, así que el límite
// es por conversación real, no por rendimiento del endpoint.
const MAX_MESSAGES = 30;
const MAX_MESSAGE_LENGTH = 500;

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
  questionType?:
  | 'recipient'
  | 'child-age'
  | 'players'
  | 'duration'
  | 'experience'
  | 'feeling'
  | 'theme'
  | 'budget'
  | 'additional'
  | 'additional-info'
  | null;
}

export interface ChatRequest {
  messages: ChatMessage[];
  lastQuestionType?: string | null;
  session_id?: string; // Optional session ID from frontend
  context?: string; // Optional context from landing page
}

export interface ChatResponse {
  success: boolean;
  message?: string;
  nextQuestionType?:
  | 'recipient'
  | 'child-age'
  | 'players'
  | 'duration'
  | 'experience'
  | 'feeling'
  | 'theme'
  | 'budget'
  | 'additional'
  | 'additional-info'
  | null;
  recommendationsReady?: boolean;
  games?: string[];
  products?: Array<{
    gameName: string;
    asin: string;
    title: string;
    price?: string;
    imageUrl?: string;
    amazonUrl: string;
    delivery?: string;
    rating?: number;
    reviewsCount?: number;
  }>;
  error?: string;
}

// Mapeo de respuestas a tipos de pregunta
const QUESTION_SEQUENCE: Array<
  | 'recipient'
  | 'players'
  | 'duration'
  | 'experience'
  | 'feeling'
  | 'theme'
  | 'budget'
  | 'additional'
> = [
    'recipient',
    'players',
    'duration',
    'experience',
    'feeling',
    'theme',
    'budget',
    // 'additional', // Comentado temporalmente - no se implementará por ahora
  ];


// Opciones predefinidas para cada tipo de pregunta
const QUESTION_OPTIONS = {
  recipient: [
    'Para un niño/a',
    'Para un adolescente',
    'Para un adulto',
    'Para una familia',
  ],
  'child-age': ['2-4 años', '5-7 años', '8-11 años'],
  players: ['Solo', '2 personas', '3–4 personas', '5 o más', 'No lo sé'],
  duration: ['15-30 minutos', '30-60 minutos', '1-2 horas', 'Más de 2 horas'],
  experience: ['No / casi nada', 'Un poco', 'Sí, pero no expertos', 'Expertos'],
  feeling: [
    'Pensar y planificar',
    'Resolver retos o acertijos',
    'Competir',
    'Jugar cooperando',
    'Reírse y sorprenderse',
    'No lo sé / algo sencillo',
  ],
  theme: [
    'Magia y fantasía',
    'Espacio y futuro',
    'Exploración y aventuras',
    'Detectives y misterios',
    'Animales y naturaleza',
    'Época histórica',
    'Deportes y competición',
    'No lo sé',
  ],
  budget: ['<20 €', '20–30 €', '30–45 €', '>45 €', 'Me da igual'],
  additional: ['Sí, quiero añadir algo', 'No, ya está todo'],
};

/**
 * Interpreta una respuesta de texto libre del usuario usando solo reglas (rápido, síncrono)
 * Esta función se usa como fallback o para casos simples
 */
function interpretUserResponse(
  response: string,
  questionType: string
): string | string[] {
  const normalized = response.toLowerCase().trim();
  const options =
    QUESTION_OPTIONS[questionType as keyof typeof QUESTION_OPTIONS];

  if (!options) {
    return response; // Si no hay opciones predefinidas, retornar la respuesta original
  }

  // 1. Buscar coincidencia exacta (case-insensitive)
  const exactMatch = options.find(
    (opt) => opt.toLowerCase().trim() === normalized
  );
  if (exactMatch) {
    return exactMatch;
  }

  // 2. Interpretar según el tipo de pregunta
  switch (questionType) {
    case 'recipient': {
      // Detectar destinatario por palabras clave
      if (
        normalized.includes('niño') ||
        normalized.includes('niña') ||
        normalized.includes('hijo') ||
        normalized.includes('hija') ||
        normalized.includes('pequeño') ||
        normalized.includes('pequeña') ||
        normalized.includes('infantil')
      ) {
        return 'Para un niño/a';
      }
      if (
        normalized.includes('adolescente') ||
        normalized.includes('joven') ||
        normalized.includes('teen')
      ) {
        return 'Para un adolescente';
      }
      if (
        normalized.includes('adulto') ||
        normalized.includes('mí') ||
        normalized.includes('mi') ||
        normalized.includes('yo') ||
        normalized.includes('para mi') ||
        normalized.includes('amigo') ||
        normalized.includes('amiga') ||
        normalized.includes('colega') ||
        normalized.includes('compañero') ||
        normalized.includes('pareja') ||
        normalized.includes('novio') ||
        normalized.includes('novia') ||
        normalized.includes('esposo') ||
        normalized.includes('esposa') ||
        normalized.includes('marido') ||
        normalized.includes('mujer') ||
        normalized === 'mí'
      ) {
        return 'Para un adulto';
      }
      if (
        normalized.includes('familia') ||
        normalized.includes('todos') ||
        normalized.includes('varios') ||
        normalized.includes('grupo')
      ) {
        return 'Para una familia';
      }
      // Fallback: más genérico
      return 'Para una familia';
    }

    case 'players': {
      // Detectar "No lo sé" primero
      if (
        normalized.includes('no lo sé') ||
        normalized.includes('no lo se') ||
        normalized.includes('no sé') ||
        normalized.includes('no se') ||
        normalized.includes('no tengo idea') ||
        normalized.includes('no sé') ||
        normalized.includes('depende')
      ) {
        return 'No lo sé';
      }
      // Extraer número de jugadores
      const numbers = response.match(/\d+/g)?.map(Number) || [];
      if (numbers.length > 0) {
        const numPlayers = numbers[0];
        if (numPlayers === 1) {
          return 'Solo';
        } else if (numPlayers === 2) {
          return '2 personas';
        } else if (numPlayers >= 3 && numPlayers <= 4) {
          return '3–4 personas';
        } else if (numPlayers >= 5) {
          return '5 o más';
        }
      }
      // Detectar palabras clave
      if (
        normalized.includes('uno') ||
        normalized.includes('solo') ||
        normalized.includes('individual') ||
        normalized === 'solo'
      ) {
        return 'Solo';
      }
      if (
        normalized.includes('dos') ||
        normalized.includes('2 personas') ||
        normalized.includes('pareja') ||
        normalized.includes('duo')
      ) {
        return '2 personas';
      }
      if (
        normalized.includes('tres') ||
        normalized.includes('cuatro') ||
        normalized.includes('3–4') ||
        normalized.includes('3-4') ||
        normalized.includes('pocos')
      ) {
        return '3–4 personas';
      }
      if (
        normalized.includes('muchos') ||
        normalized.includes('varios') ||
        normalized.includes('grupo') ||
        normalized.includes('fiesta') ||
        normalized.includes('5 o más') ||
        normalized.includes('5 o mas')
      ) {
        return '5 o más';
      }
      // Fallback
      return 'No lo sé';
    }

    case 'duration': {
      // Detectar duración por palabras clave y números
      const numbers = response.match(/\d+/g)?.map(Number) || [];

      // Detectar si menciona "horas" o "hora" para convertir a minutos
      const hasHours = normalized.includes('hora') || normalized.includes('hr');
      const hasMinutes =
        normalized.includes('minuto') || normalized.includes('min');

      // Si hay números, interpretar el rango
      if (numbers.length > 0) {
        let maxDuration = Math.max(...numbers);

        // Si menciona horas, convertir a minutos (1 hora = 60 minutos)
        if (hasHours && !hasMinutes) {
          maxDuration = maxDuration * 60;
        }
        // Si menciona minutos explícitamente, mantener como está
        // Si no menciona ni horas ni minutos, asumir minutos por defecto

        if (maxDuration <= 30) {
          return '15-30 minutos';
        } else if (maxDuration <= 60) {
          return '30-60 minutos';
        } else if (maxDuration <= 120) {
          return '1-2 horas';
        } else {
          return 'Más de 2 horas';
        }
      }

      // Detectar palabras clave
      if (
        normalized.includes('corto') ||
        normalized.includes('rápido') ||
        normalized.includes('poco tiempo') ||
        normalized.includes('media hora') ||
        normalized.includes('15 min') ||
        normalized.includes('30 min')
      ) {
        return '15-30 minutos';
      }
      if (
        normalized.includes('media hora') ||
        normalized.includes('una hora') ||
        normalized.includes('1 hora') ||
        normalized.includes('60 min')
      ) {
        return '30-60 minutos';
      }
      if (
        normalized.includes('2 horas') ||
        normalized.includes('dos horas') ||
        normalized.includes('varias horas') ||
        (normalized.includes('largo') && !normalized.includes('muy'))
      ) {
        return '1-2 horas';
      }
      if (
        normalized.includes('muy largo') ||
        normalized.includes('mucho tiempo') ||
        normalized.includes('larga') ||
        normalized.includes('extenso') ||
        normalized.includes('3 horas') ||
        normalized.includes('tres horas') ||
        normalized.includes('4 horas') ||
        normalized.includes('cuatro horas') ||
        normalized.includes('más de 2 horas')
      ) {
        return 'Más de 2 horas';
      }
      // Si menciona "hora" sin número específico, asumir 1 hora
      if (normalized.includes('hora') && !normalized.includes('horas')) {
        return '30-60 minutos';
      }
      // Fallback
      return '30-60 minutos';
    }

    case 'experience': {
      // Detectar nivel de experiencia
      // Usar regex para buscar "no" como palabra completa, no como parte de otra palabra
      const noPattern = /\bno\b/i;
      if (
        noPattern.test(normalized) ||
        normalized.includes('nunca') ||
        normalized.includes('casi nada') ||
        normalized.includes('principiante') ||
        normalized.includes('nuevo') ||
        normalized.includes('primera vez')
      ) {
        return 'No / casi nada';
      }
      if (
        normalized.includes('un poco') ||
        normalized.includes('algo') ||
        normalized.includes('poco') ||
        normalized.includes('básico') ||
        normalized.includes('iniciado')
      ) {
        return 'Un poco';
      }
      if (
        normalized.includes('sí') ||
        normalized.includes('si') ||
        normalized.includes('bastante') ||
        normalized.includes('regular') ||
        normalized.includes('intermedio') ||
        normalized.includes('normal') ||
        normalized.includes('algunos')
      ) {
        return 'Sí, pero no expertos';
      }
      if (
        normalized.includes('experto') ||
        normalized.includes('mucho') ||
        normalized.includes('avanzado') ||
        normalized.includes('pro') ||
        normalized.includes('cracks') ||
        normalized.includes('veterano')
      ) {
        return 'Expertos';
      }
      // Fallback
      return 'Un poco';
    }

    case 'feeling': {
      // Detectar tipo de juego preferido (puede retornar múltiples)
      const feelings: string[] = [];

      if (
        normalized.includes('pensar') ||
        normalized.includes('planificar') ||
        normalized.includes('estrategia') ||
        normalized.includes('lógica') ||
        normalized.includes('táctico') ||
        normalized.includes('plan')
      ) {
        feelings.push('Pensar y planificar');
      }
      if (
        normalized.includes('retos') ||
        normalized.includes('acertijos') ||
        normalized.includes('puzzle') ||
        normalized.includes('puzzles') ||
        normalized.includes('resolver') ||
        normalized.includes('desafío') ||
        normalized.includes('misterio') ||
        normalized.includes('deducción')
      ) {
        feelings.push('Resolver retos o acertijos');
      }
      if (
        normalized.includes('competir') ||
        normalized.includes('competitivo') ||
        normalized.includes('ganar') ||
        normalized.includes('perder') ||
        normalized.includes('rival') ||
        normalized.includes('vs')
      ) {
        feelings.push('Competir');
      }
      if (
        normalized.includes('cooperar') ||
        normalized.includes('cooperativo') ||
        normalized.includes('juntos') ||
        normalized.includes('equipo') ||
        normalized.includes('colaborar') ||
        normalized.includes('todos juntos contra el juego')
      ) {
        feelings.push('Jugar cooperando');
      }
      if (
        normalized.includes('reír') ||
        normalized.includes('risa') ||
        normalized.includes('divertido') ||
        normalized.includes('sorprender') ||
        normalized.includes('gracioso') ||
        normalized.includes('pasarlo bien') ||
        normalized.includes('pasar un buen rato') ||
        normalized.includes('para un buen rato') ||
        normalized.includes('buen rato') ||
        normalized.includes('pasar el rato') ||
        normalized.includes('pasar rato') ||
        normalized.includes('entretenido') ||
        normalized.includes('entretenimiento') ||
        normalized.includes('diversión') ||
        normalized.includes('divertirse') ||
        normalized.includes('party') ||
        normalized.includes('social')
      ) {
        feelings.push('Reírse y sorprenderse');
      }

      // Si no se detectó nada específico, usar el fallback
      if (feelings.length === 0) {
        return 'No lo sé / algo sencillo';
      }

      // Si solo hay una opción, retornar string; si hay múltiples, retornar array
      return feelings.length === 1 ? feelings[0] : feelings;
    }

    case 'theme': {
      // Detectar tipo de mundo/historia preferido (puede retornar múltiples)
      const themes: string[] = [];

      if (
        normalized.includes('magia') ||
        normalized.includes('fantasía') ||
        normalized.includes('fantasia') ||
        normalized.includes('fantástico') ||
        normalized.includes('fantastico') ||
        normalized.includes('dragones') ||
        normalized.includes('hechizos') ||
        normalized.includes('mago') ||
        normalized.includes('elfo') ||
        normalized.includes('medieval')
      ) {
        themes.push('Magia y fantasía');
      }
      if (
        normalized.includes('espacio') ||
        normalized.includes('futuro') ||
        normalized.includes('ciencia ficción') ||
        normalized.includes('ciencia ficcion') ||
        normalized.includes('sci-fi') ||
        normalized.includes('naves') ||
        normalized.includes('planetas') ||
        normalized.includes('galaxia') ||
        normalized.includes('futurista')
      ) {
        themes.push('Espacio y futuro');
      }
      if (
        normalized.includes('aventura') ||
        normalized.includes('aventuras') ||
        normalized.includes('exploración') ||
        normalized.includes('exploracion') ||
        normalized.includes('explorar') ||
        normalized.includes('viaje') ||
        normalized.includes('viajes') ||
        normalized.includes('expedición') ||
        normalized.includes('expedicion')
      ) {
        themes.push('Exploración y aventuras');
      }
      if (
        normalized.includes('detective') ||
        normalized.includes('detectives') ||
        normalized.includes('misterio') ||
        normalized.includes('misterios') ||
        normalized.includes('investigación') ||
        normalized.includes('investigacion') ||
        normalized.includes('caso') ||
        normalized.includes('casos') ||
        normalized.includes('crimen') ||
        normalized.includes('policía') ||
        normalized.includes('policia')
      ) {
        themes.push('Detectives y misterios');
      }
      if (
        normalized.includes('animal') ||
        normalized.includes('animales') ||
        normalized.includes('naturaleza') ||
        normalized.includes('naturale') ||
        normalized.includes('fauna') ||
        normalized.includes('flora') ||
        normalized.includes('medio ambiente') ||
        normalized.includes('medioambiente') ||
        normalized.includes('ecológico') ||
        normalized.includes('ecologico')
      ) {
        themes.push('Animales y naturaleza');
      }
      if (
        normalized.includes('histórica') ||
        normalized.includes('historica') ||
        normalized.includes('historia') ||
        normalized.includes('época') ||
        normalized.includes('epoca') ||
        normalized.includes('antigua') ||
        normalized.includes('antiguo') ||
        normalized.includes('guerra') ||
        normalized.includes('guerras') ||
        normalized.includes('civilización') ||
        normalized.includes('civilizacion')
      ) {
        themes.push('Época histórica');
      }
      if (
        normalized.includes('deporte') ||
        normalized.includes('deportes') ||
        normalized.includes('competición') ||
        normalized.includes('competicion') ||
        normalized.includes('competencia') ||
        normalized.includes('fútbol') ||
        normalized.includes('futbol') ||
        normalized.includes('baloncesto') ||
        normalized.includes('fórmula') ||
        normalized.includes('formula')
      ) {
        themes.push('Deportes y competición');
      }
      if (
        normalized.includes('no lo sé') ||
        normalized.includes('no lo se') ||
        normalized.includes('no sé') ||
        normalized.includes('no se') ||
        normalized.includes('no tengo idea') ||
        normalized.includes('depende') ||
        normalized.includes('cualquiera') ||
        normalized.includes('cualquier')
      ) {
        themes.push('No lo sé');
      }
      if (themes.length === 0) {
        return 'No lo sé';
      }
      return themes.length === 1 ? themes[0] : themes;
    }

    case 'budget': {
      // Usar la función interpretBudgetRange y convertir a formato de opción
      const ranges = interpretBudgetRange(response);

      // Si el rango interpretado coincide con una opción predefinida, retornarla
      if (ranges.length === 1) {
        if (ranges[0] === '<20') {
          return '<20 €';
        } else if (ranges[0] === '20-30') {
          return '20–30 €';
        } else if (ranges[0] === '30-45') {
          return '30–45 €';
        } else if (ranges[0] === '45+') {
          return '>45 €';
        }
      }

      // Si incluye todos los rangos, es "Me da igual"
      if (ranges.length === 4) {
        return 'Me da igual';
      }

      // Si no coincide exactamente, retornar el texto original
      // pero el sistema usará los rangos interpretados directamente
      return response;
    }

    default:
      // Para otros tipos o si no se puede interpretar, retornar la respuesta original
      return response;
  }
}

/**
 * Interpreta una respuesta usando enfoque híbrido: primero reglas, luego IA si es necesario
 * Esta función es asíncrona y puede usar el servicio de IA para interpretaciones más inteligentes
 */
async function interpretUserResponseWithAI(
  response: string,
  questionType: string,
  aiService: ReturnType<typeof getNvidiaAIService>
): Promise<string | string[]> {
  const normalized = response.toLowerCase().trim();
  const options =
    QUESTION_OPTIONS[questionType as keyof typeof QUESTION_OPTIONS];

  if (!options) {
    return response; // Si no hay opciones predefinidas, retornar la respuesta original
  }

  // 0. Primero verificar si hay múltiples opciones separadas por comas (para selecciones múltiples)
  // Solo para preguntas que permiten selección múltiple
  if (
    questionType === 'duration' ||
    questionType === 'feeling' ||
    questionType === 'players' ||
    questionType === 'theme'
  ) {
    const parts = response
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    if (parts.length > 1) {
      // Verificar si todas las partes son opciones válidas
      const validSelections: string[] = [];
      for (const part of parts) {
        const partNormalized = part.toLowerCase().trim();
        // Primero buscar coincidencia exacta (case-insensitive)
        const exactMatch = options.find(
          (opt) => opt.toLowerCase().trim() === partNormalized
        );
        if (exactMatch && !validSelections.includes(exactMatch)) {
          validSelections.push(exactMatch);
          continue; // Ya encontramos una coincidencia exacta, pasar a la siguiente parte
        }

        // Si no hay coincidencia exacta, buscar coincidencia parcial (por si el usuario escribió algo ligeramente diferente)
        const partialMatch = options.find(
          (opt) =>
            opt.toLowerCase().includes(partNormalized) ||
            partNormalized.includes(opt.toLowerCase())
        );
        if (partialMatch && !validSelections.includes(partialMatch)) {
          validSelections.push(partialMatch);
          continue;
        }

        // Si aún no encontramos nada, intentar interpretar esta parte individualmente
        const interpreted = interpretUserResponse(part, questionType);
        // Verificar si la interpretación es válida (no es fallback genérico)
        const isValidInterpretation =
          typeof interpreted === 'string' &&
          interpreted !== part &&
          interpreted !== 'Un poco' &&
          interpreted !== '30-60 minutos' &&
          interpreted !== 'No lo sé' &&
          interpreted !== 'Para una familia';

        if (isValidInterpretation) {
          const matchedOption = options.find(
            (opt) => opt.toLowerCase() === interpreted.toLowerCase()
          );
          if (matchedOption && !validSelections.includes(matchedOption)) {
            validSelections.push(matchedOption);
          }
        }
      }

      // Si encontramos múltiples selecciones válidas, devolverlas como array
      if (validSelections.length > 1) {
        console.log(
          `Multiple selections detected for ${questionType}:`,
          validSelections
        );
        return validSelections;
      } else if (validSelections.length === 1) {
        // Si solo hay una válida, devolverla como string
        return validSelections[0];
      }
      // Si no encontramos ninguna válida, continuar con el flujo normal
    }
  }

  // 1. Primero intentar coincidencia exacta (rápido, sin IA)
  const exactMatch = options.find(
    (opt) => opt.toLowerCase().trim() === normalized
  );
  if (exactMatch) {
    return exactMatch;
  }

  // 2. Intentar interpretación con reglas (rápido, sin IA)
  const ruleBasedResult = interpretUserResponse(response, questionType);

  // Verificar si las reglas encontraron algo específico (no es la respuesta original ni fallback genérico)
  const isRuleBasedMatch =
    ruleBasedResult !== response &&
    ruleBasedResult !== 'Un poco' && // Fallback genérico de experience
    ruleBasedResult !== '30-60 minutos' && // Fallback genérico de duration
    ruleBasedResult !== 'No lo sé' && // Fallback genérico de players
    ruleBasedResult !== 'Para una familia'; // Fallback genérico de recipient

  if (isRuleBasedMatch) {
    // Si las reglas encontraron algo específico, usarlo (rápido)
    console.log(`Rule-based interpretation for ${questionType}:`, {
      original: response,
      interpreted: ruleBasedResult,
    });
    return ruleBasedResult;
  }

  // 3. Si las reglas no funcionaron bien, usar IA (más lento pero más inteligente)
  try {
    const systemPrompt = `Eres un asistente experto que interpreta respuestas de usuarios sobre juegos de mesa.

Tu tarea es clasificar la respuesta del usuario en UNA de las opciones exactas proporcionadas.

IMPORTANTE:
- Responde SOLO con el texto exacto de una de las opciones, sin explicaciones adicionales
- Si la respuesta del usuario puede corresponder a múltiples opciones, elige la más apropiada
- Si no estás seguro, elige la opción más genérica o la que mejor se ajuste al contexto

Opciones disponibles:
${options.map((opt, i) => `${i + 1}. ${opt}`).join('\n')}`;

    const userPrompt = `Tipo de pregunta: ${questionType}
Respuesta del usuario: "${response}"

¿A cuál de las opciones corresponde esta respuesta? Responde SOLO con el texto exacto de la opción elegida, sin números ni explicaciones.`;

    const aiMessages = [
      { role: 'system' as const, content: systemPrompt },
      { role: 'user' as const, content: userPrompt },
    ];

    const aiResponse = await aiService.generate(aiMessages, {
      temperature: 0.3, // Baja temperatura para respuestas más deterministas
      maxTokens: 50,
    });

    const aiResult = aiResponse.content.trim();

    // Limpiar la respuesta de la IA (puede incluir números, puntos, etc.)
    const cleanedResult = aiResult
      .replace(/^\d+\.\s*/, '') // Quitar "1. " al inicio
      .replace(/^-\s*/, '') // Quitar "- " al inicio
      .trim();

    // Verificar que la respuesta de la IA coincide con una opción válida (case-insensitive)
    const matchedOption = options.find(
      (opt) => opt.toLowerCase() === cleanedResult.toLowerCase()
    );

    if (matchedOption) {
      console.log(
        `AI interpreted "${response}" as "${matchedOption}" for ${questionType}`
      );
      return matchedOption;
    } else {
      // Si la IA no devolvió una opción válida, intentar buscar coincidencias parciales
      const partialMatch = options.find(
        (opt) =>
          cleanedResult.toLowerCase().includes(opt.toLowerCase()) ||
          opt.toLowerCase().includes(cleanedResult.toLowerCase())
      );

      if (partialMatch) {
        console.log(
          `AI partial match: "${response}" -> "${partialMatch}" for ${questionType}`
        );
        return partialMatch;
      }

      console.warn(
        `AI interpretation failed for "${response}": got "${aiResult}", falling back to rules`
      );
    }
  } catch (error) {
    console.error('Error using AI interpretation:', error);
  }

  // 4. Fallback a reglas si la IA falla o no está disponible
  console.log(`Using rule-based fallback for "${response}" (${questionType})`);
  return ruleBasedResult;
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<ChatResponse>
) {
  if (req.method !== 'POST') {
    return res
      .status(405)
      .json({ success: false, error: 'Method not allowed' });
  }

  if (!enforceRateLimit(req, res, { name: 'chat', limit: 20, windowMs: 60_000 })) {
    return;
  }

  try {
    const { messages, lastQuestionType, session_id, context } = req.body as ChatRequest;

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Messages array is required',
      });
    }

    if (messages.length > MAX_MESSAGES) {
      return res.status(400).json({
        success: false,
        error: 'La conversación es demasiado larga. Empieza una nueva.',
      });
    }

    const hasInvalidMessage = messages.some(
      (m) =>
        typeof m?.content !== 'string' ||
        m.content.length > MAX_MESSAGE_LENGTH ||
        (m.role !== 'user' && m.role !== 'assistant' && m.role !== 'system')
    );

    if (hasInvalidMessage) {
      return res.status(400).json({
        success: false,
        error: `Cada mensaje debe ser texto de como máximo ${MAX_MESSAGE_LENGTH} caracteres.`,
      });
    }

    // Initialize chat data service if session_id is provided
    let chatDataService: ChatDataService | null = null;
    // Las escrituras del turno esperan a que exista la sesión, pero el usuario no.
    let sesionLista: Promise<unknown> = Promise.resolve();
    if (session_id) {
      try {
        const supabaseAdmin = getSupabaseAdminClient();
        const servicio = new ChatDataService(supabaseAdmin);
        chatDataService = servicio;

        sesionLista = servicio.sessions
          .createOrUpdateSession(session_id, context || null)
          .catch((error) => {
            console.error('Error creating/updating chat session:', error);
          });
        waitUntil(sesionLista);
      } catch (error) {
        console.error('Error initializing chat data service:', error);
        // Continue without saving data if there's an error
      }
    }

    const aiService = getNvidiaAIService();

    // Analizar qué información ya tenemos
    const userMessages = messages.filter((m) => m.role === 'user');
    const assistantMessages = messages.filter((m) => m.role === 'assistant');
    const collectedInfo: Record<string, boolean> = {
      recipient: false,
      'child-age': false, // Solo se usa cuando recipient es "Para un niño/a"
      players: false,
      duration: false,
      experience: false,
      feeling: false,
      theme: false,
      budget: false,
      additional: false,
      'additional-info': false,
    };

    // Extraer preferencias de los mensajes del usuario
    const preferences: {
      recipient?: string;
      childAge?: string; // Rango de edad específico para niños (2-4, 5-7, 8-11)
      age?: string; // Se asigna automáticamente según el destinatario o childAge
      players?: string | string[];
      duration?: string | string[];
      experience?: string | string[]; // Puede ser string o array cuando se pasan todas las opciones
      feeling?: string | string[];
      theme?: string | string[];
      budget?: string | ('<20' | '20-30' | '30-45' | '45+')[]; // Puede ser string o array de rangos interpretados
      additional?: string;
    } = {};

    // Rastrear qué preguntas se han respondido
    // Estrategia: usar lastQuestionType para el último mensaje (más confiable)
    // y para los anteriores, buscar el questionType del mensaje del asistente que precede inmediatamente

    const allMessages = messages.filter((m) => m.role !== 'system');

    // Primero, procesar el último mensaje del usuario con lastQuestionType (más confiable)
    if (userMessages.length > 0 && lastQuestionType) {
      const lastUserMessage = userMessages[userMessages.length - 1];
      if (
        lastQuestionType in collectedInfo ||
        lastQuestionType === 'additional-info'
      ) {
        // Para la pregunta adicional, verificar qué opción seleccionó
        if (lastQuestionType === 'additional') {
          const content = lastUserMessage.content.trim();
          if (content === 'Sí, quiero añadir algo') {
            // No marcar como completado, el sistema cambiará a 'additional-info'
            // No hacer nada aquí, se manejará en la lógica de nextQuestionType
          } else if (content === 'No, ya está todo') {
            // Si dijo "no", marcar como completado sin información adicional
            collectedInfo.additional = true;
            preferences.additional = '';
          }
        } else if (lastQuestionType === 'additional-info') {
          // Si está respondiendo a 'additional-info', guardar la información y marcar como completado
          collectedInfo['additional-info'] = true;
          collectedInfo.additional = true; // También marcar 'additional' como completado
          preferences.additional = lastUserMessage.content;
        } else {
          // Para otras preguntas, marcar como completado normalmente
          collectedInfo[lastQuestionType] = true;

          // Para preguntas de selección múltiple, verificar si son opciones predefinidas
          // También incluimos 'experience' para permitir pasar todas las opciones
          const isMultipleSelectionQuestion =
            lastQuestionType === 'duration' ||
            lastQuestionType === 'feeling' ||
            lastQuestionType === 'players' ||
            lastQuestionType === 'theme' ||
            lastQuestionType === 'budget' ||
            lastQuestionType === 'experience';

          let interpretedResponse: string | string[];

          // Si el mensaje contiene comas, son probablemente opciones predefinidas seleccionadas
          // Usar directamente sin pasar por el AI
          if (
            isMultipleSelectionQuestion &&
            lastUserMessage.content.includes(',')
          ) {
            // Verificar si se están enviando TODAS las opciones disponibles (sin preferencia)
            const options = QUESTION_OPTIONS[lastQuestionType as keyof typeof QUESTION_OPTIONS];
            const sentOptions = lastUserMessage.content
              .split(',')
              .map((s) => s.trim())
              .filter((s) => s.length > 0);

            // Si el número de opciones enviadas coincide con todas las opciones disponibles,
            // significa que el usuario no tiene preferencia (pasó la pregunta)
            if (options && sentOptions.length === options.length) {
              // Verificar que todas las opciones enviadas sean válidas (case-insensitive)
              const allValid = sentOptions.every(sentOpt =>
                options.some(opt => opt.toLowerCase().trim() === sentOpt.toLowerCase().trim())
              );

              if (allValid) {
                // Guardar todas las opciones como array (usar las opciones originales para mantener formato consistente)
                interpretedResponse = options;
                console.log(
                  `All options selected for ${lastQuestionType} (no preference):`,
                  {
                    original: lastUserMessage.content,
                    allOptions: interpretedResponse,
                  }
                );
              } else {
                // Si no todas son válidas, usar el contenido directo
                interpretedResponse = lastUserMessage.content;
                console.log(
                  `Using direct response for ${lastQuestionType} (multiple selection, some invalid):`,
                  {
                    original: lastUserMessage.content,
                  }
                );
              }
            } else {
              // No son todas las opciones, usar el contenido directo
              interpretedResponse = lastUserMessage.content;
              console.log(
                `Using direct response for ${lastQuestionType} (multiple selection):`,
                {
                  original: lastUserMessage.content,
                }
              );
            }
          } else {
            // ANTES de interpretar, detectar si es "No lo sé" o "Me da igual" (sin preferencia)
            const normalizedContent = lastUserMessage.content.toLowerCase().trim();
            const isNoPreference =
              normalizedContent.includes('no lo sé') ||
              normalizedContent.includes('no lo se') ||
              normalizedContent.includes('me da igual') ||
              normalizedContent === 'sin preferencia';

            if (isNoPreference && isMultipleSelectionQuestion) {
              // Si es "sin preferencia", usar todas las opciones disponibles
              const options = QUESTION_OPTIONS[lastQuestionType as keyof typeof QUESTION_OPTIONS];
              if (options && options.length > 0) {
                // Excepción: para 'players', "No lo sé" tiene significado especial (priorizar flexibles)
                // No convertir a todas las opciones, mantener como está
                if (lastQuestionType === 'players' && normalizedContent.includes('no lo sé')) {
                  interpretedResponse = await interpretUserResponseWithAI(
                    lastUserMessage.content,
                    lastQuestionType,
                    aiService
                  );
                } else {
                  interpretedResponse = options;
                  console.log(
                    `No preference detected for ${lastQuestionType}, using all options:`,
                    {
                      original: lastUserMessage.content,
                      allOptions: interpretedResponse,
                    }
                  );
                }
              } else {
                interpretedResponse = await interpretUserResponseWithAI(
                  lastUserMessage.content,
                  lastQuestionType,
                  aiService
                );
              }
            } else {
              // Interpretar normalmente
              interpretedResponse = await interpretUserResponseWithAI(
                lastUserMessage.content,
                lastQuestionType,
                aiService
              );
            }

            console.log(`Interpreted response for ${lastQuestionType}:`, {
              original: lastUserMessage.content,
              interpreted: interpretedResponse,
            });
          }

          // Para preguntas de selección múltiple, procesar las opciones separadas por comas
          if (isMultipleSelectionQuestion) {
            let selections: string[];

            // Si la respuesta interpretada es un array, usarlo directamente
            if (Array.isArray(interpretedResponse)) {
              selections = interpretedResponse;
            } else {
              // Si es string, dividir por comas o usar como única selección
              selections = interpretedResponse
                .split(',')
                .map((s) => s.trim())
                .filter((s) => s.length > 0);
            }

            if (lastQuestionType === 'duration') {
              preferences.duration =
                selections.length > 1 ? selections : selections[0] || '';
            } else if (lastQuestionType === 'feeling') {
              preferences.feeling =
                selections.length > 1 ? selections : selections[0] || '';
            } else if (lastQuestionType === 'players') {
              preferences.players =
                selections.length > 1 ? selections : selections[0] || '';
            } else if (lastQuestionType === 'theme') {
              preferences.theme =
                selections.length > 1 ? selections : selections[0] || '';
            } else if (lastQuestionType === 'experience') {
              // Si hay múltiples selecciones (todas las opciones), guardar como array
              preferences.experience =
                selections.length > 1 ? selections : selections[0] || '';
            } else if (lastQuestionType === 'budget') {
              // Para budget, convertir las opciones a rangos
              const budgetSelections = selections.map(
                (s): '<20' | '20-30' | '30-45' | '45+' | string => {
                  // Mapear opciones de texto a rangos internos
                  if (s.includes('<20') || s.includes('menos de 20'))
                    return '<20';
                  if (s.includes('20') && s.includes('30')) return '20-30';
                  if (s.includes('30') && s.includes('45')) return '30-45';
                  if (s.includes('>45') || s.includes('más de 45'))
                    return '45+';
                  if (s.toLowerCase().includes('me da igual')) return s; // Mantener como string
                  return s;
                }
              );
              preferences.budget =
                budgetSelections.length > 1
                  ? (budgetSelections as ('<20' | '20-30' | '30-45' | '45+')[])
                  : budgetSelections[0] || '';
            }
          } else if (lastQuestionType === 'recipient') {
            // Cuando se selecciona el destinatario
            collectedInfo.recipient = true; // Marcar como completado
            const recipient = Array.isArray(interpretedResponse)
              ? interpretedResponse[0]
              : interpretedResponse;
            preferences.recipient = recipient; // Almacenar la respuesta interpretada

            // Asignar edad automáticamente según el destinatario
            // EXCEPTO para niños, que preguntaremos el rango de edad específico
            if (recipient === 'Para una familia') {
              // Para familia, usar 'Familia' que incluye todas las edades
              preferences.age = 'Familia';
              collectedInfo.age = true;
              console.log(
                'Age automatically assigned for family:',
                preferences.age
              );
            } else if (recipient === 'Para un niño/a') {
              // Para niños, NO asignar edad automáticamente
              // Se preguntará el rango de edad específico con la pregunta 'child-age'
              console.log('Child selected - will ask for specific age range');
              // No asignamos edad ni marcamos collectedInfo.age = true
            } else if (
              recipient === 'Para un adolescente' ||
              recipient === 'Para un adulto'
            ) {
              // Para adolescente y adulto → 12+ años
              preferences.age = '12+ años';
              collectedInfo.age = true;
              console.log(
                'Age automatically assigned for adolescent/adult:',
                preferences.age
              );
            } else {
              // Fallback: 12+ años
              preferences.age = '12+ años';
              collectedInfo.age = true;
              console.log(
                'Age automatically assigned (fallback):',
                preferences.age
              );
            }
          } else if (lastQuestionType === 'child-age') {
            // Cuando se responde la edad del niño
            collectedInfo['child-age'] = true;
            const childAgeResponse = Array.isArray(interpretedResponse)
              ? interpretedResponse[0]
              : interpretedResponse;
            preferences.childAge = childAgeResponse;

            // Mapear la respuesta a un formato de edad compatible con el filtro
            // Usar guiones cortos (-) que es el estándar
            const childAgeMapping: Record<string, string> = {
              '2-4 años': '2-4 años',
              '5-7 años': '5-7 años',
              '8-11 años': '8-11 años',
            };
            preferences.age = childAgeMapping[childAgeResponse] || '8-11 años';
            collectedInfo.age = true;
            console.log(
              'Child age set:',
              childAgeResponse,
              '-> filter age:',
              preferences.age
            );
          } else if (lastQuestionType === 'experience') {
            // Si es un array (todas las opciones seleccionadas), guardar como array
            // Si es string (una sola opción), guardar como string
            if (Array.isArray(interpretedResponse)) {
              preferences.experience = interpretedResponse.length > 1
                ? interpretedResponse
                : interpretedResponse[0];
            } else {
              // Si es string, verificar si contiene comas (múltiples opciones)
              const selections = interpretedResponse
                .split(',')
                .map((s) => s.trim())
                .filter((s) => s.length > 0);
              preferences.experience = selections.length > 1
                ? selections
                : interpretedResponse;
            }
          } else if (lastQuestionType === 'theme') {
            // Para theme, procesar como selección múltiple
            let selections: string[];
            if (Array.isArray(interpretedResponse)) {
              selections = interpretedResponse;
            } else {
              selections = interpretedResponse
                .split(',')
                .map((s) => s.trim())
                .filter((s) => s.length > 0);
            }
            preferences.theme =
              selections.length > 1 ? selections : selections[0] || '';
          }
        }
      }
    }

    // Luego, procesar los mensajes anteriores emparejándolos con los questionType de los mensajes del asistente
    for (let i = 0; i < allMessages.length - 1; i++) {
      // -1 porque el último ya lo procesamos
      const msg = allMessages[i];

      if (msg.role === 'user') {
        let questionType: string | null = null;

        // Buscar el mensaje del asistente que precede inmediatamente a este mensaje del usuario
        for (let j = i - 1; j >= 0; j--) {
          if (
            allMessages[j].role === 'assistant' &&
            allMessages[j].questionType
          ) {
            questionType = allMessages[j].questionType || null;
            break;
          }
        }

        // Si no encontramos questionType, usar el orden secuencial como respaldo
        if (!questionType) {
          const userIndex = userMessages.indexOf(msg);
          if (userIndex >= 0 && userIndex < QUESTION_SEQUENCE.length) {
            questionType = QUESTION_SEQUENCE[userIndex];
          }
        }

        // Si encontramos un questionType válido y no está ya marcado, marcar como recopilado
        if (
          questionType &&
          (questionType in collectedInfo ||
            questionType === 'additional-info') &&
          !collectedInfo[questionType as keyof typeof collectedInfo]
        ) {
          // Para la pregunta adicional, verificar qué opción seleccionó
          if (questionType === 'additional') {
            const content = msg.content.trim();
            if (content === 'Sí, quiero añadir algo') {
              // No marcar como completado, el sistema cambiará a 'additional-info'
            } else if (content === 'No, ya está todo') {
              // Si dijo "no", marcar como completado sin información adicional
              collectedInfo.additional = true;
              preferences.additional = '';
            }
          } else if (questionType === 'additional-info') {
            // Si está respondiendo a 'additional-info', guardar la información y marcar como completado
            collectedInfo['additional-info'] = true;
            collectedInfo.additional = true; // También marcar 'additional' como completado
            preferences.additional = msg.content;
          } else {
            // Para otras preguntas, marcar como completado normalmente
            collectedInfo[questionType] = true;

            // Para preguntas de selección múltiple, verificar si se están enviando todas las opciones
            // También incluimos 'experience' para permitir pasar todas las opciones
            const isMultipleSelectionQuestion =
              questionType === 'duration' ||
              questionType === 'feeling' ||
              questionType === 'players' ||
              questionType === 'theme' ||
              questionType === 'budget' ||
              questionType === 'experience';

            let interpretedResponse: string | string[];

            // Si el mensaje contiene comas y es una pregunta de selección múltiple,
            // verificar si se están enviando TODAS las opciones disponibles (sin preferencia)
            if (
              isMultipleSelectionQuestion &&
              msg.content.includes(',')
            ) {
              const options = QUESTION_OPTIONS[questionType as keyof typeof QUESTION_OPTIONS];
              const sentOptions = msg.content
                .split(',')
                .map((s) => s.trim())
                .filter((s) => s.length > 0);

              // Si el número de opciones enviadas coincide con todas las opciones disponibles,
              // significa que el usuario no tiene preferencia (pasó la pregunta)
              if (options && sentOptions.length === options.length) {
                // Verificar que todas las opciones enviadas sean válidas (case-insensitive)
                const allValid = sentOptions.every(sentOpt =>
                  options.some(opt => opt.toLowerCase().trim() === sentOpt.toLowerCase().trim())
                );

                if (allValid) {
                  // Guardar todas las opciones como array (usar las opciones originales para mantener formato consistente)
                  interpretedResponse = options;
                  console.log(
                    `All options selected for ${questionType} (no preference, from previous message):`,
                    {
                      original: msg.content,
                      allOptions: interpretedResponse,
                    }
                  );
                } else {
                  // Si no todas son válidas, interpretar normalmente
                  interpretedResponse = await interpretUserResponseWithAI(
                    msg.content,
                    questionType,
                    aiService
                  );
                }
              } else {
                // No son todas las opciones, verificar si es "No lo sé" o "Me da igual"
                const normalizedContent = msg.content.toLowerCase().trim();
                const isNoPreference =
                  normalizedContent.includes('no lo sé') ||
                  normalizedContent.includes('no lo se') ||
                  normalizedContent.includes('me da igual') ||
                  normalizedContent === 'sin preferencia';

                if (isNoPreference && isMultipleSelectionQuestion) {
                  // Si es "sin preferencia", usar todas las opciones disponibles
                  const options = QUESTION_OPTIONS[questionType as keyof typeof QUESTION_OPTIONS];
                  if (options && options.length > 0) {
                    // Excepción: para 'players', "No lo sé" tiene significado especial (priorizar flexibles)
                    // No convertir a todas las opciones, mantener como está
                    if (questionType === 'players' && normalizedContent.includes('no lo sé')) {
                      interpretedResponse = await interpretUserResponseWithAI(
                        msg.content,
                        questionType,
                        aiService
                      );
                    } else {
                      interpretedResponse = options;
                      console.log(
                        `No preference detected for ${questionType} (from previous message), using all options:`,
                        {
                          original: msg.content,
                          allOptions: interpretedResponse,
                        }
                      );
                    }
                  } else {
                    interpretedResponse = await interpretUserResponseWithAI(
                      msg.content,
                      questionType,
                      aiService
                    );
                  }
                } else {
                  // Interpretar normalmente
                  interpretedResponse = await interpretUserResponseWithAI(
                    msg.content,
                    questionType,
                    aiService
                  );
                }
              }
            } else {
              // Interpretar la respuesta del usuario usando enfoque híbrido (reglas + IA)
              // Pero primero verificar si es "No lo sé" o "Me da igual"
              const normalizedContent = msg.content.toLowerCase().trim();
              const isNoPreference =
                normalizedContent.includes('no lo sé') ||
                normalizedContent.includes('no lo se') ||
                normalizedContent.includes('me da igual') ||
                normalizedContent === 'sin preferencia';

              if (isNoPreference && isMultipleSelectionQuestion) {
                // Si es "sin preferencia", usar todas las opciones disponibles
                const options = QUESTION_OPTIONS[questionType as keyof typeof QUESTION_OPTIONS];
                if (options && options.length > 0) {
                  // Excepción: para 'players', "No lo sé" tiene significado especial (priorizar flexibles)
                  // No convertir a todas las opciones, mantener como está
                  if (questionType === 'players' && normalizedContent.includes('no lo sé')) {
                    interpretedResponse = await interpretUserResponseWithAI(
                      msg.content,
                      questionType,
                      aiService
                    );
                  } else {
                    interpretedResponse = options;
                    console.log(
                      `No preference detected for ${questionType} (from previous message), using all options:`,
                      {
                        original: msg.content,
                        allOptions: interpretedResponse,
                      }
                    );
                  }
                } else {
                  interpretedResponse = await interpretUserResponseWithAI(
                    msg.content,
                    questionType,
                    aiService
                  );
                }
              } else {
                interpretedResponse = await interpretUserResponseWithAI(
                  msg.content,
                  questionType,
                  aiService
                );
              }
            }

            console.log(
              `Interpreted response for ${questionType} (from previous message):`,
              {
                original: msg.content,
                interpreted: interpretedResponse,
              }
            );

            // Para preguntas de selección múltiple, procesar las opciones separadas por comas
            if (isMultipleSelectionQuestion) {
              let selections: string[];

              // Si la respuesta interpretada es un array, usarlo directamente
              if (Array.isArray(interpretedResponse)) {
                selections = interpretedResponse;
              } else {
                // Si es string, dividir por comas o usar como única selección
                selections = interpretedResponse
                  .split(',')
                  .map((s) => s.trim())
                  .filter((s) => s.length > 0);
              }

              if (questionType === 'duration') {
                preferences.duration =
                  selections.length > 1 ? selections : selections[0] || '';
              } else if (questionType === 'feeling') {
                preferences.feeling =
                  selections.length > 1 ? selections : selections[0] || '';
              } else if (questionType === 'players') {
                preferences.players =
                  selections.length > 1 ? selections : selections[0] || '';
              } else if (questionType === 'theme') {
                preferences.theme =
                  selections.length > 1 ? selections : selections[0] || '';
              } else if (questionType === 'budget') {
                // Para budget, convertir las opciones a rangos
                const budgetSelections = selections.map(
                  (s): '<20' | '20-30' | '30-45' | '45+' | string => {
                    if (s.includes('<20') || s.includes('menos de 20'))
                      return '<20';
                    if (s.includes('20') && s.includes('30')) return '20-30';
                    if (s.includes('30') && s.includes('45')) return '30-45';
                    if (s.includes('>45') || s.includes('más de 45'))
                      return '45+';
                    if (s.toLowerCase().includes('me da igual')) return s; // Mantener como string
                    return s;
                  }
                );
                preferences.budget =
                  budgetSelections.length > 1
                    ? (budgetSelections as (
                      | '<20'
                      | '20-30'
                      | '30-45'
                      | '45+'
                    )[])
                    : budgetSelections[0] || '';
              }
            } else if (questionType === 'recipient') {
              // Cuando se selecciona el destinatario
              collectedInfo.recipient = true; // Marcar como completado
              const recipient = Array.isArray(interpretedResponse)
                ? interpretedResponse[0]
                : interpretedResponse;
              preferences.recipient = recipient; // Almacenar la respuesta interpretada

              // Asignar edad automáticamente según el destinatario
              // EXCEPTO para niños, que preguntaremos el rango de edad específico
              if (recipient === 'Para una familia') {
                // Para familia, usar 'Familia' que incluye todas las edades
                preferences.age = 'Familia';
                collectedInfo.age = true;
                console.log(
                  'Age automatically assigned for family (from previous message):',
                  preferences.age
                );
              } else if (recipient === 'Para un niño/a') {
                // Para niños, NO asignar edad automáticamente
                // Se preguntará el rango de edad específico con la pregunta 'child-age'
                console.log(
                  'Child selected (from previous message) - will ask for specific age range'
                );
                // No asignamos edad ni marcamos collectedInfo.age = true
              } else if (
                recipient === 'Para un adolescente' ||
                recipient === 'Para un adulto'
              ) {
                // Para adolescente y adulto → 12+ años
                preferences.age = '12+ años';
                collectedInfo.age = true;
                console.log(
                  'Age automatically assigned for adolescent/adult (from previous message):',
                  preferences.age
                );
              } else {
                // Fallback: 12+ años
                preferences.age = '12+ años';
                collectedInfo.age = true;
                console.log(
                  'Age automatically assigned (fallback from previous message):',
                  preferences.age
                );
              }
            } else if (questionType === 'child-age') {
              // Cuando se responde la edad del niño
              collectedInfo['child-age'] = true;
              const childAgeResponse = Array.isArray(interpretedResponse)
                ? interpretedResponse[0]
                : interpretedResponse;
              preferences.childAge = childAgeResponse;

              // Mapear la respuesta a un formato de edad compatible con el filtro
              // Usar guiones cortos (-) que es el estándar
              const childAgeMapping: Record<string, string> = {
                '2-4 años': '2-4 años',
                '5-7 años': '5-7 años',
                '8-11 años': '8-11 años',
              };
              preferences.age =
                childAgeMapping[childAgeResponse] || '8-11 años';
              collectedInfo.age = true;
              console.log(
                'Child age set (from previous message):',
                childAgeResponse,
                '-> filter age:',
                preferences.age
              );
            } else if (questionType === 'players') {
              // Para players, manejar múltiples selecciones igual que duration y feeling
              let selections: string[];
              if (Array.isArray(interpretedResponse)) {
                selections = interpretedResponse;
              } else {
                selections = interpretedResponse
                  .split(',')
                  .map((s) => s.trim())
                  .filter((s) => s.length > 0);
              }
              preferences.players =
                selections.length > 1 ? selections : selections[0] || '';
            } else if (questionType === 'experience') {
              // Si es un array (todas las opciones seleccionadas), guardar como array
              // Si es string (una sola opción), guardar como string
              if (Array.isArray(interpretedResponse)) {
                preferences.experience = interpretedResponse.length > 1
                  ? interpretedResponse
                  : interpretedResponse[0];
              } else {
                // Si es string, verificar si contiene comas (múltiples opciones)
                const selections = interpretedResponse
                  .split(',')
                  .map((s) => s.trim())
                  .filter((s) => s.length > 0);
                preferences.experience = selections.length > 1
                  ? selections
                  : interpretedResponse;
              }
            } else if (questionType === 'theme') {
              // Para theme, procesar como selección múltiple
              let selections: string[];
              if (Array.isArray(interpretedResponse)) {
                selections = interpretedResponse;
              } else {
                selections = interpretedResponse
                  .split(',')
                  .map((s) => s.trim())
                  .filter((s) => s.length > 0);
              }
              preferences.theme =
                selections.length > 1 ? selections : selections[0] || '';
            }
          }
        }
      }
    }

    // Log para debugging
    console.log('Collected info:', collectedInfo);
    console.log('Preferences:', preferences);
    console.log('Last question type from request:', lastQuestionType);
    console.log('User messages count:', userMessages.length);
    console.log('Assistant messages count:', assistantMessages.length);

    // Determinar la siguiente pregunta
    let nextQuestionType:
      | 'recipient'
      | 'child-age'
      | 'age'
      | 'players'
      | 'duration'
      | 'experience'
      | 'feeling'
      | 'theme'
      | 'budget'
      | 'additional'
      | 'additional-info'
      | null = null;

    // Verificar si el usuario seleccionó "Sí, quiero añadir algo" en la pregunta additional
    if (lastQuestionType === 'additional' && userMessages.length > 0) {
      const lastUserMessage = userMessages[userMessages.length - 1];
      if (lastUserMessage.content.trim() === 'Sí, quiero añadir algo') {
        // Cambiar a 'additional-info' para que el usuario proporcione la información
        nextQuestionType = 'additional-info';
      } else if (lastUserMessage.content.trim() === 'No, ya está todo') {
        // Ya está marcado como completado arriba, no hay siguiente pregunta
        nextQuestionType = null;
      }
    } else {
      // Lógica especial: si se seleccionó "Para un niño/a" y aún no se ha preguntado la edad del niño
      if (
        preferences.recipient === 'Para un niño/a' &&
        !collectedInfo['child-age'] &&
        collectedInfo.recipient
      ) {
        // Preguntar el rango de edad del niño
        nextQuestionType = 'child-age';
      } else {
        // Lógica normal: seguir la secuencia de preguntas
        // La edad se asigna automáticamente según el destinatario (excepto para niños), no se pregunta
        for (const questionType of QUESTION_SEQUENCE) {
          if (!collectedInfo[questionType]) {
            nextQuestionType = questionType;
            break;
          }
        }
      }
    }

    console.log('Next question type determined:', nextQuestionType);

    // Si tenemos toda la información (excepto la pregunta adicional que es opcional), generar recomendaciones
    // La edad se asigna automáticamente según el destinatario
    const requiredQuestions = [
      'players',
      'duration',
      'experience',
      'feeling',
      'theme',
      'budget',
    ];
    const allRequiredCollected =
      requiredQuestions.every((q) => collectedInfo[q] === true) &&
      (collectedInfo.age || preferences.age); // La edad se asigna automáticamente

    // Detectar si ya se generaron recomendaciones previas (si hay un mensaje del asistente con recommendationsReady)
    const hasRecommendationsAlready = assistantMessages.some(
      (msg) =>
        msg.content.includes('Buscando los productos recomendados') ||
        msg.content.includes('Preparando tus recomendaciones')
    );

    // Si ya se generaron recomendaciones y el usuario está enviando un nuevo mensaje,
    // manejar la conversación post-recomendaciones
    if (hasRecommendationsAlready && userMessages.length > 0) {
      const lastUserMessage = userMessages[userMessages.length - 1];
      const userQuery = lastUserMessage.content.toLowerCase().trim();

      console.log('Post-recommendations conversation detected:', userQuery);

      // Detectar si el usuario quiere cambiar preferencias o hacer una pregunta general
      const wantsToChangePreferences =
        userQuery.includes('cambiar') ||
        userQuery.includes('modificar') ||
        userQuery.includes('otras opciones') ||
        userQuery.includes('otros juegos') ||
        userQuery.includes('diferentes') ||
        userQuery.includes('nuevas recomendaciones') ||
        userQuery.includes('nueva búsqueda') ||
        userQuery.includes('otro presupuesto') ||
        userQuery.includes('más jugadores') ||
        userQuery.includes('menos jugadores') ||
        userQuery.includes('más tiempo') ||
        userQuery.includes('menos tiempo') ||
        userQuery.includes('más corto') ||
        userQuery.includes('más largo') ||
        userQuery.includes('otro tema') ||
        userQuery.includes('otra temática');

      // Si quiere cambiar preferencias, generar nuevas recomendaciones
      if (wantsToChangePreferences) {
        console.log(
          'User wants to modify preferences, generating new recommendations...'
        );

        // Detectar cambios específicos en las preferencias del usuario
        const updatedPreferences = { ...preferences };
        const specificChanges: string[] = [];

        // Detectar cambios en presupuesto
        if (
          userQuery.includes('más barato') ||
          userQuery.includes('mas barato') ||
          userQuery.includes('más económico') ||
          userQuery.includes('más asequible') ||
          userQuery.includes('menos de')
        ) {
          // Ajustar a presupuesto más bajo
          updatedPreferences.budget = '<20';
          specificChanges.push('presupuesto más económico');
        } else if (
          userQuery.includes('más caro') ||
          userQuery.includes('mas caro') ||
          userQuery.includes('mayor presupuesto') ||
          userQuery.includes('más dinero') ||
          userQuery.includes('sin límite')
        ) {
          // Ajustar a presupuesto más alto
          updatedPreferences.budget = '45+';
          specificChanges.push('presupuesto mayor');
        } else if (
          userQuery.match(/(\d+)\s*€/) ||
          userQuery.match(/(\d+)\s*euros/)
        ) {
          // Si menciona un precio específico, interpretar el rango
          const priceMatch = userQuery.match(/(\d+)/);
          if (priceMatch) {
            const price = parseInt(priceMatch[1]);
            if (price < 20) {
              updatedPreferences.budget = '<20';
            } else if (price < 30) {
              updatedPreferences.budget = '20-30';
            } else if (price < 45) {
              updatedPreferences.budget = '30-45';
            } else {
              updatedPreferences.budget = '45+';
            }
            specificChanges.push(`presupuesto alrededor de ${price}€`);
          }
        }

        // Detectar cambios en número de jugadores
        if (
          userQuery.includes('más jugadores') ||
          userQuery.includes('mas jugadores') ||
          userQuery.includes('grupo grande') ||
          userQuery.includes('muchas personas')
        ) {
          updatedPreferences.players = '5 o más';
          specificChanges.push('más jugadores');
        } else if (
          userQuery.includes('menos jugadores') ||
          userQuery.includes('pocos jugadores') ||
          userQuery.includes('dos personas') ||
          userQuery.includes('2 personas') ||
          userQuery.includes('solo dos')
        ) {
          updatedPreferences.players = '2 personas';
          specificChanges.push('menos jugadores');
        } else if (
          userQuery.includes('solo') ||
          userQuery.includes('solitario')
        ) {
          updatedPreferences.players = 'Solo';
          specificChanges.push('modo solitario');
        }

        // Detectar cambios en duración
        if (
          userQuery.includes('más corto') ||
          userQuery.includes('mas corto') ||
          userQuery.includes('menos tiempo') ||
          userQuery.includes('rápido') ||
          userQuery.includes('partida corta')
        ) {
          updatedPreferences.duration = '15-30 minutos';
          specificChanges.push('partidas más cortas');
        } else if (
          userQuery.includes('más largo') ||
          userQuery.includes('mas largo') ||
          userQuery.includes('más tiempo') ||
          userQuery.includes('mas tiempo') ||
          userQuery.includes('partida larga')
        ) {
          updatedPreferences.duration = 'Más de 2 horas';
          specificChanges.push('partidas más largas');
        }

        // Detectar cambios en dificultad/experiencia
        if (
          userQuery.includes('más fácil') ||
          userQuery.includes('mas facil') ||
          userQuery.includes('más simple') ||
          userQuery.includes('principiante')
        ) {
          updatedPreferences.experience = 'No / casi nada';
          specificChanges.push('juegos más sencillos');
        } else if (
          userQuery.includes('más complejo') ||
          userQuery.includes('mas complejo') ||
          userQuery.includes('más difícil') ||
          userQuery.includes('experto') ||
          userQuery.includes('avanzado')
        ) {
          updatedPreferences.experience = 'Expertos';
          specificChanges.push('juegos más complejos');
        }

        // Detectar cambios en temática
        if (
          userQuery.includes('fantasía') ||
          userQuery.includes('fantasia') ||
          userQuery.includes('magia')
        ) {
          updatedPreferences.theme = 'Magia y fantasía';
          specificChanges.push('temática de fantasía');
        } else if (
          userQuery.includes('espacio') ||
          userQuery.includes('ciencia ficción')
        ) {
          updatedPreferences.theme = 'Espacio y futuro';
          specificChanges.push('temática espacial');
        } else if (userQuery.includes('aventura')) {
          updatedPreferences.theme = 'Exploración y aventuras';
          specificChanges.push('temática de aventuras');
        } else if (
          userQuery.includes('detective') ||
          userQuery.includes('misterio')
        ) {
          updatedPreferences.theme = 'Detectives y misterios';
          specificChanges.push('temática de misterio');
        }

        console.log('Detected specific changes:', specificChanges);
        console.log('Updated preferences:', updatedPreferences);

        // Usar IA para generar un mensaje de confirmación contextual
        const systemPrompt = `Eres un asistente experto en juegos de mesa. El usuario ya recibió recomendaciones pero quiere hacer cambios.

Preferencias ANTERIORES:
- Destinatario: ${preferences.recipient || 'No especificado'}
- Edad: ${preferences.age || 'No especificado'}
- Jugadores: ${Array.isArray(preferences.players)
            ? preferences.players.join(', ')
            : preferences.players || 'No especificado'
          }
- Duración: ${Array.isArray(preferences.duration)
            ? preferences.duration.join(', ')
            : preferences.duration || 'No especificado'
          }
- Experiencia: ${preferences.experience || 'No especificado'}
- Tipo de juegos: ${Array.isArray(preferences.feeling)
            ? preferences.feeling.join(', ')
            : preferences.feeling || 'No especificado'
          }
- Tema: ${Array.isArray(preferences.theme)
            ? preferences.theme.join(', ')
            : preferences.theme || 'No especificado'
          }
- Presupuesto: ${Array.isArray(preferences.budget)
            ? preferences.budget.join(', ')
            : preferences.budget || 'No especificado'
          }

${specificChanges.length > 0
            ? `Cambios detectados: ${specificChanges.join(', ')}`
            : 'El usuario simplemente quiere ver otras opciones'
          }

Responde con un mensaje amigable confirmando el cambio y mencionando que vas a buscar nuevas opciones.
Si el usuario quiere simplemente ver otras opciones, menciona que vas a buscar alternativas diferentes.
Si se detectaron cambios específicos, confirma esos cambios.

Sé breve (máximo 2 frases) y amigable.`;

        const aiMessages = [
          { role: 'system' as const, content: systemPrompt },
          { role: 'user' as const, content: lastUserMessage.content },
        ];

        const response = await aiService.generate(aiMessages, {
          temperature: 0.7,
          maxTokens: 150,
        });

        const confirmationMessage = response.content;

        // Filtrar productos con las preferencias actualizadas
        const filteredProducts = filterProductsByPreferences(updatedPreferences);

        let toShuffle: ProductData[];
        if (shouldPrioritizeFlexiblePlayers(updatedPreferences)) {
          const sorted = sortByPlayerFlexibility(filteredProducts);
          toShuffle = [...sorted.slice(0, Math.min(30, sorted.length))].sort(
            () => 0.5 - Math.random()
          );
        } else {
          toShuffle = [...filteredProducts].sort(() => 0.5 - Math.random());
        }
        let selectedProducts = toShuffle.slice(0, Math.min(10, toShuffle.length));

        // Si no hay suficientes productos, relajar filtros
        if (selectedProducts.length < 5) {
          console.log('Not enough products, relaxing filters...');
          const relaxedPrefs = { ...updatedPreferences };
          delete relaxedPrefs.feeling;
          delete relaxedPrefs.theme;
          const relaxedFiltered = filterProductsByPreferences(relaxedPrefs);
          const relaxedToShuffle = shouldPrioritizeFlexiblePlayers(
            updatedPreferences
          )
            ? sortByPlayerFlexibility(relaxedFiltered).slice(
              0,
              Math.min(30, relaxedFiltered.length)
            )
            : relaxedFiltered;
          const relaxedShuffled = [...relaxedToShuffle].sort(
            () => 0.5 - Math.random()
          );
          selectedProducts = relaxedShuffled.slice(
            0,
            Math.min(10, relaxedShuffled.length)
          );
        }

        // Enriquecer productos con rankings
        console.log(
          `📊 [chat.ts] Enriching ${selectedProducts.length} products with rankings (post-recommendations)...`
        );
        const enrichedSelectedProducts = await enrichProductsWithRankings(
          selectedProducts
        );

        // Convertir productos a formato de respuesta
        const affiliateTag = ENV_CONFIG.AMAZON_PARTNER_TAG || '';
        const productsForResponse = enrichedSelectedProducts.map((product) => {
          const imageUrl = product.imageUrl || '';
          let amazonUrl = product.amazonUrl;
          if (!amazonUrl || !amazonUrl.startsWith('http')) {
            amazonUrl = `https://www.amazon.es/dp/${product.asin}`;
          }
          amazonUrl = addAffiliateTag(amazonUrl, affiliateTag);

          return {
            gameName: product.gameName,
            asin: product.asin,
            title: product.title,
            price: product.price,
            imageUrl: imageUrl,
            amazonUrl: amazonUrl,
            delivery: product.delivery || 'Entrega rápida',
            rating: product.rating,
            reviewsCount: product.reviewsCount,
            rankingInfo: product.rankingInfo,
          };
        });

        const games = enrichedSelectedProducts.map((p) => p.gameName);

        // Save messages and recommendations (when recommendations are confirmed)
        if (session_id && chatDataService) {
          const datos = chatDataService;
          guardarEnSegundoPlano('final chat data', async () => {
            await sesionLista;
            const lastUserMessage = userMessages[userMessages.length - 1];

            // Get current message count from session (more efficient than COUNT query)
            const nextOrder = await datos.sessions.getMessageCount(session_id);

            if (lastUserMessage) {
              // Save user message with correct order
              await datos.messages.saveMessage({
                session_id,
                role: 'user',
                content: lastUserMessage.content,
                question_type: lastUserMessage.questionType || null,
                message_order: nextOrder,
              });
              await datos.sessions.incrementMessageCount(session_id);
            }

            // Assistant message comes right after the user message
            await datos.messages.saveMessage({
              session_id,
              role: 'assistant',
              content: confirmationMessage,
              question_type: null,
              message_order: nextOrder + 1,
            });
            await datos.sessions.incrementMessageCount(session_id);

            // Save preferences
            await datos.preferences.savePreferences({
              session_id,
              recipient: preferences.recipient,
              child_age: preferences.childAge,
              age: preferences.age,
              players: preferences.players,
              duration: preferences.duration,
              experience: preferences.experience,
              feeling: preferences.feeling,
              theme: preferences.theme,
              budget: preferences.budget,
              additional: preferences.additional,
            });

            // Save recommendations
            await datos.recommendations.saveRecommendations({
              session_id,
              game_names: games,
              products: productsForResponse,
            });

            await datos.sessions.markSessionCompleted(session_id);
          });
        }

        return res.status(200).json({
          success: true,
          message: confirmationMessage,
          recommendationsReady: true,
          games: games.length > 0 ? games : undefined,
          products:
            productsForResponse.length > 0 ? productsForResponse : undefined,
        });
      }

      // Si es una pregunta general sobre juegos de mesa
      console.log('User is asking a general question about board games...');

      // Extraer los juegos recomendados de los mensajes anteriores
      const recommendedGames: string[] = [];
      for (const msg of messages) {
        if (msg.role === 'assistant') {
          // Primero intentar obtener de games directamente
          if ((msg as any).games && Array.isArray((msg as any).games) && (msg as any).games.length > 0) {
            recommendedGames.push(...(msg as any).games);
          }
          // Si no hay games, intentar extraer de products
          else if ((msg as any).products && Array.isArray((msg as any).products)) {
            const gamesFromProducts = (msg as any).products
              .map((p: any) => p.gameName)
              .filter((name: string) => name && name.trim().length > 0);
            if (gamesFromProducts.length > 0) {
              recommendedGames.push(...gamesFromProducts);
            }
          }
        }
      }
      // Eliminar duplicados
      const uniqueGames = [...new Set(recommendedGames)];
      console.log('Recommended games found in conversation:', uniqueGames);

      // Detectar si la pregunta se refiere a los juegos recomendados
      const userQueryLower = lastUserMessage.content.toLowerCase();
      const refersToRecommendedGames =
        uniqueGames.length > 0 && (
          userQueryLower.includes('estos juegos') ||
          userQueryLower.includes('estos juegos recomendados') ||
          userQueryLower.includes('los juegos recomendados') ||
          userQueryLower.includes('el primero') ||
          userQueryLower.includes('el más') ||
          userQueryLower.includes('el menos') ||
          userQueryLower.includes('cuál de estos') ||
          userQueryLower.includes('cual de estos') ||
          userQueryLower.includes('diferencias entre estos') ||
          userQueryLower.includes('comparar estos') ||
          userQueryLower.includes('entre estos') ||
          userQueryLower.includes('comparación') ||
          userQueryLower.includes('comparacion') ||
          // Verificar si menciona algún nombre de juego específico de la lista
          uniqueGames.some(game =>
            userQueryLower.includes(game.toLowerCase())
          )
        );

      console.log('Question refers to recommended games:', refersToRecommendedGames);

      const systemPrompt = `Eres un experto en juegos de mesa con amplio conocimiento sobre:
- Reglas y mecánicas de juegos
- Recomendaciones y comparaciones entre juegos
- Historia y cultura de los juegos de mesa
- Estrategias y consejos para jugar
- Información sobre editoriales, diseñadores, etc.

${refersToRecommendedGames && uniqueGames.length > 0
          ? `El usuario recibió estas recomendaciones específicas:
${uniqueGames.map((game, i) => `${i + 1}. ${game}`).join('\n')}

IMPORTANTE: La pregunta del usuario se refiere específicamente a estos juegos recomendados. Cuando pregunta sobre "estos juegos", "el primero", "el más [adjetivo]", "cuál de estos", "diferencias entre estos juegos", "comparar estos juegos", etc., SIEMPRE se refiere a la lista anterior.
Responde comparando o explicando sobre los juegos de esta lista específica.
`
          : 'El usuario está haciendo una pregunta general sobre juegos de mesa. Responde usando tu conocimiento amplio sin limitarte a juegos específicos.'
        }

Responde de manera amigable, informativa y concisa (máximo 3-4 oraciones).

FORMATO DE RESPUESTA:
- Usa listas con guiones (-) para organizar la información cuando compares o expliques varios juegos
- Escribe los nombres de juegos normalmente, sin asteriscos ni formato especial
- Si comparas varios juegos, usa una lista donde cada punto explique un juego o grupo de juegos
- Mantén el texto claro y legible, sin saltos de línea excesivos entre párrafos
- Evita dejar líneas vacías múltiples entre párrafos o antes/después de listas

${refersToRecommendedGames && uniqueGames.length > 0
          ? `Si el usuario pregunta comparaciones o diferencias entre los juegos recomendados, explica las diferencias de manera clara comparando los juegos de la lista usando el formato de lista con guiones.
Si pregunta "cuál es mejor para principiantes", "cuál es más divertido", etc., compara y recomienda entre los juegos de la lista proporcionada usando el formato de lista.
Si pregunta sobre reglas o mecánicas de juegos específicos de la lista, explica de forma simple.`
          : 'Responde la pregunta del usuario usando tu conocimiento general sobre juegos de mesa.'}

Preferencias del usuario (para contexto):
- Destinatario: ${preferences.recipient || 'No especificado'}
- Edad: ${preferences.age || 'No especificado'}
- Jugadores: ${Array.isArray(preferences.players)
          ? preferences.players.join(', ')
          : preferences.players || 'No especificado'
        }
- Experiencia: ${preferences.experience || 'No especificado'}`;

      const conversationContext = messages
        .filter((m) => m.role !== 'system')
        .slice(-6) // Últimos 6 mensajes para contexto
        .map(
          (m) => `${m.role === 'user' ? 'Usuario' : 'Asistente'}: ${m.content}`
        )
        .join('\n');

      const aiMessages = [
        { role: 'system' as const, content: systemPrompt },
        {
          role: 'user' as const,
          content: `Contexto reciente:\n${conversationContext}\n\nPregunta actual: ${lastUserMessage.content}`,
        },
      ];

      const response = await aiService.generate(aiMessages, {
        temperature: 0.7,
        maxTokens: 300,
      });

      // Save messages to database (general question response)
      if (session_id && chatDataService) {
        const datos = chatDataService;
        guardarEnSegundoPlano('messages to database', async () => {
          await sesionLista;
          const lastUserMessage = userMessages[userMessages.length - 1];

          // Get current message count from session (more efficient than COUNT query)
          const nextOrder = await datos.sessions.getMessageCount(session_id);

          if (lastUserMessage) {
            // Save user message with correct order
            await datos.messages.saveMessage({
              session_id,
              role: 'user',
              content: lastUserMessage.content,
              question_type: lastUserMessage.questionType || null,
              message_order: nextOrder,
            });
            await datos.sessions.incrementMessageCount(session_id);
          }

          // Assistant message comes right after the user message
          await datos.messages.saveMessage({
            session_id,
            role: 'assistant',
            content: response.content,
            question_type: null,
            message_order: nextOrder + 1,
          });
          await datos.sessions.incrementMessageCount(session_id);
        });
      }

      return res.status(200).json({
        success: true,
        message: response.content,
        nextQuestionType: null,
        recommendationsReady: false, // No generar nuevas recomendaciones, solo responder
      });
    }

    // Si todas las preguntas requeridas están respondidas, generar recomendaciones
    // (La pregunta adicional está comentada temporalmente)
    const allCollected =
      allRequiredCollected &&
      (collectedInfo.additional ||
        (nextQuestionType !== 'additional' &&
          nextQuestionType !== 'additional-info' &&
          nextQuestionType === null));

    if (allCollected) {
      // Filtrar productos según las preferencias del usuario
      let filteredProducts = filterProductsByPreferences(preferences);
      console.log('Filtered products count (strict):', filteredProducts.length);
      console.log('Total products in database:', PRODUCTS_DATABASE.length);
      console.log('Preferences:', preferences);

      // Si no hay resultados con filtros estrictos, relajar algunos filtros
      if (filteredProducts.length === 0) {
        console.log(
          'No products found with strict filters, relaxing filters...'
        );

        // Estrategia: relajar filtros uno por uno, empezando por los menos importantes
        // 1. Relajar feeling (menos crítico)
        if (preferences.feeling) {
          const relaxedPrefs1 = { ...preferences };
          delete relaxedPrefs1.feeling;
          filteredProducts = filterProductsByPreferences(relaxedPrefs1);
          console.log('After relaxing feeling:', filteredProducts.length);
        }

        // 2. Relajar duración si aún no hay resultados
        if (filteredProducts.length === 0 && preferences.duration) {
          const relaxedPrefs2 = { ...preferences };
          delete relaxedPrefs2.feeling;
          delete relaxedPrefs2.duration;
          filteredProducts = filterProductsByPreferences(relaxedPrefs2);
          console.log('After relaxing duration:', filteredProducts.length);
        }

        // 3. Relajar experiencia si aún no hay resultados
        if (filteredProducts.length === 0 && preferences.experience) {
          const relaxedPrefs3 = { ...preferences };
          delete relaxedPrefs3.feeling;
          delete relaxedPrefs3.duration;
          delete relaxedPrefs3.experience;
          filteredProducts = filterProductsByPreferences(relaxedPrefs3);
          console.log('After relaxing experience:', filteredProducts.length);
        }

        // 4. Si aún no hay resultados, mantener solo edad, jugadores y presupuesto (más importantes)
        if (filteredProducts.length === 0) {
          const relaxedPrefs4 = {
            age: preferences.age,
            recipient: preferences.recipient,
            players: preferences.players,
            budget: preferences.budget,
          };
          filteredProducts = filterProductsByPreferences(relaxedPrefs4);
          console.log(
            'After keeping only age, players, budget:',
            filteredProducts.length
          );
        }

        // 5. Si aún no hay resultados, usar solo presupuesto y edad
        if (filteredProducts.length === 0) {
          const relaxedPrefs5 = {
            age: preferences.age,
            recipient: preferences.recipient,
            budget: preferences.budget,
          };
          filteredProducts = filterProductsByPreferences(relaxedPrefs5);
          console.log(
            'After keeping only age and budget:',
            filteredProducts.length
          );
        }

        // 6. Último recurso: solo presupuesto
        if (filteredProducts.length === 0 && preferences.budget) {
          const relaxedPrefs6 = {
            budget: preferences.budget,
          };
          filteredProducts = filterProductsByPreferences(relaxedPrefs6);
          console.log('After keeping only budget:', filteredProducts.length);
        }

        // 7. Si aún no hay resultados, usar productos aleatorios pero respetando presupuesto si está definido
        if (filteredProducts.length === 0) {
          console.log(
            'No products found even with relaxed filters, using random products'
          );
          if (preferences.budget && preferences.budget !== 'Me da igual') {
            // Intentar al menos respetar el presupuesto
            const budgetOnly = filterProductsByPreferences({
              budget: preferences.budget,
            });
            if (budgetOnly.length > 0) {
              filteredProducts = budgetOnly;
              console.log(
                'Using products filtered by budget only:',
                filteredProducts.length
              );
            } else {
              // Si ni siquiera hay productos con ese presupuesto, usar aleatorios
              filteredProducts = getRandomProducts(10);
              console.log(
                'Using completely random products:',
                filteredProducts.length
              );
            }
          } else {
            // Si no hay restricción de presupuesto, usar aleatorios
            filteredProducts = getRandomProducts(10);
            console.log(
              'Using random products (no budget restriction):',
              filteredProducts.length
            );
          }
        }
      }

      // Si hay productos filtrados, usarlos como base
      let games: string[] = [];
      let selectedProducts: ProductData[] = [];

      if (filteredProducts.length > 0) {
        // "No lo sé" en jugadores → priorizar juegos flexibles; si no, shuffle normal
        let toShuffle: ProductData[];
        if (shouldPrioritizeFlexiblePlayers(preferences)) {
          const sorted = sortByPlayerFlexibility(filteredProducts);
          const top = sorted.slice(0, Math.min(30, sorted.length));
          toShuffle = [...top].sort(() => 0.5 - Math.random());
        } else {
          toShuffle = [...filteredProducts].sort(() => 0.5 - Math.random());
        }
        selectedProducts = toShuffle.slice(0, Math.min(10, toShuffle.length));
        games = selectedProducts.map((p) => p.gameName);
        console.log('Using filtered games:', games);
        console.log('Selected products count:', selectedProducts.length);
      }

      // Opcionalmente, usar la IA para refinar o complementar las recomendaciones
      // Si tenemos menos de 5 juegos filtrados, intentar obtener más de la IA
      if (games.length < 5) {
        try {
          const systemPrompt = `Eres un experto en juegos de mesa. Basándote en la conversación con el usuario, genera recomendaciones de juegos de mesa específicos.

IMPORTANTE: 
- Responde SOLO con un array JSON válido de nombres de juegos en español, sin texto adicional antes o después.
- Formato exacto: ["Juego1", "Juego2", "Juego3", "Juego4", "Juego5"]
- Recomienda entre 5 y 10 juegos de mesa específicos y populares basados en las preferencias del usuario.
- Si el usuario ha proporcionado información adicional (gustos específicos, temáticas preferidas, restricciones, etc.), debes tenerla MUY en cuenta al seleccionar los juegos recomendados.`;

          const conversationContext = messages
            .filter((m) => m.role !== 'system')
            .map(
              (m) =>
                `${m.role === 'user' ? 'Usuario' : 'Asistente'}: ${m.content}`
            )
            .join('\n');

          // Construir el prompt con información adicional si existe
          let additionalInfoSection = '';
          if (
            preferences.additional &&
            preferences.additional.trim().length > 0
          ) {
            additionalInfoSection = `\n\nINFORMACIÓN ADICIONAL IMPORTANTE (debe tenerse en cuenta):
${preferences.additional}

Esta información adicional es muy importante y debe influir en las recomendaciones.`;
          }

          const userPrompt = `Basándote en esta conversación, genera recomendaciones de juegos de mesa. La conversación incluye información sobre:
- Destinatario del juego
- Número de jugadores
- Duración de partida deseada
- Experiencia con juegos de mesa
- Tipo de juegos preferidos
- Tipo de mundo o historia preferida
- Presupuesto${additionalInfoSection}

Conversación:
${conversationContext}

Responde SOLO con un array JSON válido de nombres de juegos en español, sin texto adicional. Ejemplo: ["Catan", "Ticket to Ride", "Azul"]`;

          const aiMessages = [
            { role: 'system' as const, content: systemPrompt },
            { role: 'user' as const, content: userPrompt },
          ];

          const response = await aiService.generate(aiMessages, {
            temperature: 0.7,
            maxTokens: 500,
          });

          const aiResponse = response.content;

          // Extraer el array JSON de juegos - intentar múltiples estrategias
          let aiGames: string[] = [];

          // Estrategia 1: Buscar array JSON simple en una línea
          const singleLineMatch = aiResponse.match(/\[[^\]]*\]/);
          if (singleLineMatch) {
            try {
              aiGames = JSON.parse(singleLineMatch[0]);
            } catch (error) {
              console.error('Error parsing single line games:', error);
            }
          }

          // Estrategia 2: Buscar array JSON multilínea
          if (aiGames.length === 0) {
            const multilineMatch = aiResponse.match(/\[[\s\S]*?\]/);
            if (multilineMatch) {
              try {
                aiGames = JSON.parse(multilineMatch[0]);
              } catch (error) {
                console.error('Error parsing multiline games:', error);
              }
            }
          }

          // Estrategia 3: Buscar después de "recomendaciones:" o similar
          if (aiGames.length === 0) {
            const afterColonMatch = aiResponse.match(/:\s*(\[[\s\S]*?\])/);
            if (afterColonMatch && afterColonMatch[1]) {
              try {
                aiGames = JSON.parse(afterColonMatch[1]);
              } catch (error) {
                console.error('Error parsing after colon games:', error);
              }
            }
          }

          // Estrategia 4: Intentar parsear todo el mensaje como JSON
          if (aiGames.length === 0) {
            try {
              const fullJson = JSON.parse(aiResponse);
              if (Array.isArray(fullJson)) {
                aiGames = fullJson;
              }
            } catch {
              // No es JSON completo, está bien
            }
          }

          // Estrategia 5: Si la respuesta es solo un array JSON (sin texto)
          if (aiGames.length === 0) {
            const trimmedResponse = aiResponse.trim();
            if (
              trimmedResponse.startsWith('[') &&
              trimmedResponse.endsWith(']')
            ) {
              try {
                aiGames = JSON.parse(trimmedResponse);
              } catch (error) {
                console.error('Error parsing direct JSON response:', error);
              }
            }
          }

          // Combinar juegos filtrados con los de la IA, evitando duplicados
          // IMPORTANTE: Si hay información adicional, ser más flexible con los filtros para permitir que la IA sugiera juegos relevantes
          if (aiGames.length > 0) {
            const combinedGames = [...games];
            const combinedProducts = [...selectedProducts];

            // Obtener todos los productos que cumplen con los filtros para verificación rápida
            //
            // La identidad va por gameName, no por ASIN. El ASIN es el
            // identificador de una ficha de Amazon y en el catálogo hay cinco
            // repetidos entre juegos distintos, así que usarlo como clave da dos
            // errores silenciosos: un juego que NO cumple los filtros los
            // aprueba porque su gemelo de ASIN sí los cumplía, y una
            // recomendación válida se descarta como repetida porque otro juego
            // con el mismo ASIN ya estaba en la lista. gameName es único en el
            // catálogo (80 de 80) y es la identidad real del producto. Ver
            // `yarn check:catalog`.
            const allFilteredProducts =
              filterProductsByPreferences(preferences);
            const filteredGameNames = new Set(
              allFilteredProducts.map((p) => p.gameName)
            );

            // Si hay información adicional, también considerar productos que cumplan al menos con presupuesto y edad
            let relaxedFilteredProducts: ProductData[] = [];
            let relaxedFilteredGameNames = new Set<string>();
            if (
              preferences.additional &&
              preferences.additional.trim().length > 0
            ) {
              const relaxedPrefs = {
                age: preferences.age,
                budget: preferences.budget,
              };
              relaxedFilteredProducts =
                filterProductsByPreferences(relaxedPrefs);
              relaxedFilteredGameNames = new Set(
                relaxedFilteredProducts.map((p) => p.gameName)
              );
            }

            for (const aiGame of aiGames) {
              if (
                !combinedGames.includes(aiGame) &&
                combinedGames.length < 10
              ) {
                // Buscar el producto en la base de datos
                const foundProducts = findProductsByGameName(aiGame);
                if (foundProducts.length > 0) {
                  // Verificar si el producto encontrado está en los productos filtrados
                  let matchingProduct = foundProducts.find((p) =>
                    filteredGameNames.has(p.gameName)
                  );

                  // Si no cumple con todos los filtros pero hay información adicional, intentar con filtros relajados
                  if (
                    !matchingProduct &&
                    preferences.additional &&
                    preferences.additional.trim().length > 0
                  ) {
                    matchingProduct = foundProducts.find((p) =>
                      relaxedFilteredGameNames.has(p.gameName)
                    );
                    if (matchingProduct) {
                      console.log(
                        `Producto ${aiGame} agregado con filtros relajados debido a información adicional`
                      );
                    }
                  }

                  // Agregar si cumple con los filtros (estrictos o relajados si hay info adicional)
                  if (matchingProduct) {
                    // Verificar que no esté ya en la lista
                    if (
                      !combinedProducts.some(
                        (p) => p.gameName === matchingProduct?.gameName
                      )
                    ) {
                      combinedGames.push(aiGame);
                      combinedProducts.push(matchingProduct);
                    }
                  } else {
                    // Si no cumple con los filtros, no agregarlo
                    console.log(
                      `Producto ${aiGame} no cumple con los filtros aplicables`
                    );
                  }
                }
              }
            }
            games = combinedGames;
            selectedProducts = combinedProducts.slice(0, 10); // Limitar a 10 productos
            console.log('Combined games (filtered + AI):', games);
            console.log('Combined products count:', selectedProducts.length);
          }
        } catch (error) {
          console.error('Error generating AI recommendations:', error);
          // Continuar con solo los juegos filtrados
        }
      }

      // Enriquecer productos con rankings antes de convertir a formato de respuesta
      console.log(
        `📊 [chat.ts] Enriching ${selectedProducts.length} products with rankings...`
      );
      const enrichedSelectedProducts = await enrichProductsWithRankings(
        selectedProducts
      );
      console.log(
        `✅ [chat.ts] Enriched ${enrichedSelectedProducts.length} products`
      );

      // Convertir productos a formato de respuesta con tag de afiliado
      const affiliateTag = ENV_CONFIG.AMAZON_PARTNER_TAG || '';
      const productsForResponse = enrichedSelectedProducts.map((product) => {
        // Validar y limpiar URLs - permitir rutas locales (empiezan con /) y URLs externas (http/https)
        const imageUrl = product.imageUrl || '';

        let amazonUrl = product.amazonUrl;
        if (!amazonUrl || !amazonUrl.startsWith('http')) {
          // Si no hay URL válida, crear una basada en el ASIN
          amazonUrl = `https://www.amazon.es/dp/${product.asin}`;
        }

        // Agregar tag de afiliado
        amazonUrl = addAffiliateTag(amazonUrl, affiliateTag);

        return {
          gameName: product.gameName,
          asin: product.asin,
          title: product.title,
          price: product.price,
          imageUrl: imageUrl,
          amazonUrl: amazonUrl,
          delivery: product.delivery || 'Entrega rápida',
          rating: product.rating,
          reviewsCount: product.reviewsCount,
          rankingInfo: product.rankingInfo, // Incluir información de rankings
        };
      });

      console.log(
        'Products for response:',
        productsForResponse.map((p) => ({
          gameName: p.gameName,
          hasImage: !!p.imageUrl,
          hasAmazonUrl: !!p.amazonUrl,
          amazonUrl: p.amazonUrl?.substring(0, 50) + '...',
        }))
      );

      // Crear un mensaje amigable sin el array JSON
      const friendlyMessage =
        games.length > 0
          ? '¡Perfecto! Tengo toda la información que necesito. Preparando tus recomendaciones personalizadas...'
          : '¡Perfecto! Preparando tus recomendaciones...';

      // Save preferences and recommendations to database
      if (session_id && chatDataService) {
        const datos = chatDataService;
        guardarEnSegundoPlano('final chat data', async () => {
          await sesionLista;
          // Save preferences
          await datos.preferences.savePreferences({
            session_id,
            recipient: preferences.recipient,
            child_age: preferences.childAge,
            age: preferences.age,
            players: preferences.players,
            duration: preferences.duration,
            experience: preferences.experience,
            feeling: preferences.feeling,
            theme: preferences.theme,
            budget: preferences.budget,
            additional: preferences.additional,
          });

          // Save recommendations
          await datos.recommendations.saveRecommendations({
            session_id,
            game_names: games,
            products: productsForResponse,
          });

          // Mark session as completed
          await datos.sessions.markSessionCompleted(session_id);
        });
      }

      return res.status(200).json({
        success: true,
        message: friendlyMessage,
        recommendationsReady: true,
        games: games.length > 0 ? games : undefined,
        products:
          productsForResponse.length > 0 ? productsForResponse : undefined,
      });
    }

    // Construir el contexto del sistema para hacer preguntas
    const systemPrompt = `Eres un asistente experto en juegos de mesa que ayuda a encontrar el juego perfecto para regalar.

CRÍTICO: Debes hacer EXACTAMENTE la pregunta que se te indique, en el orden especificado. NO cambies el orden ni hagas preguntas diferentes.

El orden de preguntas es:
1. Destinatario: "¿Para quién va dirigido el juego?"
2. Jugadores: "¿Cuántas personas suelen jugar juntas?" (puedes seleccionar varias opciones)
3. Duración: "¿Cuánto tiempo quieres que dure una partida?" (puedes seleccionar varias opciones)
4. Experiencia: "¿Ha jugado antes a juegos de mesa modernos?"
5. Tipo de juegos: "¿Qué tipo de juegos crees que le podrían gustar más? (puedes seleccionar varias opciones)"
6. Presupuesto: "¿Tienes un presupuesto en mente?"
// 7. Adicional: "¿Quieres añadir algo más?" (pregunta abierta, opcional) - Comentado temporalmente

IMPORTANTE:
- Haz SOLO la pregunta exacta que se te indique, sin modificaciones
- NO cambies el orden de las preguntas
- NO agregues texto adicional como "¡Genial!" o "Perfecto"
- Sé breve y directo
- NO menciones opciones en la pregunta, solo haz la pregunta
- Para la pregunta adicional: si el usuario dice "sí" o "si", espera a que proporcione la información adicional. Si dice "no" o "nada", procede a dar los resultados`;

    // Generar la pregunta apropiada según el tipo
    // IMPORTANTE: Solo generar pregunta si nextQuestionType está definido
    if (!nextQuestionType) {
      // No hay siguiente pregunta, debería generar recomendaciones
      return res.status(200).json({
        success: true,
        message: 'Generando recomendaciones...',
        nextQuestionType: null,
        recommendationsReady: true,
      });
    }

    let questionPrompt = '';
    switch (nextQuestionType) {
      case 'recipient':
        questionPrompt =
          'Haz SOLO esta pregunta directa, sin texto adicional: "¿Para quién va dirigido el juego?"';
        break;
      case 'child-age':
        questionPrompt =
          'Haz SOLO esta pregunta directa, sin texto adicional: "¿Qué edad tiene el niño/a?"';
        break;
      case 'players':
        questionPrompt =
          'Haz SOLO esta pregunta directa, sin texto adicional: "¿Cuántas personas suelen jugar juntas?" (Puedes seleccionar varias opciones)';
        break;
      case 'duration':
        questionPrompt =
          'Haz SOLO esta pregunta directa, sin texto adicional: "¿Cuánto tiempo quieres que dure una partida?" (Puedes seleccionar varias opciones)';
        break;
      case 'experience':
        questionPrompt =
          'Haz SOLO esta pregunta directa, sin texto adicional: "¿Ha jugado antes a juegos de mesa modernos?"';
        break;
      case 'feeling':
        questionPrompt =
          'Haz SOLO esta pregunta directa, sin texto adicional: "¿Qué tipo de juegos crees que le podrían gustar más? (Puedes seleccionar varias opciones)"';
        break;
      case 'theme':
        questionPrompt =
          'Haz SOLO esta pregunta directa, sin texto adicional: "¿Qué tipo de mundo o historia crees que le gustaría más? (Puedes seleccionar varias opciones)"';
        break;
      case 'budget':
        questionPrompt =
          'Haz SOLO esta pregunta directa, sin texto adicional: "¿Cuál es tu presupuesto?" (Puedes seleccionar varias opciones)';
        break;
      // case 'additional':
      //   questionPrompt =
      //     'Haz SOLO esta pregunta directa, sin texto adicional: "¿Quieres añadir algo más?"';
      //   break;
      case 'additional-info':
        questionPrompt =
          'Haz SOLO esta pregunta directa, sin texto adicional: "¿Qué te gustaría añadir?" o "¿Qué información adicional quieres proporcionar?"';
        break;
      default:
        // Si no hay pregunta válida, no generar nada
        return res.status(200).json({
          success: true,
          message: 'Generando recomendaciones...',
          nextQuestionType: null,
          recommendationsReady: true,
        });
    }

    const conversationContext = messages
      .filter((m) => m.role !== 'system')
      .map(
        (m) => `${m.role === 'user' ? 'Usuario' : 'Asistente'}: ${m.content}`
      )
      .join('\n');

    const questionNumber =
      nextQuestionType &&
        nextQuestionType !== 'additional-info' &&
        nextQuestionType !== 'child-age'
        ? QUESTION_SEQUENCE.indexOf(
          nextQuestionType as (typeof QUESTION_SEQUENCE)[number]
        ) + 1
        : nextQuestionType === 'child-age'
          ? 1.5 // child-age es entre recipient (1) y players (2)
          : nextQuestionType === 'additional-info'
            ? QUESTION_SEQUENCE.length + 1
            : 0;
    const userPrompt = `${questionPrompt}

IMPORTANTE: Haz EXACTAMENTE esta pregunta, sin modificaciones ni texto adicional. Esta es la pregunta ${questionNumber} de ${QUESTION_SEQUENCE.length} en el orden establecido.

Conversación hasta ahora:
${conversationContext}`;

    // Construir el mensaje directamente para todas las preguntas con texto predefinido
    // Esto evita errores de la IA generando preguntas incorrectas
    let finalMessage: string;

    switch (nextQuestionType) {
      case 'recipient':
        finalMessage = '¿Para quién va dirigido el juego?';
        break;
      case 'child-age':
        finalMessage = '¿Qué edad tiene el niño/a?';
        break;
      case 'players':
        finalMessage =
          '¿Cuántas personas suelen jugar juntas? (Puedes seleccionar varias opciones)';
        break;
      case 'duration':
        finalMessage =
          '¿Cuánto tiempo quieres que dure una partida? (Puedes seleccionar varias opciones)';
        break;
      case 'experience':
        finalMessage = '¿Ha jugado antes a juegos de mesa modernos?';
        break;
      case 'feeling':
        finalMessage =
          '¿Qué tipo de juegos crees que les podrían gustar más? (Puedes seleccionar varias opciones)';
        break;
      case 'theme':
        finalMessage =
          '¿Qué tipo de mundo o historia crees que le gustaría más? (Puedes seleccionar varias opciones)';
        break;
      case 'budget':
        finalMessage =
          '¿Cuál es tu presupuesto? (Puedes seleccionar varias opciones)';
        break;
      // case 'additional':
      //   finalMessage = '¿Quieres añadir algo más?';
      //   break;
      case 'additional-info':
        finalMessage = '¿Qué te gustaría añadir?';
        break;
      default:
        // Fallback: usar la IA solo si no hay un caso definido
        const aiMessages = [
          { role: 'system' as const, content: systemPrompt },
          { role: 'user' as const, content: userPrompt },
        ];
        // Este era el único generate() del fichero sin try/catch: si el proveedor
        // fallaba aquí, el error subía al catch general y el endpoint devolvía un
        // 500, que en pantalla es "Lo siento, hubo un error". Un fallo del LLM no
        // debe cortar la conversación: el chat sigue con una pregunta propia.
        try {
          const response = await aiService.generate(aiMessages, {
            temperature: 0.8,
            maxTokens: 200,
          });
          finalMessage = response.content;
        } catch (error) {
          console.error(
            'IA no disponible en la rama por defecto, se continúa sin ella:',
            error
          );
          finalMessage =
            'Cuéntame un poco más sobre lo que buscas y sigo afinando la recomendación.';
        }
    }

    // Guardar los mensajes del turno (en segundo plano: no retrasa la respuesta)
    if (session_id && chatDataService) {
      const datos = chatDataService;
      guardarEnSegundoPlano('messages to database', async () => {
        await sesionLista;
        // Get current message count from session (more efficient than COUNT query)
        const nextOrder = await datos.sessions.getMessageCount(session_id);
        const lastUserMessage = userMessages[userMessages.length - 1];

        // Save last user message if it exists (it's the new one just sent)
        if (lastUserMessage) {
          // Save user message with correct order
          await datos.messages.saveMessage({
            session_id,
            role: 'user',
            content: lastUserMessage.content,
            question_type: lastUserMessage.questionType || null,
            message_order: nextOrder,
          });
          await datos.sessions.incrementMessageCount(session_id);
        }

        // Assistant message comes right after the user message
        await datos.messages.saveMessage({
          session_id,
          role: 'assistant',
          content: finalMessage,
          question_type: nextQuestionType || null,
          message_order: nextOrder + 1,
        });
        await datos.sessions.incrementMessageCount(session_id);
      });
    }

    return res.status(200).json({
      success: true,
      message: finalMessage,
      nextQuestionType: nextQuestionType || null,
      recommendationsReady: false,
    });
  } catch (error) {
    console.error('Error in chat API:', error);
    return res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Error desconocido',
    });
  }
}
