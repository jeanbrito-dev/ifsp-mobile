import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '../../src/components/ui/button';
import { Input } from '../../src/components/ui/input';
import { InstituicaoCard } from '../../src/features/instituicoes/components/instituicao-card';
import { useInstituicoes } from '../../src/features/instituicoes/hooks/use-instituicoes';

export default function InstituicoesScreen() {
  const router = useRouter();
  const [busca, setBusca] = useState('');
  const {
    data: instituicoes,
    isLoading,
    isRefetching,
    refetch,
    isError,
  } = useInstituicoes();

  const filteredInstituicoes = (instituicoes || []).filter((inst) => {
    if (!busca.trim()) return true;
    const termo = busca.toLowerCase();
    return (
      inst.nome.toLowerCase().includes(termo) ||
      inst.slug.toLowerCase().includes(termo) ||
      inst.descricao?.toLowerCase().includes(termo)
    );
  });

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

        <Text className="text-lg font-bold text-neutral-900">Instituições</Text>
        <View className="w-16" />
      </View>

      {/* Busca e Resumo */}
      <View className="border-b border-neutral-200 bg-white px-4 pb-3 pt-4">
        <Input
          placeholder="Buscar campus ou instituição..."
          value={busca}
          onChangeText={setBusca}
          leftIcon={<Ionicons name="search" size={18} color="#9CA3AF" />}
          containerClassName="mb-0"
        />

        <View className="mt-2.5 flex-row items-center justify-between">
          <Text className="text-xs font-medium text-neutral-500">
            {filteredInstituicoes.length}{' '}
            {filteredInstituicoes.length === 1
              ? 'instituição disponível'
              : 'instituições disponíveis'}
          </Text>
        </View>
      </View>

      {/* Conteúdo Principal */}
      {isLoading ? (
        <View className="flex-1 items-center justify-center p-6">
          <ActivityIndicator size="large" color="#005C3B" />
          <Text className="mt-2 text-sm text-neutral-500">
            Carregando instituições...
          </Text>
        </View>
      ) : isError ? (
        <View className="flex-1 items-center justify-center p-6">
          <Ionicons name="alert-circle-outline" size={44} color="#DC2626" />
          <Text className="mt-2 text-center text-base font-bold text-neutral-800">
            Erro ao carregar instituições
          </Text>
          <Text className="mb-4 mt-1 text-center text-xs text-neutral-500">
            Não foi possível comunicar com a API.
          </Text>
          <Button
            title="Tentar novamente"
            variant="outline"
            size="sm"
            onPress={() => refetch()}
          />
        </View>
      ) : filteredInstituicoes.length === 0 ? (
        <View className="flex-1 items-center justify-center p-6">
          <View className="mb-3 h-16 w-16 items-center justify-center rounded-2xl bg-neutral-100">
            <Ionicons name="business-outline" size={32} color="#9CA3AF" />
          </View>
          <Text className="text-center text-lg font-bold text-neutral-800">
            Nenhuma instituição encontrada
          </Text>
          <Text className="mb-5 mt-1 max-w-xs text-center text-xs leading-relaxed text-neutral-500">
            {busca.trim()
              ? 'Nenhum resultado corresponde à sua pesquisa. Tente outros termos.'
              : 'Nenhuma instituição cadastrada no momento.'}
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredInstituicoes}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 16, gap: 14, paddingBottom: 36 }}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={refetch}
              colors={['#005C3B']}
            />
          }
          renderItem={({ item, index }) => (
            <Animated.View
              entering={FadeInDown.delay(Math.min(index * 60, 300)).duration(300)}
            >
              <InstituicaoCard
                instituicao={item}
                onPress={() => router.push(`/instituicoes/${item.id}` as any)}
              />
            </Animated.View>
          )}
        />
      )}
    </SafeAreaView>
  );
}
