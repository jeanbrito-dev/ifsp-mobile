import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';

import { Header } from '../../src/components/Header';
import { useAuth } from '../../src/contexts/auth-context';
import { EventCard } from '../../src/features/events/components/EventCard';
import { useFavoriteEvents } from '../../src/features/events/hooks/use-favorite-events';
import { resolveAssetUrl } from '../../src/services/api/asset-url';

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);

  if (parts.length === 0) return '?';

  const last = parts.length > 1 ? parts[parts.length - 1].charAt(0) : '';

  return (parts[0].charAt(0) + last).toUpperCase();
}

function formatCreatedAt(dateString?: string): string | null {
  if (!dateString) return null;

  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return null;

  return date.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-row items-center justify-between gap-3 border-b border-gray-100 py-2.5 last:border-b-0">
      <Text className="text-sm text-gray-500">{label}</Text>
      <Text className="flex-1 text-right text-sm font-medium text-gray-900" numberOfLines={1}>
        {value}
      </Text>
    </View>
  );
}

export default function ProfileRoute() {
  const router = useRouter();
  const { user, isLoading } = useAuth();
  const {
    favoriteEvents,
    isLoading: favoritesLoading,
    isError: favoritesError,
    refetch: refetchFavorites,
  } = useFavoriteEvents();

  if (isLoading || !user) {
    return (
      <View className="flex-1 bg-gray-50">
        <Header showSearch={false} />
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#005C3B" />
        </View>
      </View>
    );
  }

  const avatarUrl = resolveAssetUrl(user.fotoUrl);
  const memberSince = formatCreatedAt(user.criadoEm);
  const roleLabel = user.cargo === 'ADMIN' ? 'Administrador' : 'Usuário';

  return (
    <View className="flex-1 bg-gray-50">
      <Header showSearch={false} />

      <ScrollView contentContainerClassName="gap-4 p-4 pb-28">
        {/* Cabeçalho do perfil com foto, informações e botão para configurações */}
        <View className="items-center gap-3 rounded-2xl border border-gray-200 bg-white p-5">
          {avatarUrl ? (
            <Image
              source={{ uri: avatarUrl }}
              accessibilityLabel={`Foto de perfil de ${user.nome}`}
              contentFit="cover"
              style={{ width: 96, height: 96, borderRadius: 48 }}
            />
          ) : (
            <View
              accessible
              accessibilityLabel={`Avatar de ${user.nome}`}
              className="h-24 w-24 items-center justify-center rounded-full bg-brand"
            >
              <Text className="text-3xl font-bold text-white">
                {getInitials(user.nome)}
              </Text>
            </View>
          )}

          <View className="items-center gap-1">
            <Text accessibilityRole="header" className="text-center text-xl font-bold text-gray-900">
              {user.nome}
            </Text>
            <Text className="text-center text-base text-gray-500">{user.email}</Text>
          </View>

          <View className="rounded-full bg-[#F9C800] px-3 py-0.5">
            <Text className="text-xs font-bold uppercase text-neutral-900">
              {roleLabel}
            </Text>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Ir para configurações"
            onPress={() => router.push('/settings' as any)}
            className="mt-1 min-h-11 w-full flex-row items-center justify-center gap-2 rounded-xl border border-brand bg-white px-4 active:opacity-80"
          >
            <Ionicons name="settings-outline" size={18} color="#005C3B" />
            <Text className="text-base font-semibold text-brand">Configurações</Text>
          </Pressable>
        </View>

        {/* Informações da conta */}
        <View className="rounded-2xl border border-gray-200 bg-white p-4">
          <Text accessibilityRole="header" className="mb-2 text-lg font-bold text-brand">
            Informações da conta
          </Text>

          <InfoRow label="Nome" value={user.nome} />
          <InfoRow label="E-mail" value={user.email} />
          <InfoRow label="Perfil" value={roleLabel} />
          {memberSince ? <InfoRow label="Membro desde" value={memberSince} /> : null}
        </View>

        {/* Eventos favoritos */}
        <View className="gap-3 rounded-2xl border border-gray-200 bg-white p-4">
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center gap-2">
              <Ionicons name="heart" size={20} color="#E53935" />
              <Text accessibilityRole="header" className="text-lg font-bold text-brand">
                Eventos favoritos
              </Text>
            </View>

            <View className="rounded-full bg-gray-100 px-2.5 py-0.5">
              <Text className="text-xs font-semibold text-gray-700">
                {favoriteEvents.length}
              </Text>
            </View>
          </View>

          {favoritesLoading ? (
            <View className="items-center py-6">
              <ActivityIndicator size="small" color="#005C3B" />
              <Text className="mt-2 text-sm text-gray-500">
                Carregando eventos favoritos...
              </Text>
            </View>
          ) : favoritesError ? (
            <View className="items-center gap-3 py-4">
              <Text className="text-center text-sm text-gray-600">
                Não foi possível carregar seus eventos favoritos.
              </Text>
              <Pressable
                accessibilityRole="button"
                onPress={() => {
                  void refetchFavorites();
                }}
                className="min-h-10 items-center justify-center rounded-xl bg-brand px-4 active:opacity-80"
              >
                <Text className="text-sm font-semibold text-white">Tentar novamente</Text>
              </Pressable>
            </View>
          ) : favoriteEvents.length === 0 ? (
            <View className="items-center gap-3 py-4">
              <Ionicons name="heart-outline" size={32} color="#9CA3AF" />
              <Text className="text-center text-sm text-gray-600">
                Você ainda não favoritou nenhum evento.
              </Text>
              <Pressable
                accessibilityRole="button"
                onPress={() => router.push('/(tabs)/explore' as any)}
                className="min-h-10 items-center justify-center rounded-xl border border-brand bg-white px-4 active:opacity-80"
              >
                <Text className="text-sm font-semibold text-brand">Explorar eventos</Text>
              </Pressable>
            </View>
          ) : (
            <View className="flex-row flex-wrap justify-between pt-1">
              {favoriteEvents.map((event) => (
                <EventCard
                  key={event.id}
                  event={event}
                  onPress={(eventId) => router.push(`/eventos/${eventId}` as any)}
                />
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}
