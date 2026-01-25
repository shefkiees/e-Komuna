// components/ui/Input.js
// Input component with states and animations

import React, { useState, useRef, useImperativeHandle, forwardRef } from 'react';
import { StyleSheet, View, TextInput, Pressable } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, TYPOGRAPHY, SPACING, RADIUS, LAYOUT } from '../../constants/theme';
import { DURATIONS, EASINGS } from '../../constants/animations';
import Text from './Text';

const AnimatedView = Animated.View;

/**
 * Input component with label, error, and icon support
 *
 * @param {string} label - Input label
 * @param {string} placeholder - Placeholder text
 * @param {string} value - Input value
 * @param {function} onChangeText - Change handler
 * @param {string} error - Error message
 * @param {string} hint - Hint text below input
 * @param {string} leftIcon - Ionicons icon name for left side
 * @param {string} rightIcon - Ionicons icon name for right side
 * @param {function} onRightIconPress - Right icon press handler
 * @param {boolean} secureTextEntry - Password input
 * @param {boolean} multiline - Enable multiline
 * @param {number} numberOfLines - Number of lines for multiline
 * @param {boolean} disabled - Disable input
 * @param {object} style - Additional container styles
 * @param {object} inputStyle - Additional input styles
 */
const Input = forwardRef(({
  label,
  placeholder,
  value,
  onChangeText,
  error,
  hint,
  leftIcon,
  rightIcon,
  onRightIconPress,
  secureTextEntry = false,
  multiline = false,
  numberOfLines = 1,
  disabled = false,
  style,
  inputStyle,
  ...props
}, ref) => {
  const [isFocused, setIsFocused] = useState(false);
  const [isSecureVisible, setIsSecureVisible] = useState(!secureTextEntry);
  const inputRef = useRef(null);

  useImperativeHandle(ref, () => inputRef.current);

  const borderColor = useSharedValue(COLORS.transparent);

  const animatedContainerStyle = useAnimatedStyle(() => ({
    borderColor: borderColor.value,
  }));

  const handleFocus = () => {
    setIsFocused(true);
    borderColor.value = withTiming(
      error ? COLORS.semantic.error : COLORS.accent,
      { duration: DURATIONS.fast, easing: EASINGS.standard }
    );
  };

  const handleBlur = () => {
    setIsFocused(false);
    borderColor.value = withTiming(
      error ? COLORS.semantic.error : COLORS.transparent,
      { duration: DURATIONS.fast, easing: EASINGS.standard }
    );
  };

  const toggleSecureVisibility = () => {
    setIsSecureVisible(!isSecureVisible);
  };

  const getContainerStyle = () => {
    if (error) return styles.inputContainerError;
    if (disabled) return styles.inputContainerDisabled;
    return styles.inputContainer;
  };

  return (
    <View style={[styles.container, style]}>
      {label && (
        <Text variant="label" style={styles.label}>
          {label}
        </Text>
      )}

      <AnimatedView
        style={[
          styles.inputWrapper,
          getContainerStyle(),
          multiline && styles.inputMultiline,
          animatedContainerStyle,
        ]}
      >
        {leftIcon && (
          <Ionicons
            name={leftIcon}
            size={20}
            color={isFocused ? COLORS.accent : COLORS.neutral[400]}
            style={styles.leftIcon}
          />
        )}

        <TextInput
          ref={inputRef}
          style={[
            styles.input,
            leftIcon && styles.inputWithLeftIcon,
            (rightIcon || secureTextEntry) && styles.inputWithRightIcon,
            multiline && styles.inputTextMultiline,
            inputStyle,
          ]}
          placeholder={placeholder}
          placeholderTextColor={COLORS.neutral[400]}
          value={value}
          onChangeText={onChangeText}
          onFocus={handleFocus}
          onBlur={handleBlur}
          secureTextEntry={secureTextEntry && !isSecureVisible}
          multiline={multiline}
          numberOfLines={numberOfLines}
          editable={!disabled}
          textAlignVertical={multiline ? 'top' : 'center'}
          {...props}
        />

        {secureTextEntry && (
          <Pressable onPress={toggleSecureVisibility} style={styles.rightIcon}>
            <Ionicons
              name={isSecureVisible ? 'eye-off-outline' : 'eye-outline'}
              size={20}
              color={COLORS.neutral[400]}
            />
          </Pressable>
        )}

        {rightIcon && !secureTextEntry && (
          <Pressable
            onPress={onRightIconPress}
            style={styles.rightIcon}
            disabled={!onRightIconPress}
          >
            <Ionicons
              name={rightIcon}
              size={20}
              color={COLORS.neutral[400]}
            />
          </Pressable>
        )}
      </AnimatedView>

      {(error || hint) && (
        <Text
          variant="caption"
          color={error ? COLORS.semantic.error : COLORS.neutral[500]}
          style={styles.helperText}
        >
          {error || hint}
        </Text>
      )}
    </View>
  );
});

// Specialized variants
export const SearchInput = (props) => (
  <Input
    leftIcon="search-outline"
    placeholder="Kerko..."
    {...props}
  />
);

export const PasswordInput = (props) => (
  <Input
    leftIcon="lock-closed-outline"
    secureTextEntry
    placeholder="Fjalekalimi"
    {...props}
  />
);

export const TextArea = (props) => (
  <Input
    multiline
    numberOfLines={4}
    {...props}
  />
);

const styles = StyleSheet.create({
  container: {
    marginBottom: SPACING[4],
  },
  label: {
    marginBottom: SPACING[2],
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
  },
  inputContainer: {
    backgroundColor: COLORS.neutral[100],
    borderColor: COLORS.transparent,
  },
  inputContainerError: {
    backgroundColor: COLORS.semantic.errorLight,
    borderColor: COLORS.semantic.error,
  },
  inputContainerDisabled: {
    backgroundColor: COLORS.neutral[200],
    borderColor: COLORS.transparent,
  },
  inputMultiline: {
    minHeight: 100,
    alignItems: 'flex-start',
    paddingVertical: SPACING[3],
  },
  input: {
    flex: 1,
    height: LAYOUT.inputHeight,
    paddingHorizontal: SPACING[4],
    fontSize: TYPOGRAPHY.fontSize.base,
    color: COLORS.text,
  },
  inputWithLeftIcon: {
    paddingLeft: SPACING[1],
  },
  inputWithRightIcon: {
    paddingRight: SPACING[1],
  },
  inputTextMultiline: {
    height: 'auto',
    minHeight: 80,
    paddingTop: 0,
  },
  leftIcon: {
    marginLeft: SPACING[4],
  },
  rightIcon: {
    padding: SPACING[3],
  },
  helperText: {
    marginTop: SPACING[1],
    marginLeft: SPACING[1],
  },
});

export default Input;
