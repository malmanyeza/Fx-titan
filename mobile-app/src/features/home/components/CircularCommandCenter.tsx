import React from 'react';
import { StyleSheet, Text, View, Dimensions, TouchableOpacity, Image } from 'react-native';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  interpolate,
  runOnJS,
} from 'react-native-reanimated';
import { useRouter } from 'expo-router';
import { BookOpen, ShoppingBag, Info, FileText, TrendingUp, Layers, ChevronLeft, ChevronRight } from 'lucide-react-native';
import Svg, { Path, Defs, LinearGradient as SvgLinearGradient, Stop as SvgStop } from 'react-native-svg';

import { Colors } from '../../../constants/theme';

const CAROUSEL_IMAGES: Record<string, any> = {
  ACADEMY: require('../../../../assets/images/academy_card.png'),
  STORE: require('../../../../assets/images/store_card.png'),
  ABOUT: require('../../../../assets/images/about_card.png'),
  LIBRARY: require('../../../../assets/images/library_card.png'),
  FUNDAMENTALS: require('../../../../assets/images/fundamentals_card.png'),
  SERVICES: require('../../../../assets/images/services_card.png'),
};

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_WIDTH = SCREEN_WIDTH * 0.26;
const CARD_HEIGHT = 180;
const HORIZONTAL_RADIUS = SCREEN_WIDTH * 0.40;

interface CarouselCardItem {
  title: string;
  subtitle: string;
  icon: any;
  route: string;
  tabIndex?: number;
  color: string;
  scale?: number;
}

const CAROUSEL_CARDS: CarouselCardItem[] = [
  {
    title: 'ACADEMY',
    subtitle: 'Master macro-trading lessons & tutorials',
    icon: BookOpen,
    route: '/(tabs)/academy',
    color: '#3B82F6',
    scale: 1.0,
  },
  {
    title: 'STORE',
    subtitle: 'Purchase premium indicators & VIP upgrades',
    icon: ShoppingBag,
    route: '/verification',
    color: Colors.dark.gold,
    scale: 1.0,
  },
  {
    title: 'ABOUT',
    subtitle: 'Learn about the FX Titan algorithms & platform',
    icon: Info,
    route: '/(tabs)/profile',
    color: '#EC4899',
    scale: 1.0,
  },
  {
    title: 'LIBRARY',
    subtitle: 'Download PDF guides & trading manuals',
    icon: FileText,
    route: '/(tabs)/resources',
    tabIndex: 0,
    color: '#8B5CF6',
    scale: 1.0,
  },
  {
    title: 'FUNDAMENTALS',
    subtitle: 'CFTC COT report charts & retail sentiments',
    icon: TrendingUp,
    route: '/(tabs)/resources',
    tabIndex: 1, // Points to Sentiment / COT section
    color: '#10B981',
    scale: 1.0,
  },
  {
    title: 'SERVICES',
    subtitle: 'Explore custom trading tools, VPS & priority support',
    icon: Layers,
    route: '/(tabs)/profile',
    color: '#F97316',
    scale: 1.0,
  },
];

