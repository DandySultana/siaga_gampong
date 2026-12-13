import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, {
  Circle,
  Defs,
  Ellipse,
  G,
  LinearGradient,
  Path,
  Rect,
  Stop,
} from 'react-native-svg';

interface IconProps {
  size?: number;
}

/**
 * Page 1 — Floating 3D-style cobalt rounded-square shield with house emblem.
 * Strictly custom Siaga Gampong mark (never uses PVMBG / Badan Geologi / ESDM logos).
 */
export const ShieldHouseEmblem: React.FC<IconProps> = ({ size = 128 }) => (
  <View style={[styles.center, { width: size, height: size + 24 }]}>
    <Svg width={size} height={size + 24} viewBox="0 0 130 154">
      <Defs>
        <LinearGradient id="shieldTileGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#6AA8FF" />
          <Stop offset="55%" stopColor="#438BFF" />
          <Stop offset="100%" stopColor="#2563EB" />
        </LinearGradient>
      </Defs>
      {/* Floating blue ground pad */}
      <Ellipse cx="65" cy="136" rx="44" ry="9" fill="#1D63B8" opacity="0.65" />
      {/* 3D offset back layer */}
      <G transform="translate(6, 7) rotate(-8 65 62)">
        <Rect x="18" y="14" width="92" height="92" rx="26" fill="#1D4ED8" />
      </G>
      {/* Front tilted glossy square */}
      <G transform="rotate(-8 65 62)">
        <Rect x="18" y="14" width="92" height="92" rx="26" fill="url(#shieldTileGrad)" />
        <Rect
          x="19.5"
          y="15.5"
          width="89"
          height="89"
          rx="24.5"
          stroke="#BFDBFE"
          strokeOpacity="0.65"
          strokeWidth="2"
          fill="none"
        />
        {/* Solid white shield */}
        <Path
          d="M64 31L40 40.5V57.5C40 73.5 50.2 86.2 64 90.5C77.8 86.2 88 73.5 88 57.5V40.5L64 31Z"
          fill="#FFFFFF"
        />
        {/* Blue house cutout inside shield */}
        <Path
          d="M52 60.5L64 50L76 60.5V74H52V60.5Z"
          fill="#1A45C6"
        />
      </G>
    </Svg>
  </View>
);

/**
 * Page 2 — Clean geometric adult person outline icon (matches PDF Page 2).
 */
export const AdultPersonIcon: React.FC<IconProps> = ({ size = 58 }) => (
  <View style={[styles.center, { width: size, height: size, zIndex: 2 }]}>
    <Svg width={size} height={size} viewBox="0 0 56 56">
      <Circle cx="28" cy="17" r="9.5" stroke="#FFFFFF" strokeWidth="3.5" fill="none" />
      <Path
        d="M11 45C11 35.5 18.6 29 28 29C37.4 29 45 35.5 45 45"
        stroke="#FFFFFF"
        strokeWidth="3.5"
        strokeLinecap="round"
        fill="none"
      />
    </Svg>
  </View>
);

/**
 * Page 2 — Clean geometric elderly person + cane outline icon (matches PDF Page 2).
 */
export const ElderlyCaneIcon: React.FC<IconProps> = ({ size = 58 }) => (
  <View style={[styles.center, { width: size, height: size, zIndex: 2 }]}>
    <Svg width={size} height={size} viewBox="0 0 56 56">
      <Circle cx="24" cy="17" r="8.5" stroke="#FFFFFF" strokeWidth="3.5" fill="none" />
      <Path
        d="M11 45C11 36.2 16.8 30 24 30C31.2 30 37 36.2 37 45"
        stroke="#FFFFFF"
        strokeWidth="3.5"
        strokeLinecap="round"
        fill="none"
      />
      {/* Walking cane hook on right */}
      <Path
        d="M39.5 31C42.5 31 44.5 33 44.5 36V45"
        stroke="#FFFFFF"
        strokeWidth="3.5"
        strokeLinecap="round"
        fill="none"
      />
    </Svg>
  </View>
);

/**
 * Page 6 & Page 12 — Floating 3D tilted wave emblem with glowing concentric pad & accent dot.
 */
