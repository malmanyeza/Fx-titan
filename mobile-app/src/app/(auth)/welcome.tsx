import React from 'react';
import { StyleSheet, Text, View, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { Shield, TrendingUp, Cpu } from 'lucide-react-native';
import { RadialGlowBackground } from '../../components/ui/RadialGlowBackground';
import { GlassCard } from '../../components/ui/GlassCard';
import { CustomButton } from '../../components/ui/CustomButton';
import { Colors } from '../../constants/theme';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

export default function WelcomeScreen() {
  const router = useRouter();

  return (
    <RadialGlowBackground showGoldGlow>
      <View style={styles.container}>
        {/* FX TITAN BRANDING HERO */}
        <View style={styles.heroSection}>
          <View style={styles.logoWrapper}>
            <Text style={styles.logoText}>FX</Text>
            <View style={styles.logoDivider} />
            <Text style={[styles.logoText, { color: Colors.dark.gold }]}>TITAN</Text>
          </View>
          <Text style={styles.tagline}>THE TRADER COMMAND CENTER</Text>
          <Text style={styles.description}>
            Macro intelligence, institutional retail sentiment, COT data, and advanced learning tracks.
          </Text>
        </View>

        {/* FEATURES OVERVIEW */}
        <View style={styles.featuresList}>
          <View style={styles.featureItem}>
            <View style={styles.featureIconContainer}>
              <Cpu size={20} color={Colors.dark.secondary} />
            </View>
            <View>
              <Text style={styles.featureTitle}>Bloomberg-Style intelligence</Text>
              <Text style={styles.featureDesc}>Real-time economic indicators & surprise tracking</Text>
            </View>
          </View>

          <View style={styles.featureItem}>
            <View style={styles.featureIconContainer}>
              <TrendingUp size={20} color={Colors.dark.gold} />
            </View>
            <View>
              <Text style={styles.featureTitle}>COT & Sentiment Analytics</Text>
              <Text style={styles.featureDesc}>Track retail and institutional net positions weekly</Text>
            </View>
          </View>

          <View style={styles.featureItem}>
            <View style={styles.featureIconContainer}>
              <Shield size={20} color={Colors.dark.success} />
            </View>
            <View>
              <Text style={styles.featureTitle}>VIP Trading Academy</Text>
              <Text style={styles.featureDesc}>Professional video guides and resources library</Text>
            </View>
          </View>
        </View>

        {/* GLASS CARD ACTIONS */}
        <GlassCard style={styles.actionsCard} borderRadius={24}>
          <CustomButton
            title="Access Command Center"
            variant="primary"
            onPress={() => router.push('/(auth)/login')}
            style={styles.actionBtn}
          />
          <CustomButton
            title="Register Titan Account"
            variant="secondary"
            onPress={() => router.push('/(auth)/register')}
            style={styles.actionBtn}
          />
        </GlassCard>
      </View>
    </RadialGlowBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: SCREEN_HEIGHT * 0.1,
    paddingBottom: 40,
    justifyContent: 'space-between',
  },
  heroSection: {
    alignItems: 'center',
  },
  logoWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 8,
  },
  logoText: {
    fontSize: 42,
    fontWeight: '900',
    color: '#ffffff',
    letterSpacing: 2,
  },
  logoDivider: {
    width: 2,
    height: 36,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  tagline: {
    fontSize: 13,
    fontWeight: '800',
    color: Colors.dark.gold,
    letterSpacing: 4,
    marginBottom: 16,
  },
  description: {
    fontSize: 15,
    color: '#94A3B8',
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: 16,
  },
  featuresList: {
    gap: 20,
    marginVertical: 20,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  featureIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: 'rgba(16, 30, 56, 0.5)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  featureTitle: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  featureDesc: {
    color: '#64748B',
    fontSize: 13,
  },
  actionsCard: {
    alignSelf: 'stretch',
    gap: 12,
    paddingVertical: 20,
  },
  actionBtn: {
    alignSelf: 'stretch',
  },
});
