// constants/theme.js
// Unified Design System for e-Komuna
// Minimalistic, Modern, Professional

// =============================================================================
// COLOR PALETTE - Neutral/Monochrome with Single Accent
// =============================================================================

export const COLORS = {
  // Neutral Scale (Primary palette)
  neutral: {
    50: '#FAFAFA',   // Lightest background
    100: '#F5F5F5',  // Card background, subtle fills
    200: '#E5E5E5',  // Borders, dividers
    300: '#D4D4D4',  // Disabled states
    400: '#A3A3A3',  // Placeholder text
    500: '#737373',  // Secondary text
    600: '#525252',  // Body text
    700: '#404040',  // Primary text
    800: '#262626',  // Headers, emphasis
    900: '#171717',  // Maximum contrast
  },

  // Single Accent Color (Dark slate)
  accent: '#0F172A',
  accentLight: '#1E293B',
  accentMuted: '#334155',

  // Semantic Colors
  semantic: {
    success: '#22C55E',
    successLight: '#DCFCE7',
    successDark: '#166534',

    warning: '#F59E0B',
    warningLight: '#FEF3C7',
    warningDark: '#92400E',

    error: '#EF4444',
    errorLight: '#FEE2E2',
    errorDark: '#991B1B',

    info: '#3B82F6',
    infoLight: '#DBEAFE',
    infoDark: '#1E40AF',
  },

  // Common aliases
  background: '#FAFAFA',
  surface: '#FFFFFF',
  text: '#262626',
  textSecondary: '#525252',
  textMuted: '#737373',
  border: '#E5E5E5',
  divider: '#F5F5F5',

  // Interactive states
  pressed: 'rgba(0, 0, 0, 0.05)',
  overlay: 'rgba(0, 0, 0, 0.5)',

  // Pure values
  white: '#FFFFFF',
  black: '#000000',
  transparent: 'transparent',
};

// =============================================================================
// TYPOGRAPHY - Clean, Consistent Scale
// =============================================================================

export const TYPOGRAPHY = {
  // Font families (system defaults for React Native)
  fontFamily: {
    regular: 'System',
    medium: 'System',
    semibold: 'System',
    bold: 'System',
  },

  // Font sizes (6-step scale)
  fontSize: {
    xs: 11,      // Captions, timestamps
    sm: 13,      // Labels, small text
    base: 15,    // Body text
    lg: 17,      // Emphasized body
    xl: 20,      // Section headers
    '2xl': 24,   // Screen titles
    '3xl': 28,   // Hero text
  },

  // Line heights
  lineHeight: {
    tight: 1.2,
    normal: 1.5,
    relaxed: 1.75,
  },

  // Font weights
  fontWeight: {
    normal: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
  },

  // Letter spacing
  letterSpacing: {
    tight: -0.5,
    normal: 0,
    wide: 0.5,
  },
};

