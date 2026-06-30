import React, { useEffect } from 'react';
import { StyleSheet, View, Text, Dimensions, ActivityIndicator } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSequence,
  withSpring,
  runOnJS,
  Easing,
  interpolate,
} from 'react-native-reanimated';
import { Rocket } from 'lucide-react-native';
import { RadialGlowBackground } from './RadialGlowBackground';
import { Colors } from '../../constants/theme';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// 1. Starfield Particle component for parallax space flight effect
const Star = ({ delay, duration, startX, size }: { delay: number; duration: number; startX: number; size: number }) => {
  const y = useSharedValue(-20);
  const opacity = useSharedValue(0.2);

  useEffect(() => {
    // Stagger start time using timeout
    const timeout = setTimeout(() => {
      opacity.value = withTiming(0.8, { duration: 300 });
      y.value = withRepeat(
        withSequence(
          withTiming(-20, { duration: 0 }),
          withTiming(SCREEN_HEIGHT + 20, {
            duration,
            easing: Easing.linear,
          })
        ),
        -1,
        false
      );
    }, delay);

    return () => clearTimeout(timeout);
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: y.value }],
    opacity: opacity.value,
    left: startX,
  }));

  return (
    <Animated.View
      style={[
        styles.star,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
        },
        animatedStyle,
      ]}
    />
  );
};

interface AnimatedSplashScreenProps {
  isReady: boolean;
  onComplete: () => void;
}

