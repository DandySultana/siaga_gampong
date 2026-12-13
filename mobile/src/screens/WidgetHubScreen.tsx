import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GradientSurface } from '../components/GradientSurface';
import { MorphPressable, triggerLayoutMorph } from '../components/MorphPrimitives';
import { VoiceTranscriptBanner } from '../components/VoiceTranscriptBanner';
import { useApp } from '../context/AppContext';
import { getRegionById } from '../data/regions';
import { triggerSampleLockScreenNotification } from '../services/notificationService';
import { pinAndroidHomeWidget } from '../services/widgetSyncService';
import { Palette, Radii, Shadows, Spacing, Typography } from '../theme/tokens';

interface WidgetHubScreenProps {
  onBack: () => void;
}

/**
 * Page 19 — Widget & Notifikasi Reguler (REDESIGN_APLIKASI.pdf)
 * Deep blue widget preview card with live MAGMA summary + "Pasang widget",
 * glass Notifikasi preview card with play speaker button + "Kirim contoh".
 */
export const WidgetHubScreen: React.FC<WidgetHubScreenProps> = ({ onBack }) => {
  const insets = useSafeAreaInsets();
  const {
    summary,
    settings,
    isSpeaking,
    speakingSource,
    activeVoiceTranscript,
    playSummaryAudio,
    stopAudio,
  } = useApp();

  const [widgetFeedback, setWidgetFeedback] = useState<string | null>(null);
  const [notifFeedback, setNotifFeedback] = useState<string | null>(null);

  const region = getRegionById(settings.selectedRegionId);
  const isPlayingHere = isSpeaking && speakingSource === 'widget';

  const volcanoName = region.nearestVolcanoCodes.includes('TEL')
    ? 'Bur Ni Telong'
    : 'Seulawah Agam';
  const volcanoLevel =
    summary?.hazards.volcano.officialLevelLabel ?? 'Memuat status...';
  const secondaryLine =
    region.id === 'aceh_tengah' || region.id === 'bener_meriah'
      ? `Gerakan tanah: ${summary?.hazards.ground_movement.title ?? 'Memuat data...'}`
      : `Gempa: ${summary?.hazards.earthquake.hasNewInfo ? summary.hazards.earthquake.title : 'belum ada kajian'}`;
  const isStaleOrOffline = Boolean(summary?.isOfflineCache || summary?.isStaleCache);
  const timeStampDisplay = summary?.updatedAtDisplay ?? 'Memuat waktu...';
  const widgetTimeLabel = isStaleOrOffline
    ? `${region.shortName} • Bukan data terkini • ${timeStampDisplay}`
    : `${region.shortName} • ${timeStampDisplay}`;
  const notifTimeLabel = isStaleOrOffline
    ? `Bukan data terkini (offline) • ${timeStampDisplay} • MAGMA Indonesia, PVMBG`
    : `${timeStampDisplay} • MAGMA Indonesia, PVMBG`;

  const handlePinWidget = async () => {
    const res = await pinAndroidHomeWidget();
    triggerLayoutMorph();
    setWidgetFeedback(res.message);
  };

  const handleSendSampleNotif = async () => {
    if (!summary) return;
    const res = await triggerSampleLockScreenNotification(summary, {
      language: settings.voiceLanguage,
      quietHoursEnabled: settings.quietHoursEnabled,
      overrideQuietForSiagaAwas: settings.overrideQuietForSiagaAwas,
      alertFilterMode: settings.alertFilterMode,
    });
    triggerLayoutMorph();
    setNotifFeedback(res.message);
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
          style={styles.backPill}
          accessibilityRole="button"
        >
          <MaterialIcons name="arrow-back" size={18} color={Palette.white} />
          <Text style={styles.backPillText}>Kembali</Text>
        </MorphPressable>
        <Text style={styles.headerTitle}>Widget</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(Spacing.xl, insets.bottom + Spacing.lg) },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Blue Gradient Widget Preview Card */}
        <GradientSurface
          preset="widget_blue"
          borderRadius={28}
          style={styles.widgetCard}
        >
          <View style={styles.widgetTopRow}>
            <Text style={styles.widgetRegion} numberOfLines={2}>
              {widgetTimeLabel}
            </Text>
            <MorphPressable
              onPress={() => playSummaryAudio('widget')}
              style={styles.widgetPlayMini}
              accessibilityRole="button"
              accessibilityLabel="Putar suara widget"
            >
              <MaterialIcons
                name={isPlayingHere ? 'stop' : 'volume-up'}
                size={18}
                color={Palette.cobaltPrimary}
              />
            </MorphPressable>
          </View>

          <View style={styles.widgetLines}>
            <Text style={styles.widgetMainLine}>
              {volcanoName}: {volcanoLevel}
            </Text>
            <Text style={styles.widgetSubLine} numberOfLines={2}>
              {secondaryLine}
            </Text>
          </View>

          <View style={styles.widgetFooter}>
            <Text style={styles.widgetAttr}>MAGMA Indonesia, PVMBG</Text>
            <Text style={styles.widgetDisclaimer}>
              Bukan kanal peringatan resmi PVMBG
            </Text>
          </View>
        </GradientSurface>

        <MorphPressable
          onPress={handlePinWidget}
          style={styles.whitePill}
          accessibilityRole="button"
        >
          <MaterialIcons name="add-to-home-screen" size={20} color={Palette.navyPill} />
          <Text style={styles.whitePillText}>Pasang widget</Text>
        </MorphPressable>

        {widgetFeedback ? (
          <View style={styles.feedbackBox}>
            <Text style={styles.feedbackText}>{widgetFeedback}</Text>
          </View>
        ) : null}

        {/* Notifikasi Section */}
        <Text style={styles.sectionHeading}>Notifikasi</Text>

        <View style={styles.notifGlassCard}>
          <View style={styles.notifTextCol}>
            <Text style={styles.notifTitle}>Info baru • {region.shortName}</Text>
            <Text style={styles.notifMeta}>{notifTimeLabel}</Text>
            <Text style={styles.notifDisclaimer}>
              Bukan kanal peringatan resmi PVMBG
            </Text>
          </View>

          <MorphPressable
            onPress={() => playSummaryAudio('widget')}
            scaleTo={0.92}
            style={[
              styles.notifSpeakerCircle,
              isPlayingHere && styles.notifSpeakerCircleActive,
            ]}
            accessibilityRole="button"
            accessibilityLabel="Putar suara notifikasi"
          >
            <MaterialIcons
              name={isPlayingHere ? 'stop' : 'volume-up'}
              size={22}
              color={Palette.white}
            />
          </MorphPressable>
        </View>

        {isPlayingHere && (
          <VoiceTranscriptBanner
            transcript={activeVoiceTranscript}
            language={settings.voiceLanguage}
            onStop={stopAudio}
            variant="dark"
          />
        )}

        <MorphPressable
          onPress={handleSendSampleNotif}
          style={styles.softPill}
          accessibilityRole="button"
        >
          <MaterialIcons name="notifications-active" size={20} color={Palette.white} />
          <Text style={styles.softPillText}>Kirim contoh</Text>
        </MorphPressable>

        {notifFeedback ? (
          <View style={styles.feedbackBox}>
            <Text style={styles.feedbackText}>{notifFeedback}</Text>
          </View>
        ) : null}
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
  widgetCard: {
    padding: Spacing.lg,
    gap: Spacing.md,
    ...Shadows.blueGlow,
  },
  widgetTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  widgetRegion: {
    ...Typography.labelSm,
    color: '#DBEAFE',
    flex: 1,
  },
  widgetPlayMini: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Palette.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  widgetLines: {
    gap: 4,
  },
  widgetMainLine: {
    ...Typography.titleLg,
    fontSize: 18,
    color: Palette.white,
  },
  widgetSubLine: {
    ...Typography.bodyMd,
    color: 'rgba(255,255,255,0.88)',
  },
  widgetFooter: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.2)',
    paddingTop: Spacing.sm,
    gap: 2,
  },
  widgetAttr: {
    ...Typography.labelSm,
    fontSize: 11.5,
    color: Palette.white,
  },
  widgetDisclaimer: {
    ...Typography.bodySm,
    fontSize: 11,
    color: 'rgba(219, 234, 254, 0.78)',
  },
  whitePill: {
    width: '100%',
    minHeight: 54,
    borderRadius: Radii.full,
    backgroundColor: Palette.white,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
  },
  whitePillText: {
    ...Typography.labelLg,
    color: Palette.navyPill,
  },
  sectionHeading: {
    ...Typography.titleLg,
    color: Palette.white,
    marginTop: Spacing.xs,
  },
  notifGlassCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Palette.glassBg,
    borderWidth: 1,
    borderColor: Palette.glassBorder,
    borderRadius: Radii.xl,
    padding: Spacing.md + 2,
    gap: Spacing.md,
  },
  notifTextCol: {
    flex: 1,
    gap: 3,
  },
  notifTitle: {
    ...Typography.titleMd,
    color: Palette.white,
  },
  notifMeta: {
    ...Typography.bodySm,
    color: 'rgba(219, 234, 254, 0.8)',
  },
  notifDisclaimer: {
    ...Typography.bodySm,
    fontSize: 11,
    color: 'rgba(219, 234, 254, 0.58)',
  },
  notifSpeakerCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Palette.cobaltPrimary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notifSpeakerCircleActive: {
    backgroundColor: Palette.emergencyRed,
  },
  softPill: {
    width: '100%',
    minHeight: 54,
    borderRadius: Radii.full,
    backgroundColor: Palette.glassBgStrong,
    borderWidth: 1,
    borderColor: Palette.glassBorder,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
  },
  softPillText: {
    ...Typography.labelLg,
    color: Palette.white,
  },
  feedbackBox: {
    backgroundColor: 'rgba(37, 99, 235, 0.22)',
    borderWidth: 1,
    borderColor: 'rgba(147, 197, 253, 0.35)',
    borderRadius: Radii.md,
    padding: Spacing.md,
  },
  feedbackText: {
    ...Typography.bodySm,
    color: '#DBEAFE',
    textAlign: 'center',
  },
});
