// screens/AdminUsersScreen.js
import React, { useEffect, useState, useCallback, useMemo } from 'react';
import {
  View,
  StyleSheet,
  ActivityIndicator,
  TextInput,
  Pressable,
  StatusBar,
  FlatList,
  Dimensions,
  Platform
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  FadeInDown,
  Layout,
  interpolate,
  Extrapolation
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../lib/supabase';
import { COLORS, SPACING, RADIUS, SHADOWS, LAYOUT, TYPOGRAPHY } from '../constants/theme';
import { ROLE_CONFIG } from '../constants/adminTheme'; // Sigurohu që ekziston
import Text from '../components/ui/Text';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import { BackButton } from '../components/navigation';
import EmptyState from '../components/EmptyState';

const { width } = Dimensions.get('window');
const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

// --- UTILS & CONFIG ---

const AVATAR_COLORS = [
  '#6366F1', '#8B5CF6', '#EC4899', '#10B981', '#F59E0B', '#3B82F6'
];

const getAvatarColor = (id) => {
  if (!id) return COLORS.primary;
  const index = id.charCodeAt(0) % AVATAR_COLORS.length;
  return AVATAR_COLORS[index];
};

const formatTime = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('sq-AL', { month: 'short', day: 'numeric', year: 'numeric' });
};

// --- COMPONENTS ---

const StatWidget = ({ icon, label, value, color, delay }) => {
  return (
    <Animated.View
      entering={FadeInDown.delay(delay).springify()}
      style={[styles.statWidget, { borderLeftColor: color }]}
    >
      <View style={[styles.statIconContainer, { backgroundColor: `${color}15` }]}>
        <Ionicons name={icon} size={20} color={color} />
      </View>
      <View>
        <Text style={styles.statValue}>{value}</Text>
        <Text style={styles.statLabel}>{label}</Text>
      </View>
    </Animated.View>
  );
};

const UserListItem = ({ user, index, onPress }) => {
  const initials = ((user.first_name?.[0] || '') + (user.last_name?.[0] || '')).toUpperCase() || '?';
  const roleStyle = ROLE_CONFIG[user.role] || ROLE_CONFIG.user;
  const avatarColor = useMemo(() => getAvatarColor(user.id), [user.id]);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: withSpring(1) }], // Placeholder for interaction scaling
    };
  });

  return (
    <AnimatedPressable
      entering={FadeInDown.delay(index * 60).duration(400)}
      layout={Layout.springify()}
      style={[styles.userItemContainer, SHADOWS.small]}
      onPress={() => onPress(user)}
    >
      <View style={styles.userRow}>
        {/* Avatar */}
        <View style={[styles.avatarContainer, { backgroundColor: avatarColor }]}>
          <Text style={styles.avatarText}>{initials}</Text>
        </View>

        {/* Info */}
        <View style={styles.userInfo}>
          <View style={styles.nameHeader}>
            <Text style={styles.userName} numberOfLines={1}>
              {user.first_name} {user.last_name}
            </Text>
            <Badge
              label={roleStyle.label}
              color={roleStyle.bg}
              textColor={roleStyle.text}
              size="xs"
              style={{ borderRadius: 6 }}
            />
          </View>

          <Text style={styles.userEmail} numberOfLines={1}>{user.email}</Text>

          <View style={styles.metaRow}>
            <Ionicons name="calendar-outline" size={12} color={COLORS.neutral[400]} />
            <Text style={styles.metaText}>{formatTime(user.created_at)}</Text>
            {user.phone && (
              <>
                <View style={styles.dotSeparator} />
                <Ionicons name="call-outline" size={12} color={COLORS.neutral[400]} />
                <Text style={styles.metaText}>{user.phone}</Text>
              </>
            )}
          </View>
        </View>

        {/* Action */}
        <View style={styles.actionIcon}>
          <Ionicons name="chevron-forward" size={20} color={COLORS.neutral[300]} />
        </View>
      </View>
    </AnimatedPressable>
  );
};

// --- MAIN SCREEN ---

