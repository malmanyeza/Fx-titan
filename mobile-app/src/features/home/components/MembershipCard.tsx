import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { ShieldCheck, ArrowUpRight, Award } from 'lucide-react-native';
import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg';

import { useAuthStore } from '../../../store/useAuthStore';
import { GlassCard } from '../../../components/ui/GlassCard';
import { Colors } from '../../../constants/theme';

const SIZE = 80;
const STROKE_WIDTH = 4;
const RADIUS = (SIZE - STROKE_WIDTH) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const TOTAL_TRIAL_SECONDS = 72 * 60 * 60; 

export const MembershipCard: React.FC = () => {
  const router = useRouter();
  const { profile } = useAuthStore();

  const tierName = profile?.membership_tier?.name || 'Guest';
  const tierColor = profile?.membership_tier?.badge_color || '#94A3B8';
  const benefits = profile?.membership_tier?.benefits || ['Basic fundamental updates'];

  const isPremium = tierName === 'VIP' || tierName === 'VVIP';

  // Timer state for Guest members
  const [secondsLeft, setSecondsLeft] = useState(68 * 60 * 60 + 24 * 60 + 15);

  useEffect(() => {
    if (isPremium || tierName !== 'Guest') return;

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
  }, [isPremium, tierName]);

  const handleUpgradePress = () => {
    router.push('/verification');
  };

  // Time calculations
  const hours = Math.floor(secondsLeft / 3600);
  const minutes = Math.floor((secondsLeft % 3600) / 60);
  const seconds = secondsLeft % 60;

  const progressPercent = secondsLeft / TOTAL_TRIAL_SECONDS;
  const strokeDashoffset = CIRCUMFERENCE - progressPercent * CIRCUMFERENCE;

  const pad = (num: number) => String(num).padStart(2, '0');

  return (
    <View style={styles.container}>
      <GlassCard
        glow={isPremium}
        glowColor={tierColor}
        borderRadius={20}
        style={styles.card}
      >
        {/* TOP LAYER */}
        <View style={styles.header}>
          <View style={styles.tierNameContainer}>
            <Award size={20} color={tierColor} />
            <Text style={[styles.tierTitle, { color: tierColor }]}>
              {tierName.toUpperCase()} MEMBER
            </Text>
          </View>
          
          <Text style={styles.accountId}>
            UID: {profile?.id ? profile.id.substring(0, 8).toUpperCase() : 'TITAN-1'}
          </Text>
        </View>

        {/* MIDDLE LAYER - split into row if guest has timer */}
        {!isPremium && tierName === 'Guest' ? (
          <View style={styles.row}>
            {/* Left Column: Benefits */}
            <View style={styles.leftColumn}>
              <View style={styles.benefitsList}>
                {benefits.map((benefit, idx) => (
                  <View key={idx} style={styles.benefitItem}>
                    <ShieldCheck size={14} color="#10B981" />
                    <Text style={styles.benefitText}>{benefit}</Text>
                  </View>
                ))}
              </View>
            </View>

            {/* Right Column: Timer Ring */}
            <View style={styles.timerColumn}>
              <View style={styles.ringWrapper}>
                <Svg width={SIZE} height={SIZE} style={styles.svg}>
                  <Defs>
                    <LinearGradient id="cardRingGlow" x1="0%" y1="0%" x2="100%" y2="100%">
                      <Stop offset="0%" stopColor="#818CF8" />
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
                    stroke="url(#cardRingGlow)"
                    strokeWidth={STROKE_WIDTH}
                    strokeDasharray={CIRCUMFERENCE}
                    strokeDashoffset={strokeDashoffset}
                    strokeLinecap="round"
                    fill="transparent"
                    transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}
                  />
                </Svg>

                <View style={styles.timerTextContainer}>
                  <Text style={styles.timerTitle}>TRIAL</Text>
                  <Text style={styles.timerCountdown}>
                    {pad(hours)}:{pad(minutes)}:{pad(seconds)}
                  </Text>
                  <Text style={styles.timerSub}>REMAINING</Text>
                </View>
              </View>
            </View>
          </View>
        ) : (
          /* Normal Benefits Info */
          <View style={styles.benefitsList}>
            {benefits.map((benefit, idx) => (
              <View key={idx} style={styles.benefitItem}>
                <ShieldCheck size={14} color={isPremium ? Colors.dark.gold : '#10B981'} />
                <Text style={styles.benefitText}>{benefit}</Text>
              </View>
            ))}
          </View>
        )}

        {/* ACTIONS BAR */}
        {!isPremium && (
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={handleUpgradePress}
            style={styles.upgradeBtn}
          >
            <Text style={styles.upgradeText}>Apply for VIP Verification</Text>
            <ArrowUpRight size={16} color="#08111F" />
          </TouchableOpacity>
        )}
      </GlassCard>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 24,
    marginTop: 28,
    marginBottom: 16,
  },
  card: {
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.05)',
    paddingBottom: 12,
    marginBottom: 12,
  },
  tierNameContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  tierTitle: {
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 1,
  },
  accountId: {
    color: '#64748B',
    fontSize: 11,
    fontWeight: '600',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  leftColumn: {
    flex: 1,
  },
  timerColumn: {
    width: SIZE,
    height: SIZE,
    alignItems: 'center',
    justifyContent: 'center',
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
  timerTextContainer: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 2,
  },
  timerTitle: {
    color: '#64748B',
    fontSize: 7,
    fontWeight: '800',
    letterSpacing: 1,
  },
  timerCountdown: {
    color: '#ffffff',
    fontSize: 10,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
    marginTop: 1,
  },
  timerSub: {
    color: Colors.dark.gold,
    fontSize: 7,
    fontWeight: '700',
    letterSpacing: 0.5,
    marginTop: 1,
  },
  benefitsList: {
    gap: 8,
  },
  benefitItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  benefitText: {
    color: '#E2E8F0',
    fontSize: 13,
    fontWeight: '500',
  },
  upgradeBtn: {
    marginTop: 16,
    height: 40,
    backgroundColor: Colors.dark.gold,
    borderRadius: 8,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
  },
  upgradeText: {
    color: '#08111F',
    fontWeight: '700',
    fontSize: 13,
  },
});
