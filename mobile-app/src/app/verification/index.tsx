import React from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { ChevronLeft, Award, ShieldCheck, Flame, ArrowRight } from 'lucide-react-native';

import { RadialGlowBackground } from '../../components/ui/RadialGlowBackground';
import { GlassCard } from '../../components/ui/GlassCard';
import { CustomButton } from '../../components/ui/CustomButton';
import { Colors } from '../../constants/theme';

export default function VerificationLanding() {
  const router = useRouter();

  return (
    <RadialGlowBackground showGoldGlow>
      <View style={styles.container}>
        
        {/* HEADER */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn} activeOpacity={0.7}>
            <ChevronLeft size={24} color="#ffffff" />
            <Text style={styles.backText}>Profile</Text>
          </TouchableOpacity>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          {/* LOGO SHIELD */}
          <View style={styles.branding}>
            <Award size={44} color={Colors.dark.gold} style={styles.badgeIcon} />
            <Text style={styles.title}>TITAN VERIFICATION</Text>
            <Text style={styles.subtitle}>Unlock institutional intelligence levels</Text>
          </View>

          {/* VIP UPGRADE CARD */}
          <GlassCard style={styles.tierCard} glow glowColor={Colors.dark.gold} borderRadius={20}>
            <View style={styles.tierHeader}>
              <Text style={[styles.tierTitle, { color: Colors.dark.gold }]}>VIP MEMBER</Text>
              <Text style={styles.tierSub}>For active retail accounts</Text>
            </View>
            
            <View style={styles.perks}>
              <View style={styles.perkRow}>
                <ShieldCheck size={16} color={Colors.dark.gold} />
                <Text style={styles.perkText}>Weekly Commitments of Traders (COT) report tables</Text>
              </View>

              <View style={styles.perkRow}>
                <ShieldCheck size={16} color={Colors.dark.gold} />
                <Text style={styles.perkText}>Access to Titan Academy masterclass chapters</Text>
              </View>

              <View style={styles.perkRow}>
                <ShieldCheck size={16} color={Colors.dark.gold} />
                <Text style={styles.perkText}>Exclusive PDF Library downloads</Text>
              </View>
            </View>
          </GlassCard>

          {/* VVIP UPGRADE CARD */}
          <GlassCard style={styles.tierCard} glow glowColor="#F59E0B" borderRadius={20}>
            <View style={styles.tierHeader}>
              <Text style={[styles.tierTitle, { color: '#F59E0B' }]}>VVIP EXCLUSIVE</Text>
              <Text style={styles.tierSub}>For institutional and high-volume traders</Text>
            </View>
            
            <View style={styles.perks}>
              <View style={styles.perkRow}>
                <Flame size={16} color="#F59E0B" />
                <Text style={styles.perkText}>Real-time Bloomberg-style signal indicators</Text>
              </View>

              <View style={styles.perkRow}>
                <Flame size={16} color="#F59E0B" />
                <Text style={styles.perkText}>Private vector scanner alerts (Gold & Stock indices)</Text>
              </View>

              <View style={styles.perkRow}>
                <Flame size={16} color="#F59E0B" />
                <Text style={styles.perkText}>Direct VVIP support & chat channels</Text>
              </View>
            </View>
          </GlassCard>

          {/* APPLICATION INFO */}
          <View style={styles.infoBox}>
            <Text style={styles.infoTitle}>Verification Requirements</Text>
            <Text style={styles.infoDesc}>
              To qualify, you must submit screenshots of your live trading account dashboard showing active volume metrics (Broker name, Live status, active balance).
            </Text>
          </View>

          <CustomButton
            title="Start Upgrade Application"
            variant="gold"
            onPress={() => router.push('/verification/upload')}
            style={styles.actionBtn}
          />
        </ScrollView>

      </View>
    </RadialGlowBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 50,
  },
  header: {
    paddingHorizontal: 24,
    marginBottom: 10,
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  backText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingBottom: 40,
    gap: 20,
  },
  branding: {
    alignItems: 'center',
    marginVertical: 12,
  },
  badgeIcon: {
    marginBottom: 8,
    shadowColor: Colors.dark.gold,
    shadowOpacity: 0.5,
    shadowRadius: 10,
  },
  title: {
    color: '#ffffff',
    fontSize: 22,
    fontWeight: '900',
    letterSpacing: 1,
  },
  subtitle: {
    color: '#64748B',
    fontSize: 13,
    fontWeight: '500',
    marginTop: 2,
  },
  tierCard: {
    padding: 16,
  },
  tierHeader: {
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.05)',
    paddingBottom: 10,
    marginBottom: 12,
  },
  tierTitle: {
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 1,
  },
  tierSub: {
    color: '#64748B',
    fontSize: 11,
    fontWeight: '600',
    marginTop: 2,
  },
  perks: {
    gap: 10,
  },
  perkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  perkText: {
    color: '#E2E8F0',
    fontSize: 12,
    fontWeight: '500',
    flex: 1,
  },
  infoBox: {
    backgroundColor: 'rgba(16, 30, 56, 0.35)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.04)',
    padding: 12,
    borderRadius: 12,
    gap: 4,
  },
  infoTitle: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
  },
  infoDesc: {
    color: '#94A3B8',
    fontSize: 11,
    lineHeight: 16,
  },
  actionBtn: {
    marginTop: 8,
  },
});
