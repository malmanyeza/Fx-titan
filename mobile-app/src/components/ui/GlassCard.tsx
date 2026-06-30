import React from 'react';
import { StyleSheet, View, ViewStyle, Platform } from 'react-native';
import { BlurView } from 'expo-blur';
import { GlassTokens } from '../../constants/theme';

interface GlassCardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  intensity?: number;
  tint?: 'light' | 'dark' | 'default';
  borderRadius?: number;
  borderColor?: string;
  glow?: boolean; // Gold glow for VIP
  glowColor?: string;
}

export const GlassCard: React.FC<GlassCardProps> = ({
  children,
  style,
  intensity = GlassTokens.blurIntensity,
  tint = GlassTokens.blurTint,
  borderRadius = GlassTokens.borderRadius,
  borderColor = GlassTokens.borderColor,
  glow = false,
  glowColor = '#F5B301',
}) => {
  const containerStyle: ViewStyle = {
    borderRadius,
    overflow: 'hidden',
    borderWidth: GlassTokens.borderWidth,
    borderColor: glow ? glowColor : borderColor,
    backgroundColor: Platform.OS === 'android' ? 'rgba(16, 30, 56, 0.75)' : 'rgba(11, 21, 40, 0.45)',
    ...style,
  };

  // iOS Native frosted blur
  if (Platform.OS === 'ios') {
    return (
      <BlurView intensity={intensity} tint={tint} style={containerStyle}>
        {/* Subtle reflection overlay */}
        <View style={styles.reflectionOverlay} />
        <View style={styles.innerContent}>{children}</View>
      </BlurView>
    );
  }

  // Android & Web fallback design
  return (
    <View style={containerStyle}>
      <View style={[styles.androidShadow, { borderRadius }]} />
      {/* Light accent gradient overlay mockup */}
      <View style={[styles.reflectionOverlay, { opacity: 0.03 }]} />
      <View style={styles.innerContent}>{children}</View>
    </View>
  );
};

const styles = StyleSheet.create({
  innerContent: {
    padding: 16,
  },
  reflectionOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
  },
  androidShadow: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#0B1528',
    opacity: 0.45,
    zIndex: -1,
  },
});
