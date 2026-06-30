import React, { useState } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, Image, Share, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Play, Pause, ChevronLeft, Share2, Award, Clock, HelpCircle, Download } from 'lucide-react-native';

import { RadialGlowBackground } from '../../components/ui/RadialGlowBackground';
import { GlassCard } from '../../components/ui/GlassCard';
import { Colors } from '../../constants/theme';

export default function VideoPlayerScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const [isPlaying, setIsPlaying] = useState(false);

  // Mock details mapper
  const getVideoDetails = (idVal: string | string[]) => {
    switch (idVal) {
      case 'lesson-1':
        return {
          title: 'NFP Trading Blueprint',
          category: 'Fundamentals',
          desc: 'This module breaks down the direct correlation between Non-Farm Payroll releases and structural market liquidity setups. You will learn the exact 3-step blueprint to execute post-news reversals safely.',
          duration: '20 mins',
          difficulty: 'Intermediate',
          image: 'https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?q=80&w=600&auto=format&fit=crop',
        };
      case 'lesson-2':
        return {
          title: 'Interest Rate Differentials',
          category: 'Macro Economics',
          desc: 'A comprehensive study of Central Bank currency interest rates, G10 yield spreads, and quantitative tightening cycles shaping macro-trend directions.',
          duration: '25 mins',
          difficulty: 'Advanced',
          image: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?q=80&w=600&auto=format&fit=crop',
        };
      case 'lesson-3':
        return {
          title: 'Institutional Liquidity Sweeps',
          category: 'Technical Analysis',
          desc: 'Identify where banks cluster stop losses, how they mitigate massive positions, and how to execute entries alongside institutional order blocks.',
          duration: '35 mins',
          difficulty: 'Expert',
          image: 'https://images.unsplash.com/photo-1642390091310-20025ab80458?q=80&w=600&auto=format&fit=crop',
        };
      case 'lesson-4':
        return {
          title: 'Commitment of Traders (COT) Core',
          category: 'Titan Systems',
          desc: 'A complete breakdown of tracking commercial hedging and speculative long/short position margins using monthly CFTC publications.',
          duration: '46 mins',
          difficulty: 'VIP Masterclass',
          image: 'https://images.unsplash.com/photo-1559526324-4b87b5e36e44?q=80&w=600&auto=format&fit=crop',
        };
      default:
        return {
          title: 'Central Bank Liquidity Cycles',
          category: 'Titan Systems',
          desc: 'Unlock central bank M2 liquidity indicators and learn how to anticipate major risk-on currency expansions.',
          duration: '53 mins',
          difficulty: 'VVIP Premium',
          image: 'https://images.unsplash.com/photo-1601597111158-2fceff292cdc?q=80&w=600&auto=format&fit=crop',
        };
    }
  };

  const details = getVideoDetails(id);

  const handleShare = async () => {
    try {
      await Share.share({
        message: `Learning ${details.title} on FX Titan Hub! The premium terminal for forex traders.`,
      });
    } catch (error: any) {
      console.error(error.message);
    }
  };

  const handleDownload = () => {
    Alert.alert('Offline Download', 'This video module has been added to your local background download queue.');
  };

  return (
    <RadialGlowBackground>
      <View style={styles.container}>
        
        {/* HEADER BAR */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn} activeOpacity={0.7}>
            <ChevronLeft size={24} color="#ffffff" />
            <Text style={styles.backText}>Close</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={handleShare} style={styles.actionBtn} activeOpacity={0.7}>
            <Share2 size={18} color="#ffffff" />
          </TouchableOpacity>
        </View>

        {/* SIMULATED VIDEO PLAYER */}
        <GlassCard style={styles.playerContainer} borderRadius={16}>
          <Image source={{ uri: details.image }} style={styles.playerImage} />
          
          {/* Controls Overlay */}
          <View style={styles.controlsOverlay}>
            <TouchableOpacity
              onPress={() => setIsPlaying(!isPlaying)}
              style={styles.playPauseBtn}
              activeOpacity={0.8}
            >
              {isPlaying ? (
                <Pause size={28} color="#08111F" />
              ) : (
                <Play size={28} color="#08111F" style={{ marginLeft: 4 }} />
              )}
            </TouchableOpacity>
            
            {/* Progress Bar Mock */}
            <View style={styles.progressBarWrapper}>
              <View style={styles.progressBarTrack}>
                <View style={[styles.progressBarFill, { width: isPlaying ? '35%' : '0%' }]} />
              </View>
              <Text style={styles.progressTime}>{isPlaying ? '07:14' : '00:00'} / {details.duration}</Text>
            </View>
          </View>
        </GlassCard>

        {/* LESSON DETAILS AND TABS */}
        <ScrollView showsVerticalScrollIndicator={false} style={styles.detailsScroll}>
          <View style={styles.titleSection}>
            <Text style={styles.categoryTag}>{details.category.toUpperCase()}</Text>
            <Text style={styles.videoTitle}>{details.title}</Text>
          </View>

          {/* Quick Stats Grid */}
          <View style={styles.statsGrid}>
            <View style={styles.statBox}>
              <Clock size={16} color={Colors.dark.secondary} />
              <View>
                <Text style={styles.statLabel}>DURATION</Text>
                <Text style={styles.statValue}>{details.duration}</Text>
              </View>
            </View>

            <View style={styles.statBox}>
              <Award size={16} color={Colors.dark.gold} />
              <View>
                <Text style={styles.statLabel}>DIFFICULTY</Text>
                <Text style={styles.statValue}>{details.difficulty}</Text>
              </View>
            </View>
          </View>

          {/* Description */}
          <Text style={styles.heading}>Lesson Overview</Text>
          <Text style={styles.overviewText}>{details.desc}</Text>

          {/* Resources card */}
          <Text style={styles.heading}>Supporting Material</Text>
          <GlassCard style={styles.resourceCard}>
            <View style={styles.resourceInfo}>
              <HelpCircle size={20} color={Colors.dark.secondary} />
              <View>
                <Text style={styles.resourceTitle}>{details.title} Guide.pdf</Text>
                <Text style={styles.resourceDesc}>PDF Guide • 2.4 MB</Text>
              </View>
            </View>
            <TouchableOpacity onPress={handleDownload} style={styles.downloadBtn} activeOpacity={0.7}>
              <Download size={16} color="#ffffff" />
            </TouchableOpacity>
          </GlassCard>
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    marginBottom: 20,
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
  actionBtn: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: 'rgba(16, 30, 56, 0.45)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  playerContainer: {
    padding: 0,
    height: 200,
    marginHorizontal: 24,
    overflow: 'hidden',
    position: 'relative',
  },
  playerImage: {
    width: '100%',
    height: '100%',
  },
  controlsOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(8, 17, 31, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  playPauseBtn: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Colors.dark.gold,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: Colors.dark.gold,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
  },
  progressBarWrapper: {
    position: 'absolute',
    bottom: 12,
    left: 12,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  progressBarTrack: {
    flex: 1,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: Colors.dark.secondary,
    borderRadius: 2,
  },
  progressTime: {
    color: '#ffffff',
    fontSize: 10,
    fontWeight: '700',
  },
  detailsScroll: {
    paddingHorizontal: 24,
    paddingTop: 24,
  },
  titleSection: {
    marginBottom: 16,
  },
  categoryTag: {
    color: Colors.dark.secondary,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 2,
    marginBottom: 6,
  },
  videoTitle: {
    color: '#ffffff',
    fontSize: 22,
    fontWeight: '800',
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 24,
  },
  statBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: 'rgba(16, 30, 56, 0.45)',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  statLabel: {
    color: '#64748B',
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 1,
  },
  statValue: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
    marginTop: 2,
  },
  heading: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: 0.5,
    marginBottom: 10,
    marginTop: 10,
  },
  overviewText: {
    color: '#94A3B8',
    fontSize: 14,
    lineHeight: 22,
    marginBottom: 20,
  },
  resourceCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    marginBottom: 50,
  },
  resourceInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  resourceTitle: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '600',
  },
  resourceDesc: {
    color: '#64748B',
    fontSize: 11,
    marginTop: 2,
  },
  downloadBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