// Preset text styles
export const TEXT_STYLES = {
  // Display
  hero: {
    fontSize: TYPOGRAPHY.fontSize['3xl'],
    fontWeight: TYPOGRAPHY.fontWeight.bold,
    lineHeight: TYPOGRAPHY.fontSize['3xl'] * TYPOGRAPHY.lineHeight.tight,
    letterSpacing: TYPOGRAPHY.letterSpacing.tight,
    color: COLORS.neutral[900],
  },

  // Titles
  title: {
    fontSize: TYPOGRAPHY.fontSize['2xl'],
    fontWeight: TYPOGRAPHY.fontWeight.bold,
    lineHeight: TYPOGRAPHY.fontSize['2xl'] * TYPOGRAPHY.lineHeight.tight,
    letterSpacing: TYPOGRAPHY.letterSpacing.tight,
    color: COLORS.neutral[800],
  },

  subtitle: {
    fontSize: TYPOGRAPHY.fontSize.xl,
    fontWeight: TYPOGRAPHY.fontWeight.semibold,
    lineHeight: TYPOGRAPHY.fontSize.xl * TYPOGRAPHY.lineHeight.normal,
    color: COLORS.neutral[800],
  },

  // Body
  bodyLarge: {
    fontSize: TYPOGRAPHY.fontSize.lg,
    fontWeight: TYPOGRAPHY.fontWeight.normal,
    lineHeight: TYPOGRAPHY.fontSize.lg * TYPOGRAPHY.lineHeight.normal,
    color: COLORS.neutral[700],
  },

  body: {
    fontSize: TYPOGRAPHY.fontSize.base,
    fontWeight: TYPOGRAPHY.fontWeight.normal,
    lineHeight: TYPOGRAPHY.fontSize.base * TYPOGRAPHY.lineHeight.normal,
    color: COLORS.neutral[600],
  },

  bodySmall: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontWeight: TYPOGRAPHY.fontWeight.normal,
    lineHeight: TYPOGRAPHY.fontSize.sm * TYPOGRAPHY.lineHeight.normal,
    color: COLORS.neutral[500],
  },

  // Labels
  label: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontWeight: TYPOGRAPHY.fontWeight.medium,
    lineHeight: TYPOGRAPHY.fontSize.sm * TYPOGRAPHY.lineHeight.normal,
    color: COLORS.neutral[600],
  },

  labelSmall: {
    fontSize: TYPOGRAPHY.fontSize.xs,
    fontWeight: TYPOGRAPHY.fontWeight.medium,
    lineHeight: TYPOGRAPHY.fontSize.xs * TYPOGRAPHY.lineHeight.normal,
    color: COLORS.neutral[500],
    textTransform: 'uppercase',
    letterSpacing: TYPOGRAPHY.letterSpacing.wide,
  },

  // Caption
  caption: {
    fontSize: TYPOGRAPHY.fontSize.xs,
    fontWeight: TYPOGRAPHY.fontWeight.normal,
    lineHeight: TYPOGRAPHY.fontSize.xs * TYPOGRAPHY.lineHeight.normal,
    color: COLORS.neutral[400],
  },
};

// =============================================================================
// SPACING - 8pt Grid System
// =============================================================================

export const SPACING = {
  0: 0,
  1: 4,    // Tight spacing
  2: 8,    // Small spacing
  3: 12,   // Medium-small
  4: 16,   // Base spacing
  5: 20,   // Medium
  6: 24,   // Medium-large
  8: 32,   // Large
  10: 40,  // Extra-large
  12: 48,  // 2x large
  16: 64,  // 3x large
  20: 80,  // 4x large
};

// Semantic spacing aliases
export const LAYOUT = {
  screenPadding: SPACING[4],      // 16px
  cardPadding: SPACING[4],        // 16px
  sectionGap: SPACING[6],         // 24px
  itemGap: SPACING[3],            // 12px
  inputHeight: 48,
  buttonHeight: 48,
  headerHeight: 56,
  tabBarHeight: 64,
};

// =============================================================================
// BORDER RADIUS - Consistent Scale
// =============================================================================

export const RADIUS = {
  none: 0,
  sm: 4,     // Subtle rounding
  md: 8,     // Default rounding
  lg: 12,    // Cards, containers
  xl: 16,    // Large cards
  '2xl': 20, // Modals
  full: 9999, // Pills, avatars
};

// =============================================================================
// SHADOWS - Subtle, Professional
// =============================================================================

export const SHADOWS = {
  none: {
    shadowColor: 'transparent',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
  },

  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
    elevation: 1,
  },

  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },

  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },

  xl: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 24,
    elevation: 8,
  },
};

// =============================================================================
// STATUS CONFIGURATIONS (Preserved from adminTheme for compatibility)
// =============================================================================

