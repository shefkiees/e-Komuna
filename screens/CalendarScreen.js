import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
    View, Text, StyleSheet, FlatList, ScrollView, TouchableOpacity,
    RefreshControl, SafeAreaView, ActivityIndicator, Dimensions
} from 'react-native';
import { Calendar } from 'react-native-calendars';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../lib/supabase'; // Sigurohu që path është i saktë

// --- 1. CONSTANTS & THEME (Për konsistencë) ---
const THEME = {
    primary: '#0055A4',
    secondary: '#E8F1FF',
    text: '#1A1A1A',
    textLight: '#666666',
    danger: '#D32F2F',
    dangerBg: '#FEE2E2',
    white: '#FFFFFF',
    bg: '#F8F9FA'
};

const MONTH_NAMES = ["JAN", "SHK", "MAR", "PRI", "MAJ", "QER", "KOR", "GUS", "SHT", "TET", "NËN", "DHJ"];

// --- 2. UTILS (Funksione Ndihmëse) ---
const formatDate = (dateString) => {
    if (!dateString) return { day: '', month: '', weekday: '' };
    const date = new Date(dateString);
    return {
        day: date.getDate(),
        month: MONTH_NAMES[date.getMonth()],
        weekday: date.toLocaleDateString('sq-AL', { weekday: 'long' }),
        fullDate: date.toLocaleDateString('sq-AL', { day: 'numeric', month: 'short', year: 'numeric' })
    };
};

// --- 3. CUSTOM HOOK (Logjika e Biznesit) ---
const useAnnouncements = () => {
    const [announcements, setAnnouncements] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const fetchAnnouncements = useCallback(async () => {
        try {
            const { data, error } = await supabase
                .from('announcements')
                .select('*')
                .order('created_at', { ascending: false });

            if (error) throw error;
            setAnnouncements(data || []);
        } catch (err) {
            console.error('Error fetching announcements:', err);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        fetchAnnouncements();
    }, [fetchAnnouncements]);

    const onRefresh = useCallback(() => {
        setRefreshing(true);
        fetchAnnouncements();
    }, [fetchAnnouncements]);

    return { announcements, loading, refreshing, onRefresh };
};

// --- 4. UI COMPONENTS (Pjesët Vizuale) ---

// Komponenti i Kartës (Card)
const AnnouncementCard = ({ item, index }) => {
    const { day, month, weekday, fullDate } = formatDate(item.event_date);
    const dateFormatted = formatDate(item.created_at).fullDate;

    return (
        <TouchableOpacity
            style={[styles.card, item.is_important && styles.importantCard]}
            activeOpacity={0.9}
        >
            <View style={styles.cardHeader}>
                <View style={styles.dateContainer}>
                    {item.event_date && (
                        <View style={[styles.dateBadge, item.is_important && styles.importantDateBadge]}>
                            <Text style={styles.dateNumber}>{day}</Text>
                            <Text style={styles.dateMonth}>{month}</Text>
                        </View>
                    )}
                    <View style={styles.titleContainer}>
                        <Text style={styles.cardTitle} numberOfLines={2}>{item.title}</Text>
                        {item.event_date && <Text style={styles.cardWeekday}>{weekday}</Text>}
                    </View>
                </View>
                {item.is_important && (
                    <View style={styles.importantBadge}>
                        <Ionicons name="alert-circle" size={16} color={THEME.danger} />
                    </View>
                )}
            </View>

            {item.description && (
                <View style={styles.descriptionContainer}>
                    <Text style={styles.cardDescription} numberOfLines={3}>{item.description}</Text>
                </View>
            )}

            <View style={styles.cardFooter}>
                <View style={styles.timeContainer}>
                    <Ionicons name="time-outline" size={14} color={THEME.textLight} />
                    <Text style={styles.timeText}>{dateFormatted}</Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color="#C7C7CC" />
            </View>
        </TouchableOpacity>
    );
};

// Komponenti i Statistikave në Header
const StatsHeader = ({ total, important }) => (
    <View style={styles.header}>
        <View style={styles.headerContent}>
            <View style={styles.headerTitleRow}>
                <View style={styles.headerIcon}>
                    <Ionicons name="calendar" size={28} color={THEME.primary} />
                </View>
                <View>
                    <Text style={styles.headerTitle}>Kalendar Komunal</Text>
                    <Text style={styles.headerSubtitle}>Njoftime dhe ngjarje</Text>
                </View>
            </View>
            <View style={styles.statsContainer}>
                <View style={styles.statItem}>
                    <Text style={styles.statNumber}>{total}</Text>
                    <Text style={styles.statLabel}>Total</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statItem}>
                    <Text style={styles.statNumber}>{important}</Text>
                    <Text style={styles.statLabel}>E Rëndësishme</Text>
                </View>
            </View>
        </View>
    </View>
);

