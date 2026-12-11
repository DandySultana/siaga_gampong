import React from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import Slider from '@react-native-community/slider';
import { MaterialCommunityIcons, MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { VoiceTranscriptBanner } from '../components/VoiceTranscriptBanner';
import { useApp } from '../context/AppContext';
import { getRegionById } from '../data/regions';
import { isWithinQuietHours } from '../services/voiceService';
import { Colors, Radii, Spacing, Typography } from '../theme/tokens';
import { VoiceLanguage } from '../types/geohazard';

interface SettingsScreenProps {
  onBack: () => void;
  onChangeRegion: () => void;
  onOpenPreviewHub: () => void;
}

const VOICE_OPTIONS: { id: VoiceLanguage; label: string }[] = [
  { id: 'id', label: 'Indonesia' },
  { id: 'aceh', label: 'Aceh' },
  { id: 'gayo', label: 'Gayo' },
];

/**
 * Screen 4 — Pengaturan (faithful to 4._pengaturan/code.html)
 */
export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  onBack,
  onChangeRegion,
  onOpenPreviewHub,
}) => {
  const insets = useSafeAreaInsets();
  const {
    settings,
    isSpeaking,
    speakingSource,
    activeVoiceTranscript,
    toggleHazard,
    setVoiceLanguage,
    setVoiceVolume,
    toggleQuietHours,
    toggleSimulateOffline,
    playTestAudio,
    stopAudio,
  } = useApp();
  const quietNow = settings.quietHoursEnabled && isWithinQuietHours();

  const regionName = settings.selectedRegionId
    ? getRegionById(settings.selectedRegionId).name
    : 'Bener Meriah';
  const isTestingAudio = isSpeaking && speakingSource === 'test';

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
        <Text style={styles.headerTitle}>Pengaturan</Text>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Daerah Pilihan */}
        <View style={styles.regionCard}>
          <View style={styles.regionInfo}>
            <Text style={styles.smallLabel}>Daerah pilihan</Text>
            <Text style={styles.regionName}>{regionName}</Text>
          </View>
          <Pressable
            onPress={onChangeRegion}
            style={({ pressed }) => [styles.changeBtn, pressed && styles.pressed]}
          >
            <Text style={styles.changeBtnText}>Ubah</Text>
          </Pressable>
        </View>

        {/* Pilihan Jenis Bencana */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Jenis bencana</Text>

          <View style={styles.toggleRow}>
            <Text style={styles.toggleLabel}>Gempa bumi</Text>
            <Switch
              value={settings.enabledHazards.earthquake}
              onValueChange={() => toggleHazard('earthquake')}
              trackColor={{
                false: Colors.light.surfaceContainerHigh,
                true: Colors.light.primary,
              }}
              thumbColor={Colors.light.onPrimary}
            />
          </View>

          <View style={styles.toggleRow}>
            <Text style={styles.toggleLabel}>Gerakan tanah</Text>
            <Switch
              value={settings.enabledHazards.ground_movement}
              onValueChange={() => toggleHazard('ground_movement')}
              trackColor={{
                false: Colors.light.surfaceContainerHigh,
                true: Colors.light.primary,
              }}
              thumbColor={Colors.light.onPrimary}
            />
          </View>

          <View style={styles.toggleRow}>
            <Text style={styles.toggleLabel}>Gunung api</Text>
            <Switch
              value={settings.enabledHazards.volcano}
              onValueChange={() => toggleHazard('volcano')}
              trackColor={{
                false: Colors.light.surfaceContainerHigh,
                true: Colors.light.primary,
              }}
              thumbColor={Colors.light.onPrimary}
            />
          </View>
        </View>

        {/* Bahasa Suara, Volume & Jam Senyap */}
        <View style={styles.card}>
          <View style={styles.subSection}>
            <Text style={styles.sectionTitle}>Bahasa suara</Text>
            <View style={styles.langGrid}>
              {VOICE_OPTIONS.map((opt) => {
                const active = settings.voiceLanguage === opt.id;
                return (
                  <Pressable
                    key={opt.id}
                    onPress={() => setVoiceLanguage(opt.id)}
                    style={({ pressed }) => [
                      styles.langButton,
                      active ? styles.langButtonActive : styles.langButtonIdle,
                      pressed && styles.pressed,
                    ]}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                  >
                    <Text
                      style={[
                        styles.langButtonText,
                        active ? styles.langButtonTextActive : styles.langButtonTextIdle,
                      ]}
                    >
                      {opt.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Volume Slider */}
          <View style={styles.subSection}>
            <View style={styles.sliderHeader}>
              <Text style={styles.sectionTitle}>Volume suara</Text>
              <Text style={styles.monoValue}>{settings.voiceVolume}%</Text>
            </View>
            <Slider
              minimumValue={0}
              maximumValue={100}
              step={5}
              value={settings.voiceVolume}
              onValueChange={(val) => setVoiceVolume(val)}
              minimumTrackTintColor={Colors.light.primary}
              maximumTrackTintColor={Colors.light.surfaceContainer}
              thumbTintColor={Colors.light.primary}
            />
          </View>

          {/* Jam Senyap */}
          <View style={styles.quietRow}>
            <View style={styles.regionInfo}>
              <Text style={styles.sectionTitle}>Jam senyap</Text>
              <Text style={styles.monoSub}>{settings.quietHoursRange}</Text>
              <Text style={styles.helperText}>
                {!settings.quietHoursEnabled
                  ? 'Nonaktif — notifikasi suara tetap berbunyi 24 jam'
                  : quietNow
                    ? 'Aktif sekarang — notifikasi otomatis disenyapkan'
                    : 'Siaga — otomatis senyap pada 22.00 – 05.00 WIB'}
              </Text>
            </View>
            <Switch
              value={settings.quietHoursEnabled}
              onValueChange={toggleQuietHours}
              trackColor={{
                false: Colors.light.surfaceContainerHigh,
                true: Colors.light.primary,
              }}
              thumbColor={Colors.light.onPrimary}
            />
          </View>
        </View>

        {/* Offline Mode & Widget/Notification Preview Tools */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Simulasi & pratinjau</Text>

          <View style={styles.toggleRow}>
            <View style={styles.regionInfo}>
              <Text style={styles.toggleLabel}>Mode offline (data arsip)</Text>
              <Text style={styles.helperText}>
                Uji tampilan data terakhir tersimpan tanpa koneksi internet
              </Text>
            </View>
            <Switch
              value={settings.simulateOfflineMode}
              onValueChange={toggleSimulateOffline}
              trackColor={{
                false: Colors.light.surfaceContainerHigh,
                true: Colors.light.warning,
              }}
              thumbColor={Colors.light.onPrimary}
            />
          </View>

          <Pressable
            onPress={onOpenPreviewHub}
            style={({ pressed }) => [styles.previewRowBtn, pressed && styles.pressed]}
          >
            <MaterialCommunityIcons
              name="widgets-outline"
              size={20}
              color={Colors.light.primary}
            />
            <Text style={styles.previewRowText}>
              Pratinjau Widget Layar Utama & Notifikasi
            </Text>
            <MaterialIcons name="chevron-right" size={20} color={Colors.light.primary} />
          </Pressable>
        </View>
      </ScrollView>

      {/* Bottom Test Sound Button */}
      <View
        style={[
          styles.footer,
          { paddingBottom: Math.max(Spacing.lg, insets.bottom + Spacing.md) },
        ]}
      >
        {isTestingAudio ? (
          <VoiceTranscriptBanner
            transcript={activeVoiceTranscript}
            language={settings.voiceLanguage}
            onStop={stopAudio}
          />
        ) : null}
        <Pressable
          onPress={playTestAudio}
          style={({ pressed }) => [
            styles.testButton,
            isTestingAudio && styles.testButtonPlaying,
            pressed && styles.pressed,
          ]}
          accessibilityRole="button"
        >
          <MaterialIcons
            name={isTestingAudio ? 'stop-circle' : 'volume-up'}
            size={22}
            color={Colors.light.onPrimary}
          />
          <Text style={styles.testButtonText}>
            {isTestingAudio ? 'Menghentikan contoh suara...' : 'Uji suara'}
          </Text>
        </Pressable>
      </View>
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
    ...Typography.headlineMd,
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
  regionCard: {
    backgroundColor: Colors.light.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: Colors.light.outlineVariant,
    borderRadius: Radii.lg,
    padding: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.md,
  },
  regionInfo: {
    flex: 1,
    gap: 2,
  },
  smallLabel: {
    ...Typography.labelSm,
    color: Colors.light.onSurfaceVariant,
  },
  regionName: {
    ...Typography.titleLg,
    color: Colors.light.onSurface,
  },
  changeBtn: {
    paddingHorizontal: Spacing.sm + 4,
    paddingVertical: Spacing.xs + 2,
    borderRadius: Radii.sm,
    backgroundColor: Colors.light.primaryContainer,
  },
  changeBtnText: {
    ...Typography.labelMd,
    color: Colors.light.primary,
  },
  card: {
    backgroundColor: Colors.light.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: Colors.light.outlineVariant,
    borderRadius: Radii.lg,
    padding: Spacing.md,
    gap: Spacing.md,
  },
  sectionTitle: {
    ...Typography.titleMd,
    fontFamily: Typography.headlineMd.fontFamily,
    color: Colors.light.onSurface,
  },
  subSection: {
    gap: Spacing.sm,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.md,
  },
  toggleLabel: {
    ...Typography.bodyLg,
    color: Colors.light.onSurface,
  },
  helperText: {
    ...Typography.bodySm,
    color: Colors.light.onSurfaceVariant,
  },
  langGrid: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  langButton: {
    flex: 1,
    paddingVertical: Spacing.sm + 2,
    paddingHorizontal: Spacing.sm,
    borderRadius: Radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  langButtonActive: {
    backgroundColor: Colors.light.primary,
  },
  langButtonIdle: {
    backgroundColor: Colors.light.surfaceContainerLow,
  },
  langButtonText: {
    ...Typography.labelMd,
  },
  langButtonTextActive: {
    color: Colors.light.onPrimary,
  },
  langButtonTextIdle: {
    color: Colors.light.onSurface,
  },
  sliderHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  monoValue: {
    ...Typography.monoSm,
    color: Colors.light.primary,
  },
  monoSub: {
    ...Typography.monoSm,
    color: Colors.light.onSurfaceVariant,
  },
  quietRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.md,
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.light.outlineVariant,
  },
  previewRowBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.light.primaryContainer,
    borderRadius: Radii.md,
    padding: Spacing.sm + 4,
  },
  previewRowText: {
    ...Typography.labelMd,
    color: Colors.light.onPrimaryContainer,
    flex: 1,
  },
  footer: {
    paddingHorizontal: Spacing.pageMargin,
    paddingTop: Spacing.sm,
    gap: Spacing.sm,
  },
  testButton: {
    width: '100%',
    minHeight: 52,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.lg,
  },
  testButtonPlaying: {
    backgroundColor: Colors.light.secondary,
  },
  testButtonText: {
    ...Typography.labelLg,
    color: Colors.light.onPrimary,
  },
  pressed: {
    opacity: 0.9,
  },
});
