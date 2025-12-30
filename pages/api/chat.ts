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
  PRODUCTS_DATABASE,
  type ProductData,
} from '@lib/products-database';
import { ENV_CONFIG } from '@lib/env.config';

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
  questionType?:
    | 'recipient'
    | 'players'
    | 'duration'
    | 'experience'
    | 'feeling'
    | 'budget'
    | 'additional'
    | 'additional-info'
    | null;
}

export interface ChatRequest {
  messages: ChatMessage[];
  lastQuestionType?: string | null;
}

export interface ChatResponse {
  success: boolean;
  message?: string;
  nextQuestionType?:
    | 'recipient'
    | 'players'
    | 'duration'
    | 'experience'
    | 'feeling'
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
  | 'budget'
  | 'additional'
> = [
  'recipient',
  'players',
  'duration',
  'experience',
  'feeling',
  'budget',
  'additional',
];

const QUESTION_KEYWORDS = {
  players: ['jugadores', 'personas', 'cuántos', 'cuántas', 'número'],
  duration: [
    'duración',
    'tiempo',
    'minutos',
    'horas',
    'cuánto dura',
    'ronda',
    'partida',
  ],
  experience: ['experiencia', 'jugado', 'conocen', 'saben', 'nivel'],
  feeling: ['sensación', 'gustaría', 'quieres', 'prefieres', 'tipo'],
  budget: ['presupuesto', 'precio', 'coste', 'cuánto', 'euros', '€'],
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<ChatResponse>
) {
  if (req.method !== 'POST') {
    return res
      .status(405)
      .json({ success: false, error: 'Method not allowed' });
  }

  try {
    const { messages, lastQuestionType } = req.body as ChatRequest;

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Messages array is required',
      });
    }

    const aiService = getNvidiaAIService();

    // Analizar qué información ya tenemos
    const userMessages = messages.filter((m) => m.role === 'user');
    const assistantMessages = messages.filter((m) => m.role === 'assistant');
    const collectedInfo: Record<string, boolean> = {
      recipient: false,
      players: false,
      duration: false,
      experience: false,
      feeling: false,
      budget: false,
      additional: false,
      'additional-info': false,
    };

    // Extraer preferencias de los mensajes del usuario
    const preferences: {
      recipient?: string;
      age?: string; // Se asigna automáticamente según el destinatario
      players?: string;
      duration?: string | string[];
      experience?: string;
      feeling?: string | string[];
      budget?: string;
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
          // Para preguntas de selección múltiple, procesar las opciones separadas por comas
          if (
            lastQuestionType === 'duration' ||
            lastQuestionType === 'feeling'
          ) {
            const selections = lastUserMessage.content
              .split(',')
              .map((s) => s.trim())
              .filter((s) => s.length > 0);
            if (lastQuestionType === 'duration') {
              preferences.duration =
                selections.length > 1 ? selections : selections[0] || '';
            } else if (lastQuestionType === 'feeling') {
              preferences.feeling =
                selections.length > 1 ? selections : selections[0] || '';
            }
          } else if (lastQuestionType === 'recipient') {
            // Cuando se selecciona el destinatario, asignar edad automáticamente
            collectedInfo.recipient = true; // Marcar como completado
            const recipient = lastUserMessage.content.trim();
            preferences.recipient = recipient; // Almacenar con trim para consistencia

            // Asignar edad automáticamente según el destinatario
            if (recipient === 'Para una familia') {
              // Para familia, usar 'Familia' que incluye todas las edades
              preferences.age = 'Familia';
              collectedInfo.age = true;
              console.log('Age automatically assigned for family:', preferences.age);
            } else if (recipient === 'Para un niño/a') {
              // Para niños, usar 'Familia' que incluye todas las edades (2-4, 5-7, 8-11, 12+)
              // Esto permite recomendar juegos apropiados para cualquier edad infantil
              preferences.age = 'Familia';
              collectedInfo.age = true;
              console.log('Age automatically assigned for child: Familia (all ages)');
            } else {
              // Para mí, pareja, amigo/a → 12+ años
              preferences.age = '12+ años';
              collectedInfo.age = true;
              console.log('Age automatically assigned for adult recipient:', preferences.age);
            }
          } else if (lastQuestionType === 'players') {
            preferences.players = lastUserMessage.content;
          } else if (lastQuestionType === 'experience') {
            preferences.experience = lastUserMessage.content;
          } else if (lastQuestionType === 'budget') {
            preferences.budget = lastUserMessage.content;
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
            // Para preguntas de selección múltiple, procesar las opciones separadas por comas
            if (questionType === 'duration' || questionType === 'feeling') {
              const selections = msg.content
                .split(',')
                .map((s) => s.trim())
                .filter((s) => s.length > 0);
              if (questionType === 'duration') {
                preferences.duration =
                  selections.length > 1 ? selections : selections[0] || '';
              } else if (questionType === 'feeling') {
                preferences.feeling =
                  selections.length > 1 ? selections : selections[0] || '';
              }
            } else if (questionType === 'recipient') {
              // Cuando se selecciona el destinatario, asignar edad automáticamente
              collectedInfo.recipient = true; // Marcar como completado
              const recipient = msg.content.trim();
              preferences.recipient = recipient; // Almacenar con trim para consistencia

              // Asignar edad automáticamente según el destinatario
              if (recipient === 'Para una familia') {
                // Para familia, usar 'Familia' que incluye todas las edades
                preferences.age = 'Familia';
                collectedInfo.age = true;
                console.log('Age automatically assigned for family (from previous message):', preferences.age);
              } else if (recipient === 'Para un niño/a') {
                // Para niños, usar 'Familia' que incluye todas las edades (2-4, 5-7, 8-11, 12+)
                preferences.age = 'Familia';
                collectedInfo.age = true;
                console.log('Age automatically assigned for child (from previous message): Familia (all ages)');
              } else {
                // Para mí, pareja, amigo/a → 12+ años
                preferences.age = '12+ años';
                collectedInfo.age = true;
                console.log('Age automatically assigned for adult recipient (from previous message):', preferences.age);
              }
            } else if (questionType === 'players') {
              preferences.players = msg.content;
            } else if (questionType === 'experience') {
              preferences.experience = msg.content;
            } else if (questionType === 'budget') {
              preferences.budget = msg.content;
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
      | 'age'
      | 'players'
      | 'duration'
      | 'experience'
      | 'feeling'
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
      // Lógica normal: seguir la secuencia de preguntas
      // La edad se asigna automáticamente según el destinatario, no se pregunta
      for (const questionType of QUESTION_SEQUENCE) {
        if (!collectedInfo[questionType]) {
          nextQuestionType = questionType;
          break;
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
      'budget',
    ];
    const allRequiredCollected =
      requiredQuestions.every((q) => collectedInfo[q] === true) &&
      (collectedInfo.age || preferences.age); // La edad se asigna automáticamente

    // Si todas las preguntas requeridas están respondidas y la adicional está respondida, generar recomendaciones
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

      // Obtener nombres de juegos de los productos filtrados
      const filteredGameNames = filteredProducts.map((p) => p.gameName);

      // Si hay productos filtrados, usarlos como base
      let games: string[] = [];
      let selectedProducts: ProductData[] = [];

      if (filteredProducts.length > 0) {
        // Seleccionar hasta 10 juegos aleatorios de los filtrados
        const shuffled = [...filteredProducts].sort(() => 0.5 - Math.random());
        selectedProducts = shuffled.slice(0, Math.min(10, shuffled.length));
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
            } catch (error) {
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
            const allFilteredProducts =
              filterProductsByPreferences(preferences);
            const filteredAsins = new Set(
              allFilteredProducts.map((p) => p.asin)
            );

            // Si hay información adicional, también considerar productos que cumplan al menos con presupuesto y edad
            let relaxedFilteredProducts: ProductData[] = [];
            let relaxedFilteredAsins = new Set<string>();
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
              relaxedFilteredAsins = new Set(
                relaxedFilteredProducts.map((p) => p.asin)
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
                    filteredAsins.has(p.asin)
                  );

                  // Si no cumple con todos los filtros pero hay información adicional, intentar con filtros relajados
                  if (
                    !matchingProduct &&
                    preferences.additional &&
                    preferences.additional.trim().length > 0
                  ) {
                    matchingProduct = foundProducts.find((p) =>
                      relaxedFilteredAsins.has(p.asin)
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
                        (p) => p.asin === matchingProduct.asin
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

      // Convertir productos a formato de respuesta con tag de afiliado
      const affiliateTag = ENV_CONFIG.AMAZON_PARTNER_TAG || '';
      const productsForResponse = selectedProducts.map((product) => {
        // Validar y limpiar URLs - permitir rutas locales (empiezan con /) y URLs externas (http/https)
        let imageUrl = product.imageUrl;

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
2. Jugadores: "¿Cuántas personas suelen jugar juntas?"
3. Duración: "¿Cuánto tiempo quieres que dure una partida?" (pueden seleccionarse varias opciones)
4. Experiencia: "¿Han jugado antes a juegos de mesa modernos?"
5. Tipo de juegos: "¿Qué tipo de juegos le suelen gustar más?" (pueden seleccionarse varias opciones)
6. Presupuesto: "Presupuesto máximo"
7. Adicional: "¿Quieres añadir algo más?" (pregunta abierta, opcional)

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
      case 'players':
        questionPrompt =
          'Haz SOLO esta pregunta directa, sin texto adicional: "¿Cuántas personas suelen jugar juntas?"';
        break;
      case 'duration':
        questionPrompt =
          'Haz SOLO esta pregunta directa, sin texto adicional: "¿Cuánto tiempo quieres que dure una partida?" (Puedes seleccionar varias opciones)';
        break;
      case 'experience':
        questionPrompt =
          'Haz SOLO esta pregunta directa, sin texto adicional: "¿Han jugado antes a juegos de mesa modernos?"';
        break;
      case 'feeling':
        questionPrompt =
          'Haz SOLO esta pregunta directa, sin texto adicional: "¿Qué tipo de juegos le suelen gustar más?" (Puedes seleccionar varias opciones)';
        break;
      case 'budget':
        questionPrompt =
          'Haz SOLO esta pregunta directa, sin texto adicional: "Presupuesto máximo"';
        break;
      case 'additional':
        questionPrompt =
          'Haz SOLO esta pregunta directa, sin texto adicional: "¿Quieres añadir algo más?"';
        break;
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
      nextQuestionType && nextQuestionType !== 'additional-info'
        ? QUESTION_SEQUENCE.indexOf(nextQuestionType) + 1
        : nextQuestionType === 'additional-info'
        ? QUESTION_SEQUENCE.length + 1
        : 0;
    const userPrompt = `${questionPrompt}

IMPORTANTE: Haz EXACTAMENTE esta pregunta, sin modificaciones ni texto adicional. Esta es la pregunta ${questionNumber} de ${QUESTION_SEQUENCE.length} en el orden establecido.

Conversación hasta ahora:
${conversationContext}`;

    const aiMessages = [
      { role: 'system' as const, content: systemPrompt },
      { role: 'user' as const, content: userPrompt },
    ];

    // Generar respuesta
    const response = await aiService.generate(aiMessages, {
      temperature: 0.8,
      maxTokens: 200,
    });

    return res.status(200).json({
      success: true,
      message: response.content,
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
