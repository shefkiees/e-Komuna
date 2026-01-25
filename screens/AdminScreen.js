// screens/AdminScreen.js
// Admin Dashboard - Redesigned

import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  RefreshControl,
  ActivityIndicator,
  Pressable,
  StatusBar,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withDelay,
  withTiming,
  interpolate,
  FadeInDown,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../lib/supabase';
import { COLORS, SPACING, RADIUS, SHADOWS, LAYOUT } from '../constants/theme';
import { SPRING_CONFIGS, DURATIONS } from '../constants/animations';
import { DASHBOARD_STATS, ADMIN_MENU_ITEMS } from '../constants/adminTheme';
import Text from '../components/ui/Text';
import Card from '../components/ui/Card';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export default function AdminDashboard({ navigation }) {
  const [stats, setStats] = useState({
    requests: 0,
    users: 0,
    pending: 0,
    newFeedback: 0,
    pendingReports: 0,
    admins: 0,
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Animations
  const headerProgress = useSharedValue(0);
  const statsProgress = useSharedValue(0);
  const menuProgress = useSharedValue(0);

  useEffect(() => {
    headerProgress.value = withDelay(100, withSpring(1, SPRING_CONFIGS.gentle));
    statsProgress.value = withDelay(200, withSpring(1, SPRING_CONFIGS.gentle));
    menuProgress.value = withDelay(300, withSpring(1, SPRING_CONFIGS.gentle));
  }, []);

  const headerAnimatedStyle = useAnimatedStyle(() => ({
    opacity: headerProgress.value,
    transform: [{ translateY: interpolate(headerProgress.value, [0, 1], [-20, 0]) }],
  }));

  const statsAnimatedStyle = useAnimatedStyle(() => ({
    opacity: statsProgress.value,
    transform: [{ scale: interpolate(statsProgress.value, [0, 1], [0.95, 1]) }],
  }));

  const menuAnimatedStyle = useAnimatedStyle(() => ({
    opacity: menuProgress.value,
    transform: [{ translateY: interpolate(menuProgress.value, [0, 1], [20, 0]) }],
  }));

  // Reload data when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      loadDashboardData();
    }, [])
  );

  const loadDashboardData = async () => {
    if (!refreshing) setLoading(true);
    try {
      const [
        requestsResult,
        pendingRequestsResult,
        usersResult,
        adminsResult,
        newFeedbackResult,
        pendingReportsResult,
      ] = await Promise.all([
        supabase.from('requests').select('*', { count: 'exact', head: true }),
        supabase.from('requests').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
        supabase.from('profiles').select('*', { count: 'exact', head: true }),
        supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'admin'),
        supabase.from('feedback').select('*', { count: 'exact', head: true }).eq('status', 'new'),
        supabase.from('reports').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
      ]);

      setStats({
        requests: requestsResult.count || 0,
        pending: pendingRequestsResult.count || 0,
        users: usersResult.count || 0,
        admins: adminsResult.count || 0,
        newFeedback: newFeedbackResult.count || 0,
        pendingReports: pendingReportsResult.count || 0,
      });
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadDashboardData();
  };

  if (loading && !refreshing) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.accent} />
          <Text variant="body" color={COLORS.neutral[500]} style={styles.loadingText}>
            Duke ngarkuar...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={COLORS.accent}
            colors={[COLORS.accent]}
          />
        }
      >
        {/* Header */}
        <Animated.View style={[styles.header, headerAnimatedStyle]}>
          <View style={styles.headerLeft}>
            <View style={styles.headerIcon}>
              <Ionicons name="grid" size={24} color={COLORS.accent} />
            </View>
            <View>
              <Text variant="caption" color={COLORS.neutral[500]} style={styles.headerLabel}>
                PANELI I KONTROLLIT
              </Text>
              <Text variant="title">Miresevini, Admin</Text>
            </View>
          </View>
          <Pressable
            style={styles.settingsBtn}
            onPress={() => navigation.navigate('Settings')}
          >
            <Ionicons name="settings-outline" size={22} color={COLORS.neutral[600]} />
          </Pressable>
        </Animated.View>

        {/* Primary Stats */}
        <Animated.View style={[styles.statsSection, statsAnimatedStyle]}>
          <View style={styles.statsRow}>
            <StatBox
              title={DASHBOARD_STATS.users.label}
              value={stats.users}
              icon={DASHBOARD_STATS.users.icon}
              color={DASHBOARD_STATS.users.color}
            />
            <StatBox
              title={DASHBOARD_STATS.requests.label}
              value={stats.requests}
              icon={DASHBOARD_STATS.requests.icon}
              color={DASHBOARD_STATS.requests.color}
            />
            <StatBox
              title={DASHBOARD_STATS.pending.label}
              value={stats.pending}
              icon={DASHBOARD_STATS.pending.icon}
              color={DASHBOARD_STATS.pending.color}
            />
          </View>

          {/* Secondary Stats */}
          <View style={styles.secondaryStatsRow}>
            <SecondaryStatItem
              icon="chatbubble-ellipses"
              iconBg="#FEE2E2"
              iconColor="#DC2626"
              value={stats.newFeedback}
              label="Ankesa te Reja"
            />
            <SecondaryStatItem
              icon="warning"
              iconBg="#FEF3C7"
              iconColor="#D97706"
              value={stats.pendingReports}
              label="Raporte ne Pritje"
            />
            <SecondaryStatItem
              icon="shield-checkmark"
              iconBg="#DBEAFE"
              iconColor="#2563EB"
              value={stats.admins}
              label="Admine"
            />
          </View>
        </Animated.View>

        {/* Menu Section */}
        <Animated.View style={menuAnimatedStyle}>
          <Text variant="label" color={COLORS.neutral[500]} style={styles.sectionLabel}>
            MENAXHIMI
          </Text>

          <AdminMenuItem
            config={ADMIN_MENU_ITEMS.requests}
            badge={stats.pending}
            onPress={() => navigation.navigate('AdminRequests')}
            index={0}
          />
          <AdminMenuItem
            config={ADMIN_MENU_ITEMS.feedback}
            badge={stats.newFeedback}
            onPress={() => navigation.navigate('AdminFeedback')}
            index={1}
          />
          <AdminMenuItem
            config={ADMIN_MENU_ITEMS.reports}
            badge={stats.pendingReports}
            onPress={() => navigation.navigate('AdminReports')}
            index={2}
          />
          <AdminMenuItem
            config={ADMIN_MENU_ITEMS.users}
            onPress={() => navigation.navigate('AdminUsers')}
            index={3}
          />

          <Text variant="label" color={COLORS.neutral[500]} style={styles.sectionLabel}>
            PERMBAJTJA
          </Text>

          <AdminMenuItem
            config={ADMIN_MENU_ITEMS.announcements}
            onPress={() => navigation.navigate('PostAnnouncement')}
            index={4}
          />
          <AdminMenuItem
            config={ADMIN_MENU_ITEMS.logs}
            onPress={() => navigation.navigate('AdminLogs')}
            index={5}
          />
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}

