// screens/AdminAnnouncementsScreen.js
import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TextInput,
  Alert,
  ActivityIndicator,
  RefreshControl,
  KeyboardAvoidingView,
  Platform,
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
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { logActivity } from '../utils/activityLogger';
import { ACTION_TYPES } from '../constants/activityTypes';
import { COLORS, SPACING, RADIUS, SHADOWS, LAYOUT, TYPOGRAPHY } from '../constants/theme';
import { SPRING_CONFIGS, DURATIONS } from '../constants/animations';
import { ANNOUNCEMENT_COLORS } from '../constants/adminTheme';
import Text from '../components/ui/Text';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import { BackButton } from '../components/navigation';
import EmptyState from '../components/EmptyState';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const TABS = [
  { key: 'create', label: 'Krijo të Re', icon: 'add-circle-outline' },
  { key: 'manage', label: 'Menaxho', icon: 'list-outline' },
];

export default function AdminAnnouncementsScreen({ navigation }) {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('create');
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [selectedColor, setSelectedColor] = useState(ANNOUNCEMENT_COLORS[0].value);

  // Edit state
  const [editingId, setEditingId] = useState(null);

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

  useFocusEffect(
    useCallback(() => {
      loadAnnouncements();
    }, [])
  );

  const loadAnnouncements = async () => {
    if (!refreshing) setLoading(true);
    try {
      const { data, error } = await supabase
        .from('announcements')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      if (data) setAnnouncements(data);
    } catch (error) {
      console.error('Error loading announcements:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadAnnouncements();
  };

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setSelectedColor(ANNOUNCEMENT_COLORS[0].value);
    setEditingId(null);
  };

  const handleSubmit = async () => {
    if (!title.trim()) {
      Alert.alert('Gabim', 'Ju lutem shkruani titullin');
      return;
    }
    if (!description.trim()) {
      Alert.alert('Gabim', 'Ju lutem shkruani përshkrimin');
      return;
    }

    setSubmitting(true);
    try {
      if (editingId) {
        // UPDATE existing announcement
        const { error } = await supabase
          .from('announcements')
          .update({
            title: title.trim(),
            description: description.trim(),
            color: selectedColor,
            visible_to_all: true,
          })
          .eq('id', editingId);

        if (error) throw error;

        // Log activity
        await logActivity({
          userId: user.id,
          actionType: ACTION_TYPES.ANNOUNCEMENT_UPDATED,
          description: `U përditësua njoftimi: "${title.trim()}"`,
          metadata: {
            announcementId: editingId,
            title: title.trim(),
            color: selectedColor,
          },
        });

        Alert.alert('Sukses', 'Njoftimi u përditësua');
      } else {
        // CREATE new announcement
        const { data, error } = await supabase
          .from('announcements')
          .insert({
            title: title.trim(),
            description: description.trim(),
            color: selectedColor,
            visible_to_all: true,
          })
          .select()
          .single();

        if (error) throw error;

        // Log activity
        await logActivity({
          userId: user.id,
          actionType: ACTION_TYPES.ANNOUNCEMENT_CREATED,
          description: `U publikua njoftimi: "${title.trim()}"`,
          metadata: {
            announcementId: data.id,
            title: title.trim(),
            color: selectedColor,
          },
        });

        Alert.alert('Sukses', 'Njoftimi u publikua');
      }

      resetForm();
      loadAnnouncements();
      if (editingId) setActiveTab('manage');
    } catch (error) {
      console.error('Error saving announcement:', error);
      Alert.alert('Gabim', 'Nuk u ruajt njoftimi');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (announcement) => {
    setTitle(announcement.title);
    setDescription(announcement.description);
    setSelectedColor(announcement.color || ANNOUNCEMENT_COLORS[0].value);
    setEditingId(announcement.id);
    setActiveTab('create');
  };

  const handleDelete = (id, announcementTitle) => {
    Alert.alert(
      'Konfirmim',
      'A jeni i sigurt që doni ta fshini këtë njoftim?',
      [
        { text: 'Anulo', style: 'cancel' },
        {
          text: 'Fshije',
          style: 'destructive',
          onPress: async () => {
            try {
              const { error } = await supabase
                .from('announcements')
                .delete()
                .eq('id', id);

              if (error) throw error;

              // Log activity
              await logActivity({
                userId: user.id,
                actionType: ACTION_TYPES.ANNOUNCEMENT_DELETED,
                description: `U fshi njoftimi: "${announcementTitle}"`,
                metadata: {
                  announcementId: id,
                  title: announcementTitle,
                },
              });

              setAnnouncements((prev) => prev.filter((a) => a.id !== id));
              Alert.alert('Sukses', 'Njoftimi u fshi');
            } catch (error) {
              console.error('Error deleting announcement:', error);
              Alert.alert('Gabim', 'Nuk u fshi njoftimi');
            }
          },
        },
      ]
    );
  };

  const getColorName = (colorValue) => {
    const found = ANNOUNCEMENT_COLORS.find((c) => c.value === colorValue);
    return found?.label || 'E Verdhë';
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.flex}
      >
        {/* Header */}
        <Animated.View style={[styles.header, headerAnimatedStyle]}>
          <BackButton onPress={() => navigation.goBack()} />
          <View style={styles.headerContent}>
            <View style={styles.headerIcon}>
              <Ionicons name="megaphone" size={24} color={COLORS.accent} />
            </View>
            <View style={styles.headerText}>
              <Text variant="title">Njoftimet</Text>
              <Text variant="bodySmall" color={COLORS.neutral[500]}>
                Menaxho njoftimet e faqes kryesore
              </Text>
            </View>
          </View>
        </Animated.View>

        <Animated.View style={[styles.flex, contentAnimatedStyle]}>
          {/* Tabs */}
          <View style={styles.tabsContainer}>
            {TABS.map((tab) => (
              <TabButton
                key={tab.key}
                label={tab.label}
                icon={tab.icon}
                active={activeTab === tab.key}
                badge={tab.key === 'manage' ? announcements.length : null}
                onPress={() => {
                  if (tab.key === 'create') resetForm();
                  setActiveTab(tab.key);
                }}
              />
            ))}
          </View>

          {/* Content */}
          {activeTab === 'create' ? (
            <ScrollView
              style={styles.scrollView}
              contentContainerStyle={styles.formContent}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              {/* Edit Indicator */}
              {editingId && (
                <Card variant="outlined" style={styles.editBanner}>
                  <Ionicons name="pencil" size={16} color={COLORS.accent} />
                  <Text variant="bodySmall" weight="medium" color={COLORS.accent} style={styles.editBannerText}>
                    Duke edituar njoftimin
                  </Text>
                  <Pressable onPress={resetForm}>
                    <Text variant="bodySmall" weight="semibold" color={COLORS.semantic.error}>
                      Anulo
                    </Text>
                  </Pressable>
                </Card>
              )}

              {/* Title Input */}
              <View style={styles.inputGroup}>
                <Text variant="label" color={COLORS.neutral[600]} style={styles.inputLabel}>
                  TITULLI
                </Text>
                <TextInput
                  style={styles.input}
                  placeholder="Shkruani titullin e njoftimit..."
                  placeholderTextColor={COLORS.neutral[400]}
                  value={title}
                  onChangeText={setTitle}
                  maxLength={100}
                />
              </View>

              {/* Description Input */}
              <View style={styles.inputGroup}>
                <Text variant="label" color={COLORS.neutral[600]} style={styles.inputLabel}>
                  PËRSHKRIMI
                </Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  placeholder="Shkruani përmbajtjen e njoftimit..."
                  placeholderTextColor={COLORS.neutral[400]}
                  value={description}
                  onChangeText={setDescription}
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top"
                  maxLength={500}
                />
              </View>

              {/* Color Picker */}
              <View style={styles.inputGroup}>
                <Text variant="label" color={COLORS.neutral[600]} style={styles.inputLabel}>
                  NGJYRA E KARTELËS
                </Text>
                <View style={styles.colorOptions}>
                  {ANNOUNCEMENT_COLORS.map((color) => (
                    <ColorOption
                      key={color.value}
                      color={color.value}
                      selected={selectedColor === color.value}
                      onPress={() => setSelectedColor(color.value)}
                    />
                  ))}
                </View>
                <Text variant="caption" color={COLORS.neutral[500]} style={styles.colorLabel}>
                  E zgjedhur: {getColorName(selectedColor)}
                </Text>
              </View>

              {/* Preview */}
              <View style={styles.inputGroup}>
                <Text variant="label" color={COLORS.neutral[600]} style={styles.inputLabel}>
                  PARAQITJA
                </Text>
                <View style={[styles.preview, { backgroundColor: selectedColor }]}>
                  <Text variant="body" weight="semibold" color={COLORS.neutral[800]}>
                    {title || 'Titulli i njoftimit'}
                  </Text>
                  <Text variant="bodySmall" color={COLORS.neutral[600]} style={styles.previewDesc}>
                    {description || 'Përshkrimi i njoftimit do të shfaqet këtu...'}
                  </Text>
                </View>
              </View>

              {/* Submit Button - RREGULLIM: Kalohet vetem stringu i ikones */}
              <Button
                title={editingId ? 'Ruaj Ndryshimet' : 'Publiko Njoftimin'}
                onPress={handleSubmit}
                loading={submitting}
                disabled={!title.trim() || !description.trim()}
                icon={editingId ? 'save' : 'megaphone'} // NDRYSHIMI KETU
                style={styles.submitButton}
              />
            </ScrollView>
          ) : (
            <ScrollView
              style={styles.scrollView}
              contentContainerStyle={styles.listContent}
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
              {loading && announcements.length === 0 ? (
                <View style={styles.loadingContainer}>
                  <ActivityIndicator size="large" color={COLORS.accent} />
                  <Text variant="body" color={COLORS.neutral[500]} style={styles.loadingText}>
                    Duke ngarkuar...
                  </Text>
                </View>
              ) : announcements.length === 0 ? (
                <EmptyState
                  icon="megaphone-outline"
                  title="Nuk ka njoftime"
                  subtitle="Krijoni njoftimin e parë për faqen kryesore"
                  action={{
                    label: 'Krijo Njoftim të Ri',
                    onPress: () => setActiveTab('create'),
                  }}
                />
              ) : (
                announcements.map((announcement, index) => (
                  <Animated.View
                    key={announcement.id}
                    entering={FadeInDown.delay(index * 50).duration(300)}
                  >
                    <AnnouncementCard
                      announcement={announcement}
                      onEdit={() => handleEdit(announcement)}
                      onDelete={() => handleDelete(announcement.id, announcement.title)}
                    />
                  </Animated.View>
                ))
              )}
            </ScrollView>
          )}
        </Animated.View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// ... Pjesa tjetër e komponentëve ndihmës mbetet e njëjtë ...
// Tab button component
function TabButton({ label, icon, active, badge, onPress }) {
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
      style={[styles.tab, active && styles.tabActive, animatedStyle]}
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
    >
      <Ionicons
        name={icon}
        size={18}
        color={active ? COLORS.accent : COLORS.neutral[500]}
      />
      <Text
        variant="bodySmall"
        weight={active ? 'semibold' : 'regular'}
        color={active ? COLORS.accent : COLORS.neutral[500]}
      >
        {label}
      </Text>
      {badge > 0 && (
        <View style={styles.tabBadge}>
          <Text variant="caption" weight="bold" color={COLORS.white}>
            {badge}
          </Text>
        </View>
      )}
    </AnimatedPressable>
  );
}

// Color option component
function ColorOption({ color, selected, onPress }) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withTiming(0.9, { duration: DURATIONS.fast });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, SPRING_CONFIGS.gentle);
  };

  return (
    <AnimatedPressable
      style={[
        styles.colorOption,
        { backgroundColor: color },
        selected && styles.colorOptionSelected,
        animatedStyle,
      ]}
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
    >
      {selected && <Ionicons name="checkmark" size={20} color={COLORS.neutral[800]} />}
    </AnimatedPressable>
  );
}

