import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons, MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AttributionFooter } from '../components/AttributionFooter';
import { RegionMapCard } from '../components/RegionMapCard';
import { VoiceTranscriptBanner } from '../components/VoiceTranscriptBanner';
import { useApp } from '../context/AppContext';
import { getVoiceLanguageLabel } from '../data/voiceScripts';
import { fetchHazardDetail } from '../services/apiClient';
import { Colors, Radii, Spacing, Typography } from '../theme/tokens';
import { HazardCardData } from '../types/geohazard';

interface DetailScreenProps {
  hazard: HazardCardData;
  onBack: () => void;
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
 * Screen 3 — Detail Informasi (faithful to 3._detail_informasi/code.html)
 */
export const DetailScreen: React.FC<DetailScreenProps> = ({ hazard: initialHazard, onBack }) => {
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

  const regionName = summary?.regionName ?? 'Bener Meriah';
  const isOffline = summary?.isOfflineCache ?? false;

  return (
    <View style={styles.root}>
      {/* Contextual Header */}
      <View
        style={[
          styles.header,
          { paddingTop: Math.max(Spacing.lg, insets.top + Spacing.sm) },
        ]}
      >
        <Pressable
          onPress={onBack}
          style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel="Kembali ke beranda"
        >
          <MaterialIcons name="arrow-back" size={22} color={Colors.light.onSurface} />
        </Pressable>
        <Text style={styles.headerTitle}>Detail informasi</Text>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Category, Time, Title, Full Description */}
        <View style={styles.heroSection}>
          <View style={styles.metaRow}>
            <View
              style={[
                styles.categoryBadge,
                hazard.hasNewInfo ? styles.categoryBadgeWarning : styles.categoryBadgeNeutral,
              ]}
            >
              <MaterialCommunityIcons
                name={getCategoryIcon(hazard.category)}
                size={15}
                color={
                  hazard.hasNewInfo
                    ? Colors.light.onWarningContainer
                    : Colors.light.onPrimaryContainer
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

          <Text style={styles.title}>{hazard.title}</Text>
          <Text style={styles.description}>{hazard.fullDescription}</Text>

          {hazard.officialMetadata && hazard.officialMetadata.length > 0 ? (
            <View style={styles.metaGrid}>
              {hazard.officialMetadata.map((item) => (
                <View key={item.label} style={styles.metaChip}>
                  <Text style={styles.metaChipLabel}>{item.label}</Text>
                  <Text style={styles.metaChipValue}>{item.value}</Text>
                </View>
              ))}
            </View>
          ) : null}
        </View>

        {/* 3-Step Action Guide (Official PVMBG / BPBD static guidance) */}
        <View style={styles.guideCard}>
          <View style={styles.guideHeader}>
            <Text style={styles.guideTitle}>Yang perlu dilakukan</Text>
            <Text style={styles.guideSource}>{hazard.actionStepsSource}</Text>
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
          <Pressable
            onPress={() => playDetailAudio(hazard)}
            style={({ pressed }) => [
              styles.audioButton,
              isPlayingHere && styles.audioButtonPlaying,
              pressed && styles.pressed,
            ]}
            accessibilityRole="button"
          >
            <MaterialIcons
              name={isPlayingHere ? 'stop-circle' : 'volume-up'}
              size={20}
              color={Colors.light.onPrimary}
            />
            <Text style={styles.audioButtonText}>
              {isPlayingHere
                ? 'Hentikan suara'
                : `Dengarkan detail (${getVoiceLanguageLabel(settings.voiceLanguage)})`}
            </Text>
          </Pressable>

          {isPlayingHere ? (
            <VoiceTranscriptBanner
              transcript={activeVoiceTranscript}
              language={settings.voiceLanguage}
              onStop={stopAudio}
            />
          ) : null}
        </View>
      </ScrollView>

      {/* Fixed 3-Line Attribution Footer */}
      <AttributionFooter
        updatedAtDisplay={hazard.publishedAtDisplay}
        isOfflineCache={isOffline}
        isStaleCache={summary?.isStaleCache ?? false}
        bottomInset={insets.bottom}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.light.surface,
  },
  header: {
    paddingHorizontal: Spacing.pageMargin,
    paddingBottom: Spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm + 4,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.light.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: Colors.light.outlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    ...Typography.titleLg,
    color: Colors.light.onSurface,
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
    paddingHorizontal: Spacing.sm + 2,
    paddingVertical: Spacing.xs,
    borderRadius: Radii.full,
  },
  categoryBadgeWarning: {
    backgroundColor: Colors.light.warningContainer,
  },
  categoryBadgeNeutral: {
    backgroundColor: Colors.light.primaryContainer,
  },
  categoryBadgeText: {
    ...Typography.labelSm,
  },
  categoryBadgeTextWarning: {
    color: Colors.light.onWarningContainer,
  },
  categoryBadgeTextNeutral: {
    color: Colors.light.onPrimaryContainer,
  },
  timestampText: {
    ...Typography.monoSm,
    color: Colors.light.onSurfaceVariant,
  },
  title: {
    ...Typography.headlineLg,
    color: Colors.light.onSurface,
  },
  description: {
    ...Typography.bodyLg,
    color: Colors.light.onSurfaceVariant,
  },
  metaGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    paddingTop: Spacing.xs,
  },
  metaChip: {
    backgroundColor: Colors.light.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: Colors.light.outlineVariant,
    borderRadius: Radii.md,
    paddingHorizontal: Spacing.sm + 4,
    paddingVertical: Spacing.sm,
    minWidth: '47%',
    flexGrow: 1,
    gap: 2,
  },
  metaChipLabel: {
    ...Typography.labelSm,
    fontSize: 11,
    color: Colors.light.onSurfaceVariant,
  },
  metaChipValue: {
    ...Typography.labelMd,
    color: Colors.light.onSurface,
  },
  guideCard: {
    backgroundColor: Colors.light.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: Colors.light.outlineVariant,
    borderRadius: Radii.lg,
    padding: Spacing.md,
    gap: Spacing.md,
  },
  guideHeader: {
    gap: 2,
  },
  guideTitle: {
    ...Typography.titleLg,
    color: Colors.light.onSurface,
  },
  guideSource: {
    ...Typography.bodySm,
    color: Colors.light.onSurfaceVariant,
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
    backgroundColor: Colors.light.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumberText: {
    ...Typography.labelMd,
    color: Colors.light.onPrimaryContainer,
  },
  stepText: {
    ...Typography.bodyMd,
    color: Colors.light.onSurface,
    flex: 1,
  },
  audioStack: {
    gap: Spacing.sm,
  },
  audioButton: {
    width: '100%',
    minHeight: 48,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.lg,
  },
  audioButtonPlaying: {
    backgroundColor: Colors.light.secondary,
  },
  audioButtonText: {
    ...Typography.labelMd,
    color: Colors.light.onPrimary,
  },
  pressed: {
    opacity: 0.9,
  },
});
