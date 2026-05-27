// src/screens/JewelryDetailScreen.tsx
import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Animated,
  Dimensions,
  StatusBar,
  Platform,
  Image,
  Modal,
  FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width, height } = Dimensions.get('window');

// ─── Types ────────────────────────────────────────────────────────────────────

interface DiamondDetail {
  shape?: string;
  color?: string;
  clarity?: string;
  cut?: string;
  carats?: number;
  pcs?: number;
  size?: string;
  lab?: string;
  [key: string]: any;
}

interface RingMetal {
  metal?: string;
  metalType?: string;
  metalcolor?: string;
  purity?: string;
  weight?: number;
  [key: string]: any;
}

interface JewelryData {
  stockId?: string;
  sku?: string;
  styleCode?: string;
  styleName?: string;
  name?: string;
  externalCategory?: string;
  quality?: string;
  metal?: string;
  metalType?: string;
  metalcolor?: string;
  grossWt?: number;
  netWt?: number;
  goldLoss?: number;
  diamondPcs?: number;
  diamondCts?: number;
  diamondDetails?: DiamondDetail[];
  diamonds?: any[];
  ringMetal?: RingMetal[];
  finalPrice?: number;
  basePrice?: number;
  metalPrice?: number;
  laborPrice?: number;
  diamondPrice?: number;
  diamondMargin?: number;
  marginApplied?: number;
  taxPercentage?: number;
  size?: string;
  status?: string;
  branch?: string;
  collection?: any[];
  imageUrl?: string;
  [key: string]: any;
}

interface Props {
  navigation: any;
  route: { params: { stoneData: JewelryData } };
}

// ─── Constants ────────────────────────────────────────────────────────────────

const GOLD = '#D4AF37';
const GOLD_LIGHT = 'rgba(212,175,55,0.15)';
const DARK = '#0A0A0A';
const CARD = '#141414';
const CARD2 = '#1A1A1A';
const BORDER = 'rgba(212,175,55,0.15)';

const fmt = (v?: number, decimals = 2) =>
  v != null ? v.toFixed(decimals) : '—';
const fmtCurrency = (v?: number) =>
  v != null ? `$${v.toLocaleString('en-US', { minimumFractionDigits: 2 })}` : '—';

// ─── Main Screen ──────────────────────────────────────────────────────────────

