import React, { useState, useEffect, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ImageBackground,
    TextInput,
    TouchableOpacity,
    StatusBar,
    Animated,
    KeyboardAvoidingView,
    Platform,
    TouchableWithoutFeedback,
    Keyboard,
    Dimensions
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../contexts/AuthContext';

const { width } = Dimensions.get('window');


const COLORS = {
    darkNavy: '#0F172A',
    primary: '#FFFFFF',
    accent: '#38BDF8',
    glass: 'rgba(30, 41, 59, 0.7)',
    inputBg: 'rgba(15, 23, 42, 0.6)',
    border: 'rgba(255, 255, 255, 0.1)',
    textMuted: '#94A3B8',
    error: '#EF4444',
};

export default function LoginScreen({ navigation }) {
    const { login } = useAuth();

    // Animacionet
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideUpAnim = useRef(new Animated.Value(30)).current;

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [secure, setSecure] = useState(true);
    const [error, setError] = useState('');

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
        setTimeout(() => setError(''), 3000);
    };

    const handleLogin = async () => {
        Keyboard.dismiss();
        if (!isValidEmail(email)) {
            showError('Ju lutem shkruani një email të vlefshëm.');
            return;
        }

        if (password.length < 6) {
            showError('Fjalëkalimi është shumë i shkurtër.');
            return;
        }

        try {
            await login(email, password);
        } catch (err) {
            showError(err.message || 'Identifikimi dështoi.');
        }
    };

    return (
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
            <View style={styles.container}>
                <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />

                <ImageBackground
                    source={{ uri: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=2070' }}
                    style={styles.bgImage}
                >
                    <LinearGradient
                        colors={['rgba(15,23,42,0.8)', COLORS.darkNavy]}
                        style={styles.gradientOverlay}
                    >
                        <SafeAreaView style={styles.safeArea}>

                            {/* HEADER - BUTTONI KTHEHU */}
                            <Animated.View style={[styles.header, { opacity: fadeAnim }]}>
                                <TouchableOpacity
                                    style={styles.backButton}
                                    onPress={() => navigation.navigate('Landing')}
                                >
                                    <Ionicons name="arrow-back" size={24} color={COLORS.primary} />
                                </TouchableOpacity>
                            </Animated.View>

                            <KeyboardAvoidingView
                                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                                style={styles.keyboardView}
                            >
                                <Animated.View style={[
                                    styles.formContainer,
                                    { opacity: fadeAnim, transform: [{ translateY: slideUpAnim }] }
                                ]}>

                                    {/* LOGO & TITULLI */}
                                    <View style={styles.titleContainer}>
                                        <View style={styles.iconCircle}>
                                            <Ionicons name="person" size={28} color={COLORS.accent} />
                                        </View>
                                        <Text style={styles.title}>Mirësevini</Text>
                                        <Text style={styles.subtitle}>
                                            Identifikohuni për të hyrë në e-Komuna
                                        </Text>
                                    </View>

                                    {/* ERROR MESSAGE */}
                                    {error !== '' && (
                                        <View style={styles.errorContainer}>
                                            <Ionicons name="alert-circle" size={20} color={COLORS.error} />
                                            <Text style={styles.errorText}>{error}</Text>
                                        </View>
                                    )}

                                    {/* FORM INPUTS */}
                                    <View style={styles.inputWrapper}>
                                        <Text style={styles.label}>Email Adresa</Text>
                                        <View style={styles.inputContainer}>
                                            <Ionicons name="mail-outline" size={20} color={COLORS.textMuted} style={styles.inputIcon} />
                                            <TextInput
                                                placeholder="emri@shembull.com"
                                                placeholderTextColor="rgba(148, 163, 184, 0.5)"
                                                keyboardType="email-address"
                                                autoCapitalize="none"
                                                style={styles.input}
                                                value={email}
                                                onChangeText={setEmail}
                                                selectionColor={COLORS.accent}
                                            />
                                        </View>
                                    </View>

                                    <View style={styles.inputWrapper}>
                                        <Text style={styles.label}>Fjalëkalimi</Text>
                                        <View style={styles.inputContainer}>
                                            <Ionicons name="lock-closed-outline" size={20} color={COLORS.textMuted} style={styles.inputIcon} />
                                            <TextInput
                                                placeholder="••••••••"
                                                placeholderTextColor="rgba(148, 163, 184, 0.5)"
                                                secureTextEntry={secure}
                                                style={styles.input}
                                                value={password}
                                                onChangeText={setPassword}
                                                selectionColor={COLORS.accent}
                                            />
                                            <TouchableOpacity onPress={() => setSecure(!secure)} style={styles.eyeButton}>
                                                <Ionicons
                                                    name={secure ? 'eye-off-outline' : 'eye-outline'}
                                                    size={20}
                                                    color={COLORS.textMuted}
                                                />
                                            </TouchableOpacity>
                                        </View>
                                    </View>

                                    {/* Forgot Password - NË MES */}
                                    {/* ✅ KËTU ËSHTË NDRYSHIMI */}
                                    <TouchableOpacity
                                        style={styles.forgotButton}
                                        onPress={() => navigation.navigate('ForgotPassword')}
                                    >
                                        <Text style={styles.forgotText}>Harruat fjalëkalimin?</Text>
                                    </TouchableOpacity>

                                    {/* ACTION BUTTON */}
                                    <TouchableOpacity style={styles.loginButton} onPress={handleLogin}>
                                        <Text style={styles.loginButtonText}>Hyni në llogari</Text>
                                        <Ionicons name="arrow-forward" size={20} color={COLORS.darkNavy} />
                                    </TouchableOpacity>

                                </Animated.View>
                            </KeyboardAvoidingView>

                            {/* FOOTER */}
                            <Animated.View style={[styles.footer, { opacity: fadeAnim }]}>
                                <Text style={styles.footerText}>Nuk keni llogari?</Text>
                                <TouchableOpacity onPress={() => navigation.navigate('Register')}>
                                    <Text style={styles.registerText}>Regjistrohu tani</Text>
                                </TouchableOpacity>
                            </Animated.View>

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
    },

    keyboardView: {
        flex: 1,
        justifyContent: 'center',
        paddingHorizontal: 24,
    },

    formContainer: {
        backgroundColor: COLORS.glass,
        borderRadius: 24,
        padding: 24,
        borderWidth: 1,
        borderColor: COLORS.border,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.3,
        shadowRadius: 20,
    },

    titleContainer: {
        alignItems: 'center',
        marginBottom: 30,
    },
    iconCircle: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: 'rgba(56, 189, 248, 0.1)',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
        borderWidth: 1,
        borderColor: 'rgba(56, 189, 248, 0.2)',
    },
    title: {
        fontSize: 28,
        fontWeight: '700',
        color: COLORS.primary,
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 14,
        color: COLORS.textMuted,
        textAlign: 'center',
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
        color: '#FCA5A5',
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
    eyeButton: {
        paddingHorizontal: 16,
        height: '100%',
        justifyContent: 'center',
    },

    forgotButton: {
        alignSelf: 'center',
        marginBottom: 30,
    },
    forgotText: {
        color: COLORS.accent,
        fontSize: 14,
        fontWeight: '500',
    },

    loginButton: {
        backgroundColor: COLORS.primary,
        height: 56,
        borderRadius: 12,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 8,
    },
    loginButtonText: {
        color: COLORS.darkNavy,
        fontSize: 16,
        fontWeight: '700',
    },

    footer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        paddingBottom: 40,
        gap: 6,
    },
    footerText: {
        color: COLORS.textMuted,
        fontSize: 14,
    },
    registerText: {
        color: COLORS.accent,
        fontSize: 14,
        fontWeight: '700',
    },
});