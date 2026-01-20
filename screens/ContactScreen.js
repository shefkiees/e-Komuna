import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    StyleSheet,
    TouchableOpacity,
    Alert,
    ScrollView,
    KeyboardAvoidingView,
    Platform,
    ActivityIndicator,
    Linking
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../lib/supabase';



// --- KONFIGURIMI I DEPARTAMENTEVE ---
const DEPARTMENTS = [
    'Administrata',
    'Urbanizmi',
    'Kadastra',
    'Shërbime Publike',
    'Zyra e Kryetarit',
    'Inspekcioni'
];

const CONTACT_INFO = {
    phone: '+38338200400',
    phoneDisplay: '+383 38 200 400',
    address: 'Sheshi Adem Jashari, Nr. 1',
    mapQuery: 'Komuna+Vushtrri'
};

const COLORS = {
    bg: '#F3F4F6',
    card: '#FFFFFF',
    primary: '#1E3A8A',
    textMain: '#111827',
    textSec: '#6B7280',
    border: '#D1D5DB',
    inputBg: '#F9FAFB',
    activeBg: '#DBEAFE',
};


export default function ContactScreen() {
    const navigation = useNavigation();
    const [selectedDept, setSelectedDept] = useState(DEPARTMENTS[0]);
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);

    const handleCall = () => {
        Linking.openURL(`tel:${CONTACT_INFO.phone}`);
    };

    const handleMap = () => {
        const url = Platform.select({
            ios: `maps:0,0?q=${CONTACT_INFO.mapQuery}`,
            android: `geo:0,0?q=${CONTACT_INFO.mapQuery}`
        });
        Linking.openURL(url);
    };

    const isValidEmail = (v) => /\S+@\S+\.\S+/.test(v);

    const handleSubmit = async () => {
        if (!name.trim() || !email.trim() || !message.trim()) {
            return Alert.alert('Kujdes', 'Ju lutemi plotësoni fushat e zbrazëta.');
        }

        if (!isValidEmail(email)) {
            return Alert.alert('Gabim', 'Ju lutemi shkruani një email valid.');
        }

        setLoading(true);

        // 🔐 MARRIM USER-IN AKTUAL
        const {
            data: { user },
            error: userError
        } = await supabase.auth.getUser();

        if (!user || userError) {
            Alert.alert('Gabim', 'Ju lutemi kyçuni (Log In) për të dërguar kërkesë.');
            setLoading(false);
            return;
        }

        const finalMessage = `[DREJTUAR: ${selectedDept.toUpperCase()}]\n\n${message}`;

        try {
            const { error } = await supabase
                .from('requests')
                .insert([{
                    user_id: user.id,
                    title: `Kërkesë për ${selectedDept}`,
                    description: message,
                    status: 'pending',
                    is_read: false
                }]);

            if (error) throw error;

            Alert.alert(
                'U Dërgua',
                `Kërkesa juaj për drejtorinë "${selectedDept}" u regjistrua me sukses.`,
                [{
                    text: 'Në rregull',
                    onPress: () => {

                        navigation.goBack();
                    }
                }]
            );


        } catch (err) {
            console.log(err);
            Alert.alert('Gabim', 'Pati një problem me dërgimin. Provoni përsëri.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

                {/* HEADER */}
                <View style={styles.headerSection}>
                    <Text style={styles.headerTitle}>Zyra për Informim</Text>
                    <Text style={styles.headerSubtitle}>Zgjidhni departamentin dhe dërgoni kërkesën</Text>
                </View>

                {/* KARTA E KONTAKTEVE */}
                <View style={styles.infoCard}>
                    <TouchableOpacity onPress={handleMap} style={styles.clickableRow}>
                        <Ionicons name="location" size={20} color={COLORS.primary} />
                        <Text style={styles.infoText}>{CONTACT_INFO.address}</Text>
                        <Ionicons name="chevron-forward" size={16} color={COLORS.textSec} />
                    </TouchableOpacity>
                    <View style={styles.divider} />
                    <TouchableOpacity onPress={handleCall} style={styles.clickableRow}>
                        <Ionicons name="call" size={20} color={COLORS.primary} />
                        <Text style={styles.infoText}>{CONTACT_INFO.phoneDisplay}</Text>
                        <View style={styles.callBadge}>
                            <Text style={styles.callBadgeText}>TELEFONO</Text>
                        </View>
                    </TouchableOpacity>
                </View>

                {/* ✅ KARTA E ORARIT */}
                <View style={styles.infoCard}>
                    <View style={styles.hoursHeader}>
                        <Ionicons name="time-outline" size={20} color={COLORS.textMain} />
                        <Text style={styles.hoursTitle}>Orari i Punës</Text>
                    </View>

                    <View style={styles.hoursRow}>
                        <Text style={styles.dayText}>Hënë - Premte</Text>
                        <Text style={styles.timeText}>08:00 - 16:00</Text>
                    </View>
                    <View style={styles.hoursRow}>
                        <Text style={styles.dayText}>Pauza e drekës</Text>
                        <Text style={styles.timeText}>12:00 - 13:00</Text>
                    </View>
                    <View style={[styles.hoursRow, { borderBottomWidth: 0 }]}>
                        <Text style={[styles.dayText, { color: '#B91C1C' }]}>Fundjava</Text>
                        <Text style={[styles.timeText, { color: '#B91C1C' }]}>Mbyllur</Text>
                    </View>
                </View>

                {/* FORMA E DËRGIMIT */}
                <View style={styles.formContainer}>
                    <Text style={styles.sectionLabel}>Drejtuar Departamentit:</Text>

                    <View style={styles.deptGrid}>
                        {DEPARTMENTS.map((dept) => {
                            const isActive = selectedDept === dept;
                            return (
                                <TouchableOpacity
                                    key={dept}
                                    onPress={() => setSelectedDept(dept)}
                                    style={[styles.deptItem, isActive && styles.deptItemActive]}
                                >
                                    <Text style={[styles.deptText, isActive && styles.deptTextActive]}>
                                        {dept}
                                    </Text>
                                    {isActive && (
                                        <View style={styles.checkIcon}>
                                            <Ionicons name="checkmark-circle" size={16} color={COLORS.primary} />
                                        </View>
                                    )}
                                </TouchableOpacity>
                            );
                        })}
                    </View>

                    <TextInput
                        style={styles.input}
                        placeholder="Emri dhe Mbiemri"
                        value={name}
                        onChangeText={setName}
                    />
                    <TextInput
                        style={styles.input}
                        placeholder="Email (p.sh. emri@gmail.com)"
                        value={email}
                        keyboardType="email-address"
                        autoCapitalize="none"
                        onChangeText={setEmail}
                    />
                    <TextInput
                        style={[styles.input, styles.textArea]}
                        placeholder="Shkruani kërkesën..."
                        multiline
                        textAlignVertical="top"
                        value={message}
                        onChangeText={setMessage}
                    />

                    <TouchableOpacity
                        style={[styles.submitButton, loading && { opacity: 0.7 }]}
                        onPress={handleSubmit}
                        disabled={loading}
                    >
                        {loading ? (
                            <ActivityIndicator color="#FFF" />
                        ) : (
                            <Text style={styles.submitButtonText}>DËRGO KËRKESËN</Text>
                        )}
                    </TouchableOpacity>
                </View>

                {/* Hapësirë fundore */}
                <View style={{ height: 40 }} />
            </ScrollView>
        </KeyboardAvoidingView>

    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.bg },
    scrollContent: { paddingBottom: 20 },

    // HEADER FIX PER IOS
    headerSection: {
        paddingHorizontal: 20,
        paddingBottom: 15,
        paddingTop: Platform.OS === 'ios' ? 60 : 40,
    },
    headerTitle: { fontSize: 22, fontWeight: '800', color: COLORS.primary, letterSpacing: 0.5 },
    headerSubtitle: { fontSize: 13, color: COLORS.textSec, marginTop: 4 },

    // INFO CARD
    infoCard: {
        backgroundColor: COLORS.card,
        marginHorizontal: 20,
        borderRadius: 12,
        padding: 16,
        marginBottom: 15,
        borderWidth: 1,
        borderColor: COLORS.border,
        elevation: 1,
    },
    clickableRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8 },
    infoText: { flex: 1, marginLeft: 12, fontSize: 14, color: COLORS.textMain, fontWeight: '600' },
    divider: { height: 1, backgroundColor: '#F3F4F6', marginVertical: 4 },
    callBadge: { backgroundColor: '#ECFDF5', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4 },
    callBadgeText: { fontSize: 10, color: '#059669', fontWeight: 'bold' },

    // HOURS CARD STYLES
    hoursHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
    hoursTitle: { fontSize: 14, fontWeight: '700', color: COLORS.textMain, marginLeft: 8, textTransform: 'uppercase' },
    hoursRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 6,
        borderBottomWidth: 1,
        borderBottomColor: '#F3F4F6'
    },
    dayText: { fontSize: 14, color: COLORS.textSec },
    timeText: { fontSize: 14, color: COLORS.textMain, fontWeight: '600' },

    // FORM
    formContainer: { backgroundColor: COLORS.card, padding: 20, borderTopWidth: 1, borderColor: COLORS.border, marginTop: 5 },
    sectionLabel: { fontSize: 14, fontWeight: '700', color: COLORS.textMain, marginBottom: 12 },

    // GRID
    deptGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        marginHorizontal: -5,
        marginBottom: 20,
    },
    deptItem: {
        width: '47%',
        margin: '1.5%',
        paddingVertical: 12,
        paddingHorizontal: 10,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: COLORS.border,
        backgroundColor: '#F9FAFB',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
    },
    deptItemActive: {
        backgroundColor: COLORS.activeBg,
        borderColor: COLORS.primary,
        borderWidth: 1.5,
    },
    deptText: {
        fontSize: 12,
        color: COLORS.textSec,
        fontWeight: '600',
        textAlign: 'center',
    },
    deptTextActive: {
        color: COLORS.primary,
        fontWeight: '700',
    },
    checkIcon: {
        position: 'absolute',
        top: 4,
        right: 4,
    },

    // INPUTS
    inputLabel: { fontSize: 13, fontWeight: '600', color: COLORS.textMain, marginTop: 15, marginBottom: 6 },
    input: {
        backgroundColor: '#F9FAFB',
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 8,
        padding: 12,
        fontSize: 15,
        color: COLORS.textMain,
    },
    textArea: { height: 100, paddingTop: 12 },

    submitButton: {
        backgroundColor: COLORS.primary,
        borderRadius: 8,
        paddingVertical: 16,
        alignItems: 'center',
        marginTop: 25,
        elevation: 3,
    },
    submitButtonText: { color: '#FFF', fontSize: 15, fontWeight: 'bold', textTransform: 'uppercase' },
});