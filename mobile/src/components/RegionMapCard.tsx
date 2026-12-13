import React from 'react';
import { Linking, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Line, Path } from 'react-native-svg';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors, Radii, Spacing, Typography } from '../theme/tokens';

interface RegionMapCardProps {
  regionName: string;
  locationLabel: string;
  latitude: number;
  longitude: number;
  isWarning?: boolean;
  isOfflineCache?: boolean;
}

/**
 * Interactive OpenStreetMap card (ODbL open-source map data):
 * - On Web (online): embeds live interactive OpenStreetMap with marker pin.
 * - Offline / Native mobile: displays crisp offline-safe vector map with coordinate pin
 *   and one-tap button to open OpenStreetMap.
 */
export const RegionMapCard: React.FC<RegionMapCardProps> = ({
  regionName,
  locationLabel,
  latitude,
  longitude,
  isWarning = false,
  isOfflineCache = false,
}) => {
  const openOsm = () => {
    const url = `https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}#map=12/${latitude}/${longitude}`;
    Linking.openURL(url).catch(() => {});
  };

  const delta = 0.08;
  const osmEmbedUrl =
    `https://www.openstreetmap.org/export/embed.html?bbox=` +
    `${longitude - delta}%2C${latitude - delta}%2C${longitude + delta}%2C${latitude + delta}` +
    `&layer=mapnik&marker=${latitude}%2C${longitude}`;

  const showLiveWebIframe = Platform.OS === 'web' && !isOfflineCache;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Peta wilayah</Text>
        <Text style={styles.regionText}>
          {regionName} {isOfflineCache ? '(Offline)' : '• OpenStreetMap'}
        </Text>
      </View>

      {showLiveWebIframe ? (
        <View style={styles.webMapWrapper}>
          {React.createElement('iframe', {
            title: `Peta OpenStreetMap ${locationLabel}`,
            src: osmEmbedUrl,
            style: {
              width: '100%',
              height: 170,
              border: 0,
              display: 'block',
            },
            loading: 'lazy',
          })}
          <Pressable
            onPress={openOsm}
            style={({ pressed }) => [styles.osmFooterBar, pressed && styles.pressed]}
          >
            <MaterialIcons name="open-in-new" size={14} color={Colors.light.primary} />
            <Text style={styles.osmFooterText}>
              {locationLabel} ({latitude.toFixed(4)}° LU, {longitude.toFixed(4)}° BT) • Buka peta penuh
            </Text>
          </Pressable>
        </View>
      ) : (
        <Pressable
          onPress={openOsm}
          style={({ pressed }) => [styles.mapBox, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel={`Buka lokasi ${locationLabel} di OpenStreetMap`}
        >
          <Svg
            width="100%"
            height="100%"
            viewBox="0 0 320 144"
            preserveAspectRatio="none"
            style={StyleSheet.absoluteFill}
          >
            <Line x1={110} y1={0} x2={110} y2={144} stroke="#E5E7EB" strokeWidth={1} />
            <Line x1={215} y1={0} x2={215} y2={144} stroke="#E5E7EB" strokeWidth={1} />
            <Line x1={0} y1={72} x2={320} y2={72} stroke="#E5E7EB" strokeWidth={1} />
            <Path
              d="M0 95 C60 80 110 110 170 85 C230 60 270 75 320 55"
              stroke="#6B7280"
              strokeOpacity={0.45}
              strokeWidth={1.5}
              strokeDasharray="4 4"
              fill="none"
            />
            <Path
              d="M20 40 C90 55 150 30 220 48 C265 60 295 45 320 42"
              stroke="#9CA3AF"
              strokeOpacity={0.45}
              strokeWidth={1}
              fill="none"
            />
          </Svg>

          <View style={styles.pinOverlay}>
            <View
              style={[
                styles.pinCircle,
                isWarning ? styles.pinCircleWarning : styles.pinCircleCalm,
              ]}
            >
              <MaterialIcons
                name="location-on"
                size={20}
                color={
                  isWarning
                    ? Colors.light.onWarningContainer
                    : Colors.light.onPrimaryContainer
                }
              />
            </View>

            <View style={styles.pinPill}>
              <Text style={styles.pinPillText}>{locationLabel}</Text>
            </View>

            <Text style={styles.coordsText}>
              {latitude.toFixed(4)}° LU, {longitude.toFixed(4)}° BT • OpenStreetMap
            </Text>
          </View>
        </Pressable>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.light.surfaceContainerLow,
    borderWidth: 1,
    borderColor: Colors.light.outlineVariant,
    borderRadius: Radii.lg,
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    ...Typography.labelMd,
    color: Colors.light.onSurface,
  },
  regionText: {
    ...Typography.bodySm,
    color: Colors.light.onSurfaceVariant,
  },
  webMapWrapper: {
    borderRadius: Radii.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.light.outlineVariant,
    backgroundColor: Colors.light.surfaceContainerLowest,
  },
  osmFooterBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.sm + 2,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.light.surfaceContainerLowest,
    borderTopWidth: 1,
    borderTopColor: Colors.light.outlineVariant,
  },
  osmFooterText: {
    ...Typography.bodySm,
    fontSize: 12,
    color: Colors.light.primary,
    flex: 1,
  },
  mapBox: {
    width: '100%',
    height: 148,
    borderRadius: Radii.md,
    backgroundColor: Colors.light.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: Colors.light.outlineVariant,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.92,
  },
  pinOverlay: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.sm,
  },
  pinCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pinCircleWarning: {
    backgroundColor: Colors.light.warningContainer,
    borderColor: Colors.light.warning,
  },
  pinCircleCalm: {
    backgroundColor: Colors.light.primaryContainer,
    borderColor: Colors.light.primary,
  },
  pinPill: {
    backgroundColor: Colors.light.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: Colors.light.outlineVariant,
    paddingHorizontal: Spacing.sm + 2,
    paddingVertical: Spacing.xs,
    borderRadius: Radii.full,
  },
  pinPillText: {
    ...Typography.labelSm,
    color: Colors.light.onSurface,
  },
  coordsText: {
    ...Typography.monoSm,
    fontSize: 11,
    color: Colors.light.onSurfaceVariant,
  },
});
