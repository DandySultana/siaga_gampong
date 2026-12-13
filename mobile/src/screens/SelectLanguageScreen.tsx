import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GradientSurface } from '../components/GradientSurface';
import { MorphPressable, triggerLayoutMorph } from '../components/MorphPrimitives';
import { VoiceTranscriptBanner } from '../components/VoiceTranscriptBanner';
import { useApp } from '../context/AppContext';
import { Palette, Radii, Spacing, Typography } from '../theme/tokens';
import { VoiceLanguage } from '../types/geohazard';

interface SelectLanguageScreenProps {
  onNext: () => void;
  onBack: () => void;
}

const LANGUAGES: { code: VoiceLanguage; label: string }[] = [
  { code: 'id', label: 'Indonesia' },
  { code: 'aceh', label: 'Aceh' },
  { code: 'gayo', label: 'Gayo' },
];

/**
 * Page 4 — Bahasa suara (Exact match to REDESIGN_APLIKASI.pdf Page 4)
 * Left-aligned heading, 3 crisp pill-rounded cards (active = full-bleed cobalt gradient),
 * full-width soft blue "Dengar contoh" pill, and bottom deep-navy "Lanjut" pill.
 */
export const SelectLanguageScreen: React.FC<SelectLanguageScreenProps> = ({
  onNext,
  onBack,
}) => {
  const insets = useSafeAreaInsets();
  const {
    settings,
    setVoiceLanguage,
    isSpeaking,
    speakingSource,
    activeVoiceTranscript,
    playTestAudio,
    stopAudio,
  } = useApp();

  const isPlayingHere = isSpeaking && speakingSource === 'onboarding';

  const handleSelect = async (lang: VoiceLanguage) => {
    triggerLayoutMorph();
    await setVoiceLanguage(lang);
  };

  return (
    <GradientSurface preset="light_ice_glow" style={styles.root}>
      <View
        style={[
          styles.content,
          {
            paddingTop: Math.max(Spacing.lg, insets.top + Spacing.sm),
            paddingBottom: Math.max(28, insets.bottom + 18),
          },
        ]}
      >
        {/* Top Section: Back + Heading + 3 Language Cards + Dengar Contoh */}
        <View style={styles.topGroup}>
          <MorphPressable
            onPress={onBack}
            style={styles.backBtn}
            accessibilityRole="button"
            accessibilityLabel="Kembali"
          >
            <MaterialIcons name="arrow-back" size={20} color={Palette.inkPrimary} />
          </MorphPressable>

          <Text style={styles.heading}>Bahasa suara</Text>

          <View style={styles.langColumn}>
            {LANGUAGES.map((item) => {
              const active = settings.voiceLanguage === item.code;
              return (
                <MorphPressable
                  key={item.code}
                  onPress={() => handleSelect(item.code)}
                  scaleTo={0.978}
                  style={styles.langTouchable}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: active }}
                >
                  {active ? (
                    <GradientSurface
                      preset="widget_blue"
                      borderRadius={28}
                      style={styles.langCardActive}
                    >
                      <Text style={styles.langLabelActive}>{item.label}</Text>
                    </GradientSurface>
                  ) : (
                    <View style={styles.langCardIdle}>
                      <Text style={styles.langLabelIdle}>{item.label}</Text>
                    </View>
                  )}
                </MorphPressable>
              );
            })}
          </View>

          <MorphPressable
            onPress={() => playTestAudio(settings.voiceLanguage, 'onboarding')}
            style={styles.samplePill}
            accessibilityRole="button"
          >
            <MaterialIcons
              name={isPlayingHere ? 'stop-circle' : 'volume-up'}
              size={19}
              color={Palette.navyPill}
            />
            <Text style={styles.samplePillText}>
              {isPlayingHere ? 'Hentikan contoh' : 'Dengar contoh'}
            </Text>
          </MorphPressable>

          {isPlayingHere && (
            <VoiceTranscriptBanner
              transcript={activeVoiceTranscript}
              language={settings.voiceLanguage}
              onStop={stopAudio}
              variant="light"
            />
          )}
        </View>

        {/* Bottom Deep-Navy CTA */}
        <MorphPressable
          onPress={onNext}
          style={styles.continuePill}
          accessibilityRole="button"
        >
          <Text style={styles.continuePillText}>Lanjut</Text>
        </MorphPressable>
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
  },
  topGroup: {
    gap: 16,
  },
  backBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: Palette.white,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0A1C54',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
  },
  heading: {
    ...Typography.displayMd,
    fontSize: 28,
    lineHeight: 35,
    color: Palette.inkPrimary,
    marginTop: 4,
    marginBottom: 4,
  },
  langColumn: {
    gap: 14,
  },
  langTouchable: {
    width: '100%',
  },
  langCardActive: {
    width: '100%',
    minHeight: 88,
    paddingHorizontal: Spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#103299',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.24,
    shadowRadius: 18,
    elevation: 6,
  },
  langCardIdle: {
    width: '100%',
    minHeight: 88,
    borderRadius: 28,
    backgroundColor: Palette.white,
    paddingHorizontal: Spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0A1C54',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.07,
    shadowRadius: 14,
    elevation: 3,
  },
  langLabelActive: {
    ...Typography.titleLg,
    fontSize: 20,
    color: Palette.white,
  },
  langLabelIdle: {
    ...Typography.titleLg,
    fontSize: 20,
    color: Palette.inkPrimary,
  },
  samplePill: {
    width: '100%',
    minHeight: 54,
    borderRadius: Radii.full,
    backgroundColor: '#E3ECFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 4,
  },
  samplePillText: {
    ...Typography.labelLg,
    fontSize: 15,
    color: Palette.navyPill,
  },
  continuePill: {
    width: '100%',
    minHeight: 58,
    borderRadius: Radii.full,
    backgroundColor: Palette.navyPill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  continuePillText: {
    ...Typography.labelLg,
    color: Palette.white,
  },
});
