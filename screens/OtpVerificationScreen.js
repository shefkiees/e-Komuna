import React, { useState, useEffect, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    StatusBar,
    Animated,
    KeyboardAvoidingView,
    Platform,
    TouchableWithoutFeedback,
    Keyboard,
    ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../contexts/AuthContext';

// Ndryshimi i paletës së ngjyrave për Light Mode
const COLORS = {
    background: '#FFFFFF',
    textMain: '#0F172A',    // Ngjyra e errët për tekstin kryesor
    accent: '#0EA5E9',      // Blu pak më e errët për kontrast në të bardhë
    cardBg: '#FFFFFF',      // Sfondi i kartës (i bardhë)
    inputBg: '#F1F5F9',     // Gri e lehtë për inputet
    border: '#E2E8F0',      // Gri për bordurat
    textMuted: '#64748B',   // Gri mesatare për tekst sekondar
    error: '#EF4444',
    success: '#22C55E',
    buttonText: '#FFFFFF',
};

const OTP_LENGTH = 6;
const RESEND_COOLDOWN = 60; // seconds

export default function OtpVerificationScreen({ navigation, route }) {
    const { email, type, password } = route.params || {};
    const { verifySignupOtp, verifyPasswordResetOtp, resendOtp } = useAuth();

    // Animations
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideUpAnim = useRef(new Animated.Value(30)).current;
    const shakeAnim = useRef(new Animated.Value(0)).current;

    // OTP input refs
    const inputRefs = useRef([]);

    // State
    const [otp, setOtp] = useState(Array(OTP_LENGTH).fill(''));
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [countdown, setCountdown] = useState(600); // 10 minutes for code expiry
    const [resendCooldown, setResendCooldown] = useState(0);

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

        // Focus first input
        setTimeout(() => {
            inputRefs.current[0]?.focus();
        }, 500);
    }, []);

    // Countdown timer for code expiry
    useEffect(() => {
        if (countdown <= 0) return;

        const timer = setInterval(() => {
            setCountdown((prev) => {
                if (prev <= 1) {
                    clearInterval(timer);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, []);

    // Resend cooldown timer
    useEffect(() => {
        if (resendCooldown <= 0) return;

        const timer = setInterval(() => {
            setResendCooldown((prev) => {
                if (prev <= 1) {
                    clearInterval(timer);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [resendCooldown]);

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    const shakeError = () => {
        Animated.sequence([
            Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
            Animated.timing(shakeAnim, { toValue: -10, duration: 50, useNativeDriver: true }),
            Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
            Animated.timing(shakeAnim, { toValue: 0, duration: 50, useNativeDriver: true }),
        ]).start();
    };

    const showError = (message) => {
        setError(message);
        setSuccess('');
        shakeError();
        setTimeout(() => setError(''), 4000);
    };

    const showSuccess = (message) => {
        setSuccess(message);
        setError('');
    };

    const handleOtpChange = (value, index) => {
        // Only allow numbers
        if (value && !/^\d+$/.test(value)) return;

        const newOtp = [...otp];

        // Handle paste (multiple digits)
        if (value.length > 1) {
            const digits = value.slice(0, OTP_LENGTH - index).split('');
            digits.forEach((digit, i) => {
                if (index + i < OTP_LENGTH) {
                    newOtp[index + i] = digit;
                }
            });
            setOtp(newOtp);

            // Focus appropriate input
            const nextIndex = Math.min(index + digits.length, OTP_LENGTH - 1);
            inputRefs.current[nextIndex]?.focus();
            return;
        }

        newOtp[index] = value;
        setOtp(newOtp);

        // Auto-advance to next input
        if (value && index < OTP_LENGTH - 1) {
            inputRefs.current[index + 1]?.focus();
        }

        // Auto-verify when all digits entered
        if (value && index === OTP_LENGTH - 1) {
            const completeOtp = newOtp.join('');
            if (completeOtp.length === OTP_LENGTH) {
                handleVerify(completeOtp);
            }
        }
    };

    const handleKeyPress = (e, index) => {
        if (e.nativeEvent.key === 'Backspace' && !otp[index] && index > 0) {
            inputRefs.current[index - 1]?.focus();
        }
    };

    const handleVerify = async (codeToVerify = null) => {
        const code = codeToVerify || otp.join('');

        if (code.length !== OTP_LENGTH) {
            showError('Ju lutem shkruani kodin 6-shifror.');
            return;
        }

        if (countdown <= 0) {
            showError('Kodi ka skaduar. Ju lutem kerkoni nje kod te ri.');
            return;
        }

        Keyboard.dismiss();
        setLoading(true);
        setError('');

        try {
            if (type === 'signup') {
                await verifySignupOtp(email, code);
                showSuccess('Llogaria u krijua me sukses!');
                setTimeout(() => {
                    navigation.reset({
                        index: 0,
                        routes: [{ name: 'Login' }],
                    });
                }, 1500);
            } else if (type === 'recovery') {
                await verifyPasswordResetOtp(email, code);
                showSuccess('Kodi u verifikua!');
                setTimeout(() => {
                    navigation.navigate('SetPassword', { email });
                }, 1000);
            }
        } catch (err) {
            showError(err.message || 'Verifikimi deshtoi.');
            // Clear OTP on error
            setOtp(Array(OTP_LENGTH).fill(''));
            inputRefs.current[0]?.focus();
        } finally {
            setLoading(false);
        }
    };

    const handleResend = async () => {
        if (resendCooldown > 0) return;

        setLoading(true);
        try {
            await resendOtp(email, type);
            setResendCooldown(RESEND_COOLDOWN);
            setCountdown(600); // Reset expiry countdown
            setOtp(Array(OTP_LENGTH).fill(''));
            showSuccess('Kodi i ri u dergua!');
            inputRefs.current[0]?.focus();
        } catch (err) {
            showError(err.message || 'Deshtoi ridergimi i kodit.');
        } finally {
            setLoading(false);
        }
    };

    const maskedEmail = email
        ? email.replace(/(.{2})(.*)(@.*)/, '$1***$3')
        : '';

    return (
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
            <View style={styles.container}>
                {/* Ndryshuar në dark-content për shkak të sfondit të bardhë */}
                <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />

                <SafeAreaView style={styles.safeArea}>
                    {/* HEADER */}
                    <Animated.View style={[styles.header, { opacity: fadeAnim }]}>
                        <TouchableOpacity
                            style={styles.backButton}
                            onPress={() => navigation.goBack()}
                        >
                            <Ionicons name="arrow-back" size={24} color={COLORS.textMain} />
                        </TouchableOpacity>
                    </Animated.View>

                    <KeyboardAvoidingView
                        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                        style={styles.keyboardView}
                    >
                        <Animated.View
                            style={[
                                styles.formContainer,
                                {
                                    opacity: fadeAnim,
                                    transform: [
                                        { translateY: slideUpAnim },
                                        { translateX: shakeAnim },
                                    ],
                                },
                            ]}
                        >
                            {/* ICON & TITLE */}
                            <View style={styles.titleContainer}>
                                <View style={styles.iconCircle}>
                                    <Ionicons name="shield-checkmark" size={32} color={COLORS.accent} />
                                </View>
                                <Text style={styles.title}>Verifikoni Email-in</Text>
                                <Text style={styles.subtitle}>
                                    Kemi derguar nje kod 6-shifror ne{'\n'}
                                    <Text style={styles.emailText}>{maskedEmail}</Text>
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

                            {/* OTP INPUTS */}
                            <View style={styles.otpContainer}>
                                {otp.map((digit, index) => (
                                    <TextInput
                                        key={index}
                                        ref={(ref) => (inputRefs.current[index] = ref)}
                                        style={[
                                            styles.otpInput,
                                            digit && styles.otpInputFilled,
                                            error && styles.otpInputError,
                                        ]}
                                        value={digit}
                                        onChangeText={(value) => handleOtpChange(value, index)}
                                        onKeyPress={(e) => handleKeyPress(e, index)}
                                        keyboardType="number-pad"
                                        maxLength={1}
                                        selectTextOnFocus
                                        selectionColor={COLORS.accent}
                                    />
                                ))}
                            </View>

                            {/* COUNTDOWN */}
                            <View style={styles.countdownContainer}>
                                <Ionicons
                                    name="time-outline"
                                    size={16}
                                    color={countdown < 60 ? COLORS.error : COLORS.textMuted}
                                />
                                <Text
                                    style={[
                                        styles.countdownText,
                                        countdown < 60 && styles.countdownWarning,
                                    ]}
                                >
                                    {countdown > 0
                                        ? `Kodi skadon pas ${formatTime(countdown)}`
                                        : 'Kodi ka skaduar'}
                                </Text>
                            </View>

                            {/* VERIFY BUTTON */}
                            <TouchableOpacity
                                style={[styles.verifyButton, loading && styles.buttonDisabled]}
                                onPress={() => handleVerify()}
                                disabled={loading || countdown <= 0}
                            >
                                {loading ? (
                                    <ActivityIndicator color={COLORS.buttonText} />
                                ) : (
                                    <>
                                        <Text style={styles.verifyButtonText}>Verifiko</Text>
                                        <Ionicons name="checkmark" size={20} color={COLORS.buttonText} />
                                    </>
                                )}
                            </TouchableOpacity>

                            {/* RESEND */}
                            <View style={styles.resendContainer}>
                                <Text style={styles.resendText}>S'e moret kodin?</Text>
                                <TouchableOpacity
                                    onPress={handleResend}
                                    disabled={resendCooldown > 0 || loading}
                                >
                                    <Text
                                        style={[
                                            styles.resendLink,
                                            resendCooldown > 0 && styles.resendDisabled,
                                        ]}
                                    >
                                        {resendCooldown > 0
                                            ? `Ridergoni (${resendCooldown}s)`
                                            : 'Ridergoni'}
                                    </Text>
                                </TouchableOpacity>
                            </View>
                        </Animated.View>
                    </KeyboardAvoidingView>
                </SafeAreaView>
            </View>
        </TouchableWithoutFeedback>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background, // Sfond i bardhë
    },
    safeArea: {
        flex: 1,
    },

    header: {
        paddingHorizontal: 24,
        paddingTop: 10,
        zIndex: 10,
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 12,
        backgroundColor: COLORS.inputBg,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: COLORS.border,
    },

    keyboardView: {
        flex: 1,
        paddingHorizontal: 24,
        justifyContent: 'center',
    },

    formContainer: {
        backgroundColor: COLORS.cardBg,
        borderRadius: 24,
        padding: 24,
        // Hije për të krijuar kontrast në sfond të bardhë
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 12,
        elevation: 5,
        borderWidth: 1,
        borderColor: COLORS.border,
    },

    titleContainer: {
        alignItems: 'center',
        marginBottom: 24,
    },
    iconCircle: {
        width: 70,
        height: 70,
        borderRadius: 35,
        backgroundColor: '#E0F2FE', // Light blue background for icon
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
    },
    title: {
        fontSize: 28,
        fontWeight: '700',
        color: COLORS.textMain, // Tekst i errët
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 14,
        color: COLORS.textMuted,
        textAlign: 'center',
        lineHeight: 22,
    },
    emailText: {
        color: COLORS.accent,
        fontWeight: '600',
    },

    errorContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FEF2F2',
        padding: 12,
        borderRadius: 12,
        marginBottom: 20,
        borderWidth: 1,
        borderColor: '#FCA5A5',
    },
    errorText: {
        color: COLORS.error,
        marginLeft: 8,
        fontSize: 13,
        flex: 1,
    },

    successContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F0FDF4',
        padding: 12,
        borderRadius: 12,
        marginBottom: 20,
        borderWidth: 1,
        borderColor: '#86EFAC',
    },
    successText: {
        color: COLORS.success,
        marginLeft: 8,
        fontSize: 13,
        flex: 1,
    },

    otpContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 20,
    },
    otpInput: {
        width: 48,
        height: 56,
        backgroundColor: COLORS.inputBg,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: COLORS.border,
        color: COLORS.textMain, // Tekst i errët
        fontSize: 24,
        fontWeight: '700',
        textAlign: 'center',
    },
    otpInputFilled: {
        borderColor: COLORS.accent,
        backgroundColor: '#FFFFFF',
    },
    otpInputError: {
        borderColor: COLORS.error,
    },

    countdownContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 20,
        gap: 6,
    },
    countdownText: {
        color: COLORS.textMuted,
        fontSize: 14,
    },
    countdownWarning: {
        color: COLORS.error,
    },

    verifyButton: {
        backgroundColor: COLORS.textMain, // Buton i errët për kontrast
        height: 56,
        borderRadius: 12,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 8,
    },
    buttonDisabled: {
        opacity: 0.6,
    },
    verifyButtonText: {
        color: COLORS.buttonText, // Tekst i bardhë
        fontSize: 16,
        fontWeight: '700',
    },

    resendContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 20,
        gap: 6,
    },
    resendText: {
        color: COLORS.textMuted,
        fontSize: 14,
    },
    resendLink: {
        color: COLORS.accent,
        fontSize: 14,
        fontWeight: '700',
    },
    resendDisabled: {
        color: COLORS.textMuted,
        fontWeight: '400',
    },
});