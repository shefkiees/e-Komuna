import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Modal, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function SuccessModal({
    visible,
    message = 'Veprimi u krye me sukses!',
    subtitle,
    onDismiss,
    duration = 2000,
    iconName = 'checkmark-circle',
    iconColor = '#10B981'
}) {
    const scaleValue = new Animated.Value(0);

    useEffect(() => {
        if (visible) {
            // Animate in
            Animated.spring(scaleValue, {
                toValue: 1,
                tension: 100,
                friction: 8,
                useNativeDriver: true
            }).start();

            // Auto-dismiss
            const timer = setTimeout(() => {
                onDismiss?.();
            }, duration);

            return () => clearTimeout(timer);
        } else {
            scaleValue.setValue(0);
        }
    }, [visible, duration, onDismiss]);

    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            onRequestClose={onDismiss}
        >
            <View style={styles.overlay}>
                <Animated.View
                    style={[
                        styles.container,
                        { transform: [{ scale: scaleValue }] }
                    ]}
                >
                    <View style={[styles.iconContainer, { backgroundColor: iconColor + '20' }]}>
                        <Ionicons name={iconName} size={48} color={iconColor} />
                    </View>

                    <Text style={styles.message}>{message}</Text>

                    {subtitle && (
                        <Text style={styles.subtitle}>{subtitle}</Text>
                    )}
                </Animated.View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'center',
        alignItems: 'center'
    },
    container: {
        backgroundColor: '#FFFFFF',
        borderRadius: 20,
        padding: 30,
        alignItems: 'center',
        marginHorizontal: 40,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.15,
        shadowRadius: 20,
        elevation: 10
    },
    iconContainer: {
        width: 80,
        height: 80,
        borderRadius: 40,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 20
    },
    message: {
        fontSize: 18,
        fontWeight: '700',
        color: '#0F172A',
        textAlign: 'center',
        marginBottom: 8
    },
    subtitle: {
        fontSize: 14,
        color: '#64748B',
        textAlign: 'center',
        lineHeight: 20
    }
});