export const AnimatedSplashScreen: React.FC<AnimatedSplashScreenProps> = ({ isReady, onComplete }) => {
  const rocketY = useSharedValue(0);
  const rocketScaleY = useSharedValue(1);
  const rocketScaleX = useSharedValue(1);
  const flameScaleY = useSharedValue(0.7);
  const flameFlicker = useSharedValue(1);

  // Setup stars coordinates
  const stars = [
    { delay: 0, duration: 1800, startX: SCREEN_WIDTH * 0.1, size: 2 },
    { delay: 300, duration: 2500, startX: SCREEN_WIDTH * 0.25, size: 1.5 },
    { delay: 600, duration: 1500, startX: SCREEN_WIDTH * 0.4, size: 3 },
    { delay: 200, duration: 2200, startX: SCREEN_WIDTH * 0.55, size: 1 },
    { delay: 800, duration: 1900, startX: SCREEN_WIDTH * 0.7, size: 2.5 },
    { delay: 400, duration: 2700, startX: SCREEN_WIDTH * 0.85, size: 1.5 },
    { delay: 900, duration: 1600, startX: SCREEN_WIDTH * 0.92, size: 2 },
    { delay: 100, duration: 2400, startX: SCREEN_WIDTH * 0.18, size: 1 },
    { delay: 500, duration: 2100, startX: SCREEN_WIDTH * 0.62, size: 2 },
    { delay: 700, duration: 1400, startX: SCREEN_WIDTH * 0.78, size: 3 },
  ];

  // Idle hover & flame flicker animations
  useEffect(() => {
    if (!isReady) {
      // Gentle hover up & down
      rocketY.value = withRepeat(
        withTiming(-12, { duration: 1500, easing: Easing.inOut(Easing.ease) }),
        -1,
        true
      );
      
      // Base engine flicker
      flameFlicker.value = withRepeat(
        withTiming(1.3, { duration: 70 }),
        -1,
        true
      );
    }
  }, [isReady]);

  // Launch animation trigger
  useEffect(() => {
    if (isReady) {
      // 1. Boost engine thrusters (flame scale)
      flameScaleY.value = withSpring(2.5, { damping: 8, stiffness: 100 });
      
      // 2. Launch sequence
      rocketY.value = withSequence(
        // Recoil squish before takeoff (slower, more anticipation)
        withTiming(15, { duration: 250, easing: Easing.ease }),
        // Blast off to space! (slower, more dramatic flight)
        withTiming(-SCREEN_HEIGHT - 150, {
          duration: 1500,
          easing: Easing.bezier(0.25, 0.1, 0.25, 1.2), // Rocket acceleration easing
        }, () => {
          // Finished launch, trigger layout swap
          runOnJS(onComplete)();
        })
      );

      // Rocket stretch distortion under high velocity (aligned with new launch timing)
      rocketScaleY.value = withSequence(
        withTiming(0.85, { duration: 250 }), // Squish
        withTiming(1.25, { duration: 600 }), // Stretch
        withTiming(1.0, { duration: 900 })
      );
      rocketScaleX.value = withSequence(
        withTiming(1.15, { duration: 250 }), // Bulge
        withTiming(0.85, { duration: 600 }), // Narrow
        withTiming(1.0, { duration: 900 })
      );
    }
  }, [isReady]);

  // Animated styles
  const animatedRocketStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: rocketY.value },
      { scaleX: rocketScaleX.value },
      { scaleY: rocketScaleY.value },
    ],
  }));

  const animatedFlameStyle = useAnimatedStyle(() => {
    // In idle, scale fluctuates rapidly; in launch, it scales way out
    const finalScaleY = isReady ? flameScaleY.value : flameFlicker.value;
    return {
      transform: [
        { scaleY: finalScaleY },
        { scaleX: isReady ? 1.4 : interpolate(flameFlicker.value, [1, 1.3], [1, 0.9]) },
      ],
      opacity: isReady ? 1.0 : interpolate(flameFlicker.value, [1, 1.3], [0.75, 1.0]),
    };
  });

  return (
    <RadialGlowBackground showGoldGlow>
      <View style={styles.container}>
        {/* Starfield Particles */}
        {stars.map((star, idx) => (
          <Star
            key={idx}
            delay={star.delay}
            duration={star.duration}
            startX={star.startX}
            size={star.size}
          />
        ))}

        {/* Branding header */}
        <View style={styles.header}>
          <Text style={styles.logoPart1}>FX</Text>
          <View style={styles.divider} />
          <Text style={styles.logoPart2}>TITAN</Text>
        </View>

        {/* Animated Rocket Group */}
        <View style={styles.stage}>
          <Animated.View style={[styles.rocketGroup, animatedRocketStyle]}>
            {/* Jet Fire Flames (Blue / Cyan / White Core) */}
            <Animated.View style={[styles.flameContainer, animatedFlameStyle]}>
              <View style={styles.flameOuter} />
              <View style={styles.flameInner} />
              <View style={styles.flameCore} />
            </Animated.View>

            {/* Rocket body */}
            <View style={styles.rocketHull}>
              <Rocket size={95} color="#FFFFFF" style={styles.rocketIcon} />
            </View>
          </Animated.View>
        </View>

        {/* Loading text / action spinner */}
        <View style={styles.footer}>
          {!isReady && (
            <>
              <ActivityIndicator size="small" color={Colors.dark.secondary} style={styles.spinner} />
              <Text style={styles.loadingText}>IGNITING COMMAND ENGINES...</Text>
            </>
          )}
        </View>
      </View>
    </RadialGlowBackground>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 80,
    position: 'relative',
  },
  star: {
    position: 'absolute',
    backgroundColor: '#FFFFFF',
    zIndex: 0,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    zIndex: 2,
  },
  logoPart1: {
    fontSize: 32,
    fontWeight: '900',
    color: '#ffffff',
    letterSpacing: 2,
  },
  logoPart2: {
    fontSize: 32,
    fontWeight: '900',
    color: Colors.dark.gold,
    letterSpacing: 2,
  },
  divider: {
    width: 2,
    height: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  stage: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'center',
    width: '100%',
    zIndex: 2,
    paddingBottom: 40, // Space above the loading status text/spinner
  },
  rocketGroup: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    height: 200,
    width: 130,
  },
  rocketHull: {
    transform: [{ rotate: '-45deg' }], // Standard Lucide Rocket points top-right; we rotate to point straight up
    zIndex: 2,
  },
  rocketIcon: {
    shadowColor: Colors.dark.secondary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
  },
  flameContainer: {
    position: 'absolute',
    bottom: 30, // Aligned with the larger rotated nozzle
    alignItems: 'center',
    width: 40,
    height: 70,
    zIndex: 1,
    transformOrigin: 'top center', // Scale downwards from nozzle
  },
  flameOuter: {
    position: 'absolute',
    top: 0,
    width: 32,
    height: 56,
    backgroundColor: 'rgba(37, 99, 235, 0.75)', // Deep Blue Flame
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
    shadowColor: '#2563EB',
    shadowOpacity: 0.8,
    shadowRadius: 10,
    elevation: 5,
  },
  flameInner: {
    position: 'absolute',
    top: 0,
    width: 22,
    height: 38,
    backgroundColor: 'rgba(6, 182, 212, 0.9)', // Cyan thrust core
    borderBottomLeftRadius: 11,
    borderBottomRightRadius: 11,
    borderTopLeftRadius: 3,
    borderTopRightRadius: 3,
  },
  flameCore: {
    position: 'absolute',
    top: 0,
    width: 10,
    height: 22,
    backgroundColor: '#FFFFFF', // High-temp white core
    borderBottomLeftRadius: 5,
    borderBottomRightRadius: 5,
  },
  footer: {
    alignItems: 'center',
    height: 60,
    justifyContent: 'center',
    zIndex: 2,
  },
  spinner: {
    marginBottom: 12,
  },
  loadingText: {
    color: '#64748B',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 3,
  },
});
