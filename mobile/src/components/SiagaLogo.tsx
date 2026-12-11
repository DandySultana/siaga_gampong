import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { Colors, Radii } from '../theme/tokens';

interface SiagaLogoProps {
  size?: number;
  iconSize?: number;
  rounded?: number;
}

/**
 * Custom brand mark for Siaga Gampong (shield + mountain ridge).
 * Intentionally independent from PVMBG / Badan Geologi / Kementerian ESDM logos.
 */
export const SiagaLogo: React.FC<SiagaLogoProps> = ({
  size = 36,
  iconSize = 22,
  rounded = Radii.md,
}) => {
  return (
    <View
      style={[
        styles.container,
        {
          width: size,
          height: size,
          borderRadius: rounded,
        },
      ]}
      accessible={false}
    >
      <Svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none">
        <Path
          d="M12 3L4 7V12.5C4 17.2 7.4 21.4 12 22.5C16.6 21.4 20 17.2 20 12.5V7L12 3Z"
          stroke={Colors.light.primary}
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Path
          d="M8.5 13.5C9.6 11.8 10.8 11 12 11C13.2 11 14.4 11.8 15.5 13.5"
          stroke={Colors.light.primary}
          strokeWidth={2}
          strokeLinecap="round"
        />
        <Circle cx={12} cy={8.5} r={1.25} fill={Colors.light.primary} />
      </Svg>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.light.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