export default function AdminUsersScreen({ navigation }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Computed Stats
  const stats = useMemo(() => {
    return {
      total: users.length,
      admins: users.filter(u => u.role === 'admin').length,
      users: users.filter(u => u.role !== 'admin').length
    };
  }, [users]);

  useFocusEffect(
    useCallback(() => {
      loadUsers();
    }, [])
  );

  const loadUsers = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setUsers(data || []);
    } catch (error) {
      console.error('Error loading users:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    loadUsers();
  };

  const filteredUsers = useMemo(() => {
    if (!searchQuery) return users;
    const query = searchQuery.toLowerCase();
    return users.filter(user =>
      (user.first_name + ' ' + user.last_name).toLowerCase().includes(query) ||
      user.email?.toLowerCase().includes(query)
    );
  }, [users, searchQuery]);

  const renderHeader = () => (
    <View style={styles.listHeader}>
      {/* Search Input */}
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color={COLORS.neutral[400]} />
        <TextInput
          style={styles.searchInput}
          placeholder="Kërko emrin, email..."
          placeholderTextColor={COLORS.neutral[400]}
          value={searchQuery}
          onChangeText={setSearchQuery}
          clearButtonMode="while-editing"
        />
      </View>

      {/* Stats Grid */}
      <View style={styles.statsGrid}>
        <StatWidget
          icon="people"
          label="Total"
          value={stats.total}
          color={COLORS.primary}
          delay={0}
        />
        <StatWidget
          icon="shield-checkmark"
          label="Admine"
          value={stats.admins}
          color={COLORS.secondary || '#F59E0B'}
          delay={100}
        />
        <StatWidget
          icon="person"
          label="Qytetarë"
          value={stats.users}
          color={COLORS.success || '#10B981'}
          delay={200}
        />
      </View>

      <Text style={styles.sectionTitle}>
        Lista e Përdoruesve <Text style={{ color: COLORS.neutral[400], fontSize: 14 }}>({filteredUsers.length})</Text>
      </Text>
    </View>
  );

  if (loading && !refreshing) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />

      {/* Top Navigation Header */}
      <View style={styles.topHeader}>
        <BackButton onPress={() => navigation.goBack()} />
        <Text style={styles.screenTitle}>Menaxhimi i Përdoruesve</Text>
        <View style={{ width: 40 }} />
      </View>

      <FlatList
        data={filteredUsers}
        keyExtractor={(item) => item.id}
        renderItem={({ item, index }) => (
          <UserListItem user={item} index={index} onPress={(u) => console.log('Edit', u.id)} />
        )}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={
          <EmptyState
            icon="search-outline"
            title="Nuk u gjet asnjë përdorues"
            subtitle="Provo të ndryshosh kriteret e kërkimit"
          />
        }
        refreshing={refreshing}
        onRefresh={handleRefresh}
        showsVerticalScrollIndicator={false}
        initialNumToRender={10}
        maxToRenderPerBatch={10}
        windowSize={5}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC', // Slate 50 - clean background
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
  },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING[4],
    paddingVertical: SPACING[3],
    backgroundColor: '#F8FAFC',
    zIndex: 10,
  },
  screenTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
    letterSpacing: 0.5,
  },
  listContent: {
    paddingHorizontal: SPACING[5],
    paddingBottom: SPACING[8],
  },
  listHeader: {
    marginBottom: SPACING[4],
  },

  // Search
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 12,
    paddingHorizontal: SPACING[4],
    height: 50,
    marginBottom: SPACING[5],
    borderWidth: 1,
    borderColor: COLORS.neutral[200],
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4 },
      android: { elevation: 2 }
    }),
  },
  searchInput: {
    flex: 1,
    marginLeft: SPACING[3],
    fontSize: 16,
    color: COLORS.text,
    fontWeight: '500',
  },

  // Stats
  statsGrid: {
    flexDirection: 'row',
    gap: SPACING[3],
    marginBottom: SPACING[6],
  },
  statWidget: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: SPACING[3],
    borderLeftWidth: 4,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 8 },
      android: { elevation: 3 }
    }),
  },
  statIconContainer: {
    width: 32,
    height: 32,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING[2],
  },
  statValue: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.text,
  },
  statLabel: {
    fontSize: 12,
    color: COLORS.neutral[500],
    fontWeight: '600',
    marginTop: 2,
  },

  // Section
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SPACING[3],
  },

  // User Item
  userItemContainer: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    marginBottom: SPACING[3],
    padding: SPACING[4],
    borderWidth: 1,
    borderColor: COLORS.neutral[100],
  },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarContainer: {
    width: 50,
    height: 50,
    borderRadius: 18, // Squircle shape for modern look
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING[4],
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 4,
  },
  avatarText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '700',
  },
  userInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  nameHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  userName: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
    marginRight: 8,
    flex: 1,
  },
  userEmail: {
    fontSize: 13,
    color: COLORS.neutral[500],
    marginBottom: 6,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaText: {
    fontSize: 11,
    color: COLORS.neutral[400],
    fontWeight: '500',
    marginLeft: 4,
  },
  dotSeparator: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: COLORS.neutral[300],
    marginHorizontal: 6,
  },
  actionIcon: {
    paddingLeft: SPACING[2],
  }
});