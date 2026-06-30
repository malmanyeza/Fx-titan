import React, { useState, useEffect } from 'react';
import { StyleSheet, ScrollView, View, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, runOnJS } from 'react-native-reanimated';

import { RadialGlowBackground } from '../../components/ui/RadialGlowBackground';
import { WelcomeHeader } from '../../features/home/components/WelcomeHeader';
import { MembershipCard } from '../../features/home/components/MembershipCard';
import { CircularCommandCenter } from '../../features/home/components/CircularCommandCenter';
import { BottomTabInset } from '../../constants/theme';
import { useAuthStore } from '../../store/useAuthStore';
import { AnimatedSplashScreen } from '../../components/ui/AnimatedSplashScreen';

export default function HomeScreen() {
  const { dashboardLaunched, setDashboardLaunched } = useAuthStore();
  // Sync the home screen background glow color with the active carousel card
  const [activeGlowColor, setActiveGlowColor] = useState('#3B82F6'); // Academy blue by default
  const [isReady, setIsReady] = useState(false);
  const [splashRemoved, setSplashRemoved] = useState(dashboardLaunched);

  const splashOpacity = useSharedValue(1);

  useEffect(() => {
    if (!dashboardLaunched) {
      // 2500ms of hovering/idling to showcase the premium engine flame animations
      const timer = setTimeout(() => {
        setIsReady(true);
      }, 2500);
      return () => clearTimeout(timer);
    }
  }, [dashboardLaunched]);

  const handleSplashComplete = () => {
    // Fade out the splash screen overlay smoothly over 600ms
    splashOpacity.value = withTiming(0, { duration: 600 }, (finished) => {
      if (finished) {
        runOnJS(setSplashRemoved)(true);
        runOnJS(setDashboardLaunched)(true);
      }
    });
  };

  const animatedSplashStyle = useAnimatedStyle(() => ({
    opacity: splashOpacity.value,
  }));

  return (
    <View style={styles.rootContainer}>
      {/* 1. Actual Dashboard Screen (rendered underneath during the fade transition) */}
      {(dashboardLaunched || !splashRemoved) && (
        <View style={StyleSheet.absoluteFillObject}>
          <RadialGlowBackground glowColor={activeGlowColor}>
            <SafeAreaView style={styles.safeArea} edges={['top']}>
              <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
              >
                {/* 1. Header greeting & Notification Alerts */}
                <WelcomeHeader />

                {/* 2. active membership info tier card */}
                <MembershipCard />

                {/* 3. Circular Command Center dial */}
                <CircularCommandCenter onActiveCardChange={(card) => setActiveGlowColor(card.color)} />
              </ScrollView>
            </SafeAreaView>
          </RadialGlowBackground>
        </View>
      )}

      {/* 2. Rocket Splash Screen Overlay */}
      {!splashRemoved && (
        <Animated.View style={[StyleSheet.absoluteFillObject, animatedSplashStyle]}>
          <AnimatedSplashScreen
            isReady={isReady}
            onComplete={handleSplashComplete}
          />
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  rootContainer: {
    flex: 1,
    backgroundColor: '#08111F',
  },
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: BottomTabInset + 40,
  },
});
