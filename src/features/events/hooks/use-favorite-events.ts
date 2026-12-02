import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useMemo } from 'react';

import { useAuth } from '../../../contexts/auth-context';
import { favoritesStorage } from '../../../services/storage/favorites-storage';
import { useEvents } from './use-events';

function getFavoritesQueryKey(userId?: string | null) {
  return ['events', 'favorites', userId ?? 'guest'] as const;
}

export function useFavoriteEventIds() {
  const { user } = useAuth();
  const userId = user?.id ?? null;

  return useQuery({
    queryKey: getFavoritesQueryKey(userId),
    queryFn: () => favoritesStorage.getFavoriteIds(userId),
  });
}

export function useToggleFavoriteEvent() {
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (eventId: string) => favoritesStorage.toggleFavoriteId(eventId, userId),
    onSuccess: (nextIds) => {
      queryClient.setQueryData(getFavoritesQueryKey(userId), nextIds);
    },
  });
}

export function useFavoriteEvents() {
  const favoriteIdsQuery = useFavoriteEventIds();
  const eventsQuery = useEvents();

  const favoriteEvents = useMemo(() => {
    const ids = new Set(favoriteIdsQuery.data ?? []);
    const allEvents = eventsQuery.data ?? [];
    return allEvents.filter((event) => ids.has(event.id));
  }, [favoriteIdsQuery.data, eventsQuery.data]);

  return {
    favoriteEvents,
    favoriteIds: favoriteIdsQuery.data ?? [],
    isLoading: favoriteIdsQuery.isLoading || eventsQuery.isLoading,
    isError: favoriteIdsQuery.isError || eventsQuery.isError,
    refetch: async () => {
      await Promise.all([favoriteIdsQuery.refetch(), eventsQuery.refetch()]);
    },
  };
}
