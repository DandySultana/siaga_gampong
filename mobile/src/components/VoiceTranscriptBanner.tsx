import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { getVoiceLanguageLabel } from '../data/voiceScripts';
import { Palette, Radii, Spacing, Typography } from '../theme/tokens';
import { VoiceLanguage } from '../types/geohazard';
import { MorphPressable } from './MorphPrimitives';

interface VoiceTranscriptBannerProps {
  transcript: string | null;
  language: VoiceLanguage;
  onStop: () => void;
  variant?: 'light' | 'dark';
}

/**
 * Compact transcript pill shown smoothly while deterministic local-language voice is playing.
 */
export const VoiceTranscriptBanner: React.FC<VoiceTranscriptBannerProps> = ({
  transcript,
  language,
  onStop,
  variant = 'dark',
}) => {
  if (!transcript) return null;
  const isDark = variant === 'dark';

  return (
    <View style={[styles.container, isDark ? styles.containerDark : styles.containerLight]}>
      <View style={styles.headerRow}>
        <View style={styles.titleRow}>
          <MaterialIcons
            name="graphic-eq"
            size={18}
            color={isDark ? '#93C5FD' : Palette.cobaltPrimary}
          />
          <Text style={[styles.title, isDark ? styles.titleDark : styles.titleLight]}>
            Memutar suara ({getVoiceLanguageLabel(language)})
          </Text>
        </View>
        <MorphPressable
          onPress={onStop}
          style={[styles.stopBtn, isDark ? styles.stopBtnDark : styles.stopBtnLight]}
          accessibilityRole="button"
          accessibilityLabel="Hentikan suara"
        >
          <MaterialIcons name="stop" size={14} color={Palette.white} />
          <Text style={styles.stopText}>Hentikan</Text>
        </MorphPressable>
      </View>
      <Text style={[styles.transcript, isDark ? styles.transcriptDark : styles.transcriptLight]}>
        {transcript}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: Radii.md,
    borderWidth: 1,
    padding: Spacing.md,
    gap: Spacing.xs + 2,
  },
  containerDark: {
    backgroundColor: 'rgba(13, 33, 98, 0.85)',
    borderColor: 'rgba(147, 197, 253, 0.35)',
  },
  containerLight: {
    backgroundColor: '#EDF3FF',
    borderColor: '#C7D8FF',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs + 2,
    flex: 1,
  },
  title: {
    ...Typography.labelMd,
    fontSize: 13,
  },
  titleDark: {
    color: Palette.white,
  },
  titleLight: {
    color: Palette.cobaltDeep,
  },
  stopBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radii.full,
  },
  stopBtnDark: {
    backgroundColor: Palette.emergencyRed,
  },
  stopBtnLight: {
    backgroundColor: Palette.navyPill,
  },
  stopText: {
    ...Typography.labelSm,
    color: Palette.white,
    fontSize: 11.5,
  },
  transcript: {
    ...Typography.bodySm,
    lineHeight: 18,
  },
  transcriptDark: {
    color: 'rgba(255,255,255,0.86)',
  },
  transcriptLight: {
    color: Palette.inkPrimary,
  },
});
