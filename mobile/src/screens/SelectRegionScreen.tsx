import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GradientSurface } from '../components/GradientSurface';
import { MorphPressable, triggerLayoutMorph } from '../components/MorphPrimitives';
import { useApp } from '../context/AppContext';
import {
  findNearestRegion,
  getRegionById,
  searchRegions,
} from '../data/regions';
import { lookupMyLocation } from '../services/apiClient';
import { Palette, Radii, Shadows, Spacing, Typography } from '../theme/tokens';
import { RegionId } from '../types/geohazard';

interface SelectRegionScreenProps {
  onNext: () => void;
  onBack?: () => void;
  submitLabel?: string;
}

/**
 * Page 3 — Anda di daerah mana? (REDESIGN_APLIKASI.pdf)
 * Searchable kabupaten/kota field + live filtered dropdown + GPS ("Gunakan lokasi saya") + "Lanjut".
 */
export const SelectRegionScreen: React.FC<SelectRegionScreenProps> = ({
  onNext,
  onBack,
  submitLabel = 'Lanjut',
}) => {
  const insets = useSafeAreaInsets();
  const { settings, selectRegion } = useApp();
  const initialRegion = getRegionById(settings.selectedRegionId);

  const [selectedId, setSelectedId] = useState<RegionId>(initialRegion.id);
  const [query, setQuery] = useState<string>(
    settings.hasCompletedOnboarding ? initialRegion.shortName : ''
  );
  const [isFocused, setIsFocused] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [locationHint, setLocationHint] = useState<string | null>(null);

  const filteredRegions = useMemo(() => searchRegions(query), [query]);

  const handleChoose = (regionId: RegionId, label: string) => {
    triggerLayoutMorph();
    setSelectedId(regionId);
    setQuery(label);
    setIsFocused(false);
    setLocationHint(null);
  };

  const handleUseLocation = async () => {
    setIsLocating(true);
    setLocationHint(null);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setLocationHint('Izin lokasi belum aktif. Pilih kabupaten/kota secara manual di atas.');
        return;
      }
      const pos = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const nearest = findNearestRegion(pos.coords.latitude, pos.coords.longitude);
      triggerLayoutMorph();
      setSelectedId(nearest.id);
      setQuery(nearest.shortName);
      setIsFocused(false);

      const pvmbg = await lookupMyLocation(
        pos.coords.latitude,
        pos.coords.longitude
      );
      if (pvmbg.magmaZones.length > 0) {
        setLocationHint(
          `Terdeteksi: ${pvmbg.magmaDetectedArea ?? nearest.shortName} • ${pvmbg.magmaZones[0]}`
        );
      } else {
        setLocationHint(`Lokasi terdekat terdeteksi: ${nearest.name}`);
      }
    } catch {
      setLocationHint('GPS tidak terjangkau. Pilih kabupaten/kota dari daftar Aceh.');
    } finally {
      setIsLocating(false);
    }
  };

  const handleContinue = async () => {
    setIsSaving(true);
    try {
      await selectRegion(selectedId, settings.hasCompletedOnboarding);
      onNext();
    } finally {
      setIsSaving(false);
    }
  };

  const activeRegion = getRegionById(selectedId);

  return (
    <GradientSurface preset="light_ice_glow" style={styles.root}>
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
          {onBack ? (
            <MorphPressable
              onPress={onBack}
              style={styles.backBtn}
              accessibilityRole="button"
              accessibilityLabel="Kembali"
            >
              <MaterialIcons name="arrow-back" size={20} color={Palette.inkPrimary} />
            </MorphPressable>
          ) : (
            <View style={styles.backPlaceholder} />
          )}
        </View>

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.heading}>Anda di daerah mana?</Text>

          {/* Search Pill Input */}
          <View style={[styles.searchBox, isFocused && styles.searchBoxFocused]}>
            <MaterialIcons
              name="search"
              size={20}
              color={isFocused ? Palette.cobaltPrimary : Palette.inkMuted}
            />
            <TextInput
              value={query}
              onChangeText={(text) => {
                setQuery(text);
                setIsFocused(true);
              }}
              onFocus={() => setIsFocused(true)}
              placeholder="Ketik kabupaten/kota"
              placeholderTextColor={Palette.inkMuted}
              style={styles.searchInput}
              returnKeyType="done"
            />
            {query.length > 0 && (
              <MorphPressable
                onPress={() => {
                  triggerLayoutMorph();
                  setQuery('');
                  setIsFocused(true);
                }}
                style={styles.clearBtn}
              >
                <MaterialIcons name="close" size={16} color={Palette.inkSecondary} />
              </MorphPressable>
            )}
          </View>

          {/* Use My Location Pill */}
          <MorphPressable
            onPress={handleUseLocation}
            disabled={isLocating}
            style={styles.gpsPill}
            accessibilityRole="button"
          >
            {isLocating ? (
              <ActivityIndicator size="small" color={Palette.cobaltPrimary} />
            ) : (
              <MaterialIcons name="my-location" size={18} color={Palette.cobaltPrimary} />
            )}
            <Text style={styles.gpsPillText}>
              {isLocating ? 'Mencari lokasi...' : 'Gunakan lokasi saya'}
            </Text>
          </MorphPressable>

          {locationHint ? (
            <View style={styles.hintCard}>
              <MaterialIcons name="check-circle" size={16} color={Palette.cobaltPrimary} />
              <Text style={styles.hintText}>{locationHint}</Text>
            </View>
          ) : null}

          {/* Filtered Aceh Kabupaten/Kota Suggestions */}
          <View style={styles.listSection}>
            <Text style={styles.listCaption}>
              Provinsi Aceh • Terpilih: {activeRegion.shortName}
            </Text>
            <View style={styles.regionList}>
              {filteredRegions.map((region) => {
                const isSelected = region.id === selectedId;
                return (
                  <MorphPressable
                    key={region.id}
                    onPress={() => handleChoose(region.id, region.shortName)}
                    style={[
                      styles.regionItem,
                      isSelected && styles.regionItemSelected,
                    ]}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: isSelected }}
                  >
                    <View style={styles.regionTextCol}>
                      <Text
                        style={[
                          styles.regionName,
                          isSelected && styles.regionNameSelected,
                        ]}
                      >
                        {region.name}
                      </Text>
                      <Text style={styles.regionSub}>
                        {region.riskTags.join(' • ')}
                      </Text>
                    </View>
                    <View
                      style={[
                        styles.radioDot,
                        isSelected && styles.radioDotSelected,
                      ]}
                    >
                      {isSelected && (
                        <MaterialIcons name="check" size={14} color={Palette.white} />
                      )}
                    </View>
                  </MorphPressable>
                );
              })}

              {filteredRegions.length === 0 && (
                <Text style={styles.emptySearch}>
                  Daerah belum ditemukan. Coba ketik Banda Aceh, Aceh Besar, Aceh Tengah, atau Bener Meriah.
                </Text>
              )}
            </View>
          </View>
        </ScrollView>

        <MorphPressable
          onPress={handleContinue}
          disabled={isSaving}
          style={styles.continuePill}
          accessibilityRole="button"
        >
          {isSaving ? (
            <ActivityIndicator size="small" color={Palette.white} />
          ) : (
            <Text style={styles.continuePillText}>{submitLabel}</Text>
          )}
        </MorphPressable>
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
    minHeight: 40,
    justifyContent: 'center',
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Palette.white,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.softCard,
  },
  backPlaceholder: {
    height: 16,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.lg,
    gap: Spacing.md,
  },
  heading: {
    ...Typography.displayMd,
    fontSize: 28,
    color: Palette.inkPrimary,
    marginBottom: Spacing.xs,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.white,
    borderRadius: Radii.full,
    borderWidth: 1.5,
    borderColor: Palette.hairlineLight,
    paddingHorizontal: Spacing.md,
    minHeight: 54,
    gap: Spacing.sm,
    ...Shadows.softCard,
  },
  searchBoxFocused: {
    borderColor: Palette.cobaltPrimary,
  },
  searchInput: {
    flex: 1,
    ...Typography.bodyLg,
    color: Palette.inkPrimary,
    paddingVertical: 10,
  },
  clearBtn: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#EEF2FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  gpsPill: {
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    backgroundColor: Palette.cobaltSoft,
    borderRadius: Radii.full,
    paddingHorizontal: Spacing.lg,
    minHeight: 46,
  },
  gpsPillText: {
    ...Typography.labelMd,
    color: Palette.cobaltPrimary,
  },
  hintCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: '#EDF3FF',
    borderRadius: Radii.md,
    padding: Spacing.sm + 4,
  },
  hintText: {
    ...Typography.bodySm,
    color: Palette.cobaltDeep,
    flex: 1,
  },
  listSection: {
    gap: Spacing.sm,
    marginTop: Spacing.xs,
  },
  listCaption: {
    ...Typography.labelSm,
    color: Palette.inkSecondary,
    paddingHorizontal: 4,
  },
  regionList: {
    gap: Spacing.sm,
  },
  regionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Palette.white,
    borderRadius: Radii.lg,
    borderWidth: 1.5,
    borderColor: Palette.hairlineLight,
    paddingHorizontal: Spacing.md,
    paddingVertical: 14,
    gap: Spacing.sm,
  },
  regionItemSelected: {
    borderColor: Palette.cobaltPrimary,
    backgroundColor: '#F0F5FF',
  },
  regionTextCol: {
    flex: 1,
    gap: 2,
  },
  regionName: {
    ...Typography.titleMd,
    color: Palette.inkPrimary,
  },
  regionNameSelected: {
    color: Palette.cobaltDeep,
  },
  regionSub: {
    ...Typography.bodySm,
    color: Palette.inkSecondary,
  },
  radioDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#C5D1EA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioDotSelected: {
    backgroundColor: Palette.cobaltPrimary,
    borderColor: Palette.cobaltPrimary,
  },
  emptySearch: {
    ...Typography.bodySm,
    color: Palette.inkSecondary,
    textAlign: 'center',
    paddingVertical: Spacing.md,
  },
  continuePill: {
    width: '100%',
    minHeight: 56,
    borderRadius: Radii.full,
    backgroundColor: Palette.navyPill,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Spacing.sm,
  },
  continuePillText: {
    ...Typography.labelLg,
    color: Palette.white,
  },
});
