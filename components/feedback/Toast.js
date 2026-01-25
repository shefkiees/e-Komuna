// components/feedback/Toast.js
// Toast notification component with animations

import React, { useEffect, useCallback, createContext, useContext, useState } from 'react';
import { View, StyleSheet, Pressable, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  runOnJS,
  interpolate,
  Extrapolate,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, SPACING, RADIUS, SHADOWS } from '../../constants/theme';
import { SPRING_CONFIGS, DURATIONS } from '../../constants/animations';
import Text from '../ui/Text';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const TOAST_CONFIG = {
  success: {
    icon: 'checkmark-circle',
    backgroundColor: COLORS.semantic.success,
    iconColor: COLORS.white,
  },
  error: {
    icon: 'close-circle',
    backgroundColor: COLORS.semantic.error,
    iconColor: COLORS.white,
  },
  warning: {
    icon: 'warning',
    backgroundColor: COLORS.semantic.warning,
    iconColor: COLORS.white,
  },
  info: {
    icon: 'information-circle',
    backgroundColor: COLORS.accent,
    iconColor: COLORS.white,
  },
};

// Toast Context
const ToastContext = createContext(null);

// Individual Toast component
function ToastItem({
  id,
  type = 'info',
  message,
  description,
  duration = 3000,
  onDismiss,
  position = 'top',
}) {
  const insets = useSafeAreaInsets();
  const progress = useSharedValue(0);
  const translateX = useSharedValue(0);

  const config = TOAST_CONFIG[type] || TOAST_CONFIG.info;

  const dismiss = useCallback(() => {
    progress.value = withTiming(0, { duration: DURATIONS.normal }, (finished) => {
      if (finished && onDismiss) {
        runOnJS(onDismiss)(id);
      }
    });
  }, [id, onDismiss]);

  useEffect(() => {
    // Enter animation
    progress.value = withSpring(1, SPRING_CONFIGS.gentle);

    // Auto dismiss
    if (duration > 0) {
      const timer = setTimeout(() => {
        dismiss();
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [duration, dismiss]);

  const animatedStyle = useAnimatedStyle(() => {
    const translateY = interpolate(
      progress.value,
      [0, 1],
      [position === 'top' ? -100 : 100, 0],
      Extrapolate.CLAMP
    );

    return {
      opacity: progress.value,
      transform: [
        { translateY },
        { translateX: translateX.value },
        { scale: interpolate(progress.value, [0, 1], [0.9, 1]) },
      ],
    };
  });

  const handleSwipe = (direction) => {
    translateX.value = withTiming(direction * SCREEN_WIDTH, { duration: DURATIONS.normal });
    progress.value = withTiming(0, { duration: DURATIONS.normal }, (finished) => {
      if (finished && onDismiss) {
        runOnJS(onDismiss)(id);
      }
    });
  };

  return (
    <Animated.View
      style={[
        styles.toast,
        { backgroundColor: config.backgroundColor },
        position === 'top'
          ? { marginTop: insets.top + SPACING[2] }
          : { marginBottom: insets.bottom + SPACING[2] },
        animatedStyle,
      ]}
    >
      <Pressable
        style={styles.toastContent}
        onPress={dismiss}
        onLongPress={() => handleSwipe(1)}
      >
        <View style={styles.iconContainer}>
          <Ionicons name={config.icon} size={24} color={config.iconColor} />
        </View>
        <View style={styles.textContainer}>
          <Text variant="body" weight="semibold" color={COLORS.white} numberOfLines={2}>
            {message}
          </Text>
          {description && (
            <Text variant="bodySmall" color={COLORS.white} style={styles.description} numberOfLines={2}>
              {description}
            </Text>
          )}
        </View>
        <Pressable onPress={dismiss} hitSlop={10}>
          <Ionicons name="close" size={20} color={COLORS.white} style={styles.closeIcon} />
        </Pressable>
      </Pressable>
    </Animated.View>
  );
}

// Toast Container/Manager component
export function ToastContainer({ toasts = [], onDismiss, position = 'top' }) {
  if (toasts.length === 0) return null;

  return (
    <View
      style={[
        styles.container,
        position === 'top' ? styles.containerTop : styles.containerBottom,
      ]}
      pointerEvents="box-none"
    >
      {toasts.map((toast) => (
        <ToastItem
          key={toast.id}
          {...toast}
          position={position}
          onDismiss={onDismiss}
        />
      ))}
    </View>
  );
}

// Toast Provider for app-wide toast management
export function ToastProvider({ children, position = 'top' }) {
  const [toasts, setToasts] = useState([]);

  const show = useCallback(({ type = 'info', message, description, duration = 3000 }) => {
    const id = Date.now().toString();
    setToasts((prev) => [...prev, { id, type, message, description, duration }]);
    return id;
  }, []);

  const success = useCallback((message, description) => {
    return show({ type: 'success', message, description });
  }, [show]);

  const error = useCallback((message, description) => {
    return show({ type: 'error', message, description });
  }, [show]);

  const warning = useCallback((message, description) => {
    return show({ type: 'warning', message, description });
  }, [show]);

  const info = useCallback((message, description) => {
    return show({ type: 'info', message, description });
  }, [show]);

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const dismissAll = useCallback(() => {
    setToasts([]);
  }, []);

  return (
    <ToastContext.Provider value={{ show, success, error, warning, info, dismiss, dismissAll }}>
      {children}
      <ToastContainer toasts={toasts} onDismiss={dismiss} position={position} />
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 0,
    right: 0,
    zIndex: 9999,
    alignItems: 'center',
    paddingHorizontal: SPACING[4],
  },
  containerTop: {
    top: 0,
  },
  containerBottom: {
    bottom: 0,
  },

  toast: {
    width: '100%',
    maxWidth: 400,
    borderRadius: RADIUS.lg,
    marginBottom: SPACING[2],
    ...SHADOWS.lg,
  },

  toastContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING[4],
    gap: SPACING[3],
  },

  iconContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  textContainer: {
    flex: 1,
  },

  description: {
    marginTop: SPACING[1],
    opacity: 0.9,
  },

  closeIcon: {
    opacity: 0.8,
  },
});

export default ToastItem;
