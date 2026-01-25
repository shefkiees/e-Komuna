import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const STEPS = [
    { key: 'pending', label: 'Pranuar', icon: 'time' },
    { key: 'review', label: 'Shqyrtim', icon: 'eye' },
    { key: 'resolved', label: 'Përfunduar', icon: 'checkmark-circle' }
];

// Map various status values to step indices
const STATUS_MAP = {
    'pending': 0,
    'new': 0,
    'review': 1,
    'reviewed': 1,
    'in_progress': 1,
    'approved': 2,
    'resolved': 2,
    'rejected': -1 // Special case
};

export default function StatusProgress({ status = 'pending', showLabels = true }) {
    const currentStep = STATUS_MAP[status] ?? 0;
    const isRejected = status === 'rejected';

    if (isRejected) {
        return (
            <View style={styles.rejectedContainer}>
                <View style={styles.rejectedIconBg}>
                    <Ionicons name="close-circle" size={18} color="#DC2626" />
                </View>
                {showLabels && (
                    <Text style={styles.rejectedText}>Refuzuar</Text>
                )}
            </View>
        );
    }

    return (
        <View style={styles.container}>
            {STEPS.map((step, index) => {
                const isCompleted = index <= currentStep;
                const isCurrent = index === currentStep;
                const isLast = index === STEPS.length - 1;

                return (
                    <View key={step.key} style={styles.stepWrapper}>
                        <View style={styles.stepContent}>
                            {/* Step Circle */}
                            <View
                                style={[
                                    styles.stepCircle,
                                    isCompleted && styles.stepCircleCompleted,
                                    isCurrent && styles.stepCircleCurrent
                                ]}
                            >
                                {isCompleted ? (
                                    <Ionicons
                                        name={isCurrent ? step.icon : 'checkmark'}
                                        size={12}
                                        color="#FFFFFF"
                                    />
                                ) : (
                                    <View style={styles.emptyDot} />
                                )}
                            </View>

                            {/* Label */}
                            {showLabels && (
                                <Text
                                    style={[
                                        styles.stepLabel,
                                        isCompleted && styles.stepLabelCompleted,
                                        isCurrent && styles.stepLabelCurrent
                                    ]}
                                >
                                    {step.label}
                                </Text>
                            )}
                        </View>

                        {/* Connector Line */}
                        {!isLast && (
                            <View
                                style={[
                                    styles.connector,
                                    index < currentStep && styles.connectorCompleted
                                ]}
                            />
                        )}
                    </View>
                );
            })}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        paddingVertical: 8
    },
    stepWrapper: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        flex: 1
    },
    stepContent: {
        alignItems: 'center'
    },
    stepCircle: {
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: '#E2E8F0',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: '#E2E8F0'
    },
    stepCircleCompleted: {
        backgroundColor: '#10B981',
        borderColor: '#10B981'
    },
    stepCircleCurrent: {
        backgroundColor: '#2563EB',
        borderColor: '#2563EB'
    },
    emptyDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: '#94A3B8'
    },
    stepLabel: {
        marginTop: 6,
        fontSize: 10,
        fontWeight: '600',
        color: '#94A3B8',
        textAlign: 'center'
    },
    stepLabelCompleted: {
        color: '#10B981'
    },
    stepLabelCurrent: {
        color: '#2563EB'
    },
    connector: {
        flex: 1,
        height: 2,
        backgroundColor: '#E2E8F0',
        marginTop: 11,
        marginHorizontal: 4
    },
    connectorCompleted: {
        backgroundColor: '#10B981'
    },
    rejectedContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        paddingVertical: 8
    },
    rejectedIconBg: {
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: '#FEE2E2',
        justifyContent: 'center',
        alignItems: 'center'
    },
    rejectedText: {
        fontSize: 12,
        fontWeight: '700',
        color: '#DC2626'
    }
});
