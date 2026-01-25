// screens/CalendarScreen.js
// Calendar screen - Redesigned

import React, { useState, useEffect, useCallback, useMemo } from 'react';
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
import { Calendar } from 'react-native-calendars';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../lib/supabase';
import { COLORS, SPACING, RADIUS, SHADOWS, LAYOUT } from '../constants/theme';
import { SPRING_CONFIGS, DURATIONS } from '../constants/animations';
import Text from '../components/ui/Text';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import EmptyState from '../components/EmptyState';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const MONTH_NAMES = ['JAN', 'SHK', 'MAR', 'PRI', 'MAJ', 'QER', 'KOR', 'GUS', 'SHT', 'TET', 'NEN', 'DHJ'];

const formatDate = (dateString) => {
  if (!dateString) return { day: '', month: '', weekday: '' };
  const date = new Date(dateString);
  return {
    day: date.getDate(),
    month: MONTH_NAMES[date.getMonth()],
    weekday: date.toLocaleDateString('sq-AL', { weekday: 'long' }),
    fullDate: date.toLocaleDateString('sq-AL', { day: 'numeric', month: 'short', year: 'numeric' }),
  };
};

const useAnnouncements = () => {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchAnnouncements = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('announcements')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setAnnouncements(data || []);
    } catch (err) {
      console.error('Error fetching announcements:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchAnnouncements();
  }, [fetchAnnouncements]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchAnnouncements();
  }, [fetchAnnouncements]);

  return { announcements, loading, refreshing, onRefresh };
};

