import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GradientSurface } from '../components/GradientSurface';
import { MorphPressable, triggerLayoutMorph } from '../components/MorphPrimitives';
import { VoiceTranscriptBanner } from '../components/VoiceTranscriptBanner';
import { useApp } from '../context/AppContext';
import { requestSystemNotificationPermission } from '../services/communicationService';
import { triggerSampleLockScreenNotification } from '../services/notificationService';
import { pinAndroidHomeWidget } from '../services/widgetSyncService';
import { Palette, Radii, Spacing, Typography } from '../theme/tokens';

interface PermissionSetupScreenProps {
  onDone: () => void;
  onBack: () => void;
  isCheckMode?: boolean;
}

/**
 * Page 5 — Pastikan peringatan bunyi (REDESIGN_APLIKASI.pdf)
 * Dark navy glow, 3 glass cards (Notifikasi, Jalan di latar, Pasang widget),
 * "Bunyikan contoh" & white pill "Selesai".
 */
export const PermissionSetupScreen: React.FC<PermissionSetupScreenProps> = ({
  onDone,
  onBack,
  isCheckMode = false,
}) => {
  const insets = useSafeAreaInsets();
  const {
    settings,
    summary,
    setPermissionFlags,
    completeOnboarding,
    isSpeaking,
    speakingSource,
    activeVoiceTranscript,
    playTestAudio,
    stopAudio,
  } = useApp();

  const [statusNote, setStatusNote] = useState<string | null>(null);
  const isPlayingHere = isSpeaking && speakingSource === 'onboarding';

  const handleEnableNotifications = async () => {
    const res = await requestSystemNotificationPermission();
    triggerLayoutMorph();
    await setPermissionFlags({ notificationsEnabled: res.granted });
    setStatusNote(res.message);
  };

  const handleEnableBackground = async () => {
    triggerLayoutMorph();
    await setPermissionFlags({ backgroundAlertEnabled: true });
    setStatusNote(
      'Izin jalan di latar dicatat. Di Android, pastikan penghemat baterai tidak membatasi Siaga Gampong.'
    );
  };

  const handlePinWidget = async () => {
    const res = await pinAndroidHomeWidget();
    triggerLayoutMorph();
    await setPermissionFlags({ widgetPinnedHint: true });
    setStatusNote(res.message);
  };

  const handleSampleRing = async () => {
    await playTestAudio(settings.voiceLanguage, 'onboarding');
    if (summary) {
      const notif = await triggerSampleLockScreenNotification(summary, {
        language: settings.voiceLanguage,
        quietHoursEnabled: settings.quietHoursEnabled,
        overrideQuietForSiagaAwas: settings.overrideQuietForSiagaAwas,
        alertFilterMode: settings.alertFilterMode,
      });
      setStatusNote(notif.message);
    }
  };

  const handleFinish = async () => {
    if (!isCheckMode) {
      await completeOnboarding('reguler');
    }
    onDone();
  };

  const items = [
    {
      key: 'notif',
      icon: 'notifications-active' as const,
      title: 'Izinkan notifikasi',
      subtitle: 'Agar peringatan suara masuk ke layar kunci',
      enabled: settings.notificationsEnabled,
      onPress: handleEnableNotifications,
    },
    {
      key: 'bg',
      icon: 'battery-charging-full' as const,
      title: 'Izinkan jalan di latar',
      subtitle: 'Supaya info baru tetap dipantau tanpa membuka aplikasi',
      enabled: settings.backgroundAlertEnabled,
      onPress: handleEnableBackground,
    },
    {
      key: 'widget',
      icon: 'widgets' as const,
      title: 'Pasang widget',
      subtitle: 'Lihat info terakhir langsung di layar utama HP',
      enabled: settings.widgetPinnedHint,
      onPress: handlePinWidget,
    },
  ];

  return (
    <GradientSurface preset="dark_navy_glow" style={styles.root}>
      <View
        style={[
          styles.content,
          {
            paddingTop: Math.max(Spacing.lg, insets.top + Spacing.md),
            paddingBottom: Math.max(Spacing.xl, insets.bottom + Spacing.md),
          },
        ]}
      >
        <View style={styles.topRow}>
          <MorphPressable
            onPress={onBack}
            style={styles.backBtn}
            accessibilityRole="button"
            accessibilityLabel="Kembali"
          >
            <MaterialIcons name="arrow-back" size={20} color={Palette.white} />
          </MorphPressable>
        </View>

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.heading}>Pastikan peringatan bunyi</Text>

          <View style={styles.cardsColumn}>
            {items.map((item) => (
              <View key={item.key} style={styles.glassCard}>
                <View style={styles.cardLeft}>
                  <View style={styles.iconCircle}>
                    <MaterialIcons name={item.icon} size={20} color="#93C5FD" />
                  </View>
                  <View style={styles.cardTextCol}>
                    <Text style={styles.cardTitle}>{item.title}</Text>
                    <Text style={styles.cardSub}>{item.subtitle}</Text>
                  </View>
                </View>

                <MorphPressable
                  onPress={item.onPress}
                  style={[
                    styles.actionPill,
                    item.enabled && styles.actionPillActive,
                  ]}
                  accessibilityRole="button"
                >
                  <Text
                    style={[
                      styles.actionPillText,
                      item.enabled && styles.actionPillTextActive,
                    ]}
                  >
                    {item.enabled ? 'Aktif ✓' : 'Aktifkan'}
                  </Text>
                </MorphPressable>
              </View>
            ))}
          </View>

          {statusNote ? (
            <View style={styles.statusBox}>
              <Text style={styles.statusText}>{statusNote}</Text>
            </View>
          ) : null}

          {isPlayingHere && (
            <VoiceTranscriptBanner
              transcript={activeVoiceTranscript}
              language={settings.voiceLanguage}
              onStop={stopAudio}
              variant="dark"
            />
          )}
        </ScrollView>

        <View style={styles.footerButtons}>
          <MorphPressable
            onPress={handleSampleRing}
            style={styles.secondaryPill}
            accessibilityRole="button"
          >
            <MaterialIcons
              name={isPlayingHere ? 'stop-circle' : 'volume-up'}
              size={20}
              color={Palette.white}
            />
            <Text style={styles.secondaryPillText}>
              {isPlayingHere ? 'Hentikan contoh' : 'Bunyikan contoh'}
            </Text>
          </MorphPressable>

          <MorphPressable
            onPress={handleFinish}
            style={styles.primaryPill}
            accessibilityRole="button"
          >
            <Text style={styles.primaryPillText}>Selesai</Text>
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
  content: {
    flex: 1,
    paddingHorizontal: Spacing.pageMargin + 4,
    justifyContent: 'space-between',
  },
  topRow: {
    minHeight: 42,
    justifyContent: 'center',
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
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: Spacing.md,
    paddingBottom: Spacing.lg,
    gap: Spacing.lg,
  },
  heading: {
    ...Typography.displayMd,
    fontSize: 28,
    color: Palette.white,
    lineHeight: 35,
  },
  cardsColumn: {
    gap: Spacing.md,
  },
  glassCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Palette.glassBg,
    borderWidth: 1,
    borderColor: Palette.glassBorder,
    borderRadius: Radii.xl,
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  cardLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm + 2,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(59, 130, 246, 0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTextCol: {
    flex: 1,
    gap: 2,
  },
  cardTitle: {
    ...Typography.titleMd,
    color: Palette.white,
  },
  cardSub: {
    ...Typography.bodySm,
    color: 'rgba(219, 234, 254, 0.72)',
  },
  actionPill: {
    backgroundColor: Palette.white,
    borderRadius: Radii.full,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  actionPillActive: {
    backgroundColor: '#16A34A',
  },
  actionPillText: {
    ...Typography.labelSm,
    color: Palette.navyPill,
  },
  actionPillTextActive: {
    color: Palette.white,
  },
  statusBox: {
    backgroundColor: 'rgba(37, 99, 235, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(147, 197, 253, 0.35)',
    borderRadius: Radii.md,
    padding: Spacing.md,
  },
  statusText: {
    ...Typography.bodySm,
    color: '#DBEAFE',
    textAlign: 'center',
  },
  footerButtons: {
    gap: Spacing.sm + 4,
    paddingTop: Spacing.sm,
  },
  secondaryPill: {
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
  secondaryPillText: {
    ...Typography.labelLg,
    color: Palette.white,
  },
  primaryPill: {
    width: '100%',
    minHeight: 56,
    borderRadius: Radii.full,
    backgroundColor: Palette.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryPillText: {
    ...Typography.labelLg,
    color: Palette.navyPill,
  },
});
