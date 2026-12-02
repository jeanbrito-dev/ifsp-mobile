import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import Animated, {
  FadeInDown,
  useAnimatedStyle,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { Header } from '../../src/components/Header';
import { EventImage } from '../../src/features/events/components/EventImage';
import { useEvents } from '../../src/features/events/hooks/use-events';
import type { ExploreEvent } from '../../src/features/events/types';
import { useInstituicoes } from '../../src/features/instituicoes/hooks/use-instituicoes';
import { resolveAssetUrl } from '../../src/services/api/asset-url';

const atalhos: { label: string; route: string }[] = [
  { label: 'Mural de homenagens', route: '/panorama/homenagens' },
  { label: 'Calendário oficial', route: '/panorama/calendario' },
  { label: 'Últimos editais', route: '/panorama/documentos' },
  { label: 'Instituições', route: '/instituicoes' },
  { label: 'Feed de eventos', route: '/(tabs)/explore' },
];

function CarouselIndicator({
  isActive,
  onPress,
}: {
  isActive: boolean;
  onPress: () => void;
}) {
  const animatedStyle = useAnimatedStyle(() => ({
    width: withSpring(isActive ? 22 : 8, { damping: 16, stiffness: 200 }),
    backgroundColor: withTiming(isActive ? '#168B45' : '#CCCCCC', { duration: 200 }),
  }), [isActive]);

  return (
    <Pressable onPress={onPress} hitSlop={8}>
      <Animated.View style={[styles.indicator, animatedStyle]} />
    </Pressable>
  );
}

// BANNER
function Banner() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { data: eventos = [] } = useEvents();
  const [active, setActive] = useState<number>(0);
  const [isInteracting, setIsInteracting] = useState(false);
  const carouselRef = useRef<ScrollView>(null);

  const featured = eventos.slice(0, 5);
  const itemCount = featured.length > 0 ? featured.length : 5;
  const cardWidth = Math.min(width * 0.85, 480);
  const gap = 10;
  const step = cardWidth + gap;
  const sidePadding = Math.max(16, (width - cardWidth) / 2);

  const goToSlide = useCallback(
    (index: number) => {
      const clamped = ((index % itemCount) + itemCount) % itemCount;
      setActive(clamped);
      carouselRef.current?.scrollTo({
        x: clamped * step,
        animated: true,
      });
    },
    [itemCount, step],
  );

  useEffect(() => {
    if (isInteracting || itemCount <= 1) return;

    const timer = setInterval(() => {
      goToSlide(active + 1);
    }, 4500);

    return () => clearInterval(timer);
  }, [active, goToSlide, isInteracting, itemCount]);

  function handleScroll(event: NativeSyntheticEvent<NativeScrollEvent>) {
    const offsetX = event.nativeEvent.contentOffset.x;
    const index = Math.round(offsetX / step);
    const clamped = Math.max(0, Math.min(index, itemCount - 1));
    if (clamped !== active) {
      setActive(clamped);
    }
  }

  return (
    <View style={styles.bannerSection}>
      <View style={styles.bannerWrapper}>
        <ScrollView
          ref={carouselRef}
          horizontal
          nestedScrollEnabled
          pagingEnabled={false}
          showsHorizontalScrollIndicator={false}
          onScroll={handleScroll}
          onScrollBeginDrag={() => setIsInteracting(true)}
          onScrollEndDrag={() => setIsInteracting(false)}
          onMomentumScrollEnd={(e) => {
            handleScroll(e);
            setIsInteracting(false);
          }}
          scrollEventThrottle={16}
          contentContainerStyle={[
            styles.bannerCarousel,
            { paddingHorizontal: sidePadding, gap },
          ]}
          snapToInterval={step}
          snapToAlignment="start"
          decelerationRate="fast"
        >
          {featured.length > 0
            ? featured.map((evento) => (
                <Pressable
                  key={evento.id}
                  style={[styles.bannerItem, { width: cardWidth }]}
                  onPress={() =>
                    router.push({
                      pathname: '/eventos/[id]',
                      params: { id: evento.id },
                    } as any)
                  }
                >
                  <EventImage
                    uri={evento.imageUrl}
                    style={styles.bannerImage}
                    accessibilityLabel={evento.title}
                  />
                  <View style={styles.bannerOverlay}>
                    <Text style={styles.bannerDate}>{evento.dateLabel}</Text>
                    <Text style={styles.bannerTitle} numberOfLines={1}>
                      {evento.title}
                    </Text>
                  </View>
                </Pressable>
              ))
            : [1, 2, 3, 4, 5].map((item) => (
                <View key={item} style={[styles.bannerItem, { width: cardWidth }]} />
              ))}
        </ScrollView>

        {itemCount > 1 ? (
          <>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Slide anterior"
              onPress={() => goToSlide(active - 1)}
              style={[styles.bannerArrow, styles.bannerArrowLeft]}
            >
              <Ionicons name="chevron-back" size={18} color="#FFFFFF" />
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Próximo slide"
              onPress={() => goToSlide(active + 1)}
              style={[styles.bannerArrow, styles.bannerArrowRight]}
            >
              <Ionicons name="chevron-forward" size={18} color="#FFFFFF" />
            </Pressable>
          </>
        ) : null}
      </View>

      <View style={styles.carouselIndicators}>
        {Array.from({ length: itemCount }).map((_, item) => (
          <CarouselIndicator
            key={item}
            isActive={active === item}
            onPress={() => goToSlide(item)}
          />
        ))}
      </View>
    </View>
  );
}

