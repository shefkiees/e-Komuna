// screens/ProfileScreen.js
import React from 'react';
import {
  View,
  StyleSheet,
  Alert,
  ScrollView,
  StatusBar,
  Platform,
  Pressable,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withDelay,
  interpolate,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../contexts/AuthContext';
import { SPRING_CONFIGS } from '../constants/animations';
import Text from '../components/ui/Text';
import Avatar from '../components/ui/Avatar';
import { MenuItem } from '../components/navigation';

// --- TEMA ZYRTARE (STRICT & MONOCHROME) ---
const THEME = {
  bg: '#F8F9FA',           // E hirtë shumë e hapur (Sfondi)
  cardBg: '#FFFFFF',       // E bardhë absolute
  textMain: '#111827',     // E zezë e butë (Për tekstet kryesore)
  textSec: '#4B5563',      // E hirtë e errët (Për përshkrime)
  border: '#E5E7EB',       // Vijë ndarëse
  darkButton: '#1F2937',   // "Gati e zezë" (Për butonin e daljes)
  success: '#059669',      // Jeshile e mbyllur zyrtare
};

export default function ProfileScreen({ navigation }) {
  const { user, logout } = useAuth();

  // Animacionet
  const headerProgress = useSharedValue(0);
  const cardProgress = useSharedValue(0);
  const actionsProgress = useSharedValue(0);

  React.useEffect(() => {
    headerProgress.value = withDelay(100, withSpring(1, SPRING_CONFIGS.gentle));
    cardProgress.value = withDelay(200, withSpring(1, SPRING_CONFIGS.gentle));
    actionsProgress.value = withDelay(300, withSpring(1, SPRING_CONFIGS.gentle));
  }, []);

  const headerAnimatedStyle = useAnimatedStyle(() => ({
    opacity: headerProgress.value,
    transform: [{ translateY: interpolate(headerProgress.value, [0, 1], [-10, 0]) }],
  }));

  const cardAnimatedStyle = useAnimatedStyle(() => ({
    opacity: cardProgress.value,
    transform: [{ scale: interpolate(cardProgress.value, [0, 1], [0.98, 1]) }],
  }));

  const actionsAnimatedStyle = useAnimatedStyle(() => ({
    opacity: actionsProgress.value,
    transform: [{ translateY: interpolate(actionsProgress.value, [0, 1], [15, 0]) }],
  }));

  const fullName = user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Qytetar';
  const email = user?.email || '';
  // Gjenerojmë një ID vizuale sa për pamje zyrtare
  const citizenID = user?.id ? user.id.slice(0, 8).toUpperCase() : 'A00-000';

  const handleLogout = () => {
    if (Platform.OS === 'web') {
      if (window.confirm('A konfirmoni daljen nga sistemi?')) logout();
    } else {
      Alert.alert('Konfirmim', 'A jeni të sigurt që dëshironi të dilni nga platforma?', [
        { text: 'Anulo', style: 'cancel' },
        { text: 'Dil', style: 'destructive', onPress: logout },
      ]);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor={THEME.bg} />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Header Zyrtar */}
        <Animated.View style={[styles.header, headerAnimatedStyle]}>
          <View>
            <Text style={styles.institutionLabel}>REPUBLIKA E KOSOVËS</Text>
            <Text style={styles.headerTitle}>PROFILI </Text>
          </View>
          <View style={styles.headerIconBox}>
            <Ionicons name="library" size={22} color={THEME.textMain} />
          </View>
        </Animated.View>

        {/* Kartela e Identifikimit */}
        <Animated.View style={cardAnimatedStyle}>
          <View style={styles.idCard}>
            <View style={styles.idCardTopRow}>
              <Avatar
                name={fullName}
                size={72}
                style={{ backgroundColor: '#E5E7EB', borderRadius: 4 }} // Avatar katror (si në pasaportë)
                textStyle={{ color: THEME.textMain }}
              />

              <View style={styles.idCardInfo}>
                <Text style={styles.labelSmall}>EMRI I PLOTË</Text>
                <Text style={styles.valueLarge}>{fullName}</Text>

                <View style={styles.rowDetails}>
                  <View>
                    <Text style={styles.labelSmall}>EMAIL</Text>
                    <Text style={styles.valueSmall}>{email}</Text>
                  </View>
                </View>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.idFooter}>
              <View>
                <Text style={styles.labelSmall}>NR. IDENTIFIKUES</Text>
                <Text style={styles.valueMono}>{citizenID}</Text>
              </View>
              <View style={styles.statusBadge}>
                <View style={styles.statusDot} />
                <Text style={styles.statusText}>AKTIV</Text>
              </View>
            </View>
          </View>
        </Animated.View>

        {/* Lista e Opsioneve - E strukturuar */}
        <Animated.View style={actionsAnimatedStyle}>

          <Text style={styles.sectionTitle}>TË DHËNAT DHE SIGURIA</Text>
          <View style={styles.menuGroup}>
            <MenuItem
              title="Ndrysho Fjalëkalimin"
              icon="key-outline"
              iconColor={THEME.textMain}
              onPress={() => navigation.navigate('ChangePassword')}
              style={styles.menuItemBorder}
            />
            <MenuItem
              title="Konfigurimi i Njoftimeve"
              icon="notifications-outline"
              iconColor={THEME.textMain}
              onPress={() => navigation.navigate('NotificationSettings')}
              style={styles.menuItemBorder}
            />
            <MenuItem
              title="Historiku i Hyrjeve"
              icon="list-outline"
              iconColor={THEME.textMain}
              onPress={() => navigation.navigate('UserActivity')}
            />
          </View>

          <Text style={styles.sectionTitle}>INFORMACIONE ZYRTARE</Text>
          <View style={styles.menuGroup}>
            <MenuItem
              title="Pyetje & Përgjigje (FAQ)"
              icon="help-circle-outline"
              iconColor={THEME.textMain}
              onPress={() => navigation.navigate('HelpFAQ')}
              style={styles.menuItemBorder}
            />
            <MenuItem
              title="Kushtet & Privatësia"
              icon="document-text-outline"
              iconColor={THEME.textMain}
              onPress={() => navigation.navigate('Privacy')}
            />
          </View>

          {/* Butoni i Daljes - Black Button */}
          <Pressable
            style={({ pressed }) => [
              styles.logoutButton,
              pressed && styles.logoutButtonPressed
            ]}
            onPress={handleLogout}
          >
            <Ionicons name="log-out-outline" size={20} color="white" style={{ marginRight: 8 }} />
            <Text style={styles.logoutButtonText}>DIL NGA PLATFORMA</Text>
          </Pressable>

        </Animated.View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Sistemi i Menaxhimit Komunal</Text>
          <Text style={styles.footerVersion}>v1.0.0</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.bg,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },

  // HEADER
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 24,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    paddingBottom: 16,
  },
  institutionLabel: {
    fontSize: 10,
    color: THEME.textSec,
    letterSpacing: 1.5,
    marginBottom: 4,
    fontWeight: '600',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '800', // Shumë e trashë
    color: THEME.textMain,
    letterSpacing: 0.5,
  },
  headerIconBox: {
    padding: 8,
    backgroundColor: '#F3F4F6',
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },

  // ID CARD STYLE
  idCard: {
    backgroundColor: THEME.cardBg,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#D1D5DB', // Pak më e errët për kontur
    padding: 16,
    marginBottom: 32,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  idCardTopRow: {
    flexDirection: 'row',
    gap: 16,
  },
  idCardInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  labelSmall: {
    fontSize: 10,
    color: '#6B7280',
    marginBottom: 2,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  valueLarge: {
    fontSize: 18,
    fontWeight: '700',
    color: THEME.textMain,
    marginBottom: 10,
  },
  valueSmall: {
    fontSize: 14,
    color: THEME.textMain,
    fontWeight: '500',
  },
  rowDetails: {
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: '#E5E7EB',
    marginVertical: 16,
    borderStyle: 'dashed', // Vijë e ndërprerë si në dokumente
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  idFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  valueMono: {
    fontSize: 14,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace', // Font si makine shkrimi
    color: THEME.textMain,
    fontWeight: '600',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: THEME.border,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    backgroundColor: '#F9FAFB',
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: THEME.textMain, // E zezë për statusin
    marginRight: 6,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '700',
    color: THEME.textMain,
  },

  // MENU SECTIONS
  sectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#9CA3AF',
    marginBottom: 8,
    marginLeft: 2,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  menuGroup: {
    backgroundColor: THEME.cardBg,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: THEME.border,
    marginBottom: 24,
  },
  menuItemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: THEME.border,
  },

  // BUTTONI I DALJES (BLACK BUTTON)
  logoutButton: {
    backgroundColor: THEME.darkButton,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 6,
    marginTop: 8,
    borderWidth: 1,
    borderColor: THEME.darkButton,
  },
  logoutButtonPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.99 }],
  },
  logoutButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },

  // FOOTER
  footer: {
    marginTop: 20,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 11,
    color: '#9CA3AF',
  },
  footerVersion: {
    fontSize: 10,
    color: '#D1D5DB',
    marginTop: 2,
  },
});