// Stat box component
function StatBox({ title, value, icon, color }) {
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
      style={[styles.statBox, animatedStyle]}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
    >
      <View style={[styles.statIconCircle, { backgroundColor: color + '15' }]}>
        <Ionicons name={icon} size={20} color={color} />
      </View>
      <Text variant="subtitle" weight="bold" style={styles.statValue}>
        {value}
      </Text>
      <Text variant="caption" color={COLORS.neutral[500]}>
        {title}
      </Text>
    </AnimatedPressable>
  );
}

// Secondary stat item
function SecondaryStatItem({ icon, iconBg, iconColor, value, label }) {
  return (
    <View style={styles.secondaryStat}>
      <View style={[styles.secondaryIcon, { backgroundColor: iconBg }]}>
        <Ionicons name={icon} size={16} color={iconColor} />
      </View>
      <View>
        <Text variant="body" weight="bold">
          {value}
        </Text>
        <Text variant="caption" color={COLORS.neutral[500]} numberOfLines={1}>
          {label}
        </Text>
      </View>
    </View>
  );
}

// Admin menu item with animation
function AdminMenuItem({ config, badge, onPress, index }) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withTiming(0.98, { duration: DURATIONS.fast });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, SPRING_CONFIGS.gentle);
  };

  return (
    <Animated.View entering={FadeInDown.delay(index * 50).duration(300)}>
      <AnimatedPressable
        style={[styles.menuItem, animatedStyle]}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
      >
        <View style={styles.menuLeft}>
          <View style={[styles.menuIcon, { backgroundColor: config.iconBg }]}>
            <Ionicons name={config.icon} size={22} color={config.iconColor} />
          </View>
          <View style={styles.menuTextContainer}>
            <Text variant="body" weight="semibold">
              {config.title}
            </Text>
            <Text variant="caption" color={COLORS.neutral[500]}>
              {config.subtitle}
            </Text>
          </View>
        </View>
        <View style={styles.menuRight}>
          {badge > 0 && (
            <View style={styles.badge}>
              <Text variant="caption" weight="bold" color={COLORS.white}>
                {badge}
              </Text>
            </View>
          )}
          <Ionicons name="chevron-forward" size={18} color={COLORS.neutral[400]} />
        </View>
      </AnimatedPressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  // --- STRUKTURA BAZË ---
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA', // E bardhë "shkresash" (jo gri e thjeshtë)
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24, // Hapësirë më e gjerë anash (shumë premium)
    paddingTop: 32,
    paddingBottom: 60,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 12,
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: '#94A3B8',
  },

  // --- HEADER RADIKAL ---
  // Jo më ikona anash. Titulli është dominues.
  header: {
    marginBottom: 48, // Hapësirë masive pas headerit
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    paddingBottom: 24,
  },
  headerLeft: {
    flexDirection: 'column', // Ndryshim: Kolonë, jo rresht
    alignItems: 'flex-start',
    gap: 8,
  },
  headerIcon: {
    // E fshehim sfondin e ikonës për minimalizëm
    width: 40,
    height: 40,
    alignItems: 'flex-start', // Ikona majtas
    justifyContent: 'center',
    marginBottom: 8,
    backgroundColor: 'transparent', // Transparent
  },
  headerLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: '#64748B', // Slate 500
    textTransform: 'uppercase',
    letterSpacing: 2.5, // Hapësirë ekstreme për stil "Architect"
    marginBottom: 4,
  },
  // Titulli "Miresevini" bëhet gjigant
  headerTitle: {
    fontSize: 32,
    fontWeight: '300', // E hollë dhe elegante
    color: '#0F172A',
    letterSpacing: -0.5,
  },
  settingsBtn: {
    position: 'absolute', // E vendosim në cep absolutisht
    right: 0,
    top: 0,
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // --- STATS GRID (DATA STRIP) ---
  statsSection: {
    marginBottom: 40,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  // Karta Statistikash "Data Point"
  statBox: {
    backgroundColor: '#FFFFFF',
    width: '31%',
    // Heqim paddingun e tepërt
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 8, // Kënde më të mprehta
    alignItems: 'flex-start', // ALIGN LEFT - Kjo është çelësi i profesionalizmit
    borderWidth: 1,
    borderColor: '#E2E8F0',
    // Pa hije fare (Flat Design)
  },
  statIconCircle: {
    // E bëjmë të vogël dhe pa sfond të dukshëm
    width: 24,
    height: 24,
    alignItems: 'flex-start',
    justifyContent: 'center',
    marginBottom: 12, // Hapësirë midis ikonës dhe numrit
    backgroundColor: 'transparent', // E rëndësishme: transparent
  },
  statValue: {
    fontSize: 26, // Numër i madh
    fontWeight: '700',
    color: '#0F172A', // E zezë inchiostros
    marginBottom: 4,
    letterSpacing: -1, // Numrat të ngjeshur
  },
  statTitle: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '500',
  },

  // --- SECONDARY STATS (STATUS LOGS) ---
  secondaryStatsRow: {
    flexDirection: 'column', // I bëjmë listë vertikale për të lexuar më lehtë
    gap: 12,
  },
  secondaryStat: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    borderLeftWidth: 4, // Vijë akcenti majtas (si raportet financiare)
    borderLeftColor: '#CBD5E1', // Default, ndryshon dinamikisht nëse do
  },
  secondaryIcon: {
    // Ikona minimaliste
    marginRight: 16,
    width: 24,
    alignItems: 'center',
  },

  // --- MENU SECTION (CONTROL PANEL) ---
  sectionLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: '#94A3B8',
    marginBottom: 16,
    marginTop: 32,
    textTransform: 'uppercase',
    letterSpacing: 1.5,
  },

  // Menuja si "Bordered List"
  menuItem: {
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 20,
    paddingHorizontal: 20,
    marginBottom: -1, // Teknika "Collapsed Borders" (bordet puqen)
    borderWidth: 1,
    borderColor: '#E2E8F0',
    justifyContent: 'space-between',
    // borderRadius hiqet ose bëhet vetëm për elementin e parë/fundit nëse do
    // Për thjeshtësi këtu i lëmë katrorë me radius të vogël
    borderRadius: 4,
    marginBottom: 12, // Ose i ndajmë qartë
  },
  menuLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    flex: 1,
  },
  menuIcon: {
    width: 32,
    height: 32,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    // Ngjyrat vijnë nga props, por i mbajmë solide
  },
  menuTextContainer: {
    flex: 1,
  },
  // Tekstet brenda menusë
  menuTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1E293B',
  },
  menuSubtitle: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  menuRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  badge: {
    backgroundColor: '#0F172A', // Badge i zi, shumë chic
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 4, // Katror
    minWidth: 28,
    alignItems: 'center',
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: 'bold',
  }
});