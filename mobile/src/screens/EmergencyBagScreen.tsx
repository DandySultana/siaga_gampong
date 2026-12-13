import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AttributionFooter } from '../components/AttributionFooter';
import { GradientSurface } from '../components/GradientSurface';
import {
  MorphPressable,
  MorphProgressBar,
  triggerLayoutMorph,
} from '../components/MorphPrimitives';
import { useApp } from '../context/AppContext';
import { EMERGENCY_BAG_ITEMS } from '../data/guides';
import { getRegionById } from '../data/regions';
import { Palette, Radii, Shadows, Spacing, Typography } from '../theme/tokens';
import { EmergencyBagKey, HazardCardData } from '../types/geohazard';

interface EmergencyBagScreenProps {
  onBack: () => void;
  onOpenDetail: (hazard: HazardCardData) => void;
}

/**
 * Page 17 — Tas siaga & Riwayat info (REDESIGN_APLIKASI.pdf)
 * Cobalt progress card ("X dari 5 siap") with smooth MORPH progress bar,
 * 5 persisted checklist items, live MAGMA regional Riwayat info, and attribution footer.
 */
export const EmergencyBagScreen: React.FC<EmergencyBagScreenProps> = ({
  onBack,
  onOpenDetail,
}) => {
  const insets = useSafeAreaInsets();
  const { settings, summary, toggleBagItem } = useApp();
  const region = getRegionById(settings.selectedRegionId);

  const completedCount = EMERGENCY_BAG_ITEMS.filter(
    (item) => settings.bagChecklist[item.key]
  ).length;
  const totalCount = EMERGENCY_BAG_ITEMS.length;
  const progress = completedCount / totalCount;

  const handleToggle = async (key: EmergencyBagKey) => {
    triggerLayoutMorph();
    await toggleBagItem(key);
  };

  // Build dynamic Riwayat info from live regional MAGMA summary (respecting alertFilterMode)
  const allHistoryRows: { hazard: HazardCardData; label: string; dateShort: string; important: boolean }[] = summary
    ? region.relevantHazards.map((cat) => {
        const h = summary.hazards[cat];
        const shortDate = (h.publishedAtDisplay || summary.updatedAtDisplay).split(',')[0];
        const important =
          cat === 'volcano'
            ? (h.officialLevel ?? 1) >= 2 || h.hasNewInfo
            : h.hasNewInfo;
        let label = `${h.categoryLabel}: ${h.title}`;
        if (cat === 'volcano') {
          const vName = region.nearestVolcanoCodes.includes('TEL')
            ? 'Bur Ni Telong'
            : 'Seulawah Agam';
          label = `${vName}: ${h.officialLevelLabel ?? 'Memuat status...'}`;
        } else if (cat === 'earthquake' && !h.hasNewInfo) {
          label = 'Gempa: belum ada kajian terbaru';
        }
        return { hazard: h, label, dateShort: shortDate, important };
      })
    : [];

  const historyRows =
    settings.alertFilterMode === 'important'
      ? allHistoryRows.filter((row) => row.important)
      : allHistoryRows;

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
        <Text style={styles.headerTitle}>Tas siaga</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Dark Cobalt Progress Card */}
        <GradientSurface
          preset="cobalt_card"
          borderRadius={28}
          style={styles.progressCard}
        >
          <View style={styles.progressTopRow}>
            <Text style={styles.progressCount}>
              {completedCount} dari {totalCount} siap
            </Text>
            <Text style={styles.progressPct}>
              {Math.round(progress * 100)}%
            </Text>
          </View>
          <MorphProgressBar progress={progress} height={9} />
          <Text style={styles.progressSub}>
            {completedCount === totalCount
              ? 'Tas siaga keluarga Anda sudah lengkap!'
              : 'Centang perlengkapan yang sudah disiapkan di rumah.'}
          </Text>
        </GradientSurface>

        {/* 5-Item Checklist Card */}
        <View style={styles.checklistCard}>
          {EMERGENCY_BAG_ITEMS.map((item, idx) => {
            const checked = Boolean(settings.bagChecklist[item.key]);
            return (
              <MorphPressable
                key={item.key}
                onPress={() => handleToggle(item.key)}
                scaleTo={0.985}
                style={[
                  styles.checkRow,
                  idx < EMERGENCY_BAG_ITEMS.length - 1 && styles.checkRowDivider,
                ]}
                accessibilityRole="checkbox"
                accessibilityState={{ checked }}
              >
                <View style={[styles.checkBox, checked && styles.checkBoxChecked]}>
                  {checked && (
                    <MaterialIcons name="check" size={16} color={Palette.white} />
                  )}
                </View>
                <View style={styles.checkTextCol}>
                  <Text
                    style={[
                      styles.checkLabel,
                      checked && styles.checkLabelChecked,
                    ]}
                  >
                    {item.label}
                  </Text>
                  <Text style={styles.checkSub}>{item.subtitle}</Text>
                </View>
              </MorphPressable>
            );
          })}
        </View>

        {/* Riwayat info (from live MAGMA data) */}
        <View style={styles.historySection}>
          <Text style={styles.historyHeading}>
            Riwayat info ({settings.alertFilterMode === 'important' ? 'Yang penting' : 'Semua info'})
          </Text>
          <View style={styles.historyCard}>
            {historyRows.length === 0 ? (
              <View style={styles.historyRow}>
                <Text style={styles.historyLabel}>
                  Belum ada informasi penting (Waspada ke atas / laporan gempa & longsor baru). Ubah filter ke "Semua info" di Pengaturan untuk melihat pantauan rutin.
                </Text>
              </View>
            ) : (
              historyRows.map((row, idx) => (
                <MorphPressable
                  key={row.hazard.id}
                  onPress={() => onOpenDetail(row.hazard)}
                  style={[
                    styles.historyRow,
                    idx < historyRows.length - 1 && styles.checkRowDivider,
                  ]}
                >
                  <Text style={styles.historyLabel} numberOfLines={2}>
                    {row.label}
                  </Text>
                  <Text style={styles.historyDate}>{row.dateShort}</Text>
                </MorphPressable>
              ))
            )}
          </View>
        </View>

        <AttributionFooter
          updatedAtDisplay={summary?.updatedAtDisplay ?? 'Memuat waktu...'}
          isOfflineCache={summary?.isOfflineCache ?? false}
          isStaleCache={summary?.isStaleCache ?? false}
          bottomInset={insets.bottom}
          variant="light"
        />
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
    paddingTop: Spacing.sm,
    gap: Spacing.md + 2,
  },
  progressCard: {
    padding: Spacing.lg,
    gap: Spacing.sm + 4,
    ...Shadows.blueGlow,
  },
  progressTopRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  progressCount: {
    ...Typography.headlineLg,
    fontSize: 22,
    color: Palette.white,
  },
  progressPct: {
    ...Typography.labelLg,
    color: '#93C5FD',
  },
  progressSub: {
    ...Typography.bodySm,
    color: 'rgba(219, 234, 254, 0.8)',
  },
  checklistCard: {
    backgroundColor: Palette.white,
    borderRadius: Radii.xl,
    borderWidth: 1,
    borderColor: Palette.hairlineLight,
    overflow: 'hidden',
    ...Shadows.softCard,
  },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: 15,
    gap: Spacing.sm + 4,
  },
  checkRowDivider: {
    borderBottomWidth: 1,
    borderBottomColor: Palette.hairlineLight,
  },
  checkBox: {
    width: 26,
    height: 26,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#C5D1EA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkBoxChecked: {
    backgroundColor: Palette.cobaltPrimary,
    borderColor: Palette.cobaltPrimary,
  },
  checkTextCol: {
    flex: 1,
    gap: 2,
  },
  checkLabel: {
    ...Typography.titleMd,
    color: Palette.inkPrimary,
  },
  checkLabelChecked: {
    color: Palette.cobaltDeep,
  },
  checkSub: {
    ...Typography.bodySm,
    color: Palette.inkSecondary,
  },
  historySection: {
    gap: Spacing.sm,
  },
  historyHeading: {
    ...Typography.titleMd,
    color: Palette.inkPrimary,
    paddingHorizontal: 4,
  },
  historyCard: {
    backgroundColor: Palette.white,
    borderRadius: Radii.xl,
    borderWidth: 1,
    borderColor: Palette.hairlineLight,
    overflow: 'hidden',
    ...Shadows.softCard,
  },
  historyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    paddingVertical: 14,
    gap: Spacing.sm,
  },
  historyLabel: {
    ...Typography.bodyMd,
    color: Palette.inkPrimary,
    flex: 1,
  },
  historyDate: {
    ...Typography.labelSm,
    color: Palette.inkSecondary,
  },
});
