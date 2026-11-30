import { useRouter } from 'expo-router';
import React, { useMemo } from 'react';

import { ExploreScreen } from '../../src/features/events/ExploreScreen';
import { useEvents } from '../../src/features/events/hooks/use-events';

export default function ExploreRoute() {
  const router = useRouter();
  const eventsQuery = useEvents();

  const events = useMemo(() => eventsQuery.data ?? [], [eventsQuery.data]);

  const institutions = useMemo(() => {
    const unique = new Set(events.map((e) => e.institution).filter(Boolean));
    return Array.from(unique);
  }, [events]);

  return (
    <ExploreScreen
      events={events}
      institutions={institutions}
      loading={eventsQuery.isLoading}
      errorMessage={eventsQuery.isError ? 'Verifique sua conexão com o servidor.' : null}
      onRetry={() => {
        void eventsQuery.refetch();
      }}
      onOpenEvent={(eventId) => {
        router.push({
          pathname: '/eventos/[id]',
          params: { id: eventId },
        } as any);
      }}
    />
  );
}
