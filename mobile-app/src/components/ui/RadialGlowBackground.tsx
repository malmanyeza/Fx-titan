import React from 'react';
import { StyleSheet, View, ViewStyle, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface RadialGlowBackgroundProps {
  children: React.ReactNode;
  style?: ViewStyle;
  showGoldGlow?: boolean;
  glowColor?: string;
}

export const RadialGlowBackground: React.FC<RadialGlowBackgroundProps> = ({
  children,
  style,
  showGoldGlow = false,
  glowColor,
}) => {
  // Use glowColor if provided, otherwise default to gold if showGoldGlow is true
  const activeGlowColor = glowColor || (showGoldGlow ? '#F5B301' : undefined);

  return (
    <LinearGradient
      colors={['#08111F', '#0B1528', '#101E38']}
      locations={[0, 0.5, 1]}
      style={[styles.container, style]}
    >
      {/* Background Volumetric Vector Glows */}
      <View style={styles.svgContainer}>
        <Svg height={SCREEN_HEIGHT} width={SCREEN_WIDTH}>
          <Defs>
            {/* Blue Ambient Glow Top Right */}
            <RadialGradient
              id="blueGlowTop"
              cx="80%"
              cy="20%"
              rx="45%"
              ry="45%"
              fx="80%"
              fy="20%"
            >
              <Stop offset="0%" stopColor="#2563EB" stopOpacity="0.22" />
              <Stop offset="60%" stopColor="#4F8BFF" stopOpacity="0.05" />
              <Stop offset="100%" stopColor="#08111F" stopOpacity="0" />
            </RadialGradient>

            {/* Blue Ambient Glow Bottom Left */}
            <RadialGradient
              id="blueGlowBottom"
              cx="20%"
              cy="80%"
              rx="55%"
              ry="55%"
              fx="20%"
              fy="80%"
            >
              <Stop offset="0%" stopColor="#1E3A8A" stopOpacity="0.18" />
              <Stop offset="60%" stopColor="#2563EB" stopOpacity="0.03" />
              <Stop offset="100%" stopColor="#08111F" stopOpacity="0" />
            </RadialGradient>

            {/* Dynamic Ambient Glow Behind Carousel */}
            {activeGlowColor && (
              <RadialGradient
                id="dynamicGlow"
                cx="50%"
                cy="58%"
                rx="55%"
                ry="55%"
                fx="50%"
                fy="58%"
              >
                <Stop offset="0%" stopColor={activeGlowColor} stopOpacity="0.16" />
                <Stop offset="50%" stopColor={activeGlowColor} stopOpacity="0.04" />
                <Stop offset="100%" stopColor="#08111F" stopOpacity="0" />
              </RadialGradient>
            )}
          </Defs>

          {/* Render Vector Glow Surfaces */}
          <Circle cx={SCREEN_WIDTH * 0.8} cy={SCREEN_HEIGHT * 0.2} r={SCREEN_WIDTH * 0.9} fill="url(#blueGlowTop)" />
          <Circle cx={SCREEN_WIDTH * 0.2} cy={SCREEN_HEIGHT * 0.8} r={SCREEN_WIDTH * 0.9} fill="url(#blueGlowBottom)" />
          {activeGlowColor && (
            <Circle cx={SCREEN_WIDTH * 0.5} cy={SCREEN_HEIGHT * 0.58} r={SCREEN_WIDTH * 0.85} fill="url(#dynamicGlow)" />
          )}
        </Svg>
      </View>

      {/* Inner Screen Content */}
      <View style={styles.content}>{children}</View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  svgContainer: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 0,
  },
  content: {
    flex: 1,
    zIndex: 1,
  },
});
