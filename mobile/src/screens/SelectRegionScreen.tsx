import React, { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import * as Location from 'expo-location';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SiagaLogo } from '../components/SiagaLogo';
import { useApp } from '../context/AppContext';
import { ACEH_REGIONS } from '../data/regions';
import { lookupMyLocation } from '../services/apiClient';
import { Colors, Radii, Spacing, Typography } from '../theme/tokens';
import { RegionId } from '../types/geohazard';

interface SelectRegionScreenProps {
  onSaved: () => void;
}

/**
 * Screen 1 — Pilih Daerah (faithful to 1._pilih_daerah/code.html)
 */
export const SelectRegionScreen: React.FC<SelectRegionScreenProps> = ({ onSaved }) => {
  const insets = useSafeAreaInsets();
  const { settings, selectRegion } = useApp();
  const [selectedId, setSelectedId] = useState<RegionId>(
    settings.selectedRegionId ?? 'bener_meriah'
  );
  const [isLocating, setIsLocating] = useState(false);
  const [locationHint, setLocationHint] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const handleUseMyLocation = async () => {
    setIsLocating(true);
    setLocationHint(null);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setSelectedId('bener_meriah');
        setLocationHint(
          'Izin GPS belum diaktifkan. Default wilayah diarahkan ke Bener Meriah — Anda tetap dapat memilih manual.'
        );
        return;
      }
      const pos = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const result = await lookupMyLocation(pos.coords.latitude, pos.coords.longitude);
      setSelectedId(result.regionId);
      const areaNote = result.magmaDetectedArea
        ? ` (${result.magmaDetectedArea} — MAGMA PVMBG)`
        : '';
      const zoneNote =
        result.magmaZones.length > 0 ? ` • ${result.magmaZones.slice(0, 2).join(', ')}` : '';
      setLocationHint(`Lokasi terdeteksi: ${result.regionName}${areaNote}${zoneNote}`);
    } catch {
      const fallback = await lookupMyLocation(4.7568, 96.8712);
      setSelectedId(fallback.regionId);
      setLocationHint(
        fallback.usedLiveBackend && fallback.magmaZones.length > 0
          ? `GPS perangkat tidak aktif — simulasi Bener Meriah (MAGMA: ${fallback.magmaZones.slice(0, 2).join(', ')}).`
          : 'Lokasi GPS tidak tersedia di perangkat ini. Anda dapat memilih wilayah langsung dari daftar.'
      );
    } finally {
      setIsLocating(false);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await selectRegion(selectedId);
      onSaved();
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <View
      style={[
        styles.root,
        {
          paddingTop: Math.max(Spacing.lg, insets.top + Spacing.sm),
          paddingBottom: Math.max(Spacing.lg, insets.bottom + Spacing.md),
        },
      ]}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* App Brand Header */}
        <View style={styles.brandHeader}>
          <SiagaLogo size={36} iconSize={22} />
          <Text style={styles.brandName}>Siaga Gampong</Text>
        </View>

        {/* Title & Calm Intro */}
        <View style={styles.introSection}>
          <View style={styles.provinceChip}>
            <Text style={styles.provinceChipText}>Provinsi Aceh • Modul per daerah</Text>
          </View>
          <Text style={styles.title}>Pilih daerah</Text>
          <Text style={styles.subtitle}>
            Hanya informasi bencana geologi yang relevan untuk wilayah pilihan Anda beserta pengingat suara berbahasa lokal yang akan disampaikan.
          </Text>
        </View>

        {/* Region List (Single Active Selection) */}
        <View style={styles.regionList}>
          {ACEH_REGIONS.map((region) => {
            const isSelected = region.id === selectedId;
            return (
              <Pressable
                key={region.id}
                onPress={() => {
                  setSelectedId(region.id);
                  setLocationHint(null);
                }}
                style={({ pressed }) => [
                  styles.regionCard,
                  isSelected ? styles.regionCardSelected : styles.regionCardIdle,
                  pressed && styles.pressed,
                ]}
                accessibilityRole="radio"
                accessibilityState={{ selected: isSelected }}
              >
                <View style={styles.regionTextCol}>
                  <Text
                    style={[
                      styles.regionName,
                      isSelected ? styles.regionNameSelected : styles.regionNameIdle,
                    ]}
                  >
                    {region.name}
                  </Text>
                  <Text
                    style={[
                      styles.regionSub,
                      isSelected ? styles.regionSubSelected : styles.regionSubIdle,
                    ]}
                  >
                    {region.riskTags.join(' • ')}
                  </Text>
                </View>

                <View
                  style={[
                    styles.radioOuter,
                    isSelected ? styles.radioOuterSelected : styles.radioOuterIdle,
                  ]}
                >
                  {isSelected ? <View style={styles.radioInner} /> : null}
                </View>
              </Pressable>
            );
          })}
        </View>

        {locationHint ? (
          <View style={styles.hintBox}>
            <MaterialIcons name="info-outline" size={16} color={Colors.light.primary} />
            <Text style={styles.hintText}>{locationHint}</Text>
          </View>
        ) : null}
      </ScrollView>

      {/* Bottom Actions */}
      <View style={styles.footerActions}>
        <Pressable
          onPress={handleUseMyLocation}
          disabled={isLocating}
          style={({ pressed }) => [
            styles.secondaryButton,
            pressed && styles.pressed,
          ]}
          accessibilityRole="button"
        >
          {isLocating ? (
            <ActivityIndicator size="small" color={Colors.light.primary} />
          ) : (
            <MaterialIcons name="my-location" size={20} color={Colors.light.primary} />
          )}
          <Text style={styles.secondaryButtonText}>
            {isLocating ? 'Mencari lokasi...' : 'Gunakan lokasi saya'}
          </Text>
        </Pressable>

        <Pressable
          onPress={handleSave}
          disabled={isSaving}
          style={({ pressed }) => [
            styles.primaryButton,
            pressed && styles.pressed,
          ]}
          accessibilityRole="button"
        >
          {isSaving ? (
            <ActivityIndicator size="small" color={Colors.light.onPrimary} />
          ) : (
            <Text style={styles.primaryButtonText}>Simpan daerah</Text>
          )}
        </Pressable>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.light.surface,
    paddingHorizontal: Spacing.pageMargin,
    justifyContent: 'space-between',
    gap: Spacing.md,
  },
  scrollContent: {
    gap: Spacing.lg,
    paddingBottom: Spacing.md,
  },
  brandHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingTop: Spacing.xs,
  },
  brandName: {
    ...Typography.titleMd,
    fontFamily: Typography.headlineMd.fontFamily,
    color: Colors.light.onSurface,
  },
  introSection: {
    gap: Spacing.sm,
  },
  provinceChip: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.light.secondaryContainer,
    paddingHorizontal: Spacing.sm + 2,
    paddingVertical: Spacing.xs,
    borderRadius: Radii.full,
  },
  provinceChipText: {
    ...Typography.labelSm,
    color: Colors.light.onSecondaryContainer,
  },
  title: {
    ...Typography.displayLgMobile,
    color: Colors.light.onSurface,
  },
  subtitle: {
    ...Typography.bodyLg,
    color: Colors.light.onSurfaceVariant,
  },
  regionList: {
    gap: Spacing.sm,
  },
  regionCard: {
    width: '100%',
    borderRadius: Radii.lg,
    padding: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.md,
  },
  regionCardIdle: {
    backgroundColor: Colors.light.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: Colors.light.outlineVariant,
  },
  regionCardSelected: {
    backgroundColor: Colors.light.primaryContainer,
    borderWidth: 2,
    borderColor: Colors.light.primary,
  },
  regionTextCol: {
    flex: 1,
    gap: 2,
  },
  regionName: {
    ...Typography.titleMd,
  },
  regionNameIdle: {
    color: Colors.light.onSurface,
  },
  regionNameSelected: {
    color: Colors.light.onPrimaryContainer,
  },
  regionSub: {
    ...Typography.bodySm,
  },
  regionSubIdle: {
    color: Colors.light.onSurfaceVariant,
  },
  regionSubSelected: {
    color: Colors.light.secondary,
  },
  radioOuter: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOuterIdle: {
    borderWidth: 2,
    borderColor: Colors.light.outlineVariant,
  },
  radioOuterSelected: {
    backgroundColor: Colors.light.primary,
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.light.onPrimary,
  },
  hintBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
    backgroundColor: Colors.light.primaryContainer,
    borderRadius: Radii.md,
    padding: Spacing.sm + 4,
  },
  hintText: {
    ...Typography.bodySm,
    color: Colors.light.onPrimaryContainer,
    flex: 1,
  },
  footerActions: {
    gap: Spacing.sm,
    paddingTop: Spacing.sm,
  },
  secondaryButton: {
    width: '100%',
    minHeight: 52,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: Colors.light.outlineVariant,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.lg,
  },
  secondaryButtonText: {
    ...Typography.labelLg,
    color: Colors.light.primary,
  },
  primaryButton: {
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
  primaryButtonText: {
    ...Typography.labelLg,
    color: Colors.light.onPrimary,
  },
  pressed: {
    opacity: 0.9,
  },
});
