// screens/NotificationSettingsScreen.js
// Notification Settings - Manage notification preferences (Demo version with local state)

import React, { useEffect, useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Switch,
  StatusBar,
  Alert,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withDelay,
  interpolate,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, RADIUS, LAYOUT } from '../constants/theme';
import { SPRING_CONFIGS } from '../constants/animations';
import Text from '../components/ui/Text';
import Card from '../components/ui/Card';
import { BackButton } from '../components/navigation';

const DEFAULT_PREFERENCES = {
  push_notifications: true,
  email_notifications: true,
  request_updates: true,
  announcement_alerts: true,
};

export default function NotificationSettingsScreen({ navigation }) {
  const [preferences, setPreferences] = useState(DEFAULT_PREFERENCES);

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

  const updatePreference = (key, value) => {
    setPreferences((prev) => ({ ...prev, [key]: value }));
    // Show feedback for demo
    Alert.alert('Sukses', 'Cilesimet u ruajten me sukses');
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <Animated.View style={[styles.header, headerAnimatedStyle]}>
          <BackButton onPress={() => navigation.goBack()} />
          <View style={styles.headerContent}>
            <View style={styles.headerIcon}>
              <Ionicons name="notifications" size={24} color={COLORS.accent} />
            </View>
            <View style={styles.headerText}>
              <Text variant="title">Njoftimet</Text>
              <Text variant="bodySmall" color={COLORS.neutral[500]}>
                Menaxhoni cilesimet e njoftimeve
              </Text>
            </View>
          </View>
        </Animated.View>

        <Animated.View style={contentAnimatedStyle}>
          {/* Push Notifications Section */}
          <Text variant="label" color={COLORS.neutral[500]} style={styles.sectionLabel}>
            NJOFTIMET PUSH
          </Text>

          <Card variant="outlined" style={styles.settingsCard}>
            <SettingItem
              icon="phone-portrait-outline"
              title="Njoftimet Push"
              subtitle="Merrni njoftime ne pajisje"
              value={preferences.push_notifications}
              onValueChange={(value) => updatePreference('push_notifications', value)}
            />
          </Card>

          {/* Email Notifications Section */}
          <Text variant="label" color={COLORS.neutral[500]} style={styles.sectionLabel}>
            NJOFTIMET EMAIL
          </Text>

          <Card variant="outlined" style={styles.settingsCard}>
            <SettingItem
              icon="mail-outline"
              title="Njoftimet Email"
              subtitle="Merrni njoftime ne email"
              value={preferences.email_notifications}
              onValueChange={(value) => updatePreference('email_notifications', value)}
            />
          </Card>

          {/* Content Notifications Section */}
          <Text variant="label" color={COLORS.neutral[500]} style={styles.sectionLabel}>
            PERMBAJTJA E NJOFTIMEVE
          </Text>

          <Card variant="outlined" style={styles.settingsCard}>
            <SettingItem
              icon="document-text-outline"
              title="Perditesimet e Kerkesave"
              subtitle="Njoftohu kur statusi i kerkeses ndryshohet"
              value={preferences.request_updates}
              onValueChange={(value) => updatePreference('request_updates', value)}
              showDivider
            />
            <SettingItem
              icon="megaphone-outline"
              title="Njoftimet e Komunes"
              subtitle="Merrni njoftimin per postimet e reja"
              value={preferences.announcement_alerts}
              onValueChange={(value) => updatePreference('announcement_alerts', value)}
            />
          </Card>

          {/* Info Note */}
          <View style={styles.infoNote}>
            <Ionicons name="information-circle-outline" size={20} color={COLORS.neutral[400]} />
            <Text variant="caption" color={COLORS.neutral[500]} style={styles.infoText}>
              Cilesimet ruhen automatikisht. Mund te ndryshoni keto cilesime ne cdo kohe.
            </Text>
          </View>
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}

// Setting item component with switch
function SettingItem({ icon, title, subtitle, value, onValueChange, showDivider }) {
  return (
    <>
      <View style={styles.settingItem}>
        <View style={styles.settingIcon}>
          <Ionicons name={icon} size={22} color={COLORS.accent} />
        </View>
        <View style={styles.settingContent}>
          <Text variant="body" weight="semibold">
            {title}
          </Text>
          <Text variant="caption" color={COLORS.neutral[500]}>
            {subtitle}
          </Text>
        </View>
        <Switch
          value={value}
          onValueChange={onValueChange}
          trackColor={{
            false: COLORS.neutral[300],
            true: COLORS.accent + '60',
          }}
          thumbColor={value ? COLORS.accent : COLORS.neutral[100]}
          ios_backgroundColor={COLORS.neutral[300]}
        />
      </View>
      {showDivider && <View style={styles.divider} />}
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    overflow: 'hidden',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: SPACING[10],
  },

  // Header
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

  // Section
  sectionLabel: {
    marginHorizontal: LAYOUT.screenPadding,
    marginBottom: SPACING[3],
    marginTop: SPACING[4],
    letterSpacing: 0.5,
  },

  // Settings Card
  settingsCard: {
    marginHorizontal: LAYOUT.screenPadding,
    padding: 0,
    overflow: 'hidden',
  },

  // Setting Item
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING[4],
    gap: SPACING[3],
  },
  settingIcon: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.neutral[100],
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingContent: {
    flex: 1,
    gap: SPACING[1],
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.divider,
    marginHorizontal: SPACING[4],
  },

  // Info Note
  infoNote: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginHorizontal: LAYOUT.screenPadding,
    marginTop: SPACING[6],
    padding: SPACING[4],
    backgroundColor: COLORS.neutral[100],
    borderRadius: RADIUS.md,
    gap: SPACING[3],
  },
  infoText: {
    flex: 1,
    lineHeight: 18,
  },
});
