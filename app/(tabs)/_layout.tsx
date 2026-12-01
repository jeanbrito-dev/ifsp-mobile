import { Ionicons } from '@expo/vector-icons';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import * as Haptics from 'expo-haptics';
import { Tabs } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { theme } from '../../src/theme/tokens';

const BRAND = theme.colors.brand; // #005C3B
const INACTIVE = '#6B7280';

type TabIconName = React.ComponentProps<typeof Ionicons>['name'];

const TAB_ICONS: Record<string, { active: TabIconName; inactive: TabIconName }> = {
  index: { active: 'home', inactive: 'home-outline' },
  explore: { active: 'compass', inactive: 'compass-outline' },
  favorites: { active: 'heart', inactive: 'heart-outline' },
  profile: { active: 'person', inactive: 'person-outline' },
};

function FluidTabItem({
  label,
  routeName,
  isFocused,
  onPress,
  onLongPress,
}: {
  label: string;
  routeName: string;
  isFocused: boolean;
  onPress: () => void;
  onLongPress: () => void;
}) {
  const iconSet = TAB_ICONS[routeName] ?? {
    active: 'ellipse',
    inactive: 'ellipse-outline',
  };

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        {
          scale: withSpring(isFocused ? 1.02 : 0.96, {
            damping: 16,
            stiffness: 220,
          }),
        },
      ],
    };
  }, [isFocused]);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={isFocused ? { selected: true } : {}}
      accessibilityLabel={label}
      onPress={onPress}
      onLongPress={onLongPress}
      style={styles.tabPressable}
    >
      <Animated.View style={[styles.tabItem, animatedStyle]}>
        <Ionicons
          name={isFocused ? iconSet.active : iconSet.inactive}
          size={21}
          color={isFocused ? BRAND : INACTIVE}
        />
        <Text
          numberOfLines={1}
          style={[
            styles.tabLabel,
            isFocused ? styles.tabLabelActive : styles.tabLabelInactive,
          ]}
        >
          {label}
        </Text>
      </Animated.View>
    </Pressable>
  );
}

function FluidTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const bottomOffset = Math.max(insets.bottom, 10);
  const [barWidth, setBarWidth] = useState(0);

  const horizontalPadding = 8;
  const tabCount = Math.max(state.routes.length, 1);
  const tabWidth = barWidth > 0 ? (barWidth - horizontalPadding * 2) / tabCount : 0;

  const translateX = useSharedValue(0);

  useEffect(() => {
    if (tabWidth <= 0) return;
    translateX.value = withSpring(state.index * tabWidth, {
      damping: 18,
      stiffness: 190,
      mass: 0.85,
    });
  }, [state.index, tabWidth, translateX]);

  const indicatorAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  return (
    <View pointerEvents="box-none" style={[styles.wrapper, { bottom: bottomOffset }]}>
      <View
        style={styles.bar}
        onLayout={(event) => setBarWidth(event.nativeEvent.layout.width)}
      >
        {tabWidth > 0 ? (
          <Animated.View
            pointerEvents="none"
            style={[
              styles.activePill,
              { width: tabWidth, left: horizontalPadding },
              indicatorAnimatedStyle,
            ]}
          />
        ) : null}

        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key];
          const label =
            typeof options.tabBarLabel === 'string'
              ? options.tabBarLabel
              : (options.title ?? route.name);

          const isFocused = state.index === index;

          const onPress = () => {
            if (Platform.OS !== 'web') {
              void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            }

            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });

            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name, route.params);
            }
          };

          const onLongPress = () => {
            navigation.emit({
              type: 'tabLongPress',
              target: route.key,
            });
          };

          return (
            <FluidTabItem
              key={route.key}
              label={label}
              routeName={route.name}
              isFocused={isFocused}
              onPress={onPress}
              onLongPress={onLongPress}
            />
          );
        })}
      </View>
    </View>
  );
}

export default function TabLayout() {
  return (
    <Tabs
      tabBar={(props) => <FluidTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        animation: 'shift',
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Início',
        }}
      />

      <Tabs.Screen
        name="explore"
        options={{
          title: 'Explorar',
        }}
      />

      <Tabs.Screen
        name="favorites"
        options={{
          title: 'Favoritos',
        }}
      />

      <Tabs.Screen
        name="profile"
        options={{
          title: 'Perfil',
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 14,
    right: 14,
    alignItems: 'center',
  },

  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    position: 'relative',
    width: '100%',
    maxWidth: 520,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 8,
  },

  activePill: {
    position: 'absolute',
    top: 6,
    bottom: 6,
    borderRadius: 18,
    backgroundColor: '#E8F5EE',
  },

  tabPressable: {
    flex: 1,
    zIndex: 1,
  },

  tabItem: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 7,
    paddingHorizontal: 6,
    borderRadius: 18,
    gap: 3,
  },

  tabLabel: {
    fontSize: 11,
    letterSpacing: 0.1,
  },

  tabLabelActive: {
    color: BRAND,
    fontWeight: '700',
  },

  tabLabelInactive: {
    color: INACTIVE,
    fontWeight: '500',
  },
});