// INSTITUIÇÕES
function Instituicoes() {
  const router = useRouter();
  const { data: instituicoes = [], isLoading } = useInstituicoes();
  const visibleInstituicoes = instituicoes.slice(0, 5);

  return (
    <View style={styles.instituicoes}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Instituições</Text>

        <TouchableOpacity onPress={() => router.push('/instituicoes' as any)}>
          <Text style={styles.seeAll}>Ver todas</Text>
          <View style={styles.linkUnderline} />
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <ActivityIndicator color="#168B45" style={{ marginVertical: 20 }} />
      ) : (
        <ScrollView
          horizontal
          nestedScrollEnabled
          showsHorizontalScrollIndicator={false}
          decelerationRate="fast"
          contentContainerStyle={styles.instituicoesList}
        >
          {visibleInstituicoes.map((inst) => {
            const logoUri = resolveAssetUrl(inst.logoUrl);

            return (
              <Pressable
                key={inst.id}
                style={({ pressed }) => [
                  styles.instituicaoCard,
                  pressed && styles.cardPressed,
                ]}
                onPress={() => router.push(`/instituicoes/${inst.id}` as any)}
              >
                {logoUri ? (
                  <Image
                    source={{ uri: logoUri }}
                    resizeMode="cover"
                    style={styles.instituicaoLogo}
                    accessibilityLabel={inst.nome}
                  />
                ) : (
                  <View style={styles.instituicaoFallback}>
                    <Text style={styles.instituicaoInitials}>
                      {inst.nome.slice(0, 2).toUpperCase()}
                    </Text>
                  </View>
                )}

                <Text style={styles.instituicaoNome} numberOfLines={2}>
                  {inst.nome}
                </Text>
              </Pressable>
            );
          })}

          {instituicoes.length > 0 ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Ver mais instituições"
              style={({ pressed }) => [
                styles.verMaisCard,
                pressed && styles.cardPressed,
              ]}
              onPress={() => router.push('/instituicoes' as any)}
            >
              <View style={styles.verMaisIconCircle}>
                <Ionicons name="arrow-forward" size={20} color="#005C3B" />
              </View>
              <Text style={styles.verMaisText}>Ver mais</Text>
            </Pressable>
          ) : null}
        </ScrollView>
      )}
    </View>
  );
}

