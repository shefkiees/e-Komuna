// constants/animations.js
// Animation configurations using react-native-reanimated
// Subtle, professional animations for e-Komuna

import {
  Easing,
  withTiming,
  withSpring,
  withDelay,
  withSequence,
  interpolate,
  Extrapolation,
} from 'react-native-reanimated';

// =============================================================================
// TIMING CONFIGURATIONS
// =============================================================================

export const DURATIONS = {
  instant: 100,
  fast: 150,
  normal: 250,
  slow: 350,
  slower: 500,
};

// =============================================================================
// EASING PRESETS
// =============================================================================

export const EASINGS = {
  // Standard Material Design easings
  standard: Easing.bezier(0.4, 0.0, 0.2, 1),
  decelerate: Easing.bezier(0.0, 0.0, 0.2, 1),
  accelerate: Easing.bezier(0.4, 0.0, 1, 1),

  // Custom easings for specific use cases
  bounce: Easing.bezier(0.34, 1.56, 0.64, 1),
  smooth: Easing.bezier(0.4, 0.0, 0.6, 1),
};

// =============================================================================
// SPRING CONFIGURATIONS
// =============================================================================

export const SPRING_CONFIGS = {
  // Gentle spring for subtle movements
  gentle: {
    damping: 20,
    stiffness: 150,
    mass: 1,
  },

  // Default spring for most interactions
  default: {
    damping: 15,
    stiffness: 180,
    mass: 1,
  },

  // Bouncy spring for playful interactions
  bouncy: {
    damping: 10,
    stiffness: 200,
    mass: 0.8,
  },

  // Stiff spring for quick snaps
  stiff: {
    damping: 20,
    stiffness: 300,
    mass: 1,
  },

  // Soft spring for slow, smooth movements
  soft: {
    damping: 25,
    stiffness: 100,
    mass: 1,
  },
};

// =============================================================================
// ANIMATION PRESETS - Ready to use with useAnimatedStyle
// =============================================================================

/**
 * Press scale animation - Shrink slightly on press
 * Usage: const scale = useSharedValue(1);
 *        onPressIn: scale.value = withPressScale()
 *        onPressOut: scale.value = withPressRelease()
 */
export const withPressScale = (toValue = 0.97) => {
  'worklet';
  return withTiming(toValue, {
    duration: DURATIONS.fast,
    easing: EASINGS.decelerate,
  });
};

export const withPressRelease = () => {
  'worklet';
  return withSpring(1, SPRING_CONFIGS.gentle);
};

/**
 * Fade in animation
 */
export const withFadeIn = (duration = DURATIONS.normal) => {
  'worklet';
  return withTiming(1, {
    duration,
    easing: EASINGS.decelerate,
  });
};

/**
 * Fade out animation
 */
export const withFadeOut = (duration = DURATIONS.normal) => {
  'worklet';
  return withTiming(0, {
    duration,
    easing: EASINGS.accelerate,
  });
};

/**
 * Slide up and fade in (for screen entrances)
 */
export const withSlideUpFadeIn = {
  opacity: (progress) => {
    'worklet';
    return interpolate(progress.value, [0, 1], [0, 1], Extrapolation.CLAMP);
  },
  translateY: (progress) => {
    'worklet';
    return interpolate(progress.value, [0, 1], [20, 0], Extrapolation.CLAMP);
  },
};

/**
 * Staggered list animation helper
 * Returns delay value based on index
 */
export const getStaggerDelay = (index, baseDelay = 50) => {
  return Math.min(index * baseDelay, 300); // Cap at 300ms
};

/**
 * Scale and fade entrance for cards/items
 */
export const withScaleFadeIn = (delay = 0) => {
  'worklet';
  return {
    opacity: withDelay(delay, withTiming(1, { duration: DURATIONS.normal, easing: EASINGS.decelerate })),
    scale: withDelay(delay, withSpring(1, SPRING_CONFIGS.gentle)),
  };
};

// =============================================================================
// ANIMATION TIMING HELPERS
// =============================================================================

export const timingConfig = (duration = DURATIONS.normal, easing = EASINGS.standard) => ({
  duration,
  easing,
});

export const createTiming = (toValue, duration = DURATIONS.normal, easing = EASINGS.standard) => {
  'worklet';
  return withTiming(toValue, { duration, easing });
};

export const createSpring = (toValue, config = SPRING_CONFIGS.default) => {
  'worklet';
  return withSpring(toValue, config);
};

// =============================================================================
// SKELETON/LOADING ANIMATION
// =============================================================================

export const SKELETON_ANIMATION = {
  // Pulse animation values
  minOpacity: 0.4,
  maxOpacity: 1,
  duration: 1000,
};

/**
 * Creates a pulsing opacity animation for skeleton loading
 * Usage with useEffect and useSharedValue
 */
export const createSkeletonPulse = (opacity) => {
  'worklet';
  return withSequence(
    withTiming(SKELETON_ANIMATION.minOpacity, {
      duration: SKELETON_ANIMATION.duration,
      easing: EASINGS.smooth,
    }),
    withTiming(SKELETON_ANIMATION.maxOpacity, {
      duration: SKELETON_ANIMATION.duration,
      easing: EASINGS.smooth,
    })
  );
};

// =============================================================================
// ENTERING/EXITING ANIMATIONS (for Animated.View entering/exiting props)
// =============================================================================

import { FadeIn, FadeOut, SlideInDown, SlideOutDown, FadeInUp, FadeOutUp } from 'react-native-reanimated';

export const ENTERING = {
  // Simple fade
  fade: FadeIn.duration(DURATIONS.normal),

  // Fade with slide up
  fadeUp: FadeInUp.duration(DURATIONS.normal).easing(EASINGS.decelerate),

  // Slide from bottom (for modals)
  slideUp: SlideInDown.duration(DURATIONS.slow).easing(EASINGS.decelerate),

  // Staggered fade up (use with delay)
  staggeredFadeUp: (delay) => FadeInUp.delay(delay).duration(DURATIONS.normal).easing(EASINGS.decelerate),
};

export const EXITING = {
  // Simple fade
  fade: FadeOut.duration(DURATIONS.fast),

  // Fade with slide up
  fadeUp: FadeOutUp.duration(DURATIONS.fast).easing(EASINGS.accelerate),

  // Slide to bottom (for modals)
  slideDown: SlideOutDown.duration(DURATIONS.normal).easing(EASINGS.accelerate),
};

// =============================================================================
// GESTURE ANIMATION HELPERS
// =============================================================================

export const clampWorklet = (value, min, max) => {
  'worklet';
  return Math.min(Math.max(value, min), max);
};

export const interpolateWorklet = (value, inputRange, outputRange) => {
  'worklet';
  return interpolate(value, inputRange, outputRange, Extrapolation.CLAMP);
};

// =============================================================================
// EXPORT ALL ANIMATIONS
// =============================================================================

const animations = {
  durations: DURATIONS,
  easings: EASINGS,
  springs: SPRING_CONFIGS,
  skeleton: SKELETON_ANIMATION,
  entering: ENTERING,
  exiting: EXITING,

  // Helper functions
  withPressScale,
  withPressRelease,
  withFadeIn,
  withFadeOut,
  withScaleFadeIn,
  getStaggerDelay,
  createTiming,
  createSpring,
  createSkeletonPulse,
  timingConfig,
  clampWorklet,
  interpolateWorklet,
};

export default animations;
