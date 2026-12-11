import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Colors, Spacing, Typography } from '../theme/tokens';

interface AttributionFooterProps {
  updatedAtDisplay: string;
  isOfflineCache?: boolean;
  isStaleCache?: boolean;
  bottomInset?: number;
}

/**
 * Mandatory 3-line attribution footer per MAGMA API Hackathon 2026 rules
 * (Lampiran Bagian 8 angka 1 & 4):
 * 1. Sumber: MAGMA Indonesia, PVMBG
 * 2. Waktu diperbarui (+ explicit offline/stale cache warning when cached)
 * 3. Disclaimer: Aplikasi ini bukan kanal peringatan resmi PVMBG.
 */
export const AttributionFooter: React.FC<AttributionFooterProps> = ({
  updatedAtDisplay,
  isOfflineCache = false,
  isStaleCache = false,
  bottomInset = 0,
}) => {
  const showNonCurrentBadge = isOfflineCache || isStaleCache;
  return (
    <View
      style={[
        styles.footer,
        { paddingBottom: Math.max(Spacing.md, bottomInset + Spacing.sm) },
      ]}
    >
      <View style={styles.topLine}>
        <Text style={styles.sourceText}>Sumber: MAGMA Indonesia, PVMBG</Text>
        {showNonCurrentBadge && (
          <View style={styles.offlineBadge}>
            <Text style={styles.offlineBadgeText}>
              {isOfflineCache ? 'Data offline' : 'Bukan data terkini'}
            </Text>
          </View>
        )}
      </View>
      <Text style={styles.metaText}>
        {showNonCurrentBadge
          ? `Terakhir diperbarui (bukan data terkini): ${updatedAtDisplay}`
          : `Diperbarui: ${updatedAtDisplay}`}
      </Text>
      <Text style={styles.metaText}>
        Aplikasi ini bukan kanal peringatan resmi PVMBG.
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  footer: {
    backgroundColor: Colors.light.surfaceContainerLowest,
    borderTopWidth: 1,
    borderTopColor: Colors.light.outlineVariant,
    paddingHorizontal: Spacing.pageMargin,
    paddingTop: Spacing.md,
    gap: Spacing.xs,
  },
  topLine: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  sourceText: {
    ...Typography.bodySm,
    color: Colors.light.onSurface,
    fontWeight: '700',
  },
  metaText: {
    ...Typography.bodySm,
    color: Colors.light.onSurfaceVariant,
  },
  offlineBadge: {
    backgroundColor: Colors.light.warningContainer,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: 999,
  },
  offlineBadgeText: {
    ...Typography.labelSm,
    fontSize: 11,
    color: Colors.light.onWarningContainer,
  },
});