const JewelryDetailScreen: React.FC<Props> = ({ navigation, route }) => {
  const { stoneData: data } = route.params;

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(40)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;

  const [diamondModalVisible, setDiamondModalVisible] = useState(false);
  const modalAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, tension: 60, friction: 8, useNativeDriver: true }),
      Animated.spring(scaleAnim, { toValue: 1, tension: 60, friction: 8, useNativeDriver: true }),
    ]).start();
  }, []);

  const openDiamondModal = () => {
    setDiamondModalVisible(true);
    Animated.spring(modalAnim, { toValue: 1, tension: 65, friction: 9, useNativeDriver: true }).start();
  };

  const closeDiamondModal = () => {
    Animated.timing(modalAnim, { toValue: 0, duration: 220, useNativeDriver: true }).start(() =>
      setDiamondModalVisible(false),
    );
  };

  const metalColorLabel = [data?.metalType, data?.metalcolor, data?.metal]
    .filter(Boolean)
    .join(' · ');

  const hasDiamonds =
    (data?.diamondDetails && data.diamondDetails.length > 0) ||
    (data?.diamonds && data.diamonds.length > 0);

  const diamondRows: DiamondDetail[] =
    data?.diamondDetails && data.diamondDetails.length > 0
      ? data.diamondDetails
      : [];

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor={DARK} />

        {/* ── Header ── */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <Text style={styles.backIcon}>←</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>JEWELRY DETAILS</Text>
          <View style={styles.certBadge}>
            <Text style={styles.certText}>{data?.externalCategory ?? 'JEWELRY'}</Text>
          </View>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

          {/* ── Hero Card ── */}
          <Animated.View style={[styles.heroCard, { opacity: fadeAnim, transform: [{ scale: scaleAnim }] }]}>
            <View style={styles.imageContainer}>
              {data?.imageUrl ? (
                <Image source={{ uri: data.imageUrl }} style={styles.stoneImage} />
              ) : (
                <View style={styles.imagePlaceholder}>
                  <Text style={styles.placeholderEmoji}>
                    {data?.externalCategory === 'RING' ? '💍' : '💎'}
                  </Text>
                </View>
              )}
            </View>

            <Text style={styles.stoneName}>{data?.styleName || data?.name}</Text>
            <Text style={styles.stoneId}>SKU: {data?.sku ?? data?.styleCode} · STYLE: {data?.stockId}</Text>

            {/* Quick stats pill */}
            <View style={styles.statsPill}>
              <StatPill label="METAL" value={data?.metal ?? '—'} />
              <View style={styles.pillDivider} />
              <StatPill label="COLOR" value={data?.metalcolor ?? '—'} />
              <View style={styles.pillDivider} />
              <StatPill label="SIZE" value={data?.size && data.size !== '-' ? data.size : '—'} />
            </View>
          </Animated.View>

          {/* ── Metal / Stone Specs ── */}
          <Animated.View style={[styles.section, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
            <Text style={styles.sectionTitle}>✦ METAL DETAILS</Text>
            <View style={styles.fourCGrid}>
              <GradeCard label="METAL TYPE" value={data?.metalType ?? '—'} sub={data?.quality ?? ''} accent={GOLD} />
              <GradeCard label="COLOR" value={data?.metalcolor ?? '—'} sub="Metal Color" accent="#C0C0C0" />
              <GradeCard label="GROSS WT" value={data?.grossWt != null ? `${fmt(data.grossWt)} g` : '—'} sub="Total Weight" accent={GOLD} />
              <GradeCard label="NET WT" value={data?.netWt != null ? `${fmt(data.netWt)} g` : '—'} sub="Metal Weight" accent="#C0C0C0" />
            </View>

            {/* Ring Metal Composition (if multi-metal) */}
            {/* {data?.ringMetal && data.ringMetal.length > 0 && (
            <View style={[styles.detailCard, { marginTop: 10 }]}>
              <Text style={styles.subSectionLabel}>Metal Composition</Text>
              {data.ringMetal.map((m, i) => (
                <DetailRow
                  key={i}
                  icon="🔘"
                  label={[m.metalType, m.metalcolor].filter(Boolean).join(' ')}
                  value={m.weight != null ? `${fmt(m.weight, 3)} g` : m.purity ?? '—'}
                  last={i === data.ringMetal!.length - 1}
                />
              ))}
            </View>
          )} */}
          </Animated.View>


          {/* ── Specifications ── */}
          <Animated.View style={[styles.section, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
            <Text style={styles.sectionTitle}>✦ SPECIFICATIONS</Text>
            <View style={styles.detailCard}>
              <DetailRow icon="🏷️" label="Style Code" value={data?.styleCode ?? '—'} />
              {/* <DetailRow icon="🏪" label="Branch" value={data?.branch ?? '—'} /> */}
              <DetailRow icon="📐" label="Quality" value={data?.quality ?? '—'} />
              {/* <DetailRow icon="✂️" label="Gold Loss" value={data?.goldLoss != null ? `${fmt(data.goldLoss, 2)} g` : '—'} /> */}
              <DetailRow icon="🔖" label="Tax" value={data?.taxPercentage != null ? `${data.taxPercentage}%` : '—'} />
              <DetailRow icon="✅" label="Status" value={data?.status === 'A' ? 'Available' : (data?.status ?? '—')} last />
            </View>
          </Animated.View>

          {/* ── Diamond Section ── */}
          <Animated.View style={[styles.section, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
            <Text style={styles.sectionTitle}>✦ DIAMOND SUMMARY</Text>
            <View style={styles.detailCard}>
              <DetailRow icon="💎" label="Total Pieces" value={data?.diamondPcs != null ? `${data.diamondPcs} pcs` : '—'} />
              <DetailRow icon="⚖️" label="Total Carats" value={data?.diamondCts != null ? `${fmt(data.diamondCts, 5)} ct` : '—'} />
              {/* <DetailRow icon="💰" label="Diamond Price" value={fmtCurrency(data?.diamondPrice)} /> */}
              {/* <DetailRow icon="📊" label="Diamond Margin" value={data?.diamondMargin != null ? `${data.diamondMargin}%` : '—'} last={!hasDiamonds} /> */}
              {hasDiamonds && (
                <TouchableOpacity style={styles.viewDiamondsBtn} onPress={openDiamondModal}>
                  <Text style={styles.viewDiamondsBtnText}>View Diamond Details  →</Text>
                </TouchableOpacity>
              )}
            </View>
          </Animated.View>

          {/* ── Price Breakdown ── */}
          {/* <Animated.View style={[styles.section, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
          <Text style={styles.sectionTitle}>✦ PRICE BREAKDOWN</Text>
          <View style={styles.detailCard}>
            <DetailRow icon="🪙" label="Metal Price" value={fmtCurrency(data?.metalPrice)} />
            <DetailRow icon="🔨" label="Labor Price" value={fmtCurrency(data?.laborPrice)} />
            <DetailRow icon="💎" label="Diamond Price" value={fmtCurrency(data?.diamondPrice)} />
            <DetailRow icon="📋" label="Base Price" value={fmtCurrency(data?.basePrice)} />
            <DetailRow icon="📈" label="Margin Applied" value={data?.marginApplied != null ? `${data.marginApplied}%` : '—'} last />
          </View>
        </Animated.View> */}

          {/* ── Final Price ── */}
          {data?.finalPrice != null && (
            <Animated.View style={[styles.priceCard, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
              <Text style={styles.priceLabel}>FINAL PRICE</Text>
              <Text style={styles.priceValue}>{fmtCurrency(data.finalPrice)}</Text>
              {data.taxPercentage != null && (
                <Text style={styles.priceSub}>+ {data.taxPercentage}% tax · Price may vary by market conditions</Text>
              )}
            </Animated.View>
          )}

          {/* ── Scan Again ── */}
          <Animated.View style={{ opacity: fadeAnim, marginBottom: 32 }}>
            <TouchableOpacity style={styles.scanAgainBtn} onPress={() => navigation.goBack()}>
              <Text style={styles.scanAgainText}>↩  Scan Another Item</Text>
            </TouchableOpacity>
          </Animated.View>
        </ScrollView>

        {/* ── Diamond Detail Modal ── */}
        <Modal transparent visible={diamondModalVisible} animationType="none" onRequestClose={closeDiamondModal}>
          <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={closeDiamondModal}>
            <Animated.View
              style={[
                styles.modalSheet,
                {
                  opacity: modalAnim,
                  transform: [
                    {
                      translateY: modalAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [300, 0],
                      }),
                    },
                  ],
                },
              ]}
            >
              <TouchableOpacity activeOpacity={1}>
                {/* Handle */}
                <View style={styles.modalHandle} />

                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>💎 Diamond Details</Text>
                  <TouchableOpacity style={styles.modalCloseBtn} onPress={closeDiamondModal}>
                    <Text style={styles.modalCloseText}>✕</Text>
                  </TouchableOpacity>
                </View>

                {/* Summary bar */}
                <View style={styles.modalSummaryBar}>
                  <View style={styles.modalSummaryItem}>
                    <Text style={styles.modalSummaryValue}>{data?.diamondPcs ?? '—'}</Text>
                    <Text style={styles.modalSummaryLabel}>PCS</Text>
                  </View>
                  <View style={styles.modalSummaryDivider} />
                  <View style={styles.modalSummaryItem}>
                    <Text style={styles.modalSummaryValue}>{data?.diamondCts != null ? fmt(data.diamondCts, 5) : '—'}</Text>
                    <Text style={styles.modalSummaryLabel}>TOTAL CT</Text>
                  </View>
                  <View style={styles.modalSummaryDivider} />
                  {/* <View style={styles.modalSummaryItem}>
                  <Text style={styles.modalSummaryValue}>{fmtCurrency(data?.diamondPrice)}</Text>
                  <Text style={styles.modalSummaryLabel}>VALUE</Text>
                </View> */}
                </View>

                <FlatList
                  data={diamondRows}
                  keyExtractor={(_, i) => String(i)}
                  scrollEnabled
                  style={{ maxHeight: height * 0.45 }}
                  showsVerticalScrollIndicator={false}
                  renderItem={({ item, index }) => (
                    <DiamondCard item={item} index={index} />
                  )}
                  ListEmptyComponent={
                    <Text style={{ color: 'rgba(255,255,255,0.4)', textAlign: 'center', padding: 24 }}>
                      No diamond detail records found.
                    </Text>
                  }
                />
              </TouchableOpacity>
            </Animated.View>
          </TouchableOpacity>
        </Modal>
      </View>
    </SafeAreaView>
  );
};

// ─── Sub-components ────────────────────────────────────────────────────────────

const StatPill = ({ label, value }: { label: string; value: string }) => (
  <View style={styles.statPillItem}>
    <Text style={styles.statPillValue}>{value}</Text>
    <Text style={styles.statPillLabel}>{label}</Text>
  </View>
);

const GradeCard = ({
  label, value, sub, accent,
}: {
  label: string; value: string; sub: string; accent: string;
}) => (
  <View style={[styles.gradeCard, { borderTopColor: accent }]}>
    <Text style={[styles.gradeValue, { color: accent }]} numberOfLines={1} adjustsFontSizeToFit>
      {value || '—'}
    </Text>
    <Text style={styles.gradeLabel}>{label}</Text>
    <Text style={styles.gradeSub}>{sub}</Text>
  </View>
);

const DetailRow = ({
  icon, label, value, last,
}: {
  icon: string; label: string; value: string; last?: boolean;
}) => (
  <View style={[styles.detailRow, !last && styles.detailRowBorder]}>
    <View style={styles.detailLeft}>
      <Text style={styles.detailIcon}>{icon}</Text>
      <Text style={styles.detailLabel}>{label}</Text>
    </View>
    <Text style={styles.detailValue} numberOfLines={1}>{value || '—'}</Text>
  </View>
);

const DiamondCard = ({ item, index }: { item: DiamondDetail; index: number }) => {
  console.log('item, index', item, index)
  const fields: [string, string][] = [
    ['Shape', item.Shape],
    ['Color', item.Color],
    ['Clarity', item.Clarity],
    ['Carats', item.Wts != null ? `${item.Wts} ct` : undefined],
    ['Pieces', item.Pcs != null ? `${item.Pcs} pcs` : undefined],
    ['Size', item.MM],
  ].filter(([, v]) => v != null) as [string, string][];

  return (
    <View style={styles.diamondCard}>
      <View style={styles.diamondCardHeader}>
        <Text style={styles.diamondCardIndex}>#{index + 1}</Text>
        <Text style={styles.diamondCardTitle}>
          {[item.shape, item.color, item.clarity].filter(Boolean).join(' · ') || 'Diamond'}
        </Text>
      </View>
      <View style={styles.diamondCardBody}>
        {fields.map(([k, v]) => (
          <View key={k} style={styles.diamondField}>
            <Text style={styles.diamondFieldLabel}>{k}</Text>
            <Text style={styles.diamondFieldValue}>{v}</Text>
          </View>
        ))}
      </View>
    </View>
  );
};

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: DARK },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 16,
    paddingHorizontal: 20,
    paddingBottom: 16,
    backgroundColor: DARK,
    borderBottomWidth: 1,
    borderBottomColor: BORDER,
  },
  backBtn: {
    width: 42, height: 42, borderRadius: 21,
    backgroundColor: CARD2, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: BORDER,
  },
  backIcon: { color: GOLD, fontSize: 20, fontWeight: '300' },
  headerTitle: { color: '#FFF', fontSize: 14, fontWeight: '800', letterSpacing: 3 },
  certBadge: {
    backgroundColor: GOLD, borderRadius: 8,
    paddingHorizontal: 10, paddingVertical: 5,
  },
  certText: { color: '#000', fontSize: 12, fontWeight: '800', letterSpacing: 1 },

  scrollContent: { paddingHorizontal: 16, paddingTop: 20 },

  // Hero
  heroCard: {
    backgroundColor: CARD, borderRadius: 24, padding: 24,
    alignItems: 'center', marginBottom: 16,
    borderWidth: 1, borderColor: BORDER,
  },
  imageContainer: {
    width: 120, height: 120, borderRadius: 60,
    backgroundColor: CARD2, alignItems: 'center', justifyContent: 'center',
    marginBottom: 16, borderWidth: 2,
    borderColor: 'rgba(212,175,55,0.3)',
    shadowColor: GOLD, shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3, shadowRadius: 20, elevation: 10,
  },
  stoneImage: { width: 100, height: 100, borderRadius: 50 },
  imagePlaceholder: { alignItems: 'center', justifyContent: 'center' },
  placeholderEmoji: { fontSize: 64 },
  stoneName: {
    color: '#FFF', fontSize: 22, fontWeight: '800',
    letterSpacing: 0.5, marginBottom: 4, textAlign: 'center',
  },
  stoneId: {
    color: 'rgba(255,255,255,0.4)', fontSize: 12,
    letterSpacing: 1.5, marginBottom: 20,
  },

  statsPill: {
    flexDirection: 'row', backgroundColor: CARD2,
    borderRadius: 16, padding: 16, width: '100%',
    borderWidth: 1, borderColor: BORDER,
  },
  statPillItem: { flex: 1, alignItems: 'center' },
  statPillValue: { color: GOLD, fontSize: 14, fontWeight: '800', marginBottom: 2 },
  statPillLabel: { color: 'rgba(255,255,255,0.4)', fontSize: 10, letterSpacing: 1.5 },
  pillDivider: { width: 1, backgroundColor: BORDER, marginVertical: 4 },

  // Sections
  section: { marginBottom: 16 },
  sectionTitle: {
    color: GOLD, fontSize: 11, fontWeight: '800',
    letterSpacing: 3, marginBottom: 12, marginLeft: 4,
  },
  subSectionLabel: {
    color: 'rgba(255,255,255,0.35)', fontSize: 10,
    fontWeight: '700', letterSpacing: 2,
    paddingHorizontal: 18, paddingTop: 12, paddingBottom: 4,
  },

  // 4C Grid
  fourCGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  gradeCard: {
    width: (width - 52) / 2, backgroundColor: CARD,
    borderRadius: 16, padding: 16, borderTopWidth: 3,
    borderWidth: 1, borderColor: BORDER, alignItems: 'center',
  },
  gradeValue: { fontSize: 22, fontWeight: '900', marginBottom: 4, letterSpacing: 0.5 },
  gradeLabel: { color: '#FFF', fontSize: 10, fontWeight: '700', letterSpacing: 2, marginBottom: 2 },
  gradeSub: { color: 'rgba(255,255,255,0.35)', fontSize: 10, letterSpacing: 0.5 },

  // Detail Card
  detailCard: {
    backgroundColor: CARD, borderRadius: 20,
    borderWidth: 1, borderColor: BORDER, overflow: 'hidden',
  },
  detailRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', paddingHorizontal: 18, paddingVertical: 14,
  },
  detailRowBorder: { borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.05)' },
  detailLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  detailIcon: { fontSize: 16 },
  detailLabel: { color: 'rgba(255,255,255,0.55)', fontSize: 13, letterSpacing: 0.3 },
  detailValue: {
    color: '#FFF', fontSize: 13, fontWeight: '600',
    maxWidth: width * 0.4, textAlign: 'right',
  },

  // View Diamonds Button (inside card)
  viewDiamondsBtn: {
    margin: 12, marginTop: 4,
    backgroundColor: GOLD_LIGHT, borderRadius: 12,
    paddingVertical: 12, alignItems: 'center',
    borderWidth: 1, borderColor: 'rgba(212,175,55,0.35)',
  },
  viewDiamondsBtnText: { color: GOLD, fontSize: 13, fontWeight: '700', letterSpacing: 0.5 },

  // Price Card
  priceCard: {
    backgroundColor: CARD, borderRadius: 20, padding: 24,
    alignItems: 'center', marginBottom: 16,
    borderWidth: 1, borderColor: 'rgba(212,175,55,0.4)',
    shadowColor: GOLD, shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15, shadowRadius: 16,
  },
  priceLabel: { color: 'rgba(255,255,255,0.4)', fontSize: 11, letterSpacing: 3, marginBottom: 8 },
  priceValue: { color: GOLD, fontSize: 36, fontWeight: '900', letterSpacing: 1, marginBottom: 6 },
  priceSub: { color: 'rgba(255,255,255,0.25)', fontSize: 11, textAlign: 'center' },

  // Scan Again
  scanAgainBtn: {
    backgroundColor: GOLD, borderRadius: 32,
    paddingVertical: 16, alignItems: 'center', marginTop: 8,
  },
  scanAgainText: { color: '#000', fontSize: 15, fontWeight: '800', letterSpacing: 1 },

  // Modal
  modalOverlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: '#111', borderTopLeftRadius: 28,
    borderTopRightRadius: 28, paddingBottom: 40,
    borderTopWidth: 1, borderColor: BORDER,
    shadowColor: GOLD, shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.15, shadowRadius: 20,
  },
  modalHandle: {
    width: 40, height: 4, backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 2, alignSelf: 'center', marginTop: 12, marginBottom: 4,
  },
  modalHeader: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20, paddingVertical: 16,
    borderBottomWidth: 1, borderBottomColor: BORDER,
  },
  modalTitle: { color: '#FFF', fontSize: 16, fontWeight: '800', letterSpacing: 1 },
  modalCloseBtn: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: CARD2, alignItems: 'center', justifyContent: 'center',
  },
  modalCloseText: { color: 'rgba(255,255,255,0.6)', fontSize: 14 },

  modalSummaryBar: {
    flexDirection: 'row', paddingVertical: 16,
    paddingHorizontal: 20, backgroundColor: CARD,
    borderBottomWidth: 1, borderBottomColor: BORDER,
  },
  modalSummaryItem: { flex: 1, alignItems: 'center' },
  modalSummaryValue: { color: GOLD, fontSize: 16, fontWeight: '800', marginBottom: 2 },
  modalSummaryLabel: { color: 'rgba(255,255,255,0.4)', fontSize: 10, letterSpacing: 1.5 },
  modalSummaryDivider: { width: 1, backgroundColor: BORDER, marginVertical: 4 },

  // Diamond Cards in modal
  diamondCard: {
    marginHorizontal: 16, marginTop: 12,
    backgroundColor: CARD2, borderRadius: 16,
    borderWidth: 1, borderColor: BORDER, overflow: 'hidden',
  },
  diamondCardHeader: {
    flexDirection: 'row', alignItems: 'center',
    gap: 10, paddingHorizontal: 16, paddingVertical: 10,
    borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.05)',
    backgroundColor: 'rgba(212,175,55,0.08)',
  },
  diamondCardIndex: {
    color: GOLD, fontSize: 11, fontWeight: '900', letterSpacing: 1,
  },
  diamondCardTitle: { color: '#FFF', fontSize: 13, fontWeight: '700', flex: 1 },
  diamondCardBody: {
    flexDirection: 'row', flexWrap: 'wrap',
    paddingHorizontal: 12, paddingVertical: 10, gap: 8,
  },
  diamondField: {
    width: (width - 80) / 3, paddingVertical: 4,
  },
  diamondFieldLabel: { color: 'rgba(255,255,255,0.35)', fontSize: 9, letterSpacing: 1.5, marginBottom: 2 },
  diamondFieldValue: { color: '#FFF', fontSize: 12, fontWeight: '600' },
});

export default JewelryDetailScreen;