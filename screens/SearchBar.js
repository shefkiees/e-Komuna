import React from 'react';
import { View, TextInput, StyleSheet } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';

export default function SearchBar({ value, onChange }) {
    return (
        <View style={styles.container}>
            <MaterialIcons name="search" size={20} color="#999" />
            <TextInput
                placeholder="Kërko shërbime..."
                style={styles.input}
                value={value}
                onChangeText={onChange}
                placeholderTextColor="#999"
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#EEE',
        borderRadius: 30,
        paddingHorizontal: 16,
        paddingVertical: 12,
        marginTop: 20,
    },
    input: {
        marginLeft: 10,
        flex: 1,
        fontSize: 15,
        color: '#111',
    },
});
