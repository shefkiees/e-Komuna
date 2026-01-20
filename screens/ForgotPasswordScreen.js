import React, { useState } from 'react';
import {
    View, Text, StyleSheet, ImageBackground, TextInput, TouchableOpacity,
    StatusBar, KeyboardAvoidingView, Platform, TouchableWithoutFeedback, Keyboard, Alert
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
    success: '#10B981'
};

export default function ForgotPasswordScreen({ navigation }) {
    const { resetPassword } = useAuth(); 
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    const handleReset = async () => {
        Keyboard.dismiss();
        setError('');
        setMessage('');

        if (!email.includes('@')) {
            return setError('Ju lutem shkruani një email të saktë.');
        }

        try {
            setLoading(true);
            await resetPassword(email);
            setMessage('Kontrolloni email-in tuaj për udhëzimet.');
        } catch (err) {
            setError('Dështoi dërgimi i email-it. Provoni përsëri.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
            <View style={styles.container}>
                <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
                <ImageBackground source={{ uri: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=2070' }} style={{ flex: 1 }}>
                    <LinearGradient colors={['rgba(15,23,42,0.8)', COLORS.darkNavy]} style={{ flex: 1 }}>
                        <SafeAreaView style={{ flex: 1 }}>

                            {/* Butoni Kthehu */}
                            <View style={styles.header}>
                                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                                    <Ionicons name="arrow-back" size={24} color={COLORS.primary} />
                                </TouchableOpacity>
                            </View>

                            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1, justifyContent: 'center', padding: 24 }}>
                                <View style={styles.card}>
                                    <View style={{ alignItems: 'center', marginBottom: 24 }}>
                                        <View style={styles.iconCircle}>
                                            <Ionicons name="key-outline" size={32} color={COLORS.accent} />
                                        </View>
                                        <Text style={styles.title}>Rimerrni Fjalëkalimin</Text>
                                        <Text style={styles.subtitle}>Shkruani email-in tuaj dhe ne do t'ju dërgojmë një link për ta ndryshuar atë.</Text>
                                    </View>

                                    {/* Mesazhet Error ose Sukses */}
                                    {error ? <Text style={styles.errorText}>{error}</Text> : null}
                                    {message ? <Text style={styles.successText}>{message}</Text> : null}

                                    <View style={styles.inputGroup}>
                                        <View style={styles.inputContainer}>
                                            <Ionicons name="mail-outline" size={20} color={COLORS.textMuted} style={{ marginRight: 10 }} />
                                            <TextInput
                                                style={styles.input}
                                                placeholder="email@shembull.com"
                                                placeholderTextColor={COLORS.textMuted}
                                                value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address"
                                            />
                                        </View>
                                    </View>

                                    <TouchableOpacity style={styles.submitBtn} onPress={handleReset} disabled={loading}>
                                        <Text style={styles.btnText}>{loading ? "Duke dërguar..." : "Dërgo Linkun"}</Text>
                                    </TouchableOpacity>
                                </View>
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
    header: { padding: 24 },
    backButton: { width: 40, height: 40, borderRadius: 12, backgroundColor: COLORS.glass, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: COLORS.border },
    card: { backgroundColor: COLORS.glass, borderRadius: 24, padding: 24, borderWidth: 1, borderColor: COLORS.border },
    iconCircle: { width: 70, height: 70, borderRadius: 35, backgroundColor: 'rgba(56, 189, 248, 0.1)', justifyContent: 'center', alignItems: 'center', marginBottom: 16, borderWidth: 1, borderColor: 'rgba(56, 189, 248, 0.2)' },
    title: { fontSize: 24, fontWeight: '700', color: COLORS.primary, marginBottom: 8, textAlign: 'center' },
    subtitle: { color: COLORS.textMuted, textAlign: 'center', lineHeight: 20 },
    errorText: { color: COLORS.error, textAlign: 'center', marginBottom: 10, backgroundColor: 'rgba(239, 68, 68, 0.1)', padding: 8, borderRadius: 8 },
    successText: { color: COLORS.success, textAlign: 'center', marginBottom: 10, backgroundColor: 'rgba(16, 185, 129, 0.1)', padding: 8, borderRadius: 8 },
    inputGroup: { marginBottom: 20, marginTop: 10 },
    inputContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.inputBg, borderRadius: 12, borderWidth: 1, borderColor: COLORS.border, height: 56, paddingHorizontal: 16 },
    input: { flex: 1, color: COLORS.primary, fontSize: 16, height: '100%' },
    submitBtn: { backgroundColor: COLORS.accent, height: 56, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
    btnText: { color: COLORS.darkNavy, fontSize: 16, fontWeight: '700' },
});