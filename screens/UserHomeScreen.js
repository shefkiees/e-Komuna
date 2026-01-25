// screens/UserHomeScreen.js
// User home screen - Redesigned

import React, { useEffect, useState } from 'react';
import {
  ScrollView,
  View,
  StyleSheet,
  RefreshControl,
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
import { supabase } from '../lib/supabase';
import { COLORS, SPACING, LAYOUT } from '../constants/theme';
import { SPRING_CONFIGS } from '../constants/animations';
import Text from '../components/ui/Text';
import EmptyState from '../components/EmptyState';

import Header from './Header';
import SearchBar from './SearchBar';
import NotificationCard from './NotificationCard';
import QuickServiceCard from './QuickServiceCard';

export default function UserHomeScreen({ navigation }) {
  const [announcements, setAnnouncements] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  // Animations
  const headerProgress = useSharedValue(0);
  const announcementsProgress = useSharedValue(0);
  const servicesProgress = useSharedValue(0);

  useEffect(() => {
    fetchAnnouncements();
    // Animate entrance
    headerProgress.value = withDelay(100, withSpring(1, SPRING_CONFIGS.gentle));
    announcementsProgress.value = withDelay(200, withSpring(1, SPRING_CONFIGS.gentle));
    servicesProgress.value = withDelay(300, withSpring(1, SPRING_CONFIGS.gentle));
  }, []);

  const headerAnimatedStyle = useAnimatedStyle(() => ({
    opacity: headerProgress.value,
    transform: [
      { translateY: interpolate(headerProgress.value, [0, 1], [-20, 0]) },
    ],
  }));

  const announcementsAnimatedStyle = useAnimatedStyle(() => ({
    opacity: announcementsProgress.value,
    transform: [
      { translateX: interpolate(announcementsProgress.value, [0, 1], [-30, 0]) },
    ],
  }));

  const servicesAnimatedStyle = useAnimatedStyle(() => ({
    opacity: servicesProgress.value,
    transform: [
      { translateY: interpolate(servicesProgress.value, [0, 1], [20, 0]) },
    ],
  }));

  const fetchAnnouncements = async () => {
    const { data, error } = await supabase
      .from('announcements')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data) setAnnouncements(data);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchAnnouncements();
    setRefreshing(false);
  };

  // Services list
  const services = [
    { id: 1, title: 'Raporto Problem', icon: 'camera-outline', screen: 'ReportProblem' },
    { id: 2, title: 'Kerko Dokumente', icon: 'document-text-outline', screen: 'Documents' },
    { id: 3, title: 'Kalendari', icon: 'calendar-outline', screen: 'Calendar' },
    { id: 4, title: 'Kontakt', icon: 'call-outline', screen: 'Contact' },
    { id: 5, title: 'Statusi i Kerkesave', icon: 'clipboard-outline', screen: 'Requests' },
    { id: 6, title: 'Ankesa & Sugjerime', icon: 'chatbubble-ellipses-outline', screen: 'Feedback' },
  ];

  // Filter services by search
  const filteredServices = services.filter((service) =>
    service.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.contentContainer}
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
        <Animated.View style={headerAnimatedStyle}>
          <Header />
          <SearchBar value={searchQuery} onChange={setSearchQuery} />
        </Animated.View>

        {/* Announcements Section */}
        <Animated.View style={announcementsAnimatedStyle}>
          <View style={styles.sectionHeader}>
            <Text variant="subtitle">Njoftimet e Fundit</Text>
            {announcements.length > 0 && (
              <Text variant="caption" color={COLORS.neutral[400]}>
                {announcements.length} njoftime
              </Text>
            )}
          </View>

          {announcements.length === 0 ? (
            <View style={styles.emptyAnnouncements}>
              <Text variant="bodySmall" color={COLORS.neutral[400]} center>
                Nuk ka njoftime te reja.
              </Text>
            </View>
          ) : (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.announcementsList}
            >
              {announcements.map((item) => (
                <NotificationCard
                  key={item.id}
                  title={item.title}
                  subtitle={item.description}
                  color={item.color || COLORS.neutral[100]}
                />
              ))}
            </ScrollView>
          )}
        </Animated.View>

        {/* Services Section */}
        <Animated.View style={servicesAnimatedStyle}>
          <View style={styles.sectionHeader}>
            <Text variant="subtitle">Sherbimet e Shpejta</Text>
          </View>

          {filteredServices.length === 0 ? (
            <EmptyState
              icon="search-outline"
              title="Asnje sherbim nuk u gjet"
              subtitle="Provoni te kerkoni dicka tjeter"
            />
          ) : (
            <View style={styles.grid}>
              {filteredServices.map((item) => (
                <QuickServiceCard
                  key={item.id}
                  title={item.title}
                  icon={item.icon}
                  onPress={() => navigation.navigate(item.screen)}
                />
              ))}
            </View>
          )}
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  container: {
    flex: 1,
  },
  contentContainer: {
    paddingHorizontal: LAYOUT.screenPadding,
    paddingBottom: SPACING[8],
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: SPACING[6],
    marginBottom: SPACING[4],
  },
  emptyAnnouncements: {
    paddingVertical: SPACING[6],
  },
  announcementsList: {
    paddingRight: SPACING[4],
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
});
