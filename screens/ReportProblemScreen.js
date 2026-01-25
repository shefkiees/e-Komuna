// screens/ReportProblemScreen.js
// Report Problem screen - Redesigned

import React, { useState, useEffect } from 'react';
import {
  View,
  TextInput,
  StyleSheet,
  Alert,
  ScrollView,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StatusBar,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withDelay,
  withTiming,
  interpolate,
  FadeInDown,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { COLORS, SPACING, RADIUS, SHADOWS, LAYOUT, TYPOGRAPHY } from '../constants/theme';
import { SPRING_CONFIGS, DURATIONS } from '../constants/animations';
import Text from '../components/ui/Text';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import { BackButton } from '../components/navigation';
import SuccessModal from '../components/SuccessModal';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const CATEGORIES = [
  { id: 'infrastructure', label: 'Infrastrukture', icon: 'construct-outline' },
  { id: 'trash', label: 'Mbeturina', icon: 'trash-outline' },
  { id: 'lighting', label: 'Ndricim', icon: 'bulb-outline' },
  { id: 'other', label: 'Tjeter', icon: 'apps-outline' },
];

const CATEGORY_CONFIG = {
  infrastructure: { placeholder: 'P.sh. Rruge e demtuar ne qender' },
  trash: { placeholder: 'P.sh. Mbeturina te pambledhura' },
  lighting: { placeholder: 'P.sh. Llamba nuk punon' },
  other: { placeholder: 'Pershkruani problemin tjeter' },
};

const LOCATIONS = {
  Prishtine: ['Dardani', 'Ulpiane', 'Bregu i Diellit', 'Kodra e Trimave', 'Emshir', 'Kalabria', 'Lakrishte', 'Tophane', 'Velania', 'Mati 1', 'Mati 2', 'Qendra', 'Hajvali', 'Bardhosh'],
  Prizren: ['Bazhderhane', 'Ortakoll', 'Arbane', 'Kurille', 'Tabakhane', 'Dardani', 'Jeta e Re'],
  Peje: ['Kapeshnice', 'Dardani', 'Karagac', 'Zatra', 'Kristal', 'Qendra'],
  Gjakove: ['Qendra', 'Mejdan', 'Koloni', 'Bec', 'Orize'],
  Mitrovice: ['Qendra', 'Boshnjak Mahalle', 'Ilirida', 'Shipol', 'Suhodoll', 'Bair'],
  Vushtrri: ['Qendra', 'Stanoc', 'Smrekonice', 'Lumadh', 'Duboc'],
  Ferizaj: ['Qendra', 'Dardani', 'Varosh', 'Talishe'],
  Gjilan: ['Qendra', 'Dardani', 'Arberia', 'Lagjja e Zabelit'],
  Podujeve: ['Qendra', 'Bajqine', 'Shakovice', 'Llapashtice'],
};

export default function ReportProblemScreen({ navigation }) {
  const { user } = useAuth();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('infrastructure');
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [city, setCity] = useState('');
  const [neighborhood, setNeighborhood] = useState('');
  const [search, setSearch] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [step, setStep] = useState('city');
  const [successVisible, setSuccessVisible] = useState(false);

  // Animations
  const headerProgress = useSharedValue(0);
  const formProgress = useSharedValue(0);

  useEffect(() => {
    headerProgress.value = withDelay(100, withSpring(1, SPRING_CONFIGS.gentle));
    formProgress.value = withDelay(200, withSpring(1, SPRING_CONFIGS.gentle));

    (async () => {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Leje e nevojshme', 'Ju lutem lejoni qasjen ne galeri per te ngarkuar foto.');
      }
    })();
  }, []);

  const headerAnimatedStyle = useAnimatedStyle(() => ({
    opacity: headerProgress.value,
    transform: [{ translateY: interpolate(headerProgress.value, [0, 1], [-20, 0]) }],
  }));

  const formAnimatedStyle = useAnimatedStyle(() => ({
    opacity: formProgress.value,
    transform: [{ translateY: interpolate(formProgress.value, [0, 1], [20, 0]) }],
  }));

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.7,
    });

    if (!result.canceled) {
      setImage(result.assets[0]);
    }
  };

  const removeImage = () => setImage(null);

  const handleSubmit = async () => {
    if (!title || !description || !city || !neighborhood) {
      Alert.alert('Gabim', 'Plotesoni te gjitha fushat');
      return;
    }

    setLoading(true);
    let imagePath = null;

    try {
      if (image) {
        const ext = image.uri.split('.').pop();
        const fileName = `${user.id}_${Date.now()}.${ext}`;

        // Fetch the image as blob for proper upload in React Native
        const response = await fetch(image.uri);
        const blob = await response.blob();

        const { error: uploadError } = await supabase.storage
          .from('report-images')
          .upload(fileName, blob, {
            contentType: `image/${ext}`,
            upsert: false,
          });

        if (uploadError) {
          console.log('Upload error:', uploadError);
          throw uploadError;
        }
        console.log('Upload successful! File:', fileName);
        imagePath = fileName;
      }

      const { error } = await supabase.from('reports').insert({
        title,
        description,
        category,
        user_id: user.id,
        image_url: imagePath,
        location: `${city} - ${neighborhood}`,
        status: 'pending',
      });

      if (error) throw error;
      setSuccessVisible(true);
    } catch (error) {
      console.log(error);
      Alert.alert('Gabim', 'Ngarkimi deshtoi. Provoni perseri.');
    } finally {
      setLoading(false);
    }
  };

  const handleSuccessDismiss = () => {
    setSuccessVisible(false);
    navigation.goBack();
  };

  const filteredList =
    step === 'city'
      ? Object.keys(LOCATIONS).filter((c) => c.toLowerCase().includes(search.toLowerCase()))
      : LOCATIONS[city].filter((l) => l.toLowerCase().includes(search.toLowerCase()));

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header */}
          <Animated.View style={[styles.header, headerAnimatedStyle]}>
            <BackButton onPress={() => navigation.goBack()} />
            <View style={styles.headerContent}>
              <View style={styles.headerIcon}>
                <Ionicons name="camera" size={24} color={COLORS.accent} />
              </View>
              <View style={styles.headerText}>
                <Text variant="title">Raporto Problem</Text>
                <Text variant="bodySmall" color={COLORS.neutral[500]}>
                  Ndihmo qytetin duke raportuar problemet
                </Text>
              </View>
            </View>
          </Animated.View>

          {/* Category Selection */}
          <Animated.View style={formAnimatedStyle}>
            <Text variant="label" color={COLORS.neutral[600]} style={styles.sectionLabel}>
              Kategoria
            </Text>
            <View style={styles.categoryGrid}>
              {CATEGORIES.map((c) => (
                <CategoryButton
                  key={c.id}
                  category={c}
                  selected={category === c.id}
                  onPress={() => setCategory(c.id)}
                />
              ))}
            </View>

            {/* Form */}
            <Card variant="elevated" style={styles.formCard}>
              {/* Title */}
              <Text variant="label" color={COLORS.neutral[600]} style={styles.inputLabel}>
                Titulli
              </Text>
              <TextInput
                style={styles.input}
                placeholder={CATEGORY_CONFIG[category].placeholder}
                placeholderTextColor={COLORS.neutral[400]}
                value={title}
                onChangeText={setTitle}
              />

              {/* Description */}
              <Text variant="label" color={COLORS.neutral[600]} style={styles.inputLabel}>
                Pershkrimi
              </Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Pershkruani problemin me detaje..."
                placeholderTextColor={COLORS.neutral[400]}
                multiline
                textAlignVertical="top"
                value={description}
                onChangeText={setDescription}
              />

              {/* Location */}
              <Text variant="label" color={COLORS.neutral[600]} style={styles.inputLabel}>
                Lokacioni
              </Text>
              <Pressable
                style={styles.locationSelector}
                onPress={() => {
                  setDropdownOpen(true);
                  setSearch('');
                }}
              >
                <Ionicons name="location-outline" size={20} color={COLORS.accent} />
                <Text
                  variant="body"
                  color={city && neighborhood ? COLORS.text : COLORS.neutral[400]}
                  style={styles.locationText}
                >
                  {city && neighborhood ? `${city} - ${neighborhood}` : 'Zgjidh qytetin dhe lagjen'}
                </Text>
                <Ionicons name="chevron-down" size={20} color={COLORS.neutral[400]} />
              </Pressable>

              {dropdownOpen && (
                <View style={styles.dropdown}>
                  <TextInput
                    style={styles.searchInput}
                    placeholder={step === 'city' ? 'Kerko qytetin' : 'Kerko lagjen'}
                    placeholderTextColor={COLORS.neutral[400]}
                    value={search}
                    onChangeText={setSearch}
                  />
                  <ScrollView style={styles.dropdownList} nestedScrollEnabled>
                    {filteredList.map((item) => (
                      <Pressable
                        key={item}
                        style={styles.dropdownItem}
                        onPress={() => {
                          if (step === 'city') {
                            setCity(item);
                            setNeighborhood('');
                            setStep('neighborhood');
                            setSearch('');
                          } else {
                            setNeighborhood(item);
                            setDropdownOpen(false);
                            setStep('city');
                          }
                        }}
                      >
                        <Text variant="body">{item}</Text>
                      </Pressable>
                    ))}
                  </ScrollView>
                </View>
              )}

              {/* Image */}
              <Text variant="label" color={COLORS.neutral[600]} style={styles.inputLabel}>
                Foto (opsionale)
              </Text>
              {image ? (
                <View style={styles.imageWrapper}>
                  <Image source={{ uri: image.uri }} style={styles.image} />
                  <Pressable style={styles.removeBtn} onPress={removeImage}>
                    <Ionicons name="close" size={16} color={COLORS.white} />
                  </Pressable>
                </View>
              ) : (
                <Pressable style={styles.uploadPlaceholder} onPress={pickImage}>
                  <Ionicons name="camera-outline" size={28} color={COLORS.neutral[400]} />
                  <Text variant="bodySmall" color={COLORS.neutral[500]} style={styles.uploadText}>
                    Ngarko foto
                  </Text>
                </Pressable>
              )}
            </Card>

            {/* Submit */}
            <Button
              title="Dergo Kerkesen"
              icon="send"
              onPress={handleSubmit}
              loading={loading}
              style={styles.submitButton}
            />
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>

      <SuccessModal
        visible={successVisible}
        message="Raporti u dergua me sukses!"
        subtitle="Faleminderit per kontributin tuaj. Do t'ju njoftojme per statusin."
        onDismiss={handleSuccessDismiss}
      />
    </SafeAreaView>
  );
}

