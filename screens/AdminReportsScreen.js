// screens/AdminReportsScreen.js
// Professional Admin Dashboard Design

import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
  Alert,
  Modal,
  Image,
  Dimensions,
  Pressable,
  StatusBar,
  Platform,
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
import { ADMIN_STATUS } from '../constants/adminTheme';
import { useProfiles } from '../hooks/useProfiles';
import Text from '../components/ui/Text';
import Card from '../components/ui/Card'; // Sigurohu që Card e mbështet stilimin custom
import { BackButton } from '../components/navigation';
import EmptyState from '../components/EmptyState';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);
const { width: SCREEN_WIDTH } = Dimensions.get('window');

// Professional Color Palette Enhancements
const DASHBOARD_COLORS = {
  bg: '#F3F4F6', // Cool Gray background
  card: '#FFFFFF',
  border: '#E5E7EB',
  primary: COLORS.accent,
  text: '#111827',
  textSecondary: '#6B7280',
};

const CATEGORY_FILTERS = [
  { key: 'all', label: 'Të Gjitha', icon: 'grid' },
  { key: 'infrastructure', label: 'Infrastrukturë', icon: 'construct' },
  { key: 'trash', label: 'Mbeturina', icon: 'trash' },
  { key: 'lighting', label: 'Ndriçimi', icon: 'flash' }, // Changed to flash for sharper icon
  { key: 'other', label: 'Tjetër', icon: 'ellipsis-horizontal' },
];

const STATUS_OPTIONS = [
  { key: 'pending', label: 'Pritje', icon: 'time-outline', color: '#F59E0B' }, // Amber
  { key: 'in_progress', label: 'Proces', icon: 'sync-outline', color: '#3B82F6' }, // Blue
  { key: 'resolved', label: 'Zgjidhur', icon: 'checkmark-circle-outline', color: '#10B981' }, // Emerald
];

export default function AdminReportsScreen({ navigation }) {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [stats, setStats] = useState({ total: 0, pending: 0, in_progress: 0, resolved: 0 });

  // Modal & Profiles
  const [imageModalVisible, setImageModalVisible] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const { getProfileName, getProfileInitials, refreshProfiles } = useProfiles();

  // Animations
  const headerProgress = useSharedValue(0);

  useEffect(() => {
    headerProgress.value = withDelay(100, withSpring(1, SPRING_CONFIGS.gentle));
  }, []);

  const headerAnimatedStyle = useAnimatedStyle(() => ({
    opacity: headerProgress.value,
    transform: [{ translateY: interpolate(headerProgress.value, [0, 1], [-10, 0]) }],
  }));

  useFocusEffect(
    useCallback(() => {
      loadReports();
    }, [])
  );

  const loadReports = async () => {
    if (!refreshing) setLoading(true);
    try {
      await refreshProfiles();
      const { data, error } = await supabase
        .from('reports')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      if (data) {
        const reportsWithImages = data.map((report) => {
          if (report.image_url) {
            const { data: urlData } = supabase.storage
              .from('report-images')
              .getPublicUrl(report.image_url);
            return { ...report, publicImageUrl: urlData?.publicUrl };
          }
          return report;
        });
        setReports(reportsWithImages);
        calculateStats(reportsWithImages);
      }
    } catch (error) {
      console.error('Error:', error);
      Alert.alert('Gabim', 'Dështoi ngarkimi i të dhënave');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const calculateStats = (data) => {
    setStats({
      total: data.length,
      pending: data.filter((r) => r.status === 'pending' || !r.status).length,
      in_progress: data.filter((r) => r.status === 'in_progress').length,
      resolved: data.filter((r) => r.status === 'resolved').length,
    });
  };

  const updateStatus = async (id, newStatus) => {
    // Optimistic Update
    const oldReports = [...reports];
    const updatedReports = reports.map((r) =>
      r.id === id ? { ...r, status: newStatus } : r
    );
    setReports(updatedReports);
    calculateStats(updatedReports);

    try {
      const { error } = await supabase
        .from('reports')
        .update({ status: newStatus })
        .eq('id', id);
      if (error) throw error;
    } catch (error) {
      setReports(oldReports); // Revert on error
      Alert.alert('Gabim', 'Nuk u përditësua statusi');
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadReports();
  };

  const filteredReports =
    categoryFilter === 'all'
      ? reports
      : reports.filter((r) => r.category === categoryFilter);

  const getCategoryConfig = (category) => {
    return ADMIN_STATUS.reports[category] || ADMIN_STATUS.reports.other;
  };

  const openImageModal = (imageUrl) => {
    setSelectedImage(imageUrl);
    setImageModalVisible(true);
  };

  // --- Render ---

  if (loading && reports.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.accent} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={DASHBOARD_COLORS.bg} />
      <SafeAreaView edges={['top']} style={{ flex: 1 }}>

        {/* Fixed Header Area */}
        <Animated.View style={[styles.headerContainer, headerAnimatedStyle]}>
          <View style={styles.headerTop}>
            <BackButton onPress={() => navigation.goBack()} />
            <View style={styles.headerTitles}>
              <Text variant="title" style={styles.pageTitle}>Dashboard</Text>
              <Text variant="caption" color={DASHBOARD_COLORS.textSecondary}>Admin Panel</Text>
            </View>
            {/* Placeholder for Profile/Settings icon on right if needed */}
            <View style={{ width: 40 }} />
          </View>

          {/* Stats Scroller */}
          <View style={styles.statsContainer}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.statsScrollContent}>
              <MetricCard label="Totali" value={stats.total} icon="file-tray-full" color={COLORS.neutral[700]} />
              <MetricCard label="Në Pritje" value={stats.pending} icon="time" color={STATUS_OPTIONS[0].color} />
              <MetricCard label="Në Proces" value={stats.in_progress} icon="sync" color={STATUS_OPTIONS[1].color} />
              <MetricCard label="Zgjidhur" value={stats.resolved} icon="checkmark-done" color={STATUS_OPTIONS[2].color} />
            </ScrollView>
          </View>
        </Animated.View>

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.accent} />
          }
        >
          {/* Filter Section */}
          <View style={styles.filterSection}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: SPACING[5] }}>
              {CATEGORY_FILTERS.map((filter) => (
                <FilterPill
                  key={filter.key}
                  label={filter.label}
                  active={categoryFilter === filter.key}
                  onPress={() => setCategoryFilter(filter.key)}
                />
              ))}
            </ScrollView>
          </View>

          {/* Reports List */}
          <View style={styles.listContainer}>
            {filteredReports.length === 0 ? (
              <EmptyState
                icon="folder-open-outline"
                title="Asnjë raportim"
                subtitle="Nuk ka raportime për këtë kategori."
              />
            ) : (
              filteredReports.map((report, index) => (
                <Animated.View
                  key={report.id}
                  entering={FadeInDown.delay(index * 50).duration(400)}
                >
                  <ProfessionalReportCard
                    report={report}
                    categoryConfig={getCategoryConfig(report.category)}
                    userName={getProfileName(report.user_id)}
                    onStatusChange={(newStatus) => updateStatus(report.id, newStatus)}
                    onImagePress={() => openImageModal(report.publicImageUrl)}
                  />
                </Animated.View>
              ))
            )}
          </View>
        </ScrollView>
      </SafeAreaView>

      {/* Full Screen Image Modal */}
      <Modal visible={imageModalVisible} transparent animationType="fade" onRequestClose={() => setImageModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <Pressable style={styles.modalCloseBtn} onPress={() => setImageModalVisible(false)}>
            <Ionicons name="close" size={28} color="white" />
          </Pressable>
          {selectedImage && (
            <Image source={{ uri: selectedImage }} style={styles.fullScreenImage} resizeMode="contain" />
          )}
        </View>
      </Modal>
    </View>
  );
}

