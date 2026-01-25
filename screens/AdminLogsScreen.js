// screens/AdminLogsScreen.js
// Admin System Logs - View all activity logs

import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  RefreshControl,
  ActivityIndicator,
  Pressable,
  StatusBar,
  TextInput,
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
import { COLORS, SPACING, RADIUS, SHADOWS, LAYOUT, TYPOGRAPHY } from '../constants/theme';
import { SPRING_CONFIGS, DURATIONS } from '../constants/animations';
import {
  ACTION_CATEGORIES,
  getActionDisplay,
  getCategoryDisplay,
  CATEGORY_DISPLAY,
} from '../constants/activityTypes';
import { getAllActivityLogs } from '../utils/activityLogger';
import { useProfiles } from '../hooks/useProfiles';
import Text from '../components/ui/Text';
import Card from '../components/ui/Card';
import { BackButton } from '../components/navigation';
import EmptyState from '../components/EmptyState';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

// Filter tabs for categories
const FILTER_TABS = [
  { key: 'all', label: 'Te Gjitha' },
  { key: ACTION_CATEGORIES.AUTH, label: 'Autentifikim' },
  { key: ACTION_CATEGORIES.REQUEST, label: 'Kerkesa' },
  { key: ACTION_CATEGORIES.FEEDBACK, label: 'Feedback' },
  { key: ACTION_CATEGORIES.ADMIN, label: 'Admin' },
];

const PAGE_SIZE = 50;

