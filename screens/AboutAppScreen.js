// screens/AboutAppScreen.js
// About App - App information, terms, and privacy

import React, { useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Pressable,
  StatusBar,
  Linking,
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
import Constants from 'expo-constants';
import { COLORS, SPACING, RADIUS, LAYOUT } from '../constants/theme';
import { SPRING_CONFIGS } from '../constants/animations';
import Text from '../components/ui/Text';
import Card from '../components/ui/Card';
import { BackButton } from '../components/navigation';

// App info
const APP_INFO = {
  name: 'e-Komuna',
  version: Constants.expoConfig?.version || '1.0.0',
  buildNumber: Constants.expoConfig?.ios?.buildNumber || '1',
  developer: 'Komuna Kamenice',
  website: 'https://kk.rks-gov.net/kamenice/',
  termsUrl: 'https://kk.rks-gov.net/kamenice/terms',
  privacyUrl: 'https://kk.rks-gov.net/kamenice/privacy',
};

export default function AboutAppScreen({ navigation }) {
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

  const handleOpenUrl = (url) => {
    Linking.openURL(url).catch((err) => console.error('Error opening URL:', err));
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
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
              <Ionicons name="information-circle" size={24} color={COLORS.accent} />
            </View>
            <View style={styles.headerText}>
              <Text variant="title">Rreth Aplikacionit</Text>
              <Text variant="bodySmall" color={COLORS.neutral[500]}>
                Informacione dhe kushtet
              </Text>
            </View>
          </View>
        </Animated.View>

        <Animated.View style={contentAnimatedStyle}>
          {/* App Logo & Info */}
          <View style={styles.appInfoContainer}>
            <View style={styles.appLogoContainer}>
              <View style={styles.appLogo}>
                <Text style={styles.appLogoText}>e</Text>
              </View>
            </View>
            <Text variant="title" weight="bold" style={styles.appName}>
              {APP_INFO.name}
            </Text>
            <Text variant="bodySmall" color={COLORS.neutral[500]}>
              Platforma e Sherbimeve Komunale
            </Text>
            <View style={styles.versionBadge}>
              <Text variant="caption" color={COLORS.neutral[600]}>
                Versioni {APP_INFO.version}
              </Text>
            </View>
          </View>

          {/* App Info Section */}
          <Text variant="label" color={COLORS.neutral[500]} style={styles.sectionLabel}>
            INFORMACIONE
          </Text>

          <Card variant="outlined" style={styles.infoCard}>
            <InfoItem
              icon="code-slash-outline"
              label="Versioni"
              value={APP_INFO.version}
            />
            <View style={styles.divider} />
            <InfoItem
              icon="construct-outline"
              label="Build"
              value={APP_INFO.buildNumber}
            />
            <View style={styles.divider} />
            <InfoItem
              icon="business-outline"
              label="Zhvilluar nga"
              value={APP_INFO.developer}
            />
          </Card>

          {/* Legal Section */}
          <Text variant="label" color={COLORS.neutral[500]} style={styles.sectionLabel}>
            LIGJORE
          </Text>

          <Card variant="outlined" style={styles.legalCard}>
            <Pressable
              style={styles.legalItem}
              onPress={() => navigation.navigate('Privacy')}
            >
              <View style={styles.legalIcon}>
                <Ionicons name="document-text-outline" size={22} color={COLORS.accent} />
              </View>
              <View style={styles.legalContent}>
                <Text variant="body" weight="semibold">
                  Kushtet e Perdorimit
                </Text>
                <Text variant="caption" color={COLORS.neutral[500]}>
                  Lexoni kushtet e perdorimit te platformes
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={COLORS.neutral[400]} />
            </Pressable>

            <View style={styles.divider} />

            <Pressable
              style={styles.legalItem}
              onPress={() => navigation.navigate('Privacy')}
            >
              <View style={styles.legalIcon}>
                <Ionicons name="shield-checkmark-outline" size={22} color={COLORS.accent} />
              </View>
              <View style={styles.legalContent}>
                <Text variant="body" weight="semibold">
                  Politika e Privatesise
                </Text>
                <Text variant="caption" color={COLORS.neutral[500]}>
                  Si i mbrojme te dhenat tuaja
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={COLORS.neutral[400]} />
            </Pressable>
          </Card>

          {/* Links Section */}
          <Text variant="label" color={COLORS.neutral[500]} style={styles.sectionLabel}>
            LIDHJE
          </Text>

          <Card variant="outlined" style={styles.linksCard}>
            <Pressable
              style={styles.linkItem}
              onPress={() => handleOpenUrl(APP_INFO.website)}
            >
              <View style={styles.linkIcon}>
                <Ionicons name="globe-outline" size={22} color={COLORS.accent} />
              </View>
              <View style={styles.linkContent}>
                <Text variant="body" weight="semibold">
                  Website
                </Text>
                <Text variant="caption" color={COLORS.neutral[500]}>
                  Vizitoni faqen zyrtare te komunes
                </Text>
              </View>
              <Ionicons name="open-outline" size={18} color={COLORS.neutral[400]} />
            </Pressable>
          </Card>

          {/* Footer */}
          <View style={styles.footer}>
            <Text variant="caption" color={COLORS.neutral[400]} center>
              2024 {APP_INFO.developer}
            </Text>
            <Text variant="caption" color={COLORS.neutral[300]} center>
              Republika e Kosoves
            </Text>
          </View>
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}

// Info item component
function InfoItem({ icon, label, value }) {
  return (
    <View style={styles.infoItem}>
      <View style={styles.infoIcon}>
        <Ionicons name={icon} size={20} color={COLORS.accent} />
      </View>
      <Text variant="body" color={COLORS.neutral[600]} style={styles.infoLabel}>
        {label}
      </Text>
      <Text variant="body" weight="semibold" color={COLORS.neutral[800]}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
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

  // App Info
  appInfoContainer: {
    alignItems: 'center',
    paddingVertical: SPACING[8],
  },
  appLogoContainer: {
    marginBottom: SPACING[4],
  },
  appLogo: {
    width: 80,
    height: 80,
    borderRadius: RADIUS.xl,
    backgroundColor: COLORS.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  appLogoText: {
    fontSize: 40,
    fontWeight: '700',
    color: COLORS.white,
  },
  appName: {
    marginBottom: SPACING[1],
  },
  versionBadge: {
    marginTop: SPACING[3],
    paddingHorizontal: SPACING[4],
    paddingVertical: SPACING[2],
    backgroundColor: COLORS.neutral[100],
    borderRadius: RADIUS.full,
  },

  // Section
  sectionLabel: {
    marginHorizontal: LAYOUT.screenPadding,
    marginBottom: SPACING[3],
    marginTop: SPACING[2],
    letterSpacing: 0.5,
  },

  // Info Card
  infoCard: {
    marginHorizontal: LAYOUT.screenPadding,
    padding: 0,
    overflow: 'hidden',
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING[4],
    gap: SPACING[3],
  },
  infoIcon: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.neutral[100],
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoLabel: {
    flex: 1,
  },

  // Legal Card
  legalCard: {
    marginHorizontal: LAYOUT.screenPadding,
    padding: 0,
    overflow: 'hidden',
  },
  legalItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING[4],
    gap: SPACING[3],
  },
  legalIcon: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.neutral[100],
    alignItems: 'center',
    justifyContent: 'center',
  },
  legalContent: {
    flex: 1,
    gap: SPACING[1],
  },

  // Links Card
  linksCard: {
    marginHorizontal: LAYOUT.screenPadding,
    padding: 0,
    overflow: 'hidden',
  },
  linkItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING[4],
    gap: SPACING[3],
  },
  linkIcon: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.neutral[100],
    alignItems: 'center',
    justifyContent: 'center',
  },
  linkContent: {
    flex: 1,
    gap: SPACING[1],
  },

  // Divider
  divider: {
    height: 1,
    backgroundColor: COLORS.divider,
    marginHorizontal: SPACING[4],
  },

  // Footer
  footer: {
    marginTop: SPACING[8],
    alignItems: 'center',
    gap: SPACING[1],
  },
});
