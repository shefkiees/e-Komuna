// components/ui/Button.js
// Button component with variants and animations

import React from 'react';
import { StyleSheet, Pressable, ActivityIndicator } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, TYPOGRAPHY, SPACING, RADIUS, LAYOUT } from '../../constants/theme';
import { DURATIONS, SPRING_CONFIGS } from '../../constants/animations';
import Text from './Text';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/**
 * Button component with variants and press animation
 *
 * @param {string} variant - Button variant: 'primary' | 'secondary' | 'ghost' | 'danger'
 * @param {string} size - Button size: 'sm' | 'md' | 'lg'
 * @param {string} label - Button text
 * @param {string} icon - Ionicons icon name
 * @param {string} iconPosition - Icon position: 'left' | 'right'
 * @param {boolean} loading - Show loading indicator
 * @param {boolean} disabled - Disable button
 * @param {boolean} fullWidth - Expand to full width
 * @param {function} onPress - Press handler
 * @param {object} style - Additional styles
 */
const Button = ({
  variant = 'primary',
  size = 'md',
  label,
  icon,
  iconPosition = 'left',
  loading = false,
  disabled = false,
  fullWidth = false,
  onPress,
  style,
  ...props
}) => {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withTiming(0.97, { duration: DURATIONS.fast });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, SPRING_CONFIGS.gentle);
  };

  const variantStyles = getVariantStyles(variant, disabled);
  const sizeStyles = getSizeStyles(size);
  const iconSize = getIconSize(size);

  const isDisabled = disabled || loading;

  const renderContent = () => {
    if (loading) {
      return (
        <ActivityIndicator
          size="small"
          color={variantStyles.textColor}
        />
      );
    }

    return (
      <>
        {icon && iconPosition === 'left' && (
          <Ionicons
            name={icon}
            size={iconSize}
            color={variantStyles.textColor}
            style={styles.iconLeft}
          />
        )}
        {label && (
          <Text
            variant="label"
            color={variantStyles.textColor}
            weight="semibold"
            style={sizeStyles.text}
          >
            {label}
          </Text>
        )}
        {icon && iconPosition === 'right' && (
          <Ionicons
            name={icon}
            size={iconSize}
            color={variantStyles.textColor}
            style={styles.iconRight}
          />
        )}
      </>
    );
  };

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={isDisabled}
      style={[
        styles.base,
        variantStyles.container,
        sizeStyles.container,
        fullWidth && styles.fullWidth,
        style,
        animatedStyle,
      ]}
      {...props}
    >
      {renderContent()}
    </AnimatedPressable>
  );
};

const getVariantStyles = (variant, disabled) => {
  const opacity = disabled ? 0.5 : 1;

  const variants = {
    primary: {
      container: {
        backgroundColor: COLORS.accent,
        opacity,
      },
      textColor: COLORS.white,
    },
    secondary: {
      container: {
        backgroundColor: COLORS.neutral[100],
        opacity,
      },
      textColor: COLORS.neutral[700],
    },
    ghost: {
      container: {
        backgroundColor: 'transparent',
        opacity,
      },
      textColor: COLORS.accent,
    },
    danger: {
      container: {
        backgroundColor: COLORS.semantic.error,
        opacity,
      },
      textColor: COLORS.white,
    },
    outline: {
      container: {
        backgroundColor: 'transparent',
        borderWidth: 1,
        borderColor: COLORS.border,
        opacity,
      },
      textColor: COLORS.neutral[700],
    },
  };

  return variants[variant] || variants.primary;
};

const getSizeStyles = (size) => {
  const sizes = {
    sm: {
      container: {
        height: 36,
        paddingHorizontal: SPACING[3],
        borderRadius: RADIUS.md,
      },
      text: {
        fontSize: TYPOGRAPHY.fontSize.sm,
      },
    },
    md: {
      container: {
        height: LAYOUT.buttonHeight,
        paddingHorizontal: SPACING[5],
        borderRadius: RADIUS.md,
      },
      text: {
        fontSize: TYPOGRAPHY.fontSize.base,
      },
    },
    lg: {
      container: {
        height: 56,
        paddingHorizontal: SPACING[6],
        borderRadius: RADIUS.lg,
      },
      text: {
        fontSize: TYPOGRAPHY.fontSize.lg,
      },
    },
  };

  return sizes[size] || sizes.md;
};

const getIconSize = (size) => {
  const sizes = { sm: 16, md: 20, lg: 24 };
  return sizes[size] || 20;
};

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullWidth: {
    width: '100%',
  },
  iconLeft: {
    marginRight: SPACING[2],
  },
  iconRight: {
    marginLeft: SPACING[2],
  },
});

export default Button;
