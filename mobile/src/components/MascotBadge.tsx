import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { Colors } from '../theme/tokens';
import { WidgetMood } from '../types/geohazard';

interface MascotBadgeProps {
  mood: WidgetMood;
  size?: number;
}

/**
 * Duolingo-inspired friendly expressive guardian mascot ("Siaga") for the Home Screen Widget
 * and status header. Expression & accent color mirror official MAGMA status without ever
 * altering or reinterpreting the official text.
 */
export const MascotBadge: React.FC<MascotBadgeProps> = ({ mood, size = 44 }) => {
  const palette =
    mood === 'alert'
      ? {
          bg: Colors.light.dangerContainer,
          body: '#DC2626',
          highlight: '#FCA5A5',
          eye: '#111827',
        }
      : mood === 'info'
        ? {
            bg: Colors.light.warningContainer,
            body: '#D97706',
            highlight: '#FDE68A',
            eye: '#111827',
          }
        : {
            bg: Colors.light.primaryContainer,
            body: Colors.light.primary,
            highlight: '#99F6E4',
            eye: '#003733',
          };

  return (
    <View
      style={[
        styles.wrapper,
        {
          width: size,
          height: size,
          borderRadius: size * 0.3,
          backgroundColor: palette.bg,
        },
      ]}
    >
      <Svg width={size * 0.82} height={size * 0.82} viewBox="0 0 48 48" fill="none">
        {/* Shield-shaped friendly character body */}
        <Path
          d="M24 5L9 11.5V23.5C9 33.2 15.6 40.8 24 43C32.4 40.8 39 33.2 39 23.5V11.5L24 5Z"
          fill={palette.body}
        />
        {/* Traditional Aceh-inspired forehead crest accent */}
        <Path d="M18 12.5L24 9.5L30 12.5" stroke={palette.highlight} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
        {/* Friendly face panel */}
        <Rect x={14} y={17} width={20} height={15} rx={7.5} fill="#FFFFFF" />
        {/* Eyes */}
        <Circle cx={20} cy={23} r={2} fill={palette.eye} />
        <Circle cx={28} cy={23} r={2} fill={palette.eye} />
        {/* Expression */}
        {mood === 'calm' && (
          <Path
            d="M20.5 27.5C21.6 29 26.4 29 27.5 27.5"
            stroke={palette.eye}
            strokeWidth={2}
            strokeLinecap="round"
          />
        )}
        {mood === 'info' && (
          <Path
            d="M21 28H27"
            stroke={palette.eye}
            strokeWidth={2}
            strokeLinecap="round"
          />
        )}
        {mood === 'alert' && (
          <Circle cx={24} cy={28} r={2.2} stroke={palette.eye} strokeWidth={1.8} />
        )}
      </Svg>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
