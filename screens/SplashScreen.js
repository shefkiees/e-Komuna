// screens/SplashScreen.js
// Modern splash screen with elegant animations

import React, { useEffect, useRef } from 'react';
import {
    View,
    StyleSheet,
    Animated,
    StatusBar,
    Easing,
    Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS } from '../constants/theme';

const { width } = Dimensions.get('window');

export default function SplashScreen() {
    // Animation values
    const logoScale = useRef(new Animated.Value(0.8)).current;
    const logoOpacity = useRef(new Animated.Value(0)).current;
    const lineWidth = useRef(new Animated.Value(0)).current;
    const titleOpacity = useRef(new Animated.Value(0)).current;
    const titleTranslateY = useRef(new Animated.Value(20)).current;
    const sloganOpacity = useRef(new Animated.Value(0)).current;
    const footerOpacity = useRef(new Animated.Value(0)).current;
    const pulseAnim = useRef(new Animated.Value(1)).current;

    // Decorative elements animations
    const dot1Opacity = useRef(new Animated.Value(0)).current;
    const dot2Opacity = useRef(new Animated.Value(0)).current;
    const dot3Opacity = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        // Main animation sequence
        Animated.sequence([
            // Initial logo entrance
            Animated.parallel([
                Animated.spring(logoScale, {
                    toValue: 1,
                    friction: 8,
                    tension: 40,
                    useNativeDriver: true,
                }),
                Animated.timing(logoOpacity, {
                    toValue: 1,
                    duration: 600,
                    useNativeDriver: true,
                }),
            ]),
            // Line animation
            Animated.timing(lineWidth, {
                toValue: 1,
                duration: 500,
                easing: Easing.out(Easing.cubic),
                useNativeDriver: true,
            }),
            // Title animation
            Animated.parallel([
                Animated.timing(titleOpacity, {
                    toValue: 1,
                    duration: 400,
                    useNativeDriver: true,
                }),
                Animated.timing(titleTranslateY, {
                    toValue: 0,
                    duration: 500,
                    easing: Easing.out(Easing.exp),
                    useNativeDriver: true,
                }),
            ]),
            // Slogan animation
            Animated.timing(sloganOpacity, {
                toValue: 1,
                duration: 500,
                useNativeDriver: true,
            }),
            // Footer animation
            Animated.timing(footerOpacity, {
                toValue: 1,
                duration: 400,
                useNativeDriver: true,
            }),
        ]).start();

        // Decorative dots staggered animation
        Animated.stagger(200, [
            Animated.timing(dot1Opacity, {
                toValue: 1,
                duration: 400,
                useNativeDriver: true,
            }),
            Animated.timing(dot2Opacity, {
                toValue: 1,
                duration: 400,
                useNativeDriver: true,
            }),
            Animated.timing(dot3Opacity, {
                toValue: 1,
                duration: 400,
                useNativeDriver: true,
            }),
        ]).start();

        // Continuous subtle pulse animation for logo
        Animated.loop(
            Animated.sequence([
                Animated.timing(pulseAnim, {
                    toValue: 1.02,
                    duration: 1500,
                    easing: Easing.inOut(Easing.ease),
                    useNativeDriver: true,
                }),
                Animated.timing(pulseAnim, {
                    toValue: 1,
                    duration: 1500,
                    easing: Easing.inOut(Easing.ease),
                    useNativeDriver: true,
                }),
            ])
        ).start();
    }, []);

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />

            {/* Subtle gradient background */}
            <LinearGradient
                colors={[COLORS.background, '#F0F4F8', COLORS.background]}
                style={StyleSheet.absoluteFill}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
            />

            {/* Decorative elements */}
            <Animated.View style={[styles.decorDot, styles.dot1, { opacity: dot1Opacity }]} />
            <Animated.View style={[styles.decorDot, styles.dot2, { opacity: dot2Opacity }]} />
            <Animated.View style={[styles.decorDot, styles.dot3, { opacity: dot3Opacity }]} />

            {/* Main content */}
            <View style={styles.centerContent}>
                {/* Logo icon */}
                <Animated.View
                    style={[
                        styles.logoContainer,
                        {
                            opacity: logoOpacity,
                            transform: [
                                { scale: Animated.multiply(logoScale, pulseAnim) },
                            ],
                        },
                    ]}
                >
                    <View style={styles.logoInner}>
                        <View style={styles.logoIconRow}>
                            <View style={[styles.logoSquare, styles.square1]} />
                            <View style={[styles.logoSquare, styles.square2]} />
                        </View>
                        <View style={styles.logoIconRow}>
                            <View style={[styles.logoSquare, styles.square3]} />
                            <View style={[styles.logoSquare, styles.square4]} />
                        </View>
                    </View>
                </Animated.View>

                {/* Title */}
                <Animated.Text
                    style={[
                        styles.title,
                        {
                            opacity: titleOpacity,
                            transform: [{ translateY: titleTranslateY }],
                        },
                    ]}
                >
                    e-Komuna
                </Animated.Text>

                {/* Animated line */}
                <Animated.View
                    style={[
                        styles.line,
                        {
                            transform: [{ scaleX: lineWidth }],
                        },
                    ]}
                />

                {/* Slogan */}
                <Animated.Text style={[styles.slogan, { opacity: sloganOpacity }]}>
                    PLATFORMË E SHËRBIMEVE KOMUNALE
                </Animated.Text>
            </View>

            {/* Footer */}
            <Animated.View style={[styles.footer, { opacity: footerOpacity }]}>
                <View style={styles.footerBadge}>
                    <View style={styles.footerDot} />
                    <Animated.Text style={styles.footerText}>
                        Republika e Kosovës
                    </Animated.Text>
                </View>
            </Animated.View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: COLORS.background,
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 999,
    },
    centerContent: {
        alignItems: 'center',
    },

    // Logo styles
    logoContainer: {
        width: 80,
        height: 80,
        marginBottom: 24,
        justifyContent: 'center',
        alignItems: 'center',
    },
    logoInner: {
        width: 56,
        height: 56,
        gap: 6,
    },
    logoIconRow: {
        flexDirection: 'row',
        gap: 6,
    },
    logoSquare: {
        width: 24,
        height: 24,
        borderRadius: 6,
    },
    square1: {
        backgroundColor: COLORS.accent,
    },
    square2: {
        backgroundColor: COLORS.accent,
        opacity: 0.7,
    },
    square3: {
        backgroundColor: COLORS.accent,
        opacity: 0.5,
    },
    square4: {
        backgroundColor: COLORS.accent,
        opacity: 0.3,
    },

    // Title
    title: {
        fontSize: 42,
        fontWeight: '700',
        color: COLORS.accent,
        letterSpacing: 1.2,
        marginBottom: 8,
    },

    // Line
    line: {
        height: 3,
        width: 120,
        backgroundColor: COLORS.accent,
        marginVertical: 16,
        borderRadius: 2,
    },

    // Slogan
    slogan: {
        fontSize: 11,
        color: COLORS.neutral[500],
        letterSpacing: 3,
        fontWeight: '600',
        textTransform: 'uppercase',
        textAlign: 'center',
    },

    // Decorative dots
    decorDot: {
        position: 'absolute',
        borderRadius: 100,
        backgroundColor: COLORS.accent,
    },
    dot1: {
        width: 120,
        height: 120,
        top: '10%',
        right: -40,
        opacity: 0.04,
    },
    dot2: {
        width: 80,
        height: 80,
        bottom: '20%',
        left: -20,
        opacity: 0.06,
    },
    dot3: {
        width: 60,
        height: 60,
        top: '40%',
        left: 20,
        opacity: 0.03,
    },

    // Footer
    footer: {
        position: 'absolute',
        bottom: 48,
        alignItems: 'center',
    },
    footerBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.neutral[100],
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        gap: 8,
    },
    footerDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: COLORS.accent,
    },
    footerText: {
        fontSize: 12,
        color: COLORS.neutral[600],
        fontWeight: '500',
    },
});
