import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

const campusBg = require('../../assets/images/ifsp-campus-bg.jpg');

export default function LandingScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <Image
        source={campusBg}
        contentFit="cover"
        style={StyleSheet.absoluteFillObject}
        accessibilityLabel="Foto do campus do Instituto Federal de São Paulo"
      />

      {/* Sobreposição escura para contraste e legibilidade */}
      <View style={styles.overlayTop} />
      <View style={styles.overlayBottom} />

      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        {/* Topo: Marca IFSP Eventos */}
        <Animated.View entering={FadeIn.duration(450)} style={styles.topSection}>
          <Text style={styles.badgeText}><Text style={{ fontSize: 24, color: '#4fef0aff', marginRight: 2 }}>IF</Text>ORMANDO</Text>
        </Animated.View>

        {/* Centro/Base: Mensagem principal e botões de ação */}
        <View style={styles.bottomSection}>
          <Animated.View entering={FadeInDown.delay(100).duration(420)} style={styles.copy}>
            <Text style={styles.title}>
              Tudo o que acontece no <Text style={styles.titleAccent}>IFSP</Text>, em um
              só lugar.
            </Text>

            <Text style={styles.subtitle}>
              Explore eventos acadêmicos e culturais, acompanhe seu campus, consulte
              editais e salve seus favoritos.
            </Text>
          </Animated.View>

          <Animated.View
            entering={FadeInDown.delay(220).duration(420)}
            style={styles.actions}
          >
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Entrar na sua conta"
              onPress={() => router.push('/(auth)/login' as any)}
              style={({ pressed }) => [
                styles.primaryButton,
                pressed && styles.buttonPressed,
              ]}
            >
              <Text style={styles.primaryButtonText}>Entrar</Text>
              <Ionicons name="arrow-forward" size={18} color="#005C3B" />
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Criar uma nova conta"
              onPress={() => router.push('/(auth)/register' as any)}
              style={({ pressed }) => [
                styles.secondaryButton,
                pressed && styles.buttonPressed,
              ]}
            >
              <Text style={styles.secondaryButtonText}>Criar conta</Text>
            </Pressable>
          </Animated.View>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#003824',
  },

  overlayTop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(4, 89, 1, 0.53)',
  },

  overlayBottom: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: '62%',
  },

  safeArea: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingVertical: 20,
  },

  topSection: {
    paddingTop: 8,
    alignItems: 'flex-start',
  },

  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.28)',
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },

  badgeText: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: 0.8,
  },

  bottomSection: {
    gap: 28,
    paddingBottom: 12,
  },

  copy: {
    gap: 12,
  },

  title: {
    color: '#FFFFFF',
    fontSize: 34,
    lineHeight: 40,
    fontWeight: '800',
  },

  titleAccent: {
    color: '#4fef0aff',
  },

  subtitle: {
    color: 'rgba(255, 255, 255, 0.86)',
    fontSize: 16,
    lineHeight: 24,
  },

  actions: {
    gap: 12,
  },

  primaryButton: {
    minHeight: 54,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 10,
    elevation: 4,
  },

  primaryButtonText: {
    color: '#005C3B',
    fontSize: 16,
    fontWeight: '700',
  },

  secondaryButton: {
    minHeight: 52,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.65)',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  secondaryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },

  buttonPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.99 }],
  },
});
