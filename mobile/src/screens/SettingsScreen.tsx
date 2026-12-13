import React from 'react';
import { ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import Slider from '@react-native-community/slider';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GradientSurface } from '../components/GradientSurface';
import {
  MorphPressable,
  MorphSegmentedControl,
} from '../components/MorphPrimitives';
import { VoiceTranscriptBanner } from '../components/VoiceTranscriptBanner';
import { useApp } from '../context/AppContext';
import { Palette, Radii, Spacing, Typography } from '../theme/tokens';
import { AlertFilterMode, VoiceLanguage } from '../types/geohazard';

interface SettingsScreenProps {
  onBack: () => void;
  onOpenPermissionCheck: () => void;
  onOpenFamily: () => void;
  onSwitchToElderly: () => void;
}

const LANG_OPTIONS: { value: VoiceLanguage; label: string }[] = [
  { value: 'id', label: 'Indonesia' },
  { value: 'aceh', label: 'Aceh' },
  { value: 'gayo', label: 'Gayo' },
];

const FILTER_OPTIONS: { value: AlertFilterMode; label: string }[] = [
  { value: 'important', label: 'Yang penting' },
  { value: 'all', label: 'Semua info' },
];

/**
 * Page 18 — Pengaturan (REDESIGN_APLIKASI.pdf)
 * Dark navy glow, smooth morphing language & alert filter pills, Volume slider,
 * hazard & quiet-hours toggles, 3 shortcut pills (Cek notifikasi, Keluarga, Mode mudah),
 * and bottom white pill "Uji suara".
 */
