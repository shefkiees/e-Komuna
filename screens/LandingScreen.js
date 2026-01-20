import React, { useEffect, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ImageBackground,
    TouchableOpacity,
    StatusBar,
    Dimensions,
    Animated,
    Platform
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

// === PALETA E NGJYRAVE ===
const COLORS = {
    darkNavy: '#0F172A',
    primary: '#FFFFFF',
    accent: '#38BDF8',
    glass: 'rgba(30, 41, 59, 0.7)',
    border: 'rgba(255, 255, 255, 0.1)',
    textMuted: '#94A3B8',
};

export default function LandingScreen({ navigation }) {
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideUpAnim = useRef(new Animated.Value(50)).current;
    const logoScale = useRef(new Animated.Value(0.95)).current;

    useEffect(() => {
        Animated.parallel([
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 1000,
                useNativeDriver: true,
            }),
            Animated.timing(slideUpAnim, {
                toValue: 0,
                duration: 800,
                delay: 300,
                useNativeDriver: true,
            }),
            Animated.spring(logoScale, {
                toValue: 1,
                friction: 6,
                useNativeDriver: true,
            })
        ]).start();
    }, []);

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

            <ImageBackground
                source={{ uri: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=2070' }}
                style={styles.bgImage}
            >
                <LinearGradient
                    colors={['rgba(15,23,42,0.6)', 'rgba(15,23,42,0.95)', COLORS.darkNavy]}
                    style={styles.gradientOverlay}
                >
                    <SafeAreaView style={styles.safeArea} edges={['top']}>

                        {/* HEADER */}
                        <Animated.View style={[styles.header, { opacity: fadeAnim, transform: [{ scale: logoScale }] }]}>
                            <View style={styles.logoBadge}>
                                <Ionicons name="shield-checkmark" size={24} color={COLORS.primary} />
                            </View>
                            <Text style={styles.headerText}>REPUBLIKA E KOSOVËS</Text>
                        </Animated.View>

                        {/* CONTENT */}
                        <View style={styles.centerContent}>
                            <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideUpAnim }] }}>
                                <Text style={styles.heroTitle}>
                                    Platforma{'\n'}Komunale
                                </Text>
                                <View style={styles.separator} />
                                <Text style={styles.heroSubtitle}>
                                    Qasje e thjeshtuar. Siguri maksimale.{'\n'}
                                    Shërbime administrative në kohë reale.
                                </Text>
                            </Animated.View>

                            <Animated.View style={[styles.statsGlass, { opacity: fadeAnim }]}>
                                <Stat label="Qytetarë" value="1.2M+" />
                                <Divider />
                                <Stat label="Siguri" value="100%" />
                                <Divider />
                                <Stat label="Support" value="24h" />
                            </Animated.View>
                        </View>

                        {/* FOOTER */}
                        <Animated.View style={[styles.footer, { transform: [{ translateY: slideUpAnim }] }]}>

                            {/* BUTONI I RREGULLUAR */}
                            <TouchableOpacity
                                style={styles.btnPrimary}
                                onPress={() => {
                                    // ✅ Ndrysho: Në vend të onEnter(), përdor navigation
                                    navigation.navigate('Login');
                                }}
                            >
                                <Text style={styles.btnPrimaryText}>Identifikohuni</Text>
                                <Ionicons name="arrow-forward" size={20} color={COLORS.darkNavy} />
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.btnSecondary}
                                onPress={() => navigation.navigate('Register')}
                            >
                                <Text style={styles.btnSecondaryText}>Regjistro llogari të re</Text>
                            </TouchableOpacity>

                            <View style={styles.securitySeal}>
                                <Ionicons name="lock-closed-outline" size={12} color={COLORS.textMuted} />
                                <Text style={styles.securityText}>
                                    Të dhënat tuaja mbrohen me enkriptim E2E
                                </Text>
                            </View>

                            <TouchableOpacity
                                onPress={() => navigation.navigate('Privacy')}
                                activeOpacity={0.7}
                                style={styles.privacyLink}
                            >
                                <Text style={styles.privacyText}>
                                    Politika e Privatësisë &amp; Kushtet e Përdorimit
                                </Text>
                            </TouchableOpacity>

                        </Animated.View>

                    </SafeAreaView>
                </LinearGradient>
            </ImageBackground>
        </View>
    );
}

/* COMPONENTS */
const Stat = ({ label, value }) => (
    <View style={styles.statItem}>
        <Text style={styles.statVal}>{value}</Text>
        <Text style={styles.statLabel}>{label}</Text>
    </View>
);

const Divider = () => <View style={styles.statDivider} />;

/* STYLES */
const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.darkNavy },
    bgImage: { flex: 1 },
    gradientOverlay: { flex: 1, paddingHorizontal: 24 },
    safeArea: { flex: 1, justifyContent: 'space-between' },

    header: {
        marginTop: Platform.OS === 'android' ? 20 : 0,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 12,
    },

    logoBadge: {
        width: 40,
        height: 40,
        borderRadius: 8,
        backgroundColor: 'rgba(255,255,255,0.1)',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.2)',
    },

    headerText: {
        color: COLORS.primary,
        fontSize: 14,
        fontWeight: '700',
        letterSpacing: 2,
    },

    centerContent: { flex: 1, justifyContent: 'center' },

    heroTitle: {
        fontSize: 48,
        fontWeight: '300',
        color: COLORS.primary,
        lineHeight: 56,
    },

    separator: {
        width: 60,
        height: 4,
        backgroundColor: COLORS.accent,
        marginVertical: 24,
        borderRadius: 2,
    },

    heroSubtitle: {
        fontSize: 16,
        color: COLORS.textMuted,
        lineHeight: 26,
        maxWidth: width * 0.8,
    },

    statsGlass: {
        flexDirection: 'row',
        marginTop: 40,
        padding: 20,
        borderRadius: 12,
        backgroundColor: COLORS.glass,
        borderWidth: 1,
        borderColor: COLORS.border,
    },

    statItem: { flex: 1, alignItems: 'center' },
    statVal: { color: COLORS.primary, fontSize: 20, fontWeight: '700' },
    statLabel: { color: COLORS.textMuted, fontSize: 11, marginTop: 4 },

    statDivider: {
        width: 1,
        backgroundColor: COLORS.border,
        marginHorizontal: 10,
    },

    footer: { marginBottom: 36 },

    btnPrimary: {
        backgroundColor: COLORS.primary,
        height: 56,
        borderRadius: 8,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 10,
        marginBottom: 16,
    },

    btnPrimaryText: {
        color: COLORS.darkNavy,
        fontSize: 16,
        fontWeight: '700',
    },

    btnSecondary: {
        height: 56,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: COLORS.border,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 20,
    },

    btnSecondaryText: {
        color: COLORS.primary,
        fontSize: 16,
        fontWeight: '500',
    },

    securitySeal: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 8,
    },

    securityText: {
        color: COLORS.textMuted,
        fontSize: 12,
        marginLeft: 6,
    },

    privacyLink: {
        alignItems: 'center',
        marginTop: 6,
    },

    privacyText: {
        color: COLORS.textMuted,
        fontSize: 12,
        textDecorationLine: 'underline',
    },
});