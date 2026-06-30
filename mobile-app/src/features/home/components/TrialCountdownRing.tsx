import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg';

import { Colors } from '../../../constants/theme';
import { GlassCard } from '../../../components/ui/GlassCard';

const SIZE = 140;
const STROKE_WIDTH = 6;
const RADIUS = (SIZE - STROKE_WIDTH) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

// 72 hours trial in seconds
const TOTAL_TRIAL_SECONDS = 72 * 60 * 60; 

export const TrialCountdownRing: React.FC = () => {
  // Mock starting state: 68 hours, 24 minutes, 15 seconds remaining
  const [secondsLeft, setSecondsLeft] = useState(68 * 60 * 60 + 24 * 60 + 15);

  useEffect(() => {
    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 0) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // Calculate format
  const hours = Math.floor(secondsLeft / 3600);
  const minutes = Math.floor((secondsLeft % 3600) / 60);
  const seconds = secondsLeft % 60;

  // Calculate progress percent
  const progressPercent = secondsLeft / TOTAL_TRIAL_SECONDS;
  const strokeDashoffset = CIRCUMFERENCE - progressPercent * CIRCUMFERENCE;

  const pad = (num: number) => String(num).padStart(2, '0');

  return (
    <View style={styles.container}>
      {/* BACKGROUND RING SYSTEM */}
      <View style={styles.ringWrapper}>
        <Svg width={SIZE} height={SIZE} style={styles.svg}>
          <Defs>
            <LinearGradient id="ringGlow" x1="0%" y1="0%" x2="100%" y2="100%">
              <Stop offset="0%" stopColor={Colors.dark.secondary} />
              <Stop offset="50%" stopColor="#818CF8" />
              <Stop offset="100%" stopColor={Colors.dark.gold} />
            </LinearGradient>
          </Defs>

          {/* Underlay Track */}
          <Circle
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={RADIUS}
            stroke="rgba(255,255,255,0.03)"
            strokeWidth={STROKE_WIDTH}
            fill="transparent"
          />

          {/* Animated Active Track */}
          <Circle
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={RADIUS}
            stroke="url(#ringGlow)"
            strokeWidth={STROKE_WIDTH}
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            fill="transparent"
            transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}
          />
        </Svg>

        {/* INNER GLASS DETAILS */}
        <GlassCard
          borderRadius={SIZE / 2}
          style={styles.innerCard}
          intensity={12}
        >
          <View style={styles.textContainer}>
            <Text style={styles.title}>TRIAL STATUS</Text>
            <Text style={styles.countdown}>
              {pad(hours)}:{pad(minutes)}:{pad(seconds)}
            </Text>
            <Text style={styles.subtitle}>HOURS REMAINING</Text>
          </View>
        </GlassCard>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 12,
  },
  ringWrapper: {
    width: SIZE,
    height: SIZE,
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  svg: {
    position: 'absolute',
    top: 0,
    left: 0,
    zIndex: 1,
  },
  innerCard: {
    width: SIZE - STROKE_WIDTH * 2.5,
    height: SIZE - STROKE_WIDTH * 2.5,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 0,
    zIndex: 2,
  },
  textContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 4,
  },
  title: {
    color: '#64748B',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.5,
    marginBottom: 4,
  },
  countdown: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: 0.5,
    fontVariant: ['tabular-nums'],
    textShadowColor: 'rgba(255,255,255,0.15)',
    textShadowRadius: 4,
  },
  subtitle: {
    color: Colors.dark.gold,
    fontSize: 8,
    fontWeight: '700',
    letterSpacing: 1,
    marginTop: 4,
  },
});
