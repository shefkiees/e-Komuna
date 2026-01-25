// components/ui/Text.js
// Typography component with preset styles

import React from 'react';
import { Text as RNText, StyleSheet } from 'react-native';
import { COLORS, TYPOGRAPHY, TEXT_STYLES } from '../../constants/theme';

/**
 * Text component with typography presets
 *
 * @param {string} variant - Typography variant: 'hero' | 'title' | 'subtitle' | 'bodyLarge' | 'body' | 'bodySmall' | 'label' | 'labelSmall' | 'caption'
 * @param {string} color - Custom color override
 * @param {string} weight - Font weight override: 'normal' | 'medium' | 'semibold' | 'bold'
 * @param {boolean} center - Center align text
 * @param {number} numberOfLines - Limit number of lines
 * @param {object} style - Additional styles
 */
const Text = ({
  children,
  variant = 'body',
  color,
  weight,
  center,
  numberOfLines,
  style,
  ...props
}) => {
  const variantStyle = TEXT_STYLES[variant] || TEXT_STYLES.body;

  const computedStyle = [
    variantStyle,
    color && { color },
    weight && { fontWeight: TYPOGRAPHY.fontWeight[weight] },
    center && styles.center,
    style,
  ];

  return (
    <RNText
      style={computedStyle}
      numberOfLines={numberOfLines}
      {...props}
    >
      {children}
    </RNText>
  );
};

// Convenience components for common text types
export const Title = (props) => <Text variant="title" {...props} />;
export const Subtitle = (props) => <Text variant="subtitle" {...props} />;
export const Body = (props) => <Text variant="body" {...props} />;
export const Caption = (props) => <Text variant="caption" {...props} />;
export const Label = (props) => <Text variant="label" {...props} />;

const styles = StyleSheet.create({
  center: {
    textAlign: 'center',
  },
});

export default Text;
