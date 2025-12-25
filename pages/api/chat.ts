/**
 * API Route para el chat conversacional con la IA
 */

import type { NextApiRequest, NextApiResponse } from 'next';
import { getNvidiaAIService } from '@server/ai/nvidia-service';

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface ChatRequest {
  messages: ChatMessage[];
  lastQuestionType?: string | null;
}

export interface ChatResponse {
  success: boolean;
  message?: string;
  nextQuestionType?: 'age' | 'players' | 'duration' | 'experience' | 'feeling' | 'budget' | null;
  recommendationsReady?: boolean;
  games?: string[];
  error?: string;
}

// Mapeo de respuestas a tipos de pregunta
const QUESTION_SEQUENCE: Array<'age' | 'players' | 'duration' | 'experience' | 'feeling' | 'budget'> = [
  'age',
  'players',
  'duration',
  'experience',
  'feeling',
  'budget',
];

const QUESTION_KEYWORDS = {
  age: ['edad', 'años', 'niño', 'niña', 'adulto', 'familia', 'persona'],
  players: ['jugadores', 'personas', 'cuántos', 'cuántas', 'número'],
  duration: ['duración', 'tiempo', 'minutos', 'horas', 'cuánto dura', 'ronda', 'partida'],
  experience: ['experiencia', 'jugado', 'conocen', 'saben', 'nivel'],
  feeling: ['sensación', 'gustaría', 'quieres', 'prefieres', 'tipo'],
  budget: ['presupuesto', 'precio', 'coste', 'cuánto', 'euros', '€'],
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<ChatResponse>
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Method not allowed' });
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
    const userMessages = messages.filter(m => m.role === 'user');
    const collectedInfo: Record<string, boolean> = {
      age: false,
      players: false,
      duration: false,
      experience: false,
      feeling: false,
      budget: false,
    };

    // Detectar qué información ya tenemos basándose en las respuestas del usuario
    userMessages.forEach((msg, index) => {
      const content = msg.content.toLowerCase();
      
      // Detectar por índice (secuencial)
      if (index === 0) {
        collectedInfo.age = true;
      } else if (index === 1) {
        collectedInfo.players = true;
      } else if (index === 2) {
        collectedInfo.duration = true;
      } else if (index === 3) {
        collectedInfo.experience = true;
      } else if (index === 4) {
        collectedInfo.feeling = true;
      } else if (index === 5) {
        collectedInfo.budget = true;
      }
    });

    // Determinar la siguiente pregunta
    let nextQuestionType: 'age' | 'players' | 'duration' | 'experience' | 'feeling' | 'budget' | null = null;
    for (const questionType of QUESTION_SEQUENCE) {
      if (!collectedInfo[questionType]) {
        nextQuestionType = questionType;
        break;
      }
    }

    // Si tenemos toda la información, generar recomendaciones
    const allCollected = Object.values(collectedInfo).every(v => v === true);

    if (allCollected) {
      // Generar recomendaciones
      const systemPrompt = `Eres un experto en juegos de mesa. Basándote en la conversación con el usuario, genera recomendaciones de juegos de mesa específicos.

IMPORTANTE: Responde SOLO con un array JSON válido de nombres de juegos en español, sin texto adicional antes o después.
Formato exacto: ["Juego1", "Juego2", "Juego3", "Juego4", "Juego5"]
Recomienda entre 5 y 10 juegos de mesa específicos y populares basados en las preferencias del usuario.`;

      const conversationContext = messages
        .filter(m => m.role !== 'system')
        .map(m => `${m.role === 'user' ? 'Usuario' : 'Asistente'}: ${m.content}`)
        .join('\n');

      const userPrompt = `Basándote en esta conversación, genera recomendaciones de juegos de mesa. La conversación incluye información sobre:
- Edad de la persona
- Número de jugadores
- Duración de partida deseada
- Experiencia con juegos de mesa
- Sensación deseada
- Presupuesto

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
      let games: string[] = [];
      
      // Estrategia 1: Buscar array JSON simple en una línea
      const singleLineMatch = aiResponse.match(/\[[^\]]*\]/);
      if (singleLineMatch) {
        try {
          games = JSON.parse(singleLineMatch[0]);
        } catch (error) {
          console.error('Error parsing single line games:', error);
        }
      }
      
      // Estrategia 2: Buscar array JSON multilínea
      if (games.length === 0) {
        const multilineMatch = aiResponse.match(/\[[\s\S]*?\]/);
        if (multilineMatch) {
          try {
            games = JSON.parse(multilineMatch[0]);
          } catch (error) {
            console.error('Error parsing multiline games:', error);
          }
        }
      }
      
      // Estrategia 3: Buscar después de "recomendaciones:" o similar
      if (games.length === 0) {
        const afterColonMatch = aiResponse.match(/:\s*(\[[\s\S]*?\])/);
        if (afterColonMatch && afterColonMatch[1]) {
          try {
            games = JSON.parse(afterColonMatch[1]);
          } catch (error) {
            console.error('Error parsing after colon games:', error);
          }
        }
      }
      
      // Estrategia 4: Intentar parsear todo el mensaje como JSON
      if (games.length === 0) {
        try {
          const fullJson = JSON.parse(aiResponse);
          if (Array.isArray(fullJson)) {
            games = fullJson;
          }
        } catch (error) {
          // No es JSON completo, está bien
        }
      }
      
      // Estrategia 5: Si la respuesta es solo un array JSON (sin texto)
      if (games.length === 0) {
        const trimmedResponse = aiResponse.trim();
        if (trimmedResponse.startsWith('[') && trimmedResponse.endsWith(']')) {
          try {
            games = JSON.parse(trimmedResponse);
          } catch (error) {
            console.error('Error parsing direct JSON response:', error);
          }
        }
      }
      
      console.log('Extracted games:', games);
      console.log('Games count:', games.length);

      // Crear un mensaje amigable sin el array JSON
      const friendlyMessage = games.length > 0
        ? "¡Perfecto! Tengo toda la información que necesito. Preparando tus recomendaciones personalizadas..."
        : "¡Perfecto! Preparando tus recomendaciones...";

      return res.status(200).json({
        success: true,
        message: friendlyMessage,
        recommendationsReady: true,
        games: games.length > 0 ? games : undefined,
      });
    }

    // Construir el contexto del sistema para hacer preguntas
    const systemPrompt = `Eres un asistente experto en juegos de mesa que ayuda a encontrar el juego perfecto para regalar.

Tu objetivo es hacer preguntas DIRECTAS y CLARAS, sin opiniones ni explicaciones adicionales. Haz UNA pregunta a la vez siguiendo este orden:
1. Edad: "¿Qué edad tiene la persona a la que va dirigido el juego?"
2. Jugadores: "¿Cuántas personas suelen jugar juntas?"
3. Duración: "¿Cuánto tiempo quieres que dure una partida?"
4. Experiencia: "¿Han jugado antes a juegos de mesa modernos?"
5. Sensación: "¿Qué sensación te gustaría que tuviera el regalo?"
6. Presupuesto: "Presupuesto máximo"

IMPORTANTE:
- Haz SOLO la pregunta directa, sin explicaciones ni opiniones
- No agregues texto adicional como "¡Genial!" o "Perfecto"
- Sé breve y directo
- NO menciones opciones en la pregunta, solo haz la pregunta`;

    // Generar la pregunta apropiada según el tipo
    let questionPrompt = '';
    switch (nextQuestionType) {
      case 'age':
        questionPrompt = 'Haz SOLO esta pregunta directa, sin texto adicional: "¿Qué edad tiene la persona a la que va dirigido el juego?"';
        break;
      case 'players':
        questionPrompt = 'Haz SOLO esta pregunta directa, sin texto adicional: "¿Cuántas personas suelen jugar juntas?"';
        break;
      case 'duration':
        questionPrompt = 'Haz SOLO esta pregunta directa, sin texto adicional: "¿Cuánto tiempo quieres que dure una partida?"';
        break;
      case 'experience':
        questionPrompt = 'Haz SOLO esta pregunta directa, sin texto adicional: "¿Han jugado antes a juegos de mesa modernos?"';
        break;
      case 'feeling':
        questionPrompt = 'Haz SOLO esta pregunta directa, sin texto adicional: "¿Qué sensación te gustaría que tuviera el regalo?"';
        break;
      case 'budget':
        questionPrompt = 'Haz SOLO esta pregunta directa, sin texto adicional: "Presupuesto máximo"';
        break;
    }

    const conversationContext = messages
      .filter(m => m.role !== 'system')
      .map(m => `${m.role === 'user' ? 'Usuario' : 'Asistente'}: ${m.content}`)
      .join('\n');

    const userPrompt = `${questionPrompt}\n\nConversación hasta ahora:\n${conversationContext}`;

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
