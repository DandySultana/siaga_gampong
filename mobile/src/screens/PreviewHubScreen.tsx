import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons, MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MascotBadge } from '../components/MascotBadge';
import { SiagaLogo } from '../components/SiagaLogo';
import { VoiceTranscriptBanner } from '../components/VoiceTranscriptBanner';
import { useApp } from '../context/AppContext';
import { ACEH_REGIONS } from '../data/regions';
import { getShortActionText, getVoiceLanguageLabel } from '../data/voiceScripts';
import { triggerSampleLockScreenNotification } from '../services/notificationService';
import { pinAndroidHomeWidget } from '../services/widgetSyncService';
import { Colors, Radii, Spacing, Typography } from '../theme/tokens';

interface PreviewHubScreenProps {
  onBack: () => void;
}

type TabKey = 'widget' | 'lockscreen';

/**
 * Interactive Preview of Screen 6 (Layar Utama Android & Widget ala Duolingo)
 * and Screen 5 (Notifikasi di Layar Kunci), plus one-tap Pin Widget & Test Notification actions.
 */
export const PreviewHubScreen: React.FC<PreviewHubScreenProps> = ({ onBack }) => {
  const insets = useSafeAreaInsets();
  const {
    summary,
    settings,
    isSpeaking,
    speakingSource,
    activeVoiceTranscript,
    selectRegion,
    playSummaryAudio,
    stopAudio,
  } = useApp();
  const [activeTab, setActiveTab] = useState<TabKey>('widget');
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  if (!summary) return null;

  const headline = summary.hazards[summary.headlineItemCategory];
  const isPlayingWidget = isSpeaking && speakingSource === 'widget';

  const handlePinWidget = async () => {
    const res = await pinAndroidHomeWidget();
    setFeedbackMsg(res.message);
  };

  const handleSendTestNotif = async () => {
    const res = await triggerSampleLockScreenNotification(summary, {
      language: settings.voiceLanguage,
      quietHoursEnabled: settings.quietHoursEnabled,
    });
    setFeedbackMsg(res.message);
  };

  return (
    <View style={styles.root}>
      {/* Header */}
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
          accessibilityLabel="Kembali"
        >
          <MaterialIcons name="arrow-back" size={22} color={Colors.light.onSurface} />
        </Pressable>
        <View style={styles.headerTitleCol}>
          <Text style={styles.headerTitle}>Widget & Notifikasi</Text>
          <Text style={styles.headerSub}>Pratinjau Layar Utama & Layar Kunci</Text>
        </View>
      </View>

      {/* Segmented Switcher */}
      <View style={styles.tabRow}>
        <Pressable
          onPress={() => {
            setActiveTab('widget');
            setFeedbackMsg(null);
          }}
          style={[styles.tabBtn, activeTab === 'widget' && styles.tabBtnActive]}
        >
          <Text
            style={[
              styles.tabBtnText,
              activeTab === 'widget' && styles.tabBtnTextActive,
            ]}
          >
            Widget Layar Utama
          </Text>
        </Pressable>
        <Pressable
          onPress={() => {
            setActiveTab('lockscreen');
            setFeedbackMsg(null);
          }}
          style={[styles.tabBtn, activeTab === 'lockscreen' && styles.tabBtnActive]}
        >
          <Text
            style={[
              styles.tabBtnText,
              activeTab === 'lockscreen' && styles.tabBtnTextActive,
            ]}
          >
            Notifikasi Layar Kunci
          </Text>
        </Pressable>
      </View>

      {/* Quick Region Switcher to Compare Kabupaten Widgets & Alerts Live */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.regionChipScroll}
        contentContainerStyle={styles.regionChipRow}
      >
        {ACEH_REGIONS.map((reg) => {
          const active = reg.id === summary.regionId;
          return (
            <Pressable
              key={reg.id}
              onPress={() => selectRegion(reg.id)}
              style={[styles.regionChip, active && styles.regionChipActive]}
            >
              <Text style={[styles.regionChipText, active && styles.regionChipTextActive]}>
                {reg.name}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(Spacing.xl, insets.bottom + Spacing.lg) },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {isPlayingWidget ? (
          <VoiceTranscriptBanner
            transcript={activeVoiceTranscript}
            language={settings.voiceLanguage}
            onStop={stopAudio}
          />
        ) : null}
        {activeTab === 'widget' ? (
          /* Screen 6 — Android Home Screen & Medium Widget Preview */
          <View style={styles.phoneFrameLight}>
            {/* Mock Android Status Bar */}
            <View style={styles.statusBar}>
              <Text style={styles.statusTimeDark}>14.32</Text>
              <View style={styles.statusIcons}>
                <MaterialIcons name="signal-cellular-alt" size={15} color={Colors.light.onSurface} />
                <MaterialIcons name="wifi" size={15} color={Colors.light.onSurface} />
                <MaterialIcons name="battery-full" size={15} color={Colors.light.onSurface} />
              </View>
            </View>

            {/* Interactive Siaga Gampong Widget Card */}
            <View style={styles.widgetCard}>
              <View style={styles.widgetHeaderRow}>
                <View style={styles.widgetBrandRow}>
                  <MascotBadge mood={summary.widgetMood} size={34} />
                  <Text style={styles.widgetRegionName}>{summary.regionName}</Text>
                </View>

                <View
                  style={[
                    styles.widgetBadge,
                    headline.hasNewInfo || summary.isOfflineCache || summary.isStaleCache
                      ? styles.widgetBadgeWarning
                      : styles.widgetBadgeCalm,
                  ]}
                >
                  <Text
                    style={[
                      styles.widgetBadgeText,
                      headline.hasNewInfo || summary.isOfflineCache || summary.isStaleCache
                        ? styles.widgetBadgeTextWarning
                        : styles.widgetBadgeTextCalm,
                    ]}
                  >
                    {summary.isOfflineCache
                      ? 'Data offline'
                      : summary.isStaleCache
                        ? 'Data tersimpan'
                        : headline.badgeText ?? 'Pantauan stabil'}
                  </Text>
                </View>
              </View>

              <View style={styles.widgetBodyRow}>
                <View style={styles.widgetHeadlineCol}>
                  <Text style={styles.widgetHeadline}>{headline.title}</Text>
                  <Text style={styles.widgetTime}>
                    {summary.isOfflineCache || summary.isStaleCache
                      ? `Bukan data terkini • ${summary.updatedAtDisplay}`
                      : `Diperbarui: ${summary.updatedAtDisplay}`}
                  </Text>
                </View>

                <Pressable
                  onPress={() => playSummaryAudio('widget')}
                  style={({ pressed }) => [
                    styles.widgetAudioBtn,
                    isPlayingWidget && styles.widgetAudioBtnPlaying,
                    pressed && styles.pressed,
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel="Putar ringkasan suara dari widget"
                >
                  <MaterialIcons
                    name={isPlayingWidget ? 'stop' : 'volume-up'}
                    size={21}
                    color={Colors.light.onPrimary}
                  />
                </Pressable>
              </View>

              <View style={styles.widgetFooter}>
                <Text style={styles.widgetFooterText}>
                  MAGMA Indonesia, PVMBG • Bukan kanal peringatan resmi PVMBG.
                </Text>
              </View>
            </View>

            {/* Minimal Android Home Dock */}
            <View style={styles.dockContainer}>
              <View style={styles.dockGrid}>
                <View style={styles.dockItem}>
                  <SiagaLogo size={46} iconSize={24} rounded={Radii.lg} />
                  <Text style={styles.dockLabelActive}>Siaga</Text>
                </View>
                <View style={styles.dockItem}>
                  <View style={styles.dockIconBox}>
                    <MaterialIcons name="call" size={22} color={Colors.light.onSurfaceVariant} />
                  </View>
                  <Text style={styles.dockLabel}>Telepon</Text>
                </View>
                <View style={styles.dockItem}>
                  <View style={styles.dockIconBox}>
                    <MaterialIcons name="chat" size={22} color={Colors.light.onSurfaceVariant} />
                  </View>
                  <Text style={styles.dockLabel}>Pesan</Text>
                </View>
                <View style={styles.dockItem}>
                  <View style={styles.dockIconBox}>
                    <MaterialIcons
                      name="photo-camera"
                      size={22}
                      color={Colors.light.onSurfaceVariant}
                    />
                  </View>
                  <Text style={styles.dockLabel}>Kamera</Text>
                </View>
              </View>
              <View style={styles.gestureBar} />
            </View>
          </View>
        ) : (
          /* Screen 5 — Android Lock Screen Notification Preview */
          <View style={styles.phoneFrameDark}>
            <View style={styles.statusBar}>
              <Text style={styles.statusTimeLight}>14.32</Text>
              <View style={styles.statusIcons}>
                <MaterialIcons name="signal-cellular-alt" size={15} color={Colors.light.inverseOnSurface} />
                <MaterialIcons name="wifi" size={15} color={Colors.light.inverseOnSurface} />
                <MaterialIcons name="battery-full" size={15} color={Colors.light.inverseOnSurface} />
              </View>
            </View>

            <View style={styles.lockClock}>
              <Text style={styles.lockClockTime}>14:32</Text>
              <Text style={styles.lockClockDate}>Kamis, 10 Des 2026</Text>
            </View>

            {/* Lock Screen Notification Card */}
            <View style={styles.notifCard}>
              <View style={styles.notifHeaderRow}>
                <View style={styles.notifAppRow}>
                  <SiagaLogo size={24} iconSize={15} rounded={Radii.sm} />
                  <Text style={styles.notifAppName}>Siaga Gampong</Text>
                </View>
                <View style={styles.notifSoundBadge}>
                  <MaterialIcons
                    name="volume-up"
                    size={13}
                    color={Colors.light.onWarningContainer}
                  />
                  <Text style={styles.notifSoundText}>
                    Suara {getVoiceLanguageLabel(settings.voiceLanguage)}
                  </Text>
                </View>
              </View>

              <View style={styles.notifBody}>
                <Text style={styles.notifTitle}>Informasi dari MAGMA Indonesia, PVMBG</Text>
                <Text style={styles.notifMessage}>
                  {headline.title} di {summary.regionName}. Diperbarui {summary.updatedAtDisplay}.{' '}
                  {getShortActionText(headline, settings.voiceLanguage)}
                </Text>
              </View>

              <Pressable
                onPress={() => playSummaryAudio('widget')}
                style={({ pressed }) => [styles.notifPlayBtn, pressed && styles.pressed]}
              >
                <MaterialIcons
                  name={isPlayingWidget ? 'stop-circle' : 'volume-up'}
                  size={16}
                  color={Colors.light.primary}
                />
                <Text style={styles.notifPlayBtnText}>
                  {isPlayingWidget
                    ? 'Hentikan pengingat suara'
                    : `Putar notifikasi suara (${getVoiceLanguageLabel(settings.voiceLanguage)})`}
                </Text>
              </Pressable>

              <View style={styles.notifFooter}>
                <Text style={styles.notifFooterText}>
                  Sumber: MAGMA Indonesia, PVMBG • Bukan kanal peringatan resmi PVMBG.
                </Text>
              </View>
            </View>

            <View style={styles.lockHint}>
              <MaterialIcons name="lock-outline" size={22} color={Colors.light.outlineVariant} />
              <Text style={styles.lockHintText}>Geser ke atas untuk membuka</Text>
            </View>
          </View>
        )}

        {/* Action Button */}
        <Pressable
          onPress={activeTab === 'widget' ? handlePinWidget : handleSendTestNotif}
          style={({ pressed }) => [styles.actionBtn, pressed && styles.pressed]}
        >
          <MaterialCommunityIcons
            name={activeTab === 'widget' ? 'widgets' : 'bell-ring-outline'}
            size={20}
            color={Colors.light.onPrimary}
          />
          <Text style={styles.actionBtnText}>
            {activeTab === 'widget'
              ? 'Pasang Widget ke Layar Utama Android'
              : 'Kirim Contoh Notifikasi ke Perangkat'}
          </Text>
        </Pressable>

        {feedbackMsg ? (
          <View style={styles.feedbackBox}>
            <Text style={styles.feedbackText}>{feedbackMsg}</Text>
          </View>
        ) : null}
      </ScrollView>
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
  headerTitleCol: {
    flex: 1,
  },
  headerTitle: {
    ...Typography.headlineMd,
    color: Colors.light.onSurface,
  },
  headerSub: {
    ...Typography.bodySm,
    color: Colors.light.onSurfaceVariant,
  },
  tabRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.pageMargin,
    paddingVertical: Spacing.sm,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: Spacing.sm + 2,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.surfaceContainerLow,
    alignItems: 'center',
  },
  tabBtnActive: {
    backgroundColor: Colors.light.primary,
  },
  tabBtnText: {
    ...Typography.labelMd,
    color: Colors.light.onSurface,
  },
  tabBtnTextActive: {
    color: Colors.light.onPrimary,
  },
  regionChipScroll: {
    flexGrow: 0,
  },
  regionChipRow: {
    paddingHorizontal: Spacing.pageMargin,
    paddingBottom: Spacing.sm,
    gap: Spacing.xs + 2,
  },
  regionChip: {
    paddingHorizontal: Spacing.sm + 4,
    paddingVertical: Spacing.xs + 2,
    borderRadius: Radii.full,
    backgroundColor: Colors.light.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: Colors.light.outlineVariant,
  },
  regionChipActive: {
    backgroundColor: Colors.light.primaryContainer,
    borderColor: Colors.light.primary,
  },
  regionChipText: {
    ...Typography.labelSm,
    color: Colors.light.onSurfaceVariant,
  },
  regionChipTextActive: {
    color: Colors.light.onPrimaryContainer,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.pageMargin,
    paddingTop: Spacing.sm,
    gap: Spacing.md,
  },
  phoneFrameLight: {
    backgroundColor: Colors.light.surfaceContainerLow,
    borderRadius: Radii.xl,
    borderWidth: 1,
    borderColor: Colors.light.outlineVariant,
    padding: Spacing.md,
    minHeight: 470,
    justifyContent: 'space-between',
    gap: Spacing.lg,
  },
  phoneFrameDark: {
    backgroundColor: Colors.light.inverseSurface,
    borderRadius: Radii.xl,
    padding: Spacing.md,
    minHeight: 470,
    justifyContent: 'space-between',
    gap: Spacing.lg,
  },
  statusBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statusTimeDark: {
    ...Typography.monoSm,
    color: Colors.light.onSurface,
  },
  statusTimeLight: {
    ...Typography.monoSm,
    color: Colors.light.inverseOnSurface,
  },
  statusIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  widgetCard: {
    backgroundColor: Colors.light.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: Colors.light.outlineVariant,
    borderRadius: Radii.lg,
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  widgetHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  widgetBrandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  widgetRegionName: {
    ...Typography.titleMd,
    fontFamily: Typography.headlineMd.fontFamily,
    color: Colors.light.onSurface,
  },
  widgetBadge: {
    paddingHorizontal: Spacing.sm + 2,
    paddingVertical: Spacing.xs,
    borderRadius: Radii.full,
  },
  widgetBadgeWarning: {
    backgroundColor: Colors.light.warningContainer,
  },
  widgetBadgeCalm: {
    backgroundColor: Colors.light.primaryContainer,
  },
  widgetBadgeText: {
    ...Typography.labelSm,
  },
  widgetBadgeTextWarning: {
    color: Colors.light.onWarningContainer,
  },
  widgetBadgeTextCalm: {
    color: Colors.light.onPrimaryContainer,
  },
  widgetBodyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.md,
    paddingTop: Spacing.xs,
  },
  widgetHeadlineCol: {
    flex: 1,
    gap: Spacing.xs,
  },
  widgetHeadline: {
    ...Typography.titleLg,
    color: Colors.light.onSurface,
  },
  widgetTime: {
    ...Typography.monoSm,
    color: Colors.light.onSurfaceVariant,
  },
  widgetAudioBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.light.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  widgetAudioBtnPlaying: {
    backgroundColor: Colors.light.secondary,
  },
  widgetFooter: {
    borderTopWidth: 1,
    borderTopColor: Colors.light.outlineVariant,
    paddingTop: Spacing.xs + 2,
  },
  widgetFooterText: {
    ...Typography.bodySm,
    color: Colors.light.onSurfaceVariant,
  },
  dockContainer: {
    gap: Spacing.md,
  },
  dockGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  dockItem: {
    alignItems: 'center',
    gap: Spacing.xs,
  },
  dockIconBox: {
    width: 46,
    height: 46,
    borderRadius: Radii.lg,
    backgroundColor: Colors.light.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: Colors.light.outlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dockLabelActive: {
    ...Typography.labelSm,
    color: Colors.light.onSurface,
  },
  dockLabel: {
    ...Typography.labelSm,
    color: Colors.light.onSurfaceVariant,
  },
  gestureBar: {
    width: 112,
    height: 4,
    borderRadius: 999,
    backgroundColor: Colors.light.outline,
    alignSelf: 'center',
  },
  lockClock: {
    alignItems: 'center',
    gap: Spacing.xs,
    paddingTop: Spacing.sm,
  },
  lockClockTime: {
    ...Typography.displayLg,
    color: Colors.light.inverseOnSurface,
  },
  lockClockDate: {
    ...Typography.bodyLg,
    color: Colors.light.outlineVariant,
  },
  notifCard: {
    backgroundColor: Colors.light.surfaceContainerLowest,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Colors.light.outlineVariant,
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  notifHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  notifAppRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  notifAppName: {
    ...Typography.labelSm,
    color: Colors.light.onSurfaceVariant,
  },
  notifSoundBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.light.warningContainer,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: Radii.full,
  },
  notifSoundText: {
    ...Typography.labelSm,
    color: Colors.light.onWarningContainer,
  },
  notifBody: {
    gap: Spacing.xs,
  },
  notifTitle: {
    ...Typography.titleLg,
    color: Colors.light.onSurface,
  },
  notifMessage: {
    ...Typography.bodyMd,
    color: Colors.light.onSurface,
  },
  notifPlayBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs + 2,
    backgroundColor: Colors.light.primaryContainer,
    borderRadius: Radii.sm,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.sm + 4,
  },
  notifPlayBtnText: {
    ...Typography.labelSm,
    color: Colors.light.onPrimaryContainer,
  },
  notifFooter: {
    borderTopWidth: 1,
    borderTopColor: Colors.light.outlineVariant,
    paddingTop: Spacing.xs + 2,
  },
  notifFooterText: {
    ...Typography.bodySm,
    color: Colors.light.onSurfaceVariant,
  },
  lockHint: {
    alignItems: 'center',
    gap: Spacing.xs,
  },
  lockHintText: {
    ...Typography.bodySm,
    color: Colors.light.outlineVariant,
  },
  actionBtn: {
    width: '100%',
    minHeight: 52,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.md,
  },
  actionBtnText: {
    ...Typography.labelMd,
    color: Colors.light.onPrimary,
  },
  feedbackBox: {
    backgroundColor: Colors.light.primaryContainer,
    borderRadius: Radii.md,
    padding: Spacing.md,
  },
  feedbackText: {
    ...Typography.bodySm,
    color: Colors.light.onPrimaryContainer,
  },
  pressed: {
    opacity: 0.9,
  },
});
