import { useState, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  useWindowDimensions,
  type ViewToken,
} from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '@/components/ui/button';
import { useAppStore } from '@/store/useAppStore';
import { Colors, Typography, Spacing } from '@/lib/theme';

const auraLogo = require('@/assets/aura-logo.png');

interface OnboardingSlide {
  id: string;
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  description: string;
}

const slides: OnboardingSlide[] = [
  {
    id: '1',
    icon: 'sparkles',
    title: 'Intelligence artificielle\nau service de votre PME',
    description:
      'AURA OS centralise tous vos processus métier grâce à des agents IA spécialisés qui travaillent pour vous 24h/24.',
  },
  {
    id: '2',
    icon: 'hardware-chip-outline',
    title: 'Des agents IA\nqui automatisent tout',
    description:
      'Comptabilité, marketing, support client — chaque agent maîtrise son domaine et collabore avec les autres.',
  },
  {
    id: '3',
    icon: 'analytics-outline',
    title: 'Prenez de meilleures\ndécisions, plus vite',
    description:
      "Tableaux de bord intelligents, rapports en temps réel et recommandations personnalisées pour piloter votre croissance.",
  },
];

export default function OnboardingScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [currentIndex, setCurrentIndex] = useState(0);
  const setOnboardingComplete = useAppStore((s) => s.setOnboardingComplete);
  const flatListRef = useRef<FlatList>(null);

  const onViewableItemsChanged = useCallback(
    ({ viewableItems }: { viewableItems: ViewToken[] }) => {
      if (viewableItems.length > 0 && viewableItems[0].index !== null) {
        setCurrentIndex(viewableItems[0].index);
      }
    },
    []
  );

  const viewabilityConfig = useRef({ viewAreaCoveragePercentThreshold: 50 }).current;

  const handleNext = useCallback(() => {
    if (currentIndex < slides.length - 1) {
      flatListRef.current?.scrollToIndex({ index: currentIndex + 1 });
    } else {
      setOnboardingComplete(true);
      router.replace('/(auth)/login');
    }
  }, [currentIndex, router, setOnboardingComplete]);

  const handleSkip = useCallback(() => {
    setOnboardingComplete(true);
    router.replace('/(auth)/login');
  }, [router, setOnboardingComplete]);

  const renderSlide = useCallback(
    ({ item, index }: { item: OnboardingSlide; index: number }) => (
      <View style={[styles.slide, { width }]}>
        <View style={styles.iconContainer}>
          <View style={styles.iconGlow} />
          {index === 0 ? (
            <Image
              source={auraLogo}
              style={styles.brandLogo}
              contentFit="contain"
            />
          ) : (
            <View style={styles.iconCircle}>
              <Ionicons name={item.icon} size={48} color={Colors.primaryLight} />
            </View>
          )}
        </View>
        <Text style={styles.slideTitle}>{item.title}</Text>
        <Text style={styles.slideDescription}>{item.description}</Text>
      </View>
    ),
    [width]
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      {/* Skip button */}
      <View style={styles.header}>
        <Button title="Passer" onPress={handleSkip} variant="ghost" size="sm" />
      </View>

      {/* Slides */}
      <FlatList
        ref={flatListRef}
        data={slides}
        renderItem={renderSlide}
        keyExtractor={(item) => item.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
        style={{ flexGrow: 0 }}
      />

      {/* Pagination & Button */}
      <View style={styles.footer}>
        <View style={styles.pagination}>
          {slides.map((_, index) => (
            <View
              key={index}
              style={[
                styles.dot,
                index === currentIndex ? styles.dotActive : styles.dotInactive,
              ]}
            />
          ))}
        </View>
        <Button
          title={currentIndex === slides.length - 1 ? 'Commencer' : 'Suivant'}
          onPress={handleNext}
          size="lg"
          style={styles.nextButton}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    alignItems: 'flex-end',
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.md,
  },
  slide: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing['4xl'],
    gap: Spacing['2xl'],
  },
  iconContainer: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xl,
  },
  iconGlow: {
    position: 'absolute',
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: Colors.primary,
    opacity: 0.1,
  },
  iconCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: Colors.surface,
    borderWidth: 1.5,
    borderColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandLogo: {
    width: 150,
    height: 150,
  },
  slideTitle: {
    ...Typography.title,
    color: Colors.textPrimary,
    textAlign: 'center',
  },
  slideDescription: {
    ...Typography.body,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
  },
  footer: {
    paddingHorizontal: Spacing['2xl'],
    paddingBottom: Spacing['3xl'],
    gap: Spacing['2xl'],
    alignItems: 'center',
  },
  pagination: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  dot: {
    height: 8,
    borderRadius: 4,
  },
  dotActive: {
    width: 24,
    backgroundColor: Colors.primary,
  },
  dotInactive: {
    width: 8,
    backgroundColor: Colors.borderLight,
  },
  nextButton: {
    width: '100%',
  },
});
