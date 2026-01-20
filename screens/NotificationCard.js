import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function NotificationCard({ color, title, subtitle }) {
    return (
        <View style={[styles.card, { backgroundColor: color }]}>
            <Text style={styles.title}>{title}</Text>
            <Text style={styles.subtitle}>{subtitle}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        width: 240,
        borderRadius: 16,
        padding: 16,
        marginRight: 16,
    },
    title: {
        fontWeight: '700',
        fontSize: 15,
        marginBottom: 6,
    },
    subtitle: {
        fontSize: 13,
        color: '#333',
    },
});
