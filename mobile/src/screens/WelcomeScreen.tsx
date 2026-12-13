import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GradientSurface } from '../components/GradientSurface';
import { ShieldHouseEmblem } from '../components/Illustrations';
import { MorphPressable } from '../components/MorphPrimitives';
import { Palette, Radii, Spacing, Typography } from '../theme/tokens';

interface WelcomeScreenProps {
  onStart: () => void;
}

/**
 * Page 1 — Splash / Welcome Screen (REDESIGN_APLIKASI.pdf)
 * Deep navy glow, floating cobalt shield-with-house emblem, app title, white pill CTA.
 */
export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onStart }) => {
  const insets = useSafeAreaInsets();
  const floatAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, {
          toValue: -7,
          duration: 1800,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(floatAnim, {
          toValue: 0,
          duration: 1800,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [floatAnim]);

  return (
    <GradientSurface preset="dark_navy_glow" style={styles.root}>
      <View
        style={[
          styles.content,
          {
            paddingTop: Math.max(Spacing.xl, insets.top + Spacing.lg),
            paddingBottom: Math.max(Spacing.xl, insets.bottom + Spacing.lg),
          },
        ]}
      >
        <View style={styles.centerBlock}>
          <Animated.View style={{ transform: [{ translateY: floatAnim }] }}>
            <ShieldHouseEmblem size={122} />
          </Animated.View>
          <Text style={styles.title}>Siaga Gampong</Text>
          <Text style={styles.subtitle}>Info bencana daerah Anda</Text>
        </View>

        <View style={styles.bottomArea}>
          <MorphPressable
            onPress={onStart}
            style={styles.primaryPill}
            accessibilityRole="button"
            accessibilityLabel="Mulai"
          >
            <Text style={styles.primaryPillText}>Mulai</Text>
          </MorphPressable>
        </View>
      </View>
    </GradientSurface>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: Spacing.pageMargin + 4,
    justifyContent: 'space-between',
  },
  centerBlock: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
  },
  title: {
    ...Typography.displayLg,
    fontSize: 32,
    color: Palette.white,
    textAlign: 'center',
    marginTop: Spacing.sm,
  },
  subtitle: {
    ...Typography.bodyLg,
    color: 'rgba(219, 234, 254, 0.72)',
    textAlign: 'center',
  },
  bottomArea: {
    width: '100%',
  },
  primaryPill: {
    width: '100%',
    minHeight: 56,
    borderRadius: Radii.full,
    backgroundColor: Palette.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryPillText: {
    ...Typography.labelLg,
    color: Palette.navyPill,
  },
});
