// components/ui/Badge.js
// Badge component for status indicators, tags, and labels

import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, TYPOGRAPHY, SPACING, RADIUS } from '../../constants/theme';
import Text from './Text';

/**
 * Badge component for status indicators and labels
 *
 * @param {string} label - Badge text
 * @param {string} variant - Badge variant: 'default' | 'success' | 'warning' | 'error' | 'info'
 * @param {string} size - Badge size: 'sm' | 'md' | 'lg'
 * @param {string} icon - Ionicons icon name
 * @param {string} backgroundColor - Custom background color
 * @param {string} textColor - Custom text color
 * @param {boolean} pill - Use pill shape (fully rounded)
 * @param {object} style - Additional styles
 */
const Badge = ({
  label,
  variant = 'default',
  size = 'md',
  icon,
  backgroundColor,
  textColor,
  pill = false,
  style,
  ...props
}) => {
  const variantStyles = getVariantStyles(variant);
  const sizeStyles = getSizeStyles(size);

  const bgColor = backgroundColor || variantStyles.backgroundColor;
  const txtColor = textColor || variantStyles.textColor;

  return (
    <View
      style={[
        styles.base,
        sizeStyles.container,
        { backgroundColor: bgColor },
        pill && styles.pill,
        style,
      ]}
      {...props}
    >
      {icon && (
        <Ionicons
          name={icon}
          size={sizeStyles.iconSize}
          color={txtColor}
          style={styles.icon}
        />
      )}
      <Text
        variant={size === 'sm' ? 'caption' : 'labelSmall'}
        color={txtColor}
        weight="semibold"
        style={sizeStyles.text}
      >
        {label}
      </Text>
    </View>
  );
};

const getVariantStyles = (variant) => {
  const variants = {
    default: {
      backgroundColor: COLORS.neutral[100],
      textColor: COLORS.neutral[700],
    },
    success: {
      backgroundColor: COLORS.semantic.successLight,
      textColor: COLORS.semantic.successDark,
    },
    warning: {
      backgroundColor: COLORS.semantic.warningLight,
      textColor: COLORS.semantic.warningDark,
    },
    error: {
      backgroundColor: COLORS.semantic.errorLight,
      textColor: COLORS.semantic.errorDark,
    },
    info: {
      backgroundColor: COLORS.semantic.infoLight,
      textColor: COLORS.semantic.infoDark,
    },
    accent: {
      backgroundColor: COLORS.accent,
      textColor: COLORS.white,
    },
  };

  return variants[variant] || variants.default;
};

const getSizeStyles = (size) => {
  const sizes = {
    sm: {
      container: {
        paddingHorizontal: SPACING[2],
        paddingVertical: SPACING[1],
        borderRadius: RADIUS.sm,
      },
      iconSize: 10,
      text: {
        fontSize: 9,
        letterSpacing: 0.3,
      },
    },
    md: {
      container: {
        paddingHorizontal: SPACING[3],
        paddingVertical: SPACING[1] + 2,
        borderRadius: RADIUS.md,
      },
      iconSize: 12,
      text: {
        fontSize: TYPOGRAPHY.fontSize.xs,
      },
    },
    lg: {
      container: {
        paddingHorizontal: SPACING[4],
        paddingVertical: SPACING[2],
        borderRadius: RADIUS.md,
      },
      iconSize: 14,
      text: {
        fontSize: TYPOGRAPHY.fontSize.sm,
      },
    },
  };

  return sizes[size] || sizes.md;
};

// Status badge using STATUS_CONFIG
export const StatusBadge = ({ status, config, size = 'md' }) => {
  if (!config || !config[status]) {
    return <Badge label={status} variant="default" size={size} />;
  }

  const statusConfig = config[status];

  return (
    <Badge
      label={statusConfig.label}
      icon={statusConfig.icon}
      backgroundColor={statusConfig.bg}
      textColor={statusConfig.text}
      size={size}
    />
  );
};

// Dot indicator badge (no text)
export const DotBadge = ({ variant = 'default', size = 8, style }) => {
  const variantStyles = getVariantStyles(variant);

  return (
    <View
      style={[
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: variantStyles.textColor,
        },
        style,
      ]}
    />
  );
};

// Count badge (for notifications)
export const CountBadge = ({ count, max = 99, style }) => {
  const displayCount = count > max ? `${max}+` : count.toString();

  if (count <= 0) return null;

  return (
    <View style={[styles.countBadge, style]}>
      <Text variant="caption" color={COLORS.white} weight="bold">
        {displayCount}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
  },
  pill: {
    borderRadius: RADIUS.full,
  },
  icon: {
    marginRight: SPACING[1],
  },
  countBadge: {
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: COLORS.semantic.error,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING[1],
  },
});

export default Badge;