export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  onBack,
  onOpenPermissionCheck,
  onOpenFamily,
  onSwitchToElderly,
}) => {
  const insets = useSafeAreaInsets();
  const {
    settings,
    isSpeaking,
    speakingSource,
    activeVoiceTranscript,
    setVoiceLanguage,
    setAlertFilterMode,
    setVoiceVolume,
    toggleHazard,
    toggleQuietHours,
    toggleOverrideQuietForSiagaAwas,
    toggleSimulateOffline,
    playTestAudio,
    stopAudio,
  } = useApp();

  const isPlayingTest = isSpeaking && speakingSource === 'test';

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
          style={styles.backPill}
          accessibilityRole="button"
        >
          <MaterialIcons name="arrow-back" size={18} color={Palette.white} />
          <Text style={styles.backPillText}>Kembali</Text>
        </MorphPressable>
        <Text style={styles.headerTitle}>Pengaturan</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(Spacing.xl + 20, insets.bottom + Spacing.lg + 8) },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Language Morph Switcher */}
        <MorphSegmentedControl
          options={LANG_OPTIONS}
          value={settings.voiceLanguage}
          onChange={(lang) => setVoiceLanguage(lang)}
          variant="dark"
        />

        {/* Alert Importance Filter Morph Switcher */}
        <View style={styles.filterBlock}>
          <MorphSegmentedControl
            options={FILTER_OPTIONS}
            value={settings.alertFilterMode}
            onChange={(mode) => setAlertFilterMode(mode)}
            variant="dark"
          />
          <Text style={styles.filterCaption}>
            {settings.alertFilterMode === 'important'
              ? 'Hanya Waspada (Level II) ke atas, erupsi, serta laporan gempa & longsor baru'
              : 'Semua pembaruan MAGMA, termasuk status Level I (Normal) & pantauan rutin'}
          </Text>
        </View>

        {/* Volume Glass Card */}
        <View style={styles.glassCard}>
          <View style={styles.volumeTop}>
            <Text style={styles.cardLabel}>Volume</Text>
            <Text style={styles.volumeVal}>{settings.voiceVolume}%</Text>
          </View>
          <Slider
            minimumValue={0}
            maximumValue={100}
            step={5}
            value={settings.voiceVolume}
            onValueChange={(v) => setVoiceVolume(v)}
            minimumTrackTintColor="#60A5FA"
            maximumTrackTintColor="rgba(255,255,255,0.22)"
            thumbTintColor={Palette.white}
          />
        </View>

        {/* Hazard & Quiet Hours Toggles Glass Card */}
        <View style={styles.glassCardNoPad}>
          {[
            {
              label: 'Gempa bumi',
              value: settings.enabledHazards.earthquake,
              onToggle: () => toggleHazard('earthquake'),
            },
            {
              label: 'Longsor',
              value: settings.enabledHazards.ground_movement,
              onToggle: () => toggleHazard('ground_movement'),
            },
            {
              label: 'Gunung api',
              value: settings.enabledHazards.volcano,
              onToggle: () => toggleHazard('volcano'),
            },
            {
              label: 'Senyap 22.00–05.00',
              value: settings.quietHoursEnabled,
              onToggle: toggleQuietHours,
            },
            {
              label: 'Siaga & Awas tetap bunyi',
              value: settings.overrideQuietForSiagaAwas,
              onToggle: toggleOverrideQuietForSiagaAwas,
            },
            {
              label: 'Simulasi mode offline',
              value: settings.simulateOfflineMode,
              onToggle: toggleSimulateOffline,
            },
          ].map((item, idx, arr) => (
            <View
              key={item.label}
              style={[
                styles.toggleRow,
                idx < arr.length - 1 && styles.toggleDivider,
              ]}
            >
              <Text style={styles.toggleLabel}>{item.label}</Text>
              <Switch
                value={item.value}
                onValueChange={item.onToggle}
                trackColor={{
                  false: 'rgba(255,255,255,0.2)',
                  true: '#2563EB',
                }}
                thumbColor={Palette.white}
              />
            </View>
          ))}
        </View>

        {/* 3 Shortcut Pills: Cek notifikasi | Keluarga | Mode mudah */}
        <View style={styles.shortcutRow}>
          <MorphPressable
            onPress={onOpenPermissionCheck}
            style={styles.shortcutPill}
          >
            <MaterialIcons name="notifications-none" size={18} color="#93C5FD" />
            <Text style={styles.shortcutText} numberOfLines={1}>
              Cek notifikasi
            </Text>
          </MorphPressable>

          <MorphPressable onPress={onOpenFamily} style={styles.shortcutPill}>
            <MaterialIcons name="group" size={18} color="#93C5FD" />
            <Text style={styles.shortcutText} numberOfLines={1}>
              Keluarga
            </Text>
          </MorphPressable>

          <MorphPressable
            onPress={onSwitchToElderly}
            style={[styles.shortcutPill, styles.easyModePill]}
          >
            <MaterialIcons name="accessibility-new" size={18} color="#FDE68A" />
            <Text style={[styles.shortcutText, styles.easyModeText]} numberOfLines={1}>
              Mode mudah
            </Text>
          </MorphPressable>
        </View>

        {isPlayingTest && (
          <VoiceTranscriptBanner
            transcript={activeVoiceTranscript}
            language={settings.voiceLanguage}
            onStop={stopAudio}
            variant="dark"
          />
        )}

        {/* Bottom White Pill: Uji suara */}
        <MorphPressable
          onPress={() => playTestAudio(settings.voiceLanguage, 'test')}
          style={[styles.testPill, isPlayingTest && styles.testPillActive]}
          accessibilityRole="button"
        >
          <MaterialIcons
            name={isPlayingTest ? 'stop-circle' : 'volume-up'}
            size={21}
            color={isPlayingTest ? Palette.white : Palette.navyPill}
          />
          <Text
            style={[
              styles.testPillText,
              isPlayingTest && styles.testPillTextActive,
            ]}
          >
            {isPlayingTest ? 'Hentikan suara' : 'Uji suara'}
          </Text>
        </MorphPressable>
      </ScrollView>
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
  },
  backPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Palette.glassBg,
    borderWidth: 1,
    borderColor: Palette.glassBorder,
    borderRadius: Radii.full,
    paddingHorizontal: 13,
    minHeight: 38,
  },
  backPillText: {
    ...Typography.labelSm,
    color: Palette.white,
  },
  headerTitle: {
    ...Typography.titleLg,
    fontSize: 19,
    color: Palette.white,
  },
  headerSpacer: {
    width: 82,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.pageMargin,
    paddingTop: Spacing.sm,
    gap: Spacing.md,
  },
  filterBlock: {
    gap: 6,
  },
  filterCaption: {
    ...Typography.bodySm,
    color: 'rgba(219, 234, 254, 0.65)',
    textAlign: 'center',
  },
  glassCard: {
    backgroundColor: Palette.glassBg,
    borderWidth: 1,
    borderColor: Palette.glassBorder,
    borderRadius: Radii.xl,
    padding: Spacing.md,
    gap: Spacing.xs,
  },
  volumeTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardLabel: {
    ...Typography.titleMd,
    color: Palette.white,
  },
  volumeVal: {
    ...Typography.labelMd,
    color: '#93C5FD',
  },
  glassCardNoPad: {
    backgroundColor: Palette.glassBg,
    borderWidth: 1,
    borderColor: Palette.glassBorder,
    borderRadius: Radii.xl,
    overflow: 'hidden',
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    paddingVertical: 12,
  },
  toggleDivider: {
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.09)',
  },
  toggleLabel: {
    ...Typography.bodyLg,
    fontSize: 15,
    color: Palette.white,
    flex: 1,
  },
  shortcutRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  shortcutPill: {
    flex: 1,
    backgroundColor: Palette.glassBg,
    borderWidth: 1,
    borderColor: Palette.glassBorder,
    borderRadius: Radii.lg,
    paddingVertical: 13,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  shortcutText: {
    ...Typography.labelSm,
    fontSize: 11.5,
    color: Palette.white,
    textAlign: 'center',
  },
  easyModePill: {
    backgroundColor: 'rgba(181, 78, 12, 0.25)',
    borderColor: 'rgba(253, 230, 138, 0.35)',
  },
  easyModeText: {
    color: '#FDE68A',
  },
  testPill: {
    width: '100%',
    minHeight: 54,
    borderRadius: Radii.full,
    backgroundColor: Palette.white,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    marginTop: 2,
  },
  testPillActive: {
    backgroundColor: Palette.emergencyRed,
  },
  testPillText: {
    ...Typography.labelLg,
    color: Palette.navyPill,
  },
  testPillTextActive: {
    color: Palette.white,
  },
});
