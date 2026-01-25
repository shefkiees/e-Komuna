// screens/AdminRequestsScreen.js

import React, { useEffect, useState, useMemo, useCallback } from 'react';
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
  FadeInDown,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../lib/supabase';
import { COLORS, SPACING, RADIUS, SHADOWS, LAYOUT } from '../constants/theme';
import { useProfiles } from '../hooks/useProfiles';
import Text from '../components/ui/Text';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import { BackButton } from '../components/navigation';
import EmptyState from '../components/EmptyState';

// --- CONFIGURATION ---
const FILTER_TABS = [
  { key: 'all', label: 'Të Gjitha' },
  { key: 'pending', label: 'Në Pritje' },
  { key: 'review', label: 'Shqyrtim' },
  { key: 'approved', label: 'Aprovuar' },
  { key: 'rejected', label: 'Refuzuar' },
];

const STATUS_CONFIG = {
  pending: { label: 'Në Pritje', color: COLORS.semantic.warning, icon: 'time-outline' },
  review: { label: 'Në Shqyrtim', color: COLORS.semantic.info, icon: 'eye-outline' },
  approved: { label: 'Aprovuar', color: COLORS.semantic.success, icon: 'checkmark-circle-outline' },
  rejected: { label: 'Refuzuar', color: COLORS.semantic.error, icon: 'close-circle-outline' },
};

