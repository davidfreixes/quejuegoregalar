/**
 * API para obtener información de un juego de mesa generada por IA
 */

import type { NextApiRequest, NextApiResponse } from 'next';
import { getNvidiaAIService } from '@server/ai/nvidia-service';
import { enforceRateLimit } from '@lib/rate-limit';

export const config = {
  api: {
    bodyParser: { sizeLimit: '4kb' },
  },
};

// `name` se interpola en el prompt, así que además del límite de peticiones
// acotamos su longitud: ningún juego de mesa necesita más que esto.
const MAX_NAME_LENGTH = 120;

export interface GameInfoRequest {
  name: string;
  id?: number;
}

export interface GameInfoResponse {
  success: boolean;
  info?: string;
  error?: string;
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<GameInfoResponse>
) {
  if (req.method !== 'POST') {
    return res
      .status(405)
      .json({ success: false, error: 'Method not allowed' });
  }

  if (
    !enforceRateLimit(req, res, {
      name: 'game-info',
      limit: 10,
      windowMs: 60_000,
    })
  ) {
    return;
  }

  try {
    const { name } = req.body as GameInfoRequest;

    if (!name || typeof name !== 'string') {
      return res.status(400).json({
        success: false,
        error: 'El nombre del juego es requerido',
      });
    }

    if (name.length > MAX_NAME_LENGTH) {
      return res.status(400).json({
        success: false,
        error: 'El nombre del juego es demasiado largo',
      });
    }

    const aiService = getNvidiaAIService();
    const messages = [
      {
        role: 'system' as const,
        content: `Eres un experto en juegos de mesa. Tu tarea es dar información breve y útil sobre el juego que te indiquen.
Responde en 1-3 párrafos cortos, en español. Incluye:
- Breve descripción del juego y su temática
- Mecánicas principales
- Para quién es ideal (edad, número de jugadores aproximado)
- Por qué destaca o qué lo hace especial
Sé conciso y ameno. No uses formato de lista si no es necesario.
Escribe el nombre del juego sin comillas (nunca uses "" ni comillas alrededor del nombre).`,
      },
      {
        role: 'user' as const,
        content: `Dame información breve sobre el juego de mesa "${name}".`,
      },
    ];

    const response = await aiService.generate(messages, {
      temperature: 0.7,
      maxTokens: 400,
    });

    return res.status(200).json({
      success: true,
      info: response.content?.trim() || 'No hay información disponible.',
    });
  } catch (error) {
    console.error('Error fetching game info:', error);
    return res.status(500).json({
      success: false,
      // Sin error.message: podía contener el mensaje de error de la API de NVIDIA.
      error: 'No se pudo cargar la información. Inténtalo más tarde.',
    });
  }
}
