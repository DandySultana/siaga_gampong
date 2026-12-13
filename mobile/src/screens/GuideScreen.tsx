import React, { useEffect, useRef, useState } from 'react';
import { Animated, ScrollView, StyleSheet, Text, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AttributionFooter } from '../components/AttributionFooter';
import { GradientSurface } from '../components/GradientSurface';
import {
  FloatingLandslideTile,
  FloatingVolcanoTile,
  FloatingWaveTile,
} from '../components/Illustrations';
import {
  MorphPressable,
  MorphSegmentedControl,
} from '../components/MorphPrimitives';
import { VoiceTranscriptBanner } from '../components/VoiceTranscriptBanner';
import { useApp } from '../context/AppContext';
import { DISASTER_GUIDES } from '../data/guides';
import { getRegionById } from '../data/regions';
import { getVoiceLanguageLabel } from '../data/voiceScripts';
import { Palette, Radii, Spacing, Typography } from '../theme/tokens';
import { GuideTabKey } from '../types/geohazard';

interface GuideScreenProps {
  onBack: () => void;
  initialTab?: GuideTabKey;
}

const GUIDE_TABS: { value: GuideTabKey; label: string }[] = [
  { value: 'earthquake', label: 'Gempa' },
  { value: 'ground_movement', label: 'Longsor' },
  { value: 'volcano', label: 'Gunung api' },
];

/**
 * Pages 12, 13, 14 — Panduan Reguler (REDESIGN_APLIKASI.pdf)
 * Smooth morphing 3-tab switcher (Gempa | Longsor | Gunung api),
 * 3D-styled floating SVG icon, 3 numbered glass step cards, and local-language audio guide.
 */
