import React, { useId, useState } from 'react';
import {
  LayoutChangeEvent,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import Svg, {
  Defs,
  LinearGradient,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg';

export type GradientPreset =
  | 'dark_navy_glow'
  | 'light_ice_glow'
  | 'elderly_navy'
  | 'cobalt_card'
  | 'orange_card'
  | 'widget_blue'
  | 'red_emergency';

const FALLBACK_BG: Record<GradientPreset, string> = {
  dark_navy_glow: '#060F2E',
  light_ice_glow: '#F4F7FF',
  elderly_navy: '#060F2D',
  cobalt_card: '#0F2E8A',
  orange_card: '#8F3B06',
  widget_blue: '#113399',
  red_emergency: '#B91C1C',
};

interface GradientSurfaceProps {
  preset: GradientPreset;
  style?: StyleProp<ViewStyle>;
  borderRadius?: number;
  children?: React.ReactNode;
}

/**
 * Bulletproof full-bleed SVG gradient surface for Android, iOS, and Web.
 * - Uses an opaque fallback backgroundColor so Android `elevation` NEVER draws grey boxes.
 * - Measures exact pixel { width, height } via `onLayout` so `<Svg>` renders 100% edge-to-edge
 *   on Android without react-native-svg percentage viewBox clipping.
 */
export const GradientSurface: React.FC<GradientSurfaceProps> = ({
  preset,
  style,
  borderRadius = 0,
  children,
}) => {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const linId = `lin_${uid}`;
  const radId = `rad_${uid}`;
  const [box, setBox] = useState<{ width: number; height: number }>({
    width: 0,
    height: 0,
  });

  const handleLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    const w = Math.ceil(width);
    const h = Math.ceil(height);
    if (w !== box.width || h !== box.height) {
      setBox({ width: w, height: h });
    }
  };

  return (
    <View
      onLayout={handleLayout}
      style={[
        styles.container,
        { backgroundColor: FALLBACK_BG[preset] },
        borderRadius > 0 && { borderRadius, overflow: 'hidden' },
        style,
      ]}
    >
      {box.width > 0 && box.height > 0 && (
        <View pointerEvents="none" style={StyleSheet.absoluteFill}>
          <Svg
            width={box.width}
            height={box.height}
            viewBox={`0 0 ${box.width} ${box.height}`}
          >
            <Defs>
              {preset === 'dark_navy_glow' && (
                <>
                  <LinearGradient id={linId} x1="0%" y1="0%" x2="0%" y2="100%">
                    <Stop offset="0%" stopColor="#081744" />
                    <Stop offset="50%" stopColor="#071130" />
                    <Stop offset="100%" stopColor="#040A1E" />
                  </LinearGradient>
                  <RadialGradient id={radId} cx="52%" cy="14%" rx="68%" ry="46%">
                    <Stop offset="0%" stopColor="#2563EB" stopOpacity="0.54" />
                    <Stop offset="45%" stopColor="#123499" stopOpacity="0.22" />
                    <Stop offset="100%" stopColor="#060E28" stopOpacity="0" />
                  </RadialGradient>
                </>
              )}

              {preset === 'elderly_navy' && (
                <>
                  <LinearGradient id={linId} x1="0%" y1="0%" x2="0%" y2="100%">
                    <Stop offset="0%" stopColor="#071133" />
                    <Stop offset="100%" stopColor="#050B21" />
                  </LinearGradient>
                  <RadialGradient id={radId} cx="50%" cy="6%" rx="60%" ry="30%">
                    <Stop offset="0%" stopColor="#1D4ED8" stopOpacity="0.28" />
                    <Stop offset="100%" stopColor="#050B21" stopOpacity="0" />
                  </RadialGradient>
                </>
              )}

              {preset === 'light_ice_glow' && (
                <>
                  <LinearGradient id={linId} x1="0%" y1="0%" x2="0%" y2="100%">
                    <Stop offset="0%" stopColor="#F4F7FF" />
                    <Stop offset="55%" stopColor="#F7F9FF" />
                    <Stop offset="100%" stopColor="#EEF3FF" />
                  </LinearGradient>
                  <RadialGradient id={radId} cx="90%" cy="6%" rx="65%" ry="38%">
                    <Stop offset="0%" stopColor="#B8D0FF" stopOpacity="0.65" />
                    <Stop offset="55%" stopColor="#DCE7FF" stopOpacity="0.25" />
                    <Stop offset="100%" stopColor="#F4F7FF" stopOpacity="0" />
                  </RadialGradient>
                </>
              )}

              {preset === 'cobalt_card' && (
                <>
                  <LinearGradient id={linId} x1="0%" y1="0%" x2="100%" y2="100%">
                    <Stop offset="0%" stopColor="#071645" />
                    <Stop offset="50%" stopColor="#103299" />
                    <Stop offset="100%" stopColor="#1E52E0" />
                  </LinearGradient>
                  <RadialGradient id={radId} cx="88%" cy="88%" rx="72%" ry="72%">
                    <Stop offset="0%" stopColor="#3B82F6" stopOpacity="0.34" />
                    <Stop offset="100%" stopColor="#071645" stopOpacity="0" />
                  </RadialGradient>
                </>
              )}

              {preset === 'orange_card' && (
                <>
                  <LinearGradient id={linId} x1="0%" y1="0%" x2="100%" y2="100%">
                    <Stop offset="0%" stopColor="#A6480B" />
                    <Stop offset="58%" stopColor="#8E3B06" />
                    <Stop offset="100%" stopColor="#722D03" />
                  </LinearGradient>
                  <RadialGradient id={radId} cx="75%" cy="18%" rx="65%" ry="65%">
                    <Stop offset="0%" stopColor="#D97706" stopOpacity="0.22" />
                    <Stop offset="100%" stopColor="#722D03" stopOpacity="0" />
                  </RadialGradient>
                </>
              )}

              {preset === 'widget_blue' && (
                <>
                  <LinearGradient id={linId} x1="0%" y1="0%" x2="100%" y2="0%">
                    <Stop offset="0%" stopColor="#091A4F" />
                    <Stop offset="55%" stopColor="#1338A8" />
                    <Stop offset="100%" stopColor="#1F54E3" />
                  </LinearGradient>
                  <RadialGradient id={radId} cx="90%" cy="50%" rx="55%" ry="85%">
                    <Stop offset="0%" stopColor="#60A5FA" stopOpacity="0.25" />
                    <Stop offset="100%" stopColor="#091A4F" stopOpacity="0" />
                  </RadialGradient>
                </>
              )}

              {preset === 'red_emergency' && (
                <>
                  <LinearGradient id={linId} x1="0%" y1="0%" x2="100%" y2="100%">
                    <Stop offset="0%" stopColor="#DC2626" />
                    <Stop offset="100%" stopColor="#991B1B" />
                  </LinearGradient>
                  <RadialGradient id={radId} cx="30%" cy="15%" rx="60%" ry="60%">
                    <Stop offset="0%" stopColor="#FCA5A5" stopOpacity="0.2" />
                    <Stop offset="100%" stopColor="#991B1B" stopOpacity="0" />
                  </RadialGradient>
                </>
              )}
            </Defs>

            <Rect x={0} y={0} width={box.width} height={box.height} fill={`url(#${linId})`} />
            <Rect x={0} y={0} width={box.width} height={box.height} fill={`url(#${radId})`} />
          </Svg>
        </View>
      )}

      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
});
