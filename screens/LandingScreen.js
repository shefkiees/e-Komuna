// screens/LandingScreen.js
import React, { useEffect, useState } from 'react';
import {
  View,
  StyleSheet,
  StatusBar,
  Dimensions,
  Pressable,
  Text as RNText
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  withDelay,
  runOnJS,
  Easing
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';

// --- DIMENSIONS ---
const { width, height } = Dimensions.get('window');

// --- THEMES ---
const THEME = {
  background: '#FFFFFF',
  surface: '#FFFFFF',
  text: '#18181b',      // E zezë e butë
  textDim: '#71717a',
  gold: '#D4AF37',
  goldDim: '#856d1e',
  border: 'rgba(0, 0, 0, 0.1)',
};

const CARD_THEME = {
  background: '#202025',
  text: '#FFFFFF',
  textDim: '#A1A1AA',
  border: 'rgba(212, 175, 55, 0.3)',
  glass: 'rgba(255, 255, 255, 0.05)',
};

// --- MAIN COMPONENT ---
export default function LandingScreen({ navigation }) {
  const [splashFinished, setSplashFinished] = useState(false);

  const progress = useSharedValue(0);
  const splashOpacity = useSharedValue(1);
  const contentOpacity = useSharedValue(0);
  const contentScale = useSharedValue(0.95);

  useEffect(() => {
    progress.value = withTiming(100, {
      duration: 2000,
      easing: Easing.bezier(0.25, 0.1, 0.25, 1),
    }, (finished) => {
      if (finished) {
        splashOpacity.value = withTiming(0, { duration: 500 }, () => {
          runOnJS(setSplashFinished)(true);
        });
        contentOpacity.value = withDelay(100, withTiming(1, { duration: 800 }));
        contentScale.value = withDelay(100, withSpring(1));
      }
    });
  }, []);

  // Styles for Animations
  const animatedSplashStyle = useAnimatedStyle(() => ({
    opacity: splashOpacity.value,
    pointerEvents: splashOpacity.value > 0 ? 'auto' : 'none',
  }));

  const animatedProgressStyle = useAnimatedStyle(() => ({
    width: `${progress.value}%`,
  }));

  const animatedContentStyle = useAnimatedStyle(() => ({
    opacity: contentOpacity.value,
    transform: [{ scale: contentScale.value }],
  }));

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />

      {/* ================= SPLASH SCREEN ================= */}
      <Animated.View style={[styles.splashContainer, animatedSplashStyle]}>
        <View style={styles.splashContent}>
          <View style={styles.splashLogoContainer}>
            {/* Logo Gold */}
            <Ionicons name="shield-checkmark" size={64} color={THEME.gold} />
          </View>

          {/* NDRYSHIMI KËTU: Vetëm 'e-Komuna' me ngjyrë të errët */}
          <Text style={styles.splashTitle}>e-Komuna</Text>
        </View>

        {/* LOADING BAR */}
        <View style={styles.loadingContainer}>
          <View style={styles.loadingBarBackground}>
            <Animated.View style={[styles.loadingBarFill, animatedProgressStyle]} />
          </View>
          <Text style={styles.loadingText}>Duke u ngarkuar...</Text>
        </View>
      </Animated.View>

      {/* ================= LANDING SCREEN ================= */}
      <LinearGradient
        colors={['rgba(212, 175, 55, 0.1)', 'transparent']}
        style={styles.topSpotlight}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
      />

      <SafeAreaView style={styles.safeArea}>
        <Animated.View style={[{ flex: 1, justifyContent: 'space-between' }, animatedContentStyle]}>

          {/* HEADER */}
          <View style={styles.header}>
            <View style={styles.officialBadge}>
              <Ionicons name="shield" size={12} color={THEME.gold} />
              <Text style={styles.officialText}>PORTALI ZYRTAR SHTETËROR</Text>
            </View>
          </View>

          {/* CENTER CARD */}
          <View style={styles.centerStage}>
            <View style={styles.glassCard}>
              <LinearGradient
                colors={[CARD_THEME.glass, 'transparent']}
                style={StyleSheet.absoluteFill}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              />
              <View style={styles.cardHeader}>
                <Ionicons name="aperture-outline" size={32} color={THEME.gold} />
                <Ionicons name="wifi" size={20} color={CARD_THEME.textDim} />
              </View>
              <View style={styles.cardBody}>
                <Text style={[styles.cardLabel, { color: CARD_THEME.textDim }]}>IDENTITETI DIGJITAL</Text>
                <Text style={[styles.cardTitle, { color: CARD_THEME.text }]}>e-Komuna</Text>
                <Text style={[styles.cardNumber, { color: CARD_THEME.textDim }]}>KS • 2024 • 038</Text>
              </View>
              <View style={styles.cardFooter}>
                <View>
                  <Text style={[styles.cardSmallLabel, { color: CARD_THEME.textDim }]}>QYTETARI</Text>
                  <Text style={[styles.cardValue, { color: CARD_THEME.text }]}>Republika e Kosovës</Text>
                </View>
                <Ionicons name="qr-code-outline" size={32} color={THEME.gold} />
              </View>
            </View>
            <View style={styles.cardShadow} />
          </View>

          {/* FOOTER */}
          <View style={styles.footer}>
            <Text style={styles.heroTitle}>
              E ardhmja është{' '}
              <Text style={{ color: THEME.gold, fontStyle: 'italic', fontWeight: 'bold' }}>tani.</Text>
            </Text>
            <Text style={styles.heroSubtitle}>
              Aksesoni të gjitha shërbimet administrative me një prekje të vetme. Siguri maksimale.
            </Text>

            <View style={styles.actionRow}>
              <Button onPress={() => navigation.navigate('Login')} style={styles.primaryButton}>
                <LinearGradient
                  colors={[THEME.gold, THEME.goldDim]}
                  style={styles.gradientButton}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                >
                  <Text style={styles.btnTextPrimary}>Hyni në llogari</Text>
                  <Ionicons name="arrow-forward" size={20} color="#000" />
                </LinearGradient>
              </Button>

              <Button onPress={() => navigation.navigate('Register')} style={styles.outlineButton}>
                <Text style={styles.btnTextOutline}>Regjistrohu</Text>
              </Button>
            </View>
            <Text style={styles.versionText}>v2.0 • Powered by ASHI</Text>
          </View>
        </Animated.View>
      </SafeAreaView>
    </View>
  );
}

