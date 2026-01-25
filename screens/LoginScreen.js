// screens/LoginScreen.js
// Redesigned Login Screen - Minimalistic, Modern, Professional with Borders

import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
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
import { COLORS, SPACING, RADIUS, SHADOWS } from '../constants/theme';
import { SPRING_CONFIGS } from '../constants/animations';
import Text from '../components/ui/Text';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Card from '../components/ui/Card';
import { BackButton } from '../components/navigation';

export default function LoginScreen({ navigation }) {
  const { login } = useAuth();

  // Form state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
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

  const handleLogin = async () => {
    Keyboard.dismiss();

    if (!email.trim()) {
      showError('Ju lutem shkruani email adresen.');
      return;
    }

    if (!isValidEmail(email)) {
      showError('Ju lutem shkruani një email të vlefshme.');
      return;
    }

    if (password.length < 6) {
      showError('Fjalekalimi duhet të ketë së paku 6 karaktere.');
      return;
    }

    try {
      setLoading(true);
      setError('');
      await login(email.trim(), password);
    } catch (err) {
      showError(err.message || 'Identifikimi dështoi. Provoni përsëri.');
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
            <BackButton onPress={() => navigation.navigate('Landing')} />
          </Animated.View>

          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.keyboardView}
          >
            <Animated.View style={[styles.formWrapper, formAnimatedStyle]}>
              {/* Title Section */}
              <View style={styles.titleSection}>
                <View style={styles.iconContainer}>
                  <Ionicons name="person" size={32} color={COLORS.accent} />
                </View>
                <Text variant="title" style={styles.title}>
                  Mirësevini
                </Text>
                <Text variant="body" color={COLORS.neutral[500]} center style={styles.subtitle}>
                  Identifikohuni për të hyrë në e-Komuna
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

              {/* Form Card - BORDER ADDED HERE */}
              <Card variant="elevated" style={styles.formCard}>
                <Input
                  label="Email Adresa"
                  placeholder="emri@shembull.com"
                  value={email}
                  onChangeText={setEmail}
                  leftIcon="mail-outline"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  error={error && !isValidEmail(email) && email ? 'Email jo i vlefshme' : null}
                // Optional: Add styling to input if your component supports it
                // style={{ borderWidth: 1, borderColor: COLORS.neutral[200] }} 
                />

                <Input
                  label="Fjalekalimi"
                  placeholder="Shkruani fjalekalimin"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry
                  leftIcon="lock-closed-outline"
                />

                {/* Forgot Password */}
                <Pressable
                  style={styles.forgotButton}
                  onPress={() => navigation.navigate('ForgotPassword')}
                >
                  <Text variant="bodySmall" color={COLORS.neutral[500]} weight="medium">
                    Keni harruar fjalekalimin? <Text color={COLORS.accent} weight="bold">Kliko këtu</Text>
                  </Text>
                </Pressable>

                {/* Login Button */}
                <Button
                  variant="primary"
                  label="Hyni në llogari"
                  icon="arrow-forward"
                  iconPosition="right"
                  size="lg"
                  fullWidth
                  loading={loading}
                  disabled={loading}
                  onPress={handleLogin}
                  style={styles.loginButton} // Added specific style
                />
              </Card>
            </Animated.View>
          </KeyboardAvoidingView>

          {/* Footer */}
          <Animated.View style={[styles.footer, footerAnimatedStyle]}>
            <Text variant="body" color={COLORS.neutral[500]}>
              Nuk keni llogari?{' '}
            </Text>
            <Pressable onPress={() => navigation.navigate('Register')} style={styles.registerBtn}>
              <Text variant="body" color={COLORS.accent} weight="bold">
                Regjistrohu tani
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
    backgroundColor: COLORS.background || '#F8F9FA', // Fallback color
  },
  safeArea: {
    flex: 1,
  },

  // Header
  header: {
    paddingHorizontal: SPACING[4],
    paddingTop: SPACING[2],
    zIndex: 10,
  },

  // Form
  keyboardView: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: SPACING[5],
  },
  formWrapper: {
    width: '100%',
    maxWidth: 400, // Good for tablets
    alignSelf: 'center',
  },
  titleSection: {
    alignItems: 'center',
    marginBottom: SPACING[6],
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40, // Perfect circle
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING[4],
    // Border Styling
    borderWidth: 1,
    borderColor: COLORS.neutral[200] || '#E5E5E5',
    // Shadow Styling
    ...SHADOWS.small, // Assuming you have this, otherwise use shadowProps below
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  title: {
    marginBottom: SPACING[2],
    fontSize: 28, // Bigger title
    fontWeight: '700',
    color: COLORS.neutral[900],
  },
  subtitle: {
    maxWidth: '80%',
    lineHeight: 22,
  },

  // Error
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF2F2', // Very light red
    padding: SPACING[3],
    borderRadius: RADIUS.md,
    marginBottom: SPACING[4],
    gap: SPACING[2],
    borderWidth: 1,
    borderColor: '#FECACA', // Light red border
  },
  errorText: {
    flex: 1,
  },

  // Form Card Styling (THIS IS KEY FOR THE LOOK)
  formCard: {
    padding: SPACING[6],
    borderRadius: RADIUS.xl, // Bigger radius looks more modern
    backgroundColor: '#FFFFFF',
    // Border
    borderWidth: 1,
    borderColor: COLORS.neutral[200] || '#E5E5E5',
    // Shadow
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.08, // Soft shadow
    shadowRadius: 20,
    elevation: 5,
  },
  forgotButton: {
    alignSelf: 'center',
    paddingVertical: SPACING[3],
    marginBottom: SPACING[2],
    marginTop: SPACING[1],
  },
  loginButton: {
    marginTop: SPACING[2],
  },

  // Footer
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: SPACING[6],
    paddingBottom: Platform.OS === 'ios' ? SPACING[2] : SPACING[6],
  },
  registerBtn: {
    paddingHorizontal: SPACING[1],
  }
});