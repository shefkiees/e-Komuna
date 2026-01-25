// components/ui/Card.js
// Card component with variants and press animation

import React from 'react';
import { StyleSheet, Pressable, View } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
} from 'react-native-reanimated';
import { COLORS, SPACING, RADIUS, SHADOWS } from '../../constants/theme';
import { DURATIONS, SPRING_CONFIGS } from '../../constants/animations';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/**
 * Card component with variants
 *
 * @param {string} variant - Card variant: 'elevated' | 'outlined' | 'flat'
 * @param {boolean} pressable - Enable press animation and feedback
 * @param {function} onPress - Press handler (implies pressable)
 * @param {object} style - Additional styles
 */
const Card = ({
  children,
  variant = 'elevated',
  pressable = false,
  onPress,
  style,
  ...props
}) => {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    if (pressable || onPress) {
      scale.value = withTiming(0.98, { duration: DURATIONS.fast });
    }
  };

  const handlePressOut = () => {
    if (pressable || onPress) {
      scale.value = withSpring(1, SPRING_CONFIGS.gentle);
    }
  };

  const variantStyle = getVariantStyle(variant);

  // If pressable or has onPress, use AnimatedPressable
  if (pressable || onPress) {
    return (
      <AnimatedPressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={[styles.base, variantStyle, style, animatedStyle]}
        {...props}
      >
        {children}
      </AnimatedPressable>
    );
  }

  // Otherwise, use a simple View
  return (
    <View style={[styles.base, variantStyle, style]} {...props}>
      {children}
    </View>
  );
};

const getVariantStyle = (variant) => {
  const variants = {
    elevated: {
      backgroundColor: COLORS.surface,
      ...SHADOWS.sm,
    },
    outlined: {
      backgroundColor: COLORS.surface,
      borderWidth: 1,
      borderColor: COLORS.border,
    },
    flat: {
      backgroundColor: COLORS.neutral[100],
    },
    transparent: {
      backgroundColor: 'transparent',
    },
  };

  return variants[variant] || variants.elevated;
};

// Sub-components for card sections
export const CardHeader = ({ children, style }) => (
  <View style={[styles.header, style]}>{children}</View>
);

export const CardContent = ({ children, style }) => (
  <View style={[styles.content, style]}>{children}</View>
);

export const CardFooter = ({ children, style }) => (
  <View style={[styles.footer, style]}>{children}</View>
);

const styles = StyleSheet.create({
  base: {
    borderRadius: RADIUS.lg,
    padding: SPACING[4],
    overflow: 'hidden',
  },
  header: {
    marginBottom: SPACING[3],
  },
  content: {
    // Default content styling
  },
  footer: {
    marginTop: SPACING[3],
    paddingTop: SPACING[3],
    borderTopWidth: 1,
    borderTopColor: COLORS.divider,
  },
});

export default Card;
