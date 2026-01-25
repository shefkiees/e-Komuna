// screens/DocumentsScreen.js
// Documents screen - Redesigned

import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  FlatList,
  StyleSheet,
  TextInput,
  ActivityIndicator,
  StatusBar,
  Pressable,
  RefreshControl,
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
import Text from '../components/ui/Text';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import EmptyState from '../components/EmptyState';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export default function DocumentsScreen({ navigation }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  // Animations
  const headerProgress = useSharedValue(0);

  useEffect(() => {
    fetchDocuments();
    headerProgress.value = withDelay(100, withSpring(1, SPRING_CONFIGS.gentle));
  }, []);

  const headerAnimatedStyle = useAnimatedStyle(() => ({
    opacity: headerProgress.value,
    transform: [
      { translateY: interpolate(headerProgress.value, [0, 1], [-20, 0]) },
    ],
  }));

  const filteredDocs = useMemo(() => {
    if (!searchQuery.trim()) return documents;

    const query = searchQuery.toUpperCase();
    return documents.filter(
      (item) =>
        item.name?.toUpperCase().includes(query) ||
        item.description?.toUpperCase().includes(query) ||
        item.category?.toUpperCase().includes(query)
    );
  }, [documents, searchQuery]);

  const fetchDocuments = async () => {
    try {
      setLoading(true);
      setError(null);

      const { data, error } = await supabase
        .from('document_types')
        .select('*')
        .eq('is_active', true)
        .order('name', { ascending: true });

      if (error) throw error;

      setDocuments(data || []);
    } catch (err) {
      console.error('Gabim gjate nxjerrjes se dokumenteve:', err);
      setError('Deshtoi nxjerrja e dokumenteve. Ju lutem provoni perseri.');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchDocuments();
    setRefreshing(false);
  };

  const handleDocumentPress = (item) => {
    navigation.navigate('DocumentDetails', { document: item });
  };

  const renderHeader = () => (
    <Animated.View style={[styles.header, headerAnimatedStyle]}>
      <View style={styles.headerTop}>
        <View style={styles.headerIcon}>
          <Ionicons name="document-text" size={24} color={COLORS.accent} />
        </View>
        <View style={styles.headerText}>
          <Text variant="title">E-Sherbimet</Text>
          <Text variant="bodySmall" color={COLORS.neutral[500]}>
            Zgjidhni dokumentin per te aplikuar
          </Text>
        </View>
      </View>

      <View style={styles.searchBar}>
        <Ionicons name="search-outline" size={20} color={COLORS.neutral[400]} />
        <TextInput
          style={styles.searchInput}
          placeholder="Kerko dokumentin..."
          placeholderTextColor={COLORS.neutral[400]}
          value={searchQuery}
          onChangeText={setSearchQuery}
          returnKeyType="search"
        />
        {searchQuery.length > 0 && (
          <Pressable onPress={() => setSearchQuery('')}>
            <Ionicons name="close-circle" size={18} color={COLORS.neutral[400]} />
          </Pressable>
        )}
      </View>
    </Animated.View>
  );

  const renderDocumentCard = ({ item, index }) => (
    <Animated.View entering={FadeInDown.delay(index * 50).duration(300)}>
      <DocumentCard item={item} onPress={() => handleDocumentPress(item)} />
    </Animated.View>
  );

  const renderEmptyState = () => (
    <EmptyState
      icon={searchQuery ? 'search-outline' : 'document-outline'}
      title={searchQuery ? 'Nuk u gjet asnje dokument' : 'Nuk ka dokumente'}
      subtitle={
        searchQuery
          ? 'Provoni nje kerkim tjeter'
          : 'Nuk ka dokumente te disponueshme per momentin'
      }
      action={
        searchQuery
          ? {
              label: 'Pastro kerkimin',
              onPress: () => setSearchQuery(''),
            }
          : undefined
      }
    />
  );

  const renderErrorState = () => (
    <View style={styles.errorContainer}>
      <View style={styles.errorIcon}>
        <Ionicons name="alert-circle" size={48} color={COLORS.semantic.error} />
      </View>
      <Text variant="subtitle" style={styles.errorTitle}>
        Gabim ne ngarkim
      </Text>
      <Text variant="body" color={COLORS.neutral[500]} center style={styles.errorText}>
        {error}
      </Text>
      <Button title="Provo perseri" onPress={fetchDocuments} style={styles.retryButton} />
    </View>
  );

  if (loading && documents.length === 0) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.accent} />
          <Text variant="body" color={COLORS.neutral[500]} style={styles.loadingText}>
            Duke ngarkuar dokumentet...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error && documents.length === 0) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />
        {renderHeader()}
        {renderErrorState()}
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />

      <FlatList
        data={filteredDocs}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderDocumentCard}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmptyState}
        contentContainerStyle={[
          styles.listContainer,
          filteredDocs.length === 0 && styles.emptyListContainer,
        ]}
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={COLORS.accent}
            colors={[COLORS.accent]}
          />
        }
      />
    </SafeAreaView>
  );
}

// Document card component with press animation
function DocumentCard({ item, onPress }) {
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
      <Card variant="elevated" style={styles.documentCard}>
        <View style={styles.cardContent}>
          <View style={styles.cardIconContainer}>
            <Ionicons
              name={item.icon || 'document-text-outline'}
              size={24}
              color={COLORS.accent}
            />
          </View>

          <View style={styles.cardTextContainer}>
            <Text variant="body" weight="semibold" numberOfLines={1}>
              {item.name}
            </Text>
            <Text
              variant="bodySmall"
              color={COLORS.neutral[500]}
              numberOfLines={2}
              style={styles.documentDescription}
            >
              {item.description}
            </Text>

            <View style={styles.cardFooter}>
              <Badge
                label={item.category}
                backgroundColor={COLORS.neutral[100]}
                textColor={COLORS.neutral[600]}
                size="sm"
              />
              <Badge
                label="Pa pagese"
                backgroundColor={COLORS.semantic.success + '20'}
                textColor={COLORS.semantic.success}
                size="sm"
              />
            </View>
          </View>

          <Ionicons name="chevron-forward" size={20} color={COLORS.neutral[300]} />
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
  header: {
    paddingHorizontal: LAYOUT.screenPadding,
    paddingTop: SPACING[4],
    paddingBottom: SPACING[4],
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
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.neutral[100],
    borderRadius: RADIUS.lg,
    paddingHorizontal: SPACING[4],
    height: LAYOUT.inputHeight,
    gap: SPACING[3],
  },
  searchInput: {
    flex: 1,
    fontSize: TYPOGRAPHY.fontSize.base,
    color: COLORS.text,
    height: '100%',
  },
  listContainer: {
    paddingHorizontal: LAYOUT.screenPadding,
    paddingBottom: SPACING[10],
  },
  emptyListContainer: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  separator: {
    height: SPACING[3],
  },
  documentCard: {
    padding: 0,
  },
  cardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING[4],
    gap: SPACING[3],
  },
  cardIconContainer: {
    width: 48,
    height: 48,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.neutral[100],
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardTextContainer: {
    flex: 1,
  },
  documentDescription: {
    marginTop: SPACING[1],
    marginBottom: SPACING[2],
    lineHeight: 18,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING[2],
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: SPACING[4],
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: SPACING[8],
  },
  errorIcon: {
    marginBottom: SPACING[4],
  },
  errorTitle: {
    marginBottom: SPACING[2],
  },
  errorText: {
    marginBottom: SPACING[6],
  },
  retryButton: {
    minWidth: 150,
  },
});