// PANORAMA IFSP
function Panorama() {
  const router = useRouter();

  return (
    <View style={styles.panorama}>
      <Pressable onPress={() => router.push('/panorama' as any)}>
        <Text style={styles.panoramaTitle}>Panorama IFSP</Text>
      </Pressable>

      <ScrollView
        horizontal
        nestedScrollEnabled
        showsHorizontalScrollIndicator={false}
        style={styles.shortcutsBar}
        contentContainerStyle={styles.shortcuts}
        decelerationRate="fast"
      >
        {atalhos.map((atalho) => (
          <Pressable
            key={atalho.label}
            style={({ pressed }) => [
              styles.shortcut,
              pressed && styles.cardPressed,
            ]}
            onPress={() => router.push(atalho.route as any)}
          >
            <Text style={styles.shortcutText}>{atalho.label}</Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

// CARD DE EVENTO
function EventoCard({
  evento,
  onPress,
  index = 0,
}: {
  evento: ExploreEvent;
  onPress: (id: string) => void;
  index?: number;
}) {
  return (
    <Animated.View entering={FadeInDown.delay(Math.min(index * 60, 300)).duration(320)}>
      <Pressable
        style={({ pressed }) => [styles.eventoCard, pressed && styles.cardPressed]}
        onPress={() => onPress(evento.id)}
      >
        <EventImage
          uri={evento.imageUrl}
          style={styles.eventoImage}
          accessibilityLabel={evento.title}
        />
        <Text style={styles.eventoTitle} numberOfLines={2}>
          {evento.title}
        </Text>
        <Text style={styles.eventoDate}>{evento.dateLabel}</Text>
      </Pressable>
    </Animated.View>
  );
}

// FEED DE EVENTOS
function FeedEventos() {
  const router = useRouter();
  const { data: eventos = [], isLoading } = useEvents();

  const handleOpenEvent = (id: string) => {
    router.push({
      pathname: '/eventos/[id]',
      params: { id },
    } as any);
  };

  const colunaEsquerda = eventos.filter((_, index) => index % 2 === 1);
  const colunaDireita = eventos.filter((_, index) => index % 2 === 0);

  return (
    <View style={styles.feed}>
      <View style={styles.eventosGrid}>
        {/* COLUNA ESQUERDA */}
        <View style={styles.colunaEventos}>
          <Text style={styles.feedTitle}>Feed de{'\n'}eventos</Text>

          {isLoading ? (
            <ActivityIndicator color="#168B45" style={{ marginTop: 20 }} />
          ) : (
            <View style={styles.eventosEsquerda}>
              {colunaEsquerda.map((evento, index) => (
                <EventoCard
                  key={evento.id}
                  evento={evento}
                  index={index}
                  onPress={handleOpenEvent}
                />
              ))}
            </View>
          )}
        </View>

        {/* COLUNA DIREITA */}
        <View style={[styles.colunaEventos, styles.colunaDireita]}>
          {colunaDireita.map((evento, index) => (
            <EventoCard
              key={evento.id}
              evento={evento}
              index={index}
              onPress={handleOpenEvent}
            />
          ))}
        </View>
      </View>
    </View>
  );
}

// HOME
export default function Home() {
  return (
    <ScrollView
      style={styles.home}
      contentContainerStyle={styles.homeContent}
      showsVerticalScrollIndicator={false}
    >
      <Header />
      <Banner />
      <Instituicoes />
      <Panorama />
      <FeedEventos />
    </ScrollView>
  );
}

// ESTILOS
const styles = StyleSheet.create({
  home: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },

  homeContent: {
    paddingBottom: 110,
  },

  bannerSection: {
    marginTop: 15,
  },

  bannerWrapper: {
    position: 'relative',
    justifyContent: 'center',
  },

  bannerCarousel: {
    alignItems: 'center',
  },

  bannerItem: {
    height: 170,
    backgroundColor: '#D9D9D9',
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative',
  },

  bannerArrow: {
    position: 'absolute',
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(0, 0, 0, 0.42)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  bannerArrowLeft: {
    left: 10,
  },

  bannerArrowRight: {
    right: 10,
  },

  bannerImage: {
    width: '100%',
    height: '100%',
  },

  bannerOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: 'rgba(0, 0, 0, 0.52)',
  },

  bannerDate: {
    color: '#F9C800',
    fontSize: 12,
    fontWeight: '700',
  },

  bannerTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
    marginTop: 2,
  },

  carouselIndicators: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 7,
    marginTop: 15,
  },

  indicator: {
    width: 8,
    height: 8,
    borderRadius: 10,
    backgroundColor: '#CCCCCC',
  },

  indicatorActive: {
    width: 8,
    height: 8,
    backgroundColor: '#168B45',
  },

  instituicoes: {
    marginTop: 30,
    paddingHorizontal: 16,
  },

  sectionTitle: {
    fontSize: 21,
    fontWeight: 'bold',
    color: '#222',
    marginBottom: 15,
  },

  instituicoesList: {
    gap: 12,
    paddingRight: 8,
  },

  verMaisCard: {
    width: 112,
    backgroundColor: '#E8F5EE',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#CBE8D6',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 10,
  },

  verMaisIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  verMaisText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#005C3B',
  },

  instituicaoCard: {
    width: 124,
    backgroundColor: '#F5F7F6',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    overflow: 'hidden',
  },

  instituicaoLogo: {
    width: '100%',
    height: 76,
    backgroundColor: '#E5E5E5',
  },

  instituicaoFallback: {
    width: '100%',
    height: 76,
    backgroundColor: '#005C3B',
    alignItems: 'center',
    justifyContent: 'center',
  },

  instituicaoInitials: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
  },

  instituicaoNome: {
    fontSize: 12,
    fontWeight: '600',
    color: '#222222',
    paddingHorizontal: 8,
    paddingVertical: 8,
  },

  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  seeAll: {
    color: '#299E42',
    fontSize: 14,
    fontWeight: '600',
  },

  linkUnderline: {
    height: 1,
    backgroundColor: '#299E42',
    marginTop: 2,
  },

  panorama: {
    marginTop: 35,
    width: '100%',
  },

  panoramaTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#299E42',
    textAlign: 'right',
    paddingHorizontal: 16,
    marginBottom: 4,
  },

  shortcutsBar: {
    backgroundColor: '#359E3F',
  },

  shortcuts: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },

  shortcut: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 7,
  },

  shortcutText: {
    fontSize: 14,
    color: '#299E42',
    fontWeight: 'bold',
    textAlign: 'center',
  },

  feed: {
    marginTop: 35,
    paddingHorizontal: 20,
    paddingBottom: 10,
  },

  eventosGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 10,
    marginTop: 0,
  },

  colunaEventos: {
    flex: 1,
    gap: 12,
  },

  colunaDireita: {
    marginTop: 1,
  },

  feedTitle: {
    width: '100%',
    fontSize: 25,
    fontWeight: 'bold',
    color: '#FFFFFF',
    backgroundColor: '#168B45',
    padding: 6,
    marginLeft: -20,
  },

  eventosEsquerda: {
    marginTop: 18,
    gap: 12,
  },

  cardPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },

  eventoCard: {
    width: '92%',
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
    paddingBottom: 4,
  },

  eventoImage: {
    width: '100%',
    aspectRatio: 1,
    backgroundColor: '#D9D9D9',
    borderRadius: 8,
  },

  eventoTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginTop: 5,
  },

  eventoDate: {
    fontSize: 13,
    color: '#168B45',
    marginTop: 3,
  },
});
