import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GradientSurface } from '../components/GradientSurface';
import { AdultPersonIcon, ElderlyCaneIcon } from '../components/Illustrations';
import { MorphPressable } from '../components/MorphPrimitives';
import { Palette, Spacing, Typography } from '../theme/tokens';
import { UserMode } from '../types/geohazard';

interface SelectAgeScreenProps {
  onSelectMode: (mode: UserMode) => void;
}

/**
 * Page 2 — Siapa yang memakai? (Exact match to REDESIGN_APLIKASI.pdf Page 2)
 * Full-bleed rounded-square cobalt & burnt-orange cards with zero shadow artifacts.
 */
export const SelectAgeScreen: React.FC<SelectAgeScreenProps> = ({ onSelectMode }) => {
  const insets = useSafeAreaInsets();

  return (
    <GradientSurface preset="light_ice_glow" style={styles.root}>
      <View
        style={[
          styles.content,
          {
            paddingTop: Math.max(44, insets.top + 28),
            paddingBottom: Math.max(28, insets.bottom + 18),
          },
        ]}
      >
        <Text style={styles.heading}>Siapa yang memakai?</Text>

        <View style={styles.cardsColumn}>
          <MorphPressable
            onPress={() => onSelectMode('reguler')}
            scaleTo={0.975}
            style={styles.cardTouchable}
            accessibilityRole="button"
            accessibilityLabel="Anak muda atau dewasa, di bawah 60 tahun"
          >
            <GradientSurface
              preset="cobalt_card"
              borderRadius={32}
              style={styles.modeCard}
            >
              <AdultPersonIcon size={60} />
              <Text style={styles.cardTitle}>Anak muda / dewasa</Text>
              <Text style={styles.cardSub}>Di bawah 60 tahun</Text>
            </GradientSurface>
          </MorphPressable>

          <MorphPressable
            onPress={() => onSelectMode('lansia')}
            scaleTo={0.975}
            style={styles.cardTouchable}
            accessibilityRole="button"
            accessibilityLabel="Lansia, 60 tahun ke atas"
          >
            <GradientSurface
              preset="orange_card"
              borderRadius={32}
              style={styles.modeCard}
            >
              <ElderlyCaneIcon size={60} />
              <Text style={styles.cardTitle}>Lansia</Text>
              <Text style={styles.cardSub}>60 tahun ke atas</Text>
            </GradientSurface>
          </MorphPressable>
        </View>

        <Text style={styles.footerNote}>Bisa diganti di Pengaturan</Text>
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
    paddingHorizontal: Spacing.pageMargin + 2,
    justifyContent: 'space-between',
    gap: 20,
  },
  heading: {
    ...Typography.displayMd,
    fontSize: 27,
    lineHeight: 34,
    color: Palette.inkPrimary,
    textAlign: 'center',
  },
  cardsColumn: {
    flex: 1,
    justifyContent: 'center',
    gap: 18,
  },
  cardTouchable: {
    width: '100%',
    flex: 1,
    maxHeight: 272,
    minHeight: 210,
  },
  modeCard: {
    flex: 1,
    width: '100%',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowColor: '#0A1C54',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.16,
    shadowRadius: 20,
    elevation: 6,
  },
  cardTitle: {
    ...Typography.headlineLg,
    fontSize: 23,
    lineHeight: 29,
    color: Palette.white,
    textAlign: 'center',
    marginTop: 8,
  },
  cardSub: {
    ...Typography.bodyMd,
    fontSize: 15.5,
    color: 'rgba(255, 255, 255, 0.88)',
    textAlign: 'center',
  },
  footerNote: {
    ...Typography.bodyMd,
    fontSize: 14,
    color: Palette.inkSecondary,
    textAlign: 'center',
  },
});
