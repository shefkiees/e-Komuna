import React, { useState, useEffect, useRef } from 'react';
import {
    View, Text, StyleSheet, ImageBackground, TextInput, TouchableOpacity,
    StatusBar, KeyboardAvoidingView, Platform, TouchableWithoutFeedback, Keyboard,
    Animated, ActivityIndicator
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../contexts/AuthContext';

// NDRYSHIM: Paleta e ngjyrave për sfond të bardhë dhe tekst të zi
const COLORS = {
    darkNavy: '#FFFFFF',        // Sfondi kryesor tani i bardhë
    primary: '#000000',         // Teksti kryesor tani i zi
    accent: '#0284C7',          // Blu pak më e errët për kontrast në të bardhë
    glass: '#FFFFFF',           // Sfondi i kartës i bardhë
    inputBg: '#F1F5F9',         // Sfondi i inputit gri shumë i hapur
    border: '#E2E8F0',          // Korniza gri e lehtë
    textMuted: '#64748B',       // Teksti sekondar gri i errët
    error: '#EF4444',
    success: '#10B981'
};

export default function ForgotPasswordScreen({ navigation }) {
    const { sendPasswordResetOtp } = useAuth();
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    // Animations
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideUpAnim = useRef(new Animated.Value(30)).current;

    useEffect(() => {
        Animated.parallel([
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 800,
                useNativeDriver: true,
            }),
            Animated.timing(slideUpAnim, {
                toValue: 0,
                duration: 800,
                useNativeDriver: true,
            }),
        ]).start();
    }, []);

    const isValidEmail = (value) => {
        const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return regex.test(value);
    };

    const showError = (message) => {
        setError(message);
        setTimeout(() => setError(''), 4000);
    };

    const handleReset = async () => {
        Keyboard.dismiss();
        setError('');

        if (!isValidEmail(email)) {
            return showError('Ju lutem shkruani nje email te vlefshëm.');
        }

        try {
            setLoading(true);
            await sendPasswordResetOtp(email.trim());
            // Navigate to OTP verification screen
            navigation.navigate('OtpVerification', {
                email: email.trim(),
                type: 'recovery',
            });
        } catch (err) {
            showError(err.message || 'Deshtoi dergimi i kodit. Provoni perseri.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
            <View style={styles.container}>
                {/* NDRYSHIM: BarStyle dark-content që të duken ikonat lart */}
                <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />

                {/* NDRYSHIM: U hoq burimi i imazhit (source) për të lënë sfondin e bardhë */}
                <ImageBackground
                    source={{}}
                    style={styles.bgImage}
                >
                    {/* NDRYSHIM: Gradient i bardhë në të bardhë */}
                    <LinearGradient colors={[COLORS.darkNavy, COLORS.darkNavy]} style={styles.gradientOverlay}>
                        <SafeAreaView style={styles.safeArea}>
                            {/* HEADER */}
                            <Animated.View style={[styles.header, { opacity: fadeAnim }]}>
                                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                                    <Ionicons name="arrow-back" size={24} color={COLORS.primary} />
                                </TouchableOpacity>
                            </Animated.View>

                            <KeyboardAvoidingView
                                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                                style={styles.keyboardView}
                            >
                                <Animated.View
                                    style={[
                                        styles.card,
                                        {
                                            opacity: fadeAnim,
                                            transform: [{ translateY: slideUpAnim }],
                                        },
                                    ]}
                                >
                                    {/* ICON & TITLE */}
                                    <View style={styles.titleContainer}>
                                        <View style={styles.iconCircle}>
                                            <Ionicons name="key-outline" size={32} color={COLORS.accent} />
                                        </View>
                                        <Text style={styles.title}>Rivendosni Fjalekalimin</Text>
                                        <Text style={styles.subtitle}>
                                            Shkruani email-in tuaj dhe ne do t'ju dergojme nje kod 6-shifror per ta ndryshuar fjalekalimin.
                                        </Text>
                                    </View>

                                    {/* ERROR MESSAGE */}
                                    {error !== '' && (
                                        <View style={styles.errorContainer}>
                                            <Ionicons name="alert-circle" size={20} color={COLORS.error} />
                                            <Text style={styles.errorText}>{error}</Text>
                                        </View>
                                    )}

                                    {/* EMAIL INPUT */}
                                    <View style={styles.inputWrapper}>
                                        <Text style={styles.label}>Email Adresa</Text>
                                        <View style={styles.inputContainer}>
                                            <Ionicons name="mail-outline" size={20} color={COLORS.textMuted} style={styles.inputIcon} />
                                            <TextInput
                                                style={styles.input}
                                                placeholder="emri@shembull.com"
                                                placeholderTextColor={COLORS.textMuted}
                                                value={email}
                                                onChangeText={setEmail}
                                                autoCapitalize="none"
                                                keyboardType="email-address"
                                                selectionColor={COLORS.accent}
                                            />
                                        </View>
                                    </View>

                                    {/* SUBMIT BUTTON */}
                                    <TouchableOpacity
                                        style={[styles.submitBtn, loading && styles.buttonDisabled]}
                                        onPress={handleReset}
                                        disabled={loading}
                                    >
                                        {loading ? (
                                            <ActivityIndicator color={COLORS.darkNavy} />
                                        ) : (
                                            <>
                                                <Text style={styles.btnText}>Dergo Kodin</Text>
                                                <Ionicons name="send" size={18} color={COLORS.darkNavy} />
                                            </>
                                        )}
                                    </TouchableOpacity>

                                    {/* BACK TO LOGIN */}
                                    <View style={styles.backToLogin}>
                                        <Text style={styles.backText}>Kujtuat fjalekalimin?</Text>
                                        <TouchableOpacity onPress={() => navigation.navigate('Login')}>
                                            <Text style={styles.backLink}>Identifikohuni</Text>
                                        </TouchableOpacity>
                                    </View>
                                </Animated.View>
                            </KeyboardAvoidingView>
                        </SafeAreaView>
                    </LinearGradient>
                </ImageBackground>
            </View>
        </TouchableWithoutFeedback>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.darkNavy },
    bgImage: { flex: 1 },
    gradientOverlay: { flex: 1 },
    safeArea: { flex: 1 },

    header: {
        paddingHorizontal: 24,
        paddingTop: 10,
        zIndex: 10,
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 12,
        backgroundColor: COLORS.glass,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: COLORS.border,
        // Shtova hije për butonin që të dallohet në të bardhë
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },

    keyboardView: {
        flex: 1,
        justifyContent: 'center',
        paddingHorizontal: 24,
    },

    card: {
        backgroundColor: COLORS.glass,
        borderRadius: 24,
        padding: 24,
        borderWidth: 1,
        borderColor: COLORS.border,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.05, // Zvogëlova opacitetin e hijes
        shadowRadius: 20,
        elevation: 5,
    },

    titleContainer: {
        alignItems: 'center',
        marginBottom: 24,
    },
    iconCircle: {
        width: 70,
        height: 70,
        borderRadius: 35,
        backgroundColor: 'rgba(2, 132, 199, 0.1)', // Përshtatur me accent
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
        borderWidth: 1,
        borderColor: 'rgba(2, 132, 199, 0.2)',
    },
    title: {
        fontSize: 24,
        fontWeight: '700',
        color: COLORS.primary,
        marginBottom: 8,
        textAlign: 'center',
    },
    subtitle: {
        color: COLORS.textMuted,
        textAlign: 'center',
        lineHeight: 22,
        fontSize: 14,
    },

    errorContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(239, 68, 68, 0.1)',
        padding: 12,
        borderRadius: 12,
        marginBottom: 20,
        borderWidth: 1,
        borderColor: 'rgba(239, 68, 68, 0.2)',
    },
    errorText: {
        color: COLORS.error,
        marginLeft: 8,
        fontSize: 13,
        flex: 1,
    },

    inputWrapper: {
        marginBottom: 20,
    },
    label: {
        color: COLORS.textMuted,
        fontSize: 12,
        marginBottom: 8,
        marginLeft: 4,
        fontWeight: '600',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.inputBg,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: COLORS.border,
        height: 56,
    },
    inputIcon: {
        paddingHorizontal: 16,
    },
    input: {
        flex: 1,
        color: COLORS.primary,
        fontSize: 16,
        height: '100%',
    },

    submitBtn: {
        backgroundColor: COLORS.primary, // Butoni i Zi
        height: 56,
        borderRadius: 12,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
        elevation: 4,
    },
    buttonDisabled: {
        opacity: 0.6,
    },
    btnText: {
        color: COLORS.darkNavy, // Teksti i Bardhë
        fontSize: 16,
        fontWeight: '700',
    },

    backToLogin: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 20,
        gap: 6,
    },
    backText: {
        color: COLORS.textMuted,
        fontSize: 14,
    },
    backLink: {
        color: COLORS.accent,
        fontSize: 14,
        fontWeight: '700',
    },
});