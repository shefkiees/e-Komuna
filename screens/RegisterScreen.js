// screens/RegisterScreen.js
// Redesigned Register Screen - Minimalistic, Modern, Professional

import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
  ScrollView,
  Pressable,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withDelay,
  interpolate,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../contexts/AuthContext';
import { COLORS, SPACING, RADIUS } from '../constants/theme';
import { SPRING_CONFIGS } from '../constants/animations';
import Text from '../components/ui/Text';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Card from '../components/ui/Card';
import { BackButton } from '../components/navigation';

export default function RegisterScreen({ navigation }) {
  const { sendSignupOtp } = useAuth();

  // Form state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Animations
  const headerProgress = useSharedValue(0);
  const formProgress = useSharedValue(0);
  const footerProgress = useSharedValue(0);

  useEffect(() => {
    headerProgress.value = withDelay(100, withSpring(1, SPRING_CONFIGS.gentle));
    formProgress.value = withDelay(250, withSpring(1, SPRING_CONFIGS.gentle));
    footerProgress.value = withDelay(400, withSpring(1, SPRING_CONFIGS.gentle));
  }, []);

  const headerAnimatedStyle = useAnimatedStyle(() => ({
    opacity: headerProgress.value,
    transform: [
      { translateY: interpolate(headerProgress.value, [0, 1], [-20, 0]) },
    ],
  }));

  const formAnimatedStyle = useAnimatedStyle(() => ({
    opacity: formProgress.value,
    transform: [
      { translateY: interpolate(formProgress.value, [0, 1], [30, 0]) },
    ],
  }));

  const footerAnimatedStyle = useAnimatedStyle(() => ({
    opacity: footerProgress.value,
  }));

  // Validation
  const isValidEmail = (value) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(value);
  };

  const showError = (message) => {
    setError(message);
    setTimeout(() => setError(''), 4000);
  };

  const handleRegister = async () => {
    Keyboard.dismiss();

    if (!email.trim()) {
      showError('Ju lutem shkruani email adresen.');
      return;
    }

    if (!isValidEmail(email)) {
      showError('Ju lutem shkruani nje email te vlefshme.');
      return;
    }

    if (password.length < 6) {
      showError('Fjalekalimi duhet te kete se paku 6 karaktere.');
      return;
    }

    if (password !== confirmPassword) {
      showError('Fjalekalimet nuk perputhen.');
      return;
    }

    try {
      setLoading(true);
      setError('');
      await sendSignupOtp(email.trim(), password);
      // Navigate to OTP verification
      navigation.navigate('OtpVerification', {
        email: email.trim(),
        password: password,
        type: 'signup',
      });
    } catch (err) {
      showError(err.message || 'Regjistrimi deshtoi. Provoni perseri.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <View style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />

        <SafeAreaView style={styles.safeArea}>
          {/* Header */}
          <Animated.View style={[styles.header, headerAnimatedStyle]}>
            <BackButton onPress={() => navigation.goBack()} />
          </Animated.View>

          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.keyboardView}
          >
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.scrollContent}
              keyboardShouldPersistTaps="handled"
            >
              <Animated.View style={[styles.formWrapper, formAnimatedStyle]}>
                {/* Title Section */}
                <View style={styles.titleSection}>
                  <View style={styles.iconContainer}>
                    <Ionicons name="person-add" size={32} color={COLORS.accent} />
                  </View>
                  <Text variant="title" style={styles.title}>
                    Krijo Llogari
                  </Text>
                  <Text variant="body" color={COLORS.neutral[500]} center>
                    Plotesoni te dhenat per t'u regjistruar
                  </Text>
                </View>

                {/* Error Message */}
                {error !== '' && (
                  <View style={styles.errorContainer}>
                    <Ionicons name="alert-circle" size={20} color={COLORS.semantic.error} />
                    <Text variant="bodySmall" color={COLORS.semantic.error} style={styles.errorText}>
                      {error}
                    </Text>
                  </View>
                )}

                {/* Form Card */}
                <Card variant="flat" style={styles.formCard}>
                  <Input
                    label="Email Adresa"
                    placeholder="emri@shembull.com"
                    value={email}
                    onChangeText={setEmail}
                    leftIcon="mail-outline"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                  />

                  <Input
                    label="Fjalekalimi"
                    placeholder="Se paku 6 karaktere"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry
                    leftIcon="lock-closed-outline"
                    hint="Duhet te kete se paku 6 karaktere"
                  />

                  <Input
                    label="Konfirmo Fjalekalimin"
                    placeholder="Perseriteni fjalekalimin"
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    secureTextEntry
                    leftIcon="shield-checkmark-outline"
                    error={confirmPassword && password !== confirmPassword ? 'Fjalekalimet nuk perputhen' : null}
                  />

                  {/* Register Button */}
                  <Button
                    variant="primary"
                    label="Regjistrohu"
                    icon="arrow-forward"
                    iconPosition="right"
                    size="lg"
                    fullWidth
                    loading={loading}
                    disabled={loading}
                    onPress={handleRegister}
                    style={styles.registerButton}
                  />

                  {/* Terms Notice */}
                  <Text variant="caption" color={COLORS.neutral[400]} center style={styles.termsText}>
                    Duke u regjistruar, pranoni{' '}
                    <Text variant="caption" color={COLORS.accent}>
                      Kushtet e Perdorimit
                    </Text>
                    {' '}dhe{' '}
                    <Text variant="caption" color={COLORS.accent}>
                      Politiken e Privatesise
                    </Text>
                  </Text>
                </Card>
              </Animated.View>
            </ScrollView>
          </KeyboardAvoidingView>

          {/* Footer */}
          <Animated.View style={[styles.footer, footerAnimatedStyle]}>
            <Text variant="body" color={COLORS.neutral[500]}>
              Keni llogari?{' '}
            </Text>
            <Pressable onPress={() => navigation.navigate('Login')}>
              <Text variant="body" color={COLORS.accent} weight="semibold">
                Identifikohuni
              </Text>
            </Pressable>
          </Animated.View>
        </SafeAreaView>
      </View>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  safeArea: {
    flex: 1,
  },

  // Header
  header: {
    paddingHorizontal: SPACING[4],
    paddingTop: SPACING[2],
  },

  // Form
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: SPACING[5],
    paddingVertical: SPACING[4],
  },
  formWrapper: {
    // Wrapper for animation
  },
  titleSection: {
    alignItems: 'center',
    marginBottom: SPACING[6],
  },
  iconContainer: {
    width: 72,
    height: 72,
    borderRadius: RADIUS.xl,
    backgroundColor: COLORS.neutral[100],
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING[4],
  },
  title: {
    marginBottom: SPACING[2],
  },

  // Error
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.semantic.errorLight,
    padding: SPACING[3],
    borderRadius: RADIUS.md,
    marginBottom: SPACING[4],
    gap: SPACING[2],
  },
  errorText: {
    flex: 1,
  },

  // Form Card
  formCard: {
    padding: SPACING[5],
    borderRadius: RADIUS.xl,
  },
  registerButton: {
    marginTop: SPACING[2],
  },
  termsText: {
    marginTop: SPACING[4],
    lineHeight: 18,
  },

  // Footer
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: SPACING[5],
  },
});
