// screens/UserActivityScreen.js
// User Activity History - View personal activity timeline (Demo version with mock data)

import React, { useEffect, useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  RefreshControl,
  StatusBar,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withDelay,
  interpolate,
  FadeInDown,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, RADIUS, LAYOUT } from '../constants/theme';
import { SPRING_CONFIGS } from '../constants/animations';
import { getActionDisplay, getCategoryDisplay } from '../constants/activityTypes';
import Text from '../components/ui/Text';
import Card from '../components/ui/Card';
import { BackButton } from '../components/navigation';
import EmptyState from '../components/EmptyState';

// Generate mock activity data
const generateMockActivities = () => {
  const activities = [
    {
      id: '1',
      action_type: 'LOGIN',
      action_category: 'AUTH',
      description: 'U kyqet me sukses ne sistem',
      created_at: new Date(Date.now() - 30 * 60000).toISOString(),
    },
    {
      id: '2',
      action_type: 'REQUEST_CREATED',
      action_category: 'REQUEST',
      description: 'Krijuat kerkese per certifikate lindje',
      created_at: new Date(Date.now() - 2 * 3600000).toISOString(),
    },
    {
      id: '3',
      action_type: 'PROFILE_UPDATED',
      action_category: 'PROFILE',
      description: 'Perditesuat te dhenat e profilit',
      created_at: new Date(Date.now() - 5 * 3600000).toISOString(),
    },
    {
      id: '4',
      action_type: 'FEEDBACK_SUBMITTED',
      action_category: 'FEEDBACK',
      description: 'Derguat koment per sherbimin komunal',
      created_at: new Date(Date.now() - 24 * 3600000).toISOString(),
    },
    {
      id: '5',
      action_type: 'LOGIN',
      action_category: 'AUTH',
      description: 'U kyqet me sukses ne sistem',
      created_at: new Date(Date.now() - 24 * 3600000 - 3600000).toISOString(),
    },
    {
      id: '6',
      action_type: 'REQUEST_CREATED',
      action_category: 'REQUEST',
      description: 'Krijuat kerkese per leje ndertimi',
      created_at: new Date(Date.now() - 48 * 3600000).toISOString(),
    },
    {
      id: '7',
      action_type: 'NOTIFICATIONS_UPDATED',
      action_category: 'SETTINGS',
      description: 'Ndryshuat cilesimet e njoftimeve',
      created_at: new Date(Date.now() - 48 * 3600000 - 7200000).toISOString(),
    },
    {
      id: '8',
      action_type: 'PASSWORD_CHANGED',
      action_category: 'AUTH',
      description: 'Ndryshuat fjalekalimin e llogarise',
      created_at: new Date(Date.now() - 72 * 3600000).toISOString(),
    },
    {
      id: '9',
      action_type: 'REPORT_SUBMITTED',
      action_category: 'REPORT',
      description: 'Raportuat problem me infrastrukturen',
      created_at: new Date(Date.now() - 96 * 3600000).toISOString(),
    },
    {
      id: '10',
      action_type: 'LOGIN',
      action_category: 'AUTH',
      description: 'U kyqet me sukses ne sistem',
      created_at: new Date(Date.now() - 120 * 3600000).toISOString(),
    },
  ];
  return activities;
};