export const STATUS_CONFIG = {
  // Request statuses
  request: {
    pending: {
      bg: COLORS.semantic.warningLight,
      text: COLORS.semantic.warningDark,
      label: 'NE PRITJE',
      icon: 'time-outline',
    },
    review: {
      bg: COLORS.semantic.infoLight,
      text: COLORS.semantic.infoDark,
      label: 'NE SHQYRTIM',
      icon: 'eye-outline',
    },
    approved: {
      bg: COLORS.semantic.successLight,
      text: COLORS.semantic.successDark,
      label: 'APROVUAR',
      icon: 'checkmark-circle-outline',
    },
    rejected: {
      bg: COLORS.semantic.errorLight,
      text: COLORS.semantic.errorDark,
      label: 'REFUZUAR',
      icon: 'close-circle-outline',
    },
  },

  // Feedback statuses
  feedback: {
    new: {
      bg: COLORS.semantic.infoLight,
      text: COLORS.semantic.infoDark,
      label: 'E RE',
      icon: 'mail-unread-outline',
    },
    reviewed: {
      bg: COLORS.semantic.warningLight,
      text: COLORS.semantic.warningDark,
      label: 'SHQYRTUAR',
      icon: 'eye-outline',
    },
    resolved: {
      bg: COLORS.semantic.successLight,
      text: COLORS.semantic.successDark,
      label: 'ZGJIDHUR',
      icon: 'checkmark-done-outline',
    },
  },

  // Feedback types
  feedbackType: {
    ankese: {
      bg: COLORS.semantic.errorLight,
      text: COLORS.semantic.errorDark,
      label: 'ANKESE',
      icon: 'warning-outline',
    },
    sugjerim: {
      bg: COLORS.semantic.successLight,
      text: COLORS.semantic.successDark,
      label: 'SUGJERIM',
      icon: 'bulb-outline',
    },
  },

  // Report categories
  reportCategory: {
    infrastructure: {
      bg: COLORS.semantic.infoLight,
      text: COLORS.semantic.infoDark,
      label: 'INFRASTRUKTURE',
      icon: 'construct-outline',
    },
    trash: {
      bg: COLORS.semantic.errorLight,
      text: COLORS.semantic.errorDark,
      label: 'MBETURINA',
      icon: 'trash-outline',
    },
    lighting: {
      bg: COLORS.semantic.warningLight,
      text: COLORS.semantic.warningDark,
      label: 'NDRICIMI',
      icon: 'bulb-outline',
    },
    other: {
      bg: COLORS.neutral[100],
      text: COLORS.neutral[700],
      label: 'TJETER',
      icon: 'apps-outline',
    },
  },

  // User roles
  role: {
    admin: {
      bg: COLORS.semantic.infoLight,
      text: COLORS.semantic.infoDark,
      label: 'ADMIN',
    },
    user: {
      bg: COLORS.neutral[100],
      text: COLORS.neutral[600],
      label: 'PERDORUES',
    },
  },
};

// =============================================================================
// ANNOUNCEMENT COLORS (Preserved for compatibility)
// =============================================================================

export const ANNOUNCEMENT_COLORS = [
  { value: '#FFD76E', label: 'E Verdhe', name: 'yellow' },
  { value: '#93C5FD', label: 'Blu', name: 'blue' },
  { value: '#86EFAC', label: 'E Gjelber', name: 'green' },
  { value: '#FCA5A5', label: 'E Kuqe', name: 'red' },
  { value: '#C4B5FD', label: 'Vjollce', name: 'purple' },
];

// =============================================================================
// COMMON COMPONENT STYLES
// =============================================================================

export const COMPONENT_STYLES = {
  // Screen container
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  // Scrollable screen content
  screenContent: {
    flex: 1,
    paddingHorizontal: LAYOUT.screenPadding,
  },

  // Card base
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: LAYOUT.cardPadding,
    ...SHADOWS.sm,
  },

  // Card with border (flat)
  cardOutlined: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: LAYOUT.cardPadding,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  // Input base
  input: {
    height: LAYOUT.inputHeight,
    backgroundColor: COLORS.neutral[100],
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING[4],
    fontSize: TYPOGRAPHY.fontSize.base,
    color: COLORS.text,
    borderWidth: 1,
    borderColor: COLORS.transparent,
  },

  // Input focused
  inputFocused: {
    borderColor: COLORS.accent,
    backgroundColor: COLORS.surface,
  },

  // Input error
  inputError: {
    borderColor: COLORS.semantic.error,
    backgroundColor: COLORS.semantic.errorLight,
  },

  // Button base
  button: {
    height: LAYOUT.buttonHeight,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING[6],
  },

  // Divider
  divider: {
    height: 1,
    backgroundColor: COLORS.divider,
    marginVertical: SPACING[4],
  },

  // Row layout
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  // Space between row
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  // Center content
  center: {
    alignItems: 'center',
    justifyContent: 'center',
  },
};

// =============================================================================
// THEME EXPORT (Combined)
// =============================================================================

const theme = {
  colors: COLORS,
  typography: TYPOGRAPHY,
  textStyles: TEXT_STYLES,
  spacing: SPACING,
  layout: LAYOUT,
  radius: RADIUS,
  shadows: SHADOWS,
  status: STATUS_CONFIG,
  announcementColors: ANNOUNCEMENT_COLORS,
  components: COMPONENT_STYLES,
};

export default theme;