// Custom Curved Glass Panel using SVG to physically warp the borders of the card
const CurvedGlassPanel: React.FC<{
  width: number;
  height: number;
  glow: boolean;
  glowColor: string;
  isBack: boolean;
  bgImage: any;
  scale?: number;
  children: React.ReactNode;
}> = ({ width, height, glow, glowColor, isBack, bgImage, scale = 1.0, children }) => {
  const borderRadius = 16; // Standard app card border radius
  
  // Flat rounded rectangle path data (no vertical top/bottom barrel curvature)
  const pathData = `
    M ${borderRadius},0 
    L ${width - borderRadius},0 
    A ${borderRadius},${borderRadius} 0 0 1 ${width},${borderRadius} 
    L ${width},${height - borderRadius} 
    A ${borderRadius},${borderRadius} 0 0 1 ${width - borderRadius},${height} 
    L ${borderRadius},${height} 
    A ${borderRadius},${borderRadius} 0 0 1 0,${height - borderRadius} 
    L 0,${borderRadius} 
    A ${borderRadius},${borderRadius} 0 0 1 ${borderRadius},0 
    Z
  `;

  // Safe ID generator for SVG gradients
  const gradId = glowColor.replace('#', '');

  return (
    <View style={{ width, height, position: 'relative' }}>
      {/* Active Glow Backdrop */}
      {glow && (
        <View
          style={[
            StyleSheet.absoluteFillObject,
            {
              backgroundColor: glowColor,
              opacity: 0.12,
              borderRadius: 16,
              transform: [{ scale: 0.95 }],
              shadowColor: glowColor,
              shadowOpacity: 0.7,
              shadowRadius: 20,
              elevation: 8,
            },
          ]}
        />
      )}

      {/* SVG Background Panel */}
      <Svg width={width} height={height} style={StyleSheet.absoluteFillObject}>
        <Defs>
          <SvgLinearGradient id={`glassGrad-${gradId}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <SvgStop offset="0%" stopColor="#FFFFFF" />
            <SvgStop offset="100%" stopColor="#FFFFFF" />
          </SvgLinearGradient>
          <SvgLinearGradient id={`borderGrad-${gradId}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <SvgStop offset="0%" stopColor="rgba(255, 255, 255, 0.12)" />
            <SvgStop offset="40%" stopColor="rgba(255, 255, 255, 0.04)" />
            <SvgStop offset="100%" stopColor={glow ? `${glowColor}40` : 'rgba(255, 255, 255, 0.02)'} />
          </SvgLinearGradient>
        </Defs>

        <Path
          d={pathData}
          fill={`url(#glassGrad-${gradId})`}
        />
      </Svg>

      {/* Background Image Card overlay */}
      <View style={[
        StyleSheet.absoluteFillObject, 
        { 
          width: '100%',
          height: '100%',
          borderRadius: 16, 
          overflow: 'hidden', 
          opacity: 1.0,
          borderWidth: 1,
          borderColor: glow ? `${glowColor}60` : 'rgba(15, 23, 42, 0.08)'
        }
      ]}>
        <Image
          source={bgImage}
          style={{ width: '100%', height: '100%', transform: [{ scale }] }}
          resizeMode="contain"
        />
      </View>

      {/* Content Overlay */}
      <View style={[StyleSheet.absoluteFillObject, { paddingHorizontal: 8, paddingTop: 14, paddingBottom: 10 }]}>
        {children}
      </View>
    </View>
  );
};

interface CircularCommandCenterProps {
  onActiveCardChange?: (card: CarouselCardItem) => void;
}

export const CircularCommandCenter: React.FC<CircularCommandCenterProps> = ({ onActiveCardChange }) => {
  const router = useRouter();
  
  // Shared values for rotation angle (in radians)
  const rotation = useSharedValue(0);
  const startRotation = useSharedValue(0);
  
  // Active index state (tracked on JS side for labels & glowing highlights)
  const [activeIndex, setActiveIndex] = React.useState(0);

  React.useEffect(() => {
    if (onActiveCardChange) {
      onActiveCardChange(CAROUSEL_CARDS[0]);
    }
  }, []);

  const updateActiveIndexOnJS = (angle: number) => {
    const numItems = CAROUSEL_CARDS.length;
    const step = (2 * Math.PI) / numItems;
    
    // Find index closest to front (angle = 0)
    const normalizedRot = -angle % (2 * Math.PI);
    const positiveRot = normalizedRot < 0 ? normalizedRot + 2 * Math.PI : normalizedRot;
    
    const rawIndex = Math.round(positiveRot / step) % numItems;
    const finalIndex = (rawIndex + numItems) % numItems;
    
    setActiveIndex(finalIndex);
    if (onActiveCardChange) {
      onActiveCardChange(CAROUSEL_CARDS[finalIndex]);
    }
  };

  // Drag Gesture to spin the cards
  const panGesture = Gesture.Pan()
    .onStart(() => {
      startRotation.value = rotation.value;
    })
    .onUpdate((event: any) => {
      // Scale translation: dragging 260px translates to 1 full radian rotation
      rotation.value = startRotation.value + event.translationX / 260;
    })
    .onEnd(() => {
      const step = (2 * Math.PI) / CAROUSEL_CARDS.length;
      const targetRotation = Math.round(rotation.value / step) * step;
      
      rotation.value = withSpring(targetRotation, {
        damping: 18,
        stiffness: 90,
      });

      // Update index
      runOnJS(updateActiveIndexOnJS)(targetRotation);
    });

  const handleItemPress = (item: CarouselCardItem) => {
    if (item.route) {
      if (item.tabIndex !== undefined) {
        router.push({
          pathname: item.route as any,
          params: { tab: item.tabIndex }
        });
      } else {
        router.push(item.route as any);
      }
    }
  };

  // Rotate specific card to front when tapped
  const rotateToCard = (idx: number) => {
    const step = (2 * Math.PI) / CAROUSEL_CARDS.length;
    const currentRot = rotation.value;
    const baseTarget = -idx * step;
    const twoPI = 2 * Math.PI;
    const k = Math.round((currentRot - baseTarget) / twoPI);
    const targetRotation = baseTarget + k * twoPI;

    rotation.value = withSpring(targetRotation, {
      damping: 18,
      stiffness: 90,
    });
    setActiveIndex(idx);
    if (onActiveCardChange) {
      onActiveCardChange(CAROUSEL_CARDS[idx]);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.labelTitle}>TITAN CORE SYSTEMS</Text>

      <GestureDetector gesture={panGesture}>
        <View style={styles.carouselWrapper}>
          
          {CAROUSEL_CARDS.map((item, index) => {
            const angleOffset = (index * 2 * Math.PI) / CAROUSEL_CARDS.length;

            const animatedCardStyle = useAnimatedStyle(() => {
              // Current card angle in the circle
              const angle = angleOffset + rotation.value;
              const cosVal = Math.cos(angle);
              
              // Smoothly shift back cards to show in the gaps while looking perfectly horizontal
              const angleShift = cosVal < 0 ? -0.42 * cosVal : 0;
              const adjustedAngle = angle + angleShift;
              
              // 3D elliptical coordinates (Symmetric center-aligned merry-go-round)
              const tx = HORIZONTAL_RADIUS * Math.sin(adjustedAngle);
              const ty = 0; // Flat eye-line (perfect vertical and horizontal center)
              
              // Scale: Front-most is 1.15x, back-most is 0.55x
              const adjCosVal = Math.cos(adjustedAngle); 
              const scale = interpolate(adjCosVal, [-1, 1], [0.55, 1.15]);
              
              // Opacity: Front-most is fully solid, back is faded (made slightly brighter to show in gaps)
              const opacity = interpolate(adjCosVal, [-1, 1], [0.38, 1.0]);
              
              // Normalize angle to [-PI, PI] to prevent React Native interpolation jumps
              let normAngle = adjustedAngle % (2 * Math.PI);
              if (normAngle > Math.PI) normAngle -= 2 * Math.PI;
              if (normAngle < -Math.PI) normAngle += 2 * Math.PI;
              
              // rotateY aligns cards along the circle curvature (true 3D cylinder tangent)
              // Positive sign rotates outer edges away from camera, making them appear shorter in height
              const rotateY = `${normAngle * (180 / Math.PI) * 0.85}deg`;

              return {
                transform: [
                  { perspective: 600 }, // Pronounced perspective to warp flat planes in 3D
                  { translateX: tx },
                  { translateY: ty },
                  { rotateY },
                  { scale },
                ],
                opacity,
                zIndex: Math.round((adjCosVal + 1) * 100),
              };
            });

            const IconComponent = item.icon;

            return (
              <Animated.View
                key={index}
                style={[
                  styles.cardContainer,
                  animatedCardStyle,
                  { width: CARD_WIDTH, height: CARD_HEIGHT }
                ]}
              >
                <CurvedGlassPanel
                  width={CARD_WIDTH}
                  height={CARD_HEIGHT}
                  glow={activeIndex === index}
                  glowColor={item.color}
                  isBack={Math.min(Math.abs(index - activeIndex), CAROUSEL_CARDS.length - Math.abs(index - activeIndex)) >= 2}
                  bgImage={CAROUSEL_IMAGES[item.title]}
                  scale={item.scale}
                >
                  <TouchableOpacity
                    activeOpacity={0.85}
                    onPress={() => {
                      if (activeIndex === index) {
                        handleItemPress(item);
                      } else {
                        rotateToCard(index);
                      }
                    }}
                    style={styles.touchArea}
                  >
                    <Text 
                      style={[
                        styles.cardTitle, 
                        { color: activeIndex === index ? '#0F172A' : '#64748B' }
                      ]} 
                      numberOfLines={1}
                    >
                      {item.title}
                    </Text>
                  </TouchableOpacity>
                </CurvedGlassPanel>
              </Animated.View>
            );
          })}

        </View>
      </GestureDetector>

      {/* Navigation Controls (Arrows + Pagination Dots) */}
      <View style={styles.navControlsRow}>
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={() => rotateToCard((activeIndex - 1 + CAROUSEL_CARDS.length) % CAROUSEL_CARDS.length)}
        style={[styles.arrowBtn, { borderColor: `${CAROUSEL_CARDS[activeIndex].color}40` }]}
      >
        <ChevronLeft size={28} color={CAROUSEL_CARDS[activeIndex].color} />
      </TouchableOpacity>

      {/* Pagination Dots */}
      <View style={styles.dotsContainer}>
        {CAROUSEL_CARDS.map((item, idx) => {
          const isActive = idx === activeIndex;
          return (
            <TouchableOpacity
              key={idx}
              activeOpacity={0.7}
              onPress={() => rotateToCard(idx)}
              style={[
                styles.dot,
                isActive
                  ? [styles.activeDot, { backgroundColor: item.color, shadowColor: item.color }]
                  : styles.inactiveDot
              ]}
            />
          );
        })}
      </View>

      <TouchableOpacity
        activeOpacity={0.7}
        onPress={() => rotateToCard((activeIndex + 1) % CAROUSEL_CARDS.length)}
        style={[styles.arrowBtn, { borderColor: `${CAROUSEL_CARDS[activeIndex].color}40` }]}
      >
        <ChevronRight size={28} color={CAROUSEL_CARDS[activeIndex].color} />
      </TouchableOpacity>
      </View>
      
      <Text style={styles.helperText}>Swipe, tap cards or use arrows to rotate systems</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 36,
    marginBottom: 20,
  },
  labelTitle: {
    color: '#64748B',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 4,
    marginBottom: 8,
  },
  carouselWrapper: {
    width: SCREEN_WIDTH,
    height: 260,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardContainer: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
  },
  touchArea: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingBottom: 10,
  },
  iconWrapper: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardTitle: {
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 1,
    textAlign: 'center',
  },
  helperText: {
    color: '#64748B',
    fontSize: 10,
    fontWeight: '500',
    marginTop: 8,
    letterSpacing: 1,
  },
  navControlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 20,
    marginTop: 10,
    marginBottom: 4,
  },
  arrowBtn: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dotsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  inactiveDot: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
  },
  activeDot: {
    width: 14,
    height: 6,
    borderRadius: 3,
    shadowOpacity: 0.6,
    shadowRadius: 6,
    elevation: 2,
  },
});
