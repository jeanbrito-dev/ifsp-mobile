import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const FAVORITES_KEY_PREFIX = 'ifsp_favorite_events_';
const memoryStorage = new Map<string, string>();

function getStorageKey(userId?: string | null): string {
  return `${FAVORITES_KEY_PREFIX}${userId || 'guest'}`;
}

async function setItem(key: string, value: string): Promise<void> {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(key, value);
    } else {
      memoryStorage.set(key, value);
    }
    return;
  }

  await SecureStore.setItemAsync(key, value);
}

async function getItem(key: string): Promise<string | null> {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage.getItem(key);
    }
    return memoryStorage.get(key) ?? null;
  }

  return await SecureStore.getItemAsync(key);
}

export const favoritesStorage = {
  async getFavoriteIds(userId?: string | null): Promise<string[]> {
    try {
      const raw = await getItem(getStorageKey(userId));
      if (!raw) return [];
      const parsed: unknown = JSON.parse(raw);
      return Array.isArray(parsed)
        ? parsed.filter((item): item is string => typeof item === 'string')
        : [];
    } catch {
      return [];
    }
  },

  async setFavoriteIds(ids: string[], userId?: string | null): Promise<void> {
    const uniqueIds = Array.from(new Set(ids));
    await setItem(getStorageKey(userId), JSON.stringify(uniqueIds));
  },

  async toggleFavoriteId(eventId: string, userId?: string | null): Promise<string[]> {
    const current = await this.getFavoriteIds(userId);
    const exists = current.includes(eventId);
    const next = exists
      ? current.filter((id) => id !== eventId)
      : [...current, eventId];

    await this.setFavoriteIds(next, userId);
    return next;
  },
};
