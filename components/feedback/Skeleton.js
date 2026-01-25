// components/feedback/Skeleton.js
// Skeleton loading component with pulse animation

import React, { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  interpolate,
} from 'react-native-reanimated';
import { COLORS, SPACING, RADIUS } from '../../constants/theme';
import { DURATIONS } from '../../constants/animations';

// Base Skeleton component with pulse animation
export function Skeleton({
  width,
  height,
  borderRadius = RADIUS.md,
  style,
}) {
  const pulse = useSharedValue(0);

  useEffect(() => {
    pulse.value = withRepeat(
      withTiming(1, { duration: 1000 }),
      -1,
      true
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: interpolate(pulse.value, [0, 1], [0.3, 0.7]),
  }));

  return (
    <Animated.View
      style={[
        styles.skeleton,
        { width, height, borderRadius },
        animatedStyle,
        style,
      ]}
    />
  );
}

// Text skeleton with multiple lines
export function SkeletonText({
  lines = 3,
  lastLineWidth = '60%',
  lineHeight = 14,
  gap = SPACING[2],
}) {
  return (
    <View style={[styles.textContainer, { gap }]}>
      {Array.from({ length: lines }).map((_, index) => (
        <Skeleton
          key={index}
          width={index === lines - 1 ? lastLineWidth : '100%'}
          height={lineHeight}
          borderRadius={RADIUS.sm}
        />
      ))}
    </View>
  );
}

// Avatar skeleton
export function SkeletonAvatar({ size = 48 }) {
  return (
    <Skeleton
      width={size}
      height={size}
      borderRadius={size / 2}
    />
  );
}

// Card skeleton for list items
export function SkeletonCard({ style }) {
  return (
    <View style={[styles.card, style]}>
      <View style={styles.cardRow}>
        <SkeletonAvatar size={48} />
        <View style={styles.cardContent}>
          <Skeleton width="70%" height={16} borderRadius={RADIUS.sm} />
          <Skeleton width="50%" height={12} borderRadius={RADIUS.sm} style={styles.cardSubtitle} />
        </View>
      </View>
    </View>
  );
}

// Request/Feedback card skeleton
export function SkeletonRequestCard({ style }) {
  return (
    <View style={[styles.requestCard, style]}>
      <View style={styles.requestHeader}>
        <Skeleton width={80} height={24} borderRadius={RADIUS.sm} />
        <Skeleton width={60} height={20} borderRadius={RADIUS.full} />
      </View>
      <SkeletonText lines={2} lineHeight={14} />
      <View style={styles.requestFooter}>
        <Skeleton width={100} height={12} borderRadius={RADIUS.sm} />
        <Skeleton width={80} height={12} borderRadius={RADIUS.sm} />
      </View>
    </View>
  );
}

// Stats card skeleton
export function SkeletonStatCard({ style }) {
  return (
    <View style={[styles.statCard, style]}>
      <Skeleton width={36} height={36} borderRadius={RADIUS.md} />
      <View style={styles.statContent}>
        <Skeleton width={40} height={20} borderRadius={RADIUS.sm} />
        <Skeleton width={60} height={12} borderRadius={RADIUS.sm} style={styles.statLabel} />
      </View>
    </View>
  );
}

// User card skeleton
export function SkeletonUserCard({ style }) {
  return (
    <View style={[styles.userCard, style]}>
      <SkeletonAvatar size={48} />
      <View style={styles.userContent}>
        <View style={styles.userHeader}>
          <Skeleton width="60%" height={16} borderRadius={RADIUS.sm} />
          <Skeleton width={50} height={18} borderRadius={RADIUS.full} />
        </View>
        <Skeleton width="80%" height={12} borderRadius={RADIUS.sm} style={styles.userInfo} />
        <Skeleton width="50%" height={12} borderRadius={RADIUS.sm} style={styles.userInfo} />
      </View>
    </View>
  );
}

// Announcement card skeleton
export function SkeletonAnnouncementCard({ style }) {
  return (
    <View style={[styles.announcementCard, style]}>
      <View style={styles.announcementHeader}>
        <Skeleton width={8} height="100%" borderRadius={RADIUS.sm} />
        <View style={styles.announcementContent}>
          <Skeleton width="80%" height={18} borderRadius={RADIUS.sm} />
          <Skeleton width="60%" height={12} borderRadius={RADIUS.sm} style={styles.announcementDate} />
        </View>
      </View>
      <SkeletonText lines={2} lineHeight={14} />
    </View>
  );
}

