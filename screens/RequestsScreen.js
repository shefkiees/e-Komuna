import React, { useEffect, useState } from 'react';
import {
    View, Text, ScrollView, StyleSheet, RefreshControl,
    StatusBar, SafeAreaView, TouchableOpacity, Alert, Platform, ActivityIndicator
} from 'react-native';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Ionicons } from '@expo/vector-icons';


const THEME = {
    bg: '#F8FAFC',
    card: '#FFFFFF',
    textDark: '#0F172A',
    textGray: '#64748B',
    border: '#E2E8F0',
    accent: '#2563EB',
    danger: '#EF4444',
    // Statuset
    approved: { bg: '#DCFCE7', text: '#166534', label: 'APROVUAR', icon: 'checkmark-circle' },
    rejected: { bg: '#FEE2E2', text: '#991B1B', label: 'REFUZUAR', icon: 'alert-circle' },
    pending: { bg: '#FEF3C7', text: '#92400E', label: 'NË PRITJE', icon: 'time' },
    review: { bg: '#E0F2FE', text: '#075985', label: 'NË SHQYRTIM', icon: 'eye' }
};

export default function RequestsScreen() {
    const { user } = useAuth();
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => { if (user) fetchRequests(); }, [user]);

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
        Alert.alert('Konfirmim', 'A jeni i sigurt që doni ta fshini?', [
            { text: 'Anulo', style: 'cancel' },
            {
                text: 'Fshije', style: 'destructive',
                onPress: async () => {
                    await supabase.from('requests').delete().eq('id', id).eq('status', 'pending');
                    setRequests(prev => prev.filter(r => r.id !== id));
                }
            }
        ]);
    };

    const getMeta = (item) => {
        if (item.status === 'approved') return THEME.approved;
        if (item.status === 'rejected') return THEME.rejected;
        if (item.is_read) return THEME.review;
        return THEME.pending;
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor={THEME.bg} />

            {/* Header  */}
            <View style={styles.header}>
                <View style={styles.headerRow}>
                    <View style={styles.iconBg}>
                        <Ionicons name="folder-open" size={24} color={THEME.accent} />
                    </View>
                    <View>
                        <Text style={styles.headerTitle}>Kërkesat e Mia</Text>
                        <Text style={styles.headerSub}>Paneli i komunikimit zyrtar</Text>
                    </View>
                </View>
            </View>

            <ScrollView
                contentContainerStyle={styles.list}
                refreshControl={<RefreshControl refreshing={loading} onRefresh={fetchRequests} tintColor={THEME.accent} />}
            >
                {loading && requests.length === 0 && <ActivityIndicator size="large" color={THEME.accent} />}

                {!loading && requests.length === 0 && (
                    <View style={styles.emptyContainer}>
                        <Ionicons name="documents-outline" size={64} color="#CBD5E1" />
                        <Text style={styles.emptyText}>Nuk keni asnjë kërkesë aktive</Text>
                    </View>
                )}

                {requests.map(item => {
                    const meta = getMeta(item);
                    return (
                        <View key={item.id} style={styles.card}>

                            {/* Status Badge */}
                            <View style={styles.cardTop}>
                                <View style={[styles.badge, { backgroundColor: meta.bg }]}>
                                    <Ionicons name={meta.icon} size={12} color={meta.text} />
                                    <Text style={[styles.badgeText, { color: meta.text }]}>{meta.label}</Text>
                                </View>
                                {!item.is_read && <View style={styles.unreadDot} />}
                            </View>

                            {/* Title Row with Icon */}
                            <View style={styles.titleRow}>
                                <Ionicons name="document-text" size={20} color={THEME.accent} />
                                <Text style={styles.cardTitle}>{item.title}</Text>
                            </View>

                            {/* Description with Icon */}
                            <View style={styles.descRow}>
                                <Ionicons name="information-circle-outline" size={16} color={THEME.textGray} style={{ marginTop: 2 }} />
                                <Text style={styles.cardDesc} numberOfLines={3}>{item.description}</Text>
                            </View>

                            {/* Admin Reply Block */}
                            {item.admin_reply && (
                                <View style={styles.replyBox}>
                                    <View style={styles.replyHeader}>
                                        <Ionicons name="business" size={14} color={THEME.textDark} />
                                        <Text style={styles.replyLabel}>PËRGJIGJE ZYRTARE</Text>
                                    </View>
                                    <Text style={styles.replyText}>{item.admin_reply}</Text>
                                </View>
                            )}

                            {/* Divider */}
                            <View style={styles.divider} />

                            {/* Footer Icons (Protocol, Date, Delete) */}
                            <View style={styles.footer}>
                                <View style={styles.footerLeft}>
                                    <View style={styles.metaItem}>
                                        <Ionicons name="barcode-outline" size={14} color={THEME.textGray} />
                                        <Text style={styles.metaText}>#{item.protocol_number || '---'}</Text>
                                    </View>
                                    <View style={styles.metaItem}>
                                        <Ionicons name="calendar-outline" size={14} color={THEME.textGray} />
                                        <Text style={styles.metaText}>
                                            {new Date(item.created_at).toLocaleDateString('sq-AL')}
                                        </Text>
                                    </View>
                                </View>

                                {item.status === 'pending' && (
                                    <TouchableOpacity style={styles.deleteBtn} onPress={() => handleDelete(item.id)}>
                                        <Ionicons name="trash-outline" size={16} color={THEME.danger} />
                                        <Text style={styles.deleteText}>Fshije</Text>
                                    </TouchableOpacity>
                                )}
                            </View>
                        </View>
                    );
                })}
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: THEME.bg },

    // Header
    header: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 10 },
    headerRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    iconBg: { backgroundColor: '#DBEAFE', padding: 10, borderRadius: 12 },
    headerTitle: { fontSize: 24, fontWeight: '800', color: THEME.textDark, letterSpacing: -0.5 },
    headerSub: { fontSize: 13, color: THEME.textGray, fontWeight: '500' },

    list: { padding: 20, paddingBottom: 40 },

    // Card Style "Pro + Icons"
    card: {
        backgroundColor: THEME.card,
        borderRadius: 16,
        marginBottom: 16,
        padding: 16,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 3,
        borderWidth: 1,
        borderColor: THEME.border
    },

    cardTop: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
    badge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20, gap: 6 },
    badgeText: { fontSize: 11, fontWeight: '700', letterSpacing: 0.5 },
    unreadDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: THEME.accent },

    // Content with Icons
    titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
    cardTitle: { fontSize: 17, fontWeight: '700', color: THEME.textDark, flex: 1 },

    descRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
    cardDesc: { fontSize: 14, color: THEME.textGray, lineHeight: 20, flex: 1 },

    // Admin Reply
    replyBox: { backgroundColor: '#F1F5F9', borderRadius: 8, padding: 12, marginTop: 4, borderLeftWidth: 3, borderLeftColor: THEME.textDark },
    replyHeader: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 },
    replyLabel: { fontSize: 10, fontWeight: '800', color: THEME.textDark },
    replyText: { fontSize: 13, color: '#334155', fontStyle: 'italic', lineHeight: 18 },

    divider: { height: 1, backgroundColor: '#F1F5F9', marginVertical: 12 },

    // Footer with Icons
    footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    footerLeft: { flexDirection: 'row', gap: 16 },
    metaItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    metaText: { fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace', fontSize: 11, color: THEME.textGray, fontWeight: '600' },

    deleteBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, padding: 4 },
    deleteText: { fontSize: 12, fontWeight: '600', color: THEME.danger },

    // Empty State
    emptyContainer: { alignItems: 'center', marginTop: 60, opacity: 0.8 },
    emptyText: { marginTop: 16, color: THEME.textGray, fontSize: 16, fontWeight: '500' }
});