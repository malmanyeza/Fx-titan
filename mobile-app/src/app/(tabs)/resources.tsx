import React, { useState } from 'react';
import { StyleSheet, Text, View, ScrollView, TextInput, TouchableOpacity, Alert, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Search, Download, TrendingUp, TrendingDown, BookOpen, BarChart3, HelpCircle, FileText, CheckCircle, ChevronLeft } from 'lucide-react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';

import { RadialGlowBackground } from '../../components/ui/RadialGlowBackground';
import { GlassCard } from '../../components/ui/GlassCard';
import { Colors, BottomTabInset } from '../../constants/theme';
import { useAuthStore } from '../../store/useAuthStore';
import { LibraryResource, RetailSentiment, CotData } from '../../../../shared/types';

// Mock Library PDFs
const MOCK_RESOURCES: LibraryResource[] = [
  {
    id: 'lib-1',
    category_id: 'pdf-guides',
    title: 'Institutional Orderflow Manual',
    description: 'A comprehensive handbook mapping out institutional liquidity pools, mitigation blocks, and stop hunt models.',
    file_url: 'https://example.com/orderflow.pdf',
    file_type: 'pdf',
    is_featured: true,
    required_tier_rank: 2, // Real Account
    created_at: new Date().toISOString(),
  },
  {
    id: 'lib-2',
    category_id: 'pdf-guides',
    title: 'Macro Volatility Trading Handbook',
    description: 'Learn how to read inflation rates, bond yield spreads, and GDP parameters to predict global currency movements.',
    file_url: 'https://example.com/macro.pdf',
    file_type: 'pdf',
    is_featured: false,
    required_tier_rank: 3, // VIP
    created_at: new Date().toISOString(),
  },
  {
    id: 'lib-3',
    category_id: 'pdf-guides',
    title: 'Commitment of Traders (COT) Playbook',
    description: 'The ultimate guide to decoding CFTC reports and integrating smart money net positions into your weekly setups.',
    file_url: 'https://example.com/cot_playbook.pdf',
    file_type: 'pdf',
    is_featured: true,
    required_tier_rank: 3, // VIP
    created_at: new Date().toISOString(),
  },
  {
    id: 'lib-4',
    category_id: 'pdf-guides',
    title: 'Titan VVIP Liquidity Heatmaps',
    description: 'VVIP exclusive guidebook explaining how to overlay order flow heatmaps with market depth data.',
    file_url: 'https://example.com/heatmaps.pdf',
    file_type: 'pdf',
    is_featured: false,
    required_tier_rank: 4, // VVIP
    created_at: new Date().toISOString(),
  },
];

// Mock Retail Sentiment
const MOCK_SENTIMENT: RetailSentiment[] = [
  { id: '1', symbol: 'EURUSD', bullish_percentage: 65, bearish_percentage: 35, updated_at: new Date().toISOString() },
  { id: '2', symbol: 'GBPUSD', bullish_percentage: 72, bearish_percentage: 28, updated_at: new Date().toISOString() },
  { id: '3', symbol: 'USDJPY', bullish_percentage: 30, bearish_percentage: 70, updated_at: new Date().toISOString() },
  { id: '4', symbol: 'AUDUSD', bullish_percentage: 48, bearish_percentage: 52, updated_at: new Date().toISOString() },
  { id: '5', symbol: 'XAUUSD', bullish_percentage: 42, bearish_percentage: 58, updated_at: new Date().toISOString() },
  { id: '6', symbol: 'BTCUSD', bullish_percentage: 79, bearish_percentage: 21, updated_at: new Date().toISOString() },
];

