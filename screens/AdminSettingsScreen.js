import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
  Pressable,
  StatusBar,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withDelay,
  interpolate,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import Constants from 'expo-constants';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { COLORS, SPACING, RADIUS, LAYOUT } from '../constants/theme';
import { SPRING_CONFIGS } from '../constants/animations';
import Text from '../components/ui/Text';
import Card from '../components/ui/Card';
import Avatar from '../components/ui/Avatar';
import { BackButton, MenuItem } from '../components/navigation';

export default function AdminSettingsScreen({ navigation }) {
  const { user, logout } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  // Animations
  const headerProgress = useSharedValue(0);
  const profileProgress = useSharedValue(0);
  const contentProgress = useSharedValue(0);

  useEffect(() => {
    headerProgress.value = withDelay(100, withSpring(1, SPRING_CONFIGS.gentle));
    profileProgress.value = withDelay(200, withSpring(1, SPRING_CONFIGS.gentle));
    contentProgress.value = withDelay(300, withSpring(1, SPRING_CONFIGS.gentle));
  }, []);

  const headerAnimatedStyle = useAnimatedStyle(() => ({
    opacity: headerProgress.value,
    transform: [{ translateY: interpolate(headerProgress.value, [0, 1], [-20, 0]) }],
  }));

  const profileAnimatedStyle = useAnimatedStyle(() => ({
    opacity: profileProgress.value,
    transform: [{ scale: interpolate(profileProgress.value, [0, 1], [0.95, 1]) }],
  }));

  const contentAnimatedStyle = useAnimatedStyle(() => ({
    opacity: contentProgress.value,
    transform: [{ translateY: interpolate(contentProgress.value, [0, 1], [20, 0]) }],
  }));

  useFocusEffect(
    useCallback(() => {
      loadProfile();
    }, [])
  );

  const loadProfile = async () => {
    if (!user?.id) return;

    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (error) throw error;
      setProfile(data);
    } catch (error) {
      console.error('Error loading profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    Alert.alert(
      'Dilni nga Llogaria',
      'A jeni i sigurt qe doni te dilni?',
      [
        { text: 'Anulo', style: 'cancel' },
        {
          text: 'Dil',
          style: 'destructive',
          onPress: () => logout(),
        },
      ]
    );
  };

  const getFullName = () => {
    if (!profile) return 'Admin';
    return `${profile.first_name || ''} ${profile.last_name || ''}`.trim() || 'Admin';
  };

  const appVersion = Constants.expoConfig?.version || '1.0.0';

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
              <Ionicons name="settings" size={24} color={COLORS.accent} />
            </View>
            <View style={styles.headerText}>
              <Text variant="title">Cilesimet</Text>
              <Text variant="bodySmall" color={COLORS.neutral[500]}>
                Menaxhoni llogarine tuaj
              </Text>
            </View>
          </View>
        </Animated.View>

        {/* Profile Card */}
        <Animated.View style={profileAnimatedStyle}>
          <Card variant="elevated" style={styles.profileCard}>
            {loading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="small" color={COLORS.accent} />
              </View>
            ) : (
              <View style={styles.profileContent}>
                <Avatar name={getFullName()} size="lg" />
                <View style={styles.profileInfo}>
                  <Text variant="subtitle" weight="semibold">
                    {getFullName()}
                  </Text>
                  <Text variant="bodySmall" color={COLORS.neutral[500]}>
                    {user?.email}
                  </Text>
                  <View style={styles.roleBadge}>
                    <Ionicons name="shield-checkmark" size={12} color={COLORS.accent} />
                    <Text variant="caption" weight="bold" color={COLORS.accent}>
                      ADMINISTRATOR
                    </Text>
                  </View>
                </View>
              </View>
            )}
          </Card>
        </Animated.View>

        <Animated.View style={contentAnimatedStyle}>
          {/* Account Section */}
          <Text variant="label" color={COLORS.neutral[500]} style={styles.sectionTitle}>
            LLOGARIA
          </Text>

          <Card variant="outlined" style={styles.menuSection}>
            <MenuItem
              title="Profili Im"
              subtitle="Shiko dhe edito te dhenat personale"
              icon="person-outline"
              onPress={() => navigation.navigate('Profile')}
            />
            <MenuItem
              title="Ndrysho Fjalekalimin"
              subtitle="Perditeso fjalekalimin e llogarise"
              icon="lock-closed-outline"
              onPress={() => navigation.navigate('ChangePassword')}
            />
          </Card>

          {/* App Info Section */}
          <Text variant="label" color={COLORS.neutral[500]} style={styles.sectionTitle}>
            APLIKACIONI
          </Text>

          <Card variant="outlined" style={styles.menuSection}>
            <MenuItem
              title="Rreth Aplikacionit"
              subtitle={`Versioni ${appVersion}`}
              icon="information-circle-outline"
              showChevron={false}
              onPress={() => { }}
            />
            <MenuItem
              title="Politika e Privatësisë"
              icon="shield-outline"
              onPress={() => navigation.navigate('Privacy')}
            />
          </Card>

          {/* Logout Button */}
          <LogoutButton onPress={handleLogout} />

          {/* Footer */}
          <View style={styles.footer}>
            <Text variant="caption" color={COLORS.neutral[400]} center>
              e-Komuna Admin Panel
            </Text>
            <Text variant="caption" color={COLORS.neutral[300]} center>
              v{appVersion} • {new Date().getFullYear()}
            </Text>
          </View>
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}

// Logout button component
function LogoutButton({ onPress }) {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.logoutButton,
        pressed && { opacity: 0.8, transform: [{ scale: 0.98 }] },
      ]}
      onPress={onPress}
    >
      <Ionicons name="log-out-outline" size={20} color={COLORS.white} />
      <Text variant="body" weight="semibold" color={COLORS.white}>
        Dilni nga Llogaria
      </Text>
    </Pressable>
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
    padding: LAYOUT.screenPadding,
    paddingBottom: SPACING[10],
  },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: SPACING[2],
    paddingBottom: SPACING[4],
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

  // Profile Card
  profileCard: {
    marginBottom: SPACING[6],
  },
  loadingContainer: {
    padding: SPACING[4],
    alignItems: 'center',
  },
  profileContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING[4],
  },
  profileInfo: {
    flex: 1,
  },
  roleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING[1],
    backgroundColor: COLORS.neutral[100],
    paddingHorizontal: SPACING[2],
    paddingVertical: SPACING[1],
    borderRadius: RADIUS.sm,
    alignSelf: 'flex-start',
    marginTop: SPACING[2],
  },

  // Section
  sectionTitle: {
    marginBottom: SPACING[3],
    letterSpacing: 0.5,
  },

  // Menu Section
  menuSection: {
    marginBottom: SPACING[5],
    padding: 0,
    overflow: 'hidden',
  },

  // Logout Button
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING[2],
    backgroundColor: '#000000', 
    paddingVertical: SPACING[4],
    borderRadius: RADIUS.lg,
    marginBottom: SPACING[6],
  },

  // Footer
  footer: {
    alignItems: 'center',
    gap: SPACING[1],
  },
});