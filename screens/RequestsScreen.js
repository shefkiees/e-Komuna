// screens/RequestsScreen.js
// Requests screen - Redesigned

import React, { useEffect, useState } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  RefreshControl,
  StatusBar,
  Alert,
  Pressable,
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
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { COLORS, SPACING, RADIUS, SHADOWS, STATUS_CONFIG, LAYOUT } from '../constants/theme';
import { SPRING_CONFIGS } from '../constants/animations';
import Text from '../components/ui/Text';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import EmptyState from '../components/EmptyState';
import { LargeHeader } from '../components/navigation';

export default function RequestsScreen() {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(false);

  // Animations
  const headerProgress = useSharedValue(0);

  useEffect(() => {
    if (user) fetchRequests();
    headerProgress.value = withDelay(100, withSpring(1, SPRING_CONFIGS.gentle));
  }, [user]);

  const headerAnimatedStyle = useAnimatedStyle(() => ({
    opacity: headerProgress.value,
    transform: [
      { translateY: interpolate(headerProgress.value, [0, 1], [-20, 0]) },
    ],
  }));

  const fetchRequests = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('requests')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });
    if (data) setRequests(data);
    setLoading(false);
  };

  const handleDelete = (id) => {
    Alert.alert('Konfirmim', 'A jeni i sigurt qe doni ta fshini kete kerkese?', [
      { text: 'Anulo', style: 'cancel' },
      {
        text: 'Fshije',
        style: 'destructive',
        onPress: async () => {
          await supabase.from('requests').delete().eq('id', id).eq('status', 'pending');
          setRequests((prev) => prev.filter((r) => r.id !== id));
        },
      },
    ]);
  };

  const getStatusConfig = (item) => {
    if (item.status === 'approved') return STATUS_CONFIG.request.approved;
    if (item.status === 'rejected') return STATUS_CONFIG.request.rejected;
    if (item.is_read) return STATUS_CONFIG.request.review;
    return STATUS_CONFIG.request.pending;
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('sq-AL', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />

      {/* Header */}
      <Animated.View style={headerAnimatedStyle}>
        <View style={styles.header}>
          <View style={styles.headerIcon}>
            <Ionicons name="folder-open" size={24} color={COLORS.accent} />
          </View>
          <View style={styles.headerText}>
            <Text variant="title">Kerkesat e Mia</Text>
            <Text variant="bodySmall" color={COLORS.neutral[500]}>
              Paneli i komunikimit zyrtar
            </Text>
          </View>
        </View>
      </Animated.View>

      <ScrollView
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={fetchRequests}
            tintColor={COLORS.accent}
            colors={[COLORS.accent]}
          />
        }
      >
        {!loading && requests.length === 0 && (
          <EmptyState
            icon="documents-outline"
            title="Nuk keni asnje kerkese aktive"
            subtitle="Kerkesat tuaja do te shfaqen ketu"
          />
        )}

        {requests.map((item, index) => {
          const statusConfig = getStatusConfig(item);
          return (
            <Animated.View
              key={item.id}
              entering={FadeInDown.delay(index * 50).duration(300)}
            >
              <Card variant="elevated" style={styles.card}>
                {/* Status Badge Row */}
                <View style={styles.cardTop}>
                  <Badge
                    label={statusConfig.label}
                    icon={statusConfig.icon}
                    backgroundColor={statusConfig.bg}
                    textColor={statusConfig.text}
                    size="md"
                  />
                  {!item.is_read && <View style={styles.unreadDot} />}
                </View>

                {/* Title */}
                <View style={styles.titleRow}>
                  <Ionicons name="document-text" size={18} color={COLORS.accent} />
                  <Text variant="body" weight="semibold" numberOfLines={2} style={styles.cardTitle}>
                    {item.title}
                  </Text>
                </View>

                {/* Description */}
                <Text variant="bodySmall" color={COLORS.neutral[500]} numberOfLines={3} style={styles.description}>
                  {item.description}
                </Text>

                {/* Admin Reply */}
                {item.admin_reply && (
                  <View style={styles.replyBox}>
                    <View style={styles.replyHeader}>
                      <Ionicons name="business" size={14} color={COLORS.accent} />
                      <Text variant="labelSmall" color={COLORS.accent}>
                        PERGJIGJE ZYRTARE
                      </Text>
                    </View>
                    <Text variant="bodySmall" color={COLORS.neutral[600]} style={styles.replyText}>
                      {item.admin_reply}
                    </Text>
                  </View>
                )}

                {/* Divider */}
                <View style={styles.divider} />

                {/* Footer */}
                <View style={styles.footer}>
                  <View style={styles.metaRow}>
                    <View style={styles.metaItem}>
                      <Ionicons name="barcode-outline" size={14} color={COLORS.neutral[400]} />
                      <Text variant="caption" color={COLORS.neutral[500]}>
                        #{item.protocol_number || '---'}
                      </Text>
                    </View>
                    <View style={styles.metaItem}>
                      <Ionicons name="calendar-outline" size={14} color={COLORS.neutral[400]} />
                      <Text variant="caption" color={COLORS.neutral[500]}>
                        {formatDate(item.created_at)}
                      </Text>
                    </View>
                  </View>

                  {item.status === 'pending' && (
                    <Pressable style={styles.deleteBtn} onPress={() => handleDelete(item.id)}>
                      <Ionicons name="trash-outline" size={16} color={COLORS.semantic.error} />
                      <Text variant="caption" color={COLORS.semantic.error} weight="medium">
                        Fshije
                      </Text>
                    </Pressable>
                  )}
                </View>
              </Card>
            </Animated.View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: LAYOUT.screenPadding,
    paddingTop: SPACING[4],
    paddingBottom: SPACING[2],
    gap: SPACING[3],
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
  list: {
    padding: LAYOUT.screenPadding,
    paddingBottom: SPACING[10],
  },
  card: {
    marginBottom: SPACING[3],
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING[3],
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.accent,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING[2],
    marginBottom: SPACING[2],
  },
  cardTitle: {
    flex: 1,
  },
  description: {
    marginBottom: SPACING[3],
  },
  replyBox: {
    backgroundColor: COLORS.neutral[100],
    borderRadius: RADIUS.md,
    padding: SPACING[3],
    marginBottom: SPACING[3],
    borderLeftWidth: 3,
    borderLeftColor: COLORS.accent,
  },
  replyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING[2],
    marginBottom: SPACING[2],
  },
  replyText: {
    fontStyle: 'italic',
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.divider,
    marginVertical: SPACING[3],
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  metaRow: {
    flexDirection: 'row',
    gap: SPACING[4],
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING[1],
  },
  deleteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING[1],
    padding: SPACING[2],
  },
});