// --- CUSTOM HOOK (LOGIC LAYER) ---
const useAdminRequests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { refreshProfiles } = useProfiles();

  const fetchRequests = useCallback(async (isRefresh = false) => {
    if (!isRefresh) setLoading(true);
    try {
      await refreshProfiles();
      const { data, error } = await supabase
        .from('requests')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setRequests(data || []);
    } catch (error) {
      console.error('Error fetching requests:', error);
      Alert.alert('Gabim', 'Nuk u ngarkuan kërkesat.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [refreshProfiles]);

  const updateRequestStatus = async (id, status, reply) => {
    try {
      const updateData = { status, is_read: true, admin_reply: reply?.trim() || null };
      const { error } = await supabase.from('requests').update(updateData).eq('id', id);

      if (error) throw error;

      setRequests(prev => prev.map(r => (r.id === id ? { ...r, ...updateData } : r)));
      return { success: true };
    } catch (error) {
      console.error('Error updating request:', error);
      return { success: false, error };
    }
  };

  const markAsRead = async (id) => {
    // Optimistic update
    setRequests(prev => prev.map(r => (r.id === id ? { ...r, is_read: true } : r)));
    await supabase.from('requests').update({ is_read: true }).eq('id', id);
  };

  const stats = useMemo(() => {
    return {
      all: requests.length,
      pending: requests.filter(r => r.status === 'pending').length,
      review: requests.filter(r => r.status === 'review').length,
      approved: requests.filter(r => r.status === 'approved').length,
      rejected: requests.filter(r => r.status === 'rejected').length,
    };
  }, [requests]);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  return {
    requests,
    loading,
    refreshing,
    stats,
    refresh: () => { setRefreshing(true); fetchRequests(true); },
    updateRequestStatus,
    markAsRead,
  };
};

// --- MAIN COMPONENT ---
export default function AdminRequestsScreen({ navigation }) {
  const { requests, loading, refreshing, stats, refresh, updateRequestStatus, markAsRead } = useAdminRequests();
  const [activeFilter, setActiveFilter] = useState('all');

  // Modal State
  const [modalData, setModalData] = useState({ visible: false, request: null });
  const { getProfileName, getProfileInitials } = useProfiles();

  // Filter Logic
  const filteredRequests = useMemo(() =>
    activeFilter === 'all' ? requests : requests.filter(r => r.status === activeFilter),
    [activeFilter, requests]);

  const handleCardPress = useCallback((request) => {
    if (!request.is_read) markAsRead(request.id);
    setModalData({ visible: true, request });
  }, [markAsRead]);

  const handleModalSubmit = async (status, reply) => {
    const result = await updateRequestStatus(modalData.request.id, status, reply);
    if (result.success) {
      setModalData({ visible: false, request: null });
      Alert.alert('Sukses', 'Statusi u përditësua.');
    } else {
      Alert.alert('Gabim', 'Ndodhi një problem gjatë përditësimit.');
    }
  };

  if (loading) return <LoadingScreen />;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />

      {/* Header Fixed */}
      <View style={styles.headerContainer}>
        <BackButton onPress={() => navigation.goBack()} />
        <View>
          <Text variant="title" style={{ marginBottom: 2 }}>Menaxhimi i Kërkesave</Text>
          <Text variant="caption" color={COLORS.neutral[500]}>Paneli Administrativ</Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={COLORS.accent} />}
        showsVerticalScrollIndicator={false}
      >
        {/* Statistics Section (UPDATED DESIGN) */}
        <StatsSection stats={stats} />

        {/* Filters Section */}
        <FilterSection
          tabs={FILTER_TABS}
          activeFilter={activeFilter}
          onSelect={setActiveFilter}
          stats={stats}
        />

        {/* Request List */}
        <View style={styles.listContainer}>
          {filteredRequests.length === 0 ? (
            <EmptyState
              icon="folder-open-outline"
              title="Asnjë kërkesë"
              subtitle="Nuk u gjet asnjë kërkesë në këtë kategori."
            />
          ) : (
            filteredRequests.map((req, index) => (
              <RequestItem
                key={req.id}
                request={req}
                index={index}
                profileName={getProfileName(req.user_id)}
                profileInitials={getProfileInitials(req.user_id)}
                onPress={() => handleCardPress(req)}
              />
            ))
          )}
        </View>
      </ScrollView>

      {/* Action Modal */}
      <ActionModal
        visible={modalData.visible}
        request={modalData.request}
        onClose={() => setModalData({ visible: false, request: null })}
        onSubmit={handleModalSubmit}
        profileName={modalData.request ? getProfileName(modalData.request.user_id) : ''}
      />
    </SafeAreaView>
  );
}

// --- SUB-COMPONENTS ---

const LoadingScreen = () => (
  <View style={styles.centerContainer}>
    <ActivityIndicator size="large" color={COLORS.accent} />
  </View>
);

// NEW BOX DESIGN FOR STATS
const StatsSection = ({ stats }) => (
  <ScrollView
    horizontal
    showsHorizontalScrollIndicator={false}
    contentContainerStyle={styles.statsRow}
  >
    <StatCard
      label="Gjithsej"
      count={stats.all}
      color={COLORS.accent}
      icon="apps-outline"
    />
    <StatCard
      label="Në Pritje"
      count={stats.pending}
      color={COLORS.semantic.warning}
      icon="time-outline"
    />
    <StatCard
      label="Shqyrtim"
      count={stats.review}
      color={COLORS.semantic.info}
      icon="eye-outline"
    />
    <StatCard
      label="Aprovuar"
      count={stats.approved}
      color={COLORS.semantic.success}
      icon="checkmark-circle-outline"
    />
    <StatCard
      label="Refuzuar"
      count={stats.rejected}
      color={COLORS.semantic.error}
      icon="close-circle-outline"
    />
  </ScrollView>
);

const StatCard = ({ label, count, color, icon }) => (
  <View style={[styles.statCard, { backgroundColor: color + '15' }]}>
    <View style={styles.statHeader}>
      <View style={[styles.statIconContainer, { backgroundColor: color + '20' }]}>
        <Ionicons name={icon} size={20} color={color} />
      </View>
    </View>
    <View style={styles.statContent}>
      <Text variant="h2" weight="bold" color={COLORS.text} style={{ fontSize: 28, lineHeight: 34 }}>
        {count}
      </Text>
      <Text variant="caption" weight="semibold" color={COLORS.neutral[500]}>
        {label}
      </Text>
    </View>
  </View>
);

const FilterSection = ({ tabs, activeFilter, onSelect, stats }) => (
  <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
    {tabs.map((tab) => (
      <Pressable
        key={tab.key}
        onPress={() => onSelect(tab.key)}
        style={[styles.filterTab, activeFilter === tab.key && styles.filterTabActive]}
      >
        <Text
          variant="bodySmall"
          color={activeFilter === tab.key ? COLORS.white : COLORS.neutral[600]}
          weight={activeFilter === tab.key ? 'semibold' : 'regular'}
        >
          {tab.label}
        </Text>
        {stats[tab.key] > 0 && (
          <View style={[styles.badge, activeFilter === tab.key ? { backgroundColor: 'rgba(255,255,255,0.2)' } : {}]}>
            <Text variant="caption" weight="bold" color={activeFilter === tab.key ? COLORS.white : COLORS.neutral[600]} style={{ fontSize: 10 }}>
              {stats[tab.key]}
            </Text>
          </View>
        )}
      </Pressable>
    ))}
  </ScrollView>
);

const RequestItem = React.memo(({ request, index, profileName, profileInitials, onPress }) => {
  const status = STATUS_CONFIG[request.status] || STATUS_CONFIG.pending;

  return (
    <Animated.View entering={FadeInDown.delay(index * 50).springify()}>
      <Pressable onPress={onPress} style={({ pressed }) => [styles.requestItemWrapper, pressed && { transform: [{ scale: 0.98 }] }]}>
        <Card variant="elevated" style={styles.requestCard}>
          <View style={styles.cardHeader}>
            <View style={[styles.statusPill, { backgroundColor: status.color + '20' }]}>
              <Ionicons name={status.icon} size={14} color={status.color} />
              <Text variant="caption" weight="bold" color={status.color}>{status.label}</Text>
            </View>
            <Text variant="caption" color={COLORS.neutral[400]}>
              {new Date(request.created_at).toLocaleDateString('sq-AL')}
            </Text>
          </View>

          <View style={styles.cardBody}>
            <Text variant="subtitle" weight="semibold" numberOfLines={1}>{request.title}</Text>
            <Text variant="bodySmall" color={COLORS.neutral[500]} numberOfLines={2} style={{ marginTop: 4 }}>
              {request.description}
            </Text>
          </View>

          <View style={styles.cardFooter}>
            <View style={styles.userInfo}>
              <View style={styles.avatarSmall}><Text variant="caption" color={COLORS.white} weight="bold">{profileInitials}</Text></View>
              <Text variant="caption" weight="medium" color={COLORS.neutral[700]}>{profileName}</Text>
            </View>
            {!request.is_read && <View style={styles.unreadIndicator} />}
          </View>
        </Card>
      </Pressable>
    </Animated.View>
  );
});

// --- UPDATED MODAL WITH ICON ---
const ActionModal = ({ visible, request, onClose, onSubmit, profileName }) => {
  const [reply, setReply] = useState('');
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (request) {
      setReply(request.admin_reply || '');
      setStatus(request.status);
    }
  }, [request]);

  const handleSubmit = async () => {
    setLoading(true);
    await onSubmit(status, reply);
    setLoading(false);
  };

  if (!visible || !request) return null;

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text variant="subtitle" weight="bold">Shqyrto Kërkesën</Text>
            <Pressable onPress={onClose} style={styles.closeButton}>
              <Ionicons name="close" size={24} color={COLORS.text} />
            </Pressable>
          </View>

          <ScrollView style={styles.modalBody}>
            <View style={styles.detailBlock}>
              <Text variant="caption" color={COLORS.neutral[500]}>KËRKUESI</Text>
              <Text variant="body" weight="medium">{profileName}</Text>
            </View>

            <View style={styles.detailBlock}>
              <Text variant="caption" color={COLORS.neutral[500]}>PËRSHKRIMI</Text>
              <Text variant="bodySmall" style={{ lineHeight: 20 }}>{request.description}</Text>
            </View>

            <View style={styles.divider} />

            <Text variant="label" style={{ marginBottom: 10 }}>Veprimi Administrativ</Text>
            <View style={styles.statusGrid}>
              {Object.entries(STATUS_CONFIG).map(([key, config]) => (
                <Pressable
                  key={key}
                  style={[styles.statusOption, status === key && { borderColor: config.color, backgroundColor: config.color + '10' }]}
                  onPress={() => setStatus(key)}
                >
                  <Ionicons name={status === key ? 'radio-button-on' : 'radio-button-off'} color={status === key ? config.color : COLORS.neutral[400]} size={18} />
                  <Text variant="caption" weight="semibold" color={status === key ? config.color : COLORS.neutral[600]}>{config.label}</Text>
                </Pressable>
              ))}
            </View>

            <Text variant="label" style={{ marginTop: 20, marginBottom: 8 }}>Përgjigja (Opsionale)</Text>
            <TextInput
              style={styles.textArea}
              placeholder="Shkruani një shënim për qytetarin..."
              placeholderTextColor={COLORS.neutral[400]}
              multiline
              value={reply}
              onChangeText={setReply}
              textAlignVertical="top"
            />
          </ScrollView>

          <View style={styles.modalFooter}>
            {/* ADDED ICON HERE */}
            <Button
              title="Ruaj & Dërgo"
              icon="send"
              onPress={handleSubmit}
              loading={loading}
              style={{ width: '100%' }}
            />
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

