import { NextApiRequest, NextApiResponse } from 'next';
import { getTopsData, type TopBoardGame, type TopsResponse } from '@server/board-games/get-tops-data';

export type { TopBoardGame, TopsResponse };

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<TopsResponse>
) {
  if (req.method !== 'GET') {
    return res.status(405).json({ success: false, error: 'Method not allowed' });
  }

  const limit = parseInt((req.query.limit as string) || '10', 10);
  const data = await getTopsData(limit);

  if (!data.success) {
    return res.status(500).json(data);
  }

  return res.status(200).json(data);
}