export default function UserActivityScreen({ navigation }) {
  const [activities, setActivities] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  // Animations
  const headerProgress = useSharedValue(0);
  const contentProgress = useSharedValue(0);

  useEffect(() => {
    headerProgress.value = withDelay(100, withSpring(1, SPRING_CONFIGS.gentle));
    contentProgress.value = withDelay(200, withSpring(1, SPRING_CONFIGS.gentle));
    // Load mock data
    setActivities(generateMockActivities());
  }, []);

  const headerAnimatedStyle = useAnimatedStyle(() => ({
    opacity: headerProgress.value,
    transform: [{ translateY: interpolate(headerProgress.value, [0, 1], [-20, 0]) }],
  }));

  const contentAnimatedStyle = useAnimatedStyle(() => ({
    opacity: contentProgress.value,
    transform: [{ translateY: interpolate(contentProgress.value, [0, 1], [20, 0]) }],
  }));

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('sq-AL', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('sq-AL', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const onRefresh = () => {
    setRefreshing(true);
    // Simulate refresh
    setTimeout(() => {
      setActivities(generateMockActivities());
      setRefreshing(false);
    }, 1000);
  };

  // Group activities by date
  const groupedActivities = activities.reduce((groups, activity) => {
    const date = formatDate(activity.created_at);
    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push(activity);
    return groups;
  }, {});

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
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
          <BackButton onPress={() => navigation.goBack()} />
          <View style={styles.headerContent}>
            <View style={styles.headerIcon}>
              <Ionicons name="time" size={24} color={COLORS.accent} />
            </View>
            <View style={styles.headerText}>
              <Text variant="title">Aktiviteti Im</Text>
              <Text variant="bodySmall" color={COLORS.neutral[500]}>
                Historia e veprimeve tuaja
              </Text>
            </View>
          </View>
        </Animated.View>

        <Animated.View style={contentAnimatedStyle}>
          {/* Activity Summary */}
          <Card variant="outlined" style={styles.summaryCard}>
            <View style={styles.summaryRow}>
              <View style={styles.summaryItem}>
                <Text variant="subtitle" weight="bold" color={COLORS.accent}>
                  {activities.length}
                </Text>
                <Text variant="caption" color={COLORS.neutral[500]}>
                  Aktivitete
                </Text>
              </View>
              <View style={styles.summaryDivider} />
              <View style={styles.summaryItem}>
                <Text variant="subtitle" weight="bold" color={COLORS.semantic.success}>
                  {Object.keys(groupedActivities).length}
                </Text>
                <Text variant="caption" color={COLORS.neutral[500]}>
                  Dite Aktive
                </Text>
              </View>
            </View>
          </Card>

          {/* Activity Timeline */}
          <View style={styles.timelineContainer}>
            {activities.length === 0 ? (
              <EmptyState
                icon="time-outline"
                title="Nuk ka aktivitet"
                subtitle="Aktiviteti juaj do te shfaqet ketu"
              />
            ) : (
              Object.entries(groupedActivities).map(([date, dateActivities], groupIndex) => (
                <Animated.View
                  key={date}
                  entering={FadeInDown.delay(groupIndex * 50).duration(200)}
                >
                  {/* Date Header */}
                  <View style={styles.dateHeader}>
                    <View style={styles.dateBadge}>
                      <Ionicons name="calendar-outline" size={14} color={COLORS.neutral[500]} />
                      <Text variant="label" color={COLORS.neutral[600]}>
                        {date}
                      </Text>
                    </View>
                  </View>

                  {/* Activities for this date */}
                  {dateActivities.map((activity, index) => (
                    <ActivityItem
                      key={activity.id}
                      activity={activity}
                      formatTime={formatTime}
                      isLast={index === dateActivities.length - 1}
                    />
                  ))}
                </Animated.View>
              ))
            )}

            {/* End of List */}
            {activities.length > 0 && (
              <View style={styles.endOfList}>
                <View style={styles.endLine} />
                <Text variant="caption" color={COLORS.neutral[400]}>
                  Fillimi i historise
                </Text>
              </View>
            )}
          </View>
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}

// Activity item component with timeline style
function ActivityItem({ activity, formatTime, isLast }) {
  const actionDisplay = getActionDisplay(activity.action_type);
  const categoryDisplay = getCategoryDisplay(activity.action_category);

  return (
    <View style={styles.activityItem}>
      {/* Timeline Line */}
      <View style={styles.timelineLine}>
        <View style={[styles.timelineDot, { backgroundColor: actionDisplay.color }]} />
        {!isLast && <View style={styles.timelineConnector} />}
      </View>

      {/* Activity Content */}
      <View style={styles.activityContent}>
        <View style={styles.activityHeader}>
          <View style={[styles.activityIcon, { backgroundColor: actionDisplay.color + '15' }]}>
            <Ionicons name={actionDisplay.icon} size={16} color={actionDisplay.color} />
          </View>
          <View style={styles.activityInfo}>
            <Text variant="body" weight="semibold" numberOfLines={1}>
              {actionDisplay.label}
            </Text>
            <View style={styles.activityMeta}>
              <Ionicons name="time-outline" size={12} color={COLORS.neutral[400]} />
              <Text variant="caption" color={COLORS.neutral[500]}>
                {formatTime(activity.created_at)}
              </Text>
            </View>
          </View>
          <View style={[styles.categoryTag, { backgroundColor: categoryDisplay.color + '15' }]}>
            <Text variant="caption" weight="semibold" color={categoryDisplay.color}>
              {categoryDisplay.label}
            </Text>
          </View>
        </View>

        {activity.description && (
          <Text
            variant="bodySmall"
            color={COLORS.neutral[600]}
            numberOfLines={2}
            style={styles.activityDescription}
          >
            {activity.description}
          </Text>
        )}
      </View>
    </View>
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

  // Summary Card
  summaryCard: {
    marginHorizontal: LAYOUT.screenPadding,
    marginBottom: SPACING[6],
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
    gap: SPACING[1],
  },
  summaryDivider: {
    width: 1,
    height: 40,
    backgroundColor: COLORS.divider,
  },

  // Timeline
  timelineContainer: {
    paddingHorizontal: LAYOUT.screenPadding,
  },
  dateHeader: {
    marginBottom: SPACING[3],
    marginTop: SPACING[2],
  },
  dateBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING[2],
    backgroundColor: COLORS.neutral[100],
    paddingHorizontal: SPACING[3],
    paddingVertical: SPACING[2],
    borderRadius: RADIUS.full,
    alignSelf: 'flex-start',
  },

  // Activity Item
  activityItem: {
    flexDirection: 'row',
    marginBottom: SPACING[2],
  },
  timelineLine: {
    width: 24,
    alignItems: 'center',
  },
  timelineDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginTop: 4,
  },
  timelineConnector: {
    flex: 1,
    width: 2,
    backgroundColor: COLORS.neutral[200],
    marginTop: SPACING[1],
  },
  activityContent: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    padding: SPACING[3],
    marginLeft: SPACING[2],
    marginBottom: SPACING[2],
    borderWidth: 1,
    borderColor: COLORS.neutral[200],
  },
  activityHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING[2],
  },
  activityIcon: {
    width: 32,
    height: 32,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activityInfo: {
    flex: 1,
    gap: SPACING[1],
  },
  activityMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING[1],
  },
  categoryTag: {
    paddingHorizontal: SPACING[2],
    paddingVertical: SPACING[1],
    borderRadius: RADIUS.sm,
  },
  activityDescription: {
    marginTop: SPACING[2],
    lineHeight: 18,
  },

  // End of List
  endOfList: {
    alignItems: 'center',
    paddingVertical: SPACING[6],
    gap: SPACING[2],
  },
  endLine: {
    width: 40,
    height: 2,
    backgroundColor: COLORS.neutral[200],
    borderRadius: 1,
  },
});