// Komponenti i Filtrave
const FilterTabs = ({ selectedFilter, onSelect }) => (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterContainer}>
        {[
            { id: 'all', label: 'Të gjitha', icon: 'list' },
            { id: 'important', label: 'E rëndësishme', icon: 'alert-circle' },
        ].map(filter => (
            <TouchableOpacity
                key={filter.id}
                style={[styles.filterTab, selectedFilter === filter.id && styles.filterTabActive]}
                onPress={() => onSelect(filter.id)}
            >
                <Ionicons
                    name={filter.icon}
                    size={18}
                    color={selectedFilter === filter.id ? THEME.primary : THEME.textLight}
                />
                <Text style={[styles.filterText, selectedFilter === filter.id && styles.filterTextActive]}>
                    {filter.label}
                </Text>
            </TouchableOpacity>
        ))}
    </ScrollView>
);

// --- 5. MAIN SCREEN (Ekrani Kryesor) ---
export default function CalendarScreen() {
    const { announcements, loading, refreshing, onRefresh } = useAnnouncements();
    const [selectedDate, setSelectedDate] = useState('');
    const [selectedFilter, setSelectedFilter] = useState('all');

    // Optimizim me useMemo për kalkulimin e datave dhe filtrimit
    const { filteredData, markedDates } = useMemo(() => {
        let data = announcements;

        // 1. Filter by Type
        if (selectedFilter === 'important') {
            data = data.filter(a => a.is_important);
        }

        // 2. Generate Marked Dates for Calendar
        const marked = {};
        const today = new Date().toISOString().split('T')[0];

        data.forEach(a => {
            if (!a.event_date) return;
            marked[a.event_date] = {
                marked: true,
                dotColor: a.is_important ? THEME.danger : THEME.primary,
            };
        });

        // Add Logic for Selected Date styling
        if (selectedDate) {
            marked[selectedDate] = {
                ...(marked[selectedDate] || {}),
                selected: true,
                selectedColor: THEME.primary,
                selectedTextColor: 'white'
            };
        } else if (!marked[today]) {
            // Mark today nicely if nothing selected
            marked[today] = { selected: true, selectedColor: THEME.secondary, selectedTextColor: THEME.primary };
        }

        // 3. Filter by Date (if date is selected)
        if (selectedDate) {
            data = data.filter(a => a.event_date === selectedDate);
        }

        return { filteredData: data, markedDates: marked };
    }, [announcements, selectedFilter, selectedDate]);

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={THEME.primary} />
                <Text style={styles.loadingText}>Duke ngarkuar...</Text>
            </View>
        );
    }

    return (
        <SafeAreaView style={styles.safeArea}>
            <StatsHeader
                total={announcements.length}
                important={announcements.filter(a => a.is_important).length}
            />

            <ScrollView
                style={styles.container}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={THEME.primary} />
                }
            >
                {/* Calendar Section */}
                <View style={styles.sectionContainer}>
                    <View style={styles.calendarWrapper}>
                        <Calendar
                            current={new Date().toISOString().split('T')[0]}
                            onDayPress={(day) => setSelectedDate(day.dateString === selectedDate ? '' : day.dateString)}
                            markedDates={markedDates}
                            theme={{
                                todayTextColor: THEME.primary,
                                arrowColor: THEME.primary,
                                dotColor: THEME.primary,
                                selectedDayBackgroundColor: THEME.primary,
                            }}
                        />
                    </View>
                </View>

                {/* Filters */}
                <View style={styles.sectionContainer}>
                    <FilterTabs selectedFilter={selectedFilter} onSelect={setSelectedFilter} />
                </View>

                {/* List Header */}
                <View style={[styles.sectionContainer, styles.listHeader]}>
                    <Text style={styles.sectionTitle}>
                        {selectedDate ? `Njoftimet: ${selectedDate}` : 'Lista e Njoftimeve'}
                    </Text>
                    {selectedDate && (
                        <TouchableOpacity onPress={() => setSelectedDate('')}>
                            <Text style={{ color: THEME.primary, fontWeight: '600' }}>Pastro Datën</Text>
                        </TouchableOpacity>
                    )}
                </View>

                {/* Data List */}
                <View style={styles.listContainer}>
                    {filteredData.length === 0 ? (
                        <View style={styles.emptyState}>
                            <Ionicons name="notifications-off-outline" size={48} color="#ccc" />
                            <Text style={styles.emptyText}>Nuk ka njoftime për këtë përzgjedhje</Text>
                        </View>
                    ) : (
                        filteredData.map((item, index) => (
                            <AnnouncementCard key={item.id} item={item} index={index} />
                        ))
                    )}
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: THEME.bg,
  },

  container: {
    flex: 1,
  },

  sectionContainer: {
    paddingHorizontal: 20,
    marginTop: 18,
  },

  /* ================= LOADING ================= */
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: THEME.bg,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: THEME.textLight,
  },

  /* ================= HEADER ================= */
  header: {
    backgroundColor: THEME.white,
    paddingTop: 48,
    paddingBottom: 22,
    borderBottomWidth: 1,
    borderBottomColor: '#E6EAF0',
  },
  headerContent: {
    paddingHorizontal: 20,
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 18,
  },
  headerIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: THEME.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: THEME.text,
    letterSpacing: 0.3,
  },
  headerSubtitle: {
    fontSize: 14,
    color: THEME.textLight,
    marginTop: 2,
  },

  statsContainer: {
    flexDirection: 'row',
    backgroundColor: THEME.bg,
    borderRadius: 14,
    paddingVertical: 14,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statDivider: {
    width: 1,
    backgroundColor: '#DADFE6',
  },
  statNumber: {
    fontSize: 20,
    fontWeight: '800',
    color: THEME.primary,
  },
  statLabel: {
    fontSize: 11,
    color: THEME.textLight,
    textTransform: 'uppercase',
    marginTop: 4,
    letterSpacing: 0.6,
  },

  /* ================= CALENDAR ================= */
  calendarWrapper: {
    backgroundColor: THEME.white,
    borderRadius: 18,
    padding: 10,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },

  /* ================= FILTERS ================= */
  filterContainer: {
    paddingRight: 20,
  },
  filterTab: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.white,
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 22,
    marginRight: 10,
    borderWidth: 1,
    borderColor: '#E5E9F0',
  },
  filterTabActive: {
    backgroundColor: THEME.secondary,
    borderColor: THEME.primary,
  },
  filterText: {
    marginLeft: 8,
    fontSize: 14,
    fontWeight: '600',
    color: THEME.textLight,
  },
  filterTextActive: {
    color: THEME.primary,
  },

  /* ================= LIST ================= */
  listContainer: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: THEME.text,
  },

  /* ================= CARD ================= */
  card: {
    backgroundColor: THEME.white,
    borderRadius: 18,
    padding: 18,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  importantCard: {
    borderLeftWidth: 5,
    borderLeftColor: THEME.danger,
    backgroundColor: '#FFFDFD',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  dateContainer: {
    flexDirection: 'row',
    flex: 1,
  },
  dateBadge: {
    backgroundColor: THEME.bg,
    borderRadius: 12,
    width: 52,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  importantDateBadge: {
    backgroundColor: THEME.dangerBg,
  },
  dateNumber: {
    fontSize: 22,
    fontWeight: '800',
    color: THEME.primary,
  },
  dateMonth: {
    fontSize: 11,
    fontWeight: '700',
    color: THEME.textLight,
    textTransform: 'uppercase',
  },
  titleContainer: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: THEME.text,
    marginBottom: 4,
  },
  cardWeekday: {
    fontSize: 12,
    color: THEME.textLight,
  },
  importantBadge: {
    marginLeft: 8,
  },
  descriptionContainer: {
    marginTop: 14,
  },
  cardDescription: {
    fontSize: 14,
    color: '#444',
    lineHeight: 21,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 18,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#EFF2F6',
  },
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timeText: {
    fontSize: 12,
    color: THEME.textLight,
    marginLeft: 6,
  },

  /* ================= EMPTY ================= */
  emptyState: {
    alignItems: 'center',
    marginTop: 50,
  },
  emptyText: {
    marginTop: 12,
    fontSize: 14,
    color: THEME.textLight,
  },
});
