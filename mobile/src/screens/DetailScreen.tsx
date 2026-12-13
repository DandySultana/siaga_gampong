import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons, MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AttributionFooter } from '../components/AttributionFooter';
import { GradientSurface } from '../components/GradientSurface';
import { MorphPressable } from '../components/MorphPrimitives';
import { RegionMapCard } from '../components/RegionMapCard';
import { VoiceTranscriptBanner } from '../components/VoiceTranscriptBanner';
import { useApp } from '../context/AppContext';
import { getVoiceLanguageLabel } from '../data/voiceScripts';
import { fetchHazardDetail } from '../services/apiClient';
import { Palette, Radii, Shadows, Spacing, Typography } from '../theme/tokens';
import { HazardCardData } from '../types/geohazard';

interface DetailScreenProps {
  hazard: HazardCardData;
  onBack: () => void;
}

function splitDashSubtitle(text: string): { main: string; subtitle?: string } {
  const parts = text.split(/\s+[—–]\s+/);
  if (parts.length <= 1) {
    return { main: text.trim() };
  }
  return {
    main: parts[0].trim(),
    subtitle: parts.slice(1).join(' • ').trim(),
  };
}

function getCategoryIcon(
  category: HazardCardData['category']
): keyof typeof MaterialCommunityIcons.glyphMap {
  switch (category) {
    case 'ground_movement':
      return 'landslide';
    case 'volcano':
      return 'terrain';
    case 'earthquake':
      return 'pulse';
  }
}

/**
 * Detail Informasi — Full official MAGMA details, PVMBG metadata, action steps, and map.
 * Styled to match the cobalt + ice-blue REDESIGN_APLIKASI.pdf visual language.
 */