// Announcement card component
function AnnouncementCard({ announcement, onEdit, onDelete }) {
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
        style={[styles.announcementCard, { borderLeftColor: announcement.color || '#FFD76E' }]}
      >
        <View style={styles.cardContent}>
          <View
            style={[
              styles.colorIndicator,
              { backgroundColor: announcement.color || '#FFD76E' },
            ]}
          />
          <View style={styles.cardText}>
            <Text variant="body" weight="semibold" numberOfLines={1}>
              {announcement.title}
            </Text>
            <Text
              variant="bodySmall"
              color={COLORS.neutral[500]}
              numberOfLines={2}
              style={styles.cardDesc}
            >
              {announcement.description}
            </Text>
            <View style={styles.cardMeta}>
              <Ionicons name="calendar-outline" size={12} color={COLORS.neutral[400]} />
              <Text variant="caption" color={COLORS.neutral[500]}>
                {new Date(announcement.created_at).toLocaleDateString('sq-AL')}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.cardActions}>
          <ActionButton
            icon="pencil"
            color={COLORS.accent}
            backgroundColor={COLORS.neutral[100]}
            onPress={onEdit}
          />
          <ActionButton
            icon="trash"
            color={COLORS.semantic.error}
            backgroundColor={COLORS.semantic.error + '15'}
            onPress={onDelete}
          />
        </View>
      </Card>
    </AnimatedPressable>
  );
}