export default function AdminLogsScreen({ navigation }) {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [activeFilter, setActiveFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [totalCount, setTotalCount] = useState(0);
  const [offset, setOffset] = useState(0);
  const [hasMore, setHasMore] = useState(true);

  // Profile hook for user names
  const { getProfileName, getProfileInitials, refreshProfiles } = useProfiles();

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

  // Reload data when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      loadLogs(true);
    }, [activeFilter])
  );

  const loadLogs = async (reset = false) => {
    if (reset) {
      if (!refreshing) setLoading(true);
      setOffset(0);
    } else {
      setLoadingMore(true);
    }

    try {
      await refreshProfiles();

      const currentOffset = reset ? 0 : offset;
      const options = {
        limit: PAGE_SIZE,
        offset: currentOffset,
        searchTerm: searchQuery || undefined,
        category: activeFilter !== 'all' ? activeFilter : undefined,
      };

      const result = await getAllActivityLogs(options);

      if (result.success) {
        if (reset) {
          setLogs(result.data || []);
        } else {
          setLogs((prev) => [...prev, ...(result.data || [])]);
        }
        setTotalCount(result.count || 0);
        setHasMore((result.data?.length || 0) === PAGE_SIZE);
        if (!reset) {
          setOffset(currentOffset + PAGE_SIZE);
        }
      }
    } catch (error) {
      console.error('Error loading logs:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
      setLoadingMore(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadLogs(true);
  };

  const handleSearch = () => {
    loadLogs(true);
  };

  const handleFilterChange = (filter) => {
    setActiveFilter(filter);
    setOffset(0);
  };

  const handleLoadMore = () => {
    if (!loadingMore && hasMore) {
      loadLogs(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('sq-AL', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatRelativeTime = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Tani';
    if (diffMins < 60) return `${diffMins} min me pare`;
    if (diffHours < 24) return `${diffHours} ore me pare`;
    if (diffDays < 7) return `${diffDays} dite me pare`;
    return formatDate(dateString);
  };

  if (loading && !refreshing) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.accent} />
          <Text variant="body" color={COLORS.neutral[500]} style={styles.loadingText}>
            Duke ngarkuar logun...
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
        onScroll={({ nativeEvent }) => {
          const { layoutMeasurement, contentOffset, contentSize } = nativeEvent;
          const paddingToBottom = 20;
          if (
            layoutMeasurement.height + contentOffset.y >=
            contentSize.height - paddingToBottom
          ) {
            handleLoadMore();
          }
        }}
        scrollEventThrottle={400}
      >
        {/* Header */}
        <Animated.View style={[styles.header, headerAnimatedStyle]}>
          <BackButton onPress={() => navigation.goBack()} />
          <View style={styles.headerContent}>
            <View style={styles.headerIcon}>
              <Ionicons name="list" size={24} color={COLORS.accent} />
            </View>
            <View style={styles.headerText}>
              <Text variant="title">Logu i Sistemit</Text>
              <Text variant="bodySmall" color={COLORS.neutral[500]}>
                {totalCount} aktivitete te regjistruara
              </Text>
            </View>
          </View>
        </Animated.View>

        <Animated.View style={contentAnimatedStyle}>
          {/* Search Bar */}
          <View style={styles.searchContainer}>
            <View style={styles.searchInputContainer}>
              <Ionicons name="search" size={20} color={COLORS.neutral[400]} />
              <TextInput
                style={styles.searchInput}
                placeholder="Kerko ne log..."
                placeholderTextColor={COLORS.neutral[400]}
                value={searchQuery}
                onChangeText={setSearchQuery}
                onSubmitEditing={handleSearch}
                returnKeyType="search"
              />
              {searchQuery.length > 0 && (
                <Pressable
                  onPress={() => {
                    setSearchQuery('');
                    loadLogs(true);
                  }}
                >
                  <Ionicons name="close-circle" size={20} color={COLORS.neutral[400]} />
                </Pressable>
              )}
            </View>
          </View>

          {/* Filter Tabs */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterContainer}
          >
            {FILTER_TABS.map((tab) => (
              <FilterTab
                key={tab.key}
                label={tab.label}
                selected={activeFilter === tab.key}
                onPress={() => handleFilterChange(tab.key)}
              />
            ))}
          </ScrollView>

          {/* Logs List */}
          <View style={styles.listContainer}>
            {logs.length === 0 ? (
              <EmptyState
                icon="document-text-outline"
                title="Nuk ka aktivitete"
                subtitle="Nuk ka aktivitete te regjistruara per kete filter"
              />
            ) : (
              logs.map((log, index) => (
                <Animated.View
                  key={log.id}
                  entering={FadeInDown.delay(index * 30).duration(200)}
                >
                  <LogCard
                    log={log}
                    userName={getProfileName(log.user_id)}
                    userInitials={getProfileInitials(log.user_id)}
                    formatRelativeTime={formatRelativeTime}
                    formatDate={formatDate}
                  />
                </Animated.View>
              ))
            )}

            {/* Load More Indicator */}
            {loadingMore && (
              <View style={styles.loadMoreContainer}>
                <ActivityIndicator size="small" color={COLORS.accent} />
                <Text variant="caption" color={COLORS.neutral[500]}>
                  Duke ngarkuar me shume...
                </Text>
              </View>
            )}

            {/* End of List */}
            {!hasMore && logs.length > 0 && (
              <View style={styles.endOfList}>
                <Text variant="caption" color={COLORS.neutral[400]}>
                  Fundi i listës
                </Text>
              </View>
            )}
          </View>
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}

// Filter tab component
function FilterTab({ label, selected, onPress }) {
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
      <Text
        variant="bodySmall"
        weight={selected ? 'semibold' : 'regular'}
        color={selected ? COLORS.white : COLORS.neutral[600]}
      >
        {label}
      </Text>
    </AnimatedPressable>
  );
}

// Log card component
function LogCard({ log, userName, userInitials, formatRelativeTime, formatDate }) {
  const scale = useSharedValue(1);
  const actionDisplay = getActionDisplay(log.action_type);
  const categoryDisplay = getCategoryDisplay(log.action_category);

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
      <Card variant="elevated" style={styles.logCard}>
        {/* Action Icon and Info */}
        <View style={styles.logHeader}>
          <View style={[styles.actionIcon, { backgroundColor: actionDisplay.color + '15' }]}>
            <Ionicons name={actionDisplay.icon} size={18} color={actionDisplay.color} />
          </View>
          <View style={styles.logInfo}>
            <Text variant="body" weight="semibold" numberOfLines={1}>
              {actionDisplay.label}
            </Text>
            <View style={styles.categoryBadge}>
              <Ionicons
                name={categoryDisplay.icon}
                size={10}
                color={categoryDisplay.color}
              />
              <Text variant="caption" color={categoryDisplay.color}>
                {categoryDisplay.label}
              </Text>
            </View>
          </View>
          <Text variant="caption" color={COLORS.neutral[400]}>
            {formatRelativeTime(log.created_at)}
          </Text>
        </View>

        {/* Description */}
        {log.description && (
          <Text
            variant="bodySmall"
            color={COLORS.neutral[600]}
            numberOfLines={2}
            style={styles.logDescription}
          >
            {log.description}
          </Text>
        )}

        {/* Footer */}
        <View style={styles.logFooter}>
          <View style={styles.userInfo}>
            <View style={styles.avatar}>
              <Text variant="caption" weight="bold" color={COLORS.white}>
                {userInitials}
              </Text>
            </View>
            <Text variant="caption" weight="semibold" color={COLORS.neutral[700]}>
              {userName}
            </Text>
          </View>
          <View style={styles.timeInfo}>
            <Ionicons name="time-outline" size={12} color={COLORS.neutral[400]} />
            <Text variant="caption" color={COLORS.neutral[500]}>
              {formatDate(log.created_at)}
            </Text>
          </View>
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
  scrollContent: {
    paddingBottom: SPACING[10],
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: SPACING[4],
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

  // Search
  searchContainer: {
    paddingHorizontal: LAYOUT.screenPadding,
    marginBottom: SPACING[4],
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING[4],
    height: 48,
    gap: SPACING[3],
    borderWidth: 1,
    borderColor: COLORS.neutral[200],
  },
  searchInput: {
    flex: 1,
    fontSize: TYPOGRAPHY.fontSize.base,
    color: COLORS.text,
  },

  // Filters
  filterContainer: {
    paddingHorizontal: LAYOUT.screenPadding,
    paddingBottom: SPACING[4],
    gap: SPACING[2],
  },
  filterTab: {
    paddingHorizontal: SPACING[4],
    paddingVertical: SPACING[2],
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.neutral[200],
  },
  filterTabActive: {
    backgroundColor: COLORS.accent,
    borderColor: COLORS.accent,
  },

  // List
  listContainer: {
    paddingHorizontal: LAYOUT.screenPadding,
  },

  // Log Card
  logCard: {
    marginBottom: SPACING[3],
  },
  logHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING[3],
  },
  actionIcon: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logInfo: {
    flex: 1,
    gap: SPACING[1],
  },
  categoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING[1],
  },
  logDescription: {
    marginTop: SPACING[3],
    lineHeight: 20,
  },
  logFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: SPACING[3],
    marginTop: SPACING[3],
    borderTopWidth: 1,
    borderTopColor: COLORS.divider,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING[2],
  },
  avatar: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.accent,
    justifyContent: 'center',
    alignItems: 'center',
  },
  timeInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING[1],
  },

  // Load More
  loadMoreContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING[4],
    gap: SPACING[2],
  },
  endOfList: {
    alignItems: 'center',
    paddingVertical: SPACING[4],
  },
});
