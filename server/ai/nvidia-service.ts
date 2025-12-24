/**
 * NVIDIA AI Service - Servicio para obtener recomendaciones de juegos usando NVIDIA API
 */

import { ENV_CONFIG } from '@lib/env.config';

export interface AIMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface AIResponse {
  content: string;
  usage?: {
    prompt_tokens?: number;
    completion_tokens?: number;
    total_tokens?: number;
  };
}

export interface GameRecommendationRequest {
  age: string;
  players: string;
  experience: string;
  feeling: string;
  budget: string;
}

export class NvidiaAIService {
  private apiKey: string;
  private model: string;
  private baseUrl = 'https://integrate.api.nvidia.com/v1/chat/completions';

  constructor() {
    if (!ENV_CONFIG.NVIDIA_API_KEY) {
      throw new Error('NVIDIA_API_KEY no está configurada');
    }
    this.apiKey = ENV_CONFIG.NVIDIA_API_KEY;
    this.model = ENV_CONFIG.AI_MODEL || 'meta/llama-3.1-8b-instruct';
  }

  /**
   * Genera recomendaciones de juegos basadas en las respuestas del usuario
   */
  async generateGameRecommendations(
    request: GameRecommendationRequest
  ): Promise<string> {
    const systemPrompt = `Eres un experto en juegos de mesa que ayuda a encontrar el juego perfecto para regalar.
Debes analizar las respuestas del usuario y recomendar juegos de mesa específicos que cumplan con sus criterios.
Responde SOLO con un array JSON de nombres de juegos (en español), sin explicaciones adicionales.
Ejemplo de formato: ["Catan", "Ticket to Ride", "Azul", "Codenames", "Wingspan"]`;

    const userPrompt = `Necesito recomendaciones de juegos de mesa para regalar con estas características:
- Edad: ${request.age}
- Número de jugadores: ${request.players}
- Experiencia con juegos de mesa: ${request.experience}
- Sensación deseada: ${request.feeling}
- Presupuesto: ${request.budget}

Por favor, recomienda entre 5 y 10 juegos de mesa específicos que cumplan estos criterios.
Responde SOLO con un array JSON de nombres de juegos en español, sin explicaciones adicionales.`;

    const messages: AIMessage[] = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ];

    const response = await this.generate(messages, {
      temperature: 0.7,
      maxTokens: 500,
    });

    return response.content;
  }

  /**
   * Genera respuesta usando NVIDIA API
   */
  async generate(
    messages: AIMessage[],
    options?: {
      temperature?: number;
      maxTokens?: number;
    }
  ): Promise<AIResponse> {
    const response = await fetch(this.baseUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model: this.model,
        messages: messages.map((msg) => ({
          role: msg.role,
          content: msg.content,
        })),
        temperature: options?.temperature ?? 0.7,
        max_tokens: options?.maxTokens ?? 1000,
      }),
    });

    if (!response.ok) {
      const error = await response
        .json()
        .catch(() => ({ error: { message: response.statusText } }));
      throw new Error(
        `NVIDIA API error: ${error.error?.message || response.statusText}`
      );
    }

    const data = await response.json();
    return {
      content: data.choices[0]?.message?.content || '',
      usage: data.usage,
    };
  }

  /**
   * Parsea la respuesta JSON de la IA
   */
  parseJSONResponse<T>(content: string): T {
    // Intenta extraer JSON de bloques de código markdown
    const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[1]) as T;
    }

    // Intenta encontrar JSON en el contenido
    const jsonStart = content.indexOf('[');
    const jsonEnd = content.lastIndexOf(']') + 1;
    if (jsonStart !== -1 && jsonEnd > jsonStart) {
      return JSON.parse(content.substring(jsonStart, jsonEnd)) as T;
    }

    // Intenta parsear directamente
    return JSON.parse(content) as T;
  }
}

/**
 * Obtiene instancia del servicio NVIDIA AI
 */
export function getNvidiaAIService(): NvidiaAIService {
  return new NvidiaAIService();
}

