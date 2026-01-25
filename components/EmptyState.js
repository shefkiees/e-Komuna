import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function EmptyState({
    icon = 'folder-open-outline',
    iconSize = 64,
    iconColor = '#CBD5E1',
    title = 'Nuk ka të dhëna',
    subtitle,
    actionLabel,
    onAction
}) {
    return (
        <View style={styles.container}>
            <View style={styles.iconContainer}>
                <Ionicons name={icon} size={iconSize} color={iconColor} />
            </View>

            <Text style={styles.title}>{title}</Text>

            {subtitle && (
                <Text style={styles.subtitle}>{subtitle}</Text>
            )}

            {actionLabel && onAction && (
                <TouchableOpacity style={styles.actionButton} onPress={onAction}>
                    <Text style={styles.actionText}>{actionLabel}</Text>
                </TouchableOpacity>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 60,
        paddingHorizontal: 20
    },
    iconContainer: {
        marginBottom: 16,
        opacity: 0.8
    },
    title: {
        fontSize: 17,
        fontWeight: '600',
        color: '#64748B',
        textAlign: 'center',
        marginBottom: 8
    },
    subtitle: {
        fontSize: 14,
        color: '#94A3B8',
        textAlign: 'center',
        lineHeight: 20,
        maxWidth: 280
    },
    actionButton: {
        marginTop: 20,
        backgroundColor: '#2563EB',
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 25
    },
    actionText: {
        color: '#FFFFFF',
        fontSize: 14,
        fontWeight: '600'
    }
});
