import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import {
  BoardGamesFilters,
  BoardGamesResponse,
} from '../types/board-games-types';

export const fetchBoardGames = async (
  filters: BoardGamesFilters = {}
): Promise<BoardGamesResponse> => {
  const response = await axios.get('/api/board-games', {
    params: filters,
  });

  if (response.status !== 200) {
    throw new Error('Network response was not ok');
  }

  return response.data;
};

export const useGetBoardGames = (
  filters: BoardGamesFilters = {},
  options?: { enabled?: boolean }
) => {
  return useQuery<BoardGamesResponse>({
    queryKey: ['board-games', filters],
    queryFn: () => fetchBoardGames(filters),
    enabled: options?.enabled ?? true,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

