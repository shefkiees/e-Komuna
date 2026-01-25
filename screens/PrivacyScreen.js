import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    StatusBar,
    ImageBackground,
    Platform
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';

/* === PALETA E NJËJTË ME LANDING === */
const COLORS = {
    darkNavy: '#0F172A',
    primary: '#FFFFFF',
    accent: '#38BDF8',
    glass: 'rgba(30, 41, 59, 0.7)',
    border: 'rgba(255, 255, 255, 0.1)',
    textMuted: '#94A3B8',
};

export default function PrivacyScreen({ navigation }) {
    const currentYear = new Date().getFullYear();

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

            <ImageBackground
                source={{ uri: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=2070' }}
                style={styles.bgImage}
            >
                {/* Overlay institucional */}
                <View style={styles.overlay} />

                <SafeAreaView style={styles.safeArea}>

                    {/* HEADER */}
                    <View style={styles.header}>
                        <View style={styles.logoBadge}>
                            <Ionicons name="shield-checkmark" size={22} color={COLORS.primary} />
                        </View>
                        <View>
                            <Text style={styles.headerTitle}>REPUBLIKA E KOSOVËS</Text>
                            <Text style={styles.headerSubtitle}>Qendra e Privatësisë</Text>
                        </View>
                    </View>

                    <ScrollView
                        contentContainerStyle={styles.scrollContent}
                        showsVerticalScrollIndicator={false}
                    >

                        {/* TITLE */}
                        <Text style={styles.mainTitle}>
                            Politika e Privatësisë{'\n'}dhe Kushtet
                        </Text>
                        <Text style={styles.updated}>
                            Përditësimi i fundit: 27 Dhjetor 2024
                        </Text>

                        {/* GLASS CARD */}
                        <BlurView intensity={22} tint="dark" style={styles.glassCard}>
                            <View style={styles.glassInner}>

                                <Text style={styles.introText}>
                                    Mirësevini në platformën komunale digjitale.
                                    Privatësia juaj trajtohet me standarde të
                                    sigurisë institucionale dhe ligjore.
                                </Text>

                                <Divider />

                                <Section title="1. Korniza Ligjore">
                                    Përpunimi i të dhënave bëhet në përputhje me
                                    Ligjin Nr. 06/L-082 për Mbrojtjen e të Dhënave
                                    Personale dhe aktet nënligjore në fuqi.
                                </Section>

                                <Section title="2. Të Dhënat që Mblidhen">
                                    • Të dhëna identifikuese{'\n'}
                                    • Të dhëna kontakti{'\n'}
                                    • Të dhëna teknike të përdorimit
                                </Section>

                                <Section title="3. Gjeolokacioni">
                                    Vendndodhja përdoret vetëm gjatë raportimit
                                    të rasteve komunale dhe nuk ruhet në sistem.
                                </Section>

                                <Section title="4. Qëllimi i Përpunimit">
                                    Ofrimi i shërbimeve komunale, verifikimi i
                                    identitetit dhe komunikimi zyrtar me qytetarët.
                                </Section>

                                <Section title="5. Siguria e Informacionit">
                                    Zbatohen masa teknike dhe organizative për
                                    mbrojtjen e të dhënave nga qasja e paautorizuar.
                                </Section>

                                <Section title="6. Kontakt">
                                    📧 support@ekomuna.gov{'\n'}
                                    ☎️ +383 38 200 300
                                </Section>

                                <Divider />

                                <Text style={styles.agreement}>
                                    Duke vazhduar përdorimin e platformës,
                                    konfirmoni pranimin e kësaj politike.
                                </Text>

                            </View>
                        </BlurView>

                        {/* FOOTER */}
                        <View style={styles.footer}>
                            <Text style={styles.footerText}>
                                © {currentYear} Republika e Kosovës
                            </Text>
                            <Text style={styles.footerSub}>
                                Të gjitha të drejtat e rezervuara
                            </Text>
                        </View>

                        <View style={{ height: 140 }} />
                    </ScrollView>

                    {/* BOTTOM ACTION */}
                    <View style={styles.bottomBar}>
                        <TouchableOpacity
                            style={styles.primaryButton}
                            activeOpacity={0.9}
                            onPress={() => navigation.goBack()}
                        >
                            <Text style={styles.primaryButtonText}>Kthehu mbrapa</Text>
                        </TouchableOpacity>
                    </View>

                </SafeAreaView>
            </ImageBackground>
        </View>
    );
}

/* COMPONENTS */
const Section = ({ title, children }) => (
    <View style={styles.section}>
        <Text style={styles.sectionTitle}>{title}</Text>
        <Text style={styles.sectionText}>{children}</Text>
    </View>
);

const Divider = () => <View style={styles.divider} />;

/* STYLES */
const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.darkNavy },
    bgImage: { flex: 1 },

    overlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(15, 23, 42, 0.85)',
    },

    safeArea: { flex: 1 },

    header: {
        marginTop: Platform.OS === 'android' ? 50 : 20,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 24,
        gap: 14,
    },

    logoBadge: {
        width: 40,
        height: 40,
        borderRadius: 8,
        backgroundColor: 'rgba(255,255,255,0.1)',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: COLORS.border,
    },

    headerTitle: {
        color: COLORS.primary,
        fontSize: 13,
        fontWeight: '700',
        letterSpacing: 2,
    },

    headerSubtitle: {
        color: COLORS.textMuted,
        fontSize: 12,
        marginTop: 2,
    },

    scrollContent: {
        padding: 24,
        paddingBottom: 160,
    },

    mainTitle: {
        fontSize: 34,
        fontWeight: '300',
        color: COLORS.primary,
        lineHeight: 42,
        marginBottom: 6,
    },

    updated: {
        fontSize: 13,
        color: COLORS.textMuted,
        fontStyle: 'italic',
        marginBottom: 24,
    },

    glassCard: {
        borderRadius: 16,
        borderWidth: 1,
        borderColor: COLORS.border,
        backgroundColor: COLORS.glass,
        overflow: 'hidden',
    },

    glassInner: { padding: 24 },

    introText: {
        fontSize: 15,
        color: COLORS.primary,
        lineHeight: 24,
    },

    divider: {
        height: 1,
        backgroundColor: COLORS.border,
        marginVertical: 22,
    },

    section: { marginBottom: 20 },

    sectionTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: COLORS.primary,
        marginBottom: 6,
    },

    sectionText: {
        fontSize: 14,
        lineHeight: 22,
        color: COLORS.textMuted,
    },

    agreement: {
        fontSize: 13,
        color: COLORS.textMuted,
        textAlign: 'center',
        fontStyle: 'italic',
    },

    footer: {
        alignItems: 'center',
        marginTop: 32,
    },

    footerText: {
        fontSize: 13,
        fontWeight: '600',
        color: COLORS.textMuted,
    },

    footerSub: {
        fontSize: 11,
        color: COLORS.textMuted,
        marginTop: 4,
    },

    bottomBar: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        padding: 20,
        paddingBottom: 30,
        backgroundColor: COLORS.darkNavy,
        borderTopWidth: 1,
        borderTopColor: COLORS.border,
    },

    primaryButton: {
        backgroundColor: COLORS.primary,
        paddingVertical: 18,
        borderRadius: 8,
        alignItems: 'center',
    },

    primaryButtonText: {
        color: COLORS.darkNavy,
        fontSize: 16,
        fontWeight: '700',
    },
});
