// components/navigation/Header.js
// Unified header component for screens

import React from 'react';
import { StyleSheet, View, StatusBar, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, SPACING, LAYOUT } from '../../constants/theme';
import Text from '../ui/Text';
import BackButton from './BackButton';

/**
 * Header component for screen navigation
 *
 * @param {string} title - Header title
 * @param {string} subtitle - Optional subtitle below title
 * @param {boolean} showBack - Show back button
 * @param {function} onBack - Custom back handler
 * @param {React.ReactNode} leftComponent - Custom left component
 * @param {React.ReactNode} rightComponent - Custom right component (usually actions)
 * @param {string} variant - Header variant: 'default' | 'transparent' | 'large'
 * @param {boolean} border - Show bottom border
 * @param {object} style - Additional styles
 */
const Header = ({
  title,
  subtitle,
  showBack = false,
  onBack,
  leftComponent,
  rightComponent,
  variant = 'default',
  border = false,
  style,
}) => {
  const insets = useSafeAreaInsets();

  const variantStyles = getVariantStyles(variant);

  // Calculate top padding for safe area
  const paddingTop = Platform.OS === 'ios' ? insets.top : StatusBar.currentHeight || SPACING[6];

  return (
    <View
      style={[
        styles.container,
        variantStyles.container,
        { paddingTop },
        border && styles.border,
        style,
      ]}
    >
      <StatusBar
        barStyle={variant === 'transparent' ? 'light-content' : 'dark-content'}
        backgroundColor="transparent"
        translucent
      />

      <View style={styles.content}>
        {/* Left Section */}
        <View style={styles.leftSection}>
          {showBack && <BackButton onPress={onBack} />}
          {leftComponent}
        </View>

        {/* Title Section */}
        <View style={styles.titleSection}>
          {variant === 'large' ? (
            <View style={styles.largeTitleContainer}>
              <Text variant="title" numberOfLines={1}>
                {title}
              </Text>
              {subtitle && (
                <Text variant="bodySmall" color={COLORS.neutral[500]} numberOfLines={1}>
                  {subtitle}
                </Text>
              )}
            </View>
          ) : (
            <>
              <Text
                variant="subtitle"
                numberOfLines={1}
                style={styles.title}
              >
                {title}
              </Text>
              {subtitle && (
                <Text
                  variant="caption"
                  color={COLORS.neutral[500]}
                  numberOfLines={1}
                  style={styles.subtitle}
                >
                  {subtitle}
                </Text>
              )}
            </>
          )}
        </View>

        {/* Right Section */}
        <View style={styles.rightSection}>
          {rightComponent}
        </View>
      </View>
    </View>
  );
};

const getVariantStyles = (variant) => {
  const variants = {
    default: {
      container: {
        backgroundColor: COLORS.background,
      },
    },
    transparent: {
      container: {
        backgroundColor: 'transparent',
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 10,
      },
    },
    large: {
      container: {
        backgroundColor: COLORS.background,
        minHeight: LAYOUT.headerHeight + SPACING[8],
      },
    },
  };

  return variants[variant] || variants.default;
};

// Large header variant (for main screens)
export const LargeHeader = ({
  title,
  subtitle,
  rightComponent,
  style,
}) => {
  const insets = useSafeAreaInsets();
  const paddingTop = Platform.OS === 'ios' ? insets.top : StatusBar.currentHeight || SPACING[6];

  return (
    <View style={[styles.largeContainer, { paddingTop }, style]}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor="transparent"
        translucent
      />
      <View style={styles.largeContent}>
        <View style={styles.largeTitleWrapper}>
          <Text variant="hero" numberOfLines={2}>
            {title}
          </Text>
          {subtitle && (
            <Text
              variant="body"
              color={COLORS.neutral[500]}
              style={styles.largeSubtitle}
            >
              {subtitle}
            </Text>
          )}
        </View>
        {rightComponent && (
          <View style={styles.largeRight}>
            {rightComponent}
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: LAYOUT.screenPadding,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    height: LAYOUT.headerHeight,
  },
  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
    minWidth: 48,
  },
  titleSection: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING[2],
  },
  title: {
    textAlign: 'center',
  },
  subtitle: {
    textAlign: 'center',
    marginTop: 2,
  },
  rightSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    minWidth: 48,
  },
  border: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.divider,
  },
  largeTitleContainer: {
    alignItems: 'flex-start',
    width: '100%',
  },
  // Large header styles
  largeContainer: {
    backgroundColor: COLORS.background,
    paddingHorizontal: LAYOUT.screenPadding,
    paddingBottom: SPACING[4],
  },
  largeContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingTop: SPACING[4],
  },
  largeTitleWrapper: {
    flex: 1,
  },
  largeSubtitle: {
    marginTop: SPACING[1],
  },
  largeRight: {
    marginLeft: SPACING[4],
  },
});

export default Header;
