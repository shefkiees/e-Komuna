// screens/HelpFAQScreen.js
// Help & FAQ - Frequently asked questions and support

import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Pressable,
  StatusBar,
  Linking,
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
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, RADIUS, SHADOWS, LAYOUT } from '../constants/theme';
import { SPRING_CONFIGS, DURATIONS } from '../constants/animations';
import Text from '../components/ui/Text';
import Card from '../components/ui/Card';
import { BackButton } from '../components/navigation';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

// FAQ Data
const FAQ_SECTIONS = [
  {
    title: 'Perdorimi i Platformes',
    icon: 'apps-outline',
    questions: [
      {
        q: 'Si te krijoj nje kerkese te re?',
        a: 'Shkoni tek seksioni "Kerkesa" dhe klikoni butonin "Krijo Kerkese". Plotesoni formularin me te dhenat e kerkuara dhe dorezojeni. Do te merrni pergjigje nga administrata komunale.',
      },
      {
        q: 'Si mund te ndjek statusin e kerkeses time?',
        a: 'Te gjitha kerkesat tuaja shfaqen ne seksionin "Kerkesa". Statusi i seciles kerkese tregohet me ngjyre te ndryshme: E verdhe (Ne Pritje), Blu (Ne Shqyrtim), E gjelber (Aprovuar), E kuqe (Refuzuar).',
      },
      {
        q: 'A mund te anuloj nje kerkese?',
        a: 'Per momentin, kerkesat e doreuzuara nuk mund te anulohen. Nese keni bere gabim, kontaktoni mbeshtetjen per ndihme.',
      },
    ],
  },
  {
    title: 'Llogaria & Siguria',
    icon: 'shield-outline',
    questions: [
      {
        q: 'Si te ndryshoj fjalekalimin?',
        a: 'Shkoni tek Profili > Ndrysho Fjalekalimin. Futni fjalekalimin aktual dhe fjalekalimin e ri. Fjalekalimi duhet te kete te pakten 6 karaktere.',
      },
      {
        q: 'Kam harruar fjalekalimin, cfare te bej?',
        a: 'Ne ekranin e kyqjes, klikoni "Keni harruar fjalekalimin?". Futni emailin tuaj dhe do te merrni nje link per rivendosjen e fjalekalimit.',
      },
      {
        q: 'Si te ruaj te dhenat e mia?',
        a: 'Te dhenat tuaja jane te ruajtura ne menyre te sigurt. Mundemi t\'ju sigurojme se informacionet personale perdoren vetem per qellime komunale.',
      },
    ],
  },
  {
    title: 'Njoftimet',
    icon: 'notifications-outline',
    questions: [
      {
        q: 'Pse nuk marr njoftime?',
        a: 'Kontrolloni nese njoftimet jane te aktivizuara ne Profili > Njoftimet. Gjithashtu sigurohuni qe aplikacioni ka leje per njoftime ne cilesimet e pajisjes.',
      },
      {
        q: 'Si ti ndaloj njoftimet?',
        a: 'Shkoni tek Profili > Njoftimet dhe caktivizoni njoftimet qe nuk deshironi ti merrni.',
      },
    ],
  },
  {
    title: 'Probleme Teknike',
    icon: 'bug-outline',
    questions: [
      {
        q: 'Aplikacioni nuk funksionon si duhet',
        a: 'Provoni te ristartoni aplikacionin. Nese problemi vazhdon, sigurohuni qe keni versionin me te fundit te instaluar. Per ndihme te metejshme, kontaktoni mbeshtetjen.',
      },
      {
        q: 'Faqet nuk ngarkohen',
        a: 'Kontrolloni lidhjen tuaj me internetin. Nese lidhja eshte ne rregull por faqet nuk ngarkohen, provoni te dilni dhe te hyni perseri ne llogari.',
      },
    ],
  },
];

// Support contact info
const SUPPORT_INFO = {
  email: 'support@e-komuna.ks',
  phone: '+383 38 XXX XXX',
  hours: 'E Hene - E Premte, 08:00 - 16:00',
};

