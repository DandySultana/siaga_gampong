import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GradientSurface } from '../components/GradientSurface';
import {
  MorphPressable,
  MorphSegmentedControl,
} from '../components/MorphPrimitives';
import { VoiceTranscriptBanner } from '../components/VoiceTranscriptBanner';
import { useApp } from '../context/AppContext';
import { DISASTER_GUIDES } from '../data/guides';
import { getRegionById } from '../data/regions';
import { Palette, Radii, Spacing, Typography } from '../theme/tokens';
import { GuideTabKey } from '../types/geohazard';

interface ElderlyGuideScreenProps {
  onBack: () => void;
}

const GUIDE_TABS: { value: GuideTabKey; label: string }[] = [
  { value: 'earthquake', label: 'Gempa' },
  { value: 'ground_movement', label: 'Longsor' },
  { value: 'volcano', label: 'Gunung' },
];

/**
 * Page 9 — Panduan Lansia (60+) (REDESIGN_APLIKASI.pdf)
 * Ultra-high-contrast dark navy, large contextual question ("Gempa kuat?"),
 * 2 giant royal-blue numbered steps, giant white "▶ Dengar", and "Panduan, bukan peringatan".
 */
export const ElderlyGuideScreen: React.FC<ElderlyGuideScreenProps> = ({
  onBack,
}) => {
  const insets = useSafeAreaInsets();
  const {
    settings,
    isSpeaking,
    speakingSource,
    activeVoiceTranscript,
    playGuideAudio,
    stopAudio,
  } = useApp();

  const region = getRegionById(settings.selectedRegionId);
  const [tab, setTab] = useState<GuideTabKey>(region.primaryGuideTab);
  const guide = DISASTER_GUIDES[tab];
  const isPlayingHere = isSpeaking && speakingSource === 'guide';

  return (
    <GradientSurface preset="elderly_navy" style={styles.root}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: Math.max(Spacing.lg, insets.top + Spacing.md),
            paddingBottom: Math.max(Spacing.xl, insets.bottom + Spacing.md),
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Back Button */}
        <MorphPressable
          onPress={onBack}
          style={styles.backPill}
          accessibilityRole="button"
        >
          <MaterialIcons name="arrow-back" size={22} color={Palette.white} />
          <Text style={styles.backPillText}>Kembali</Text>
        </MorphPressable>

        {/* Simple Topic Switcher */}
        <MorphSegmentedControl
          options={GUIDE_TABS}
          value={tab}
          onChange={(next) => {
            if (isPlayingHere) stopAudio();
            setTab(next);
          }}
          variant="dark"
        />

        {/* Large Title */}
        <Text style={styles.title}>{guide.elderlyTitle}</Text>

        {/* 2 Giant Numbered Blue Step Cards */}
        <View style={styles.stepsStack}>
          {guide.elderlySteps.map((step, index) => (
            <View key={`${tab}_${index}`} style={styles.stepCard}>
              <View style={styles.stepNumCircle}>
                <Text style={styles.stepNumText}>{index + 1}</Text>
              </View>
              <Text style={styles.stepText}>{step}</Text>
            </View>
          ))}
        </View>

        {isPlayingHere && (
          <VoiceTranscriptBanner
            transcript={activeVoiceTranscript}
            language={settings.voiceLanguage}
            onStop={stopAudio}
            variant="dark"
          />
        )}

        {/* Giant White Play Button */}
        <MorphPressable
          onPress={() => playGuideAudio(tab)}
          scaleTo={0.96}
          style={[styles.listenBtn, isPlayingHere && styles.listenBtnPlaying]}
          accessibilityRole="button"
        >
          <MaterialIcons
            name={isPlayingHere ? 'stop' : 'play-arrow'}
            size={34}
            color={isPlayingHere ? Palette.white : Palette.navyPill}
          />
          <Text
            style={[
              styles.listenText,
              isPlayingHere && styles.listenTextPlaying,
            ]}
          >
            {isPlayingHere ? 'Hentikan' : 'Dengar'}
          </Text>
        </MorphPressable>

        <Text style={styles.footerNote}>Panduan, bukan peringatan</Text>
      </ScrollView>
    </GradientSurface>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: Spacing.pageMargin + 2,
    justifyContent: 'space-between',
    gap: Spacing.lg,
  },
  backPill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.22)',
    borderRadius: Radii.full,
    paddingHorizontal: 18,
    minHeight: 48,
  },
  backPillText: {
    ...Typography.labelLg,
    fontSize: 17,
    color: Palette.white,
  },
  title: {
    ...Typography.elderlyHero,
    fontSize: 34,
    color: Palette.white,
    textAlign: 'center',
  },
  stepsStack: {
    gap: Spacing.md + 2,
  },
  stepCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.elderlyBlueCard,
    borderRadius: Radii.xl,
    paddingHorizontal: Spacing.lg,
    paddingVertical: 26,
    gap: Spacing.md,
  },
  stepNumCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumText: {
    ...Typography.elderlyButton,
    fontSize: 26,
    color: Palette.white,
  },
  stepText: {
    ...Typography.elderlyStep,
    color: Palette.white,
    flex: 1,
  },
  listenBtn: {
    width: '100%',
    minHeight: 78,
    borderRadius: Radii.xl,
    backgroundColor: Palette.white,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
  },
  listenBtnPlaying: {
    backgroundColor: Palette.emergencyRed,
  },
  listenText: {
    ...Typography.elderlyButton,
    fontSize: 27,
    color: Palette.navyPill,
  },
  listenTextPlaying: {
    color: Palette.white,
  },
  footerNote: {
    ...Typography.bodyLg,
    color: 'rgba(255,255,255,0.68)',
    textAlign: 'center',
  },
});
