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
    ActivityIndicator,
    ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../contexts/AuthContext';

const COLORS = {
    darkNavy: '#0F172A',
    primary: '#FFFFFF',
    accent: '#38BDF8',
    glass: 'rgba(30, 41, 59, 0.7)',
    inputBg: 'rgba(15, 23, 42, 0.6)',
    border: 'rgba(255, 255, 255, 0.1)',
    textMuted: '#94A3B8',
    error: '#EF4444',
    success: '#22C55E',
};

export default function SetPasswordScreen({ navigation, route }) {
    const { email } = route.params || {};
    const { updatePassword } = useAuth();

    // Animations
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideUpAnim = useRef(new Animated.Value(30)).current;

    // State
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [secure, setSecure] = useState(true);
    const [secureConfirm, setSecureConfirm] = useState(true);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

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

    const showError = (message) => {
        setError(message);
        setSuccess('');
        setTimeout(() => setError(''), 4000);
    };

    const showSuccess = (message) => {
        setSuccess(message);
        setError('');
    };

    const validatePassword = () => {
        if (password.length < 6) {
            showError('Fjalekalimi duhet te kete se paku 6 karaktere.');
            return false;
        }

        if (password !== confirmPassword) {
            showError('Fjalekalimi nuk perputhen.');
            return false;
        }

        return true;
    };

    const handleSetPassword = async () => {
        if (!validatePassword()) return;

        Keyboard.dismiss();
        setLoading(true);
        setError('');

        try {
            await updatePassword(password);
            showSuccess('Fjalekalimi u ndryshua me sukses!');
            setTimeout(() => {
                navigation.reset({
                    index: 0,
                    routes: [{ name: 'Login' }],
                });
            }, 2000);
        } catch (err) {
            showError(err.message || 'Ndryshimi i fjalekalimit deshtoi.');
        } finally {
            setLoading(false);
        }
    };

    const getPasswordStrength = () => {
        if (!password) return null;

        let strength = 0;
        if (password.length >= 6) strength++;
        if (password.length >= 8) strength++;
        if (/[A-Z]/.test(password)) strength++;
        if (/[0-9]/.test(password)) strength++;
        if (/[^A-Za-z0-9]/.test(password)) strength++;

        if (strength <= 2) return { label: 'I dobet', color: COLORS.error };
        if (strength <= 3) return { label: 'Mesatar', color: '#F59E0B' };
        return { label: 'I forte', color: COLORS.success };
    };

    const passwordStrength = getPasswordStrength();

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
                            {/* HEADER */}
                            <Animated.View style={[styles.header, { opacity: fadeAnim }]}>
                                <TouchableOpacity
                                    style={styles.backButton}
                                    onPress={() => navigation.goBack()}
                                >
                                    <Ionicons name="arrow-back" size={24} color={COLORS.primary} />
                                </TouchableOpacity>
                            </Animated.View>

                            <KeyboardAvoidingView
                                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                                style={styles.keyboardView}
                            >
                                <ScrollView
                                    showsVerticalScrollIndicator={false}
                                    contentContainerStyle={styles.scrollContent}
                                >
                                    <Animated.View
                                        style={[
                                            styles.formContainer,
                                            {
                                                opacity: fadeAnim,
                                                transform: [{ translateY: slideUpAnim }],
                                            },
                                        ]}
                                    >
                                        {/* ICON & TITLE */}
                                        <View style={styles.titleContainer}>
                                            <View style={styles.iconCircle}>
                                                <Ionicons name="key" size={28} color={COLORS.accent} />
                                            </View>
                                            <Text style={styles.title}>Fjalekalim i Ri</Text>
                                            <Text style={styles.subtitle}>
                                                Vendosni fjalekalimin e ri per llogarine tuaj
                                            </Text>
                                        </View>

                                        {/* ERROR MESSAGE */}
                                        {error !== '' && (
                                            <View style={styles.errorContainer}>
                                                <Ionicons name="alert-circle" size={20} color={COLORS.error} />
                                                <Text style={styles.errorText}>{error}</Text>
                                            </View>
                                        )}

                                        {/* SUCCESS MESSAGE */}
                                        {success !== '' && (
                                            <View style={styles.successContainer}>
                                                <Ionicons name="checkmark-circle" size={20} color={COLORS.success} />
                                                <Text style={styles.successText}>{success}</Text>
                                            </View>
                                        )}

                                        {/* NEW PASSWORD INPUT */}
                                        <View style={styles.inputWrapper}>
                                            <Text style={styles.label}>Fjalekalimi i Ri</Text>
                                            <View style={styles.inputContainer}>
                                                <Ionicons
                                                    name="lock-closed-outline"
                                                    size={20}
                                                    color={COLORS.textMuted}
                                                    style={styles.inputIcon}
                                                />
                                                <TextInput
                                                    placeholder="Minimum 6 karaktere"
                                                    placeholderTextColor="rgba(148, 163, 184, 0.5)"
                                                    secureTextEntry={secure}
                                                    style={styles.input}
                                                    value={password}
                                                    onChangeText={setPassword}
                                                    selectionColor={COLORS.accent}
                                                />
                                                <TouchableOpacity
                                                    onPress={() => setSecure(!secure)}
                                                    style={styles.eyeButton}
                                                >
                                                    <Ionicons
                                                        name={secure ? 'eye-off-outline' : 'eye-outline'}
                                                        size={20}
                                                        color={COLORS.textMuted}
                                                    />
                                                </TouchableOpacity>
                                            </View>

                                            {/* PASSWORD STRENGTH */}
                                            {passwordStrength && (
                                                <View style={styles.strengthContainer}>
                                                    <View style={styles.strengthBar}>
                                                        <View
                                                            style={[
                                                                styles.strengthFill,
                                                                {
                                                                    width:
                                                                        passwordStrength.label === 'I dobet'
                                                                            ? '33%'
                                                                            : passwordStrength.label === 'Mesatar'
                                                                            ? '66%'
                                                                            : '100%',
                                                                    backgroundColor: passwordStrength.color,
                                                                },
                                                            ]}
                                                        />
                                                    </View>
                                                    <Text
                                                        style={[
                                                            styles.strengthText,
                                                            { color: passwordStrength.color },
                                                        ]}
                                                    >
                                                        {passwordStrength.label}
                                                    </Text>
                                                </View>
                                            )}
                                        </View>

                                        {/* CONFIRM PASSWORD INPUT */}
                                        <View style={styles.inputWrapper}>
                                            <Text style={styles.label}>Konfirmo Fjalekalimin</Text>
                                            <View style={styles.inputContainer}>
                                                <Ionicons
                                                    name="shield-checkmark-outline"
                                                    size={20}
                                                    color={COLORS.textMuted}
                                                    style={styles.inputIcon}
                                                />
                                                <TextInput
                                                    placeholder="Perseritni fjalekalimin"
                                                    placeholderTextColor="rgba(148, 163, 184, 0.5)"
                                                    secureTextEntry={secureConfirm}
                                                    style={styles.input}
                                                    value={confirmPassword}
                                                    onChangeText={setConfirmPassword}
                                                    selectionColor={COLORS.accent}
                                                />
                                                <TouchableOpacity
                                                    onPress={() => setSecureConfirm(!secureConfirm)}
                                                    style={styles.eyeButton}
                                                >
                                                    <Ionicons
                                                        name={secureConfirm ? 'eye-off-outline' : 'eye-outline'}
                                                        size={20}
                                                        color={COLORS.textMuted}
                                                    />
                                                </TouchableOpacity>
                                            </View>

                                            {/* PASSWORD MATCH INDICATOR */}
                                            {confirmPassword.length > 0 && (
                                                <View style={styles.matchContainer}>
                                                    <Ionicons
                                                        name={
                                                            password === confirmPassword
                                                                ? 'checkmark-circle'
                                                                : 'close-circle'
                                                        }
                                                        size={16}
                                                        color={
                                                            password === confirmPassword
                                                                ? COLORS.success
                                                                : COLORS.error
                                                        }
                                                    />
                                                    <Text
                                                        style={[
                                                            styles.matchText,
                                                            {
                                                                color:
                                                                    password === confirmPassword
                                                                        ? COLORS.success
                                                                        : COLORS.error,
                                                            },
                                                        ]}
                                                    >
                                                        {password === confirmPassword
                                                            ? 'Fjalekalimi perputhen'
                                                            : 'Fjalekalimi nuk perputhen'}
                                                    </Text>
                                                </View>
                                            )}
                                        </View>

                                        {/* SUBMIT BUTTON */}
                                        <TouchableOpacity
                                            style={[styles.submitButton, loading && styles.buttonDisabled]}
                                            onPress={handleSetPassword}
                                            disabled={loading}
                                        >
                                            {loading ? (
                                                <ActivityIndicator color={COLORS.darkNavy} />
                                            ) : (
                                                <>
                                                    <Text style={styles.submitButtonText}>
                                                        Ruaj Fjalekalimin
                                                    </Text>
                                                    <Ionicons name="checkmark" size={20} color={COLORS.darkNavy} />
                                                </>
                                            )}
                                        </TouchableOpacity>
                                    </Animated.View>
                                </ScrollView>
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
    },

    keyboardView: {
        flex: 1,
        paddingHorizontal: 24,
    },
    scrollContent: {
        flexGrow: 1,
        justifyContent: 'center',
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
        marginBottom: 24,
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

    successContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(34, 197, 94, 0.1)',
        padding: 12,
        borderRadius: 12,
        marginBottom: 20,
        borderWidth: 1,
        borderColor: 'rgba(34, 197, 94, 0.2)',
    },
    successText: {
        color: '#86EFAC',
        marginLeft: 8,
        fontSize: 13,
        flex: 1,
    },

    inputWrapper: {
        marginBottom: 16,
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

    strengthContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 8,
        gap: 8,
    },
    strengthBar: {
        flex: 1,
        height: 4,
        backgroundColor: 'rgba(255,255,255,0.1)',
        borderRadius: 2,
        overflow: 'hidden',
    },
    strengthFill: {
        height: '100%',
        borderRadius: 2,
    },
    strengthText: {
        fontSize: 12,
        fontWeight: '600',
    },

    matchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 8,
        gap: 6,
    },
    matchText: {
        fontSize: 12,
    },

    submitButton: {
        backgroundColor: COLORS.primary,
        height: 56,
        borderRadius: 12,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 8,
        marginTop: 10,
    },
    buttonDisabled: {
        opacity: 0.6,
    },
    submitButtonText: {
        color: COLORS.darkNavy,
        fontSize: 16,
        fontWeight: '700',
    },
});
