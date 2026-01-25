// components/navigation/BackButton.js
// Back navigation button component

import React from 'react';
import { StyleSheet, Pressable } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, RADIUS } from '../../constants/theme';

/**
 * Back button component with press animation
 *
 * @param {function} onPress - Custom press handler (defaults to navigation.goBack)
 * @param {string} icon - Custom icon (defaults to chevron-back)
 * @param {string} color - Icon color
 * @param {number} size - Icon size
 * @param {object} style - Additional styles
 */
const BackButton = ({
  onPress,
  icon = 'chevron-back',
  color = COLORS.neutral[800],
  size = 24,
  style,
}) => {
  const navigation = useNavigation();

  const handlePress = () => {
    if (onPress) {
      onPress();
    } else if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  return (
    <Pressable
      onPress={handlePress}
      style={({ pressed }) => [
        styles.container,
        pressed && styles.pressed,
        style,
      ]}
      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
    >
      <Ionicons name={icon} size={size} color={color} />
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.transparent,
  },
  pressed: {
    opacity: 0.7,
    transform: [{ scale: 0.9 }],
  },
});

export default BackButton;
