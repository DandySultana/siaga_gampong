import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AttributionFooter } from '../components/AttributionFooter';
import { GradientSurface } from '../components/GradientSurface';
import { MorphPressable } from '../components/MorphPrimitives';
import { VoiceTranscriptBanner } from '../components/VoiceTranscriptBanner';
import { useApp } from '../context/AppContext';
import { getRegionById } from '../data/regions';
import { Palette, Radii, Shadows, Spacing, Typography } from '../theme/tokens';

interface ElderlyHomeScreenProps {
  onOpenSettings: () => void;
  onOpenEmergency: () => void;
  onOpenGuide: () => void;
}

/**
 * Page 8 — Dashboard Lansia (60+) (REDESIGN_APLIKASI.pdf)
 * Ultra-high-contrast dark navy screen, massive region name, 3 giant buttons:
 * White "▶ Dengar", Red "Darurat", Royal Blue "Panduan", plus mandatory MAGMA footer.
 */
export const ElderlyHomeScreen: React.FC<ElderlyHomeScreenProps> = ({
  onOpenSettings,
  onOpenEmergency,
  onOpenGuide,
}) => {
  const insets = useSafeAreaInsets();
  const {
    settings,
    summary,
    isSpeaking,
    speakingSource,
    activeVoiceTranscript,
    playSummaryAudio,
    stopAudio,
  } = useApp();

  const region = getRegionById(settings.selectedRegionId);
  const isPlayingHere = isSpeaking && speakingSource === 'home';

  return (
    <GradientSurface preset="elderly_navy" style={styles.root}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: Math.max(Spacing.lg, insets.top + Spacing.md),
            paddingBottom: Math.max(Spacing.lg + 12, insets.bottom + Spacing.md + 8),
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Pengaturan Pill */}
        <View style={styles.topRow}>
          <MorphPressable
            onPress={onOpenSettings}
            style={styles.settingsPill}
            accessibilityRole="button"
          >
            <MaterialIcons name="settings" size={20} color={Palette.white} />
            <Text style={styles.settingsPillText}>Pengaturan</Text>
          </MorphPressable>
        </View>

        {/* Huge Region Name */}
        <View style={styles.titleArea}>
          <Text style={styles.regionHero} numberOfLines={2}>
            {region.shortName}
          </Text>
          {settings.simulateOfflineMode || summary?.isOfflineCache ? (
            <Text style={styles.offlineTag}>
              {settings.simulateOfflineMode
                ? 'Simulasi Mode Offline Aktif • Data tersimpan'
                : 'Mode offline • Data tersimpan'}
            </Text>
          ) : null}
        </View>

        {/* 3 Giant Action Buttons */}
        <View style={styles.giantStack}>
          <MorphPressable
            onPress={() => playSummaryAudio('home')}
            scaleTo={0.96}
            style={[
              styles.giantWhiteBtn,
              isPlayingHere && styles.giantWhiteBtnActive,
            ]}
            accessibilityRole="button"
            accessibilityLabel={isPlayingHere ? 'Hentikan suara' : 'Dengar info bencana'}
          >
            <MaterialIcons
              name={isPlayingHere ? 'stop' : 'play-arrow'}
              size={38}
              color={isPlayingHere ? Palette.white : Palette.navyPill}
            />
            <Text
              style={[
                styles.giantWhiteText,
                isPlayingHere && styles.giantWhiteTextActive,
              ]}
            >
              {isPlayingHere ? 'Hentikan' : 'Dengar'}
            </Text>
          </MorphPressable>

          {(isPlayingHere || Boolean(activeVoiceTranscript)) && (
            <VoiceTranscriptBanner
              transcript={activeVoiceTranscript}
              language={settings.voiceLanguage}
              onStop={stopAudio}
              variant="dark"
            />
          )}

          <MorphPressable
            onPress={onOpenEmergency}
            scaleTo={0.96}
            style={styles.giantRedBtn}
            accessibilityRole="button"
          >
            <Text style={styles.giantColorText}>Darurat</Text>
          </MorphPressable>

          <MorphPressable
            onPress={onOpenGuide}
            scaleTo={0.96}
            style={styles.giantBlueBtn}
            accessibilityRole="button"
          >
            <Text style={styles.giantColorText}>Panduan</Text>
          </MorphPressable>
        </View>

        {/* High-contrast Mandatory MAGMA Attribution Footer */}
        <AttributionFooter
          updatedAtDisplay={summary?.updatedAtDisplay ?? 'Memuat waktu...'}
          isOfflineCache={summary?.isOfflineCache ?? false}
          isStaleCache={summary?.isStaleCache ?? false}
          bottomInset={insets.bottom}
          variant="elderly"
        />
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
  topRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  settingsPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs + 2,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.24)',
    borderRadius: Radii.full,
    paddingHorizontal: 18,
    minHeight: 48,
  },
  settingsPillText: {
    ...Typography.labelLg,
    fontSize: 17,
    color: Palette.white,
  },
  titleArea: {
    alignItems: 'center',
    gap: 6,
  },
  regionHero: {
    ...Typography.elderlyHero,
    color: Palette.white,
    textAlign: 'center',
  },
  offlineTag: {
    ...Typography.labelMd,
    color: Palette.elderlyHelpYellow,
    textAlign: 'center',
  },
  giantStack: {
    gap: Spacing.md + 2,
    flex: 1,
    justifyContent: 'center',
  },
  giantWhiteBtn: {
    width: '100%',
    minHeight: 108,
    borderRadius: Radii.xl,
    backgroundColor: Palette.white,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    ...Shadows.floatingPill,
  },
  giantWhiteBtnActive: {
    backgroundColor: Palette.warningAmber,
  },
  giantWhiteText: {
    ...Typography.elderlyButton,
    fontSize: 31,
    color: Palette.navyPill,
  },
  giantWhiteTextActive: {
    color: Palette.white,
  },
  giantRedBtn: {
    width: '100%',
    minHeight: 96,
    borderRadius: Radii.xl,
    backgroundColor: Palette.emergencyRed,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.floatingPill,
  },
  giantBlueBtn: {
    width: '100%',
    minHeight: 96,
    borderRadius: Radii.xl,
    backgroundColor: Palette.elderlyBlueCard,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.blueGlow,
  },
  giantColorText: {
    ...Typography.elderlyButton,
    fontSize: 30,
    color: Palette.white,
  },
});
