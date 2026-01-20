import React, { useEffect, useState } from 'react';
import {
    View, Text, ScrollView, StyleSheet, TouchableOpacity,
    ActivityIndicator, RefreshControl, Alert, SafeAreaView
} from 'react-native';
import { supabase } from '../lib/supabase';
import { Ionicons } from '@expo/vector-icons';

const THEME = {
    primary: '#0F172A',
    accent: '#2563EB',
    bg: '#F8FAFC',
    card: '#FFFFFF',
    text: '#1E293B',
    muted: '#64748B',
    success: '#10B981',
    warning: '#F59E0B'
};

export default function AdminDashboard({ navigation }) {
    const [stats, setStats] = useState({ requests: 0, users: 0, pending: 0 });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadDashboardData();
    }, []);

    const loadDashboardData = async () => {
        setLoading(true);
        try {
            // 1. Merr numrin e kërkesave
            const { count: reqCount } = await supabase.from('requests').select('*', { count: 'exact', head: true });

            // 2. Merr numrin e kërkesave "Pending"
            const { count: pendingCount } = await supabase
                .from('requests')
                .select('*', { count: 'exact', head: true })
                .eq('status', 'pending');

            // 3. Merr numrin e përdoruesve (nga tabela profiles)
            const { count: userCount } = await supabase.from('profiles').select('*', { count: 'exact', head: true });

            setStats({
                requests: reqCount || 0,
                pending: pendingCount || 0,
                users: userCount || 0
            });
        } catch (error) {
            console.error(error);
        }
        setLoading(false);
    };

    const StatBox = ({ title, value, icon, color }) => (
        <View style={styles.statBox}>
            <View style={[styles.iconCircle, { backgroundColor: color + '20' }]}>
                <Ionicons name={icon} size={20} color={color} />
            </View>
            <Text style={styles.statValue}>{value}</Text>
            <Text style={styles.statTitle}>{title}</Text>
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView
                contentContainerStyle={styles.scroll}
                refreshControl={<RefreshControl refreshing={loading} onRefresh={loadDashboardData} />}
            >
                {/* HEADER ADMIN */}
                <View style={styles.header}>
                    <View>
                        <Text style={styles.headerLabel}>Paneli i Kontrollit</Text>
                        <Text style={styles.headerTitle}>Mirësevini, Admin</Text>
                    </View>
                    <TouchableOpacity onPress={() => navigation.navigate('Settings')}>
                        <Ionicons name="settings-outline" size={24} color={THEME.primary} />
                    </TouchableOpacity>
                </View>

                {/* STATISTIKAT KRYESORE */}
                <View style={styles.statsRow}>
                    <StatBox title="Përdorues" value={stats.users} icon="people" color={THEME.accent} />
                    <StatBox title="Kërkesa" value={stats.requests} icon="copy" color={THEME.primary} />
                    <StatBox title="Në Pritje" value={stats.pending} icon="alert-circle" color={THEME.warning} />
                </View>

                {/* MENYJA E VEPRIMEVE */}
                <Text style={styles.sectionTitle}>Menaxhimi</Text>

                <TouchableOpacity
                    style={styles.menuItem}
                    onPress={() => navigation.navigate('AdminRequests')}
                >
                    <View style={styles.menuLeft}>
                        <View style={[styles.menuIcon, { backgroundColor: '#E0F2FE' }]}>
                            <Ionicons name="chatbubbles" size={22} color="#0369A1" />
                        </View>
                        <View>
                            <Text style={styles.menuTitle}>Shqyrto Kërkesat</Text>
                            <Text style={styles.menuSubtext}>Përgjigju kërkesave të qytetarëve</Text>
                        </View>
                    </View>
                    {stats.pending > 0 && <View style={styles.badge}><Text style={styles.badgeText}>{stats.pending}</Text></View>}
                    <Ionicons name="chevron-forward" size={20} color={THEME.muted} />
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.menuItem}
                    onPress={() => navigation.navigate('PostAnnouncement')}
                >
                    <View style={styles.menuLeft}>
                        <View style={[styles.menuIcon, { backgroundColor: '#DCFCE7' }]}>
                            <Ionicons name="megaphone" size={22} color="#166534" />
                        </View>
                        <View>
                            <Text style={styles.menuTitle}>Njoftimet (Announcements)</Text>
                            <Text style={styles.menuSubtext}>Shto njoftime të reja në Home</Text>
                        </View>
                    </View>
                    <Ionicons name="chevron-forward" size={20} color={THEME.muted} />
                </TouchableOpacity>

                <TouchableOpacity style={styles.menuItem}>
                    <View style={styles.menuLeft}>
                        <View style={[styles.menuIcon, { backgroundColor: '#F1F5F9' }]}>
                            <Ionicons name="list-outline" size={22} color={THEME.primary} />
                        </View>
                        <View>
                            <Text style={styles.menuTitle}>Logu i Sistemit</Text>
                            <Text style={styles.menuSubtext}>Shiko aktivitetin e fundit</Text>
                        </View>
                    </View>
                    <Ionicons name="chevron-forward" size={20} color={THEME.muted} />
                </TouchableOpacity>

            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: THEME.bg },
    scroll: { padding: 20 },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 25 },
    headerLabel: { fontSize: 13, color: THEME.muted, fontWeight: '600', textTransform: 'uppercase' },
    headerTitle: { fontSize: 24, fontWeight: '800', color: THEME.primary },

    statsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 30 },
    statBox: { backgroundColor: THEME.card, width: '31%', padding: 15, borderRadius: 16, alignItems: 'center', elevation: 2 },
    iconCircle: { padding: 8, borderRadius: 50, marginBottom: 8 },
    statValue: { fontSize: 18, fontWeight: '800', color: THEME.text },
    statTitle: { fontSize: 11, color: THEME.muted, fontWeight: '600' },

    sectionTitle: { fontSize: 18, fontWeight: '700', color: THEME.text, marginBottom: 15 },
    menuItem: {
        backgroundColor: THEME.card,
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        borderRadius: 15,
        marginBottom: 12,
        justifyContent: 'space-between'
    },
    menuLeft: { flexDirection: 'row', alignItems: 'center', gap: 15 },
    menuIcon: { padding: 10, borderRadius: 12 },
    menuTitle: { fontSize: 16, fontWeight: '700', color: THEME.text },
    menuSubtext: { fontSize: 12, color: THEME.muted },

    badge: { backgroundColor: THEME.warning, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10 },
    badgeText: { color: 'white', fontSize: 10, fontWeight: '800' }
});