export const GuideScreen: React.FC<GuideScreenProps> = ({ onBack, initialTab }) => {
  const insets = useSafeAreaInsets();
  const {
    settings,
    summary,
    isSpeaking,
    speakingSource,
    activeVoiceTranscript,
    playGuideAudio,
    stopAudio,
  } = useApp();

  const region = getRegionById(settings.selectedRegionId);
  const [activeTab, setActiveTab] = useState<GuideTabKey>(
    initialTab ?? region.primaryGuideTab
  );

  // Subtle morph animation whenever the user switches guide tabs
  const contentMorph = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    contentMorph.setValue(0.86);
    Animated.spring(contentMorph, {
      toValue: 1,
      tension: 140,
      friction: 15,
      useNativeDriver: true,
    }).start();
  }, [activeTab, contentMorph]);

  const guide = DISASTER_GUIDES[activeTab];
  const isPlayingHere = isSpeaking && speakingSource === 'guide';

  const handleTabChange = (nextTab: GuideTabKey) => {
    if (isPlayingHere) {
      stopAudio();
    }
    setActiveTab(nextTab);
  };

  return (
    <GradientSurface preset="dark_navy_glow" style={styles.root}>
      {/* Top Bar */}
      <View
        style={[
          styles.header,
          { paddingTop: Math.max(Spacing.lg, insets.top + Spacing.sm) },
        ]}
      >
        <MorphPressable
          onPress={onBack}
          style={styles.backBtn}
          accessibilityRole="button"
          accessibilityLabel="Kembali"
        >
          <MaterialIcons name="arrow-back" size={20} color={Palette.white} />
        </MorphPressable>
        <Text style={styles.headerTitle} numberOfLines={1}>
          {guide.screenTitle}
        </Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Morphing 3-Tab Switcher */}
        <MorphSegmentedControl
          options={GUIDE_TABS}
          value={activeTab}
          onChange={handleTabChange}
          variant="dark"
        />

        {/* Static Disclaimer Pill */}
        <View style={styles.badgePill}>
          <Text style={styles.badgeText}>Panduan, bukan peringatan</Text>
        </View>

        {/* Morphing Illustration & 3 Numbered Glass Steps */}
        <Animated.View
          style={[
            styles.morphContent,
            {
              opacity: contentMorph,
              transform: [{ scale: contentMorph }],
            },
          ]}
        >
          <View style={styles.illustrationWrap}>
            {activeTab === 'earthquake' && <FloatingWaveTile size={96} />}
            {activeTab === 'ground_movement' && <FloatingLandslideTile size={96} />}
            {activeTab === 'volcano' && <FloatingVolcanoTile size={96} />}
          </View>

          <View style={styles.stepsStack}>
            {guide.steps.map((step, idx) => (
              <View key={`${activeTab}_${idx}`} style={styles.stepCard}>
                <View style={styles.stepNumBadge}>
                  <Text style={styles.stepNumText}>{idx + 1}</Text>
                </View>
                <Text style={styles.stepText}>{step}</Text>
              </View>
            ))}
          </View>
        </Animated.View>

        {isPlayingHere && (
          <VoiceTranscriptBanner
            transcript={activeVoiceTranscript}
            language={settings.voiceLanguage}
            onStop={stopAudio}
            variant="dark"
          />
        )}
      </ScrollView>

      {/* Bottom Audio CTA + Attribution */}
      <View style={styles.bottomArea}>
        <MorphPressable
          onPress={() => playGuideAudio(activeTab)}
          style={[styles.listenPill, isPlayingHere && styles.listenPillPlaying]}
          accessibilityRole="button"
        >
          <MaterialIcons
            name={isPlayingHere ? 'stop-circle' : 'volume-up'}
            size={21}
            color={isPlayingHere ? Palette.white : Palette.navyPill}
          />
          <Text
            style={[
              styles.listenPillText,
              isPlayingHere && styles.listenPillTextPlaying,
            ]}
          >
            {isPlayingHere
              ? 'Hentikan suara'
              : `Dengar (Bahasa ${getVoiceLanguageLabel(settings.voiceLanguage)})`}
          </Text>
        </MorphPressable>

        <AttributionFooter
          updatedAtDisplay={summary?.updatedAtDisplay ?? 'Panduan siaga lokal'}
          isOfflineCache={summary?.isOfflineCache ?? false}
          isStaleCache={summary?.isStaleCache ?? false}
          bottomInset={insets.bottom}
          variant="dark"
          compact
        />
      </View>
    </GradientSurface>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.pageMargin,
    paddingBottom: Spacing.sm,
    gap: Spacing.sm,
  },
  backBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: Palette.glassBg,
    borderWidth: 1,
    borderColor: Palette.glassBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    ...Typography.titleLg,
    fontSize: 20,
    color: Palette.white,
    textAlign: 'center',
    flex: 1,
  },
  headerSpacer: {
    width: 42,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.pageMargin,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.md,
    gap: Spacing.md,
  },
  badgePill: {
    alignSelf: 'center',
    backgroundColor: 'rgba(255,255,255,0.09)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
    borderRadius: Radii.full,
    paddingHorizontal: 14,
    paddingVertical: 5,
  },
  badgeText: {
    ...Typography.bodySm,
    color: 'rgba(219, 234, 254, 0.85)',
  },
  morphContent: {
    gap: Spacing.md,
  },
  illustrationWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.xs,
  },
  stepsStack: {
    gap: Spacing.sm + 4,
  },
  stepCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.glassBg,
    borderWidth: 1,
    borderColor: Palette.glassBorder,
    borderRadius: Radii.xl,
    paddingHorizontal: Spacing.md,
    paddingVertical: 16,
    gap: Spacing.md,
  },
  stepNumBadge: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: Palette.cobaltPrimary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumText: {
    ...Typography.labelLg,
    color: Palette.white,
  },
  stepText: {
    ...Typography.titleMd,
    fontSize: 16,
    color: Palette.white,
    flex: 1,
  },
  bottomArea: {
    paddingHorizontal: Spacing.pageMargin,
    paddingTop: Spacing.sm,
    gap: Spacing.xs,
  },
  listenPill: {
    width: '100%',
    minHeight: 54,
    borderRadius: Radii.full,
    backgroundColor: Palette.white,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
  },
  listenPillPlaying: {
    backgroundColor: Palette.emergencyRed,
  },
  listenPillText: {
    ...Typography.labelLg,
    color: Palette.navyPill,
  },
  listenPillTextPlaying: {
    color: Palette.white,
  },
});
