import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useAuth } from '../contexts/AuthContext';

export default function Header() {
    const { profile, user } = useAuth();

    const capitalize = text =>
        text ? text.charAt(0).toUpperCase() + text.slice(1).toLowerCase() : '';

    const getFullName = () => {
        if (profile?.first_name && profile?.last_name) {
            return `${capitalize(profile.first_name)} ${capitalize(profile.last_name)}`;
        }
        if (user?.email) {
            return user.email.split('@')[0].split(/[\._]/).map(w => capitalize(w)).join(' ');
        }
        return 'Banor';
    };

    return (
        <View style={styles.container}>
            <Text style={styles.baseText} numberOfLines={1}>
                <Text style={styles.secondary}>Mirë se erdhe, </Text>
                <Text style={styles.name}>{getFullName()} </Text>
                <Text style={styles.secondary}>- banor i nderuar</Text>
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        marginTop: 15,
        marginBottom: 10,
        paddingHorizontal: 5,
    },
    baseText: {
        fontSize: 16,
        letterSpacing: -0.2,
    },
    // Stil i njëjtë për "Mirë se erdhe" dhe "Banor i nderuar"
    secondary: {
        fontWeight: '400',
        color: '#64748B', // Gri neutrale profesionale
    },
    // Stil i veçantë vetëm për Emrin
    name: {
        fontWeight: '700',
        color: '#1E293B', // E zezë në blu (Navy e errët)
    },
});