export const DetailScreen: React.FC<DetailScreenProps> = ({
  hazard: initialHazard,
  onBack,
}) => {
  const insets = useSafeAreaInsets();
  const {
    summary,
    settings,
    isSpeaking,
    speakingSource,
    activeVoiceTranscript,
    playDetailAudio,
    stopAudio,
  } = useApp();
  const [hazard, setHazard] = useState<HazardCardData>(initialHazard);
  const isPlayingHere = isSpeaking && speakingSource === 'detail';

  useEffect(() => {
    setHazard(initialHazard);
    if (!summary || settings.simulateOfflineMode) return;
    let active = true;
    fetchHazardDetail(summary.regionId, initialHazard.category).then((fresh) => {
      if (active && fresh) setHazard(fresh);
    });
    return () => {
      active = false;
    };
  }, [initialHazard, summary, settings.simulateOfflineMode]);

  const regionName = summary?.regionName ?? 'Banda Aceh';
  const isOffline = summary?.isOfflineCache ?? false;
  const titleParts = splitDashSubtitle(hazard.title);
  const cleanGuideSource = hazard.actionStepsSource.replace(/\s+[—–]\s+/g, ' • ');

  return (
    <GradientSurface preset="light_ice_glow" style={styles.root}>
      {/* Contextual Header */}
      <View
        style={[
          styles.header,
          { paddingTop: Math.max(Spacing.lg, insets.top + Spacing.sm) },
        ]}
      >
        <MorphPressable
          onPress={onBack}
          style={styles.backButton}
          accessibilityRole="button"
          accessibilityLabel="Kembali"
        >
          <MaterialIcons name="arrow-back" size={20} color={Palette.inkPrimary} />
        </MorphPressable>
        <Text style={styles.headerTitle}>Detail informasi</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.heroSection}>
          <View style={styles.metaRow}>
            <View
              style={[
                styles.categoryBadge,
                hazard.hasNewInfo
                  ? styles.categoryBadgeWarning
                  : styles.categoryBadgeNeutral,
              ]}
            >
              <MaterialCommunityIcons
                name={getCategoryIcon(hazard.category)}
                size={15}
                color={
                  hazard.hasNewInfo ? Palette.warningAmber : Palette.cobaltPrimary
                }
              />
              <Text
                style={[
                  styles.categoryBadgeText,
                  hazard.hasNewInfo
                    ? styles.categoryBadgeTextWarning
                    : styles.categoryBadgeTextNeutral,
                ]}
              >
                {hazard.categoryLabel}
              </Text>
            </View>

            <Text style={styles.timestampText}>{hazard.publishedAtDisplay}</Text>
          </View>

          <View style={styles.titleBlock}>
            <Text style={styles.title}>{titleParts.main}</Text>
            {titleParts.subtitle ? (
              <Text style={styles.titleSubtitle}>{titleParts.subtitle}</Text>
            ) : null}
          </View>
          <Text style={styles.description}>{hazard.fullDescription}</Text>

          {hazard.officialMetadata && hazard.officialMetadata.length > 0 ? (
            <View style={styles.metaGrid}>
              {hazard.officialMetadata.map((item) => {
                const valueParts = splitDashSubtitle(item.value);
                return (
                  <View key={item.label} style={styles.metaChip}>
                    <Text style={styles.metaChipLabel}>{item.label}</Text>
                    <Text style={styles.metaChipValue}>{valueParts.main}</Text>
                    {valueParts.subtitle ? (
                      <Text style={styles.metaChipSub}>{valueParts.subtitle}</Text>
                    ) : null}
                  </View>
                );
              })}
            </View>
          ) : null}
        </View>

        {/* Official PVMBG / BPBD Action Steps */}
        <View style={styles.guideCard}>
          <View style={styles.guideHeader}>
            <Text style={styles.guideTitle}>Yang perlu dilakukan</Text>
            <Text style={styles.guideSource}>{cleanGuideSource}</Text>
          </View>

          <View style={styles.stepList}>
            {hazard.actionSteps.map((step, index) => (
              <View key={index} style={styles.stepRow}>
                <View style={styles.stepNumberBadge}>
                  <Text style={styles.stepNumberText}>{index + 1}</Text>
                </View>
                <Text style={styles.stepText}>{step}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Region Map Card */}
        <RegionMapCard
          regionName={regionName}
          locationLabel={hazard.locationLabel}
          latitude={hazard.latitude}
          longitude={hazard.longitude}
          isWarning={hazard.hasNewInfo}
          isOfflineCache={isOffline}
        />

        {/* Quick Listen Detail Audio */}
        <View style={styles.audioStack}>
          <MorphPressable
            onPress={() => playDetailAudio(hazard)}
            style={[
              styles.audioButton,
              isPlayingHere && styles.audioButtonPlaying,
            ]}
            accessibilityRole="button"
          >
            <MaterialIcons
              name={isPlayingHere ? 'stop-circle' : 'volume-up'}
              size={20}
              color={Palette.white}
            />
            <Text style={styles.audioButtonText}>
              {isPlayingHere
                ? 'Hentikan suara'
                : `Dengarkan detail (${getVoiceLanguageLabel(settings.voiceLanguage)})`}
            </Text>
          </MorphPressable>

          {isPlayingHere ? (
            <VoiceTranscriptBanner
              transcript={activeVoiceTranscript}
              language={settings.voiceLanguage}
              onStop={stopAudio}
              variant="light"
            />
          ) : null}
        </View>
      </ScrollView>

      <AttributionFooter
        updatedAtDisplay={hazard.publishedAtDisplay}
        isOfflineCache={isOffline}
        isStaleCache={summary?.isStaleCache ?? false}
        bottomInset={insets.bottom}
        variant="light"
      />
    </GradientSurface>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  header: {
    paddingHorizontal: Spacing.pageMargin,
    paddingBottom: Spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: Palette.white,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.softCard,
  },
  headerTitle: {
    ...Typography.titleLg,
    fontSize: 19,
    color: Palette.inkPrimary,
  },
  headerSpacer: {
    width: 42,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.pageMargin,
    paddingVertical: Spacing.md,
    gap: Spacing.lg,
  },
  heroSection: {
    gap: Spacing.sm,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  categoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: Radii.full,
  },
  categoryBadgeWarning: {
    backgroundColor: Palette.warningAmberBg,
  },
  categoryBadgeNeutral: {
    backgroundColor: Palette.cobaltSoft,
  },
  categoryBadgeText: {
    ...Typography.labelSm,
  },
  categoryBadgeTextWarning: {
    color: Palette.warningAmber,
  },
  categoryBadgeTextNeutral: {
    color: Palette.cobaltPrimary,
  },
  timestampText: {
    ...Typography.monoSm,
    color: Palette.inkSecondary,
  },
  titleBlock: {
    gap: 4,
  },
  title: {
    ...Typography.headlineLg,
    color: Palette.inkPrimary,
  },
  titleSubtitle: {
    ...Typography.labelLg,
    fontSize: 15,
    color: Palette.cobaltPrimary,
  },
  description: {
    ...Typography.bodyLg,
    color: Palette.inkSecondary,
  },
  metaGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm + 2,
    paddingTop: Spacing.xs,
  },
  metaChip: {
    backgroundColor: Palette.white,
    borderWidth: 1,
    borderColor: Palette.hairlineLight,
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 13,
    minWidth: '47%',
    flexGrow: 1,
    gap: 3,
    ...Shadows.softCard,
  },
  metaChipLabel: {
    ...Typography.labelSm,
    fontSize: 11.5,
    color: Palette.inkMuted,
  },
  metaChipValue: {
    ...Typography.titleMd,
    fontSize: 15,
    color: Palette.inkPrimary,
  },
  metaChipSub: {
    ...Typography.bodySm,
    fontSize: 12.5,
    color: Palette.inkSecondary,
  },
  guideCard: {
    backgroundColor: Palette.white,
    borderWidth: 1,
    borderColor: Palette.hairlineLight,
    borderRadius: Radii.xl,
    padding: Spacing.md + 2,
    gap: Spacing.md,
    ...Shadows.softCard,
  },
  guideHeader: {
    gap: 2,
  },
  guideTitle: {
    ...Typography.titleLg,
    color: Palette.inkPrimary,
  },
  guideSource: {
    ...Typography.bodySm,
    color: Palette.inkSecondary,
  },
  stepList: {
    gap: Spacing.md,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm + 2,
  },
  stepNumberBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Palette.cobaltSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumberText: {
    ...Typography.labelMd,
    color: Palette.cobaltPrimary,
  },
  stepText: {
    ...Typography.bodyMd,
    color: Palette.inkPrimary,
    flex: 1,
  },
  audioStack: {
    gap: Spacing.sm,
  },
  audioButton: {
    width: '100%',
    minHeight: 54,
    borderRadius: Radii.full,
    backgroundColor: Palette.navyPill,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.lg,
  },
  audioButtonPlaying: {
    backgroundColor: Palette.emergencyRed,
  },
  audioButtonText: {
    ...Typography.labelLg,
    color: Palette.white,
  },
});