// Mock COT Weekly Data
const MOCK_COT: (CotData & { name: string; symbol: string })[] = [
  {
    id: 'cot-1',
    asset_id: 'dxy',
    symbol: 'DXY',
    name: 'US Dollar Index',
    long_percentage: 62.4,
    short_percentage: 37.6,
    delta_long: 3400,
    delta_short: -1200,
    net_position: 18600,
    report_date: '2026-06-02',
    created_at: new Date().toISOString(),
  },
  {
    id: 'cot-2',
    asset_id: 'xau',
    symbol: 'XAU',
    name: 'Gold Spot',
    long_percentage: 78.5,
    short_percentage: 21.5,
    delta_long: 12100,
    delta_short: 2200,
    net_position: 212500,
    report_date: '2026-06-02',
    created_at: new Date().toISOString(),
  },
  {
    id: 'cot-3',
    asset_id: 'btc',
    symbol: 'BTC',
    name: 'Bitcoin',
    long_percentage: 58.0,
    short_percentage: 42.0,
    delta_long: 840,
    delta_short: -310,
    net_position: 14500,
    report_date: '2026-06-02',
    created_at: new Date().toISOString(),
  },
  {
    id: 'cot-4',
    asset_id: 'eur',
    symbol: 'EUR',
    name: 'Euro',
    long_percentage: 45.2,
    short_percentage: 54.8,
    delta_long: -4500,
    delta_short: 3800,
    net_position: -34000,
    report_date: '2026-06-02',
    created_at: new Date().toISOString(),
  },
  {
    id: 'cot-5',
    asset_id: 'gbp',
    symbol: 'GBP',
    name: 'British Pound',
    long_percentage: 67.8,
    short_percentage: 32.2,
    delta_long: 5400,
    delta_short: -900,
    net_position: 42800,
    report_date: '2026-06-02',
    created_at: new Date().toISOString(),
  },
];

