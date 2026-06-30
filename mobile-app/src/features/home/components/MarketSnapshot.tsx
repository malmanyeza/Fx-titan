import React from 'react';
import { StyleSheet, Text, View, Dimensions } from 'react-native';
import { TrendingUp, TrendingDown, RefreshCw } from 'lucide-react-native';

import { GlassCard } from '../../../components/ui/GlassCard';
import { Colors } from '../../../constants/theme';

export const MarketSnapshot: React.FC = () => {
  return (
    <View style={styles.container}>
      <View style={styles.sectionHeader}>
        <Text style={styles.title}>MARKET PULSE</Text>
        <TouchableOpacity style={styles.refreshBtn} activeOpacity={0.7}>
          <RefreshCw size={12} color="#64748B" />
          <Text style={styles.refreshText}>Live</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.grid}>
        {/* RETAIL SENTIMENT SUMMARY */}
        <GlassCard style={styles.snapCard}>
          <Text style={styles.cardHeader}>RETAIL SENTIMENT</Text>
          
          {/* Item 1: EURUSD */}
          <View style={styles.sentimentItem}>
            <View style={styles.pairHeader}>
              <Text style={styles.pair}>EURUSD</Text>
              <Text style={[styles.sentimentLabel, { color: Colors.dark.success }]}>65% Bullish</Text>
            </View>
            <View style={styles.barContainer}>
              <View style={[styles.barFill, { width: '65%', backgroundColor: Colors.dark.success }]} />
              <View style={[styles.barFill, { width: '35%', backgroundColor: Colors.dark.danger }]} />
            </View>
          </View>

          {/* Item 2: XAUUSD */}
          <View style={styles.sentimentItem}>
            <View style={styles.pairHeader}>
              <Text style={styles.pair}>XAUUSD</Text>
              <Text style={[styles.sentimentLabel, { color: Colors.dark.danger }]}>58% Bearish</Text>
            </View>
            <View style={styles.barContainer}>
              <View style={[styles.barFill, { width: '42%', backgroundColor: Colors.dark.success }]} />
              <View style={[styles.barFill, { width: '58%', backgroundColor: Colors.dark.danger }]} />
            </View>
          </View>
        </GlassCard>

        {/* COT POSITION SNAP */}
        <GlassCard style={styles.snapCard}>
          <Text style={styles.cardHeader}>COT NET POSITIONS</Text>

          {/* DXY */}
          <View style={styles.cotRow}>
            <Text style={styles.cotSymbol}>US Dollar (DXY)</Text>
            <View style={styles.valueWrapper}>
              <TrendingUp size={14} color={Colors.dark.success} />
              <Text style={[styles.cotValue, { color: Colors.dark.success }]}>+12,450</Text>
            </View>
          </View>

          {/* Gold */}
          <View style={styles.cotRow}>
            <Text style={styles.cotSymbol}>Gold Spot (XAU)</Text>
            <View style={styles.valueWrapper}>
              <TrendingUp size={14} color={Colors.dark.success} />
              <Text style={[styles.cotValue, { color: Colors.dark.success }]}>+210,800</Text>
            </View>
          </View>

          {/* JPY */}
          <View style={styles.cotRow}>
            <Text style={styles.cotSymbol}>Japanese Yen (JPY)</Text>
            <View style={styles.valueWrapper}>
              <TrendingDown size={14} color={Colors.dark.danger} />
              <Text style={[styles.cotValue, { color: Colors.dark.danger }]}>-42,100</Text>
            </View>
          </View>
        </GlassCard>
      </View>
    </View>
  );
};

// Simple stub for TouchableOpacity import since it is not defined in scope
import { TouchableOpacity as RNTouchableOpacity } from 'react-native';
const TouchableOpacity = RNTouchableOpacity;

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 24,
    marginVertical: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  title: {
    color: '#64748B',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  refreshBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255,255,255,0.02)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.04)',
  },
  refreshText: {
    color: '#64748B',
    fontSize: 10,
    fontWeight: '700',
  },
  grid: {
    flexDirection: 'row',
    gap: 12,
  },
  snapCard: {
    flex: 1,
    padding: 12,
    justifyContent: 'flex-start',
    gap: 12,
  },
  cardHeader: {
    color: '#94A3B8',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
    marginBottom: 4,
  },
  sentimentItem: {
    gap: 6,
  },
  pairHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  pair: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
  },
  sentimentLabel: {
    fontSize: 10,
    fontWeight: '700',
  },
  barContainer: {
    height: 4,
    borderRadius: 2,
    flexDirection: 'row',
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  barFill: {
    height: '100%',
  },
  cotRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cotSymbol: {
    color: '#E2E8F0',
    fontSize: 11,
    fontWeight: '500',
  },
  valueWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  cotValue: {
    fontSize: 11,
    fontWeight: '700',
  },
});
