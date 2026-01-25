// screens/SearchBar.js
// Search bar component - Redesigned

import React from 'react';
import { View, TextInput, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, RADIUS, TYPOGRAPHY, LAYOUT } from '../constants/theme';

export default function SearchBar({ value, onChange, placeholder = 'Kerko sherbime...' }) {
  return (
    <View style={styles.container}>
      <Ionicons name="search-outline" size={20} color={COLORS.neutral[400]} />
      <TextInput
        placeholder={placeholder}
        style={styles.input}
        value={value}
        onChangeText={onChange}
        placeholderTextColor={COLORS.neutral[400]}
        returnKeyType="search"
      />
      {value?.length > 0 && (
        <Ionicons
          name="close-circle"
          size={18}
          color={COLORS.neutral[400]}
          onPress={() => onChange('')}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.neutral[100],
    borderRadius: RADIUS.lg,
    paddingHorizontal: SPACING[4],
    height: LAYOUT.inputHeight,
    marginTop: SPACING[4],
    gap: SPACING[3],
  },
  input: {
    flex: 1,
    fontSize: TYPOGRAPHY.fontSize.base,
    color: COLORS.text,
    height: '100%',
  },
});
