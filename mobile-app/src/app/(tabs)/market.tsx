import React, { useState } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeft, Globe, Calendar, Flame, AlertCircle, RefreshCw, BarChart2, DollarSign, Compass } from 'lucide-react-native';
import { useRouter } from 'expo-router';

import { RadialGlowBackground } from '../../components/ui/RadialGlowBackground';
import { GlassCard } from '../../components/ui/GlassCard';
import { Colors, BottomTabInset } from '../../constants/theme';
import { EconomicValue, EconomicIndicator } from '../../../../shared/types';

// Mock Economic Indicators
interface IndicatorEntry extends EconomicIndicator {
  actual: string;
  forecast: string;
  previous: string;
  is_positive_surprise: boolean;
  time: string;
}

const MOCK_ECONOMIC: IndicatorEntry[] = [
  // Employment
  {
    id: 'eco-1',
    name: 'Non-Farm Employment Change (NFP)',
    category: 'employment',
    country: 'USD',
    importance_level: 'HIGH',
    actual: '215K',
    forecast: '185K',
    previous: '175K',
    is_positive_surprise: true, // Higher is positive surprise
    time: '14:30',
    created_at: '',
  },
  {
    id: 'eco-2',
    name: 'Unemployment Rate',
    category: 'employment',
    country: 'USD',
    importance_level: 'HIGH',
    actual: '3.8%',
    forecast: '3.9%',
    previous: '3.9%',
    is_positive_surprise: true, // Lower unemployment is positive surprise
    time: '14:30',
    created_at: '',
  },
  {
    id: 'eco-3',
    name: 'Initial Jobless Claims',
    category: 'employment',
    country: 'USD',
    importance_level: 'MED',
    actual: '220K',
    forecast: '215K',
    previous: '218K',
    is_positive_surprise: false, // Higher claims is negative surprise
    time: '14:30',
    created_at: '',
  },
  // Inflation
  {
    id: 'eco-4',
    name: 'Core CPI (MoM)',
    category: 'inflation',
    country: 'USD',
    importance_level: 'HIGH',
    actual: '0.3%',
    forecast: '0.2%',
    previous: '0.2%',
    is_positive_surprise: false, // Higher CPI means hotter inflation, negative surprise for markets
    time: '14:30',
    created_at: '',
  },
  {
    id: 'eco-5',
    name: 'Core PCE Price Index (YoY)',
    category: 'inflation',
    country: 'USD',
    importance_level: 'HIGH',
    actual: '2.6%',
    forecast: '2.6%',
    previous: '2.8%',
    is_positive_surprise: true, // Lower/matching is positive surprise (in line with cooling)
    time: '14:30',
    created_at: '',
  },
  // Business Activity
  {
    id: 'eco-6',
    name: 'ISM Services PMI',
    category: 'business_activity',
    country: 'USD',
    importance_level: 'HIGH',
    actual: '52.4',
    forecast: '51.0',
    previous: '50.8',
    is_positive_surprise: true, // Expansion is positive surprise
    time: '16:00',
    created_at: '',
  },
  {
    id: 'eco-7',
    name: 'Retail Sales (MoM)',
    category: 'business_activity',
    country: 'USD',
    importance_level: 'MED',
    actual: '0.4%',
    forecast: '0.2%',
    previous: '-0.1%',
    is_positive_surprise: true,
    time: '14:30',
    created_at: '',
  },
];

// Mock Strength Meters
const FOREX_STRENGTH = [
  { symbol: 'USD', score: 8.5, direction: 'UP' },
  { symbol: 'GBP', score: 7.0, direction: 'UP' },
  { symbol: 'EUR', score: 5.2, direction: 'SIDE' },
  { symbol: 'CHF', score: 4.8, direction: 'SIDE' },
  { symbol: 'CAD', score: 3.5, direction: 'DOWN' },
  { symbol: 'JPY', score: 1.2, direction: 'DOWN' },
];

