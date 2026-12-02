import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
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

import { useEvents } from '../src/features/events/hooks/use-events';

interface NotificationItem {
  id: string;
  title: string;
  description: string;
  timeLabel: string;
  icon: React.ComponentProps<typeof Ionicons>['name'];
  iconColor: string;
  iconBg: string;
  route?: string;
}

export default function NotificationsScreen() {
  const router = useRouter();
  const { data: events = [], isLoading, isRefetching, refetch } = useEvents();
  const [readIds, setReadIds] = useState<string[]>([]);

  const notifications = useMemo<NotificationItem[]>(() => {
    const eventNotifications: NotificationItem[] = events.slice(0, 6).map((event) => ({
      id: `event-${event.id}`,
      title: `Novo evento: ${event.title}`,
      description: `${event.institution} • ${event.category} (${event.dateLabel})`,
      timeLabel: event.dateLabel,
      icon: 'calendar-outline',
      iconColor: '#005C3B',
      iconBg: 'bg-emerald-50',
      route: `/eventos/${event.id}`,
    }));

    return [
      ...eventNotifications,
      {
        id: 'panorama-calendar',
        title: 'Calendário acadêmico atualizado',
        description: 'Confira as datas oficiais e próximos períodos no Panorama IFSP.',
        timeLabel: 'Hoje',
        icon: 'school-outline',
        iconColor: '#2563EB',
        iconBg: 'bg-blue-50',
        route: '/panorama/calendario',
      },
      {
        id: 'panorama-documents',
        title: 'Editais e documentos disponíveis',
        description: 'Acesse os últimos editais publicados na seção Panorama IFSP.',
        timeLabel: 'Recente',
        icon: 'document-text-outline',
        iconColor: '#D97706',
        iconBg: 'bg-amber-50',
        route: '/panorama/documentos',
      },
    ];
  }, [events]);

  const unreadCount = notifications.filter((item) => !readIds.includes(item.id)).length;

  const markAsRead = (id: string) => {
    setReadIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const markAllAsRead = () => {
    setReadIds(notifications.map((item) => item.id));
  };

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

        <Text className="text-lg font-bold text-neutral-900">Notificações</Text>

        {unreadCount > 0 ? (
          <Pressable onPress={markAllAsRead} hitSlop={8}>
            <Text className="text-xs font-semibold text-[#005C3B]">Marcar lidas</Text>
          </Pressable>
        ) : (
          <View className="w-16" />
        )}
      </View>

      <ScrollView
        contentContainerClassName="gap-3 p-4 pb-10"
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={() => {
              void refetch();
            }}
            colors={['#005C3B']}
          />
        }
      >
        <View className="flex-row items-center justify-between px-1">
          <Text className="text-xs font-medium text-neutral-500">
            {unreadCount > 0
              ? `${unreadCount} ${unreadCount === 1 ? 'não lida' : 'não lidas'}`
              : 'Todas as notificações foram lidas'}
          </Text>
        </View>

        {isLoading ? (
          <View className="items-center py-12">
            <ActivityIndicator size="large" color="#005C3B" />
            <Text className="mt-2 text-sm text-neutral-500">
              Carregando notificações...
            </Text>
          </View>
        ) : notifications.length === 0 ? (
          <View className="items-center gap-3 rounded-2xl border border-neutral-200 bg-white p-8">
            <Ionicons name="notifications-off-outline" size={36} color="#9CA3AF" />
            <Text className="text-base font-bold text-neutral-800">
              Nenhuma notificação por enquanto
            </Text>
            <Text className="text-center text-sm text-neutral-500">
              Novos eventos e avisos do IFSP aparecerão aqui.
            </Text>
          </View>
        ) : (
          notifications.map((item, index) => {
            const isRead = readIds.includes(item.id);

            return (
              <Animated.View
                key={item.id}
                entering={FadeInDown.delay(Math.min(index * 45, 250)).duration(260)}
              >
                <Pressable
                  accessibilityRole="button"
                  onPress={() => {
                    markAsRead(item.id);
                    if (item.route) {
                      router.push(item.route as any);
                    }
                  }}
                  className={`flex-row items-start gap-3 rounded-2xl border p-4 active:opacity-80 ${
                    isRead
                      ? 'border-neutral-200 bg-white'
                      : 'border-emerald-200 bg-emerald-50/40'
                  }`}
                >
                  <View
                    className={`h-11 w-11 items-center justify-center rounded-xl ${item.iconBg}`}
                  >
                    <Ionicons name={item.icon} size={22} color={item.iconColor} />
                  </View>

                  <View className="flex-1 gap-1">
                    <View className="flex-row items-start justify-between gap-2">
                      <Text
                        className={`flex-1 text-sm ${
                          isRead ? 'font-semibold text-neutral-800' : 'font-bold text-neutral-900'
                        }`}
                        numberOfLines={2}
                      >
                        {item.title}
                      </Text>

                      {!isRead ? (
                        <View className="mt-1.5 h-2.5 w-2.5 rounded-full bg-[#005C3B]" />
                      ) : null}
                    </View>

                    <Text className="text-xs leading-relaxed text-neutral-600" numberOfLines={2}>
                      {item.description}
                    </Text>

                    <Text className="mt-0.5 text-[11px] font-medium text-neutral-400">
                      {item.timeLabel}
                    </Text>
                  </View>
                </Pressable>
              </Animated.View>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