export default function HelpFAQScreen({ navigation }) {
  const [expandedSections, setExpandedSections] = useState({});
  const [expandedQuestions, setExpandedQuestions] = useState({});

  // Animations
  const headerProgress = useSharedValue(0);
  const contentProgress = useSharedValue(0);

  useEffect(() => {
    headerProgress.value = withDelay(100, withSpring(1, SPRING_CONFIGS.gentle));
    contentProgress.value = withDelay(200, withSpring(1, SPRING_CONFIGS.gentle));
  }, []);

  const headerAnimatedStyle = useAnimatedStyle(() => ({
    opacity: headerProgress.value,
    transform: [{ translateY: interpolate(headerProgress.value, [0, 1], [-20, 0]) }],
  }));

  const contentAnimatedStyle = useAnimatedStyle(() => ({
    opacity: contentProgress.value,
    transform: [{ translateY: interpolate(contentProgress.value, [0, 1], [20, 0]) }],
  }));

  const toggleSection = (sectionIndex) => {
    setExpandedSections((prev) => ({
      ...prev,
      [sectionIndex]: !prev[sectionIndex],
    }));
  };

  const toggleQuestion = (sectionIndex, questionIndex) => {
    const key = `${sectionIndex}-${questionIndex}`;
    setExpandedQuestions((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleEmailSupport = () => {
    Linking.openURL(`mailto:${SUPPORT_INFO.email}?subject=Ndihme nga e-Komuna`);
  };

  const handleCallSupport = () => {
    Linking.openURL(`tel:${SUPPORT_INFO.phone}`);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <Animated.View style={[styles.header, headerAnimatedStyle]}>
          <BackButton onPress={() => navigation.goBack()} />
          <View style={styles.headerContent}>
            <View style={styles.headerIcon}>
              <Ionicons name="help-circle" size={24} color={COLORS.accent} />
            </View>
            <View style={styles.headerText}>
              <Text variant="title">Ndihme & FAQ</Text>
              <Text variant="bodySmall" color={COLORS.neutral[500]}>
                Pyetjet me te shpeshta
              </Text>
            </View>
          </View>
        </Animated.View>

        <Animated.View style={contentAnimatedStyle}>
          {/* FAQ Sections */}
          {FAQ_SECTIONS.map((section, sectionIndex) => (
            <Animated.View
              key={sectionIndex}
              entering={FadeInDown.delay(sectionIndex * 50).duration(200)}
            >
              <FAQSection
                section={section}
                sectionIndex={sectionIndex}
                isExpanded={expandedSections[sectionIndex]}
                expandedQuestions={expandedQuestions}
                onToggleSection={() => toggleSection(sectionIndex)}
                onToggleQuestion={(qIndex) => toggleQuestion(sectionIndex, qIndex)}
              />
            </Animated.View>
          ))}

          {/* Support Contact */}
          <Text variant="label" color={COLORS.neutral[500]} style={styles.sectionLabel}>
            NA KONTAKTONI
          </Text>

          <Card variant="outlined" style={styles.supportCard}>
            <Pressable style={styles.supportItem} onPress={handleEmailSupport}>
              <View style={styles.supportIcon}>
                <Ionicons name="mail-outline" size={22} color={COLORS.accent} />
              </View>
              <View style={styles.supportContent}>
                <Text variant="body" weight="semibold">
                  Email
                </Text>
                <Text variant="bodySmall" color={COLORS.neutral[500]}>
                  {SUPPORT_INFO.email}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={COLORS.neutral[400]} />
            </Pressable>

            <View style={styles.divider} />

            <Pressable style={styles.supportItem} onPress={handleCallSupport}>
              <View style={styles.supportIcon}>
                <Ionicons name="call-outline" size={22} color={COLORS.accent} />
              </View>
              <View style={styles.supportContent}>
                <Text variant="body" weight="semibold">
                  Telefon
                </Text>
                <Text variant="bodySmall" color={COLORS.neutral[500]}>
                  {SUPPORT_INFO.phone}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={COLORS.neutral[400]} />
            </Pressable>

            <View style={styles.divider} />

            <View style={styles.supportItem}>
              <View style={styles.supportIcon}>
                <Ionicons name="time-outline" size={22} color={COLORS.accent} />
              </View>
              <View style={styles.supportContent}>
                <Text variant="body" weight="semibold">
                  Oret e Punes
                </Text>
                <Text variant="bodySmall" color={COLORS.neutral[500]}>
                  {SUPPORT_INFO.hours}
                </Text>
              </View>
            </View>
          </Card>
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}

// FAQ Section Component
function FAQSection({
  section,
  sectionIndex,
  isExpanded,
  expandedQuestions,
  onToggleSection,
  onToggleQuestion,
}) {
  const rotateValue = useSharedValue(0);

  useEffect(() => {
    rotateValue.value = withTiming(isExpanded ? 1 : 0, { duration: DURATIONS.normal });
  }, [isExpanded]);

  const chevronStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotateValue.value * 180}deg` }],
  }));

  return (
    <Card variant="outlined" style={styles.sectionCard}>
      {/* Section Header */}
      <Pressable style={styles.sectionHeader} onPress={onToggleSection}>
        <View style={styles.sectionIconContainer}>
          <Ionicons name={section.icon} size={22} color={COLORS.accent} />
        </View>
        <Text variant="body" weight="semibold" style={styles.sectionTitle}>
          {section.title}
        </Text>
        <Animated.View style={chevronStyle}>
          <Ionicons name="chevron-down" size={20} color={COLORS.neutral[500]} />
        </Animated.View>
      </Pressable>

      {/* Questions */}
      {isExpanded && (
        <View style={styles.questionsContainer}>
          {section.questions.map((item, qIndex) => {
            const key = `${sectionIndex}-${qIndex}`;
            const isQuestionExpanded = expandedQuestions[key];

            return (
              <QuestionItem
                key={qIndex}
                question={item.q}
                answer={item.a}
                isExpanded={isQuestionExpanded}
                onToggle={() => onToggleQuestion(qIndex)}
                isLast={qIndex === section.questions.length - 1}
              />
            );
          })}
        </View>
      )}
    </Card>
  );
}

// Question Item Component
function QuestionItem({ question, answer, isExpanded, onToggle, isLast }) {
  const rotateValue = useSharedValue(0);
  const heightValue = useSharedValue(0);

  useEffect(() => {
    rotateValue.value = withTiming(isExpanded ? 1 : 0, { duration: DURATIONS.normal });
    heightValue.value = withTiming(isExpanded ? 1 : 0, { duration: DURATIONS.normal });
  }, [isExpanded]);

  const chevronStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotateValue.value * 90}deg` }],
  }));

  return (
    <View style={[styles.questionItem, !isLast && styles.questionBorder]}>
      <Pressable style={styles.questionHeader} onPress={onToggle}>
        <Animated.View style={chevronStyle}>
          <Ionicons name="chevron-forward" size={16} color={COLORS.neutral[400]} />
        </Animated.View>
        <Text variant="body" color={COLORS.neutral[700]} style={styles.questionText}>
          {question}
        </Text>
      </Pressable>

      {isExpanded && (
        <View style={styles.answerContainer}>
          <Text variant="bodySmall" color={COLORS.neutral[600]} style={styles.answerText}>
            {answer}
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: SPACING[10],
  },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: LAYOUT.screenPadding,
    paddingTop: SPACING[2],
    paddingBottom: SPACING[3],
    gap: SPACING[3],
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

  // Section Card
  sectionCard: {
    marginHorizontal: LAYOUT.screenPadding,
    marginBottom: SPACING[3],
    padding: 0,
    overflow: 'hidden',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING[4],
    gap: SPACING[3],
  },
  sectionIconContainer: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.neutral[100],
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTitle: {
    flex: 1,
  },

  // Questions
  questionsContainer: {
    borderTopWidth: 1,
    borderTopColor: COLORS.divider,
    backgroundColor: COLORS.neutral[50],
  },
  questionItem: {
    paddingHorizontal: SPACING[4],
    paddingVertical: SPACING[3],
  },
  questionBorder: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.divider,
  },
  questionHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING[2],
  },
  questionText: {
    flex: 1,
    lineHeight: 22,
  },
  answerContainer: {
    marginTop: SPACING[2],
    marginLeft: SPACING[5],
    padding: SPACING[3],
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
  },
  answerText: {
    lineHeight: 20,
  },

  // Support Section
  sectionLabel: {
    marginHorizontal: LAYOUT.screenPadding,
    marginBottom: SPACING[3],
    marginTop: SPACING[4],
    letterSpacing: 0.5,
  },
  supportCard: {
    marginHorizontal: LAYOUT.screenPadding,
    padding: 0,
    overflow: 'hidden',
  },
  supportItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING[4],
    gap: SPACING[3],
  },
  supportIcon: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.neutral[100],
    alignItems: 'center',
    justifyContent: 'center',
  },
  supportContent: {
    flex: 1,
    gap: SPACING[1],
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.divider,
    marginHorizontal: SPACING[4],
  },
});
