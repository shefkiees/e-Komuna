// components/feedback/Modal.js
// Bottom sheet modal component with animations

import React, { useEffect } from 'react';
import {
  StyleSheet,
  View,
  Modal as RNModal,
  Pressable,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  runOnJS,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, RADIUS, SHADOWS } from '../../constants/theme';
import { DURATIONS, EASINGS, SPRING_CONFIGS } from '../../constants/animations';
import Text from '../ui/Text';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

/**
 * Bottom sheet modal component
 *
 * @param {boolean} visible - Modal visibility
 * @param {function} onClose - Close handler
 * @param {string} title - Modal title
 * @param {string} subtitle - Modal subtitle
 * @param {boolean} showClose - Show close button
 * @param {boolean} showHandle - Show drag handle
 * @param {string} size - Modal size: 'sm' | 'md' | 'lg' | 'full'
 * @param {boolean} dismissOnBackdrop - Close on backdrop press
 * @param {React.ReactNode} children - Modal content
 * @param {React.ReactNode} footer - Footer content
 * @param {object} style - Additional content styles
 */
const Modal = ({
  visible,
  onClose,
  title,
  subtitle,
  showClose = true,
  showHandle = true,
  size = 'md',
  dismissOnBackdrop = true,
  children,
  footer,
  style,
}) => {
  const insets = useSafeAreaInsets();
  const translateY = useSharedValue(SCREEN_HEIGHT);
  const backdropOpacity = useSharedValue(0);

  const sizeConfig = getSizeConfig(size);

  useEffect(() => {
    if (visible) {
      backdropOpacity.value = withTiming(1, { duration: DURATIONS.normal, easing: EASINGS.decelerate });
      translateY.value = withSpring(0, SPRING_CONFIGS.default);
    } else {
      backdropOpacity.value = withTiming(0, { duration: DURATIONS.fast, easing: EASINGS.accelerate });
      translateY.value = withTiming(SCREEN_HEIGHT, { duration: DURATIONS.normal, easing: EASINGS.accelerate });
    }
  }, [visible]);

  const animatedBackdropStyle = useAnimatedStyle(() => ({
    opacity: backdropOpacity.value,
  }));

  const animatedContentStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  const handleBackdropPress = () => {
    if (dismissOnBackdrop && onClose) {
      onClose();
    }
  };

  return (
    <RNModal
      visible={visible}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.keyboardView}
      >
        <View style={styles.container}>
          {/* Backdrop */}
          <Animated.View style={[styles.backdrop, animatedBackdropStyle]}>
            <Pressable style={styles.backdropPress} onPress={handleBackdropPress} />
          </Animated.View>

          {/* Content */}
          <Animated.View
            style={[
              styles.content,
              sizeConfig.content,
              { paddingBottom: insets.bottom + SPACING[4] },
              animatedContentStyle,
            ]}
          >
            {/* Handle */}
            {showHandle && (
              <View style={styles.handleContainer}>
                <View style={styles.handle} />
              </View>
            )}

            {/* Header */}
            {(title || showClose) && (
              <View style={styles.header}>
                <View style={styles.titleContainer}>
                  {title && (
                    <Text variant="subtitle" numberOfLines={1}>
                      {title}
                    </Text>
                  )}
                  {subtitle && (
                    <Text
                      variant="bodySmall"
                      color={COLORS.neutral[500]}
                      numberOfLines={2}
                      style={styles.subtitle}
                    >
                      {subtitle}
                    </Text>
                  )}
                </View>
                {showClose && (
                  <Pressable onPress={onClose} style={styles.closeButton}>
                    <Ionicons name="close" size={24} color={COLORS.neutral[500]} />
                  </Pressable>
                )}
              </View>
            )}

            {/* Body */}
            <View style={[styles.body, style]}>
              {children}
            </View>

            {/* Footer */}
            {footer && (
              <View style={styles.footer}>
                {footer}
              </View>
            )}
          </Animated.View>
        </View>
      </KeyboardAvoidingView>
    </RNModal>
  );
};

