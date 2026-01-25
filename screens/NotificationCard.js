// screens/NotificationCard.js
// Notification/Announcement card component - Redesigned

import React from 'react';
import { StyleSheet, Pressable } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
} from 'react-native-reanimated';
import { COLORS, SPACING, RADIUS, SHADOWS } from '../constants/theme';
import { DURATIONS, SPRING_CONFIGS } from '../constants/animations';
import Text from '../components/ui/Text';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export default function NotificationCard({ title, subtitle, color, onPress }) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withTiming(0.98, { duration: DURATIONS.fast });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, SPRING_CONFIGS.gentle);
  };

  // Determine text color based on background brightness
  const getTextColor = (bgColor) => {
    // For light pastel colors, use dark text
    return COLORS.neutral[800];
  };

  const textColor = getTextColor(color);

  return (
    <AnimatedPressable
      style={[styles.card, { backgroundColor: color || COLORS.neutral[100] }, animatedStyle]}
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={!onPress}
    >
      <Text
        variant="body"
        weight="semibold"
        color={textColor}
        numberOfLines={2}
        style={styles.title}
      >
        {title}
      </Text>
      {subtitle && (
        <Text
          variant="bodySmall"
          color={COLORS.neutral[600]}
          numberOfLines={3}
        >
          {subtitle}
        </Text>
      )}
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 260,
    borderRadius: RADIUS.lg,
    padding: SPACING[4],
    marginRight: SPACING[3],
    ...SHADOWS.sm,
  },
  title: {
    marginBottom: SPACING[2],
  },
});