// Document card skeleton
export function SkeletonDocumentCard({ style }) {
  return (
    <View style={[styles.documentCard, style]}>
      <Skeleton width={44} height={44} borderRadius={RADIUS.lg} />
      <View style={styles.documentContent}>
        <Skeleton width="70%" height={16} borderRadius={RADIUS.sm} />
        <Skeleton width="40%" height={12} borderRadius={RADIUS.sm} style={styles.documentSize} />
      </View>
      <Skeleton width={32} height={32} borderRadius={RADIUS.md} />
    </View>
  );
}

// Full screen loading skeleton
export function SkeletonScreen({ type = 'list', count = 5 }) {
  const renderSkeletons = () => {
    switch (type) {
      case 'requests':
        return Array.from({ length: count }).map((_, index) => (
          <SkeletonRequestCard key={index} style={styles.listItem} />
        ));
      case 'users':
        return Array.from({ length: count }).map((_, index) => (
          <SkeletonUserCard key={index} style={styles.listItem} />
        ));
      case 'announcements':
        return Array.from({ length: count }).map((_, index) => (
          <SkeletonAnnouncementCard key={index} style={styles.listItem} />
        ));
      case 'documents':
        return Array.from({ length: count }).map((_, index) => (
          <SkeletonDocumentCard key={index} style={styles.listItem} />
        ));
      default:
        return Array.from({ length: count }).map((_, index) => (
          <SkeletonCard key={index} style={styles.listItem} />
        ));
    }
  };

  return (
    <View style={styles.screen}>
      {/* Stats row skeleton */}
      <View style={styles.statsRow}>
        <SkeletonStatCard style={styles.stat} />
        <SkeletonStatCard style={styles.stat} />
        <SkeletonStatCard style={styles.stat} />
      </View>

      {/* List skeletons */}
      {renderSkeletons()}
    </View>
  );
}

const styles = StyleSheet.create({
  skeleton: {
    backgroundColor: COLORS.neutral[200],
  },

  // Text
  textContainer: {
    width: '100%',
  },

  // Card
  card: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: SPACING[4],
    borderWidth: 1,
    borderColor: COLORS.neutral[100],
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING[3],
  },
  cardContent: {
    flex: 1,
    gap: SPACING[2],
  },
  cardSubtitle: {
    marginTop: SPACING[1],
  },

  // Request Card
  requestCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: SPACING[4],
    borderWidth: 1,
    borderColor: COLORS.neutral[100],
  },
  requestHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING[3],
  },
  requestFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: SPACING[3],
  },

  // Stat Card
  statCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: SPACING[3],
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING[3],
    borderWidth: 1,
    borderColor: COLORS.neutral[100],
  },
  statContent: {
    gap: SPACING[1],
  },
  statLabel: {
    marginTop: SPACING[1],
  },

  // User Card
  userCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: SPACING[4],
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING[3],
    borderWidth: 1,
    borderColor: COLORS.neutral[100],
  },
  userContent: {
    flex: 1,
  },
  userHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING[2],
  },
  userInfo: {
    marginTop: SPACING[1],
  },

  // Announcement Card
  announcementCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: SPACING[4],
    borderWidth: 1,
    borderColor: COLORS.neutral[100],
  },
  announcementHeader: {
    flexDirection: 'row',
    gap: SPACING[3],
    marginBottom: SPACING[3],
  },
  announcementContent: {
    flex: 1,
    gap: SPACING[2],
  },
  announcementDate: {
    marginTop: SPACING[1],
  },

  // Document Card
  documentCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    padding: SPACING[4],
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING[3],
    borderWidth: 1,
    borderColor: COLORS.neutral[100],
  },
  documentContent: {
    flex: 1,
    gap: SPACING[2],
  },
  documentSize: {
    marginTop: SPACING[1],
  },

  // Screen
  screen: {
    flex: 1,
    padding: SPACING[4],
  },
  statsRow: {
    flexDirection: 'row',
    gap: SPACING[2],
    marginBottom: SPACING[4],
  },
  stat: {
    flex: 1,
  },
  listItem: {
    marginBottom: SPACING[3],
  },
});

export default Skeleton;
