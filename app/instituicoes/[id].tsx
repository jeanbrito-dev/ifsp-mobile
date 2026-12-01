import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useMemo } from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { EventCard } from '../../src/features/events/components/EventCard';
import { useEvents } from '../../src/features/events/hooks/use-events';
import { useInstituicao } from '../../src/features/instituicoes/hooks/use-instituicoes';
import { resolveAssetUrl } from '../../src/services/api/asset-url';

function getInitials(nome?: string): string {
  if (!nome || !nome.trim()) return 'IF';
  const words = nome.trim().split(/\s+/).filter(Boolean);
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0].charAt(0) + words[words.length - 1].charAt(0)).toUpperCase();
}

export default function InstituicaoDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  const instituicaoQuery = useInstituicao(id ?? '');
  const eventsQuery = useEvents();

  const instituicao = instituicaoQuery.data;

  const institutionEvents = useMemo(() => {
    if (!instituicao) return [];
    const allEvents = eventsQuery.data ?? [];
    return allEvents.filter(
      (event) =>
        event.institution.trim().toLowerCase() ===
        instituicao.nome.trim().toLowerCase(),
    );
  }, [eventsQuery.data, instituicao]);

  const handleRefresh = async () => {
    await Promise.all([instituicaoQuery.refetch(), eventsQuery.refetch()]);
  };

  if (instituicaoQuery.isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-neutral-50" edges={['top', 'left', 'right']}>
        <View className="flex-row items-center border-b border-neutral-200 bg-white px-4 py-3.5">
          <TouchableOpacity
            onPress={() => router.back()}
            className="flex-row items-center rounded-lg p-1"
          >
            <Ionicons name="arrow-back" size={22} color="#1F2937" />
            <Text className="ml-1.5 text-base font-medium text-neutral-800">Voltar</Text>
          </TouchableOpacity>
        </View>
        <View className="flex-1 items-center justify-center p-6">
          <ActivityIndicator size="large" color="#005C3B" />
          <Text className="mt-2 text-sm text-neutral-500">Carregando instituição...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (instituicaoQuery.isError || !instituicao) {
    return (
      <SafeAreaView className="flex-1 bg-neutral-50" edges={['top', 'left', 'right']}>
        <View className="flex-row items-center border-b border-neutral-200 bg-white px-4 py-3.5">
          <TouchableOpacity
            onPress={() => router.back()}
            className="flex-row items-center rounded-lg p-1"
          >
            <Ionicons name="arrow-back" size={22} color="#1F2937" />
            <Text className="ml-1.5 text-base font-medium text-neutral-800">Voltar</Text>
          </TouchableOpacity>
        </View>
        <View className="flex-1 items-center justify-center p-6">
          <Ionicons name="alert-circle-outline" size={44} color="#DC2626" />
          <Text className="mt-2 text-center text-base font-bold text-neutral-800">
            Não foi possível carregar a instituição
          </Text>
          <Pressable
            onPress={() => {
              void instituicaoQuery.refetch();
            }}
            className="mt-4 min-h-11 items-center justify-center rounded-xl bg-[#005C3B] px-5"
          >
            <Text className="text-sm font-semibold text-white">Tentar novamente</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const coverUrl = resolveAssetUrl(instituicao.logoUrl);

  return (
    <SafeAreaView className="flex-1 bg-neutral-50" edges={['top', 'left', 'right']}>
      {/* Top Bar */}
      <View className="flex-row items-center justify-between border-b border-neutral-200 bg-white px-4 py-3.5">
        <TouchableOpacity
          onPress={() => router.back()}
          className="flex-row items-center rounded-lg p-1"
          accessibilityRole="button"
          accessibilityLabel="Voltar"
        >
          <Ionicons name="arrow-back" size={22} color="#1F2937" />
          <Text className="ml-1.5 text-base font-medium text-neutral-800">Voltar</Text>
        </TouchableOpacity>

        <Text className="flex-1 text-center text-base font-bold text-neutral-900" numberOfLines={1}>
          {instituicao.nome}
        </Text>

        <View className="w-14" />
      </View>

      <ScrollView
        contentContainerClassName="gap-4 pb-10"
        refreshControl={
          <RefreshControl
            refreshing={instituicaoQuery.isRefetching || eventsQuery.isRefetching}
            onRefresh={() => {
              void handleRefresh();
            }}
            colors={['#005C3B']}
          />
        }
      >
        {/* Capa da instituição */}
        <View className="h-44 w-full bg-[#005C3B]">
          {coverUrl ? (
            <Image
              source={{ uri: coverUrl }}
              style={{ width: '100%', height: '100%' }}
              contentFit="cover"
              transition={250}
            />
          ) : (
            <View className="flex-1 items-center justify-center">
              <Text className="text-4xl font-bold tracking-wider text-white">
                {getInitials(instituicao.nome)}
              </Text>
            </View>
          )}
        </View>

        <View className="gap-4 px-4">
          {/* Informações da instituição */}
          <Animated.View
            entering={FadeInDown.duration(280)}
            className="-mt-8 gap-3 rounded-2xl border border-neutral-200 bg-white p-4"
            style={{
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 3 },
              shadowOpacity: 0.06,
              shadowRadius: 10,
              elevation: 3,
            }}
          >
            <View className="flex-row items-start justify-between gap-3">
              <Text accessibilityRole="header" className="flex-1 text-xl font-bold text-neutral-900">
                {instituicao.nome}
              </Text>

              <View className="rounded-full bg-emerald-50 px-3 py-1">
                <Text className="text-xs font-bold text-[#005C3B]">
                  {institutionEvents.length}{' '}
                  {institutionEvents.length === 1 ? 'evento' : 'eventos'}
                </Text>
              </View>
            </View>

            {instituicao.descricao ? (
              <Text className="text-sm leading-relaxed text-neutral-600">
                {instituicao.descricao}
              </Text>
            ) : (
              <Text className="text-sm italic text-neutral-400">
                Sem descrição informada para esta instituição.
              </Text>
            )}

            <View className="flex-row items-center gap-2 border-t border-neutral-100 pt-3">
              <Ionicons name="business-outline" size={16} color="#005C3B" />
              <Text className="text-xs font-medium text-neutral-500">
                Identificador: {instituicao.slug}
              </Text>
            </View>
          </Animated.View>

          {/* Eventos próprios da instituição */}
          <View className="gap-3 rounded-2xl border border-neutral-200 bg-white p-4">
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center gap-2">
                <Ionicons name="calendar" size={20} color="#005C3B" />
                <Text accessibilityRole="header" className="text-lg font-bold text-neutral-900">
                  Eventos da instituição
                </Text>
              </View>
            </View>

            {eventsQuery.isLoading ? (
              <View className="items-center py-6">
                <ActivityIndicator size="small" color="#005C3B" />
                <Text className="mt-2 text-sm text-neutral-500">
                  Carregando eventos...
                </Text>
              </View>
            ) : institutionEvents.length === 0 ? (
              <View className="items-center gap-2 py-6">
                <Ionicons name="calendar-outline" size={32} color="#9CA3AF" />
                <Text className="text-center text-sm text-neutral-500">
                  Nenhum evento publicado por esta instituição no momento.
                </Text>
              </View>
            ) : (
              <View className="flex-row flex-wrap justify-between pt-1">
                {institutionEvents.map((event) => (
                  <EventCard
                    key={event.id}
                    event={event}
                    onPress={(eventId) => router.push(`/eventos/${eventId}` as any)}
                  />
                ))}
              </View>
            )}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
