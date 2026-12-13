import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { MaterialCommunityIcons, MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GradientSurface } from '../components/GradientSurface';
import { MorphPressable, triggerLayoutMorph } from '../components/MorphPrimitives';
import { useApp } from '../context/AppContext';
import {
  normalizePhoneForWhatsApp,
  sendFamilyWhatsApp,
} from '../services/communicationService';
import { Palette, Radii, Shadows, Spacing, Typography } from '../theme/tokens';

interface FamilyContactsScreenProps {
  onBack: () => void;
}

/**
 * Page 16 — Keluarga (REDESIGN_APLIKASI.pdf)
 * Light ice-blue screen with saved family contacts, morphing "+ Tambah kontak" form,
 * and dark cobalt editable "ISI PESAN" SMS template card.
 */
export const FamilyContactsScreen: React.FC<FamilyContactsScreenProps> = ({
  onBack,
}) => {
  const insets = useSafeAreaInsets();
  const { settings, addFamilyContact, removeFamilyContact, setSafeMessage } = useApp();

  const [showAddForm, setShowAddForm] = useState(settings.familyContacts.length === 0);
  const [nameDraft, setNameDraft] = useState('');
  const [phoneDraft, setPhoneDraft] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const handleAdd = async () => {
    if (!nameDraft.trim()) {
      setFormError('Isi nama anggota keluarga terlebih dahulu.');
      return;
    }
    if (!normalizePhoneForWhatsApp(phoneDraft)) {
      setFormError('Masukkan nomor HP asli yang valid (minimal 9 digit, mis. 0812xxxxxxxx).');
      return;
    }
    setFormError(null);
    triggerLayoutMorph();
    await addFamilyContact(nameDraft, phoneDraft);
    setNameDraft('');
    setPhoneDraft('');
    setShowAddForm(false);
  };

  const handleRemove = async (id: string) => {
    triggerLayoutMorph();
    await removeFamilyContact(id);
  };

  return (
    <GradientSurface preset="light_ice_glow" style={styles.root}>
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
          <MaterialIcons name="arrow-back" size={20} color={Palette.inkPrimary} />
        </MorphPressable>
        <Text style={styles.headerTitle}>Keluarga</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(Spacing.xl, insets.bottom + Spacing.lg) },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Contacts List */}
        <View style={styles.contactsStack}>
          {settings.familyContacts.map((contact) => (
            <View key={contact.id} style={styles.contactCard}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>
                  {contact.name.slice(0, 1).toUpperCase()}
                </Text>
              </View>
              <View style={styles.contactInfo}>
                <Text style={styles.contactName}>{contact.name}</Text>
                <Text style={styles.contactPhone}>{contact.phone}</Text>
              </View>
              <MorphPressable
                onPress={() =>
                  sendFamilyWhatsApp(
                    [contact],
                    settings.safeMessage || 'Saya aman. Jangan khawatir.'
                  )
                }
                style={styles.waQuickBtn}
                accessibilityRole="button"
                accessibilityLabel={`Kirim WhatsApp ke ${contact.name}`}
              >
                <MaterialCommunityIcons name="whatsapp" size={20} color="#15803D" />
              </MorphPressable>
              <MorphPressable
                onPress={() => handleRemove(contact.id)}
                style={styles.deleteBtn}
                accessibilityRole="button"
                accessibilityLabel={`Hapus ${contact.name}`}
              >
                <MaterialIcons name="delete-outline" size={20} color={Palette.inkMuted} />
              </MorphPressable>
            </View>
          ))}

          {settings.familyContacts.length === 0 && (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyText}>
                Belum ada kontak keluarga. Tambahkan nomor keluarga untuk kirim SMS darurat cepat.
              </Text>
            </View>
          )}
        </View>

        {/* Dashed "+ Tambah kontak" pill + Morphing Add Form */}
        {!showAddForm ? (
          <MorphPressable
            onPress={() => {
              triggerLayoutMorph();
              setShowAddForm(true);
            }}
            style={styles.dashedAddBtn}
            accessibilityRole="button"
          >
            <MaterialIcons name="add" size={20} color={Palette.cobaltPrimary} />
            <Text style={styles.dashedAddText}>Tambah kontak</Text>
          </MorphPressable>
        ) : (
          <View style={styles.addFormCard}>
            <Text style={styles.addFormTitle}>Tambah kontak keluarga</Text>
            <TextInput
              value={nameDraft}
              onChangeText={setNameDraft}
              placeholder="Nama (mis. Ibu / Ayah / Kakak)"
              placeholderTextColor={Palette.inkMuted}
              style={styles.formInput}
            />
            <TextInput
              value={phoneDraft}
              onChangeText={(t) => {
                setPhoneDraft(t);
                if (formError) setFormError(null);
              }}
              placeholder="Nomor HP asli (mis. 0812xxxxxxxx)"
              placeholderTextColor={Palette.inkMuted}
              keyboardType="phone-pad"
              style={styles.formInput}
            />
            {formError ? <Text style={styles.formErrorText}>{formError}</Text> : null}
            <Text style={styles.privacyHint}>
              Nomor hanya tersimpan di HP ini untuk kirim SMS & WhatsApp cepat.
            </Text>
            <View style={styles.formActions}>
              <MorphPressable
                onPress={() => {
                  triggerLayoutMorph();
                  setShowAddForm(false);
                }}
                style={styles.cancelFormBtn}
              >
                <Text style={styles.cancelFormText}>Batal</Text>
              </MorphPressable>
              <MorphPressable onPress={handleAdd} style={styles.saveFormBtn}>
                <Text style={styles.saveFormText}>Simpan</Text>
              </MorphPressable>
            </View>
          </View>
        )}

        {/* Dark Cobalt "ISI PESAN" Card */}
        <GradientSurface preset="cobalt_card" borderRadius={28} style={styles.msgCard}>
          <Text style={styles.msgLabel}>ISI PESAN</Text>
          <TextInput
            value={settings.safeMessage}
            onChangeText={(text) => setSafeMessage(text)}
            multiline
            placeholder="Saya aman. Jangan khawatir."
            placeholderTextColor="rgba(219, 234, 254, 0.55)"
            style={styles.msgInput}
          />
          <Text style={styles.msgHint}>
            Otomatis tersimpan di perangkat untuk dikirim lewat SMS (tanpa internet) atau WhatsApp.
          </Text>
        </GradientSurface>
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
    backgroundColor: Palette.white,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.softCard,
  },
  headerTitle: {
    ...Typography.titleLg,
    fontSize: 20,
    color: Palette.inkPrimary,
  },
  headerSpacer: {
    width: 42,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.pageMargin,
    paddingTop: Spacing.md,
    gap: Spacing.md + 2,
  },
  contactsStack: {
    gap: Spacing.sm + 2,
  },
  contactCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.white,
    borderRadius: Radii.xl,
    borderWidth: 1,
    borderColor: Palette.hairlineLight,
    paddingHorizontal: Spacing.md,
    paddingVertical: 14,
    gap: Spacing.sm + 4,
    ...Shadows.softCard,
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: Palette.cobaltSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    ...Typography.titleMd,
    color: Palette.cobaltPrimary,
  },
  contactInfo: {
    flex: 1,
    gap: 2,
  },
  contactName: {
    ...Typography.titleMd,
    color: Palette.inkPrimary,
  },
  contactPhone: {
    ...Typography.bodySm,
    color: Palette.inkSecondary,
  },
  deleteBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  waQuickBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#DCFCE7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  formErrorText: {
    ...Typography.bodySm,
    color: '#B91C1C',
  },
  privacyHint: {
    ...Typography.bodySm,
    fontSize: 12,
    color: Palette.inkSecondary,
  },
  emptyCard: {
    backgroundColor: Palette.white,
    borderRadius: Radii.lg,
    padding: Spacing.lg,
    alignItems: 'center',
  },
  emptyText: {
    ...Typography.bodyMd,
    color: Palette.inkSecondary,
    textAlign: 'center',
  },
  dashedAddBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs + 2,
    minHeight: 52,
    borderRadius: Radii.full,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: Palette.cobaltPrimary,
    backgroundColor: 'rgba(22, 70, 200, 0.05)',
  },
  dashedAddText: {
    ...Typography.labelLg,
    color: Palette.cobaltPrimary,
  },
  addFormCard: {
    backgroundColor: Palette.white,
    borderRadius: Radii.xl,
    borderWidth: 1,
    borderColor: Palette.cobaltSoftBorder,
    padding: Spacing.md,
    gap: Spacing.sm + 2,
    ...Shadows.softCard,
  },
  addFormTitle: {
    ...Typography.titleMd,
    color: Palette.inkPrimary,
  },
  formInput: {
    backgroundColor: Palette.iceBg,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Palette.hairlineLight,
    paddingHorizontal: Spacing.md,
    paddingVertical: 12,
    ...Typography.bodyMd,
    color: Palette.inkPrimary,
  },
  formActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: Spacing.sm,
    marginTop: 4,
  },
  cancelFormBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: Radii.full,
    backgroundColor: Palette.iceBg,
  },
  cancelFormText: {
    ...Typography.labelMd,
    color: Palette.inkSecondary,
  },
  saveFormBtn: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: Radii.full,
    backgroundColor: Palette.cobaltPrimary,
  },
  saveFormText: {
    ...Typography.labelMd,
    color: Palette.white,
  },
  msgCard: {
    padding: Spacing.lg,
    gap: Spacing.sm,
    marginTop: Spacing.xs,
    ...Shadows.blueGlow,
  },
  msgLabel: {
    ...Typography.labelSm,
    letterSpacing: 1.2,
    color: '#93C5FD',
  },
  msgInput: {
    ...Typography.titleLg,
    fontSize: 19,
    color: Palette.white,
    minHeight: 54,
    paddingVertical: 4,
  },
  msgHint: {
    ...Typography.bodySm,
    color: 'rgba(219, 234, 254, 0.72)',
  },
});
