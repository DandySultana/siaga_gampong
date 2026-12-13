import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons, MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GradientSurface } from '../components/GradientSurface';
import { MorphPressable, triggerLayoutMorph } from '../components/MorphPrimitives';
import { useApp } from '../context/AppContext';
import { getRegionById } from '../data/regions';
import {
  callEmergencyNumber,
  sendFamilySms,
  sendFamilyWhatsApp,
} from '../services/communicationService';
import { Palette, Radii, Spacing, Typography } from '../theme/tokens';

interface ElderlyEmergencyScreenProps {
  onBack: () => void;
  onOpenFamily?: () => void;
}

/**
 * Page 10 — Darurat Lansia (60+) (REDESIGN_APLIKASI.pdf)
 * Ultra-high-contrast dark navy, 3 giant full-width cards:
 * Mint Green "Saya aman", Warm Yellow "Tolong saya", Red "Telepon 112",
 * plus clear bottom confirmation line ("Pesan terkirim ke keluarga").
 */
export const ElderlyEmergencyScreen: React.FC<ElderlyEmergencyScreenProps> = ({
  onBack,
  onOpenFamily,
}) => {
  const insets = useSafeAreaInsets();
  const { settings } = useApp();
  const region = getRegionById(settings.selectedRegionId);

  const [statusMessage, setStatusMessage] = useState<string>(
    settings.familyContacts.length > 0
      ? `Siap kirim SMS ke ${settings.familyContacts.map((c) => c.name).join(' & ')}`
      : 'Belum ada kontak keluarga tersimpan'
  );

  const handleSafe = async () => {
    const res = await sendFamilySms(
      settings.familyContacts,
      settings.safeMessage || 'Saya aman. Jangan khawatir.'
    );
    triggerLayoutMorph();
    setStatusMessage(res.ok ? 'SMS "Saya aman" dibuka untuk keluarga' : res.statusText);
    if (res.needsContacts && onOpenFamily) {
      onOpenFamily();
    }
  };

  const handleSafeWhatsApp = async () => {
    const res = await sendFamilyWhatsApp(
      settings.familyContacts,
      settings.safeMessage || 'Saya aman. Jangan khawatir.'
    );
    triggerLayoutMorph();
    setStatusMessage(res.statusText);
    if (res.needsContacts && onOpenFamily) {
      onOpenFamily();
    }
  };

  const handleHelp = async () => {
    const res = await sendFamilySms(
      settings.familyContacts,
      `Tolong saya! Saya butuh bantuan segera di ${region.name}.`
    );
    triggerLayoutMorph();
    setStatusMessage(
      res.ok ? 'SMS minta tolong dibuka untuk keluarga' : res.statusText
    );
    if (res.needsContacts && onOpenFamily) {
      onOpenFamily();
    }
  };

  const handleCall112 = async () => {
    const res = await callEmergencyNumber('112', 'Darurat 112');
    triggerLayoutMorph();
    setStatusMessage(res.statusText);
  };

  return (
    <GradientSurface preset="elderly_navy" style={styles.root}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: Math.max(Spacing.lg, insets.top + Spacing.md),
            paddingBottom: Math.max(Spacing.xl, insets.bottom + Spacing.md),
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topRow}>
          <MorphPressable
            onPress={onBack}
            style={styles.backPill}
            accessibilityRole="button"
          >
            <MaterialIcons name="arrow-back" size={22} color={Palette.white} />
            <Text style={styles.backPillText}>Kembali</Text>
          </MorphPressable>

          {onOpenFamily ? (
            <MorphPressable
              onPress={onOpenFamily}
              style={styles.backPill}
              accessibilityRole="button"
            >
              <MaterialIcons name="group" size={20} color={Palette.white} />
              <Text style={styles.backPillText}>
                Keluarga ({settings.familyContacts.length})
              </Text>
            </MorphPressable>
          ) : null}
        </View>

        <View style={styles.giantStack}>
          <MorphPressable
            onPress={handleSafe}
            scaleTo={0.96}
            style={styles.safeCard}
            accessibilityRole="button"
          >
            <MaterialIcons
              name="check-circle"
              size={34}
              color={Palette.elderlySafeText}
            />
            <Text style={styles.safeText}>Saya aman</Text>
          </MorphPressable>

          <MorphPressable
            onPress={handleHelp}
            scaleTo={0.96}
            style={styles.helpCard}
            accessibilityRole="button"
          >
            <MaterialIcons
              name="warning"
              size={34}
              color={Palette.elderlyHelpText}
            />
            <Text style={styles.helpText}>Tolong saya</Text>
          </MorphPressable>

          <MorphPressable
            onPress={handleSafeWhatsApp}
            scaleTo={0.96}
            style={styles.waBtn}
            accessibilityRole="button"
          >
            <MaterialCommunityIcons
              name="whatsapp"
              size={30}
              color={Palette.elderlySafeText}
            />
            <Text style={styles.waText}>Kirim WhatsApp</Text>
          </MorphPressable>

          <MorphPressable
            onPress={handleCall112}
            scaleTo={0.96}
            style={styles.callCard}
            accessibilityRole="button"
          >
            <MaterialIcons name="phone" size={34} color={Palette.white} />
            <Text style={styles.callText}>Telepon 112</Text>
          </MorphPressable>
        </View>

        <View style={styles.statusBox}>
          <Text style={styles.statusText}>{statusMessage}</Text>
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
    flexGrow: 1,
    paddingHorizontal: Spacing.pageMargin + 2,
    justifyContent: 'space-between',
    gap: Spacing.lg,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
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
  giantStack: {
    flex: 1,
    justifyContent: 'center',
    gap: Spacing.md + 4,
  },
  safeCard: {
    width: '100%',
    minHeight: 112,
    borderRadius: Radii.xl,
    backgroundColor: Palette.elderlySafeGreen,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm + 4,
    paddingHorizontal: Spacing.lg,
  },
  safeText: {
    ...Typography.elderlyButton,
    color: Palette.elderlySafeText,
  },
  waBtn: {
    width: '100%',
    minHeight: 74,
    borderRadius: Radii.xl,
    backgroundColor: '#BBF7D0',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm + 2,
  },
  waText: {
    ...Typography.elderlyButton,
    fontSize: 23,
    color: Palette.elderlySafeText,
  },
  helpCard: {
    width: '100%',
    minHeight: 112,
    borderRadius: Radii.xl,
    backgroundColor: Palette.elderlyHelpYellow,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm + 4,
    paddingHorizontal: Spacing.lg,
  },
  helpText: {
    ...Typography.elderlyButton,
    color: Palette.elderlyHelpText,
  },
  callCard: {
    width: '100%',
    minHeight: 112,
    borderRadius: Radii.xl,
    backgroundColor: Palette.emergencyRed,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm + 4,
    paddingHorizontal: Spacing.lg,
  },
  callText: {
    ...Typography.elderlyButton,
    color: Palette.white,
  },
  statusBox: {
    backgroundColor: 'rgba(255,255,255,0.09)',
    borderRadius: Radii.lg,
    padding: Spacing.md,
  },
  statusText: {
    ...Typography.titleMd,
    fontSize: 17,
    color: Palette.white,
    textAlign: 'center',
  },
});
