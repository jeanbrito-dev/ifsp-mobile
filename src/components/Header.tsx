import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface HeaderProps {
  searchValue?: string;
  onChangeSearch?: (text: string) => void;
  placeholder?: string;
  showSearch?: boolean;
  onPressNotifications?: () => void;
  onPressProfile?: () => void;
}

function Logo() {
  return (
    <View style={styles.logo}>
      <View style={[styles.logoRed, { left: 10, top: 10 }]} />

      <View style={[styles.logoSquare, { left: 94, top: 10 }]} />
      <View style={[styles.logoSquare, { left: 177, top: 10 }]} />

      <View style={[styles.logoSquare, { left: 10, top: 91 }]} />
      <View style={[styles.logoSquare, { left: 94, top: 91 }]} />

      <View style={[styles.logoSquare, { left: 10, top: 172 }]} />
      <View style={[styles.logoSquare, { left: 94, top: 172 }]} />
      <View style={[styles.logoSquare, { left: 177, top: 172 }]} />

      <View style={[styles.logoSquare, { left: 10, top: 253 }]} />
      <View style={[styles.logoSquare, { left: 94, top: 253 }]} />
    </View>
  );
}

export function Header({
  searchValue,
  onChangeSearch,
  placeholder = 'Pesquisar...',
  showSearch = false,
  onPressNotifications,
  onPressProfile,
}: HeaderProps) {
  const router = useRouter();

  return (
    <SafeAreaView edges={['top']} style={styles.safeArea}>
      <View style={styles.header}>
        <Pressable
          accessibilityLabel="Início"
          onPress={() => router.push('/(tabs)' as any)}
        >
          <Logo />
        </Pressable>

        {showSearch ? (
          <View style={styles.search}>
            <MaterialCommunityIcons name="magnify" size={23} color="#555" />

            <TextInput
              style={styles.searchInput}
              value={searchValue}
              onChangeText={onChangeSearch}
              placeholder={placeholder}
              placeholderTextColor="#777"
            />
          </View>
        ) : (
          <View style={styles.spacer} />
        )}

        <View style={styles.headerActions}>
          <Pressable
            style={styles.headerButton}
            accessibilityLabel="Notificações"
            onPress={
              onPressNotifications ?? (() => router.push('/notifications' as any))
            }
          >
            <MaterialCommunityIcons name="bell-outline" size={25} color="#333" />
          </Pressable>

          <Pressable
            style={styles.headerButton}
            accessibilityLabel="Perfil"
            onPress={onPressProfile ?? (() => router.push('/(tabs)/profile' as any))}
          >
            <MaterialCommunityIcons
              name="account-circle-outline"
              size={27}
              color="#333"
            />
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: '#FFFFFF',
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 15,
    gap: 10,
    backgroundColor: '#FFFFFF',
  },

  logo: {
    width: 40,
    height: 40,
    position: 'relative',
    transform: [{ scale: 0.12 }],
    transformOrigin: 'top left',
  },

  logoRed: {
    position: 'absolute',
    width: 74,
    height: 74,
    borderRadius: 50,
    backgroundColor: '#C82026',
  },

  logoSquare: {
    position: 'absolute',
    width: 68,
    height: 68,
    borderRadius: 7,
    backgroundColor: '#39983B',
  },

  search: {
    flex: 1,
    height: 40,
    backgroundColor: '#F0F0F0',
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    gap: 7,
  },

  searchInput: {
    flex: 1,
    paddingHorizontal: 0,
    color: '#222',
  },

  spacer: {
    flex: 1,
  },

  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },

  headerButton: {
    width: 32,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