const getSizeConfig = (size) => {
  const configs = {
    sm: {
      content: {
        maxHeight: SCREEN_HEIGHT * 0.35,
      },
    },
    md: {
      content: {
        maxHeight: SCREEN_HEIGHT * 0.5,
      },
    },
    lg: {
      content: {
        maxHeight: SCREEN_HEIGHT * 0.75,
      },
    },
    full: {
      content: {
        maxHeight: SCREEN_HEIGHT * 0.9,
      },
    },
  };

  return configs[size] || configs.md;
};

// Confirmation modal variant
export const ConfirmModal = ({
  visible,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = 'Konfirmo',
  cancelLabel = 'Anulo',
  destructive = false,
}) => {
  const Button = require('../ui/Button').default;

  return (
    <Modal
      visible={visible}
      onClose={onClose}
      title={title}
      size="sm"
      showHandle={false}
      footer={
        <View style={styles.confirmFooter}>
          <Button
            variant="secondary"
            label={cancelLabel}
            onPress={onClose}
            style={styles.confirmButton}
          />
          <Button
            variant={destructive ? 'danger' : 'primary'}
            label={confirmLabel}
            onPress={onConfirm}
            style={styles.confirmButton}
          />
        </View>
      }
    >
      {message && (
        <Text variant="body" color={COLORS.neutral[600]} center>
          {message}
        </Text>
      )}
    </Modal>
  );
};

// Alert modal variant (single button)
export const AlertModal = ({
  visible,
  onClose,
  title,
  message,
  buttonLabel = 'OK',
  variant = 'info', // 'success' | 'warning' | 'error' | 'info'
}) => {
  const Button = require('../ui/Button').default;

  const icons = {
    success: { name: 'checkmark-circle', color: COLORS.semantic.success },
    warning: { name: 'warning', color: COLORS.semantic.warning },
    error: { name: 'close-circle', color: COLORS.semantic.error },
    info: { name: 'information-circle', color: COLORS.semantic.info },
  };

  const iconConfig = icons[variant] || icons.info;

  return (
    <Modal
      visible={visible}
      onClose={onClose}
      size="sm"
      showHandle={false}
      showClose={false}
      dismissOnBackdrop={false}
    >
      <View style={styles.alertContent}>
        <Ionicons name={iconConfig.name} size={48} color={iconConfig.color} />
        {title && (
          <Text variant="subtitle" center style={styles.alertTitle}>
            {title}
          </Text>
        )}
        {message && (
          <Text variant="body" color={COLORS.neutral[600]} center>
            {message}
          </Text>
        )}
        <Button
          variant="primary"
          label={buttonLabel}
          onPress={onClose}
          fullWidth
          style={styles.alertButton}
        />
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  keyboardView: {
    flex: 1,
  },
  container: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: COLORS.overlay,
  },
  backdropPress: {
    flex: 1,
  },
  content: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: RADIUS['2xl'],
    borderTopRightRadius: RADIUS['2xl'],
    ...SHADOWS.xl,
  },
  handleContainer: {
    alignItems: 'center',
    paddingVertical: SPACING[3],
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.neutral[300],
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING[5],
    paddingBottom: SPACING[3],
  },
  titleContainer: {
    flex: 1,
  },
  subtitle: {
    marginTop: SPACING[1],
  },
  closeButton: {
    padding: SPACING[2],
    marginTop: -SPACING[2],
    marginRight: -SPACING[2],
  },
  body: {
    paddingHorizontal: SPACING[5],
    paddingBottom: SPACING[4],
  },
  footer: {
    paddingHorizontal: SPACING[5],
    paddingTop: SPACING[3],
    borderTopWidth: 1,
    borderTopColor: COLORS.divider,
  },
  // Confirm modal styles
  confirmFooter: {
    flexDirection: 'row',
    gap: SPACING[3],
  },
  confirmButton: {
    flex: 1,
  },
  // Alert modal styles
  alertContent: {
    alignItems: 'center',
    paddingVertical: SPACING[4],
  },
  alertTitle: {
    marginTop: SPACING[4],
    marginBottom: SPACING[2],
  },
  alertButton: {
    marginTop: SPACING[5],
  },
});

export default Modal;