// --- Professional Components ---

const MetricCard = ({ label, value, icon, color }) => (
  <View style={styles.metricCard}>
    <View style={[styles.metricIcon, { backgroundColor: color + '15' }]}>
      <Ionicons name={icon} size={18} color={color} />
    </View>
    <View>
      <Text style={styles.metricValue}>{value}</Text>
      <Text style={styles.metricLabel}>{label}</Text>
    </View>
  </View>
);

const FilterPill = ({ label, active, onPress }) => (
  <Pressable
    onPress={onPress}
    style={[styles.filterPill, active && styles.filterPillActive]}
  >
    <Text style={[styles.filterPillText, active && styles.filterPillTextActive]}>
      {label}
    </Text>
  </Pressable>
);

const ProfessionalReportCard = ({ report, categoryConfig, userName, onStatusChange, onImagePress }) => {
  // Logic to highlight current status button
  return (
    <View style={styles.proCard}>
      {/* Header: User & Date */}
      <View style={styles.cardHeader}>
        <View style={styles.userContainer}>
          <View style={styles.avatarPlaceholder}>
            <Text style={styles.avatarText}>{userName?.charAt(0) || '?'}</Text>
          </View>
          <View>
            <Text style={styles.userName}>{userName}</Text>
            <Text style={styles.timestamp}>
              {new Date(report.created_at).toLocaleDateString('sq-AL', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
            </Text>
          </View>
        </View>
        <View style={[styles.categoryBadge, { backgroundColor: categoryConfig.bg }]}>
          <Ionicons name={categoryConfig.icon} size={12} color={categoryConfig.text} />
          <Text style={[styles.categoryText, { color: categoryConfig.text }]}>{categoryConfig.label}</Text>
        </View>
      </View>

      {/* Content Body */}
      <View style={styles.cardBody}>
        <View style={styles.textColumn}>
          <Text style={styles.reportTitle} numberOfLines={2}>{report.title}</Text>
          <Text style={styles.reportDesc} numberOfLines={2}>{report.description}</Text>
          {report.location && (
            <View style={styles.locationRow}>
              <Ionicons name="location-outline" size={14} color={DASHBOARD_COLORS.textSecondary} />
              <Text style={styles.locationText} numberOfLines={1}>{report.location}</Text>
            </View>
          )}
        </View>
        {report.publicImageUrl && (
          <Pressable onPress={onImagePress} style={styles.thumbnailContainer}>
            <Image source={{ uri: report.publicImageUrl }} style={styles.thumbnail} />
          </Pressable>
        )}
      </View>

      {/* Separator */}
      <View style={styles.divider} />

      {/* Action Bar - Segmented Control Style */}
      <View style={styles.actionBar}>
        {STATUS_OPTIONS.map((opt) => {
          const isActive = report.status === opt.key;
          return (
            <Pressable
              key={opt.key}
              style={[styles.statusSegment, isActive && { backgroundColor: opt.color + '15', borderColor: opt.color }]}
              onPress={() => !isActive && onStatusChange(opt.key)}
            >
              <Ionicons name={opt.icon} size={14} color={isActive ? opt.color : '#9CA3AF'} />
              <Text style={[styles.statusText, isActive ? { color: opt.color, fontWeight: '700' } : { color: '#9CA3AF' }]}>
                {opt.label}
              </Text>
            </Pressable>
          )
        })}
      </View>
    </View>
  );
}

// --- Professional Styles ---

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: DASHBOARD_COLORS.bg,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: DASHBOARD_COLORS.bg,
  },

  // Header
  headerContainer: {
    backgroundColor: DASHBOARD_COLORS.bg,
    paddingBottom: SPACING[2],
    zIndex: 10,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING[5],
    paddingVertical: SPACING[3],
  },
  headerTitles: {
    alignItems: 'center',
  },
  pageTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: DASHBOARD_COLORS.text,
  },

  // Stats
  statsContainer: {
    marginBottom: SPACING[2],
  },
  statsScrollContent: {
    paddingHorizontal: SPACING[5],
    paddingVertical: SPACING[2],
    gap: SPACING[3],
  },
  metricCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: RADIUS.lg,
    gap: 12,
    ...SHADOWS.sm,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.03)',
    minWidth: 130,
  },
  metricIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  metricValue: {
    fontSize: 18,
    fontWeight: '800',
    color: DASHBOARD_COLORS.text,
  },
  metricLabel: {
    fontSize: 11,
    color: DASHBOARD_COLORS.textSecondary,
    fontWeight: '500',
  },

  // Filters
  filterSection: {
    marginBottom: SPACING[4],
  },
  filterPill: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: COLORS.white,
    marginRight: 8,
    borderWidth: 1,
    borderColor: DASHBOARD_COLORS.border,
  },
  filterPillActive: {
    backgroundColor: DASHBOARD_COLORS.text, // Black/Dark for professional look
    borderColor: DASHBOARD_COLORS.text,
  },
  filterPillText: {
    fontSize: 13,
    fontWeight: '500',
    color: DASHBOARD_COLORS.textSecondary,
  },
  filterPillTextActive: {
    color: COLORS.white,
  },

  // List
  scrollContent: {
    paddingBottom: 40,
  },
  listContainer: {
    paddingHorizontal: SPACING[5],
  },

  // PRO CARD STYLES
  proCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    marginBottom: SPACING[4],
    ...SHADOWS.sm,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.03)',
    overflow: 'hidden',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING[4],
    paddingBottom: 0,
  },
  userContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  avatarPlaceholder: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  avatarText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4B5563',
  },
  userName: {
    fontSize: 13,
    fontWeight: '700',
    color: DASHBOARD_COLORS.text,
  },
  timestamp: {
    fontSize: 11,
    color: '#9CA3AF',
  },
  categoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    gap: 4,
  },
  categoryText: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  cardBody: {
    flexDirection: 'row',
    padding: SPACING[4],
    gap: SPACING[3],
  },
  textColumn: {
    flex: 1,
    justifyContent: 'center',
  },
  reportTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: DASHBOARD_COLORS.text,
    marginBottom: 4,
    lineHeight: 20,
  },
  reportDesc: {
    fontSize: 13,
    color: '#6B7280',
    lineHeight: 18,
    marginBottom: 8,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  locationText: {
    fontSize: 12,
    color: '#9CA3AF',
    flex: 1,
  },
  thumbnailContainer: {
    width: 70,
    height: 70,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: '#F3F4F6',
  },
  thumbnail: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  divider: {
    height: 1,
    backgroundColor: '#F3F4F6',
    marginHorizontal: SPACING[4],
  },
  actionBar: {
    flexDirection: 'row',
    padding: SPACING[2],
    justifyContent: 'space-between',
  },
  statusSegment: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    gap: 6,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.95)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalCloseBtn: {
    position: 'absolute',
    top: 50,
    right: 20,
    zIndex: 20,
    padding: 10,
  },
  fullScreenImage: {
    width: SCREEN_WIDTH,
    height: SCREEN_WIDTH,
  },
});