// --- CUSTOM COMPONENTS ---
const Text = ({ style, children, ...props }) => (
  <RNText style={[{ fontFamily: 'System' }, style]} {...props}>{children}</RNText>
);
const Button = ({ style, children, onPress }) => (
  <Pressable onPress={onPress} style={({ pressed }) => [style, { opacity: pressed ? 0.8 : 1 }]}>{children}</Pressable>
);

// --- STYLES ---
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: THEME.background },

  // SPLASH STYLES UPDATED
  splashContainer: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#FFFFFF', // Sfond i bardhë
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 100,
  },
  splashContent: {
    alignItems: 'center',
    marginBottom: 60,
  },
  splashLogoContainer: {
    width: 100, height: 100,
    borderRadius: 30,
    backgroundColor: 'rgba(0,0,0,0.05)', // I gri i lehtë për kontrast
    justifyContent: 'center', alignItems: 'center',
    marginBottom: 20,
    borderWidth: 1, borderColor: 'rgba(212, 175, 55, 0.2)'
  },
  splashTitle: {
    fontSize: 42, // E rritur pak për dominim
    fontWeight: '800',
    color: THEME.text, // U bë e errët (#18181b) që të duket në të bardhë
    letterSpacing: 1
  },
  // splashSubtitle u hoq komplet

  loadingContainer: {
    position: 'absolute', bottom: 80, width: width * 0.6, alignItems: 'center', gap: 10
  },
  loadingBarBackground: {
    width: '100%', height: 4, backgroundColor: 'rgba(0,0,0,0.1)', borderRadius: 2, overflow: 'hidden'
  },
  loadingBarFill: {
    height: '100%', backgroundColor: THEME.gold, borderRadius: 2
  },
  loadingText: {
    color: '#999', fontSize: 10, letterSpacing: 1, textTransform: 'uppercase'
  },

  // LANDING STYLES (E pandryshuar pjesa tjetër)
  safeArea: { flex: 1, paddingHorizontal: 24, paddingBottom: 20 },
  topSpotlight: {
    position: 'absolute', top: -height * 0.15, left: 0, right: 0, height: height * 0.5,
    opacity: 0.6, transform: [{ scaleX: 1.5 }],
  },
  header: { alignItems: 'center', marginTop: 20 },
  officialBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, paddingVertical: 8,
    borderRadius: 100, backgroundColor: 'rgba(0,0,0,0.05)', borderWidth: 1, borderColor: 'rgba(0,0,0,0.05)',
  },
  officialText: { color: THEME.gold, fontSize: 10, fontWeight: '800', letterSpacing: 2, textTransform: 'uppercase' },
  centerStage: { flex: 1, justifyContent: 'center', alignItems: 'center', zIndex: 10 },
  glassCard: {
    width: width * 0.85, height: width * 0.52, backgroundColor: CARD_THEME.background, borderRadius: 24,
    borderWidth: 1, borderColor: CARD_THEME.border, padding: 24, justifyContent: 'space-between',
    shadowColor: '#000', shadowOffset: { width: 0, height: 15 }, shadowOpacity: 0.25, shadowRadius: 25, elevation: 15,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  cardBody: { marginTop: 10 },
  cardLabel: { fontSize: 10, letterSpacing: 3, fontWeight: '700', marginBottom: 4 },
  cardTitle: { fontSize: 28, fontWeight: '700', letterSpacing: 0.5 },
  cardNumber: { fontFamily: 'Courier', fontSize: 12, marginTop: 4, opacity: 0.7 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  cardSmallLabel: { fontSize: 8, fontWeight: '700', marginBottom: 2 },
  cardValue: { fontSize: 14, fontWeight: '600' },
  cardShadow: {
    width: width * 0.6, height: 20, backgroundColor: THEME.gold, borderRadius: 100, opacity: 0.2,
    transform: [{ translateY: 40 }, { scaleX: 1.2 }],
  },
  footer: { marginBottom: 20 },
  heroTitle: { color: THEME.text, fontSize: 32, fontWeight: '700', textAlign: 'center', marginBottom: 12 },
  heroSubtitle: { color: THEME.textDim, fontSize: 15, textAlign: 'center', lineHeight: 22, marginBottom: 32, paddingHorizontal: 10 },
  actionRow: { gap: 16 },
  primaryButton: { height: 56, borderRadius: 16, overflow: 'hidden', shadowColor: THEME.gold, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 10 },
  gradientButton: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  btnTextPrimary: { color: '#000', fontSize: 16, fontWeight: '700' },
  outlineButton: { height: 56, borderRadius: 16, borderWidth: 1.5, borderColor: 'rgba(0,0,0,0.1)', alignItems: 'center', justifyContent: 'center', backgroundColor: 'transparent' },
  btnTextOutline: { color: THEME.text, fontSize: 16, fontWeight: '600' },
  versionText: { color: THEME.textDim, textAlign: 'center', marginTop: 24, fontSize: 10, letterSpacing: 1, opacity: 0.5 },
});