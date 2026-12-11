import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { MaterialCommunityIcons, MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AttributionFooter } from '../components/AttributionFooter';
import { HazardCard } from '../components/HazardCard';
import { MascotBadge } from '../components/MascotBadge';
import { SiagaLogo } from '../components/SiagaLogo';
import { VoiceTranscriptBanner } from '../components/VoiceTranscriptBanner';
import { useApp } from '../context/AppContext';
import { getRegionById } from '../data/regions';
import { getVoiceLanguageLabel } from '../data/voiceScripts';
import { Colors, Radii, Spacing, Typography } from '../theme/tokens';
import { HazardCardData } from '../types/geohazard';

interface HomeScreenProps {
  onOpenDetail: (hazard: HazardCardData) => void;
  onOpenSettings: () => void;
  onOpenPreviewHub: () => void;
  onChangeRegion: () => void;
}

/**
 * Screen 2 — Beranda (faithful to 2._beranda/code.html)
 * Displays 3 geohazard cards, complementary Open-Meteo rain info (clearly separated),
 * one-tap local voice button, widget/lock-screen demo shortcut, and sticky 3-line attribution.
 */
export const HomeScreen: React.FC<HomeScreenProps> = ({
  onOpenDetail,
  onOpenSettings,
  onOpenPreviewHub,
  onChangeRegion,
}) => {
  const insets = useSafeAreaInsets();
  const {
    summary,
    settings,
    isLoadingData,
    isSpeaking,
    speakingSource,
    activeVoiceTranscript,
    refreshSummary,
    playSummaryAudio,
    stopAudio,
  } = useApp();

  if (!summary) {
    return (
      <View style={styles.loadingState}>
        <ActivityIndicator size="large" color={Colors.light.primary} />
        <Text style={styles.loadingText}>Memuat data Siaga Gampong...</Text>
      </View>
    );
  }

  const regionInfo = getRegionById(summary.regionId);
  // Show only geological hazards relevant to the selected kabupaten/kota, in local priority order
  const orderedCards: HazardCardData[] = regionInfo.relevantHazards
    .filter((category) => settings.enabledHazards[category])
    .map((category) => summary.hazards[category]);

  const isPlayingHere = isSpeaking && speakingSource === 'home';

  return (
    <View style={styles.root}>
      {/* Top Header */}
      <View
        style={[
          styles.header,
          { paddingTop: Math.max(Spacing.lg, insets.top + Spacing.sm) },
        ]}
      >
        <Pressable
          onPress={onChangeRegion}
          style={({ pressed }) => [styles.headerLeft, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel="Ganti daerah pilihan"
        >
          <SiagaLogo size={36} iconSize={22} />
          <View>
            <Text style={styles.appLabel}>Siaga Gampong</Text>
            <View style={styles.regionRow}>
              <Text style={styles.regionTitle}>{summary.regionName}</Text>
              <MaterialIcons
                name="keyboard-arrow-down"
                size={20}
                color={Colors.light.onSurfaceVariant}
              />
            </View>
          </View>
        </Pressable>

        <View style={styles.headerActions}>
          <Pressable
            onPress={onOpenPreviewHub}
            style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel="Pratinjau Widget dan Notifikasi"
          >
            <MaterialCommunityIcons
              name="widgets-outline"
              size={21}
              color={Colors.light.primary}
            />
          </Pressable>

          <Pressable
            onPress={onOpenSettings}
            style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel="Pengaturan"
          >
            <MaterialIcons name="settings" size={22} color={Colors.light.onSurface} />
          </Pressable>
        </View>
      </View>

      {/* Main Content */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isLoadingData}
            onRefresh={refreshSummary}
            tintColor={Colors.light.primary}
          />
        }
      >
        {/* Offline / Stale-Cache Banner (Lampiran Bagian 8 angka 4) */}
        {summary.isOfflineCache || summary.isStaleCache ? (
          <View style={styles.offlineBanner}>
            <MaterialIcons name="cloud-off" size={18} color={Colors.light.onWarningContainer} />
            <Text style={styles.offlineBannerText}>
              {summary.isOfflineCache
                ? `Mode offline — bukan data terkini. Menampilkan data terakhir tersimpan (${summary.updatedAtDisplay}).`
                : `Data arsip/cache — bukan data terkini (${summary.updatedAtDisplay}). Tarik layar ke bawah untuk menyegarkan.`}
            </Text>
          </View>
        ) : null}

        {/* Region-Relevant Context & Complementary Open-Meteo Strip (Strictly Separated from MAGMA) */}
        <Pressable
          onPress={onOpenPreviewHub}
          style={({ pressed }) => [styles.companionCard, pressed && styles.pressed]}
        >
          <MascotBadge mood={summary.widgetMood} size={44} />
          <View style={styles.companionTextCol}>
            <Text style={styles.companionTitle}>
              Fokus wilayah: {regionInfo.riskTags.join(' • ')}
            </Text>
            <Text style={styles.companionWeather}>
              {summary.openMeteo.conditionLabel} ({summary.openMeteo.precipitationMmPerHour} mm/jam,{' '}
              {summary.openMeteo.temperatureC}°C) — {summary.openMeteo.sourceLabel}
            </Text>
          </View>
          <MaterialCommunityIcons
            name="cellphone-screenshot"
            size={18}
            color={Colors.light.primary}
          />
        </Pressable>

        {/* 3 Geohazard Cards */}
        {orderedCards.length > 0 ? (
          orderedCards.map((card) => (
            <HazardCard key={card.id} hazard={card} onPress={onOpenDetail} />
          ))
        ) : (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>Semua jenis bencana dinonaktifkan</Text>
            <Text style={styles.emptyText}>
              Aktifkan minimal satu kategori bencana di halaman Pengaturan untuk melihat informasi MAGMA.
            </Text>
          </View>
        )}

        {/* Primary Audio Action */}
        <View style={styles.audioSection}>
          <Pressable
            onPress={() => playSummaryAudio('home')}
            style={({ pressed }) => [
              styles.audioButton,
              isPlayingHere && styles.audioButtonPlaying,
              pressed && styles.pressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel="Putar ringkasan suara"
          >
            <MaterialIcons
              name={isPlayingHere ? 'stop-circle' : 'volume-up'}
              size={22}
              color={Colors.light.onPrimary}
            />
            <Text style={styles.audioButtonText}>
              {isPlayingHere
                ? 'Hentikan suara'
                : `Putar suara (${getVoiceLanguageLabel(settings.voiceLanguage)})`}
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
        updatedAtDisplay={summary.updatedAtDisplay}
        isOfflineCache={summary.isOfflineCache}
        isStaleCache={summary.isStaleCache}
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
  loadingState: {
    flex: 1,
    backgroundColor: Colors.light.surface,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
  },
  loadingText: {
    ...Typography.bodyMd,
    color: Colors.light.onSurfaceVariant,
  },
  header: {
    paddingHorizontal: Spacing.pageMargin,
    paddingBottom: Spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.md,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    flex: 1,
  },
  appLabel: {
    ...Typography.labelSm,
    color: Colors.light.onSurfaceVariant,
  },
  regionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  regionTitle: {
    ...Typography.headlineMd,
    color: Colors.light.onSurface,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.light.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: Colors.light.outlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.pageMargin,
    paddingVertical: Spacing.md,
    gap: Spacing.md,
  },
  offlineBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.light.warningContainer,
    borderWidth: 1,
    borderColor: Colors.light.warning,
    borderRadius: Radii.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm + 2,
  },
  offlineBannerText: {
    ...Typography.bodySm,
    color: Colors.light.onWarningContainer,
    flex: 1,
  },
  companionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm + 4,
    backgroundColor: Colors.light.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: Colors.light.outlineVariant,
    borderRadius: Radii.lg,
    padding: Spacing.sm + 4,
  },
  companionTextCol: {
    flex: 1,
    gap: 2,
  },
  companionTitle: {
    ...Typography.labelMd,
    color: Colors.light.onSurface,
  },
  companionWeather: {
    ...Typography.bodySm,
    fontSize: 12,
    color: Colors.light.onSurfaceVariant,
  },
  emptyCard: {
    backgroundColor: Colors.light.surfaceContainerLowest,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Colors.light.outlineVariant,
    padding: Spacing.md,
    gap: Spacing.xs,
  },
  emptyTitle: {
    ...Typography.titleMd,
    color: Colors.light.onSurface,
  },
  emptyText: {
    ...Typography.bodyMd,
    color: Colors.light.onSurfaceVariant,
  },
  audioSection: {
    paddingTop: Spacing.xs,
    paddingBottom: Spacing.sm,
    gap: Spacing.sm,
  },
  audioButton: {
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
  audioButtonPlaying: {
    backgroundColor: Colors.light.secondary,
  },
  audioButtonText: {
    ...Typography.labelLg,
    color: Colors.light.onPrimary,
  },
  pressed: {
    opacity: 0.9,
  },
});
