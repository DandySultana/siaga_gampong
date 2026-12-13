import React, { useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GradientSurface } from '../components/GradientSurface';
import { MorphPressable, triggerLayoutMorph } from '../components/MorphPrimitives';
import { VoiceTranscriptBanner } from '../components/VoiceTranscriptBanner';
import { useApp } from '../context/AppContext';
import { ACEH_REGIONS, findNearestRegion, getRegionById } from '../data/regions';
import { requestSystemNotificationPermission } from '../services/communicationService';
import { Palette, Radii, Spacing, Typography } from '../theme/tokens';
import { RegionId, VoiceLanguage } from '../types/geohazard';

interface ElderlySetupScreenProps {
  onBack: () => void;
  onFinish: () => void;
  onSwitchToReguler?: () => void;
  onOpenElderlyWidget?: () => void;
  isSettingsMode?: boolean;
}

const LANGUAGES: { code: VoiceLanguage; label: string }[] = [
  { code: 'id', label: 'Indonesia' },
  { code: 'aceh', label: 'Aceh' },
  { code: 'gayo', label: 'Gayo' },
];

/**
 * Page 7 — Atur Awal Lansia (60+) (REDESIGN_APLIKASI.pdf)
 * Ultra-high-contrast dark navy, giant controls for Daerah Anda, Bahasa,
 * yellow "Aktifkan suara", and royal blue "Selesai".
 */
