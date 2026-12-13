import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GradientSurface } from '../components/GradientSurface';
import { MorphPressable, triggerLayoutMorph } from '../components/MorphPrimitives';
import { VoiceTranscriptBanner } from '../components/VoiceTranscriptBanner';
import { useApp } from '../context/AppContext';
import { getRegionById } from '../data/regions';
import { pinAndroidHomeWidget } from '../services/widgetSyncService';
import { Palette, Radii, Spacing, Typography } from '../theme/tokens';

interface ElderlyWidgetScreenProps {
  onBack: () => void;
}

/**
 * Page 11 — Widget & Notifikasi Lansia (60+) (REDESIGN_APLIKASI.pdf)
 * Ultra-high-contrast white cards on dark navy for Widget ("▶ Dengar")
 * and Notifikasi ("Ada info baru", "▶ Ulangi suara", "Tutup").
 */
export const ElderlyWidgetScreen: React.FC<ElderlyWidgetScreenProps> = ({
  onBack,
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

  const [pinMsg, setPinMsg] = useState<string | null>(null);
  const region = getRegionById(settings.selectedRegionId);
  const isPlayingHere = isSpeaking && speakingSource === 'widget';
  const isStaleOrOffline = Boolean(summary?.isOfflineCache || summary?.isStaleCache);
  const timeLabel = summary?.updatedAtDisplay ?? 'Memuat waktu...';
  const attrLine = isStaleOrOffline
    ? `MAGMA Indonesia, PVMBG • Bukan data terkini (offline) • ${timeLabel}`
    : `MAGMA Indonesia, PVMBG • ${timeLabel}`;

  const handlePin = async () => {
    const res = await pinAndroidHomeWidget();
    triggerLayoutMorph();
    setPinMsg(res.message);
  };

  return (
    <GradientSurface preset="elderly_navy" style={styles.root}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: Math.max(Spacing.lg, insets.top + Spacing.md),
            paddingBottom: Math.max(Spacing.xl, insets.bottom + Spacing.lg),
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <MorphPressable
          onPress={onBack}
          style={styles.backPill}
          accessibilityRole="button"
        >
          <MaterialIcons name="arrow-back" size={22} color={Palette.white} />
          <Text style={styles.backPillText}>Kembali</Text>
        </MorphPressable>

        {/* Section 1: Widget */}
        <Text style={styles.sectionTitle}>Widget</Text>
        <View style={styles.whiteCard}>
          <Text style={styles.cardRegion}>{region.shortName}</Text>

          <MorphPressable
            onPress={() => playSummaryAudio('widget')}
            style={styles.blueGiantBtn}
            accessibilityRole="button"
          >
            <MaterialIcons
              name={isPlayingHere ? 'stop' : 'play-arrow'}
              size={30}
              color={Palette.white}
            />
            <Text style={styles.blueGiantText}>
              {isPlayingHere ? 'Hentikan' : 'Dengar'}
            </Text>
          </MorphPressable>

          <Text style={styles.cardAttr}>{attrLine}</Text>
          <Text style={styles.cardDisclaimer}>
            Bukan kanal peringatan resmi PVMBG
          </Text>
        </View>

        <MorphPressable onPress={handlePin} style={styles.outlineBtn}>
          <Text style={styles.outlineBtnText}>Pasang widget di layar utama</Text>
        </MorphPressable>

        {pinMsg ? <Text style={styles.pinMsg}>{pinMsg}</Text> : null}

        {isPlayingHere && (
          <VoiceTranscriptBanner
            transcript={activeVoiceTranscript}
            language={settings.voiceLanguage}
            onStop={stopAudio}
            variant="dark"
          />
        )}

        {/* Section 2: Notifikasi */}
        <Text style={styles.sectionTitle}>Notifikasi</Text>
        <View style={styles.whiteCard}>
          <Text style={styles.cardRegion}>Ada info baru</Text>
          <Text style={styles.cardAttr}>{attrLine}</Text>
          <Text style={styles.cardDisclaimer}>
            Bukan kanal peringatan resmi PVMBG
          </Text>

          <MorphPressable
            onPress={() => playSummaryAudio('widget')}
            style={styles.blueGiantBtn}
            accessibilityRole="button"
          >
            <MaterialIcons
              name={isPlayingHere ? 'stop' : 'play-arrow'}
              size={28}
              color={Palette.white}
            />
            <Text style={styles.blueGiantText}>
              {isPlayingHere ? 'Hentikan' : 'Ulangi suara'}
            </Text>
          </MorphPressable>

          <MorphPressable
            onPress={onBack}
            style={styles.closeBtn}
            accessibilityRole="button"
          >
            <Text style={styles.closeBtnText}>Tutup</Text>
          </MorphPressable>
        </View>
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
    paddingHorizontal: Spacing.pageMargin + 2,
    gap: Spacing.md + 2,
  },
  backPill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.22)',
    borderRadius: Radii.full,
    paddingHorizontal: 18,
    minHeight: 48,
  },
  backPillText: {
    ...Typography.labelLg,
    fontSize: 17,
    color: Palette.white,
  },
  sectionTitle: {
    ...Typography.headlineLg,
    fontSize: 26,
    color: Palette.white,
    marginTop: Spacing.xs,
  },
  whiteCard: {
    backgroundColor: Palette.white,
    borderRadius: Radii.xl,
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  cardRegion: {
    ...Typography.headlineLg,
    fontSize: 26,
    color: Palette.navyPill,
    textAlign: 'center',
  },
  blueGiantBtn: {
    width: '100%',
    minHeight: 68,
    borderRadius: Radii.lg,
    backgroundColor: Palette.elderlyBlueCard,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
  },
  blueGiantText: {
    ...Typography.headlineLg,
    fontSize: 23,
    color: Palette.white,
  },
  closeBtn: {
    width: '100%',
    minHeight: 56,
    borderRadius: Radii.lg,
    borderWidth: 2,
    borderColor: Palette.navyPill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeBtnText: {
    ...Typography.titleLg,
    fontSize: 19,
    color: Palette.navyPill,
  },
  cardAttr: {
    ...Typography.bodyMd,
    fontSize: 14,
    color: Palette.inkSecondary,
    textAlign: 'center',
  },
  cardDisclaimer: {
    ...Typography.bodySm,
    fontSize: 13,
    color: Palette.inkMuted,
    textAlign: 'center',
  },
  outlineBtn: {
    minHeight: 52,
    borderRadius: Radii.lg,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.md,
  },
  outlineBtnText: {
    ...Typography.labelLg,
    color: Palette.white,
  },
  pinMsg: {
    ...Typography.bodyMd,
    color: '#BFDBFE',
    textAlign: 'center',
  },
});
