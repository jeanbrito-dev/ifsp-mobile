import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  View,
} from 'react-native';

import { Header } from '../../src/components/Header';
import { EventCard } from '../../src/features/events/components/EventCard';
import { useFavoriteEvents } from '../../src/features/events/hooks/use-favorite-events';

export default function FavoritesRoute() {
  const router = useRouter();
  const { favoriteEvents, isLoading, isError, refetch } = useFavoriteEvents();
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await refetch();
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <View className="flex-1 bg-gray-50">
      <Header showSearch={false} />

      <ScrollView
        contentContainerClassName="flex-grow gap-4 p-4 pb-28"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              void handleRefresh();
            }}
            colors={['#005C3B']}
            tintColor="#005C3B"
          />
        }
      >
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center gap-2">
            <Ionicons name="heart" size={22} color="#E53935" />
            <Text accessibilityRole="header" className="text-xl font-bold text-gray-900">
              Favoritos
            </Text>
          </View>

          <View className="rounded-full bg-emerald-50 px-3 py-1">
            <Text className="text-xs font-semibold text-brand">
              {favoriteEvents.length}{' '}
              {favoriteEvents.length === 1 ? 'evento' : 'eventos'}
            </Text>
          </View>
        </View>

        {isLoading ? (
          <View className="flex-1 items-center justify-center py-16">
            <ActivityIndicator size="large" color="#005C3B" />
            <Text className="mt-3 text-sm text-gray-500">
              Carregando seus favoritos...
            </Text>
          </View>
        ) : isError ? (
          <View className="flex-1 items-center justify-center gap-3 rounded-2xl border border-gray-200 bg-white p-6">
            <Ionicons name="alert-circle-outline" size={36} color="#B91C1C" />
            <Text className="text-center text-base font-semibold text-gray-900">
              Não foi possível carregar os favoritos
            </Text>
            <Text className="text-center text-sm text-gray-500">
              Verifique sua conexão e tente novamente.
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                void refetch();
              }}
              className="mt-1 min-h-11 items-center justify-center rounded-xl bg-brand px-5 active:opacity-80"
            >
              <Text className="text-sm font-semibold text-white">Tentar novamente</Text>
            </Pressable>
          </View>
        ) : favoriteEvents.length === 0 ? (
          <View className="flex-1 items-center justify-center gap-3 rounded-2xl border border-gray-200 bg-white p-6">
            <View className="h-16 w-16 items-center justify-center rounded-full bg-red-50">
              <Ionicons name="heart-outline" size={32} color="#E53935" />
            </View>
            <Text className="text-center text-lg font-bold text-gray-900">
              Nenhum evento favoritado
            </Text>
            <Text className="text-center text-sm text-gray-500">
              Toque no coração dentro de um evento para salvá-lo aqui e acessar
              rapidamente quando quiser.
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push('/(tabs)/explore' as any)}
              className="mt-2 min-h-11 items-center justify-center rounded-xl bg-brand px-5 active:opacity-80"
            >
              <Text className="text-sm font-semibold text-white">Explorar eventos</Text>
            </Pressable>
          </View>
        ) : (
          <View className="flex-row flex-wrap justify-between">
            {favoriteEvents.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                onPress={(eventId) => router.push(`/eventos/${eventId}` as any)}
              />
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}
