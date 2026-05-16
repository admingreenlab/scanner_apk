// src/screens/HomeScreen.tsx
import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Dimensions,
  StatusBar,
  Platform,
} from 'react-native';

const { width } = Dimensions.get('window');

interface Props {
  navigation: any;
}

const JEWELRY = [
  { icon: '💍', label: 'Ring' },
  { icon: '💎', label: 'Necklace' },
];

const HomeScreen: React.FC<Props> = ({ navigation }) => {
  const fadeAnim   = useRef(new Animated.Value(0)).current;
  const slideAnim  = useRef(new Animated.Value(30)).current;
  const scaleAnim  = useRef(new Animated.Value(0.85)).current;
  const pulseAnim  = useRef(new Animated.Value(1)).current;
  const ringAnim1  = useRef(new Animated.Value(0.8)).current;
  const ringAnim2  = useRef(new Animated.Value(0.8)).current;

  // Jewelry switcher
  const [jewelryIndex, setJewelryIndex] = useState(0);
  const jewelryFade  = useRef(new Animated.Value(1)).current;
  const jewelryScale = useRef(new Animated.Value(1)).current;
  const labelFade    = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // ── Entrance ──────────────────────────────────────────────────────────
    Animated.parallel([
      Animated.timing(fadeAnim,  { toValue: 1, duration: 700, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, tension: 50, friction: 8, useNativeDriver: true }),
      Animated.spring(scaleAnim, { toValue: 1, tension: 50, friction: 8, useNativeDriver: true }),
    ]).start();

    // ── Diamond pulse ─────────────────────────────────────────────────────
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.08, duration: 1200, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1,    duration: 1200, useNativeDriver: true }),
      ])
    ).start();

    // ── Rings ─────────────────────────────────────────────────────────────
    Animated.loop(
      Animated.sequence([
        Animated.timing(ringAnim1, { toValue: 1.15, duration: 1800, useNativeDriver: true }),
        Animated.timing(ringAnim1, { toValue: 0.8,  duration: 1800, useNativeDriver: true }),
      ])
    ).start();

    setTimeout(() => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(ringAnim2, { toValue: 1.15, duration: 1800, useNativeDriver: true }),
          Animated.timing(ringAnim2, { toValue: 0.8,  duration: 1800, useNativeDriver: true }),
        ])
      ).start();
    }, 600);

    // ── Jewelry switcher every 2 s ────────────────────────────────────────
    const interval = setInterval(() => {
      // Fade + scale out
      Animated.parallel([
        Animated.timing(jewelryFade,  { toValue: 0, duration: 300, useNativeDriver: true }),
        Animated.timing(jewelryScale, { toValue: 0.5, duration: 300, useNativeDriver: true }),
        Animated.timing(labelFade,    { toValue: 0, duration: 200, useNativeDriver: true }),
      ]).start(() => {
        // Swap icon
        setJewelryIndex(prev => (prev + 1) % JEWELRY.length);

        // Fade + scale in
        Animated.parallel([
          Animated.timing(jewelryFade,  { toValue: 1, duration: 400, useNativeDriver: true }),
          Animated.spring(jewelryScale, { toValue: 1, tension: 120, friction: 6, useNativeDriver: true }),
          Animated.timing(labelFade,    { toValue: 1, duration: 400, useNativeDriver: true }),
        ]).start();
      });
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0A0A0A" />

      {/* Background decoration */}
      <View style={styles.bgCircle1} />
      <View style={styles.bgCircle2} />

      {/* Top brand */}
      <Animated.View style={[styles.topBar, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
        <Text style={styles.brandName}>JEWELRY</Text>
        <Text style={styles.brandSub}>PRO SCANNER</Text>
      </Animated.View>

      {/* Center hero */}
      <Animated.View style={[styles.heroSection, { opacity: fadeAnim, transform: [{ scale: scaleAnim }] }]}>

        {/* Pulsing rings */}
        <Animated.View style={[styles.ring, styles.ring2, { transform: [{ scale: ringAnim2 }] }]} />
        <Animated.View style={[styles.ring, styles.ring1, { transform: [{ scale: ringAnim1 }] }]} />

        {/* Jewelry switcher */}
        <Animated.View style={[
          styles.diamondWrapper,
          { transform: [{ scale: pulseAnim }] },
        ]}>
          <Animated.Text style={[
            styles.diamondIcon,
            { opacity: jewelryFade, transform: [{ scale: jewelryScale }] },
          ]}>
            {JEWELRY[jewelryIndex].icon}
          </Animated.Text>
        </Animated.View>

        {/* Animated label below icon */}
        <Animated.View style={[styles.labelWrapper, { opacity: labelFade }]}>
          {JEWELRY.map((item, i) => (
            <View
              key={item.label}
              style={[
                styles.labelDot,
                i === jewelryIndex && styles.labelDotActive,
              ]}
            />
          ))}
        </Animated.View>

        <Text style={styles.heroTitle}>Scan & Discover</Text>
        <Text style={styles.heroSubtitle}>
          Point your camera at any Jewelry{'\n'}QR code to view full details
        </Text>
      </Animated.View>

      {/* Feature pills */}
      <Animated.View style={[styles.featuresRow, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
        <FeaturePill icon="⚡" label="Instant Results" />
        <FeaturePill icon="🔒" label="Verified Data" />
        <FeaturePill icon="📊" label="Full Specs" />
      </Animated.View>

      {/* Scan button */}
      <Animated.View style={[styles.bottomSection, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
        <TouchableOpacity
          style={styles.scanButton}
          onPress={() => navigation.navigate('Scanner')}
          activeOpacity={0.85}
        >
          <Text style={styles.scanButtonIcon}>📷</Text>
          <Text style={styles.scanButtonText}>SCAN QR CODE</Text>
        </TouchableOpacity>

        <Text style={styles.footerNote}>
          Place QR code inside the scan frame{'\n'}for accurate detection
        </Text>
      </Animated.View>
    </View>
  );
};

const FeaturePill = ({ icon, label }: { icon: string; label: string }) => (
  <View style={styles.pill}>
    <Text style={styles.pillIcon}>{icon}</Text>
    <Text style={styles.pillLabel}>{label}</Text>
  </View>
);

const GOLD = '#D4AF37';
const DARK = '#0A0A0A';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: DARK,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingBottom: Platform.OS === 'ios' ? 50 : 32,
    paddingHorizontal: 24,
  },

  // Background
  bgCircle1: {
    position: 'absolute',
    width: width * 1.2,
    height: width * 1.2,
    borderRadius: width * 0.6,
    backgroundColor: 'rgba(212,175,55,0.04)',
    top: -width * 0.4,
    left: -width * 0.1,
  },
  bgCircle2: {
    position: 'absolute',
    width: width * 0.8,
    height: width * 0.8,
    borderRadius: width * 0.4,
    backgroundColor: 'rgba(212,175,55,0.03)',
    bottom: -width * 0.2,
    right: -width * 0.2,
  },

  // Top brand
  topBar: { alignItems: 'center', marginTop: 8 },
  brandName: { color: GOLD, fontSize: 22, fontWeight: '900', letterSpacing: 6 },
  brandSub: { color: 'rgba(255,255,255,0.3)', fontSize: 11, letterSpacing: 4, marginTop: 2 },

  // Hero
  heroSection: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    marginVertical: 24,
  },
  ring: {
    position: 'absolute',
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(212,175,55,0.15)',
  },
  ring1: { width: 200, height: 200 },
  ring2: { width: 260, height: 260 },

  diamondWrapper: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#141414',
    borderWidth: 2,
    borderColor: 'rgba(212,175,55,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    shadowColor: GOLD,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 12,
  },
  diamondIcon: { fontSize: 56 },

  // Dot indicators
  labelWrapper: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 24,
    alignItems: 'center',
  },
  labelDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(212,175,55,0.25)',
  },
  labelDotActive: {
    width: 18,
    height: 6,
    borderRadius: 3,
    backgroundColor: GOLD,
  },

  heroTitle: {
    color: '#FFFFFF',
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: 0.5,
    marginBottom: 12,
    textAlign: 'center',
  },
  heroSubtitle: {
    color: 'rgba(255,255,255,0.45)',
    fontSize: 15,
    lineHeight: 24,
    textAlign: 'center',
    letterSpacing: 0.3,
  },

  // Feature pills
  featuresRow: { flexDirection: 'row', gap: 10, marginBottom: 32 },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#141414',
    borderWidth: 1,
    borderColor: 'rgba(212,175,55,0.2)',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 5,
  },
  pillIcon: { fontSize: 13 },
  pillLabel: { color: 'rgba(255,255,255,0.6)', fontSize: 11, fontWeight: '600', letterSpacing: 0.3 },

  // Bottom
  bottomSection: { width: '100%', alignItems: 'center' },
  scanButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: GOLD,
    borderRadius: 32,
    paddingVertical: 18,
    paddingHorizontal: 48,
    width: '100%',
    gap: 10,
    shadowColor: GOLD,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 10,
  },
  scanButtonIcon: { fontSize: 20 },
  scanButtonText: { color: '#000', fontSize: 16, fontWeight: '900', letterSpacing: 2 },
  footerNote: {
    color: 'rgba(255,255,255,0.25)',
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 20,
    marginTop: 16,
  },
});

export default HomeScreen;