// --- STYLES ---
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  headerContainer: { flexDirection: 'row', alignItems: 'center', padding: SPACING[4], gap: SPACING[3] },
  scrollContent: { paddingBottom: 100 },

  // Stats (UPDATED BOX STYLE)
  statsRow: {
    paddingHorizontal: LAYOUT.screenPadding,
    gap: SPACING[3],
    paddingBottom: SPACING[4]
  },
  statCard: {
    borderRadius: 20,
    padding: SPACING[4],
    minWidth: 140,
    height: 130,
    justifyContent: 'space-between',
  },
  statHeader: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    marginBottom: SPACING[2],
  },
  statIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statContent: {
    gap: 4
  },

  // Filter
  filterRow: { paddingHorizontal: LAYOUT.screenPadding, gap: SPACING[2], paddingBottom: SPACING[4] },
  filterTab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.neutral[200],
    gap: 6
  },
  filterTabActive: { backgroundColor: COLORS.accent, borderColor: COLORS.accent },
  badge: { backgroundColor: COLORS.neutral[100], borderRadius: 10, paddingHorizontal: 6, paddingVertical: 2 },

  // List
  listContainer: { paddingHorizontal: LAYOUT.screenPadding },
  requestItemWrapper: { marginBottom: SPACING[3] },
  requestCard: { padding: SPACING[4] },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: SPACING[2] },
  statusPill: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12, gap: 4 },
  cardBody: { marginBottom: SPACING[3] },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: SPACING[3], borderTopWidth: 1, borderColor: COLORS.divider },
  userInfo: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  avatarSmall: { width: 24, height: 24, borderRadius: 12, backgroundColor: COLORS.accent, alignItems: 'center', justifyContent: 'center' },
  unreadIndicator: { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.semantic.error },

  // Modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContainer: { backgroundColor: COLORS.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: '90%' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, borderBottomWidth: 1, borderColor: COLORS.divider },
  modalBody: { padding: 20 },
  detailBlock: { marginBottom: 16 },
  divider: { height: 1, backgroundColor: COLORS.divider, marginVertical: 16 },
  statusGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  statusOption: { flexDirection: 'row', alignItems: 'center', padding: 10, borderRadius: 8, borderWidth: 1, borderColor: COLORS.neutral[200], gap: 8, width: '48%' },
  textArea: { backgroundColor: COLORS.neutral[50], borderRadius: 12, padding: 12, height: 100, borderWidth: 1, borderColor: COLORS.neutral[200], fontSize: 16 },
  modalFooter: { padding: 20, borderTopWidth: 1, borderColor: COLORS.divider, paddingBottom: 40 },
  closeButton: { padding: 4 },
});