// Category button component
function CategoryButton({ category, selected, onPress }) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withTiming(0.95, { duration: DURATIONS.fast });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, SPRING_CONFIGS.gentle);
  };

  return (
    <AnimatedPressable
      style={[styles.categoryCard, selected && styles.categoryCardActive, animatedStyle]}
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
    >
      <Ionicons
        name={category.icon}
        size={20}
        color={selected ? COLORS.white : COLORS.accent}
      />
      <Text
        variant="bodySmall"
        weight={selected ? 'semibold' : 'regular'}
        color={selected ? COLORS.white : COLORS.neutral[700]}
      >
        {category.label}
      </Text>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  flex: {
    flex: 1,
  },
  content: {
    padding: LAYOUT.screenPadding,
    paddingBottom: SPACING[10],
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING[3],
    marginBottom: SPACING[4],
  },
  headerContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING[3],
  },
  headerIcon: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.neutral[100],
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerText: {
    flex: 1,
  },
  sectionLabel: {
    marginBottom: SPACING[3],
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING[2],
    marginBottom: SPACING[4],
  },
  categoryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING[2],
    paddingVertical: SPACING[3],
    paddingHorizontal: SPACING[4],
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.neutral[200],
  },
  categoryCardActive: {
    backgroundColor: COLORS.accent,
    borderColor: COLORS.accent,
  },
  formCard: {
    padding: SPACING[5],
    marginBottom: SPACING[4],
  },
  inputLabel: {
    marginBottom: SPACING[2],
  },
  input: {
    backgroundColor: COLORS.neutral[50],
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.neutral[200],
    padding: SPACING[4],
    fontSize: TYPOGRAPHY.fontSize.base,
    color: COLORS.text,
    marginBottom: SPACING[4],
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  locationSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING[3],
    backgroundColor: COLORS.neutral[50],
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.neutral[200],
    padding: SPACING[4],
    marginBottom: SPACING[4],
  },
  locationText: {
    flex: 1,
  },
  dropdown: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.neutral[200],
    marginBottom: SPACING[4],
    overflow: 'hidden',
  },
  searchInput: {
    padding: SPACING[3],
    borderBottomWidth: 1,
    borderBottomColor: COLORS.divider,
    fontSize: TYPOGRAPHY.fontSize.base,
    color: COLORS.text,
  },
  dropdownList: {
    maxHeight: 180,
  },
  dropdownItem: {
    padding: SPACING[3],
    borderBottomWidth: 1,
    borderBottomColor: COLORS.divider,
  },
  uploadPlaceholder: {
    height: 120,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: COLORS.neutral[200],
    borderRadius: RADIUS.lg,
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING[2],
  },
  uploadText: {
    marginTop: SPACING[1],
  },
  imageWrapper: {
    position: 'relative',
  },
  image: {
    height: 180,
    borderRadius: RADIUS.lg,
  },
  removeBtn: {
    position: 'absolute',
    top: SPACING[2],
    right: SPACING[2],
    backgroundColor: COLORS.semantic.error,
    width: 28,
    height: 28,
    borderRadius: RADIUS.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitButton: {
    marginTop: SPACING[2],
  },
});
