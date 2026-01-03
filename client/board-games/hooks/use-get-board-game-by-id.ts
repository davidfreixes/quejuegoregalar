import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { BoardGame } from '../types/board-games-types';

export const fetchBoardGame = async (id: number): Promise<BoardGame> => {
  const response = await axios.get(`/api/board-games/${id}`);

  if (response.status !== 200) {
    throw new Error('Network response was not ok');
  }

  return response.data.data;
};

export const useGetBoardGame = (id: number) => {
  return useQuery<BoardGame>({
    queryKey: ['board-game', id],
    queryFn: () => fetchBoardGame(id),
    enabled: !!id,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};