export default function ResourcesScreen() {
  const router = useRouter();
  const { tab } = useLocalSearchParams<{ tab?: string }>();
  const { profile } = useAuthStore();
  const currentRank = profile?.membership_tier?.rank ?? 0;

  // Segment states: 'library' | 'sentiment' | 'cot'
  const [activeSegment, setActiveSegment] = useState<'library' | 'sentiment' | 'cot'>('library');
  const [searchQuery, setSearchQuery] = useState('');

  React.useEffect(() => {
    if (tab === '0') {
      setActiveSegment('library');
    } else if (tab === '1') {
      setActiveSegment('sentiment');
    } else if (tab === '2') {
      setActiveSegment('cot');
    }
  }, [tab]);

  // Downloads Mock
  const handleDownload = (item: LibraryResource) => {
    const isLocked = item.required_tier_rank > currentRank;
    if (isLocked) {
      Alert.alert(
        'Tier Lock',
        `This material requires a VIP membership. Please apply for verification to unlock.`
      );
      return;
    }
    Alert.alert('Download Started', `"${item.title}" is downloading as a background thread.`);
  };

  const getTierBadge = (rank: number) => {
    switch (rank) {
      case 2: return 'Real+';
      case 3: return 'VIP+';
      case 4: return 'VVIP';
      default: return 'Free';
    }
  };

  return (
    <RadialGlowBackground>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        {/* HEADER BAR */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.backBtn}
            activeOpacity={0.7}
          >
            <ChevronLeft size={20} color="#ffffff" />
          </TouchableOpacity>
          <View>
            <Text style={styles.headerTitle}>RESEARCH HUBS</Text>
            <Text style={styles.headerSubtitle}>Weekly COT Positions & Sentiment</Text>
          </View>
        </View>

        {/* SEGMENT SWITCHER */}
        <View style={styles.segmentContainer}>
          <TouchableOpacity
            onPress={() => setActiveSegment('library')}
            style={[styles.segmentBtn, activeSegment === 'library' && styles.activeSegmentBtn]}
          >
            <BookOpen size={16} color={activeSegment === 'library' ? '#08111F' : '#94A3B8'} />
            <Text style={[styles.segmentText, activeSegment === 'library' && styles.activeSegmentText]}>Library</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setActiveSegment('sentiment')}
            style={[styles.segmentBtn, activeSegment === 'sentiment' && styles.activeSegmentBtn]}
          >
            <TrendingUp size={16} color={activeSegment === 'sentiment' ? '#08111F' : '#94A3B8'} />
            <Text style={[styles.segmentText, activeSegment === 'sentiment' && styles.activeSegmentText]}>Sentiment</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setActiveSegment('cot')}
            style={[styles.segmentBtn, activeSegment === 'cot' && styles.activeSegmentBtn]}
          >
            <BarChart3 size={16} color={activeSegment === 'cot' ? '#08111F' : '#94A3B8'} />
            <Text style={[styles.segmentText, activeSegment === 'cot' && styles.activeSegmentText]}>COT Data</Text>
          </TouchableOpacity>
        </View>

        {/* ==================================================================== */}
        {/* TAB 1: LIBRARY RENDERING */}
        {/* ==================================================================== */}
        {activeSegment === 'library' && (
          <View style={styles.tabContainer}>
            <View style={styles.searchContainer}>
              <Search size={18} color="#64748B" style={styles.searchIcon} />
              <TextInput
                placeholder="Search PDF reports & handbooks..."
                placeholderTextColor="#64748B"
                style={styles.searchInput}
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
            </View>

            <FlatList
              data={MOCK_RESOURCES.filter(r => r.title.toLowerCase().includes(searchQuery.toLowerCase()))}
              keyExtractor={(item) => item.id}
              contentContainerStyle={styles.listContent}
              showsVerticalScrollIndicator={false}
              renderItem={({ item }) => {
                const isLocked = item.required_tier_rank > currentRank;
                
                return (
                  <GlassCard
                    borderRadius={16}
                    style={styles.resourceCard}
                    glow={!isLocked && item.required_tier_rank >= 3}
                    glowColor={Colors.dark.gold}
                  >
                    <View style={styles.resourceInfo}>
                      <View style={[styles.fileIconWrapper, isLocked && styles.fileIconWrapperLocked]}>
                        <FileText size={20} color={isLocked ? Colors.dark.gold : Colors.dark.secondary} />
                      </View>
                      
                      <View style={styles.resourceTexts}>
                        <Text style={styles.resourceTitle} numberOfLines={1}>{item.title}</Text>
                        <Text style={styles.resourceDesc} numberOfLines={2}>{item.description}</Text>
                        
                        <View style={styles.badgeRow}>
                          <View style={styles.fileSizeTag}>
                            <Text style={styles.fileSizeText}>PDF • 3.2 MB</Text>
                          </View>
                          {isLocked && (
                            <View style={styles.tierRequiredTag}>
                              <Text style={styles.tierRequiredText}>{getTierBadge(item.required_tier_rank)}</Text>
                            </View>
                          )}
                        </View>
                      </View>
                    </View>

                    <TouchableOpacity
                      onPress={() => handleDownload(item)}
                      style={[styles.downloadBtn, isLocked && styles.downloadBtnLocked]}
                      activeOpacity={0.8}
                    >
                      <Download size={16} color={isLocked ? '#08111F' : '#ffffff'} />
                    </TouchableOpacity>
                  </GlassCard>
                );
              }}
            />
          </View>
        )}

        {/* ==================================================================== */}
        {/* TAB 2: RETAIL SENTIMENT RENDERING */}
        {/* ==================================================================== */}
        {activeSegment === 'sentiment' && (
          <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
            <View style={styles.sentimentHeader}>
              <Text style={styles.sectionTitle}>RETAIL SENTIMENT GAUGE</Text>
              <Text style={styles.sectionSubtitle}>Institutional contrarian indicators: retail extremes indicate potential reversals.</Text>
            </View>

            <View style={styles.sentimentList}>
              {MOCK_SENTIMENT.map((item) => {
                const isExtreme = item.bullish_percentage >= 70 || item.bearish_percentage >= 70;
                
                return (
                  <GlassCard key={item.id} style={styles.sentimentCard} glow={isExtreme} glowColor={Colors.dark.warning}>
                    <View style={styles.sentimentTop}>
                      <Text style={styles.symbolName}>{item.symbol}</Text>
                      {isExtreme && (
                        <View style={styles.extremeBadge}>
                          <Text style={styles.extremeText}>EXTREME EXPOSURE</Text>
                        </View>
                      )}
                    </View>

                    {/* Gauge Bar */}
                    <View style={styles.sentimentGaugeTrack}>
                      <View style={[styles.sentimentGaugeFill, { width: `${item.bullish_percentage}%`, backgroundColor: Colors.dark.success }]} />
                      <View style={[styles.sentimentGaugeFill, { width: `${item.bearish_percentage}%`, backgroundColor: Colors.dark.danger }]} />
                    </View>

                    {/* Numeric Proportions */}
                    <View style={styles.sentimentBottom}>
                      <View style={styles.proportionRow}>
                        <TrendingUp size={12} color={Colors.dark.success} />
                        <Text style={styles.proportionText}>BULLS: {item.bullish_percentage}%</Text>
                      </View>
                      <View style={styles.proportionRow}>
                        <TrendingDown size={12} color={Colors.dark.danger} />
                        <Text style={styles.proportionText}>BEARS: {item.bearish_percentage}%</Text>
                      </View>
                    </View>
                  </GlassCard>
                );
              })}
            </View>
          </ScrollView>
        )}

        {/* ==================================================================== */}
        {/* TAB 3: COT DATA RENDERING */}
        {/* ==================================================================== */}
        {activeSegment === 'cot' && (
          <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
            <View style={styles.sentimentHeader}>
              <Text style={styles.sectionTitle}>COMMITMENT OF TRADERS REPORT</Text>
              <Text style={styles.sectionSubtitle}>Non-Commercial Speculator positions compiled weekly from CFTC reports.</Text>
            </View>

            {currentRank < 3 ? (
              // LOCKED STATE FOR NON-VIP
              <GlassCard style={styles.lockedCotCard} glow glowColor={Colors.dark.gold}>
                <HelpCircle size={40} color={Colors.dark.gold} style={styles.lockedIcon} />
                <Text style={styles.lockedCotTitle}>VIP COT ANALYTICS LOCKED</Text>
                <Text style={styles.lockedCotDesc}>
                  Institutional hedging statistics, delta positioning changes, and net volume indexes require VIP verification.
                </Text>
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => Alert.alert('Upgrade Redirect', 'Redirecting to verification flow...')}
                  style={styles.unlockBtn}
                >
                  <Text style={styles.unlockBtnText}>Apply to Unlock VIP</Text>
                </TouchableOpacity>
              </GlassCard>
            ) : (
              // ACTIVE VIP LAYOUT
              <View style={styles.cotList}>
                {MOCK_COT.map((item) => {
                  const isNetLong = item.net_position >= 0;
                  
                  return (
                    <GlassCard key={item.id} style={styles.cotCard}>
                      {/* Asset Header */}
                      <View style={styles.cotHeader}>
                        <View>
                          <Text style={styles.cotAssetSymbol}>{item.symbol}</Text>
                          <Text style={styles.cotAssetName}>{item.name}</Text>
                        </View>
                        <View style={[styles.netBadge, { backgroundColor: isNetLong ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)' }]}>
                          <Text style={[styles.netBadgeText, { color: isNetLong ? Colors.dark.success : Colors.dark.danger }]}>
                            {isNetLong ? 'NET LONG' : 'NET SHORT'}
                          </Text>
                        </View>
                      </View>

                      {/* Position Ratios */}
                      <View style={styles.cotStatsGrid}>
                        <View style={styles.cotStatColumn}>
                          <Text style={styles.cotStatLabel}>LONG RATION</Text>
                          <Text style={[styles.cotStatVal, { color: Colors.dark.success }]}>{item.long_percentage}%</Text>
                        </View>
                        
                        <View style={styles.cotStatColumn}>
                          <Text style={styles.cotStatLabel}>SHORT RATIO</Text>
                          <Text style={[styles.cotStatVal, { color: Colors.dark.danger }]}>{item.short_percentage}%</Text>
                        </View>
                        
                        <View style={styles.cotStatColumn}>
                          <Text style={styles.cotStatLabel}>NET POSITIONS</Text>
                          <Text style={styles.cotStatVal}>{item.net_position.toLocaleString()}</Text>
                        </View>
                      </View>

                      {/* Changes (Delta) */}
                      <View style={styles.cotDeltas}>
                        <Text style={styles.deltaHeader}>WEEKLY VOLUME CHANGE (DELTA):</Text>
                        <View style={styles.deltaRow}>
                          <View style={styles.deltaBox}>
                            <Text style={styles.deltaLabel}>Longs Change:</Text>
                            <Text style={[styles.deltaVal, item.delta_long >= 0 ? { color: Colors.dark.success } : { color: Colors.dark.danger }]}>
                              {item.delta_long >= 0 ? '+' : ''}{item.delta_long.toLocaleString()}
                            </Text>
                          </View>
                          <View style={styles.deltaBox}>
                            <Text style={styles.deltaLabel}>Shorts Change:</Text>
                            <Text style={[styles.deltaVal, item.delta_short >= 0 ? { color: Colors.dark.success } : { color: Colors.dark.danger }]}>
                              {item.delta_short >= 0 ? '+' : ''}{item.delta_short.toLocaleString()}
                            </Text>
                          </View>
                        </View>
                      </View>
                    </GlassCard>
                  );
                })}
              </View>
            )}
          </ScrollView>
        )}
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
    fontSize: 22,
    fontWeight: '900',
    letterSpacing: 1,
  },
  headerSubtitle: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '500',
    marginTop: 2,
  },
  segmentContainer: {
    flexDirection: 'row',
    backgroundColor: 'rgba(16, 30, 56, 0.45)',
    marginHorizontal: 24,
    marginVertical: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    padding: 3,
  },
  segmentBtn: {
    flex: 1,
    flexDirection: 'row',
    height: 38,
    borderRadius: 9,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  activeSegmentBtn: {
    backgroundColor: Colors.dark.gold,
  },
  segmentText: {
    color: '#94A3B8',
    fontSize: 13,
    fontWeight: '700',
  },
  activeSegmentText: {
    color: '#08111F',
  },
  tabContainer: {
    flex: 1,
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
    marginBottom: 12,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    color: '#ffffff',
    fontSize: 14,
    flex: 1,
  },
  listContent: {
    paddingHorizontal: 24,
    paddingBottom: BottomTabInset + 40,
    gap: 12,
  },
  resourceCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
  },
  resourceInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  fileIconWrapper: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: 'rgba(16, 30, 56, 0.5)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  fileIconWrapperLocked: {
    borderColor: 'rgba(245, 179, 1, 0.2)',
  },
  resourceTexts: {
    flex: 1,
    gap: 2,
  },
  resourceTitle: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '700',
  },
  resourceDesc: {
    color: '#64748B',
    fontSize: 11,
    lineHeight: 15,
  },
  badgeRow: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 4,
  },
  fileSizeTag: {
    backgroundColor: 'rgba(255,255,255,0.03)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  fileSizeText: {
    color: '#64748B',
    fontSize: 9,
    fontWeight: '700',
  },
  tierRequiredTag: {
    backgroundColor: 'rgba(245, 179, 1, 0.1)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: 'rgba(245, 179, 1, 0.2)',
  },
  tierRequiredText: {
    color: Colors.dark.gold,
    fontSize: 9,
    fontWeight: '800',
  },
  downloadBtn: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: Colors.dark.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  downloadBtnLocked: {
    backgroundColor: Colors.dark.gold,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingBottom: BottomTabInset + 40,
  },
  sentimentHeader: {
    marginBottom: 20,
    paddingHorizontal: 4,
  },
  sectionTitle: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  sectionSubtitle: {
    color: '#64748B',
    fontSize: 12,
    lineHeight: 18,
    marginTop: 4,
  },
  sentimentList: {
    gap: 12,
  },
  sentimentCard: {
    padding: 12,
    gap: 10,
  },
  sentimentTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  symbolName: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '800',
  },
  extremeBadge: {
    backgroundColor: 'rgba(245, 158, 11, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.2)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  extremeText: {
    color: Colors.dark.warning,
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  sentimentGaugeTrack: {
    height: 6,
    borderRadius: 3,
    flexDirection: 'row',
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  sentimentGaugeFill: {
    height: '100%',
  },
  sentimentBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  proportionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  proportionText: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '700',
  },
  lockedCotCard: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
    paddingHorizontal: 20,
    gap: 12,
  },
  lockedIcon: {
    marginBottom: 8,
  },
  lockedCotTitle: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 1,
  },
  lockedCotDesc: {
    color: '#64748B',
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
    paddingHorizontal: 16,
  },
  unlockBtn: {
    backgroundColor: Colors.dark.gold,
    height: 44,
    borderRadius: 8,
    paddingHorizontal: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
  },
  unlockBtnText: {
    color: '#08111F',
    fontSize: 13,
    fontWeight: '700',
  },
  cotList: {
    gap: 16,
  },
  cotCard: {
    padding: 16,
    gap: 14,
  },
  cotHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cotAssetSymbol: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '800',
  },
  cotAssetName: {
    color: '#64748B',
    fontSize: 12,
    fontWeight: '500',
    marginTop: 2,
  },
  netBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  netBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  cotStatsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(16, 30, 56, 0.4)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.03)',
    borderRadius: 10,
    padding: 10,
  },
  cotStatColumn: {
    alignItems: 'center',
    flex: 1,
  },
  cotStatLabel: {
    color: '#64748B',
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  cotStatVal: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '700',
    marginTop: 4,
  },
  cotDeltas: {
    gap: 6,
  },
  deltaHeader: {
    color: '#64748B',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  deltaRow: {
    flexDirection: 'row',
    gap: 12,
  },
  deltaBox: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255,255,255,0.01)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.03)',
    borderRadius: 6,
    padding: 8,
  },
  deltaLabel: {
    color: '#94A3B8',
    fontSize: 11,
  },
  deltaVal: {
    fontSize: 11,
    fontWeight: '700',
  },
});
