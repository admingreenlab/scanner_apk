// src/screens/ScannerScreen.tsx
import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  Animated,
  Dimensions,
  Alert,
  Platform,
} from 'react-native';
import {
  Camera,
  useCameraDevice,
  useCodeScanner,
} from 'react-native-vision-camera';
import { fetchStoneById } from '../utils/api';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width, height } = Dimensions.get('window');
const FRAME_SIZE = width * 0.72;
const GOLD = '#D4AF37';
const DARK = '#0A0A0A';
const OVERLAY_COLOR = 'rgba(0,0,0,0.72)';

interface Props {
  navigation: any;
}

const ScannerScreen: React.FC<Props> = ({ navigation }) => {
  const [isScanning, setIsScanning] = useState(true);
  const [loading, setLoading] = useState(false);
  const [scannedId, setScannedId] = useState<string | null>(null);
  const [torchOn, setTorchOn] = useState(false);
  const [hasPermission, setHasPermission] = useState(false);

  // ✅ Vision Camera device
  const device = useCameraDevice('back');

  // Animations
  const scanLineAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  // Request camera permission on mount
  useEffect(() => {
    (async () => {
      const status = await Camera.requestCameraPermission();
      setHasPermission(status === 'granted');
    })();
    startAnimations();
  }, []);

  const startAnimations = () => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(scanLineAnim, {
          toValue: FRAME_SIZE - 4,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(scanLineAnim, {
          toValue: 0,
          duration: 2000,
          useNativeDriver: true,
        }),
      ])
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.08,
          duration: 900,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 900,
          useNativeDriver: true,
        }),
      ])
    ).start();
  };

  // ✅ Ref guard prevents duplicate scans between re-renders
  const isScanningRef = useRef(true);

  const handleScanned = useCallback(
    async (data: string) => {
      if (!isScanningRef.current || loading) return;
      isScanningRef.current = false; // lock immediately (sync)
      setIsScanning(false);
      setScannedId(data);
      setLoading(true);

      try {
        const stoneData = await fetchStoneById(data);
        console.log('stoendata', stoneData)
        navigation.navigate('StoneDetail', { stoneData });
      } catch (err) {
        Alert.alert(
          '⚠️ Error',
          `Could not fetch details for \n ${data}\n\nPlease check.`,
          [
            {
              text: 'Retry',
              onPress: resetScanner,
            },
          ]
        );
      } finally {
        setLoading(false);
      }
    },
    [loading, navigation]
  );

  // ✅ useCodeScanner — Vision Camera v4 built-in QR/barcode support
  const codeScanner = useCodeScanner({
    codeTypes: ['qr'],
    onCodeScanned: (codes) => {
      const first = codes[0];
      if (first?.value) {
        handleScanned(first.value);
      }
    },
  });

  const resetScanner = () => {
    isScanningRef.current = true;
    setIsScanning(true);
    setLoading(false);
    setScannedId(null);
  };

  // ─── Permission / device guards ───────────────────────────────────────────

  if (!hasPermission) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.centeredFallback}>
          <Text style={styles.fallbackEmoji}>📷</Text>
          <Text style={styles.fallbackTitle}>Camera Access Required</Text>
          <Text style={styles.fallbackSub}>
            Please grant camera permission in your device settings.
          </Text>
          <TouchableOpacity
            style={styles.rescanBtn}
            onPress={async () => {
              const status = await Camera.requestCameraPermission();
              setHasPermission(status === 'granted');
            }}
          >
            <Text style={styles.rescanText}>Grant Permission</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  if (!device) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.centeredFallback}>
          <Text style={styles.fallbackEmoji}>🚫</Text>
          <Text style={styles.fallbackTitle}>No Camera Found</Text>
          <Text style={styles.fallbackSub}>
            A back camera is required to scan QR codes.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  // ─── Main UI ──────────────────────────────────────────────────────────────

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#000" />

        {/* ✅ Vision Camera — torch via torch prop */}
        <Camera
          style={StyleSheet.absoluteFill}
          device={device}
          isActive={true}
          codeScanner={isScanning ? codeScanner : undefined}
          torch={torchOn ? 'on' : 'off'}
        />

        {/* Dark overlay with scan frame */}
        <View style={styles.overlay}>
          <View
            style={[
              styles.overlaySection,
              { height: (height - FRAME_SIZE) / 2 - 60 },
            ]}
          />

          <View style={styles.middleRow}>
            <View
              style={[
                styles.overlaySide,
                { width: (width - FRAME_SIZE) / 2 },
              ]}
            />

            <Animated.View
              style={[
                styles.scanFrame,
                { transform: [{ scale: pulseAnim }] },
              ]}
            >
              {/* Corners */}
              <View style={[styles.corner, styles.topLeft]} />
              <View style={[styles.corner, styles.topRight]} />
              <View style={[styles.corner, styles.bottomLeft]} />
              <View style={[styles.corner, styles.bottomRight]} />

              {/* Animated scan line */}
              <Animated.View
                style={[
                  styles.scanLine,
                  { transform: [{ translateY: scanLineAnim }] },
                ]}
              />

              {/* Loading overlay */}
              {loading && (
                <View style={styles.loadingFrame}>
                  <Text style={styles.loadingEmoji}>💎</Text>
                  <Text style={styles.loadingText}>Fetching Jewelry...</Text>
                </View>
              )}
            </Animated.View>

            <View
              style={[
                styles.overlaySide,
                { width: (width - FRAME_SIZE) / 2 },
              ]}
            />
          </View>

          <View style={[styles.overlaySection, { flex: 1 }]} />
        </View>

        {/* Top Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backIcon}>←</Text>
          </TouchableOpacity>
          <View>
            <Text style={styles.headerTitle}>SCAN JEWELRY</Text>
            <Text style={styles.headerSub}>Point camera at QR code</Text>
          </View>
          <TouchableOpacity
            style={styles.torchBtn}
            onPress={() => setTorchOn((t) => !t)}
          >
            <Text style={styles.torchIcon}>{torchOn ? '🔦' : '💡'}</Text>
          </TouchableOpacity>
        </View>

        {/* Bottom status bar */}
        <View style={styles.bottomBar}>
          {scannedId && !loading ? (
            <View style={styles.scannedRow}>
              <Text style={styles.scannedLabel}>Scanned ID:</Text>
              <Text style={styles.scannedId}>{scannedId}</Text>
            </View>
          ) : (
            <Text style={styles.bottomHint}>
              {loading
                ? '⏳ Loading jewelry data...'
                : '🔍 Align QR code within the frame'}
            </Text>
          )}

          {!loading && scannedId && (
            <TouchableOpacity style={styles.rescanBtn} onPress={resetScanner}>
              <Text style={styles.rescanText}>↺  Scan Again</Text>
            </TouchableOpacity>
          )}

          {!loading && !scannedId && (
            <TouchableOpacity style={styles.rescanBtn} onPress={resetScanner}>
              <Text style={styles.rescanText}>Reset Scanner</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: DARK },

  // Fallback screens
  centeredFallback: {
    flex: 1,
    backgroundColor: DARK,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  fallbackEmoji: { fontSize: 52, marginBottom: 16 },
  fallbackTitle: {
    color: GOLD,
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: 8,
    textAlign: 'center',
  },
  fallbackSub: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
  },

  // Header
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: Platform.OS === 'ios' ? 56 : 16,
    paddingHorizontal: 20,
    paddingBottom: 16,
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  backBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backIcon: { color: '#FFF', fontSize: 20, fontWeight: '300' },
  headerTitle: {
    color: GOLD,
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: 3,
    textAlign: 'center',
  },
  headerSub: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 2,
    letterSpacing: 0.5,
  },
  torchBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  torchIcon: { fontSize: 20 },

  // Overlay
  overlay: { ...StyleSheet.absoluteFill },
  overlaySection: { backgroundColor: OVERLAY_COLOR, width: '100%' },
  middleRow: { flexDirection: 'row', height: FRAME_SIZE },
  overlaySide: { backgroundColor: OVERLAY_COLOR, height: FRAME_SIZE },

  // Scan frame
  scanFrame: {
    width: FRAME_SIZE,
    height: FRAME_SIZE,
    overflow: 'hidden',
    position: 'relative',
  },
  corner: { position: 'absolute', width: 28, height: 28, borderColor: GOLD },
  topLeft: {
    top: 0,
    left: 0,
    borderTopWidth: 3,
    borderLeftWidth: 3,
    borderTopLeftRadius: 4,
  },
  topRight: {
    top: 0,
    right: 0,
    borderTopWidth: 3,
    borderRightWidth: 3,
    borderTopRightRadius: 4,
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 3,
    borderLeftWidth: 3,
    borderBottomLeftRadius: 4,
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 3,
    borderRightWidth: 3,
    borderBottomRightRadius: 4,
  },
  scanLine: {
    position: 'absolute',
    left: 8,
    right: 8,
    height: 2,
    borderRadius: 2,
    backgroundColor: GOLD,
    shadowColor: GOLD,
    shadowRadius: 6,
    shadowOpacity: 0.9,
    elevation: 6,
  },
  loadingFrame: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0,0,0,0.65)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingEmoji: { fontSize: 44, marginBottom: 12 },
  loadingText: { color: GOLD, fontSize: 16, fontWeight: '600', letterSpacing: 1 },

  // Bottom bar
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.85)',
    paddingBottom: Platform.OS === 'ios' ? 40 : 24,
    paddingTop: 20,
    paddingHorizontal: 24,
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: 'rgba(212,175,55,0.2)',
  },
  bottomHint: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 14,
    letterSpacing: 0.3,
    marginBottom: 14,
  },
  scannedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  scannedLabel: { color: 'rgba(255,255,255,0.5)', fontSize: 13 },
  scannedId: { color: GOLD, fontSize: 14, fontWeight: '700', letterSpacing: 1 },
  rescanBtn: {
    borderWidth: 1.5,
    borderColor: GOLD,
    borderRadius: 28,
    paddingHorizontal: 36,
    paddingVertical: 12,
    marginTop: 4,
  },
  rescanText: { color: GOLD, fontSize: 14, fontWeight: '700', letterSpacing: 1 },
});

export default ScannerScreen;