import React, { useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons, MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AttributionFooter } from '../components/AttributionFooter';
import { GradientSurface } from '../components/GradientSurface';
import {
  FloatingLandslideTile,
  FloatingWaveTile,
} from '../components/Illustrations';
import { MorphPressable } from '../components/MorphPrimitives';
import { VoiceTranscriptBanner } from '../components/VoiceTranscriptBanner';
import { useApp } from '../context/AppContext';
import { getRegionById } from '../data/regions';
import { Palette, Radii, Spacing, Typography } from '../theme/tokens';
import { HazardCardData } from '../types/geohazard';

interface HomeScreenProps {
  onChangeRegion: () => void;
  onOpenSettings: () => void;
  onOpenGuide: () => void;
  onOpenEmergency: () => void;
  onOpenEmergencyBag: () => void;
  onOpenWidgetHub: () => void;
  onOpenDetail: (hazard: HazardCardData) => void;
}

/**
 * Page 6 — Dashboard Anak Muda / Dewasa (Exact match to REDESIGN_APLIKASI.pdf Page 6)
 * Full-bleed dark-cobalt hero card with floating 3D wave/landslide artwork & ringed play button,
 * equal 50/50 hazard cards with icon tiles, full-width cobalt Open-Meteo bar,
 * equal 50/50 Darurat & Tas siaga pills, mandatory 3-line MAGMA footer, and floating bottom nav.
 */
