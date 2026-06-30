import React from 'react';
import { StyleSheet, Text, View, Image, TouchableOpacity } from 'react-native';
import { Bell } from 'lucide-react-native';
import { useAuthStore } from '../../../store/useAuthStore';
import { Colors } from '../../../constants/theme';

export const WelcomeHeader: React.FC = () => {
  const { profile } = useAuthStore();

  const getGreeting = () => {
    const hours = new Date().getHours();
    if (hours < 12) return 'Good Morning';
    if (hours < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  const name = profile?.name || 'Titan Trader';
  const tier = profile?.membership_tier?.name || 'Guest';
  const tierColor = profile?.membership_tier?.badge_color || '#94A3B8';

  const isVipOrVvip = tier === 'VIP' || tier === 'VVIP';

  return (
    <View style={styles.container}>
      {/* LEFT: AVATAR AND TEXT */}
      <View style={styles.profileInfo}>
        <View style={[styles.avatarWrapper, isVipOrVvip && styles.vipAvatar]}>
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
        
        <View style={styles.textContainer}>
          <Text style={styles.greeting}>{getGreeting()}</Text>
          <Text style={styles.name} numberOfLines={1}>
            {name}
          </Text>
        </View>
      </View>

      {/* RIGHT: TIER BADGE AND BELL */}
      <View style={styles.actions}>
        <View style={[styles.badge, { borderColor: tierColor }]}>
          <View style={[styles.badgeDot, { backgroundColor: tierColor }]} />
          <Text style={[styles.badgeText, { color: tierColor }]}>
            {tier.toUpperCase()}
          </Text>
        </View>

        <TouchableOpacity activeOpacity={0.7} style={styles.bellButton}>
          <Bell size={20} color="#ffffff" />
          <View style={styles.bellDot} />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 8,
  },
  profileInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  avatarWrapper: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    overflow: 'hidden',
  },
  vipAvatar: {
    borderColor: Colors.dark.gold,
    shadowColor: Colors.dark.gold,
    shadowOpacity: 0.5,
    shadowRadius: 5,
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
    fontSize: 14,
    fontWeight: '700',
  },
  textContainer: {
    flex: 1,
  },
  greeting: {
    color: '#64748B',
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 2,
  },
  name: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '700',
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    borderWidth: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
  },
  badgeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  bellButton: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: 'rgba(16, 30, 56, 0.45)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  bellDot: {
    position: 'absolute',
    top: 10,
    right: 11,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#EF4444',
  },
});
