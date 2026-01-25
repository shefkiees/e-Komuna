// screens/ContactScreen.js
// Contact screen - Redesigned

import React, { useState, useEffect } from 'react';
import {
  View,
  TextInput,
  StyleSheet,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StatusBar,
  Linking,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withDelay,
  withTiming,
  interpolate,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../lib/supabase';
import { COLORS, SPACING, RADIUS, SHADOWS, LAYOUT, TYPOGRAPHY } from '../constants/theme';
import { SPRING_CONFIGS, DURATIONS } from '../constants/animations';
import Text from '../components/ui/Text';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import { BackButton, MenuItem } from '../components/navigation';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const DEPARTMENTS = [
  'Administrata',
  'Urbanizmi',
  'Kadastra',
  'Sherbime Publike',
  'Zyra e Kryetarit',
  'Inspekcioni',
];

const CONTACT_INFO = {
  phone: '+38338200400',
  phoneDisplay: '+383 38 200 400',
  address: 'Sheshi Adem Jashari, Nr. 1',
  mapQuery: 'Komuna+Vushtrri',
};

export default function ContactScreen() {
  const navigation = useNavigation();
  const [selectedDept, setSelectedDept] = useState(DEPARTMENTS[0]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  // Animations
  const headerProgress = useSharedValue(0);
  const contentProgress = useSharedValue(0);

  useEffect(() => {
    headerProgress.value = withDelay(100, withSpring(1, SPRING_CONFIGS.gentle));
    contentProgress.value = withDelay(200, withSpring(1, SPRING_CONFIGS.gentle));
  }, []);

  const headerAnimatedStyle = useAnimatedStyle(() => ({
    opacity: headerProgress.value,
    transform: [{ translateY: interpolate(headerProgress.value, [0, 1], [-20, 0]) }],
  }));

  const contentAnimatedStyle = useAnimatedStyle(() => ({
    opacity: contentProgress.value,
    transform: [{ translateY: interpolate(contentProgress.value, [0, 1], [20, 0]) }],
  }));

  const handleCall = () => {
    Linking.openURL(`tel:${CONTACT_INFO.phone}`);
  };

  const handleMap = () => {
    const url = Platform.select({
      ios: `maps:0,0?q=${CONTACT_INFO.mapQuery}`,
      android: `geo:0,0?q=${CONTACT_INFO.mapQuery}`,
    });
    Linking.openURL(url);
  };

  const isValidEmail = (v) => /\S+@\S+\.\S+/.test(v);

  const handleSubmit = async () => {
    if (!name.trim() || !email.trim() || !message.trim()) {
      return Alert.alert('Kujdes', 'Ju lutemi plotesoni fushat e zbrazeta.');
    }

    if (!isValidEmail(email)) {
      return Alert.alert('Gabim', 'Ju lutemi shkruani nje email valid.');
    }

    setLoading(true);

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (!user || userError) {
      Alert.alert('Gabim', 'Ju lutemi kycuni (Log In) per te derguar kerkese.');
      setLoading(false);
      return;
    }

    try {
      const { error } = await supabase.from('requests').insert([
        {
          user_id: user.id,
          title: `Kerkese per ${selectedDept}`,
          description: message,
          status: 'pending',
          is_read: false,
        },
      ]);

      if (error) throw error;

      Alert.alert(
        'U Dergua',
        `Kerkesa juaj per drejtorine "${selectedDept}" u regjistrua me sukses.`,
        [
          {
            text: 'Ne rregull',
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } catch (err) {
      console.log(err);
      Alert.alert('Gabim', 'Pati nje problem me dergimin. Provoni perseri.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header */}
          <Animated.View style={[styles.header, headerAnimatedStyle]}>
            <BackButton onPress={() => navigation.goBack()} />
            <View style={styles.headerContent}>
              <View style={styles.headerIcon}>
                <Ionicons name="call" size={24} color={COLORS.accent} />
              </View>
              <View style={styles.headerText}>
                <Text variant="title">Kontakt</Text>
                <Text variant="bodySmall" color={COLORS.neutral[500]}>
                  Zyra per informim te qytetareve
                </Text>
              </View>
            </View>
          </Animated.View>

          <Animated.View style={contentAnimatedStyle}>
            {/* Contact Info Card */}
            <Card variant="outlined" style={styles.infoCard}>
              <Pressable onPress={handleMap} style={styles.contactRow}>
                <View style={styles.contactIcon}>
                  <Ionicons name="location" size={20} color={COLORS.accent} />
                </View>
                <Text variant="body" style={styles.contactText}>
                  {CONTACT_INFO.address}
                </Text>
                <Ionicons name="chevron-forward" size={18} color={COLORS.neutral[400]} />
              </Pressable>

              <View style={styles.divider} />

              <Pressable onPress={handleCall} style={styles.contactRow}>
                <View style={styles.contactIcon}>
                  <Ionicons name="call" size={20} color={COLORS.accent} />
                </View>
                <Text variant="body" style={styles.contactText}>
                  {CONTACT_INFO.phoneDisplay}
                </Text>
                <View style={styles.callBadge}>
                  <Text variant="caption" color={COLORS.semantic.success} weight="semibold">
                    TELEFONO
                  </Text>
                </View>
              </Pressable>
            </Card>

            {/* Work Hours Card */}
            <Card variant="outlined" style={styles.hoursCard}>
              <View style={styles.hoursHeader}>
                <Ionicons name="time-outline" size={20} color={COLORS.accent} />
                <Text variant="label" style={styles.hoursTitle}>
                  ORARI I PUNES
                </Text>
              </View>

              <View style={styles.hoursRow}>
                <Text variant="body" color={COLORS.neutral[600]}>
                  Hene - Premte
                </Text>
                <Text variant="body" weight="semibold">
                  08:00 - 16:00
                </Text>
              </View>
              <View style={styles.hoursRow}>
                <Text variant="body" color={COLORS.neutral[600]}>
                  Pauza e drekes
                </Text>
                <Text variant="body" weight="semibold">
                  12:00 - 13:00
                </Text>
              </View>
              <View style={[styles.hoursRow, styles.lastRow]}>
                <Text variant="body" color={COLORS.semantic.error}>
                  Fundjava
                </Text>
                <Text variant="body" weight="semibold" color={COLORS.semantic.error}>
                  Mbyllur
                </Text>
              </View>
            </Card>

            {/* Form */}
            <Card variant="elevated" style={styles.formCard}>
              <Text variant="label" color={COLORS.neutral[600]} style={styles.sectionLabel}>
                DREJTUAR DEPARTAMENTIT
              </Text>

              <View style={styles.deptGrid}>
                {DEPARTMENTS.map((dept) => (
                  <DeptButton
                    key={dept}
                    label={dept}
                    selected={selectedDept === dept}
                    onPress={() => setSelectedDept(dept)}
                  />
                ))}
              </View>

              <Text variant="label" color={COLORS.neutral[600]} style={styles.inputLabel}>
                Emri dhe Mbiemri
              </Text>
              <TextInput
                style={styles.input}
                placeholder="Emri juaj"
                placeholderTextColor={COLORS.neutral[400]}
                value={name}
                onChangeText={setName}
              />

              <Text variant="label" color={COLORS.neutral[600]} style={styles.inputLabel}>
                Email
              </Text>
              <TextInput
                style={styles.input}
                placeholder="emri@gmail.com"
                placeholderTextColor={COLORS.neutral[400]}
                value={email}
                keyboardType="email-address"
                autoCapitalize="none"
                onChangeText={setEmail}
              />

              <Text variant="label" color={COLORS.neutral[600]} style={styles.inputLabel}>
                Mesazhi
              </Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Shkruani kerkesen tuaj..."
                placeholderTextColor={COLORS.neutral[400]}
                multiline
                textAlignVertical="top"
                value={message}
                onChangeText={setMessage}
              />

              <Button
                title="Dergo Kerkesen"
                icon="send"
                onPress={handleSubmit}
                loading={loading}
                style={styles.submitButton}
              />



            </Card>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// Department button component
function DeptButton({ label, selected, onPress }) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withTiming(0.95, { duration: DURATIONS.fast });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, SPRING_CONFIGS.gentle);
  };

  return (
    <AnimatedPressable
      style={[styles.deptItem, selected && styles.deptItemActive, animatedStyle]}
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
    >
      <Text
        variant="bodySmall"
        weight={selected ? 'semibold' : 'regular'}
        color={selected ? COLORS.accent : COLORS.neutral[600]}
        center
      >
        {label}
      </Text>
      {selected && (
        <View style={styles.checkIcon}>
          <Ionicons name="checkmark-circle" size={16} color={COLORS.accent} />
        </View>
      )}
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: SPACING[10],
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: LAYOUT.screenPadding,
    paddingTop: SPACING[2],
    paddingBottom: SPACING[3],
    gap: SPACING[3],
  },
  headerContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING[3],
  },
  headerIcon: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.neutral[100],
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerText: {
    flex: 1,
  },
  infoCard: {
    marginHorizontal: LAYOUT.screenPadding,
    marginBottom: SPACING[3],
    padding: 0,
    overflow: 'hidden',
  },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING[4],
    gap: SPACING[3],
  },
  contactIcon: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.neutral[100],
    alignItems: 'center',
    justifyContent: 'center',
  },
  contactText: {
    flex: 1,
  },
  callBadge: {
    backgroundColor: COLORS.semantic.success + '15',
    paddingHorizontal: SPACING[2],
    paddingVertical: SPACING[1],
    borderRadius: RADIUS.sm,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.divider,
    marginHorizontal: SPACING[4],
  },
  hoursCard: {
    marginHorizontal: LAYOUT.screenPadding,
    marginBottom: SPACING[4],
  },
  hoursHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING[2],
    marginBottom: SPACING[3],
  },
  hoursTitle: {
    letterSpacing: 0.5,
  },
  hoursRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: SPACING[2],
    borderBottomWidth: 1,
    borderBottomColor: COLORS.divider,
  },
  lastRow: {
    borderBottomWidth: 0,
  },
  formCard: {
    marginHorizontal: LAYOUT.screenPadding,
    padding: SPACING[5],
  },
  sectionLabel: {
    marginBottom: SPACING[3],
    letterSpacing: 0.5,
  },
  deptGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING[2],
    marginBottom: SPACING[5],
  },
  deptItem: {
    width: '48%',
    paddingVertical: SPACING[3],
    paddingHorizontal: SPACING[3],
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.neutral[200],
    backgroundColor: COLORS.neutral[50],
    position: 'relative',
  },
  deptItemActive: {
    backgroundColor: COLORS.neutral[100],
    borderColor: COLORS.accent,
  },
  checkIcon: {
    position: 'absolute',
    top: SPACING[1],
    right: SPACING[1],
  },
  inputLabel: {
    marginBottom: SPACING[2],
  },
  input: {
    backgroundColor: COLORS.neutral[50],
    borderWidth: 1,
    borderColor: COLORS.neutral[200],
    borderRadius: RADIUS.md,
    padding: SPACING[4],
    fontSize: TYPOGRAPHY.fontSize.base,
    color: COLORS.text,
    marginBottom: SPACING[4],
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  submitButton: {
    marginTop: SPACING[2],
  },
});
