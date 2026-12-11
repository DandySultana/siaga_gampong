import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { getVoiceLanguageLabel } from '../data/voiceScripts';
import { Colors, Radii, Spacing, Typography } from '../theme/tokens';
import { VoiceLanguage } from '../types/geohazard';

interface VoiceTranscriptBannerProps {
  transcript: string | null;
  language: VoiceLanguage;
  onStop: () => void;
}

/**
 * Displays the live spoken text (Indonesia / Bahasa Aceh / Bahasa Gayo) while audio is playing,
 * ensuring accessibility for hearing-impaired citizens and clear verification during demos.
 */
export const VoiceTranscriptBanner: React.FC<VoiceTranscriptBannerProps> = ({
  transcript,
  language,
  onStop,
}) => {
  if (!transcript) return null;

  return (
    <View style={styles.container} accessibilityLiveRegion="polite">
      <View style={styles.headerRow}>
        <View style={styles.leftRow}>
          <MaterialIcons name="graphic-eq" size={18} color={Colors.light.primary} />
          <Text style={styles.title}>
            Memutar suara ({getVoiceLanguageLabel(language)})
          </Text>
        </View>
        <Pressable onPress={onStop} style={styles.stopBtn}>
          <Text style={styles.stopBtnText}>Hentikan</Text>
        </Pressable>
      </View>
      <Text style={styles.transcriptText}>{transcript}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.light.primaryContainer,
    borderWidth: 1,
    borderColor: Colors.light.primary,
    borderRadius: Radii.md,
    padding: Spacing.sm + 4,
    gap: Spacing.xs + 2,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  leftRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs + 2,
  },
  title: {
    ...Typography.labelSm,
    color: Colors.light.onPrimaryContainer,
  },
  stopBtn: {
    backgroundColor: Colors.light.surfaceContainerLowest,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: Radii.full,
  },
  stopBtnText: {
    ...Typography.labelSm,
    fontSize: 11,
    color: Colors.light.primary,
  },
  transcriptText: {
    ...Typography.bodySm,
    color: Colors.light.onPrimaryContainer,
  },
});
