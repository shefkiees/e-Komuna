import React from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import { useAuth } from '../contexts/AuthContext';
import { SPACING } from '../constants/theme';
import Text from '../components/ui/Text';
import Avatar from '../components/ui/Avatar';

export default function Header({ textColor }) {
  const { profile, user } = useAuth();

  const capitalize = (text) =>
    text ? text.charAt(0).toUpperCase() + text.slice(1).toLowerCase() : '';

  const getFullName = () => {
    if (profile?.first_name && profile?.last_name) {
      return `${capitalize(profile.first_name)} ${capitalize(profile.last_name)}`;
    }
    if (user?.email) {
      return user.email.split('@')[0].split(/[\._]/).map((w) => capitalize(w)).join(' ');
    }
    return 'Banor';
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Mirëmëngjes';
    if (hour < 18) return 'Mirëdita';
    return 'Mirëmbrëma';
  };

  const fullName = getFullName();
  const nameColor = textColor || '#111827';

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <View style={styles.textContainer}>
          <Text style={styles.greetingText}>
            {getGreeting()},
          </Text>
          <Text style={[styles.nameText, { color: nameColor }]} numberOfLines={1}>
            {fullName}
          </Text>
        </View>
        <Avatar
          name={fullName}
          size="md"
          backgroundColor="#9caec0"
          textColor="#FFFFFF"
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingTop: SPACING[5],
    paddingBottom: SPACING[3],
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  textContainer: {
    flex: 1,
    marginRight: SPACING[3],
    justifyContent: 'center',
  },
  greetingText: {
    fontSize: 15,
    color: '#64748B',
    fontWeight: '500',
    marginBottom: 4,
    letterSpacing: 0.2,
  },
  nameText: {
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: -0.8,
    fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
  },
});