export const HomeScreen: React.FC<HomeScreenProps> = ({
  onChangeRegion,
  onOpenSettings,
  onOpenGuide,
  onOpenEmergency,
  onOpenEmergencyBag,
  onOpenWidgetHub,
  onOpenDetail,
}) => {
  const insets = useSafeAreaInsets();
  const {
    summary,
    settings,
    isSpeaking,
    speakingSource,
    activeVoiceTranscript,
    refreshSummary,
    setAlertFilterMode,
    toggleSimulateOffline,
    playSummaryAudio,
    stopAudio,
  } = useApp();

  const [refreshing, setRefreshing] = useState(false);

  const region = getRegionById(settings.selectedRegionId);
  const isGayoHighland = region.id === 'aceh_tengah' || region.id === 'bener_meriah';
  const isPlayingHere = isSpeaking && speakingSource === 'home';

  const onRefresh = async () => {
    setRefreshing(true);
    await refreshSummary();
    setRefreshing(false);
  };

  const isImportantHazard = (hazard: HazardCardData): boolean => {
    if (hazard.category === 'volcano') {
      return (hazard.officialLevel ?? 1) >= 2 || hazard.hasNewInfo;
    }
    return hazard.hasNewInfo;
  };

  const enabledHazards: HazardCardData[] = summary
    ? region.relevantHazards
        .filter((cat) => settings.enabledHazards[cat])
        .map((cat) => summary.hazards[cat])
    : [];

  const visibleHazards: HazardCardData[] =
    settings.alertFilterMode === 'important'
      ? enabledHazards.filter(isImportantHazard)
      : enabledHazards;

  const primaryTwoHazards = visibleHazards.slice(0, 2);
  const extraHazards = visibleHazards.slice(2);

  const volcanoShortTitle = region.nearestVolcanoCodes.includes('TEL')
    ? 'Bur Ni Telong'
    : 'Seulawah Agam';

  const getHazardCardMeta = (hazard: HazardCardData) => {
    if (hazard.category === 'volcano') {
      const levelLabel =
        hazard.officialLevel === 1
          ? 'Level I Normal'
          : hazard.officialLevelLabel ?? 'Memuat status...';
      const elevated = (hazard.officialLevel ?? 1) >= 2;
      return {
        title: volcanoShortTitle,
        value: levelLabel,
        tone: elevated ? ('warning' as const) : ('normal' as const),
        icon: 'terrain' as const,
        navyIcon: true,
      };
    }
    if (hazard.category === 'ground_movement') {
      return {
        title: 'Gerakan tanah',
        value: hazard.hasNewInfo ? hazard.title : 'Zona terpantau',
        tone: hazard.hasNewInfo ? ('warning' as const) : ('muted' as const),
        icon: 'landslide' as const,
        navyIcon: false,
      };
    }
    return {
      title: 'Gempa',
      value: hazard.hasNewInfo ? hazard.title : 'Belum ada kajian',
      tone: hazard.hasNewInfo ? ('warning' as const) : ('muted' as const),
      icon: 'pulse' as const,
      navyIcon: false,
    };
  };

  return (
    <GradientSurface preset="light_ice_glow" style={styles.root}>
      {/* Top Bar */}
      <View
        style={[
          styles.topBar,
          { paddingTop: Math.max(Spacing.md, insets.top + Spacing.sm) },
        ]}
      >
        <MorphPressable
          onPress={onChangeRegion}
          style={styles.topCircleBtn}
          accessibilityRole="button"
          accessibilityLabel="Ganti kabupaten atau kota"
        >
          <MaterialIcons name="location-on" size={21} color={Palette.inkPrimary} />
        </MorphPressable>

        <MorphPressable
          onPress={onChangeRegion}
          style={styles.regionTitleWrap}
          accessibilityRole="button"
        >
          <Text style={styles.regionTitle} numberOfLines={1}>
            {region.shortName}
          </Text>
        </MorphPressable>

        <MorphPressable
          onPress={onOpenSettings}
          style={styles.topCircleBtn}
          accessibilityRole="button"
          accessibilityLabel="Pengaturan"
        >
          <MaterialIcons name="tune" size={21} color={Palette.inkPrimary} />
        </MorphPressable>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={Palette.cobaltPrimary}
            colors={[Palette.cobaltPrimary]}
          />
        }
      >
        {/* Clear Offline / Simulation Status Banner */}
        {(settings.simulateOfflineMode ||
          summary?.isOfflineCache ||
          summary?.isStaleCache) && (
          <View
            style={[
              styles.offlineBanner,
              settings.simulateOfflineMode && styles.offlineBannerSimulated,
            ]}
          >
            <MaterialIcons
              name="cloud-off"
              size={20}
              color={settings.simulateOfflineMode ? '#9A3412' : '#92400E'}
            />
            <View style={styles.offlineBannerTextCol}>
              <Text style={styles.offlineBannerTitle}>
                {settings.simulateOfflineMode
                  ? 'Simulasi mode offline aktif'
                  : 'Mode offline • Data tersimpan'}
              </Text>
              <Text style={styles.offlineBannerSub}>
                Menampilkan cache lokal perangkat (bukan data terkini).
              </Text>
            </View>
            <MorphPressable
              onPress={
                settings.simulateOfflineMode ? toggleSimulateOffline : onRefresh
              }
              style={styles.offlineActionPill}
              accessibilityRole="button"
            >
              <Text style={styles.offlineActionText}>
                {settings.simulateOfflineMode ? 'Matikan' : 'Coba lagi'}
              </Text>
            </MorphPressable>
          </View>
        )}

        {/* Hero Dark-Blue Contextual Card (matches Page 6 PDF layout) */}
        <GradientSurface
          preset="cobalt_card"
          borderRadius={28}
          style={styles.heroCard}
        >
          {/* Subtle badge clarifying Hero is preparedness guidance, not an active warning */}
          <View style={styles.heroGuidePill}>
            <Text style={styles.heroGuidePillText}>Panduan • Bukan peringatan</Text>
          </View>

          {/* Floating 3D Illustration anchored top-right */}
          <View pointerEvents="none" style={styles.heroArtworkTopRight}>
            {isGayoHighland ? (
              <FloatingLandslideTile size={136} />
            ) : (
              <FloatingWaveTile size={136} />
            )}
          </View>

          {/* Bottom Row: Headline on left + Ringed white Play button on right */}
          <View style={styles.heroBottomRow}>
            <Text style={styles.heroHeadline}>{region.heroPrompt}</Text>

            <View style={styles.playOuterRing}>
              <MorphPressable
                onPress={() => playSummaryAudio('home')}
                scaleTo={0.92}
                style={[styles.playCircle, isPlayingHere && styles.playCircleActive]}
                accessibilityRole="button"
                accessibilityLabel={
                  isPlayingHere ? 'Hentikan suara' : 'Putar ringkasan suara'
                }
              >
                <MaterialIcons
                  name={isPlayingHere ? 'stop' : 'play-arrow'}
                  size={28}
                  color={isPlayingHere ? Palette.white : Palette.navyPill}
                />
              </MorphPressable>
            </View>
          </View>
        </GradientSurface>

        {/* Smooth inline transcript when speaking or showing audio notice */}
        {(isPlayingHere || Boolean(activeVoiceTranscript)) && (
          <VoiceTranscriptBanner
            transcript={activeVoiceTranscript}
            language={settings.voiceLanguage}
            onStop={stopAudio}
            variant="light"
          />
        )}

        {/* Regional MAGMA Hazard Cards (respecting Settings enabledHazards + alertFilterMode) */}
        {!summary ? (
          <View style={styles.emptyHazardCard}>
            <Text style={styles.hazardCardValue}>Memuat informasi resmi MAGMA...</Text>
          </View>
        ) : enabledHazards.length === 0 ? (
          <View style={styles.emptyHazardCard}>
            <Text style={styles.hazardCardValue}>
              Semua kategori bencana dimatikan di Pengaturan.
            </Text>
          </View>
        ) : visibleHazards.length === 0 && settings.alertFilterMode === 'important' ? (
          <View style={styles.importantCalmCard}>
            <View style={styles.importantCalmHeader}>
              <View style={styles.importantCalmBadge}>
                <Text style={styles.importantCalmBadgeText}>Filter: Yang penting</Text>
              </View>
              <MorphPressable
                onPress={() => setAlertFilterMode('all')}
                style={styles.showAllLink}
                accessibilityRole="button"
              >
                <Text style={styles.showAllLinkText}>Lihat semua info</Text>
              </MorphPressable>
            </View>
            <Text style={styles.importantCalmTitle}>
              Belum ada info penting di {region.shortName}
            </Text>
            <Text style={styles.hazardCardValue}>
              Tidak ada status Waspada ke atas, erupsi, atau laporan gempa & longsor baru.
            </Text>
          </View>
        ) : (
          <View style={styles.twoColRow}>
            {primaryTwoHazards.map((hazard) => {
              const meta = getHazardCardMeta(hazard);
              return (
                <MorphPressable
                  key={hazard.id}
                  onPress={() => onOpenDetail(hazard)}
                  style={styles.hazardCard}
                  accessibilityRole="button"
                >
                  <View
                    style={meta.navyIcon ? styles.hazardIconNavy : styles.hazardIconBlue}
                  >
                    <MaterialCommunityIcons
                      name={meta.icon}
                      size={24}
                      color={Palette.white}
                    />
                  </View>
                  <View style={styles.hazardTextGroup}>
                    <Text style={styles.hazardCardTitle} numberOfLines={1}>
                      {meta.title}
                    </Text>
                    <Text
                      numberOfLines={2}
                      style={[
                        styles.hazardCardValue,
                        meta.tone === 'normal' && styles.hazardCardValueNormal,
                        meta.tone === 'warning' && styles.hazardCardValueWarning,
                      ]}
                    >
                      {meta.value}
                    </Text>
                  </View>
                </MorphPressable>
              );
            })}
          </View>
        )}

        {/* 3rd Relevant Hazard Card when enabled (e.g., Aceh Besar / Gayo) */}
        {extraHazards.map((hazard) => {
          const meta = getHazardCardMeta(hazard);
          return (
            <MorphPressable
              key={hazard.id}
              onPress={() => onOpenDetail(hazard)}
              style={styles.extraHazardCard}
              accessibilityRole="button"
            >
              <View style={styles.extraHazardLeft}>
                <View style={styles.extraHazardIcon}>
                  <MaterialCommunityIcons
                    name={meta.icon}
                    size={18}
                    color={Palette.white}
                  />
                </View>
                <View style={styles.extraHazardText}>
                  <Text style={styles.hazardCardTitle} numberOfLines={1}>
                    {meta.title}
                  </Text>
                  <Text
                    numberOfLines={1}
                    style={[
                      styles.hazardCardValue,
                      meta.tone === 'normal' && styles.hazardCardValueNormal,
                      meta.tone === 'warning' && styles.hazardCardValueWarning,
                    ]}
                  >
                    {meta.value}
                  </Text>
                </View>
              </View>
              <MaterialIcons
                name="chevron-right"
                size={22}
                color={Palette.inkSecondary}
              />
            </MorphPressable>
          );
        })}

        {/* Full-Width Cobalt Open-Meteo Weather Bar */}
        {summary?.openMeteo && (
          <GradientSurface
            preset="widget_blue"
            borderRadius={20}
            style={styles.weatherBar}
          >
            <Text style={styles.weatherMain} numberOfLines={1}>
              {summary.openMeteo.conditionLabel} • Open-Meteo
            </Text>
            <Text style={styles.weatherTemp}>
              {Math.round(summary.openMeteo.temperatureC)}°
            </Text>
          </GradientSurface>
        )}

        {/* 2-Column Equal 50/50 Action Pills: Darurat & Tas siaga */}
        <View style={styles.twoColRow}>
          <MorphPressable
            onPress={onOpenEmergency}
            style={styles.emergencyPill}
            accessibilityRole="button"
          >
            <Text style={styles.emergencyPillText}>Darurat</Text>
          </MorphPressable>

          <MorphPressable
            onPress={onOpenEmergencyBag}
            style={styles.bagPill}
            accessibilityRole="button"
          >
            <Text style={styles.bagPillText}>Tas siaga</Text>
          </MorphPressable>
        </View>

        {/* Mandatory 3-Line MAGMA Attribution Footer */}
        <AttributionFooter
          updatedAtDisplay={summary?.updatedAtDisplay ?? 'Memuat waktu...'}
          isOfflineCache={summary?.isOfflineCache ?? false}
          isStaleCache={summary?.isStaleCache ?? false}
          variant="light"
          compact
        />
      </ScrollView>

      {/* Floating Bottom Navigation Pill (matches Page 6 PDF) */}
      <View
        style={[
          styles.bottomNavOuter,
          { paddingBottom: Math.max(Spacing.md, insets.bottom + Spacing.xs) },
        ]}
      >
        <View style={styles.bottomNavPill}>
          <MorphPressable
            onPress={onOpenGuide}
            style={styles.navSideBtn}
            accessibilityRole="button"
          >
            <MaterialCommunityIcons
              name="book-open-outline"
              size={22}
              color={Palette.inkPrimary}
            />
            <Text style={styles.navSideText}>Panduan</Text>
          </MorphPressable>

          <View style={styles.navCenterSlot}>
            <MorphPressable
              onPress={onRefresh}
              scaleTo={0.93}
              style={styles.navCenterHome}
              accessibilityRole="button"
              accessibilityLabel="Beranda"
            >
              <MaterialIcons name="home" size={28} color={Palette.white} />
            </MorphPressable>
          </View>

          <MorphPressable
            onPress={onOpenWidgetHub}
            style={styles.navSideBtn}
            accessibilityRole="button"
          >
            <MaterialCommunityIcons
              name="view-grid-outline"
              size={22}
              color={Palette.inkPrimary}
            />
            <Text style={styles.navSideText}>Widget</Text>
          </MorphPressable>
        </View>
      </View>
    </GradientSurface>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.pageMargin,
    paddingBottom: Spacing.sm,
    gap: Spacing.sm,
  },
  topCircleBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Palette.white,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0A1C54',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
  },
  regionTitleWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  regionTitle: {
    ...Typography.titleLg,
    fontSize: 20,
    color: Palette.inkPrimary,
    textAlign: 'center',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.pageMargin,
    paddingTop: Spacing.xs + 2,
    paddingBottom: 16,
    gap: 14,
  },
  offlineBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#FEF3C7',
    borderWidth: 1,
    borderColor: '#F59E0B',
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  offlineBannerSimulated: {
    backgroundColor: '#FFEDD5',
    borderColor: '#EA580C',
  },
  offlineBannerTextCol: {
    flex: 1,
    gap: 1,
  },
  offlineBannerTitle: {
    ...Typography.labelMd,
    fontSize: 13,
    color: '#7C2D12',
  },
  offlineBannerSub: {
    ...Typography.bodySm,
    fontSize: 11.5,
    color: '#9A3412',
  },
  offlineActionPill: {
    backgroundColor: '#9A3412',
    borderRadius: Radii.full,
    paddingHorizontal: 11,
    paddingVertical: 6,
  },
  offlineActionText: {
    ...Typography.labelSm,
    fontSize: 11,
    color: Palette.white,
  },
  heroCard: {
    width: '100%',
    minHeight: 204,
    paddingHorizontal: 22,
    paddingTop: 18,
    paddingBottom: 22,
    justifyContent: 'flex-end',
    shadowColor: '#103299',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.25,
    shadowRadius: 22,
    elevation: 7,
  },
  heroGuidePill: {
    position: 'absolute',
    top: 16,
    left: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.24)',
    borderRadius: Radii.full,
    paddingHorizontal: 11,
    paddingVertical: 4,
  },
  heroGuidePillText: {
    ...Typography.labelSm,
    fontSize: 10.5,
    color: 'rgba(239, 246, 255, 0.92)',
  },
  heroArtworkTopRight: {
    position: 'absolute',
    top: 10,
    right: 12,
  },
  heroBottomRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: Spacing.md,
    paddingTop: 84,
  },
  heroHeadline: {
    ...Typography.displayMd,
    fontSize: 25,
    lineHeight: 31,
    color: Palette.white,
    flex: 1,
  },
  playOuterRing: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  playCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: Palette.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playCircleActive: {
    backgroundColor: Palette.emergencyRed,
  },
  twoColRow: {
    flexDirection: 'row',
    width: '100%',
    gap: 14,
  },
  hazardCard: {
    flex: 1,
    backgroundColor: Palette.white,
    borderRadius: 24,
    padding: 16,
    minHeight: 132,
    justifyContent: 'space-between',
    gap: 12,
    shadowColor: '#0A1C54',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 4,
  },
  hazardIconBlue: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: '#3B7BFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#2563EB',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.28,
    shadowRadius: 10,
    elevation: 4,
  },
  hazardIconNavy: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: '#122456',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0A1845',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.22,
    shadowRadius: 10,
    elevation: 4,
  },
  hazardTextGroup: {
    gap: 3,
  },
  hazardCardTitle: {
    ...Typography.titleMd,
    fontSize: 15.5,
    color: Palette.inkPrimary,
  },
  hazardCardValue: {
    ...Typography.bodyMd,
    fontSize: 13,
    color: Palette.inkSecondary,
  },
  hazardCardValueNormal: {
    ...Typography.labelMd,
    fontSize: 13,
    color: Palette.normalGreen,
  },
  hazardCardValueWarning: {
    ...Typography.labelMd,
    fontSize: 13,
    color: Palette.warningAmber,
  },
  emptyHazardCard: {
    backgroundColor: Palette.white,
    borderRadius: 20,
    padding: 16,
    alignItems: 'center',
  },
  importantCalmCard: {
    backgroundColor: Palette.white,
    borderRadius: 24,
    padding: 18,
    gap: 8,
    shadowColor: '#0A1C54',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 4,
  },
  importantCalmHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  importantCalmBadge: {
    backgroundColor: '#EBF2FF',
    borderRadius: Radii.full,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  importantCalmBadgeText: {
    ...Typography.labelSm,
    fontSize: 11,
    color: Palette.cobaltPrimary,
  },
  showAllLink: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radii.full,
    backgroundColor: Palette.navyPill,
  },
  showAllLinkText: {
    ...Typography.labelSm,
    fontSize: 11,
    color: Palette.white,
  },
  importantCalmTitle: {
    ...Typography.titleMd,
    fontSize: 15.5,
    color: Palette.inkPrimary,
  },
  extraHazardCard: {
    backgroundColor: Palette.white,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    shadowColor: '#0A1C54',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 3,
  },
  extraHazardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  extraHazardIcon: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: '#3B7BFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  extraHazardText: {
    flex: 1,
    gap: 1,
  },
  weatherBar: {
    width: '100%',
    minHeight: 58,
    paddingHorizontal: 20,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
    shadowColor: '#103299',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 14,
    elevation: 4,
  },
  weatherMain: {
    ...Typography.labelLg,
    fontSize: 15,
    color: Palette.white,
    flex: 1,
  },
  weatherTemp: {
    ...Typography.headlineLg,
    fontSize: 22,
    color: Palette.white,
  },
  emergencyPill: {
    flex: 1,
    minHeight: 54,
    borderRadius: Radii.full,
    backgroundColor: '#BC1818',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#991B1B',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.22,
    shadowRadius: 12,
    elevation: 4,
  },
  emergencyPillText: {
    ...Typography.labelLg,
    fontSize: 16,
    color: Palette.white,
  },
  bagPill: {
    flex: 1,
    minHeight: 54,
    borderRadius: Radii.full,
    backgroundColor: Palette.white,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0A1C54',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  bagPillText: {
    ...Typography.labelLg,
    fontSize: 16,
    color: Palette.inkPrimary,
  },
  bottomNavOuter: {
    paddingHorizontal: Spacing.pageMargin,
    paddingTop: Spacing.xs,
  },
  bottomNavPill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Palette.white,
    borderRadius: 34,
    paddingHorizontal: Spacing.md,
    height: 66,
    shadowColor: '#0A1C54',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.12,
    shadowRadius: 20,
    elevation: 8,
  },
  navSideBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    height: 52,
  },
  navSideText: {
    ...Typography.labelSm,
    fontSize: 11.5,
    color: Palette.inkPrimary,
  },
  navCenterSlot: {
    width: 72,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navCenterHome: {
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: '#0B1F5C',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -18,
    borderWidth: 5,
    borderColor: Palette.white,
    shadowColor: '#0A1C54',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.28,
    shadowRadius: 14,
    elevation: 8,
  },
});
