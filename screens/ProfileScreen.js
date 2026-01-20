import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Alert,
    ScrollView,
    SafeAreaView,
    StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../contexts/AuthContext';

export default function ProfileScreen({ navigation }) {
    const { user, logout } = useAuth();

    const fullName =
        user?.user_metadata?.full_name ||
        user?.email?.split('@')[0] ||
        'Përdorues';

    const email = user?.email || '';

    const initials = fullName
        .split(' ')
        .map(n => n[0])
        .join('')
        .substring(0, 2)
        .toUpperCase();

    const handleLogout = () => {
        Alert.alert(
            'Dalja nga platforma',
            'A jeni të sigurt që dëshironi të dilni?',
            [
                { text: 'Anulo', style: 'cancel' },
                {
                    text: 'Dil',
                    style: 'destructive',
                    onPress: logout,
                },
            ]
        );
    };

    const OfficialButton = ({ title, icon, onPress, variant = 'primary' }) => (
        <TouchableOpacity
            style={[
                styles.actionButton,
                variant === 'danger' && styles.dangerButton,
            ]}
            onPress={onPress}
            activeOpacity={0.8}
        >
            <View style={styles.actionIconBox}>
                <Ionicons
                    name={icon}
                    size={20}
                    color={variant === 'danger' ? '#C62828' : '#003366'}
                />
            </View>
            <Text style={styles.actionText}>{title}</Text>
            <Ionicons name="chevron-forward" size={18} color="#999" />
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={styles.safeArea}>
            <StatusBar barStyle="dark-content" backgroundColor="#F4F6F8" />

            <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>

                {/* HEADER PLATFORME */}
                <View style={styles.officialHeader}>
                    <View style={styles.stemaContainer}>
                        <Ionicons name="layers" size={30} color="#003366" />
                    </View>
                    <Text style={styles.platformTitle}>
                        Platforma e Shërbimeve Komunale
                    </Text>
                    <Text style={styles.platformSubtitle}>
                        Portal digjital për qytetarë
                    </Text>
                </View>

                {/* KARTA E PËRDORUESIT */}
                <View style={styles.idCardContainer}>
                    <View style={styles.idCardHeader}>
                        <Text style={styles.idCardTitle}>PROFILI I PËRDORUESIT</Text>
                        <Ionicons name="shield-checkmark" size={18} color="#D4AF37" />
                    </View>

                    <View style={styles.idCardBody}>
                        <View style={styles.avatarBox}>
                            <Text style={styles.avatarText}>{initials}</Text>
                        </View>

                        <View style={styles.userInfo}>
                            <Text style={styles.label}>Emri dhe Mbiemri</Text>
                            <Text style={styles.value}>{fullName}</Text>

                            <View style={styles.separator} />

                            <Text style={styles.label}>Email</Text>
                            <Text style={styles.value}>{email}</Text>

                            <View style={styles.separator} />

                            <Text style={styles.label}>Statusi i Llogarisë</Text>
                            <View style={styles.statusBadge}>
                                <View style={styles.activeDot} />
                                <Text style={styles.statusText}>
                                    Përdorues i identifikuar në platformë
                                </Text>
                            </View>
                        </View>
                    </View>

                    <View style={styles.watermarkCircle} />
                </View>

                {/* OPSIONET */}
                <Text style={styles.sectionHeader}>MENAXHIMI I LLOGARISË</Text>

                <View style={styles.actionsContainer}>
                    <OfficialButton
                        title="Ndrysho Fjalëkalimin"
                        icon="lock-closed"
                        onPress={() => navigation.navigate('ChangePassword')}
                    />
                </View>

                <View style={[styles.actionsContainer, { marginTop: 20 }]}>
                    <OfficialButton
                        title="Dil nga Platforma"
                        icon="log-out"
                        variant="danger"
                        onPress={handleLogout}
                    />
                </View>

                {/* FOOTER */}
                <View style={styles.footer}>
                    <Text style={styles.footerText}>
                        © 2024 Platforma e Shërbimeve Komunale
                    </Text>
                    <Text style={styles.footerSubText}>
                        Ky shërbim është në funksion të qytetarëve
                    </Text>
                </View>

            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: '#F4F6F8' },
    container: { padding: 20 },

    officialHeader: {
        alignItems: 'center',
        marginBottom: 30,
    },
    stemaContainer: {
        width: 60,
        height: 60,
        borderRadius: 30,
        borderWidth: 1,
        borderColor: '#003366',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 10,
        backgroundColor: '#E8F0F8',
    },
    platformTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#003366',
    },
    platformSubtitle: {
        fontSize: 12,
        color: '#666',
        marginTop: 2,
    },

    idCardContainer: {
        backgroundColor: '#FFF',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#E0E0E0',
        marginBottom: 30,
        overflow: 'hidden',
    },
    idCardHeader: {
        backgroundColor: '#003366',
        padding: 12,
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    idCardTitle: {
        color: '#FFF',
        fontSize: 12,
        fontWeight: '700',
    },
    idCardBody: {
        flexDirection: 'row',
        padding: 20,
    },
    avatarBox: {
        width: 70,
        height: 80,
        backgroundColor: '#F1F5F9',
        borderWidth: 1,
        borderColor: '#CBD5E1',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 20,
    },
    avatarText: {
        fontSize: 24,
        fontWeight: '700',
        color: '#003366',
    },
    userInfo: { flex: 1 },
    label: {
        fontSize: 10,
        color: '#777',
        textTransform: 'uppercase',
    },
    value: {
        fontSize: 15,
        fontWeight: '600',
        marginBottom: 6,
    },
    separator: {
        height: 1,
        backgroundColor: '#EEE',
        marginVertical: 6,
    },
    statusBadge: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    activeDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#4CAF50',
        marginRight: 6,
    },
    statusText: {
        fontSize: 12,
        color: '#4CAF50',
    },
    watermarkCircle: {
        position: 'absolute',
        right: -30,
        bottom: -30,
        width: 100,
        height: 100,
        borderRadius: 50,
        borderWidth: 10,
        borderColor: 'rgba(0,51,102,0.05)',
    },

    sectionHeader: {
        fontSize: 12,
        fontWeight: '700',
        color: '#555',
        marginBottom: 10,
        textTransform: 'uppercase',
    },
    actionsContainer: {
        backgroundColor: '#FFF',
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#E0E0E0',
    },
    actionButton: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#F0F0F0',
    },
    dangerButton: {
        backgroundColor: '#FFF5F5',
    },
    actionIconBox: {
        width: 32,
        height: 32,
        borderRadius: 6,
        backgroundColor: '#F1F5F9',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    actionText: {
        flex: 1,
        fontSize: 15,
        fontWeight: '500',
        color: '#333',
    },

    footer: {
        marginTop: 40,
        alignItems: 'center',
    },
    footerText: {
        fontSize: 12,
        color: '#888',
        fontWeight: '600',
    },
    footerSubText: {
        fontSize: 10,
        color: '#AAA',
        marginTop: 4,
    },
});
