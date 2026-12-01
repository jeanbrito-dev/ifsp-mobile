import React from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { createURL } from 'expo-linking';
import { useLocalSearchParams, useRouter } from 'expo-router';

import { Header } from '../../src/components/Header';
import { useAuth } from '../../src/contexts/auth-context';
import { EventDetailsScreen } from '../../src/features/events/EventDetailsScreen';
import { useEventComments } from '../../src/features/events/hooks/use-event-comments';
import { useEvent } from '../../src/features/events/hooks/use-events';
import {
  useFavoriteEventIds,
  useToggleFavoriteEvent,
} from '../../src/features/events/hooks/use-favorite-events';

export default function EventDetailsRoute() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();

  const eventQuery = useEvent(id);
  const commentsQuery = useEventComments(id);
  const favoriteIdsQuery = useFavoriteEventIds();
  const toggleFavoriteMutation = useToggleFavoriteEvent();

  const isFavorite = Boolean(id && favoriteIdsQuery.data?.includes(id));

  if (eventQuery.isLoading) {
    return (
      <View style={styles.screen}>
        <Header showSearch={false} />
        <View style={styles.container}>
          <ActivityIndicator size="large" color="#259B4B" />
          <Text style={styles.loadingText}>Carregando evento...</Text>
        </View>
      </View>
    );
  }

  if (eventQuery.isError || !eventQuery.data) {
    return (
      <View style={styles.screen}>
        <Header showSearch={false} />
        <View style={styles.container}>
          <Text style={styles.title}>Não foi possível carregar o evento.</Text>

          <Pressable
            onPress={() => {
              void eventQuery.refetch();
            }}
            style={styles.button}
          >
            <Text style={styles.buttonText}>Tentar novamente</Text>
          </Pressable>

          <Pressable onPress={() => router.back()} style={styles.backButton}>
            <Text style={styles.backButtonText}>Voltar</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <Header showSearch={false} />
      <EventDetailsScreen
        event={eventQuery.data}
        comments={commentsQuery.comments}
        commentsLoading={commentsQuery.isLoading}
        commentsError={
          commentsQuery.isError ? 'Não foi possível carregar os comentários.' : null
        }
        onRetryComments={() => {
          void commentsQuery.refetch();
        }}
        isFavorite={isFavorite}
        currentUser={{
          id: user?.id,
          name: user?.nome ?? 'Usuário',
        }}
        onBack={() => router.back()}
        onToggleFavorite={async () => {
          if (!id) return;
          await toggleFavoriteMutation.mutateAsync(id);
        }}
        onShare={async () => {
          const event = eventQuery.data;
          if (!event) return;

          const eventUrl = createURL(`/eventos/${event.id}`);
          const shareMessage = `${event.title} (${event.dateLabel}) — ${event.institution}\nLocal: ${event.location}\n${eventUrl}`;

          try {
            if (Platform.OS === 'web') {
              if (typeof navigator !== 'undefined' && navigator.share) {
                await navigator.share({
                  title: event.title,
                  text: shareMessage,
                  url: eventUrl,
                });
                return;
              }
              if (typeof navigator !== 'undefined' && navigator.clipboard) {
                await navigator.clipboard.writeText(shareMessage);
                Alert.alert('Link copiado', 'As informações do evento foram copiadas.');
                return;
              }
            }

            await Share.share({
              title: event.title,
              message: shareMessage,
            });
          } catch {
            // compartilhamento cancelado ou indisponível neste dispositivo
          }
        }}
        onSubmitComment={async (message) => {
          await commentsQuery.createComment(message);
        }}
        onEditComment={async (commentId, message) => {
          await commentsQuery.updateComment(commentId, message);
        }}
        onDeleteComment={async (commentId) => {
          await commentsQuery.deleteComment(commentId);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },

  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 24,
  },

  loadingText: {
    marginTop: 12,
    color: '#555555',
    fontSize: 14,
  },

  title: {
    fontSize: 17,
    color: '#333333',
    textAlign: 'center',
  },

  button: {
    backgroundColor: '#259B4B',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    marginTop: 15,
  },

  buttonText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },

  backButton: {
    marginTop: 15,
    padding: 10,
  },

  backButtonText: {
    color: '#259B4B',
  },
});