// Action button component
function ActionButton({ icon, color, backgroundColor, onPress }) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withTiming(0.9, { duration: DURATIONS.fast });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, SPRING_CONFIGS.gentle);
  };

  return (
    <AnimatedPressable
      style={[styles.actionBtn, { backgroundColor }, animatedStyle]}
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
    >
      <Ionicons name={icon} size={16} color={color} />
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  flex: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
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

  // Tabs
  tabsContainer: {
    flexDirection: 'row',
    paddingHorizontal: LAYOUT.screenPadding,
    gap: SPACING[3],
    marginBottom: SPACING[4],
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING[2],
    paddingVertical: SPACING[3],
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.neutral[200],
  },
  tabActive: {
    backgroundColor: COLORS.neutral[100],
    borderColor: COLORS.accent,
  },
  tabBadge: {
    backgroundColor: COLORS.accent,
    paddingHorizontal: SPACING[2],
    paddingVertical: 2,
    borderRadius: RADIUS.full,
    minWidth: 20,
    alignItems: 'center',
  },

  // Form Content
  formContent: {
    padding: LAYOUT.screenPadding,
    paddingBottom: SPACING[10],
  },
  listContent: {
    padding: LAYOUT.screenPadding,
    paddingBottom: SPACING[10],
  },

  // Edit Banner
  editBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING[2],
    padding: SPACING[3],
    marginBottom: SPACING[4],
    backgroundColor: COLORS.neutral[100],
    borderColor: COLORS.accent,
  },
  editBannerText: {
    flex: 1,
  },

  // Form
  inputGroup: {
    marginBottom: SPACING[5],
  },
  inputLabel: {
    marginBottom: SPACING[2],
    letterSpacing: 0.5,
  },
  input: {
    backgroundColor: COLORS.neutral[50],
    borderWidth: 1,
    borderColor: COLORS.neutral[200],
    borderRadius: RADIUS.md,
    padding: SPACING[4],
    fontSize: TYPOGRAPHY.fontSize.base,
    color: COLORS.text,
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: 'top',
  },

  // Color Picker
  colorOptions: {
    flexDirection: 'row',
    gap: SPACING[3],
  },
  colorOption: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: 'transparent',
  },
  colorOptionSelected: {
    borderColor: COLORS.accent,
  },
  colorLabel: {
    marginTop: SPACING[2],
  },

  // Preview
  preview: {
    padding: SPACING[4],
    borderRadius: RADIUS.lg,
  },
  previewDesc: {
    marginTop: SPACING[1],
    lineHeight: 20,
  },

  // Submit Button
  submitButton: {
    marginTop: SPACING[2],
  },

  // Loading
  loadingContainer: {
    alignItems: 'center',
    paddingTop: SPACING[10],
  },
  loadingText: {
    marginTop: SPACING[4],
  },

  // Announcement Card
  announcementCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING[3],
    borderLeftWidth: 4,
    padding: SPACING[3],
  },
  cardContent: {
    flex: 1,
    flexDirection: 'row',
    gap: SPACING[3],
  },
  colorIndicator: {
    width: 4,
    borderRadius: 2,
    alignSelf: 'stretch',
  },
  cardText: {
    flex: 1,
  },
  cardDesc: {
    marginTop: SPACING[1],
    marginBottom: SPACING[2],
    lineHeight: 18,
  },
  cardMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING[1],
  },
  cardActions: {
    flexDirection: 'row',
    gap: SPACING[2],
  },
  actionBtn: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
});