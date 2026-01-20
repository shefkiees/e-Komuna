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
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../lib/supabase';

export default function ChangePasswordScreen({ navigation }) {
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChangePassword = async () => {
        if (!newPassword || !confirmPassword) {
            Alert.alert('Gabim', 'Ju lutem plotësoni të gjitha fushat.');
            return;
        }

        if (newPassword.length < 6) {
            Alert.alert(
                'Gabim',
                'Fjalëkalimi duhet të ketë së paku 6 karaktere.'
            );
            return;
        }

        if (newPassword !== confirmPassword) {
            Alert.alert(
                'Gabim',
                'Fjalëkalimet nuk përputhen.'
            );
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
                [
                    {
                        text: 'OK',
                        onPress: () => navigation.goBack(),
                    },
                ]
            );
        } catch (e) {
            Alert.alert(
                'Gabim',
                'Ndodhi një gabim. Ju lutem provoni përsëri.'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <SafeAreaView style={styles.safeArea}>
            <View style={styles.container}>

                {/* TITULLI */}
                <Text style={styles.title}>
                    Ndryshimi i Fjalëkalimit
                </Text>

                <Text style={styles.subtitle}>
                    Vendosni fjalëkalimin tuaj të ri për llogarinë.
                </Text>

                {/* INPUT PASSWORD I RI */}
                <View style={styles.inputContainer}>
                    <Ionicons
                        name="lock-closed-outline"
                        size={20}
                        color="#64748B"
                    />
                    <TextInput
                        placeholder="Fjalëkalimi i ri"
                        secureTextEntry
                        style={styles.input}
                        value={newPassword}
                        onChangeText={setNewPassword}
                    />
                </View>

                {/* INPUT KONFIRMIMI */}
                <View style={styles.inputContainer}>
                    <Ionicons
                        name="checkmark-circle-outline"
                        size={20}
                        color="#64748B"
                    />
                    <TextInput
                        placeholder="Konfirmo fjalëkalimin"
                        secureTextEntry
                        style={styles.input}
                        value={confirmPassword}
                        onChangeText={setConfirmPassword}
                    />
                </View>

                {/* BUTTON */}
                <TouchableOpacity
                    style={styles.button}
                    onPress={handleChangePassword}
                    disabled={loading}
                    activeOpacity={0.85}
                >
                    {loading ? (
                        <ActivityIndicator color="#FFFFFF" />
                    ) : (
                        <Text style={styles.buttonText}>
                            Ruaj Ndryshimet
                        </Text>
                    )}
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#F4F6F8',
    },
    container: {
        padding: 20,
        paddingTop: 40,
    },
    title: {
        fontSize: 22,
        fontWeight: '700',
        color: '#003366',
        textAlign: 'center',
        marginBottom: 6,
    },
    subtitle: {
        fontSize: 14,
        color: '#64748B',
        textAlign: 'center',
        marginBottom: 30,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 14,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: '#E0E0E0',
    },
    input: {
        flex: 1,
        marginLeft: 10,
        fontSize: 15,
    },
    button: {
        backgroundColor: '#003366',
        paddingVertical: 16,
        borderRadius: 12,
        alignItems: 'center',
        marginTop: 10,
    },
    buttonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '700',
    },
});