export const ElderlySetupScreen: React.FC<ElderlySetupScreenProps> = ({
  onBack,
  onFinish,
  onSwitchToReguler,
  onOpenElderlyWidget,
  isSettingsMode = false,
}) => {
  const insets = useSafeAreaInsets();
  const {
    settings,
    selectRegion,
    setVoiceLanguage,
    setPermissionFlags,
    completeOnboarding,
    isSpeaking,
    speakingSource,
    activeVoiceTranscript,
    playTestAudio,
    stopAudio,
  } = useApp();

  const [isLocating, setIsLocating] = useState(false);
  const [showRegionList, setShowRegionList] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const currentRegion = getRegionById(settings.selectedRegionId);
  const isPlayingHere = isSpeaking && speakingSource === 'onboarding';

  const handleFindLocation = async () => {
    setIsLocating(true);
    setFeedback(null);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        triggerLayoutMorph();
        setShowRegionList(true);
        setFeedback('Izin lokasi belum aktif. Pilih daerah Anda di bawah ini.');
        return;
      }
      const pos = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const nearest = findNearestRegion(pos.coords.latitude, pos.coords.longitude);
      await selectRegion(nearest.id, true);
      setFeedback(`Daerah terpilih: ${nearest.shortName}`);
    } catch {
      triggerLayoutMorph();
      setShowRegionList(true);
      setFeedback('GPS sedang lemah. Pilih daerah langsung dari tombol di bawah.');
    } finally {
      setIsLocating(false);
    }
  };

  const handleSelectRegion = async (regionId: RegionId) => {
    triggerLayoutMorph();
    await selectRegion(regionId, true);
    setShowRegionList(false);
    setFeedback(`Daerah diatur ke ${getRegionById(regionId).shortName}`);
  };

  const handleActivateVoice = async () => {
    const perm = await requestSystemNotificationPermission();
    await setPermissionFlags({
      notificationsEnabled: perm.granted,
      backgroundAlertEnabled: true,
    });
    await playTestAudio(settings.voiceLanguage, 'onboarding');
    setFeedback('Suara peringatan sudah aktif!');
  };

  const handleFinish = async () => {
    await completeOnboarding('lansia');
    onFinish();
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
        {/* Top Back Pill */}
        <MorphPressable
          onPress={onBack}
          style={styles.backPill}
          accessibilityRole="button"
        >
          <MaterialIcons name="arrow-back" size={22} color={Palette.white} />
          <Text style={styles.backPillText}>Kembali</Text>
        </MorphPressable>

        {/* Daerah Anda */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Daerah Anda</Text>
          <Text style={styles.currentRegionLabel}>{currentRegion.name}</Text>

          <MorphPressable
            onPress={handleFindLocation}
            disabled={isLocating}
            style={styles.whiteBigBtn}
            accessibilityRole="button"
          >
            {isLocating ? (
              <ActivityIndicator size="small" color={Palette.navyPill} />
            ) : (
              <MaterialIcons name="my-location" size={24} color={Palette.navyPill} />
            )}
            <Text style={styles.whiteBigBtnText}>
              {isLocating ? 'Mencari...' : 'Cari lokasi saya'}
            </Text>
          </MorphPressable>

          <MorphPressable
            onPress={() => {
              triggerLayoutMorph();
              setShowRegionList((v) => !v);
            }}
            style={styles.outlineSmallBtn}
            accessibilityRole="button"
          >
            <Text style={styles.outlineSmallText}>
              {showRegionList ? 'Tutup daftar daerah' : 'Atau pilih kabupaten/kota'}
            </Text>
          </MorphPressable>

          {showRegionList && (
            <View style={styles.regionChips}>
              {ACEH_REGIONS.map((region) => {
                const active = region.id === currentRegion.id;
                return (
                  <MorphPressable
                    key={region.id}
                    onPress={() => handleSelectRegion(region.id)}
                    style={[
                      styles.regionChoice,
                      active && styles.regionChoiceActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.regionChoiceText,
                        active && styles.regionChoiceTextActive,
                      ]}
                    >
                      {region.shortName}
                    </Text>
                  </MorphPressable>
                );
              })}
            </View>
          )}
        </View>

        {/* Bahasa */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Bahasa</Text>
          <View style={styles.langStack}>
            {LANGUAGES.map((lang) => {
              const active = settings.voiceLanguage === lang.code;
              return (
                <MorphPressable
                  key={lang.code}
                  onPress={() => setVoiceLanguage(lang.code)}
                  style={[styles.langBtn, active && styles.langBtnActive]}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: active }}
                >
                  <Text style={[styles.langBtnText, active && styles.langBtnTextActive]}>
                    {lang.label}
                  </Text>
                </MorphPressable>
              );
            })}
          </View>
        </View>

        {feedback ? (
          <View style={styles.feedbackBox}>
            <Text style={styles.feedbackText}>{feedback}</Text>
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

        {/* Yellow Activate Sound + Royal Blue Done */}
        <View style={styles.bottomActions}>
          <MorphPressable
            onPress={handleActivateVoice}
            style={styles.yellowBigBtn}
            accessibilityRole="button"
          >
            <MaterialIcons
              name={isPlayingHere ? 'stop-circle' : 'volume-up'}
              size={26}
              color={Palette.elderlyHelpText}
            />
            <Text style={styles.yellowBigBtnText}>
              {isPlayingHere ? 'Hentikan suara' : 'Aktifkan suara'}
            </Text>
          </MorphPressable>

          <MorphPressable
            onPress={handleFinish}
            style={styles.blueBigBtn}
            accessibilityRole="button"
          >
            <Text style={styles.blueBigBtnText}>Selesai</Text>
          </MorphPressable>

          {isSettingsMode && onOpenElderlyWidget && (
            <MorphPressable
              onPress={onOpenElderlyWidget}
              style={styles.outlineSmallBtn}
            >
              <Text style={styles.outlineSmallText}>Lihat Widget & Notifikasi</Text>
            </MorphPressable>
          )}

          {isSettingsMode && onSwitchToReguler && (
            <MorphPressable
              onPress={onSwitchToReguler}
              style={styles.outlineSmallBtn}
            >
              <Text style={styles.outlineSmallText}>Beralih ke Mode Reguler</Text>
            </MorphPressable>
          )}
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
    gap: Spacing.lg,
  },
  backPill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    borderRadius: Radii.full,
    paddingHorizontal: 18,
    minHeight: 48,
  },
  backPillText: {
    ...Typography.labelLg,
    fontSize: 17,
    color: Palette.white,
  },
  section: {
    gap: Spacing.sm + 2,
  },
  sectionTitle: {
    ...Typography.headlineLg,
    fontSize: 26,
    color: Palette.white,
  },
  currentRegionLabel: {
    ...Typography.bodyLg,
    fontSize: 18,
    color: '#93C5FD',
  },
  whiteBigBtn: {
    width: '100%',
    minHeight: 62,
    borderRadius: Radii.lg,
    backgroundColor: Palette.white,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.md,
  },
  whiteBigBtnText: {
    ...Typography.titleLg,
    fontSize: 20,
    color: Palette.navyPill,
  },
  outlineSmallBtn: {
    width: '100%',
    minHeight: 48,
    borderRadius: Radii.md,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.28)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.md,
  },
  outlineSmallText: {
    ...Typography.labelLg,
    fontSize: 15,
    color: 'rgba(255,255,255,0.9)',
  },
  regionChips: {
    gap: Spacing.sm,
  },
  regionChoice: {
    minHeight: 54,
    borderRadius: Radii.md,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.25)',
    backgroundColor: 'rgba(255,255,255,0.06)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  regionChoiceActive: {
    backgroundColor: Palette.white,
    borderColor: Palette.white,
  },
  regionChoiceText: {
    ...Typography.titleLg,
    fontSize: 19,
    color: Palette.white,
  },
  regionChoiceTextActive: {
    color: Palette.navyPill,
  },
  langStack: {
    gap: Spacing.sm + 2,
  },
  langBtn: {
    width: '100%',
    minHeight: 60,
    borderRadius: Radii.lg,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.28)',
    backgroundColor: 'rgba(255,255,255,0.06)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  langBtnActive: {
    backgroundColor: Palette.white,
    borderColor: Palette.white,
  },
  langBtnText: {
    ...Typography.titleLg,
    fontSize: 21,
    color: Palette.white,
  },
  langBtnTextActive: {
    color: Palette.navyPill,
  },
  feedbackBox: {
    backgroundColor: 'rgba(59, 130, 246, 0.25)',
    borderRadius: Radii.md,
    padding: Spacing.md,
  },
  feedbackText: {
    ...Typography.bodyLg,
    color: Palette.white,
    textAlign: 'center',
  },
  bottomActions: {
    gap: Spacing.md,
    paddingTop: Spacing.xs,
  },
  yellowBigBtn: {
    width: '100%',
    minHeight: 66,
    borderRadius: Radii.lg,
    backgroundColor: Palette.elderlyVoiceYellow,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
  },
  yellowBigBtnText: {
    ...Typography.headlineLg,
    fontSize: 22,
    color: Palette.elderlyHelpText,
  },
  blueBigBtn: {
    width: '100%',
    minHeight: 66,
    borderRadius: Radii.lg,
    backgroundColor: Palette.elderlyBlueCard,
    alignItems: 'center',
    justifyContent: 'center',
  },
  blueBigBtnText: {
    ...Typography.headlineLg,
    fontSize: 22,
    color: Palette.white,
  },
});
