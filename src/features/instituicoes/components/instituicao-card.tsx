import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';

import { resolveAssetUrl } from '../../../services/api/asset-url';
import { Instituicao } from '../../../types/instituicao';

interface InstituicaoCardProps {
  instituicao: Partial<Instituicao>;
  onPress?: () => void;
  selected?: boolean;
  isPreview?: boolean;
}

function getInitials(nome?: string): string {
  if (!nome || !nome.trim()) return 'IF';
  const words = nome.trim().split(/\s+/).filter(Boolean);
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0].charAt(0) + words[words.length - 1].charAt(0)).toUpperCase();
}

export function InstituicaoCard({
  instituicao,
  onPress,
  selected = false,
  isPreview = false,
}: InstituicaoCardProps) {
  const { nome, descricao, logoUrl, _count } = instituicao;
  const resolvedLogo = resolveAssetUrl(logoUrl);
  const displayName = nome && nome.trim() !== '' ? nome : 'Nome da Instituição';
  const eventsCount = typeof _count?.eventos === 'number' ? _count.eventos : null;

  const content = (
    <View
      className={`overflow-hidden rounded-2xl border bg-white ${
        selected
          ? 'border-[#005C3B] bg-emerald-50/20'
          : isPreview
            ? 'border-dashed border-neutral-300'
            : 'border-neutral-200'
      }`}
      style={{
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
      }}
    >
      {isPreview && (
        <View className="flex-row items-center justify-between border-b border-neutral-100 bg-neutral-50 px-4 py-2">
          <View className="flex-row items-center">
            <Ionicons name="eye-outline" size={14} color="#6B7280" />
            <Text className="ml-1.5 text-xs font-semibold uppercase tracking-wider text-neutral-500">
              Prévia de exibição
            </Text>
          </View>
          <View className="rounded-full bg-amber-100 px-2 py-0.5">
            <Text className="text-[10px] font-bold text-amber-800">EM TEMPO REAL</Text>
          </View>
        </View>
      )}

      {/* Capa visual */}
      <View className="relative h-28 w-full bg-[#005C3B]">
        {resolvedLogo ? (
          <Image
            source={{ uri: resolvedLogo }}
            style={{ width: '100%', height: '100%' }}
            contentFit="cover"
            transition={250}
          />
        ) : (
          <View className="flex-1 items-center justify-center bg-[#005C3B]">
            <Text className="text-2xl font-bold tracking-wider text-white/90">
              {getInitials(displayName)}
            </Text>
          </View>
        )}

        <View className="absolute right-3 top-3 rounded-full bg-black/45 px-2.5 py-1">
          <Text className="text-[11px] font-semibold text-white">
            {eventsCount !== null
              ? `${eventsCount} ${eventsCount === 1 ? 'evento' : 'eventos'}`
              : 'Campus IFSP'}
          </Text>
        </View>
      </View>

      {/* Conteúdo */}
      <View className="p-4">
        <View className="flex-row items-center justify-between gap-2">
          <Text className="flex-1 text-base font-bold text-neutral-900" numberOfLines={2}>
            {displayName}
          </Text>

          {selected ? (
            <Ionicons name="checkmark-circle" size={20} color="#005C3B" />
          ) : null}
        </View>

        {descricao && descricao.trim() !== '' ? (
          <Text
            className="mt-1.5 text-sm leading-relaxed text-neutral-600"
            numberOfLines={isPreview ? 3 : 2}
          >
            {descricao}
          </Text>
        ) : (
          <Text className="mt-1.5 text-sm italic text-neutral-400">
            Sem descrição cadastrada
          </Text>
        )}
      </View>
    </View>
  );

  if (onPress) {
    return (
      <TouchableOpacity
        onPress={onPress}
        activeOpacity={0.78}
        accessibilityRole="button"
      >
        {content}
      </TouchableOpacity>
    );
  }

  return content;
}