export const FloatingWaveTile: React.FC<IconProps> = ({ size = 128 }) => (
  <Svg width={size} height={size * 0.92} viewBox="0 0 156 144">
    <Defs>
      <LinearGradient id="heroWaveFront" x1="0%" y1="0%" x2="100%" y2="100%">
        <Stop offset="0%" stopColor="#72B0FF" />
        <Stop offset="55%" stopColor="#4386FA" />
        <Stop offset="100%" stopColor="#2563EB" />
      </LinearGradient>
    </Defs>
    {/* Concentric glowing platform */}
    <Ellipse cx="86" cy="120" rx="52" ry="15" fill="#1E5AE8" opacity="0.45" />
    <Ellipse cx="86" cy="120" rx="28" ry="8" fill="#60A5FA" opacity="0.6" />

    {/* Floating mini accent badge top-left */}
    <G transform="translate(20, 18) rotate(-14 14 14)">
      <Rect
        x="0"
        y="0"
        width="28"
        height="28"
        rx="9"
        fill="#FFFFFF"
        fillOpacity="0.18"
        stroke="#FFFFFF"
        strokeOpacity="0.28"
        strokeWidth="1.2"
      />
      <Circle cx="14" cy="14" r="6.5" fill="#FBBF24" />
    </G>

    {/* Sparkle dots */}
    <Circle cx="142" cy="14" r="4" fill="#7DD3FC" />
    <Circle cx="24" cy="78" r="2.5" fill="#FFFFFF" opacity="0.85" />

    {/* 3D back shadow tile */}
    <G transform="translate(8, 7) rotate(-10 86 58)">
      <Rect x="44" y="18" width="80" height="80" rx="22" fill="#1E4ED8" />
    </G>

    {/* Front tilted glassy blue tile */}
    <G transform="rotate(-10 86 58)">
      <Rect x="44" y="18" width="80" height="80" rx="22" fill="url(#heroWaveFront)" />
      <Rect
        x="45.5"
        y="19.5"
        width="77"
        height="77"
        rx="20.5"
        stroke="#DBEAFE"
        strokeOpacity="0.7"
        strokeWidth="1.8"
        fill="none"
      />
      {/* Crisp double waves matching PDF Page 6 & 12 */}
      <Path
        d="M58 51C63 45 71 45 77 50C83 55 91 55 98 48"
        stroke="#FFFFFF"
        strokeWidth="5.2"
        strokeLinecap="round"
        fill="none"
      />
      <Path
        d="M58 67C63 61 71 61 77 66C83 71 91 71 98 64"
        stroke="#FFFFFF"
        strokeWidth="5.2"
        strokeLinecap="round"
        fill="none"
      />
    </G>
  </Svg>
);

/**
 * Page 6 (Gayo) & Page 13 — Floating 3D tilted landslide mountain + yellow rolling rocks tile.
 */
export const FloatingLandslideTile: React.FC<IconProps> = ({ size = 128 }) => (
  <Svg width={size} height={size * 0.92} viewBox="0 0 156 144">
    <Defs>
      <LinearGradient id="heroLandFront" x1="0%" y1="0%" x2="100%" y2="100%">
        <Stop offset="0%" stopColor="#72B0FF" />
        <Stop offset="55%" stopColor="#4386FA" />
        <Stop offset="100%" stopColor="#2563EB" />
      </LinearGradient>
    </Defs>
    <Ellipse cx="82" cy="120" rx="50" ry="14" fill="#1E5AE8" opacity="0.45" />
    <Ellipse cx="82" cy="120" rx="26" ry="7" fill="#60A5FA" opacity="0.55" />
    <Circle cx="136" cy="24" r="5" fill="#FBBF24" />
    <Circle cx="24" cy="36" r="3.5" fill="#7DD3FC" />

    <G transform="translate(8, 7) rotate(-8 82 58)">
      <Rect x="40" y="18" width="80" height="80" rx="22" fill="#1E4ED8" />
    </G>
    <G transform="rotate(-8 82 58)">
      <Rect x="40" y="18" width="80" height="80" rx="22" fill="url(#heroLandFront)" />
      <Rect
        x="41.5"
        y="19.5"
        width="77"
        height="77"
        rx="20.5"
        stroke="#DBEAFE"
        strokeOpacity="0.7"
        strokeWidth="1.8"
        fill="none"
      />
      <Path d="M53 79L76 37L103 79H53Z" fill="#FFFFFF" />
      <Circle cx="89" cy="57" r="6" fill="#FBBF24" />
      <Circle cx="99" cy="69" r="5" fill="#F59E0B" />
    </G>
  </Svg>
);

/**
 * Page 14 — Floating 3D tilted volcano + warm yellow ash plume tile.
 */
export const FloatingVolcanoTile: React.FC<IconProps> = ({ size = 128 }) => (
  <Svg width={size} height={size * 0.92} viewBox="0 0 156 144">
    <Defs>
      <LinearGradient id="heroVolcFront" x1="0%" y1="0%" x2="100%" y2="100%">
        <Stop offset="0%" stopColor="#72B0FF" />
        <Stop offset="55%" stopColor="#4386FA" />
        <Stop offset="100%" stopColor="#2563EB" />
      </LinearGradient>
    </Defs>
    <Ellipse cx="82" cy="120" rx="50" ry="14" fill="#1E5AE8" opacity="0.45" />
    <Ellipse cx="82" cy="120" rx="26" ry="7" fill="#60A5FA" opacity="0.55" />
    <Circle cx="136" cy="26" r="4" fill="#DBEAFE" />
    <Circle cx="24" cy="40" r="3.5" fill="#7DD3FC" />

    <G transform="translate(8, 7) rotate(6 82 58)">
      <Rect x="40" y="18" width="80" height="80" rx="22" fill="#1E4ED8" />
    </G>
    <G transform="rotate(6 82 58)">
      <Rect x="40" y="18" width="80" height="80" rx="22" fill="url(#heroVolcFront)" />
      <Rect
        x="41.5"
        y="19.5"
        width="77"
        height="77"
        rx="20.5"
        stroke="#DBEAFE"
        strokeOpacity="0.7"
        strokeWidth="1.8"
        fill="none"
      />
      {/* Warm yellow ash clouds */}
      <Circle cx="73" cy="39" r="7" fill="#FBBF24" />
      <Circle cx="83" cy="35" r="8.5" fill="#F59E0B" />
      <Circle cx="92" cy="43" r="6" fill="#FBBF24" />
      {/* White volcano trapezoid */}
      <Path d="M54 80L70 49H90L106 80H54Z" fill="#FFFFFF" />
    </G>
  </Svg>
);

const styles = StyleSheet.create({
  center: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
