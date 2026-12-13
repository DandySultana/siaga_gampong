import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Palette, Spacing, Typography } from '../theme/tokens';

interface AttributionFooterProps {
  updatedAtDisplay: string;
  isOfflineCache?: boolean;
  isStaleCache?: boolean;
  bottomInset?: number;
  variant?: 'light' | 'dark' | 'elderly';
  compact?: boolean;
}

/**
 * Mandatory 3-line MAGMA Indonesia, PVMBG attribution footer.
 * Enforces hackathon rules:
 * 1) Timestamp (date + WIB time, with explicit offline/stale warning when cached)
 * 2) Source: "MAGMA Indonesia, PVMBG"
 * 3) Disclaimer: "Bukan kanal peringatan resmi PVMBG"
 */
export const AttributionFooter: React.FC<AttributionFooterProps> = ({
  updatedAtDisplay,
  isOfflineCache = false,
  isStaleCache = false,
  bottomInset = 0,
  variant = 'light',
  compact = false,
}) => {
  const isStale = isOfflineCache || isStaleCache;
  const isLight = variant === 'light';
  const isElderly = variant === 'elderly';

  const timestampLine = isOfflineCache
    ? `${updatedAtDisplay} • Data tersimpan (offline)`
    : isStaleCache
      ? `${updatedAtDisplay} • Bukan data terkini`
      : updatedAtDisplay;

  if (isElderly) {
    return (
      <View
        style={[
          styles.elderlyContainer,
          { paddingBottom: Math.max(Spacing.md, bottomInset + Spacing.xs) },
        ]}
      >
        <Text style={styles.elderlyPrimary}>
          MAGMA Indonesia, PVMBG • {timestampLine}
        </Text>
        <Text style={styles.elderlyDisclaimer}>Bukan kanal peringatan resmi PVMBG</Text>
      </View>
    );
  }

  return (
    <View
      style={[
        styles.container,
        compact && styles.compactContainer,
        { paddingBottom: compact ? Spacing.sm : Math.max(Spacing.md, bottomInset + Spacing.xs) },
      ]}
    >
      <Text
        style={[
          styles.timestamp,
          isLight
            ? isStale
              ? styles.timestampAmberLight
              : styles.timestampNormalLight
            : isStale
              ? styles.timestampAmberDark
              : styles.timestampDark,
        ]}
      >
        {timestampLine}
      </Text>
      <Text style={[styles.source, isLight ? styles.sourceLight : styles.sourceDark]}>
        MAGMA Indonesia, PVMBG
      </Text>
      <Text style={[styles.disclaimer, isLight ? styles.disclaimerLight : styles.disclaimerDark]}>
        Bukan kanal peringatan resmi PVMBG
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: Spacing.pageMargin,
    paddingTop: Spacing.sm,
    alignItems: 'center',
    gap: 2,
  },
  compactContainer: {
    paddingTop: Spacing.xs,
  },
  timestamp: {
    ...Typography.labelSm,
    fontSize: 12,
    textAlign: 'center',
  },
  timestampAmberLight: {
    color: Palette.warningAmber,
  },
  timestampNormalLight: {
    color: Palette.inkSecondary,
  },
  timestampAmberDark: {
    color: Palette.warningAmberLight,
  },
  timestampDark: {
    color: 'rgba(191, 219, 254, 0.85)',
  },
  source: {
    ...Typography.bodySm,
    fontSize: 12,
    textAlign: 'center',
  },
  sourceLight: {
    color: Palette.inkSecondary,
  },
  sourceDark: {
    color: 'rgba(255, 255, 255, 0.72)',
  },
  disclaimer: {
    ...Typography.bodySm,
    fontSize: 11.5,
    textAlign: 'center',
  },
  disclaimerLight: {
    color: Palette.inkMuted,
  },
  disclaimerDark: {
    color: 'rgba(255, 255, 255, 0.5)',
  },
  elderlyContainer: {
    paddingHorizontal: Spacing.pageMargin,
    paddingTop: Spacing.md,
    alignItems: 'center',
    gap: 4,
  },
  elderlyPrimary: {
    ...Typography.bodyMd,
    fontSize: 13.5,
    color: 'rgba(255, 255, 255, 0.78)',
    textAlign: 'center',
  },
  elderlyDisclaimer: {
    ...Typography.bodySm,
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.58)',
    textAlign: 'center',
  },
});
