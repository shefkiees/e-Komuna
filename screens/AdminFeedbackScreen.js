// screens/AdminFeedbackScreen.js
// Admin Feedback Management - Redesigned

import React, { useEffect, useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  RefreshControl,
  ActivityIndicator,
  Pressable,
  StatusBar,
  TextInput,
  Modal,
  Alert,
  Platform,
  KeyboardAvoidingView,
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
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../lib/supabase';
import { COLORS, SPACING, RADIUS, SHADOWS, LAYOUT, TYPOGRAPHY } from '../constants/theme';
import { SPRING_CONFIGS, DURATIONS } from '../constants/animations';
import { ADMIN_STATUS } from '../constants/adminTheme';
import { useProfiles } from '../hooks/useProfiles';
import Text from '../components/ui/Text';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import { BackButton } from '../components/navigation';
import EmptyState from '../components/EmptyState';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const TYPE_FILTERS = [
  { key: 'all', label: 'Te Gjitha' },
  { key: 'ankese', label: 'Ankesa' },
  { key: 'sugjerim', label: 'Sugjerime' },
];

const STATUS_FILTERS = [
  { key: 'all', label: 'Te Gjitha' },
  { key: 'new', label: 'Te Reja' },
  { key: 'reviewed', label: 'Shqyrtuar' },
  { key: 'resolved', label: 'Zgjidhur' },
];

export default function AdminFeedbackScreen({ navigation }) {
  const [feedback, setFeedback] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [stats, setStats] = useState({ total: 0, new: 0, resolved: 0 });

  // Reply modal state
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedFeedback, setSelectedFeedback] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Profile hook for user names
  const { getProfileName, getProfileInitials, refreshProfiles } = useProfiles();

  // Animations
  const headerProgress = useSharedValue(0);
  const contentProgress = useSharedValue(0);

  useEffect(() => {
    headerProgress.value = withDelay(100, withSpring(1, SPRING_CONFIGS.gentle));
    contentProgress.value = withDelay(200, withSpring(1, SPRING_CONFIGS.gentle));
    loadFeedback();
  }, []);

  const headerAnimatedStyle = useAnimatedStyle(() => ({
    opacity: headerProgress.value,
    transform: [{ translateY: interpolate(headerProgress.value, [0, 1], [-20, 0]) }],
  }));

  const contentAnimatedStyle = useAnimatedStyle(() => ({
    opacity: contentProgress.value,
    transform: [{ translateY: interpolate(contentProgress.value, [0, 1], [20, 0]) }],
  }));

  const loadFeedback = async () => {
    if (!refreshing) setLoading(true);
    try {
      await refreshProfiles();

      const { data, error } = await supabase
        .from('feedback')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      if (data) {
        setFeedback(data);
        calculateStats(data);
      }
    } catch (error) {
      console.error('Error loading feedback:', error);
      Alert.alert('Gabim', 'Nuk u ngarkuan ankesat/sugjerimet');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const calculateStats = (data) => {
    setStats({
      total: data.length,
      new: data.filter((f) => f.status === 'new').length,
      resolved: data.filter((f) => f.status === 'resolved').length,
    });
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadFeedback();
  };

  const updateStatus = async (id, newStatus) => {
    try {
      const { error } = await supabase.from('feedback').update({ status: newStatus }).eq('id', id);

      if (error) throw error;

      setFeedback((prev) => prev.map((f) => (f.id === id ? { ...f, status: newStatus } : f)));

      const updatedFeedback = feedback.map((f) =>
        f.id === id ? { ...f, status: newStatus } : f
      );
      calculateStats(updatedFeedback);

      Alert.alert('Sukses', 'Statusi u perditesua');
    } catch (error) {
      console.error('Error updating status:', error);
      Alert.alert('Gabim', 'Nuk u perditesua statusi');
    }
  };

  const filteredFeedback = feedback.filter((f) => {
    const typeMatch = typeFilter === 'all' || f.type === typeFilter;
    const statusMatch = statusFilter === 'all' || f.status === statusFilter;
    return typeMatch && statusMatch;
  });

  const getTypeConfig = (type) => {
    return ADMIN_STATUS.feedbackType[type] || ADMIN_STATUS.feedbackType.sugjerim;
  };

  const getStatusConfig = (status) => {
    return ADMIN_STATUS.feedback[status] || ADMIN_STATUS.feedback.new;
  };

  const openReplyModal = (item) => {
    setSelectedFeedback(item);
    setReplyText(item.admin_reply || '');
    setModalVisible(true);
  };

  const handleSubmitReply = async () => {
    if (!selectedFeedback) return;

    setSubmitting(true);
    try {
      const updateData = {
        status: 'reviewed',
      };

      if (replyText.trim()) {
        updateData.admin_reply = replyText.trim();
      }

      const { error } = await supabase
        .from('feedback')
        .update(updateData)
        .eq('id', selectedFeedback.id);

      if (error) throw error;

      setFeedback((prev) =>
        prev.map((f) => (f.id === selectedFeedback.id ? { ...f, ...updateData } : f))
      );

      const updatedFeedback = feedback.map((f) =>
        f.id === selectedFeedback.id ? { ...f, ...updateData } : f
      );
      calculateStats(updatedFeedback);

      setModalVisible(false);
      setSelectedFeedback(null);
      setReplyText('');
      Alert.alert('Sukses', 'Pergjigja u ruajt me sukses');
    } catch (error) {
      console.error('Error updating feedback:', error);
      Alert.alert('Gabim', 'Nuk u ruajt pergjigja');
    }
    setSubmitting(false);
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
          <BackButton onPress={() => navigation.goBack()} />
          <View style={styles.headerContent}>
            <View style={styles.headerIcon}>
              <Ionicons name="chatbubble-ellipses" size={24} color={COLORS.accent} />
            </View>
            <View style={styles.headerText}>
              <Text variant="title">Ankesa & Sugjerime</Text>
              <Text variant="bodySmall" color={COLORS.neutral[500]}>
                Menaxho feedback-un e qytetareve
              </Text>
            </View>
          </View>
        </Animated.View>

        <Animated.View style={contentAnimatedStyle}>
          {/* Stats Cards */}
          <View style={styles.statsRow}>
            <StatCard
              icon="chatbubbles"
              label="Gjithsej"
              value={stats.total}
              color={COLORS.accent}
            />
            <StatCard
              icon="mail-unread"
              label="Te Reja"
              value={stats.new}
              color={COLORS.semantic.warning}
            />
            <StatCard
              icon="checkmark-done"
              label="Zgjidhur"
              value={stats.resolved}
              color={COLORS.semantic.success}
            />
          </View>

          {/* Type Filter */}
          <View style={styles.filterSection}>
            <Text variant="label" color={COLORS.neutral[500]} style={styles.filterLabel}>
              TIPI
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {TYPE_FILTERS.map((filter) => (
                <FilterChip
                  key={filter.key}
                  label={filter.label}
                  selected={typeFilter === filter.key}
                  onPress={() => setTypeFilter(filter.key)}
                />
              ))}
            </ScrollView>
          </View>

          {/* Status Filter */}
          <View style={styles.filterSection}>
            <Text variant="label" color={COLORS.neutral[500]} style={styles.filterLabel}>
              STATUSI
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {STATUS_FILTERS.map((filter) => (
                <FilterChip
                  key={filter.key}
                  label={filter.label}
                  selected={statusFilter === filter.key}
                  onPress={() => setStatusFilter(filter.key)}
                />
              ))}
            </ScrollView>
          </View>

          {/* Feedback List */}
          <View style={styles.listContainer}>
            {filteredFeedback.length === 0 ? (
              <EmptyState
                icon="chatbubble-ellipses-outline"
                title="Nuk ka feedback"
                subtitle="Nuk ka ankesa ose sugjerime ne kete kategori"
              />
            ) : (
              filteredFeedback.map((item, index) => (
                <Animated.View
                  key={item.id}
                  entering={FadeInDown.delay(index * 50).duration(300)}
                >
                  <FeedbackCard
                    item={item}
                    typeConfig={getTypeConfig(item.type)}
                    statusConfig={getStatusConfig(item.status)}
                    userName={getProfileName(item.user_id)}
                    userInitials={getProfileInitials(item.user_id)}
                    onPress={() => openReplyModal(item)}
                    onUpdateStatus={updateStatus}
                  />
                </Animated.View>
              ))
            )}
          </View>
        </Animated.View>
      </ScrollView>

      {/* Reply Modal */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text variant="subtitle" weight="semibold">
                Pergjigju Feedback-ut
              </Text>
              <Pressable onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color={COLORS.neutral[500]} />
              </Pressable>
            </View>

            {selectedFeedback && (
              <ScrollView style={styles.modalBody}>
                {/* Feedback Info */}
                <Card variant="outlined" style={styles.feedbackInfo}>
                  <View style={styles.feedbackTypeBadge}>
                    <Text variant="caption" weight="bold" color={COLORS.neutral[600]}>
                      {selectedFeedback.type?.toUpperCase() || 'FEEDBACK'}
                    </Text>
                  </View>
                  <Text
                    variant="body"
                    color={COLORS.neutral[700]}
                    style={styles.feedbackInfoMessage}
                  >
                    {selectedFeedback.message}
                  </Text>
                  <Text variant="caption" color={COLORS.accent}>
                    Nga: {getProfileName(selectedFeedback.user_id)}
                  </Text>
                </Card>

                {/* Reply Input */}
                <Text variant="label" color={COLORS.neutral[600]} style={styles.inputLabel}>
                  PERGJIGJA JUAJ
                </Text>
                <TextInput
                  style={styles.replyInput}
                  placeholder="Shkruani pergjigjen tuaj..."
                  placeholderTextColor={COLORS.neutral[400]}
                  value={replyText}
                  onChangeText={setReplyText}
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top"
                />
              </ScrollView>
            )}

            {/* Modal Actions */}
            <View style={styles.modalActions}>
              <Pressable style={styles.cancelButton} onPress={() => setModalVisible(false)}>
                <Text variant="body" weight="semibold" color={COLORS.neutral[500]}>
                  Anulo
                </Text>
              </Pressable>
              <Button
                title="Ruaj Pergjigjen"
                onPress={handleSubmitReply}
                loading={submitting}
                style={styles.submitButton}
              />
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

// Stat card component
function StatCard({ icon, label, value, color }) {
  return (
    <View style={[styles.statCard, { borderTopColor: color }]}>
      <Ionicons name={icon} size={24} color={color} />
      <Text variant="subtitle" weight="bold" color={color} style={styles.statValue}>
        {value}
      </Text>
      <Text variant="caption" color={COLORS.neutral[500]}>
        {label}
      </Text>
    </View>
  );
}

// Filter chip component
function FilterChip({ label, selected, onPress }) {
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
      style={[styles.filterChip, selected && styles.filterChipActive, animatedStyle]}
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

// Feedback card component
function FeedbackCard({
  item,
  typeConfig,
  statusConfig,
  userName,
  userInitials,
  onPress,
  onUpdateStatus,
}) {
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
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
    >
      <Card variant="elevated" style={styles.feedbackCard}>
        {/* Card Header */}
        <View style={styles.cardHeader}>
          <View style={styles.badges}>
            <View style={[styles.badge, { backgroundColor: typeConfig.bg }]}>
              <Ionicons name={typeConfig.icon} size={12} color={typeConfig.text} />
              <Text variant="caption" weight="bold" color={typeConfig.text}>
                {typeConfig.label}
              </Text>
            </View>
            <View style={[styles.badge, { backgroundColor: statusConfig.bg }]}>
              <Ionicons name={statusConfig.icon} size={12} color={statusConfig.text} />
              <Text variant="caption" weight="bold" color={statusConfig.text}>
                {statusConfig.label}
              </Text>
            </View>
          </View>
        </View>

        {/* Message */}
        <Text variant="body" color={COLORS.neutral[700]} style={styles.message}>
          {item.message}
        </Text>

        {/* Admin Reply Preview */}
        {item.admin_reply && (
          <View style={styles.replyPreview}>
            <Ionicons name="chatbubble" size={12} color={COLORS.neutral[400]} />
            <Text
              variant="caption"
              color={COLORS.neutral[500]}
              numberOfLines={1}
              style={styles.replyPreviewText}
            >
              {item.admin_reply}
            </Text>
          </View>
        )}

        {/* User & Date */}
        <View style={styles.cardMeta}>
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
          <View style={styles.dateInfo}>
            <Ionicons name="calendar-outline" size={12} color={COLORS.neutral[400]} />
            <Text variant="caption" color={COLORS.neutral[500]}>
              {new Date(item.created_at).toLocaleDateString('sq-AL')}
            </Text>
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actions}>
          {item.status !== 'reviewed' && item.status !== 'resolved' && (
            <Pressable
              style={[styles.actionBtn, styles.reviewBtn]}
              onPress={() => onUpdateStatus(item.id, 'reviewed')}
            >
              <Ionicons name="eye" size={16} color="#075985" />
              <Text variant="caption" weight="semibold" color="#075985">
                Shqyrto
              </Text>
            </Pressable>
          )}
          {item.status !== 'resolved' && (
            <Pressable
              style={[styles.actionBtn, styles.resolveBtn]}
              onPress={() => onUpdateStatus(item.id, 'resolved')}
            >
              <Ionicons name="checkmark-done" size={16} color="#166534" />
              <Text variant="caption" weight="semibold" color="#166534">
                Zgjidh
              </Text>
            </Pressable>
          )}
          <Pressable style={[styles.actionBtn, styles.replyBtn]} onPress={onPress}>
            <Ionicons name="chatbubble-outline" size={16} color={COLORS.accent} />
            <Text variant="caption" weight="semibold" color={COLORS.accent}>
              Pergjigju
            </Text>
          </Pressable>
          {item.status === 'resolved' && (
            <View style={styles.resolvedIndicator}>
              <Ionicons name="checkmark-circle" size={18} color={COLORS.semantic.success} />
              <Text variant="caption" weight="semibold" color={COLORS.semantic.success}>
                E zgjidhur
              </Text>
            </View>
          )}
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

  // Stats
  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: LAYOUT.screenPadding,
    gap: SPACING[3],
    marginBottom: SPACING[4],
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.surface,
    padding: SPACING[4],
    borderRadius: RADIUS.md,
    alignItems: 'center',
    borderTopWidth: 3,
    ...SHADOWS.sm,
  },
  statValue: {
    marginTop: SPACING[1],
  },

  // Filters
  filterSection: {
    paddingHorizontal: LAYOUT.screenPadding,
    marginBottom: SPACING[3],
  },
  filterLabel: {
    marginBottom: SPACING[2],
    letterSpacing: 0.5,
  },
  filterChip: {
    paddingHorizontal: SPACING[4],
    paddingVertical: SPACING[2],
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.full,
    marginRight: SPACING[2],
    borderWidth: 1,
    borderColor: COLORS.neutral[200],
  },
  filterChipActive: {
    backgroundColor: COLORS.accent,
    borderColor: COLORS.accent,
  },

  // List
  listContainer: {
    paddingHorizontal: LAYOUT.screenPadding,
    paddingTop: SPACING[2],
  },

  // Feedback Card
  feedbackCard: {
    marginBottom: SPACING[3],
  },
  cardHeader: {
    marginBottom: SPACING[3],
  },
  badges: {
    flexDirection: 'row',
    gap: SPACING[2],
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING[3],
    paddingVertical: SPACING[1],
    borderRadius: RADIUS.full,
    gap: SPACING[1],
  },
  message: {
    lineHeight: 22,
    marginBottom: SPACING[4],
  },
  cardMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: SPACING[3],
    borderTopWidth: 1,
    borderTopColor: COLORS.divider,
    marginBottom: SPACING[3],
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING[2],
  },
  avatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.accent,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dateInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING[1],
  },
  replyPreview: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING[2],
    backgroundColor: COLORS.neutral[100],
    padding: SPACING[2],
    borderRadius: RADIUS.sm,
    marginBottom: SPACING[3],
  },
  replyPreviewText: {
    flex: 1,
    fontStyle: 'italic',
  },

  // Actions
  actions: {
    flexDirection: 'row',
    gap: SPACING[2],
    flexWrap: 'wrap',
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING[1],
    paddingHorizontal: SPACING[3],
    paddingVertical: SPACING[2],
    borderRadius: RADIUS.full,
  },
  reviewBtn: {
    backgroundColor: '#E0F2FE',
  },
  resolveBtn: {
    backgroundColor: '#DCFCE7',
  },
  replyBtn: {
    backgroundColor: COLORS.neutral[100],
  },
  resolvedIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING[1],
  },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
    maxHeight: '85%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING[5],
    borderBottomWidth: 1,
    borderBottomColor: COLORS.divider,
  },
  modalBody: {
    padding: SPACING[5],
  },
  feedbackInfo: {
    marginBottom: SPACING[5],
  },
  feedbackTypeBadge: {
    backgroundColor: COLORS.neutral[200],
    paddingHorizontal: SPACING[2],
    paddingVertical: SPACING[1],
    borderRadius: RADIUS.sm,
    alignSelf: 'flex-start',
    marginBottom: SPACING[3],
  },
  feedbackInfoMessage: {
    lineHeight: 20,
    marginBottom: SPACING[2],
  },
  inputLabel: {
    marginBottom: SPACING[2],
    letterSpacing: 0.5,
  },
  replyInput: {
    backgroundColor: COLORS.neutral[50],
    borderRadius: RADIUS.md,
    padding: SPACING[4],
    fontSize: TYPOGRAPHY.fontSize.base,
    color: COLORS.text,
    minHeight: 100,
    borderWidth: 1,
    borderColor: COLORS.neutral[200],
  },
  modalActions: {
    flexDirection: 'row',
    padding: SPACING[5],
    gap: SPACING[3],
    borderTopWidth: 1,
    borderTopColor: COLORS.divider,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: SPACING[4],
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.neutral[100],
    alignItems: 'center',
  },
  submitButton: {
    flex: 2,
  },
});