export default function CalendarScreen() {
  const { announcements, loading, refreshing, onRefresh } = useAnnouncements();
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('all');

  // Animations
  const headerProgress = useSharedValue(0);
  const calendarProgress = useSharedValue(0);

  useEffect(() => {
    headerProgress.value = withDelay(100, withSpring(1, SPRING_CONFIGS.gentle));
    calendarProgress.value = withDelay(200, withSpring(1, SPRING_CONFIGS.gentle));
  }, []);

  const headerAnimatedStyle = useAnimatedStyle(() => ({
    opacity: headerProgress.value,
    transform: [{ translateY: interpolate(headerProgress.value, [0, 1], [-20, 0]) }],
  }));

  const calendarAnimatedStyle = useAnimatedStyle(() => ({
    opacity: calendarProgress.value,
    transform: [{ scale: interpolate(calendarProgress.value, [0, 1], [0.95, 1]) }],
  }));

  const { filteredData, markedDates } = useMemo(() => {
    let data = announcements;

    if (selectedFilter === 'important') {
      data = data.filter((a) => a.is_important);
    }

    const marked = {};
    const today = new Date().toISOString().split('T')[0];

    data.forEach((a) => {
      if (!a.event_date) return;
      marked[a.event_date] = {
        marked: true,
        dotColor: a.is_important ? COLORS.semantic.error : COLORS.accent,
      };
    });

    if (selectedDate) {
      marked[selectedDate] = {
        ...(marked[selectedDate] || {}),
        selected: true,
        selectedColor: COLORS.accent,
        selectedTextColor: COLORS.white,
      };
    } else if (!marked[today]) {
      marked[today] = {
        selected: true,
        selectedColor: COLORS.neutral[200],
        selectedTextColor: COLORS.accent,
      };
    }

    if (selectedDate) {
      data = data.filter((a) => a.event_date === selectedDate);
    }

    return { filteredData: data, markedDates: marked };
  }, [announcements, selectedFilter, selectedDate]);

  if (loading) {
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
          <View style={styles.headerTop}>
            <View style={styles.headerIcon}>
              <Ionicons name="calendar" size={24} color={COLORS.accent} />
            </View>
            <View style={styles.headerText}>
              <Text variant="title">Kalendar Komunal</Text>
              <Text variant="bodySmall" color={COLORS.neutral[500]}>
                Njoftime dhe ngjarje
              </Text>
            </View>
          </View>

          {/* Stats */}
          <View style={styles.statsContainer}>
            <View style={styles.statItem}>
              <Text variant="subtitle" weight="bold" color={COLORS.accent}>
                {announcements.length}
              </Text>
              <Text variant="caption" color={COLORS.neutral[500]}>
                TOTAL
              </Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text variant="subtitle" weight="bold" color={COLORS.semantic.error}>
                {announcements.filter((a) => a.is_important).length}
              </Text>
              <Text variant="caption" color={COLORS.neutral[500]}>
                E RENDESISHME
              </Text>
            </View>
          </View>
        </Animated.View>

        {/* Calendar */}
        <Animated.View style={[styles.calendarSection, calendarAnimatedStyle]}>
          <Card variant="elevated" style={styles.calendarCard}>
            <Calendar
              current={new Date().toISOString().split('T')[0]}
              onDayPress={(day) =>
                setSelectedDate(day.dateString === selectedDate ? '' : day.dateString)
              }
              markedDates={markedDates}
              theme={{
                backgroundColor: COLORS.surface,
                calendarBackground: COLORS.surface,
                textSectionTitleColor: COLORS.neutral[500],
                todayTextColor: COLORS.accent,
                dayTextColor: COLORS.neutral[700],
                textDisabledColor: COLORS.neutral[300],
                arrowColor: COLORS.accent,
                monthTextColor: COLORS.neutral[800],
                textMonthFontWeight: '600',
                textDayFontSize: 14,
                textMonthFontSize: 16,
                textDayHeaderFontSize: 12,
              }}
            />
          </Card>
        </Animated.View>

        {/* Filters */}
        <View style={styles.filterSection}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <FilterTab
              label="Te gjitha"
              icon="list"
              selected={selectedFilter === 'all'}
              onPress={() => setSelectedFilter('all')}
            />
            <FilterTab
              label="E rendesishme"
              icon="alert-circle"
              selected={selectedFilter === 'important'}
              onPress={() => setSelectedFilter('important')}
            />
          </ScrollView>
        </View>

        {/* List Header */}
        <View style={styles.listHeader}>
          <Text variant="subtitle">
            {selectedDate ? `Njoftimet: ${selectedDate}` : 'Lista e Njoftimeve'}
          </Text>
          {selectedDate && (
            <Pressable onPress={() => setSelectedDate('')}>
              <Text variant="bodySmall" color={COLORS.accent} weight="semibold">
                Pastro Daten
              </Text>
            </Pressable>
          )}
        </View>

        {/* Announcements List */}
        <View style={styles.listContainer}>
          {filteredData.length === 0 ? (
            <EmptyState
              icon="notifications-off-outline"
              title="Nuk ka njoftime"
              subtitle="Nuk ka njoftime per kete perzgjedhje"
            />
          ) : (
            filteredData.map((item, index) => (
              <Animated.View
                key={item.id}
                entering={FadeInDown.delay(index * 50).duration(300)}
              >
                <AnnouncementCard item={item} />
              </Animated.View>
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// Filter tab component
function FilterTab({ label, icon, selected, onPress }) {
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
      style={[styles.filterTab, selected && styles.filterTabActive, animatedStyle]}
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
    >
      <Ionicons
        name={icon}
        size={18}
        color={selected ? COLORS.accent : COLORS.neutral[500]}
      />
      <Text
        variant="bodySmall"
        weight={selected ? 'semibold' : 'regular'}
        color={selected ? COLORS.accent : COLORS.neutral[500]}
      >
        {label}
      </Text>
    </AnimatedPressable>
  );
}

// Announcement card component
function AnnouncementCard({ item }) {
  const { day, month, weekday, fullDate } = formatDate(item.event_date);
  const dateFormatted = formatDate(item.created_at).fullDate;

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
    <AnimatedPressable
      style={animatedStyle}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
    >
      <Card
        variant="elevated"
        style={[styles.announcementCard, item.is_important && styles.importantCard]}
      >
        <View style={styles.cardHeader}>
          <View style={styles.dateContainer}>
            {item.event_date && (
              <View style={[styles.dateBadge, item.is_important && styles.importantDateBadge]}>
                <Text variant="subtitle" weight="bold" color={item.is_important ? COLORS.semantic.error : COLORS.accent}>
                  {day}
                </Text>
                <Text variant="caption" color={COLORS.neutral[500]}>
                  {month}
                </Text>
              </View>
            )}
            <View style={styles.titleContainer}>
              <Text variant="body" weight="semibold" numberOfLines={2}>
                {item.title}
              </Text>
              {item.event_date && (
                <Text variant="caption" color={COLORS.neutral[500]}>
                  {weekday}
                </Text>
              )}
            </View>
          </View>
          {item.is_important && (
            <Ionicons name="alert-circle" size={18} color={COLORS.semantic.error} />
          )}
        </View>

        {item.description && (
          <Text
            variant="bodySmall"
            color={COLORS.neutral[600]}
            numberOfLines={3}
            style={styles.cardDescription}
          >
            {item.description}
          </Text>
        )}

        <View style={styles.cardFooter}>
          <View style={styles.timeContainer}>
            <Ionicons name="time-outline" size={14} color={COLORS.neutral[400]} />
            <Text variant="caption" color={COLORS.neutral[500]}>
              {dateFormatted}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={COLORS.neutral[300]} />
        </View>
      </Card>
    </AnimatedPressable>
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: SPACING[4],
  },
  header: {
    padding: LAYOUT.screenPadding,
    paddingTop: SPACING[4],
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING[3],
    marginBottom: SPACING[4],
  },
  headerIcon: {
    width: 48,
    height: 48,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.neutral[100],
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerText: {
    flex: 1,
  },
  statsContainer: {
    flexDirection: 'row',
    backgroundColor: COLORS.neutral[100],
    borderRadius: RADIUS.lg,
    padding: SPACING[4],
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statDivider: {
    width: 1,
    backgroundColor: COLORS.divider,
  },
  calendarSection: {
    paddingHorizontal: LAYOUT.screenPadding,
  },
  calendarCard: {
    padding: SPACING[2],
    overflow: 'hidden',
  },
  filterSection: {
    paddingHorizontal: LAYOUT.screenPadding,
    marginTop: SPACING[4],
  },
  filterTab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING[2],
    paddingHorizontal: SPACING[4],
    paddingVertical: SPACING[3],
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.neutral[200],
    marginRight: SPACING[2],
  },
  filterTabActive: {
    backgroundColor: COLORS.neutral[100],
    borderColor: COLORS.accent,
  },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: LAYOUT.screenPadding,
    marginTop: SPACING[5],
    marginBottom: SPACING[3],
  },
  listContainer: {
    paddingHorizontal: LAYOUT.screenPadding,
    paddingBottom: SPACING[10],
  },
  announcementCard: {
    marginBottom: SPACING[3],
  },
  importantCard: {
    borderLeftWidth: 4,
    borderLeftColor: COLORS.semantic.error,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  dateContainer: {
    flexDirection: 'row',
    flex: 1,
    gap: SPACING[3],
  },
  dateBadge: {
    width: 48,
    height: 48,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.neutral[100],
    alignItems: 'center',
    justifyContent: 'center',
  },
  importantDateBadge: {
    backgroundColor: COLORS.semantic.error + '15',
  },
  titleContainer: {
    flex: 1,
  },
  cardDescription: {
    marginTop: SPACING[3],
    lineHeight: 20,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: SPACING[4],
    paddingTop: SPACING[3],
    borderTopWidth: 1,
    borderTopColor: COLORS.divider,
  },
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING[1],
  },
});
