import React, { useEffect, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Animated,
    StatusBar,
    Easing,
} from 'react-native';

const THEME_COLOR = '#030C15';
const ACCENT_COLOR = '#4FC3F7';

export default function SplashScreen() {
    const lineScale = useRef(new Animated.Value(0)).current;
    const titleTranslateY = useRef(new Animated.Value(40)).current;
    const titleOpacity = useRef(new Animated.Value(0)).current;
    const sloganOpacity = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.sequence([
            Animated.timing(lineScale, {
                toValue: 1,
                duration: 900,
                easing: Easing.out(Easing.cubic),
                useNativeDriver: true,
            }),
            Animated.parallel([
                Animated.timing(titleTranslateY, {
                    toValue: 0,
                    duration: 900,
                    easing: Easing.out(Easing.exp),
                    useNativeDriver: true,
                }),
                Animated.timing(titleOpacity, {
                    toValue: 1,
                    duration: 700,
                    useNativeDriver: true,
                }),
            ]),
            Animated.timing(sloganOpacity, {
                toValue: 1,
                duration: 700,
                useNativeDriver: true,
            }),
        ]).start();
    }, []);

    return (
        <Animated.View style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor={THEME_COLOR} />

            <View style={styles.centerContent}>
                {/* TITULLI */}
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

                {/* VIJA BLU */}
                <Animated.View
                    style={[
                        styles.line,
                        { transform: [{ scaleX: lineScale }] },
                    ]}
                />

                {/* SLOGANI */}
                <Animated.Text
                    style={[
                        styles.slogan,
                        { opacity: sloganOpacity, textAlign: 'center' },
                    ]}
                >
                    PLATFORMË E SHËRBIMEVE KOMUNALE
                </Animated.Text>
            </View>

            {/* FOOTER */}
            <View style={styles.footer}>
                <Text style={styles.footerText}>© Republika e Kosovës</Text>
            </View>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: THEME_COLOR,
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 999,
    },
    centerContent: {
        alignItems: 'center',
    },
    title: {
        fontSize: 44,
        fontWeight: '700',
        color: '#FFFFFF',
        letterSpacing: 1.4,
        marginBottom: 6,
    },
    line: {
        height: 2,
        width: 140,
        backgroundColor: ACCENT_COLOR,
        marginVertical: 20,
    },
    slogan: {
        fontSize: 11,
        color: '#90A4AE',
        letterSpacing: 3,
        fontWeight: '600',
        textTransform: 'uppercase',
        lineHeight: 18,
    },
    footer: {
        position: 'absolute',
        bottom: 48,
    },
    footerText: {
        fontSize: 11,
        color: '#546E7A',
    },
});
