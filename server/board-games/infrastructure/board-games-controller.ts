import { NextApiRequest, NextApiResponse } from 'next';
import { getSupabaseAdminClient } from '@server/_shared/infrastructure/supabase-client';
import { BoardGamesService } from '@server/board-games/application/board-games-service';
import { getBoardGamesQuerySchema } from '../domain/board-games-dto';

const buildBoardGamesService = () => {
  const supabaseAdmin = getSupabaseAdminClient();
  return new BoardGamesService(supabaseAdmin);
};

// GET /api/board-games - List board games
export const boardGamesController = async function (
  req: NextApiRequest,
  res: NextApiResponse
) {
  try {
    if (req.method === 'GET') {
      const boardGamesService = buildBoardGamesService();
      
      const validatedQuery = await getBoardGamesQuerySchema.validate(req.query, {
        abortEarly: false,
      });

      const response = await boardGamesService.getAllBoardGames(validatedQuery);

      if (response.error) {
        return res.status(500).json({ error: response.error });
      }

      return res.status(200).json({
        data: response.data,
        totalCount: response.totalCount,
      });
    }

    return res.status(405).json({ message: 'Method not allowed' });
  } catch (error) {
    console.error('Board Games Controller Error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// GET /api/board-games/[id] - Get single board game
export const getBoardGameByIdController = async function (
  req: NextApiRequest,
  res: NextApiResponse
) {
  try {
    if (req.method !== 'GET') {
      return res.status(405).json({ message: 'Method not allowed' });
    }

    const boardGamesService = buildBoardGamesService();
    const id = parseInt(req.query.id as string, 10);

    if (isNaN(id)) {
      return res.status(400).json({ message: 'Invalid ID' });
    }

    const response = await boardGamesService.getBoardGameById(id);

    if (response.error) {
      return res.status(500).json({ error: response.error });
    }

    if (!response.data) {
      return res.status(404).json({ message: 'Board game not found' });
    }

    return res.status(200).json({ data: response.data });
  } catch (error) {
    console.error('Get Board Game Error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

