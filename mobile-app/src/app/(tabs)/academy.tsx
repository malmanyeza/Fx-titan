import React, { useState } from 'react';
import { StyleSheet, Text, View, ScrollView, TextInput, TouchableOpacity, Image, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Search, Play, Lock, Clock, BookOpen, ChevronRight, ChevronLeft } from 'lucide-react-native';
import { useRouter } from 'expo-router';

import { RadialGlowBackground } from '../../components/ui/RadialGlowBackground';
import { GlassCard } from '../../components/ui/GlassCard';
import { Colors, BottomTabInset } from '../../constants/theme';
import { useAuthStore } from '../../store/useAuthStore';
import { AcademyVideo } from '../../../../shared/types';

// Mock course categories
const CATEGORIES = [
  { id: 'all', title: 'All Courses' },
  { id: 'fundamentals', title: 'Macro Fundamentals' },
  { id: 'technical', title: 'Technical Analysis' },
  { id: 'titan', title: 'Titan Systems' },
];

// Mock video lessons database
const MOCK_VIDEOS: AcademyVideo[] = [
  {
    id: 'lesson-1',
    category_id: 'fundamentals',
    title: 'NFP Trading Blueprint',
    description: 'Learn how to read Non-Farm Payroll releases, gauge market expectations, and design post-release execution orders.',
    video_url: 'https://sample.com/nfp.mp4',
    thumbnail_url: 'https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?q=80&w=300&auto=format&fit=crop',
    duration: 1240, // 20:40
    is_premium: false,
    required_tier_rank: 0, // Guest+
    created_at: new Date().toISOString(),
  },
  {
    id: 'lesson-2',
    category_id: 'fundamentals',
    title: 'Interest Rate Differentials',
    description: 'A deep-dive analysis of central bank decisions and interest rate changes driving long-term currency directions.',
    video_url: 'https://sample.com/rates.mp4',
    thumbnail_url: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?q=80&w=300&auto=format&fit=crop',
    duration: 1530, // 25:30
    is_premium: true,
    required_tier_rank: 1, // Demo+
    created_at: new Date().toISOString(),
  },
  {
    id: 'lesson-3',
    category_id: 'technical',
    title: 'Institutional Liquidity Sweeps',
    description: 'Identifying market maker stop hunts and order block mitigation setups for precise market entries.',
    video_url: 'https://sample.com/liquidity.mp4',
    thumbnail_url: 'https://images.unsplash.com/photo-1642390091310-20025ab80458?q=80&w=300&auto=format&fit=crop',
    duration: 2150, // 35:50
    is_premium: true,
    required_tier_rank: 2, // Real Account+
    created_at: new Date().toISOString(),
  },
  {
    id: 'lesson-4',
    category_id: 'titan',
    title: 'Commitment of Traders (COT) Core',
    description: 'Unlock the proprietary model of tracking large commercial speculators net currency hedging inside CFTC reports.',
    video_url: 'https://sample.com/cot.mp4',
    thumbnail_url: 'https://images.unsplash.com/photo-1559526324-4b87b5e36e44?q=80&w=300&auto=format&fit=crop',
    duration: 2780, // 46:20
    is_premium: true,
    required_tier_rank: 3, // VIP+
    created_at: new Date().toISOString(),
  },
  {
    id: 'lesson-5',
    category_id: 'titan',
    title: 'Central Bank Liquidity Cycles',
    description: 'Understand the direct injection of global M2 money supply and its impact on risk-on and risk-off asset portfolios.',
    video_url: 'https://sample.com/liquidity-cycles.mp4',
    thumbnail_url: 'https://images.unsplash.com/photo-1601597111158-2fceff292cdc?q=80&w=300&auto=format&fit=crop',
    duration: 3200, // 53:20
    is_premium: true,
    required_tier_rank: 4, // VVIP only
    created_at: new Date().toISOString(),
  },
];

