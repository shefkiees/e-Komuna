// screens/ChangePasswordScreen.js
import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    Alert,
    ActivityIndicator,
    SafeAreaView,
    StatusBar,
    Pressable
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../lib/supabase';

export default function ChangePasswordScreen({ navigation }) {
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);

    // Për të bërë toggle shikimin e fjalëkalimit
    const [showPassword, setShowPassword] = useState(false);

    const handleChangePassword = async () => {
        if (!newPassword || !confirmPassword) {
            Alert.alert('Kujdes', 'Ju lutem plotësoni të gjitha fushat.');
            return;
        }

        if (newPassword.length < 6) {
            Alert.alert('Gabim', 'Fjalëkalimi duhet të ketë së paku 6 karaktere.');
            return;
        }

        if (newPassword !== confirmPassword) {
            Alert.alert('Gabim', 'Fjalëkalimet nuk përputhen.');
            return;
        }

        try {
            setLoading(true);
            const { error } = await supabase.auth.updateUser({
                password: newPassword,
            });

            if (error) {
                Alert.alert('Gabim', error.message);
                return;
            }

            Alert.alert(
                'Sukses',
                'Fjalëkalimi u ndryshua me sukses.',
                [{ text: 'OK', onPress: () => navigation.goBack() }]
            );
        } catch (e) {
            Alert.alert('Gabim', 'Ndodhi një gabim. Ju lutem provoni përsëri.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <SafeAreaView style={styles.safeArea}>
            <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

            {/* Header i thjeshtë me butonin mbrapa */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color="#1A1A1A" />
                </TouchableOpacity>
            </View>

            <View style={styles.container}>
                <View style={styles.headerTextContainer}>
                    <Text style={styles.title}>Fjalëkalimi i ri</Text>
                    <Text style={styles.subtitle}>
                        Fjalëkalimi i ri duhet të jetë i ndryshëm nga ai që keni përdorur më parë.
                    </Text>
                </View>

                {/* INPUT PASSWORD I RI */}
                <View style={styles.inputLabelContainer}>
                    <Text style={styles.inputLabel}>Fjalëkalimi</Text>
                </View>
                <View style={styles.inputWrapper}>
                    <Ionicons name="lock-closed-outline" size={20} color="#94A3B8" style={styles.inputIcon} />
                    <TextInput
                        placeholder="Shkruani fjalëkalimin e ri"
                        placeholderTextColor="#94A3B8"
                        secureTextEntry={!showPassword}
                        style={styles.input}
                        value={newPassword}
                        onChangeText={setNewPassword}
                    />
                    <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                        <Ionicons
                            name={showPassword ? "eye-off-outline" : "eye-outline"}
                            size={20}
                            color="#94A3B8"
                        />
                    </TouchableOpacity>
                </View>

                {/* INPUT KONFIRMIMI */}
                <View style={styles.inputLabelContainer}>
                    <Text style={styles.inputLabel}>Konfirmo Fjalëkalimin</Text>
                </View>
                <View style={styles.inputWrapper}>
                    <Ionicons name="shield-checkmark-outline" size={20} color="#94A3B8" style={styles.inputIcon} />
                    <TextInput
                        placeholder="Përsëritni fjalëkalimin"
                        placeholderTextColor="#94A3B8"
                        secureTextEntry={!showPassword}
                        style={styles.input}
                        value={confirmPassword}
                        onChangeText={setConfirmPassword}
                    />
                </View>

                {/* Password Requirements (Opsionale për pamje profesionale) */}
                <View style={styles.requirementsContainer}>
                    <Ionicons name="information-circle-outline" size={16} color="#64748B" />
                    <Text style={styles.requirementsText}>Së paku 6 karaktere</Text>
                </View>

                {/* BUTTON */}
                <TouchableOpacity
                    style={styles.button}
                    onPress={handleChangePassword}
                    disabled={loading}
                    activeOpacity={0.9}
                >
                    {loading ? (
                        <ActivityIndicator color="#FFFFFF" />
                    ) : (
                        <Text style={styles.buttonText}>Ruaj Ndryshimet</Text>
                    )}
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#FFFFFF', // Sfondi komplet i bardhë
    },
    header: {
        paddingHorizontal: 20,
        paddingTop: 10,
        paddingBottom: 10,
    },
    backButton: {
        width: 40,
        height: 40,
        justifyContent: 'center',
        alignItems: 'flex-start',
    },
    container: {
        flex: 1,
        paddingHorizontal: 24,
        paddingTop: 10,
    },
    headerTextContainer: {
        marginBottom: 32,
    },
    title: {
        fontSize: 28,
        fontWeight: '700',
        color: '#1A1A1A', // E zezë e butë
        marginBottom: 8,
        letterSpacing: -0.5,
    },
    subtitle: {
        fontSize: 15,
        color: '#64748B', // Gri neutrale
        lineHeight: 22,
    },
    inputLabelContainer: {
        marginBottom: 8,
    },
    inputLabel: {
        fontSize: 14,
        fontWeight: '600',
        color: '#334155',
    },
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F8FAFC', // Shumë lehtë gri për kontrast me sfondin e bardhë
        borderWidth: 1,
        borderColor: '#E2E8F0',
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 14,
        marginBottom: 20,
    },
    inputIcon: {
        marginRight: 12,
    },
    input: {
        flex: 1,
        fontSize: 16,
        color: '#1E293B',
    },
    requirementsContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 30,
        gap: 6,
    },
    requirementsText: {
        fontSize: 13,
        color: '#64748B',
    },
    button: {
        backgroundColor: '#0055FF', // Royal Blue - Profesionale
        paddingVertical: 18,
        borderRadius: 16,
        alignItems: 'center',
        shadowColor: "#0055FF",
        shadowOffset: {
            width: 0,
            height: 4,
        },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 4,
    },
    buttonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '700',
        letterSpacing: 0.5,
    },
});