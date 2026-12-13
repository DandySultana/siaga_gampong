import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { MaterialCommunityIcons, MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GradientSurface } from '../components/GradientSurface';
import {
  MorphPressable,
  MorphPulseGlow,
  triggerLayoutMorph,
} from '../components/MorphPrimitives';
import { useApp } from '../context/AppContext';
import { getRegionById } from '../data/regions';
import {
  callEmergencyNumber,
  sendFamilySms,
  sendFamilyWhatsApp,
} from '../services/communicationService';
import { Palette, Radii, Shadows, Spacing, Typography } from '../theme/tokens';

interface EmergencyScreenProps {
  onBack: () => void;
  onOpenFamily: () => void;
}

/**
 * Page 15 — Darurat Reguler (REDESIGN_APLIKASI.pdf)
 * Glowing circular "Saya aman" SMS button, Red 112 call card,
 * regional BPBD phone card, offline-editable Titik Kumpul card, and Keluarga shortcut.
 */
export const EmergencyScreen: React.FC<EmergencyScreenProps> = ({
  onBack,
  onOpenFamily,
}) => {
  const insets = useSafeAreaInsets();
  const { settings, setAssemblyPoint } = useApp();
  const region = getRegionById(settings.selectedRegionId);

  const savedAssembly =
    settings.assemblyPoints[region.id]?.trim() || region.defaultAssemblyPoint;

  const [statusFeedback, setStatusFeedback] = useState<string | null>(null);
  const [editingAssembly, setEditingAssembly] = useState(false);
  const [assemblyDraft, setAssemblyDraft] = useState(savedAssembly);

  const handleSendSafeSms = async () => {
    const res = await sendFamilySms(
      settings.familyContacts,
      settings.safeMessage || 'Saya aman. Jangan khawatir.'
    );
    triggerLayoutMorph();
    setStatusFeedback(res.statusText);
    if (res.needsContacts) {
      onOpenFamily();
    }
  };

  const handleSendSafeWhatsApp = async () => {
    const res = await sendFamilyWhatsApp(
      settings.familyContacts,
      settings.safeMessage || 'Saya aman. Jangan khawatir.'
    );
    triggerLayoutMorph();
    setStatusFeedback(res.statusText);
    if (res.needsContacts) {
      onOpenFamily();
    }
  };

  const handleCall112 = async () => {
    const res = await callEmergencyNumber('112', 'Panggilan Darurat 112');
    triggerLayoutMorph();
    setStatusFeedback(res.statusText);
  };

  const handleCallBpbd = async () => {
    const res = await callEmergencyNumber(
      region.bpbdPhone,
      `BPBD ${region.shortName}`
    );
    triggerLayoutMorph();
    setStatusFeedback(res.statusText);
  };

  const handleSaveAssembly = async () => {
    await setAssemblyPoint(region.id, assemblyDraft || region.defaultAssemblyPoint);
    triggerLayoutMorph();
    setEditingAssembly(false);
    setStatusFeedback('Titik kumpul tersimpan untuk dibuka tanpa internet.');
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
          style={styles.backBtn}
          accessibilityRole="button"
          accessibilityLabel="Kembali"
        >
          <MaterialIcons name="arrow-back" size={20} color={Palette.white} />
        </MorphPressable>
        <Text style={styles.headerTitle}>Darurat</Text>
        <MorphPressable
          onPress={onOpenFamily}
          style={styles.familyTopBtn}
          accessibilityRole="button"
          accessibilityLabel="Kontak keluarga"
        >
          <MaterialIcons name="group" size={20} color={Palette.white} />
        </MorphPressable>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(Spacing.xl, insets.bottom + Spacing.lg) },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Giant Pulsing White Circle: Saya aman */}
        <View style={styles.safeHeroSection}>
          <MorphPulseGlow size={196} glowColor="rgba(147, 197, 253, 0.22)">
            <MorphPressable
              onPress={handleSendSafeSms}
              scaleTo={0.94}
              style={styles.safeCircle}
              accessibilityRole="button"
              accessibilityLabel="Saya aman, kirim SMS ke keluarga"
            >
              <Text style={styles.safeCircleText}>Saya aman</Text>
            </MorphPressable>
          </MorphPulseGlow>

          <Text style={styles.safeCaption}>Ketuk untuk kirim SMS ke keluarga (tanpa internet)</Text>

          <MorphPressable
            onPress={handleSendSafeWhatsApp}
            style={styles.waPillBtn}
            accessibilityRole="button"
          >
            <MaterialCommunityIcons name="whatsapp" size={20} color="#052E16" />
            <Text style={styles.waPillText}>Kirim "Saya aman" via WhatsApp</Text>
          </MorphPressable>

          <MorphPressable onPress={onOpenFamily} style={styles.editContactsLink}>
            <Text style={styles.editContactsText}>
              {settings.familyContacts.length > 0
                ? `${settings.familyContacts.length} kontak tersimpan • Atur Keluarga`
                : 'Belum ada kontak • Tambah di Keluarga'}
            </Text>
          </MorphPressable>
        </View>

        {statusFeedback ? (
          <View style={styles.feedbackCard}>
            <MaterialIcons name="check-circle" size={18} color="#86EFAC" />
            <Text style={styles.feedbackText}>{statusFeedback}</Text>
          </View>
        ) : null}

        {/* Red Panggil Darurat 112 */}
        <MorphPressable
          onPress={handleCall112}
          style={styles.call112Card}
          accessibilityRole="button"
        >
          <View style={styles.rowLeft}>
            <MaterialIcons name="phone-in-talk" size={22} color={Palette.white} />
            <Text style={styles.call112Label}>Panggil darurat</Text>
          </View>
          <Text style={styles.call112Number}>112</Text>
        </MorphPressable>

        {/* Glass BPBD Daerah Card */}
        <MorphPressable
          onPress={handleCallBpbd}
          style={styles.glassCard}
          accessibilityRole="button"
        >
          <View style={styles.glassRow}>
            <View style={styles.rowLeft}>
              <MaterialIcons name="local-hospital" size={20} color="#93C5FD" />
              <Text style={styles.glassLabel}>BPBD daerah</Text>
            </View>
            <Text style={styles.glassValue}>{region.bpbdPhone}</Text>
          </View>
          <Text style={styles.glassSub}>BPBD {region.name}</Text>
        </MorphPressable>

        {/* Glass Offline-Editable Titik Kumpul Card */}
        <View style={styles.glassCard}>
          <View style={styles.glassRow}>
            <View style={styles.rowLeft}>
              <MaterialIcons name="place" size={20} color="#93C5FD" />
              <Text style={styles.glassLabel}>Titik kumpul</Text>
            </View>
            <MorphPressable
              onPress={() => {
                triggerLayoutMorph();
                setAssemblyDraft(savedAssembly);
                setEditingAssembly((v) => !v);
              }}
              style={styles.editPill}
            >
              <Text style={styles.editPillText}>
                {editingAssembly ? 'Batal' : 'Ubah'}
              </Text>
            </MorphPressable>
          </View>

          {editingAssembly ? (
            <View style={styles.assemblyEditWrap}>
              <TextInput
                value={assemblyDraft}
                onChangeText={setAssemblyDraft}
                placeholder="Contoh: Lapangan Gampong / Masjid Raya"
                placeholderTextColor="rgba(255,255,255,0.45)"
                style={styles.assemblyInput}
              />
              <MorphPressable
                onPress={handleSaveAssembly}
                style={styles.saveAssemblyBtn}
              >
                <Text style={styles.saveAssemblyText}>Simpan titik kumpul</Text>
              </MorphPressable>
            </View>
          ) : (
            <Text style={styles.assemblyValue}>{savedAssembly}</Text>
          )}

          <Text style={styles.glassSub}>Tersimpan untuk dibuka tanpa internet</Text>
        </View>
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
  headerTitle: {
    ...Typography.titleLg,
    fontSize: 20,
    color: Palette.white,
  },
  familyTopBtn: {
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
    paddingHorizontal: Spacing.pageMargin,
    paddingTop: Spacing.sm,
    gap: Spacing.md,
  },
  safeHeroSection: {
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    gap: Spacing.xs + 2,
  },
  safeCircle: {
    width: 158,
    height: 158,
    borderRadius: 79,
    backgroundColor: Palette.white,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.blueGlow,
  },
  safeCircleText: {
    ...Typography.headlineLg,
    fontSize: 23,
    color: Palette.navyPill,
    textAlign: 'center',
  },
  safeCaption: {
    ...Typography.bodyMd,
    color: 'rgba(255,255,255,0.84)',
    marginTop: 4,
  },
  editContactsLink: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: Radii.full,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  waPillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#86EFAC',
    borderRadius: Radii.full,
    paddingHorizontal: 18,
    minHeight: 46,
    marginTop: 4,
  },
  waPillText: {
    ...Typography.labelMd,
    color: '#052E16',
  },
  editContactsText: {
    ...Typography.labelSm,
    color: '#BFDBFE',
  },
  feedbackCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: 'rgba(22, 163, 74, 0.22)',
    borderWidth: 1,
    borderColor: 'rgba(134, 239, 172, 0.4)',
    borderRadius: Radii.md,
    padding: Spacing.md,
  },
  feedbackText: {
    ...Typography.bodySm,
    color: '#DCFCE7',
    flex: 1,
  },
  call112Card: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Palette.emergencyRed,
    borderRadius: Radii.xl,
    paddingHorizontal: Spacing.lg,
    minHeight: 64,
    ...Shadows.floatingPill,
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm + 2,
  },
  call112Label: {
    ...Typography.titleLg,
    color: Palette.white,
  },
  call112Number: {
    ...Typography.headlineLg,
    fontSize: 24,
    color: Palette.white,
  },
  glassCard: {
    backgroundColor: Palette.glassBg,
    borderWidth: 1,
    borderColor: Palette.glassBorder,
    borderRadius: Radii.xl,
    padding: Spacing.md + 2,
    gap: Spacing.xs + 2,
  },
  glassRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  glassLabel: {
    ...Typography.titleMd,
    color: Palette.white,
  },
  glassValue: {
    ...Typography.labelLg,
    color: '#DBEAFE',
  },
  glassSub: {
    ...Typography.bodySm,
    color: 'rgba(219, 234, 254, 0.65)',
  },
  assemblyValue: {
    ...Typography.bodyLg,
    color: Palette.white,
    marginTop: 2,
  },
  editPill: {
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderRadius: Radii.full,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  editPillText: {
    ...Typography.labelSm,
    color: Palette.white,
  },
  assemblyEditWrap: {
    gap: Spacing.sm,
    marginTop: 4,
  },
  assemblyInput: {
    backgroundColor: 'rgba(6, 14, 40, 0.7)',
    borderWidth: 1,
    borderColor: 'rgba(147, 197, 253, 0.4)',
    borderRadius: Radii.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: 11,
    color: Palette.white,
    ...Typography.bodyMd,
  },
  saveAssemblyBtn: {
    alignSelf: 'flex-end',
    backgroundColor: Palette.white,
    borderRadius: Radii.full,
    paddingHorizontal: 16,
    paddingVertical: 9,
  },
  saveAssemblyText: {
    ...Typography.labelSm,
    color: Palette.navyPill,
  },
});
