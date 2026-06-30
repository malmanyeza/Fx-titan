import React from 'react';
import { StyleSheet, Text, View, ScrollView, Image, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Shield, Settings, ChevronRight, LogOut, Award, CheckCircle2, Clock, UploadCloud, BellRing, ChevronLeft } from 'lucide-react-native';
import { useRouter } from 'expo-router';

import { RadialGlowBackground } from '../../components/ui/RadialGlowBackground';
import { GlassCard } from '../../components/ui/GlassCard';
import { Colors, BottomTabInset } from '../../constants/theme';
import { useAuthStore } from '../../store/useAuthStore';

export default function ProfileScreen() {
  const router = useRouter();
  const { profile, signOut } = useAuthStore();

  const handleSignOut = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to exit the Titan Command Center?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: async () => {
            await signOut();
            router.replace('/(auth)/welcome');
          },
        },
      ]
    );
  };

  const name = profile?.name || 'Titan Trader';
  const email = profile?.email || 'trader@titan.com';
  const status = profile?.verification_status || 'unverified';
  const tierName = profile?.membership_tier?.name || 'Guest';
  const tierColor = profile?.membership_tier?.badge_color || '#94A3B8';

  const getStatusText = (stat: string) => {
    switch (stat) {
      case 'pending_vip': return 'VIP Request Pending';
      case 'pending_vvip': return 'VVIP Request Pending';
      case 'vip': return 'VIP Approved';
      case 'vvip': return 'VVIP Approved';
      case 'rejected': return 'Application Rejected';
      default: return 'Standard (Unverified)';
    }
  };

  const isPremium = tierName === 'VIP' || tierName === 'VVIP';

  return (
    <RadialGlowBackground>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        {/* HEADER BAR */}
        <View style={styles.header}>
          <View style={styles.headerLeftRow}>
            <TouchableOpacity
              onPress={() => router.back()}
              style={styles.backBtn}
              activeOpacity={0.7}
            >
              <ChevronLeft size={20} color="#ffffff" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>COMMAND PROFILE</Text>
          </View>
          <TouchableOpacity style={styles.settingsBtn} activeOpacity={0.7}>
            <Settings size={20} color="#ffffff" />
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {/* PROFILE CARD */}
          <GlassCard style={styles.profileCard} borderRadius={24} glow={isPremium} glowColor={tierColor}>
            <View style={styles.profileDetailsRow}>
              <View style={[styles.avatarWrapper, isPremium && { borderColor: tierColor }]}>
                {profile?.profile_image_url ? (
                  <Image source={{ uri: profile.profile_image_url }} style={styles.avatar} />
                ) : (
                  <View style={styles.initialsContainer}>
                    <Text style={styles.initialsText}>
                      {name.split(' ').map((n) => n[0]).join('').substring(0, 2).toUpperCase()}
                    </Text>
                  </View>
                )}
              </View>
              
              <View style={styles.profileMeta}>
                <Text style={styles.name}>{name}</Text>
                <Text style={styles.email}>{email}</Text>
                
                <View style={[styles.tierBadge, { borderColor: tierColor }]}>
                  <Award size={12} color={tierColor} />
                  <Text style={[styles.tierBadgeText, { color: tierColor }]}>{tierName.toUpperCase()}</Text>
                </View>
              </View>
            </View>

            {/* Quick stats divider */}
            <View style={styles.statsDivider} />

            {/* Stats row */}
            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Clock size={16} color={Colors.dark.secondary} />
                <Text style={styles.statVal}>4.2h</Text>
                <Text style={styles.statLabel}>Watch Time</Text>
              </View>

              <View style={styles.statItem}>
                <UploadCloud size={16} color={Colors.dark.gold} />
                <Text style={styles.statVal}>2 files</Text>
                <Text style={styles.statLabel}>Documents</Text>
              </View>

              <View style={styles.statItem}>
                <BellRing size={16} color={Colors.dark.success} />
                <Text style={styles.statVal}>Active</Text>
                <Text style={styles.statLabel}>Alerts</Text>
              </View>
            </View>
          </GlassCard>

          {/* VERIFICATION LEVEL CARD */}
          <GlassCard style={styles.menuCard}>
            <Text style={styles.menuCardTitle}>VERIFICATION STATUS</Text>
            
            <View style={styles.statusRow}>
              <View style={styles.statusLeft}>
                <CheckCircle2 size={18} color={isPremium ? Colors.dark.success : Colors.dark.gold} />
                <View>
                  <Text style={styles.statusMainText}>{getStatusText(status)}</Text>
                  <Text style={styles.statusSubText}>
                    {isPremium ? 'Full analytics core unlocked.' : 'Submit supporting docs to upgrade features.'}
                  </Text>
                </View>
              </View>
              
              {status === 'unverified' && (
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => router.push('/verification')}
                  style={styles.verifyActionBtn}
                >
                  <Text style={styles.verifyActionText}>Verify</Text>
                </TouchableOpacity>
              )}
            </View>
          </GlassCard>

          {/* SYSTEM SETTINGS LIST */}
          <GlassCard style={styles.menuCard}>
            <Text style={styles.menuCardTitle}>SYSTEM SETTINGS</Text>

            <TouchableOpacity style={styles.menuItem} activeOpacity={0.7}>
              <View style={styles.menuItemLeft}>
                <Shield size={18} color={Colors.dark.secondary} />
                <Text style={styles.menuItemText}>Security & Keys</Text>
              </View>
              <ChevronRight size={16} color="#64748B" />
            </TouchableOpacity>

            <TouchableOpacity style={styles.menuItem} activeOpacity={0.7}>
              <View style={styles.menuItemLeft}>
                <Clock size={18} color={Colors.dark.secondary} />
                <Text style={styles.menuItemText}>Alert Logs</Text>
              </View>
              <ChevronRight size={16} color="#64748B" />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleSignOut}
              style={[styles.menuItem, styles.signOutItem]}
              activeOpacity={0.7}
            >
              <View style={styles.menuItemLeft}>
                <LogOut size={18} color={Colors.dark.danger} />
                <Text style={[styles.menuItemText, { color: Colors.dark.danger }]}>Disconnect Session</Text>
              </View>
            </TouchableOpacity>
          </GlassCard>

        </ScrollView>
      </SafeAreaView>
    </RadialGlowBackground>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 8,
  },
  headerLeftRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    color: '#ffffff',
    fontSize: 24,
    fontWeight: '900',
    letterSpacing: 1,
  },
  settingsBtn: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: 'rgba(16, 30, 56, 0.45)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: BottomTabInset + 40,
    gap: 16,
  },
  profileCard: {
    padding: 20,
  },
  profileDetailsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  avatarWrapper: {
    width: 68,
    height: 68,
    borderRadius: 34,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.1)',
    overflow: 'hidden',
  },
  avatar: {
    width: '100%',
    height: '100%',
  },
  initialsContainer: {
    width: '100%',
    height: '100%',
    backgroundColor: '#1E293B',
    justifyContent: 'center',
    alignItems: 'center',
  },
  initialsText: {
    color: '#ffffff',
    fontSize: 22,
    fontWeight: '700',
  },
  profileMeta: {
    flex: 1,
    gap: 4,
  },
  name: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: '800',
  },
  email: {
    color: '#94A3B8',
    fontSize: 13,
  },
  tierBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    marginTop: 4,
  },
  tierBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  statsDivider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.05)',
    marginVertical: 16,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
    gap: 4,
  },
  statVal: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '700',
  },
  statLabel: {
    color: '#64748B',
    fontSize: 9,
    fontWeight: '600',
  },
  menuCard: {
    padding: 16,
  },
  menuCardTitle: {
    color: '#64748B',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
    marginBottom: 12,
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statusLeft: {
    flexDirection: 'row',
    gap: 12,
    flex: 1,
    alignItems: 'center',
  },
  statusMainText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '700',
  },
  statusSubText: {
    color: '#64748B',
    fontSize: 11,
    marginTop: 2,
  },
  verifyActionBtn: {
    backgroundColor: Colors.dark.gold,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  verifyActionText: {
    color: '#08111F',
    fontSize: 12,
    fontWeight: '800',
  },
  menuItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.02)',
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  menuItemText: {
    color: '#E2E8F0',
    fontSize: 14,
    fontWeight: '500',
  },
  signOutItem: {
    borderBottomWidth: 0,
    marginTop: 8,
  },
});
