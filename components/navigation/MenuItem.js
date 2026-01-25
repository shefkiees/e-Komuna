// components/navigation/MenuItem.js
// Menu item component for navigation lists and settings

import React from 'react';
import { StyleSheet, View, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, RADIUS, SHADOWS } from '../../constants/theme';
import Text from '../ui/Text';
import Badge, { CountBadge } from '../ui/Badge';

/**
 * MenuItem component for navigation lists
 *
 * @param {string} title - Menu item title
 * @param {string} subtitle - Optional subtitle/description
 * @param {string} icon - Ionicons icon name
 * @param {string} iconColor - Custom icon color
 * @param {string} iconBgColor - Icon background color
 * @param {function} onPress - Press handler
 * @param {boolean} showChevron - Show right chevron
 * @param {React.ReactNode} rightComponent - Custom right component
 * @param {number} badge - Badge count to display
 * @param {string} badgeVariant - Badge variant
 * @param {string} variant - Menu item variant: 'default' | 'card' | 'flat'
 * @param {boolean} destructive - Destructive action style (red)
 * @param {boolean} disabled - Disable menu item
 * @param {object} style - Additional styles
 */
const MenuItem = ({
  title,
  subtitle,
  icon,
  iconColor,
  iconBgColor,
  onPress,
  showChevron = true,
  rightComponent,
  badge,
  badgeVariant,
  variant = 'default',
  destructive = false,
  disabled = false,
  style,
}) => {
  const variantStyles = getVariantStyles(variant);
  const textColor = destructive ? COLORS.semantic.error : COLORS.neutral[700];
  const finalIconColor = iconColor || (destructive ? COLORS.semantic.error : COLORS.accent);

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.container,
        variantStyles,
        disabled && styles.disabled,
        pressed && !disabled && styles.pressed,
        style,
      ]}
    >
      {/* Left Icon */}
      {icon && (
        <View
          style={[
            styles.iconContainer,
            iconBgColor && { backgroundColor: iconBgColor },
          ]}
        >
          <Ionicons name={icon} size={22} color={finalIconColor} />
        </View>
      )}

      {/* Content */}
      <View style={styles.content}>
        <Text
          variant="body"
          color={disabled ? COLORS.neutral[400] : textColor}
          weight="medium"
          numberOfLines={1}
        >
          {title}
        </Text>
        {subtitle && (
          <Text
            variant="caption"
            color={COLORS.neutral[400]}
            numberOfLines={1}
            style={styles.subtitle}
          >
            {subtitle}
          </Text>
        )}
      </View>

      {/* Right Section */}
      <View style={styles.rightSection}>
        {badge !== undefined && badge > 0 && (
          <CountBadge count={badge} style={styles.badge} />
        )}
        {badgeVariant && (
          <Badge variant={badgeVariant} label={badgeVariant} size="sm" />
        )}
        {rightComponent}
        {showChevron && (
          <Ionicons
            name="chevron-forward"
            size={20}
            color={COLORS.neutral[300]}
            style={styles.chevron}
          />
        )}
      </View>
    </Pressable>
  );
};

const getVariantStyles = (variant) => {
  const variants = {
    default: {
      backgroundColor: COLORS.surface,
      ...SHADOWS.sm,
    },
    card: {
      backgroundColor: COLORS.surface,
      borderWidth: 1,
      borderColor: COLORS.border,
    },
    flat: {
      backgroundColor: 'transparent',
    },
  };

  return variants[variant] || variants.default;
};

// Menu section header
export const MenuSection = ({ title, style }) => (
  <View style={[styles.sectionHeader, style]}>
    <Text variant="labelSmall" color={COLORS.neutral[500]}>
      {title}
    </Text>
  </View>
);

// Menu divider
export const MenuDivider = ({ style }) => (
  <View style={[styles.divider, style]} />
);

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING[4],
    borderRadius: RADIUS.lg,
    marginBottom: SPACING[2],
  },
  pressed: {
    opacity: 0.7,
    transform: [{ scale: 0.98 }],
  },
  disabled: {
    opacity: 0.5,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.neutral[100],
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING[3],
  },
  content: {
    flex: 1,
  },
  subtitle: {
    marginTop: 2,
  },
  rightSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  badge: {
    marginRight: SPACING[2],
  },
  chevron: {
    marginLeft: SPACING[2],
  },
  sectionHeader: {
    paddingHorizontal: SPACING[4],
    paddingVertical: SPACING[3],
    marginTop: SPACING[2],
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.divider,
    marginVertical: SPACING[2],
    marginHorizontal: SPACING[4],
  },
});

export default MenuItem;
