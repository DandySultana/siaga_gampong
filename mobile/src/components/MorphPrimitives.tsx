import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  LayoutAnimation,
  LayoutChangeEvent,
  Platform,
  Pressable,
  PressableProps,
  StyleProp,
  StyleSheet,
  Text,
  UIManager,
  View,
  ViewStyle,
} from 'react-native';
import { Palette, Radii, Typography } from '../theme/tokens';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  try {
    UIManager.setLayoutAnimationEnabledExperimental(true);
  } catch {
    // Safe no-op on Fabric/New Architecture
  }
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/**
 * Triggers a smooth minimalist MORPH layout animation for expanding/collapsing UI elements.
 */
export function triggerLayoutMorph(): void {
  if (Platform.OS === 'web') return;
  try {
    LayoutAnimation.configureNext({
      duration: 240,
      create: {
        type: LayoutAnimation.Types.easeInEaseOut,
        property: LayoutAnimation.Properties.opacity,
      },
      update: {
        type: LayoutAnimation.Types.spring,
        springDamping: 0.86,
      },
      delete: {
        type: LayoutAnimation.Types.easeInEaseOut,
        property: LayoutAnimation.Properties.opacity,
      },
    });
  } catch {
    // Ignore on restricted environments
  }
}

interface MorphScreenProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

/**
 * Smooth minimalist MORPH page transition wrapper:
 * blends gentle scale (0.976 -> 1.0), opacity (0 -> 1), and vertical glide (10 -> 0).
 */