export default function AcademyScreen() {
  const router = useRouter();
  const { profile } = useAuthStore();
  const currentRank = profile?.membership_tier?.rank ?? 0;

  // Filter States
  const [selectedCat, setSelectedCat] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Filter Logic
  const filteredVideos = MOCK_VIDEOS.filter((video) => {
    const matchesCategory = selectedCat === 'all' || video.category_id === selectedCat;
    const matchesSearch = video.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          video.description?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const formatDuration = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const remainingSec = sec % 60;
    return `${mins}:${remainingSec.toString().padStart(2, '0')}`;
  };

  const getTierRequiredLabel = (rank: number) => {
    switch (rank) {
      case 1: return 'Demo+';
      case 2: return 'Real Account+';
      case 3: return 'VIP+';
      case 4: return 'VVIP ONLY';
      default: return 'Free';
    }
  };

  const handleVideoPress = (video: AcademyVideo) => {
    const isLocked = video.required_tier_rank > currentRank;
    if (isLocked) {
      // User is locked out, open tier upgrade page
      router.push('/verification');
    } else {
      // Direct navigation to video player modal
      router.push(`/video/${video.id}` as any);
    }
  };

  return (
    <RadialGlowBackground>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        {/* HEADER BAR */}
        <View style={styles.header}>
          <View style={styles.headerRow}>
            <TouchableOpacity
              onPress={() => router.back()}
              style={styles.backBtn}
              activeOpacity={0.7}
            >
              <ChevronLeft size={20} color="#ffffff" />
            </TouchableOpacity>
            <View>
              <Text style={styles.headerTitle}>TITAN ACADEMY</Text>
              <Text style={styles.headerSubtitle}>Master Macro & Order Flow Mechanics</Text>
            </View>
          </View>
        </View>

        {/* SEARCH BAR */}
        <View style={styles.searchContainer}>
          <Search size={18} color="#64748B" style={styles.searchIcon} />
          <TextInput
            placeholder="Search learning modules..."
            placeholderTextColor="#64748B"
            style={styles.searchInput}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        {/* CATEGORY SELECTOR */}
        <View style={styles.catWrapper}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.catScroll}>
            {CATEGORIES.map((cat) => (
              <TouchableOpacity
                key={cat.id}
                onPress={() => setSelectedCat(cat.id)}
                activeOpacity={0.7}
                style={[
                  styles.catBtn,
                  selectedCat === cat.id && styles.activeCatBtn,
                ]}
              >
                <Text
                  style={[
                    styles.catText,
                    selectedCat === cat.id && styles.activeCatText,
                  ]}
                >
                  {cat.title}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* VIDEOS LIST */}
        <FlatList
          data={filteredVideos}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => {
            const isLocked = item.required_tier_rank > currentRank;
            
            return (
              <GlassCard
                borderRadius={16}
                style={styles.videoCard}
                glow={!isLocked && item.required_tier_rank >= 3}
                glowColor={Colors.dark.gold}
              >
                <TouchableOpacity
                  activeOpacity={0.9}
                  onPress={() => handleVideoPress(item)}
                  style={styles.cardTouch}
                >
                  {/* Thumbnail Wrapper */}
                  <View style={styles.thumbnailWrapper}>
                    <Image source={{ uri: item.thumbnail_url || 'https://via.placeholder.com/300' }} style={styles.thumbnail} />
                    
                    {/* Dark tint Overlay */}
                    <View style={styles.overlay} />

                    {/* Left Badges */}
                    <View style={styles.badgeRow}>
                      <View style={[styles.durationBadge, isLocked && styles.lockedBadge]}>
                        {isLocked ? (
                          <Lock size={12} color="#ffffff" />
                        ) : (
                          <Play size={12} color="#ffffff" />
                        )}
                        <Text style={styles.badgeText}>
                          {isLocked ? getTierRequiredLabel(item.required_tier_rank) : formatDuration(item.duration)}
                        </Text>
                      </View>
                    </View>
                  </View>

                  {/* Course Details */}
                  <View style={styles.details}>
                    <Text style={styles.videoTitle} numberOfLines={1}>
                      {item.title}
                    </Text>
                    <Text style={styles.videoDescription} numberOfLines={2}>
                      {item.description}
                    </Text>
                    <View style={styles.footerRow}>
                      <View style={styles.timeTag}>
                        <Clock size={12} color="#64748B" />
                        <Text style={styles.tagText}>{formatDuration(item.duration)} mins</Text>
                      </View>
                      <View style={styles.playAction}>
                        <Text style={[styles.playText, isLocked && { color: Colors.dark.gold }]}>
                          {isLocked ? 'Upgrade to Unlock' : 'Play Lesson'}
                        </Text>
                        <ChevronRight size={14} color={isLocked ? Colors.dark.gold : Colors.dark.secondary} />
                      </View>
                    </View>
                  </View>
                </TouchableOpacity>
              </GlassCard>
            );
          }}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <BookOpen size={40} color="#64748B" style={styles.emptyIcon} />
              <Text style={styles.emptyText}>No lessons matched your search filter.</Text>
            </View>
          }
        />
      </SafeAreaView>
    </RadialGlowBackground>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 8,
  },
  headerRow: {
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
  headerSubtitle: {
    color: '#94A3B8',
    fontSize: 13,
    fontWeight: '500',
    marginTop: 2,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(16, 30, 56, 0.45)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 12,
    marginHorizontal: 24,
    height: 46,
    paddingHorizontal: 12,
    marginVertical: 12,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    color: '#ffffff',
    fontSize: 14,
    flex: 1,
  },
  catWrapper: {
    height: 38,
    marginBottom: 8,
  },
  catScroll: {
    paddingHorizontal: 24,
    gap: 8,
  },
  catBtn: {
    paddingHorizontal: 14,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  activeCatBtn: {
    backgroundColor: Colors.dark.secondary,
    borderColor: Colors.dark.secondary,
  },
  catText: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '700',
  },
  activeCatText: {
    color: '#ffffff',
  },
  listContent: {
    paddingHorizontal: 24,
    paddingTop: 8,
    paddingBottom: BottomTabInset + 40,
    gap: 16,
  },
  videoCard: {
    padding: 0,
    overflow: 'hidden',
  },
  cardTouch: {
    flexDirection: 'row',
    height: 110,
  },
  thumbnailWrapper: {
    width: 130,
    height: '100%',
    position: 'relative',
  },
  thumbnail: {
    width: '100%',
    height: '100%',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#08111F',
    opacity: 0.2,
  },
  badgeRow: {
    position: 'absolute',
    bottom: 8,
    left: 8,
  },
  durationBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(8, 17, 31, 0.85)',
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 4,
  },
  lockedBadge: {
    backgroundColor: 'rgba(245, 179, 1, 0.9)',
  },
  badgeText: {
    color: '#ffffff',
    fontSize: 9,
    fontWeight: '800',
  },
  details: {
    flex: 1,
    padding: 12,
    justifyContent: 'space-between',
  },
  videoTitle: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 18,
  },
  videoDescription: {
    color: '#64748B',
    fontSize: 11,
    lineHeight: 15,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  timeTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  tagText: {
    color: '#64748B',
    fontSize: 10,
    fontWeight: '600',
  },
  playAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  playText: {
    color: Colors.dark.secondary,
    fontSize: 10,
    fontWeight: '700',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyIcon: {
    marginBottom: 12,
  },
  emptyText: {
    color: '#64748B',
    fontSize: 14,
    textAlign: 'center',
  },
});
