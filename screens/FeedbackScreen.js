import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
    Alert,
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
    StatusBar
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../lib/supabase';


const COLORS = {
    primary: '#003566', 
    primaryLight: '#004e92',
    background: '#F8F9FA',
    card: '#FFFFFF',
    text: '#1A1A1A',
    textSecondary: '#6C757D',
    border: '#DEE2E6',
    success: '#198754',
    warning: '#FD7E14',
    info: '#0DCAF0'
};

export default function FeedbackScreen({ navigation }) {
    const [activeTab, setActiveTab] = useState('new');
    const [type, setType] = useState('Ankesë');
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);
    const [history, setHistory] = useState([]);
    const [user, setUser] = useState(null);

    useEffect(() => {
        getCurrentUser();
    }, []);

    useEffect(() => {
        if (activeTab === 'history' && user) {
            fetchHistory();
        }
    }, [activeTab, user]);

    const getCurrentUser = async () => {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) setUser(user);
    };

    const submitFeedback = async () => {
        if (!message.trim()) {
            Alert.alert('Kujdes', 'Ju lutem shkruani përshkrimin e çështjes.');
            return;
        }

        setLoading(true);
        const { error } = await supabase.from('feedback').insert({
            user_id: user.id,
            type,
            message,
            status: 'new'
        });

        setLoading(false);

        if (error) {
            Alert.alert('Gabim', error.message);
        } else {
            Alert.alert(
                'U Dërgua me Sukses',
                'Kërkesa juaj është protokolluar dhe do të shqyrtohet nga zyrtarët përkatës.'
            );
            setMessage('');
            setActiveTab('history');
        }
    };

    const fetchHistory = async () => {
        setLoading(true);
        const { data } = await supabase
            .from('feedback')
            .select('*')
            .eq('user_id', user.id)
            .order('created_at', { ascending: false });

        setHistory(data || []);
        setLoading(false);
    };

    const getStatusLabel = (status) => {
        switch (status) {
            case 'resolved': return 'E ZGJIDHUR';
            case 'reviewed': return 'NË SHQYRTIM';
            default: return 'E PRANUAR';
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'resolved': return COLORS.success;
            case 'reviewed': return COLORS.primaryLight;
            default: return COLORS.warning;
        }
    };

    return (
        <SafeAreaView style={styles.safe}>
            <StatusBar barStyle="dark-content" backgroundColor="#fff" />

            {/* HEADER ZYRTAR */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color={COLORS.primary} />
                </TouchableOpacity>

                <View style={styles.headerTitleContainer}>
                    <Text style={styles.headerTitle}>Ankesa & Sugjerime</Text>
                    <Text style={styles.headerSubtitle}>Platforma Digjitale e Komunës</Text>
                </View>
            </View>

            {/* DISCLAIMER INSTITUCIONAL */}
            <View style={styles.officialBanner}>
                <Ionicons name="shield-checkmark" size={16} color={COLORS.primary} />
                <Text style={styles.officialBannerText}>
                    Ky aplikacion është kanal zyrtar komunikimi me Administratën Komunale.
                </Text>
            </View>

            {/* TABS */}
            <View style={styles.tabContainer}>
                <TouchableOpacity
                    style={[styles.tab, activeTab === 'new' && styles.activeTab]}
                    onPress={() => setActiveTab('new')}
                >
                    <Text style={[styles.tabText, activeTab === 'new' && styles.activeTabText]}>
                        Parashtro Kërkesë
                    </Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.tab, activeTab === 'history' && styles.activeTab]}
                    onPress={() => setActiveTab('history')}
                >
                    <Text style={[styles.tabText, activeTab === 'history' && styles.activeTabText]}>
                        Arkiva e Kërkesave
                    </Text>
                </TouchableOpacity>
            </View>

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={{ flex: 1 }}
            >
                <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                    {activeTab === 'new' ? (
                        <View style={styles.formContainer}>

                            {/* ZGJEDHJA E KATEGORISË */}
                            <Text style={styles.sectionLabel}>Lloji i parashtresës</Text>
                            <View style={styles.typeSelector}>
                                <TouchableOpacity
                                    style={[styles.typeBtn, type === 'Ankesë' && styles.typeBtnActive]}
                                    onPress={() => setType('Ankesë')}
                                >
                                    <View style={styles.radioOuter}>
                                        {type === 'Ankesë' && <View style={styles.radioInner} />}
                                    </View>
                                    <Text style={[styles.typeText, type === 'Ankesë' && styles.typeTextActive]}>
                                        Ankesë
                                    </Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    style={[styles.typeBtn, type === 'Sugjerim' && styles.typeBtnActive]}
                                    onPress={() => setType('Sugjerim')}
                                >
                                    <View style={styles.radioOuter}>
                                        {type === 'Sugjerim' && <View style={styles.radioInner} />}
                                    </View>
                                    <Text style={[styles.typeText, type === 'Sugjerim' && styles.typeTextActive]}>
                                        Sugjerim
                                    </Text>
                                </TouchableOpacity>
                            </View>

                            {/* FUSHA E TEKSTIT */}
                            <Text style={styles.sectionLabel}>Detajet e çështjes</Text>
                            <View style={styles.textAreaContainer}>
                                <TextInput
                                    style={styles.textArea}
                                    placeholder="Shkruani me detaje dhe saktësi shqetësimin ose propozimin tuaj..."
                                    placeholderTextColor="#A0A0A0"
                                    multiline
                                    textAlignVertical="top"
                                    value={message}
                                    onChangeText={setMessage}
                                />
                            </View>
                            <Text style={styles.helperText}>
                                * Të gjitha të dhënat trajtohen sipas ligjit për mbrojtjen e të dhënave personale.
                            </Text>

                            {/* BUTONI I DËRGIMIT */}
                            <TouchableOpacity
                                style={styles.submitBtn}
                                onPress={submitFeedback}
                                disabled={loading}
                            >
                                {loading
                                    ? <ActivityIndicator color="#FFF" />
                                    : (
                                        <>
                                            <Ionicons name="send-outline" size={20} color="#FFF" style={{ marginRight: 8 }} />
                                            <Text style={styles.submitBtnText}>DËRGOZYRTARISHT</Text>
                                        </>
                                    )
                                }
                            </TouchableOpacity>
                        </View>
                    ) : (
                        <View>
                            {loading && <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 20 }} />}

                            {!loading && history.length === 0 && (
                                <View style={styles.emptyContainer}>
                                    <Ionicons name="folder-open-outline" size={48} color="#CBD5E1" />
                                    <Text style={styles.emptyText}>
                                        Nuk ka të dhëna në arkivë.
                                    </Text>
                                </View>
                            )}

                            {history.map(item => (
                                <View key={item.id} style={styles.historyCard}>
                                    {/* Shiriti majtas me ngjyrën e statusit */}
                                    <View style={[styles.statusStrip, { backgroundColor: getStatusColor(item.status) }]} />

                                    <View style={styles.cardContent}>
                                        <View style={styles.cardHeader}>
                                            <View style={styles.ticketIdBadge}>
                                                <Text style={styles.ticketIdText}>{item.type.toUpperCase()}</Text>
                                            </View>
                                            <Text style={[styles.statusBadge, { color: getStatusColor(item.status) }]}>
                                                {getStatusLabel(item.status)}
                                            </Text>
                                        </View>

                                        <Text style={styles.cardMessage} numberOfLines={3}>
                                            {item.message}
                                        </Text>

                                        <View style={styles.cardFooter}>
                                            <Ionicons name="calendar-outline" size={14} color="#94A3B8" />
                                            <Text style={styles.dateText}>
                                                {new Date(item.created_at).toLocaleDateString('sq-AL', {
                                                    year: 'numeric', month: 'long', day: 'numeric'
                                                })}
                                            </Text>
                                        </View>
                                    </View>
                                </View>
                            ))}
                        </View>
                    )}
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safe: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    /* HEADER */
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 15,
        backgroundColor: '#FFF',
        borderBottomWidth: 1,
        borderBottomColor: '#E9ECEF',
    },
    backButton: {
        padding: 5,
        marginRight: 15,
    },
    headerTitleContainer: {
        flex: 1,
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: COLORS.primary,
        letterSpacing: 0.5,
    },
    headerSubtitle: {
        fontSize: 12,
        color: COLORS.textSecondary,
        textTransform: 'uppercase',
        fontWeight: '600',
        marginTop: 2,
    },
    /* BANNER ZYRTAR */
    officialBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#E3F2FD',
        paddingVertical: 10,
        paddingHorizontal: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#BBDEFB',
        gap: 8,
    },
    officialBannerText: {
        fontSize: 12,
        color: COLORS.primary,
        flex: 1,
        fontWeight: '500',
    },
    /* TABS */
    tabContainer: {
        flexDirection: 'row',
        marginHorizontal: 20,
        marginTop: 20,
        marginBottom: 10,
        borderBottomWidth: 2,
        borderBottomColor: '#E9ECEF',
    },
    tab: {
        flex: 1,
        paddingVertical: 12,
        alignItems: 'center',
        borderBottomWidth: 3,
        borderBottomColor: 'transparent',
    },
    activeTab: {
        borderBottomColor: COLORS.primary,
    },
    tabText: {
        fontSize: 15,
        fontWeight: '500',
        color: COLORS.textSecondary,
    },
    activeTabText: {
        color: COLORS.primary,
        fontWeight: '700',
    },
    /* CONTENT */
    content: {
        padding: 20,
        paddingBottom: 40,
    },
    formContainer: {
        backgroundColor: '#FFF',
        padding: 20,
        borderRadius: 8, // Pak border radius për seriozitet
        borderWidth: 1,
        borderColor: COLORS.border,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 2,
    },
    sectionLabel: {
        fontSize: 14,
        fontWeight: '700',
        color: COLORS.text,
        marginBottom: 10,
        textTransform: 'uppercase',
    },
    /* TYPE SELECTOR (Radio Style) */
    typeSelector: {
        flexDirection: 'row',
        gap: 15,
        marginBottom: 25,
    },
    typeBtn: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
        borderRadius: 6,
        borderWidth: 1,
        borderColor: COLORS.border,
        backgroundColor: '#FAFAFA',
    },
    typeBtnActive: {
        borderColor: COLORS.primary,
        backgroundColor: '#F0F7FF',
    },
    radioOuter: {
        width: 18,
        height: 18,
        borderRadius: 9,
        borderWidth: 2,
        borderColor: COLORS.primary,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 8,
    },
    radioInner: {
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: COLORS.primary,
    },
    typeText: {
        fontSize: 15,
        fontWeight: '500',
        color: COLORS.textSecondary,
    },
    typeTextActive: {
        color: COLORS.primary,
        fontWeight: '700',
    },
    /* INPUT */
    textAreaContainer: {
        marginBottom: 8,
    },
    textArea: {
        backgroundColor: '#FAFAFA',
        borderRadius: 6,
        borderWidth: 1,
        borderColor: COLORS.border,
        padding: 15,
        minHeight: 150,
        fontSize: 16,
        color: COLORS.text,
        lineHeight: 24,
    },
    helperText: {
        fontSize: 12,
        color: '#94A3B8',
        fontStyle: 'italic',
        marginBottom: 25,
    },
    /* BUTTON */
    submitBtn: {
        backgroundColor: COLORS.primary,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 16,
        borderRadius: 6,
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 5,
        elevation: 4,
    },
    submitBtnText: {
        color: '#FFF',
        fontSize: 15,
        fontWeight: '800',
        letterSpacing: 1,
        textTransform: 'uppercase',
    },
    /* HISTORY CARDS */
    historyCard: {
        flexDirection: 'row',
        backgroundColor: '#FFF',
        borderRadius: 6,
        marginBottom: 15,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: '#E2E8F0',
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 3,
        elevation: 2,
    },
    statusStrip: {
        width: 6,
        height: '100%',
    },
    cardContent: {
        flex: 1,
        padding: 15,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 10,
    },
    ticketIdBadge: {
        backgroundColor: '#F1F5F9',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 4,
    },
    ticketIdText: {
        fontSize: 12,
        fontWeight: '700',
        color: COLORS.text,
    },
    statusBadge: {
        fontSize: 12,
        fontWeight: '800',
        letterSpacing: 0.5,
    },
    cardMessage: {
        fontSize: 15,
        color: '#334155',
        lineHeight: 22,
        marginBottom: 12,
    },
    cardFooter: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'flex-end',
        borderTopWidth: 1,
        borderTopColor: '#F1F5F9',
        paddingTop: 8,
        gap: 6,
    },
    dateText: {
        fontSize: 13,
        color: '#64748B',
    },
    emptyContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingTop: 60,
    },
    emptyText: {
        marginTop: 15,
        color: '#94A3B8',
        fontSize: 16,
    }
});