export default function MarketScreen() {
  const router = useRouter();
  const [activeSegment, setActiveSegment] = useState<'calendar' | 'scanners'>('calendar');

  const getImportanceColor = (level: string) => {
    switch (level) {
      case 'HIGH': return Colors.dark.danger;
      case 'MED': return Colors.dark.warning;
      default: return '#64748B';
    }
  };

  const getCategoryTitle = (cat: string) => {
    switch (cat) {
      case 'employment': return 'EMPLOYMENT REPORT';
      case 'inflation': return 'INFLATION INDEX (CPI/PCE)';
      default: return 'BUSINESS ACTIVITY & SALES';
    }
  };

  // Group Indicators
  const categories = ['employment', 'inflation', 'business_activity'];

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
            <Text style={styles.headerTitle}>MARKET INTELLIGENCE</Text>
            <Text style={styles.headerSubtitle}>Bloomberg Core Indicators & Scanners</Text>
          </View>
        </View>

        {/* SEGMENT SWITCHER */}
        <View style={styles.segmentContainer}>
          <TouchableOpacity
            onPress={() => setActiveSegment('calendar')}
            style={[styles.segmentBtn, activeSegment === 'calendar' && styles.activeSegmentBtn]}
          >
            <Calendar size={16} color={activeSegment === 'calendar' ? '#08111F' : '#94A3B8'} />
            <Text style={[styles.segmentText, activeSegment === 'calendar' && styles.activeSegmentText]}>Macro Calendar</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setActiveSegment('scanners')}
            style={[styles.segmentBtn, activeSegment === 'scanners' && styles.activeSegmentBtn]}
          >
            <Compass size={16} color={activeSegment === 'scanners' ? '#08111F' : '#94A3B8'} />
            <Text style={[styles.segmentText, activeSegment === 'scanners' && styles.activeSegmentText]}>Market Scanners</Text>
          </TouchableOpacity>
        </View>

        {/* ==================================================================== */}
        {/* CALENDAR VIEW */}
        {/* ==================================================================== */}
        {activeSegment === 'calendar' && (
          <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
            <View style={styles.sectionHeader}>
              <Text style={styles.mainTitle}>BLOOMBERG TERMINAL CORE</Text>
              <View style={styles.liveWrapper}>
                <View style={styles.liveDot} />
                <Text style={styles.liveText}>REALTIME NEWSFEED</Text>
              </View>
            </View>

            {categories.map((cat) => (
              <View key={cat} style={styles.categoryBlock}>
                <Text style={styles.categoryHeading}>{getCategoryTitle(cat)}</Text>
                
                <View style={styles.indicatorsList}>
                  {MOCK_ECONOMIC.filter((item) => item.category === cat).map((item) => {
                    const dotColor = getImportanceColor(item.importance_level);
                    
                    return (
                      <GlassCard key={item.id} style={styles.indicatorCard}>
                        {/* Title Row */}
                        <View style={styles.cardHeader}>
                          <View style={styles.titleInfo}>
                            <View style={[styles.importanceDot, { backgroundColor: dotColor }]} />
                            <Text style={styles.countryBadge}>{item.country}</Text>
                            <Text style={styles.timeTag}>{item.time}</Text>
                          </View>
                          <Text style={[styles.importanceText, { color: dotColor }]}>{item.importance_level}</Text>
                        </View>
                        
                        <Text style={styles.indicatorName}>{item.name}</Text>

                        {/* Values Grid */}
                        <View style={styles.valuesGrid}>
                          <View style={styles.valueCol}>
                            <Text style={styles.valLabel}>ACTUAL</Text>
                            <Text style={[
                              styles.valText,
                              item.is_positive_surprise ? styles.valPositive : styles.valNegative,
                              { fontWeight: '800' }
                            ]}>
                              {item.actual}
                            </Text>
                          </View>

                          <View style={styles.valueCol}>
                            <Text style={styles.valLabel}>FORECAST</Text>
                            <Text style={styles.valText}>{item.forecast}</Text>
                          </View>

                          <View style={styles.valueCol}>
                            <Text style={styles.valLabel}>PREVIOUS</Text>
                            <Text style={styles.valText}>{item.previous}</Text>
                          </View>
                        </View>
                      </GlassCard>
                    );
                  })}
                </View>
              </View>
            ))}
          </ScrollView>
        )}

        {/* ==================================================================== */}
        {/* SCANNERS VIEW */}
        {/* ==================================================================== */}
        {activeSegment === 'scanners' && (
          <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
            <View style={styles.sectionHeader}>
              <Text style={styles.mainTitle}>TITAN STRENGTH SYSTEMS</Text>
              <Text style={styles.scannerSubtitle}>Currency strength models calculating relative ADR velocity.</Text>
            </View>

            {/* Currency Strength Meter */}
            <GlassCard style={styles.scannerCard}>
              <Text style={styles.cardHeading}>RELATIVE CURRENCY MATRIX</Text>
              
              <View style={styles.strengthGrid}>
                {FOREX_STRENGTH.map((cur) => {
                  const barWidth = `${cur.score * 10}%`;
                  const isBull = cur.direction === 'UP';
                  const isBear = cur.direction === 'DOWN';
                  
                  return (
                    <View key={cur.symbol} style={styles.strengthRow}>
                      <Text style={styles.currencyName}>{cur.symbol}</Text>
                      
                      <View style={styles.strengthTrack}>
                        <View style={[
                          styles.strengthFill,
                          {
                            width: barWidth as any,
                            backgroundColor: isBull ? Colors.dark.success : isBear ? Colors.dark.danger : Colors.dark.secondary
                          }
                        ]} />
                      </View>
                      
                      <Text style={[
                        styles.directionText,
                        isBull ? { color: Colors.dark.success } : isBear ? { color: Colors.dark.danger } : { color: '#64748B' }
                      ]}>
                        {cur.score.toFixed(1)}
                      </Text>
                    </View>
                  );
                })}
              </View>
            </GlassCard>

            {/* Gold Scanner */}
            <GlassCard style={styles.scannerCard}>
              <View style={styles.scannerHeaderRow}>
                <Flame size={16} color={Colors.dark.gold} />
                <Text style={styles.cardHeading}>GOLD METRIC SCANNER (XAU)</Text>
              </View>

              <View style={styles.gridData}>
                <View style={styles.dataRow}>
                  <Text style={styles.dataLabel}>XAU Relative Yield Gap</Text>
                  <Text style={[styles.dataVal, { color: Colors.dark.success }]}>BULLISH (+1.8%)</Text>
                </View>

                <View style={styles.dataRow}>
                  <Text style={styles.dataLabel}>US 10-Year Real Yields</Text>
                  <Text style={styles.dataVal}>1.95% (Down -4bps)</Text>
                </View>

                <View style={styles.dataRow}>
                  <Text style={styles.dataLabel}>Liquidity Sweep Index</Text>
                  <Text style={[styles.dataVal, { color: Colors.dark.success }]}>HIGH DEMAND (Mitigating)</Text>
                </View>
              </View>
            </GlassCard>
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
  scrollContent: {
    paddingHorizontal: 24,
    paddingBottom: BottomTabInset + 40,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  mainTitle: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  scannerSubtitle: {
    color: '#64748B',
    fontSize: 13,
    lineHeight: 18,
    marginTop: 4,
    marginBottom: 20,
  },
  liveWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(239, 68, 68, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.2)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#EF4444',
  },
  liveText: {
    color: '#EF4444',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  categoryBlock: {
    marginBottom: 24,
  },
  categoryHeading: {
    color: Colors.dark.gold,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.5,
    marginBottom: 12,
  },
  indicatorsList: {
    gap: 12,
  },
  indicatorCard: {
    padding: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  titleInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  importanceDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  countryBadge: {
    color: '#ffffff',
    fontSize: 10,
    fontWeight: '800',
    backgroundColor: 'rgba(255,255,255,0.05)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  timeTag: {
    color: '#64748B',
    fontSize: 11,
    fontWeight: '600',
  },
  importanceText: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  indicatorName: {
    color: '#E2E8F0',
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 12,
  },
  valuesGrid: {
    flexDirection: 'row',
    backgroundColor: 'rgba(8, 17, 31, 0.45)',
    borderRadius: 8,
    padding: 8,
  },
  valueCol: {
    flex: 1,
    alignItems: 'center',
  },
  valLabel: {
    color: '#64748B',
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  valText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '600',
    marginTop: 4,
  },
  valPositive: {
    color: Colors.dark.success,
  },
  valNegative: {
    color: Colors.dark.danger,
  },
  scannerCard: {
    padding: 16,
    marginBottom: 16,
    gap: 12,
  },
  scannerHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  cardHeading: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1,
  },
  strengthGrid: {
    gap: 10,
  },
  strengthRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  currencyName: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '800',
    width: 38,
  },
  strengthTrack: {
    flex: 1,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.03)',
    marginHorizontal: 12,
  },
  strengthFill: {
    height: '100%',
    borderRadius: 3,
  },
  directionText: {
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'right',
    width: 28,
  },
  gridData: {
    gap: 8,
  },
  dataRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.02)',
  },
  dataLabel: {
    color: '#94A3B8',
    fontSize: 12,
  },
  dataVal: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
  },
});
