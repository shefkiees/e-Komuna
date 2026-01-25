// components/feedback/LoadingOverlay.js
// Full-screen loading overlay with animation

import React, { useEffect } from 'react';
import { View, StyleSheet, Modal, ActivityIndicator } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  withRepeat,
  interpolate,
} from 'react-native-reanimated';
import { COLORS, SPACING, RADIUS, TYPOGRAPHY } from '../../constants/theme';
import { SPRING_CONFIGS, DURATIONS } from '../../constants/animations';
import Text from '../ui/Text';

export default function LoadingOverlay({
  visible = false,
  message = 'Duke ngarkuar...',
  transparent = false,
  spinnerSize = 'large',
  showSpinner = true,
}) {
  const opacity = useSharedValue(0);
  const scale = useSharedValue(0.9);

  useEffect(() => {
    if (visible) {
      opacity.value = withTiming(1, { duration: DURATIONS.normal });
      scale.value = withSpring(1, SPRING_CONFIGS.gentle);
    } else {
      opacity.value = withTiming(0, { duration: DURATIONS.fast });
      scale.value = withTiming(0.9, { duration: DURATIONS.fast });
    }
  }, [visible]);

  const overlayStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  const contentStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  if (!visible) return null;

  return (
    <Modal
      transparent
      visible={visible}
      animationType="none"
      statusBarTranslucent
    >
      <Animated.View
        style={[
          styles.overlay,
          transparent && styles.transparentOverlay,
          overlayStyle,
        ]}
      >
        <Animated.View style={[styles.content, contentStyle]}>
          {showSpinner && (
            <View style={styles.spinnerContainer}>
              <ActivityIndicator
                size={spinnerSize}
                color={COLORS.accent}
              />
            </View>
          )}
          {message && (
            <Text
              variant="body"
              color={COLORS.neutral[600]}
              center
              style={styles.message}
            >
              {message}
            </Text>
          )}
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}

// Inline loading component (non-modal)
export function InlineLoading({
  message = 'Duke ngarkuar...',
  size = 'small',
  style,
}) {
  const pulse = useSharedValue(0);

  useEffect(() => {
    pulse.value = withRepeat(
      withTiming(1, { duration: 1000 }),
      -1,
      true
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: interpolate(pulse.value, [0, 1], [0.5, 1]),
  }));

  return (
    <Animated.View style={[styles.inlineContainer, animatedStyle, style]}>
      <ActivityIndicator size={size} color={COLORS.accent} />
      {message && (
        <Text variant="bodySmall" color={COLORS.neutral[500]} style={styles.inlineMessage}>
          {message}
        </Text>
      )}
    </Animated.View>
  );
}

// Button loading state
export function ButtonLoading({ color = COLORS.white, size = 'small' }) {
  return (
    <ActivityIndicator size={size} color={color} />
  );
}

// Refresh indicator
export function RefreshIndicator({ refreshing, color = COLORS.accent }) {
  const rotation = useSharedValue(0);

  useEffect(() => {
    if (refreshing) {
      rotation.value = withRepeat(
        withTiming(360, { duration: 1000 }),
        -1,
        false
      );
    } else {
      rotation.value = withTiming(0, { duration: DURATIONS.fast });
    }
  }, [refreshing]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
    opacity: refreshing ? 1 : 0,
  }));

  return (
    <Animated.View style={[styles.refreshContainer, animatedStyle]}>
      <ActivityIndicator size="small" color={color} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  transparentOverlay: {
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  content: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.xl,
    padding: SPACING[6],
    alignItems: 'center',
    minWidth: 150,
    shadowColor: COLORS.neutral[900],
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
  },
  spinnerContainer: {
    marginBottom: SPACING[3],
  },
  message: {
    maxWidth: 200,
  },

  // Inline
  inlineContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING[4],
    gap: SPACING[3],
  },
  inlineMessage: {
    marginLeft: SPACING[2],
  },

  // Refresh
  refreshContainer: {
    position: 'absolute',
    top: SPACING[4],
    alignSelf: 'center',
  },
});
