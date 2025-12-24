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
  nextQuestionType?: 'age' | 'players' | 'experience' | 'feeling' | 'budget' | null;
  recommendationsReady?: boolean;
  games?: string[];
  error?: string;
}

// Mapeo de respuestas a tipos de pregunta
const QUESTION_SEQUENCE: Array<'age' | 'players' | 'experience' | 'feeling' | 'budget'> = [
  'age',
  'players',
  'experience',
  'feeling',
  'budget',
];

const QUESTION_KEYWORDS = {
  age: ['edad', 'años', 'niño', 'niña', 'adulto', 'familia', 'persona'],
  players: ['jugadores', 'personas', 'cuántos', 'cuántas', 'número'],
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
      experience: false,
      feeling: false,
      budget: false,
    };

    // Detectar qué información ya tenemos basándose en las respuestas del usuario
    userMessages.forEach((msg, index) => {
      const content = msg.content.toLowerCase();
      
      // Si es la primera respuesta, probablemente es sobre edad
      if (index === 0) {
        collectedInfo.age = true;
      } else if (index === 1) {
        collectedInfo.players = true;
      } else if (index === 2) {
        collectedInfo.experience = true;
      } else if (index === 3) {
        collectedInfo.feeling = true;
      } else if (index === 4) {
        collectedInfo.budget = true;
      }
    });

    // Determinar la siguiente pregunta
    let nextQuestionType: 'age' | 'players' | 'experience' | 'feeling' | 'budget' | null = null;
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
Responde con un mensaje amigable seguido de un array JSON con nombres de juegos en español.
Formato: "¡Perfecto! Tengo toda la información que necesito. Aquí están tus recomendaciones: [\"Juego1\", \"Juego2\", \"Juego3\"]"
Recomienda entre 5 y 10 juegos de mesa específicos y populares.`;

      const conversationContext = messages
        .filter(m => m.role !== 'system')
        .map(m => `${m.role === 'user' ? 'Usuario' : 'Asistente'}: ${m.content}`)
        .join('\n');

      const userPrompt = `Basándote en esta conversación, genera recomendaciones de juegos de mesa:
${conversationContext}

Responde con un mensaje amigable seguido de un array JSON con nombres de juegos en español.`;

      const aiMessages = [
        { role: 'system' as const, content: systemPrompt },
        { role: 'user' as const, content: userPrompt },
      ];

      const response = await aiService.generate(aiMessages, {
        temperature: 0.7,
        maxTokens: 500,
      });

      const aiResponse = response.content;

      // Extraer el array JSON de juegos
      const jsonMatch = aiResponse.match(/\[.*?\]/);
      let games: string[] = [];
      
      if (jsonMatch) {
        try {
          games = JSON.parse(jsonMatch[0]);
        } catch (error) {
          console.error('Error parsing games:', error);
        }
      }

      return res.status(200).json({
        success: true,
        message: aiResponse,
        recommendationsReady: true,
        games: games.length > 0 ? games : undefined,
      });
    }

    // Construir el contexto del sistema para hacer preguntas
    const systemPrompt = `Eres un asistente experto en juegos de mesa que ayuda a encontrar el juego perfecto para regalar.

Tu objetivo es hacer preguntas naturales y conversacionales para obtener esta información (en este orden):
1. Edad de la persona (2-4 años, 5-7 años, 8-11 años, 12+ años, o familia)
2. Número de jugadores (2, 3-4, 5 o más)
3. Experiencia con juegos de mesa (No/casi nada, Un poco, Sí pero no expertos, Expertos)
4. Sensación deseada (Reírse y pasarlo bien, Jugar todos juntos, Algo tranquilo, Algo diferente)
5. Presupuesto (<20€, 20-30€, 30-45€, Me da igual)

IMPORTANTE:
- Haz UNA pregunta a la vez de forma natural y conversacional
- Sé amigable y entusiasta
- Adapta tu lenguaje al contexto de la conversación
- NO menciones que necesitas información específica, solo haz la pregunta de forma natural`;

    // Generar la pregunta apropiada según el tipo
    let questionPrompt = '';
    switch (nextQuestionType) {
      case 'age':
        questionPrompt = 'Haz una pregunta natural sobre la edad de la persona para la que es el regalo. No menciones opciones específicas, solo pregunta de forma conversacional.';
        break;
      case 'players':
        questionPrompt = 'Haz una pregunta natural sobre cuántas personas suelen jugar juntas. No menciones opciones específicas, solo pregunta de forma conversacional.';
        break;
      case 'experience':
        questionPrompt = 'Haz una pregunta natural sobre si han jugado antes a juegos de mesa modernos. No menciones opciones específicas, solo pregunta de forma conversacional.';
        break;
      case 'feeling':
        questionPrompt = 'Haz una pregunta natural sobre qué tipo de sensación o experiencia quieren tener con el juego. No menciones opciones específicas, solo pregunta de forma conversacional.';
        break;
      case 'budget':
        questionPrompt = 'Haz una pregunta natural sobre el presupuesto disponible para el regalo. No menciones opciones específicas, solo pregunta de forma conversacional.';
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
