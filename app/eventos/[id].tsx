import React, { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';

import { Header } from '../../src/components/Header';
import { useAuth } from '../../src/contexts/auth-context';
import { EventDetailsScreen } from '../../src/features/events/EventDetailsScreen';
import { useEventComments } from '../../src/features/events/hooks/use-event-comments';
import { useEvent } from '../../src/features/events/hooks/use-events';

export default function EventDetailsRoute() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();

  const [isFavorite, setIsFavorite] = useState(false);

  const eventQuery = useEvent(id);
  const commentsQuery = useEventComments(id);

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
        onToggleFavorite={() => {
          setIsFavorite((previous) => !previous);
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
