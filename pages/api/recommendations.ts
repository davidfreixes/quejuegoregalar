/**
 * API Route para obtener recomendaciones de juegos
 */

import type { NextApiRequest, NextApiResponse } from 'next';
import { getNvidiaAIService } from '@server/ai/nvidia-service';

export interface RecommendationRequest {
  age: string;
  players: string;
  experience: string;
  feeling: string;
  budget: string;
}

export interface RecommendationResponse {
  success: boolean;
  games?: string[];
  error?: string;
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<RecommendationResponse>
) {
  if (req.method !== 'POST') {
    return res
      .status(405)
      .json({ success: false, error: 'Method not allowed' });
  }

  try {
    const { age, players, experience, feeling, budget } =
      req.body as RecommendationRequest;

    // Validar que todos los campos estén presentes
    if (!age || !players || !experience || !feeling || !budget) {
      return res.status(400).json({
        success: false,
        error: 'Todos los campos son requeridos',
      });
    }

    const aiService = getNvidiaAIService();
    const recommendationsText = await aiService.generateGameRecommendations({
      age,
      players,
      experience,
      feeling,
      budget,
    });

    // Parsear la respuesta JSON
    let games: string[];
    try {
      games = aiService.parseJSONResponse<string[]>(recommendationsText);
    } catch (parseError) {
      console.error('Error parsing AI response:', parseError);
      console.error('Raw response:', recommendationsText);
      return res.status(500).json({
        success: false,
        error: 'Error al procesar las recomendaciones',
      });
    }

    return res.status(200).json({
      success: true,
      games,
    });
  } catch (error) {
    console.error('Error generating recommendations:', error);
    return res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Error desconocido',
    });
  }
}