export const MorphScreen: React.FC<MorphScreenProps> = ({ children, style }) => {
  const opacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.976)).current;
  const translateY = useRef(new Animated.Value(10)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 240,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.spring(scale, {
        toValue: 1,
        tension: 120,
        friction: 15,
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: 260,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, [opacity, scale, translateY]);

  return (
    <Animated.View
      style={[
        styles.morphScreen,
        style,
        {
          opacity,
          transform: [{ scale }, { translateY }],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
};

interface MorphPressableProps extends Omit<PressableProps, 'style'> {
  style?: StyleProp<ViewStyle>;
  scaleTo?: number;
  children: React.ReactNode;
}

/**
 * Single-node AnimatedPressable so `flex: 1`, `width`, `borderRadius`,
 * shadows, and spring scale MORPH all stay on one native view without layout shrinking!
 */
export const MorphPressable: React.FC<MorphPressableProps> = ({
  style,
  scaleTo = 0.968,
  children,
  onPressIn,
  onPressOut,
  disabled,
  ...rest
}) => {
  const scale = useRef(new Animated.Value(1)).current;

  const handlePressIn: PressableProps['onPressIn'] = (e) => {
    Animated.spring(scale, {
      toValue: scaleTo,
      tension: 220,
      friction: 16,
      useNativeDriver: true,
    }).start();
    onPressIn?.(e);
  };

  const handlePressOut: PressableProps['onPressOut'] = (e) => {
    Animated.spring(scale, {
      toValue: 1,
      tension: 190,
      friction: 14,
      useNativeDriver: true,
    }).start();
    onPressOut?.(e);
  };

  return (
    <AnimatedPressable
      disabled={disabled}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[
        style,
        disabled && styles.disabled,
        { transform: [{ scale }] },
      ]}
      {...rest}
    >
      {children}
    </AnimatedPressable>
  );
};

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
}

interface MorphSegmentedControlProps<T extends string> {
  options: SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  variant?: 'dark' | 'light';
}

/**
 * Pill segmented switcher with a smoothly morphing sliding active capsule.
 */
export function MorphSegmentedControl<T extends string>({
  options,
  value,
  onChange,
  variant = 'dark',
}: MorphSegmentedControlProps<T>) {
  const [containerWidth, setContainerWidth] = useState(0);
  const activeIndex = Math.max(
    0,
    options.findIndex((o) => o.value === value)
  );
  const translateX = useRef(new Animated.Value(0)).current;
  const padding = 4;
  const segmentWidth =
    containerWidth > 0 ? (containerWidth - padding * 2) / Math.max(1, options.length) : 0;

  useEffect(() => {
    if (segmentWidth <= 0) return;
    Animated.spring(translateX, {
      toValue: activeIndex * segmentWidth,
      tension: 165,
      friction: 18,
      useNativeDriver: true,
    }).start();
  }, [activeIndex, segmentWidth, translateX]);

  const onLayout = (e: LayoutChangeEvent) => {
    setContainerWidth(e.nativeEvent.layout.width);
  };

  const isDark = variant === 'dark';

  return (
    <View
      onLayout={onLayout}
      style={[
        styles.segTrack,
        isDark ? styles.segTrackDark : styles.segTrackLight,
      ]}
    >
      {segmentWidth > 0 && (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.segIndicator,
            isDark ? styles.segIndicatorDark : styles.segIndicatorLight,
            {
              width: segmentWidth,
              transform: [{ translateX }],
            },
          ]}
        />
      )}
      {options.map((opt) => {
        const selected = opt.value === value;
        return (
          <Pressable
            key={opt.value}
            onPress={() => onChange(opt.value)}
            style={styles.segButton}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
          >
            <Text
              numberOfLines={1}
              style={[
                styles.segLabel,
                isDark
                  ? selected
                    ? styles.segLabelDarkActive
                    : styles.segLabelDarkIdle
                  : selected
                    ? styles.segLabelLightActive
                    : styles.segLabelLightIdle,
              ]}
            >
              {opt.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

interface MorphProgressBarProps {
  progress: number; // 0 to 1
  height?: number;
  trackColor?: string;
  fillColor?: string;
}

/**
 * Smoothly morphing progress bar (used in Tas Siaga).
 */
export const MorphProgressBar: React.FC<MorphProgressBarProps> = ({
  progress,
  height = 8,
  trackColor = 'rgba(255,255,255,0.22)',
  fillColor = '#FFFFFF',
}) => {
  const anim = useRef(new Animated.Value(progress)).current;

  useEffect(() => {
    Animated.spring(anim, {
      toValue: Math.max(0, Math.min(1, progress)),
      tension: 100,
      friction: 14,
      useNativeDriver: false,
    }).start();
  }, [progress, anim]);

  const widthInterpolate = anim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <View
      style={[
        styles.progressTrack,
        { height, backgroundColor: trackColor, borderRadius: height / 2 },
      ]}
    >
      <Animated.View
        style={[
          styles.progressFill,
          {
            width: widthInterpolate,
            backgroundColor: fillColor,
            borderRadius: height / 2,
          },
        ]}
      />
    </View>
  );
};

interface MorphPulseGlowProps {
  children: React.ReactNode;
  active?: boolean;
  glowColor?: string;
  size?: number;
}

/**
 * Subtle breathing pulse halo (used for Saya Aman button & active voice state).
 */
export const MorphPulseGlow: React.FC<MorphPulseGlowProps> = ({
  children,
  active = true,
  glowColor = 'rgba(147, 197, 253, 0.25)',
  size = 186,
}) => {
  const pulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (!active) {
      pulse.setValue(1);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1.07,
          duration: 1400,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 1,
          duration: 1400,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [active, pulse]);

  return (
    <View style={[styles.pulseWrap, { width: size, height: size }]}>
      <Animated.View
        pointerEvents="none"
        style={[
          styles.pulseHalo,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: glowColor,
            transform: [{ scale: pulse }],
          },
        ]}
      />
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  morphScreen: {
    flex: 1,
  },
  disabled: {
    opacity: 0.55,
  },
  segTrack: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: Radii.full,
    padding: 4,
    position: 'relative',
  },
  segTrackDark: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
  },
  segTrackLight: {
    backgroundColor: '#E7EEFC',
  },
  segIndicator: {
    position: 'absolute',
    top: 4,
    bottom: 4,
    left: 4,
    borderRadius: Radii.full,
  },
  segIndicatorDark: {
    backgroundColor: Palette.white,
  },
  segIndicatorLight: {
    backgroundColor: Palette.cobaltPrimary,
  },
  segButton: {
    flex: 1,
    minHeight: 40,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
    zIndex: 1,
  },
  segLabel: {
    ...Typography.labelMd,
    fontSize: 13.5,
  },
  segLabelDarkActive: {
    color: Palette.navyPill,
  },
  segLabelDarkIdle: {
    color: 'rgba(255,255,255,0.82)',
  },
  segLabelLightActive: {
    color: Palette.white,
  },
  segLabelLightIdle: {
    color: Palette.inkSecondary,
  },
  progressTrack: {
    width: '100%',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
  },
  pulseWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  pulseHalo: {
    position: 'absolute',
  },
});
