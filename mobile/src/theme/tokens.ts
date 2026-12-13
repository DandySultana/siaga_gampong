/**
 * Design tokens for Siaga Gampong — Redesigned Dual-Mode System
 * Faithful to REDESIGN_APLIKASI.pdf (Reguler + Mode Mudah / Lansia 60+)
 * High contrast, deep cobalt-navy & ice-blue visual language, zero clutter.
 */

export const Palette = {
  // Deep Navy / Cobalt Dark Theme
  navyBg: '#060E28',
  navyMid: '#0A1845',
  navyGlow: '#143CA8',
  navySurface: '#0B1638',
  navyCard: '#0E1D4B',
  navyPill: '#091538',
  navyBorder: 'rgba(255, 255, 255, 0.16)',

  // Cobalt / Royal Blue Accents
  cobaltPrimary: '#1646C8',
  cobaltBright: '#1E54E5',
  cobaltDeep: '#0D2A80',
  cobaltSoft: '#E3ECFF',
  cobaltSoftBorder: '#C7D8FF',
  cobaltMutedText: '#9DB8F5',

  // Ice-Blue Light Theme
  iceBg: '#F6F9FF',
  iceGlow: '#DCE7FF',
  white: '#FFFFFF',
  inkPrimary: '#0B1536',
  inkSecondary: '#5A6785',
  inkMuted: '#8B97B2',
  hairlineLight: '#E3E9F6',

  // Glassmorphism (on Dark Navy screens)
  glassBg: 'rgba(255, 255, 255, 0.08)',
  glassBgStrong: 'rgba(255, 255, 255, 0.13)',
  glassBorder: 'rgba(255, 255, 255, 0.16)',

  // Elderly (60+) Ultra High-Contrast Palette
  elderlyBg: '#060F2D',
  elderlyOrangeTop: '#B54E0C',
  elderlyOrangeBottom: '#7E3203',
  elderlySafeGreen: '#86EFAC',
  elderlySafeText: '#064E3B',
  elderlyHelpYellow: '#FDE68A',
  elderlyHelpText: '#451A03',
  elderlyVoiceYellow: '#FACC15',
  elderlyBlueCard: '#1A52DB',

  // Semantic Status Colors
  emergencyRed: '#C81E1E',
  emergencyRedDeep: '#991B1B',
  normalGreen: '#15803D',
  normalGreenSoft: '#DCFCE7',
  warningAmber: '#B45309',
  warningAmberLight: '#FDE68A',
  warningAmberBg: '#FEF3C7',
} as const;

/**
 * Legacy compatibility alias used by secondary components (e.g. RegionMapCard, DetailScreen).
 */
export const Colors = {
  light: {
    primary: Palette.cobaltPrimary,
    onPrimary: Palette.white,
    primaryContainer: Palette.cobaltSoft,
    onPrimaryContainer: Palette.cobaltDeep,
    secondary: Palette.navyPill,
    onSecondary: Palette.white,
    warning: Palette.warningAmber,
    warningContainer: Palette.warningAmberBg,
    onWarningContainer: '#78350F',
    error: Palette.emergencyRed,
    onError: Palette.white,
    dangerContainer: '#FEE2E2',
    inverseSurface: Palette.navySurface,
    inverseOnSurface: Palette.white,
    surface: Palette.iceBg,
    surfaceContainerLowest: Palette.white,
    surfaceContainerLow: '#EFF4FF',
    surfaceContainer: '#E4ECFF',
    onSurface: Palette.inkPrimary,
    onSurfaceVariant: Palette.inkSecondary,
    outline: '#B8C5E0',
    outlineVariant: Palette.hairlineLight,
  },
} as const;

export const FontFamilies = {
  heading: 'Poppins_700Bold',
  headingSemi: 'Poppins_600SemiBold',
  body: 'Lato_400Regular',
  bodyBold: 'Lato_700Bold',
  mono: 'SourceCodePro_500Medium',
} as const;

export const Typography = {
  displayLg: {
    fontFamily: FontFamilies.heading,
    fontSize: 34,
    lineHeight: 42,
    letterSpacing: -0.6,
  },
  displayMd: {
    fontFamily: FontFamilies.heading,
    fontSize: 28,
    lineHeight: 35,
    letterSpacing: -0.4,
  },
  headlineLg: {
    fontFamily: FontFamilies.heading,
    fontSize: 24,
    lineHeight: 31,
    letterSpacing: -0.3,
  },
  headlineMd: {
    fontFamily: FontFamilies.heading,
    fontSize: 21,
    lineHeight: 27,
    letterSpacing: -0.2,
  },
  titleLg: {
    fontFamily: FontFamilies.headingSemi,
    fontSize: 18,
    lineHeight: 24,
    letterSpacing: -0.1,
  },
  titleMd: {
    fontFamily: FontFamilies.headingSemi,
    fontSize: 16,
    lineHeight: 22,
  },
  bodyLg: {
    fontFamily: FontFamilies.body,
    fontSize: 16,
    lineHeight: 24,
  },
  bodyMd: {
    fontFamily: FontFamilies.body,
    fontSize: 14,
    lineHeight: 21,
  },
  bodySm: {
    fontFamily: FontFamilies.body,
    fontSize: 12,
    lineHeight: 17,
  },
  labelLg: {
    fontFamily: FontFamilies.headingSemi,
    fontSize: 16,
    lineHeight: 20,
  },
  labelMd: {
    fontFamily: FontFamilies.bodyBold,
    fontSize: 14,
    lineHeight: 18,
  },
  labelSm: {
    fontFamily: FontFamilies.bodyBold,
    fontSize: 12,
    lineHeight: 16,
  },
  monoSm: {
    fontFamily: FontFamilies.mono,
    fontSize: 12,
    lineHeight: 17,
  },
  // Extra-large Lansia (60+) high-legibility presets
  elderlyHero: {
    fontFamily: FontFamilies.heading,
    fontSize: 38,
    lineHeight: 46,
    letterSpacing: -0.6,
  },
  elderlyButton: {
    fontFamily: FontFamilies.heading,
    fontSize: 28,
    lineHeight: 34,
    letterSpacing: -0.3,
  },
  elderlyStep: {
    fontFamily: FontFamilies.headingSemi,
    fontSize: 23,
    lineHeight: 30,
  },
} as const;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  pageMargin: 20,
} as const;

export const Radii = {
  sm: 10,
  md: 16,
  lg: 22,
  xl: 28,
  full: 999,
} as const;

export const Shadows = {
  softCard: {
    shadowColor: '#0A1C54',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 18,
    elevation: 4,
  },
  floatingPill: {
    shadowColor: '#060E28',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.14,
    shadowRadius: 20,
    elevation: 8,
  },
  blueGlow: {
    shadowColor: '#1646C8',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.36,
    shadowRadius: 24,
    elevation: 10,
  },
} as const;
