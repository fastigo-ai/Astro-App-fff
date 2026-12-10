import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  Alert,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppStackParamList } from '~/app/navigation/types';
import { theme } from '~/shared/theme';
import { api } from '~/shared/api';
import { useAuthStore } from '~/store/useAuthStore';
import {
  ArrowLeft,
  Sparkles,
  CheckCircle2,
  ChevronRight,
  BookOpen,
  X,
  Star,
} from 'lucide-react-native';

type Props = NativeStackScreenProps<AppStackParamList, 'BalSanskar'>;

interface VedicRitual {
  id: string;
  title: string;
  sanskrit: string;
  timing: string;
  summary: string;
  details: string[];
  subOptions?: string[];
}

const BAL_SANSKAR_TOOLS = [
  { id: 'story_library', title: 'Story Library', icon: '📖', desc: 'Moral & Puranic stories', route: 'GarbhSanskarLibrary' as const },
  { id: 'shloka_audio', title: 'Shloka Audio', icon: '🕉️', desc: 'Chanting & memory audio', route: 'GarbhSanskarAudio' as const },
  { id: 'vedic_knowledge', title: 'Vedic Knowledge', icon: '🪔', desc: 'Samskara vidhi & wisdom', route: null },
  { id: 'iq_activities', title: 'IQ Activities', icon: '🧠', desc: 'Brain-boosting play', route: null },
  { id: 'audio', title: 'Audio', icon: '🎧', desc: 'Lullabies & soothing rhymes', route: 'GarbhSanskarAudio' as const },
];

const VEDIC_RITUALS: VedicRitual[] = [
  {
    id: 'naamkaran',
    title: 'Naming Ceremony (Naamkaran Sanskar)',
    sanskrit: 'नामकरण संस्कार',
    timing: '11th or 12th Day after Birth',
    summary: 'Sacred naming ritual aligning the child’s vibration with birth Nakshatra and numerology.',
    subOptions: ['Based on Vedic Nakshatra (birth star)', 'Based on Numerology'],
    details: [
      'Calculate Janma Nakshatra (birth star) & Pada from birth time and place.',
      'Select auspicious starting syllables (Akshara) aligned with Nakshatra.',
      'Cross-verify name vibration using Chaldean / Vedic numerology.',
      'Whisper the chosen name into the baby’s right ear with blessings.',
    ],
  },
  {
    id: 'nishkraman',
    title: 'First Outing Ceremony (Nishkraman Sanskar)',
    sanskrit: 'निष्क्रमण संस्कार',
    timing: '3rd or 4th Month',
    summary: 'Introducing the infant to sunlight, moonlight, nature, and the temple.',
    details: [
      'Choose an auspicious Muhurat with gentle morning sunlight.',
      'Show the baby the rising sun, greenery, and open sky while chanting Surya mantra.',
      'Promotes Vitamin D exposure, visual tracking, and spiritual connection with nature.',
    ],
  },
  {
    id: 'annaprashan',
    title: 'First Rice-Feeding Ceremony (Annaprashan Sanskar)',
    sanskrit: 'अन्नप्राशन संस्कार',
    timing: '6th Month',
    summary: 'Transitioning the baby from milk to sattvic solid grains with gratitude.',
    details: [
      'Prepare lightly sweetened rice kheer with cow’s ghee and a pinch of cardamom.',
      'Feed a small taste using a silver or gold spoon on an auspicious Muhurat.',
      'Symbolizes digestive readiness and nourishment of mind and body.',
    ],
  },
  {
    id: 'chudakarm',
    title: 'First Haircut Ceremony (Chudakarm Sanskar)',
    sanskrit: 'चूड़ाकर्म / मुंडन संस्कार',
    timing: '1st or 3rd Year',
    summary: 'Ritual tonsure for cranial hygiene, cooling, and fresh sensory renewal.',
    details: [
      'Performed on a Shubh Muhurat with family elders and Gayatri mantra blessings.',
      'Supports scalp cooling, even hair growth, and symbolic release of birth impurities.',
    ],
  },
  {
    id: 'karnavedha',
    title: 'Ear-Piercing Ceremony (Karnavedha Sanskar)',
    sanskrit: 'कर्णवेध संस्कार',
    timing: '6th Month to 3rd Year',
    summary: 'Acupressure-aligned ear piercing for immunity, hearing clarity, and brain stimulation.',
    details: [
      'Right ear pierced first for boys, left ear first for girls using sterile gold wire.',
      'Traditional Ayurvedic texts associate the earlobe meridian with cognitive alertness.',
    ],
  },
  {
    id: 'vidyarambh',
    title: 'Beginning-of-Education Ceremony (Vidyarambh Sanskar)',
    sanskrit: 'विद्यारंभ संस्कार',
    timing: '3rd to 5th Year',
    summary: 'Initiating formal learning by writing “Om” and alphabets on rice grains.',
    details: [
      'Worship Maa Saraswati and Lord Ganesha on Vasant Panchami or Vijayadashami.',
      'Guide the child’s finger to trace “ॐ श्री गणेशाय नमः” on a platter of raw rice.',
      'Cultivates curiosity, focus, and reverence for lifelong learning.',
    ],
  },
];

const IQ_ACTIVITIES = [
  { id: 'iq_1', title: 'High-Contrast Black & White Visual Cards', duration: '10 mins', category: 'Sensory IQ' },
  { id: 'iq_2', title: 'Sanskrit Shloka Echo & Rhythm Clapping', duration: '12 mins', category: 'Auditory Memory' },
  { id: 'iq_3', title: 'Natural Texture Touch & Sorting Basket', duration: '15 mins', category: 'Tactile Logic' },
  { id: 'iq_4', title: 'Object Permanence Peek-a-Boo Cup Game', duration: '10 mins', category: 'Cognitive Focus' },
  { id: 'iq_5', title: 'Animal Sound & Picture Card Matching', duration: '15 mins', category: 'Language IQ' },
];

const STORAGE_KEY_RITUALS = '@astrobaby_balsanskar_rituals';
const STORAGE_KEY_IQ = '@astrobaby_balsanskar_iq';

export const BalSanskarScreen: React.FC<Props> = ({ navigation }) => {
  const userPhone = useAuthStore((s) => s.user?.phone || s.phoneNumber);
  const isSubscribed = useAuthStore((s) => s.isProgramSubscribed('bal_sanskar'));
  const [completedRituals, setCompletedRituals] = useState<string[]>([]);
  const [completedIqIds, setCompletedIqIds] = useState<string[]>([]);
  const [selectedRitual, setSelectedRitual] = useState<VedicRitual | null>(null);
  const [showVedicModal, setShowVedicModal] = useState(false);
  const [naamkaranMode, setNaamkaranMode] = useState<'nakshatra' | 'numerology'>('nakshatra');

  const syncBalSanskar = (patch: Record<string, any>) => {
    api
      .post('/api/v1/activities/bal-sanskar/progress', {
        phone: userPhone,
        ...patch,
      })
      .catch(() => {});
  };

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY_RITUALS)
      .then((val) => {
        if (val) setCompletedRituals(JSON.parse(val));
      })
      .catch(() => {});
    AsyncStorage.getItem(STORAGE_KEY_IQ)
      .then((val) => {
        if (val) setCompletedIqIds(JSON.parse(val));
      })
      .catch(() => {});
    api.get('/api/v1/krishna/bal-sanskar/details').catch(() => {});
    api
      .get('/api/v1/activities/bal-sanskar/progress', {
        params: userPhone ? { phone: userPhone } : undefined,
      })
      .then((res) => {
        const d = res.data?.data;
        if (!d) return;
        if (Array.isArray(d.completedRituals)) {
          setCompletedRituals(d.completedRituals);
          AsyncStorage.setItem(STORAGE_KEY_RITUALS, JSON.stringify(d.completedRituals)).catch(() => {});
        }
        if (Array.isArray(d.completedIqIds)) {
          setCompletedIqIds(d.completedIqIds);
          AsyncStorage.setItem(STORAGE_KEY_IQ, JSON.stringify(d.completedIqIds)).catch(() => {});
        }
        if (d.naamkaranMode === 'nakshatra' || d.naamkaranMode === 'numerology') {
          setNaamkaranMode(d.naamkaranMode);
        }
      })
      .catch(() => {});
  }, [userPhone]);

  const toggleRitual = (id: string) => {
    setCompletedRituals((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      AsyncStorage.setItem(STORAGE_KEY_RITUALS, JSON.stringify(next)).catch(() => {});
      syncBalSanskar({ completedRituals: next });
      return next;
    });
  };

  const toggleIq = (id: string) => {
    setCompletedIqIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      AsyncStorage.setItem(STORAGE_KEY_IQ, JSON.stringify(next)).catch(() => {});
      syncBalSanskar({ completedIqIds: next });
      return next;
    });
  };

  const handleToolPress = (tool: (typeof BAL_SANSKAR_TOOLS)[number]) => {
    if (tool.route) {
      navigation.navigate(tool.route);
    } else if (tool.id === 'vedic_knowledge') {
      setShowVedicModal(true);
    } else if (tool.id === 'iq_activities') {
      Alert.alert(
        '🧠 IQ Activities',
        'Scroll down to the IQ Activities checklist below and tap any activity to mark it complete!'
      );
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => {
            if (navigation.canGoBack()) navigation.goBack();
            else navigation.navigate('WelcomeCourseSelection');
          }}
        >
          <ArrowLeft size={22} color="#0E7490" />
        </TouchableOpacity>
        <View style={{ flex: 1, marginLeft: 10 }}>
          <Text style={styles.headerTitle}>Bal Sanskar</Text>
          <Text style={styles.headerSub}>Child • 6 Vedic Rituals &amp; 5 Tools • ₹11,000</Text>
        </View>
        <TouchableOpacity
          style={styles.pricePill}
          onPress={() => navigation.navigate('Course', { courseId: 'bal_sanskar' })}
        >
          <Text style={styles.pricePillText}>{isSubscribed ? 'ACTIVE' : '₹11,000'}</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Hero Banner */}
        <View style={styles.banner}>
          <View style={styles.badgeRow}>
            <Sparkles size={15} color="#0891B2" />
            <Text style={styles.badgeText}>CHILD VEDIC SAMSKARAS</Text>
          </View>
          <Text style={styles.bannerTitle}>Sacred Childhood Rituals &amp; Brain Care</Text>
          <Text style={styles.bannerText}>
            Guided Vidhi for all 6 childhood ceremonies from Naamkaran (Nakshatra &amp; Numerology) to Vidyarambh, plus stories, shloka audio &amp; IQ play.
          </Text>
        </View>

        {/* 5 Tools */}
        <Text style={styles.sectionTitle}>1. Bal Sanskar Tools</Text>
        <View style={styles.toolsGrid}>
          {BAL_SANSKAR_TOOLS.map((tool) => (
            <TouchableOpacity
              key={tool.id}
              style={styles.toolCard}
              activeOpacity={0.85}
              onPress={() => handleToolPress(tool)}
            >
              <Text style={styles.toolEmoji}>{tool.icon}</Text>
              <Text style={styles.toolTitle}>{tool.title}</Text>
              <Text style={styles.toolDesc}>{tool.desc}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* 6 Vedic Rituals */}
        <Text style={styles.sectionTitle}>2. Vedic Rituals (6 Ceremonies)</Text>
        {VEDIC_RITUALS.map((ritual, idx) => {
          const isDone = completedRituals.includes(ritual.id);
          return (
            <TouchableOpacity
              key={ritual.id}
              style={[styles.ritualCard, isDone && styles.ritualCardDone]}
              activeOpacity={0.88}
              onPress={() => setSelectedRitual(ritual)}
            >
              <View style={styles.ritualIndex}>
                <Text style={styles.ritualIndexText}>{idx + 1}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.ritualTitle}>{ritual.title}</Text>
                <Text style={styles.ritualMeta}>
                  {ritual.sanskrit} • {ritual.timing}
                </Text>
                {ritual.subOptions ? (
                  <View style={styles.subOptionsWrap}>
                    {ritual.subOptions.map((opt) => (
                      <Text key={opt} style={styles.subOptionTag}>
                        • {opt}
                      </Text>
                    ))}
                  </View>
                ) : null}
              </View>
              <TouchableOpacity
                onPress={() => toggleRitual(ritual.id)}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <CheckCircle2 size={22} color={isDone ? '#059669' : '#CBD5E1'} />
              </TouchableOpacity>
              <ChevronRight size={18} color="#94A3B8" style={{ marginLeft: 4 }} />
            </TouchableOpacity>
          );
        })}

        {/* IQ Activities Checklist */}
        <Text style={styles.sectionTitle}>3. Daily IQ Activities</Text>
        {IQ_ACTIVITIES.map((item) => {
          const isDone = completedIqIds.includes(item.id);
          return (
            <TouchableOpacity
              key={item.id}
              style={[styles.activityCard, isDone && styles.activityCardDone]}
              onPress={() => toggleIq(item.id)}
            >
              <View style={styles.activityInfo}>
                <View style={styles.tagRow}>
                  <Text style={styles.categoryTag}>{item.category}</Text>
                  <Text style={styles.durationTag}>⏱ {item.duration}</Text>
                </View>
                <Text style={styles.activityTitle}>{item.title}</Text>
              </View>
              <CheckCircle2 size={22} color={isDone ? '#059669' : '#CBD5E1'} />
            </TouchableOpacity>
          );
        })}

        {/* Vedic Knowledge Card */}
        <TouchableOpacity style={styles.sanskarGuideCard} onPress={() => setShowVedicModal(true)}>
          <BookOpen size={22} color="#0891B2" />
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={styles.guideTitle}>Vedic Knowledge &amp; Naamkaran Guide</Text>
            <Text style={styles.guideText}>
              Compare Nakshatra (birth star) &amp; Numerology naming rules and ceremonial Muhurat tips.
            </Text>
          </View>
          <ChevronRight size={20} color="#64748B" />
        </TouchableOpacity>

        {!isSubscribed && (
          <TouchableOpacity
            style={styles.ctaBtn}
            onPress={() => navigation.navigate('Course', { courseId: 'bal_sanskar' })}
          >
            <Text style={styles.ctaBtnText}>Enroll in Bal Sanskar Programme • ₹11,000 →</Text>
          </TouchableOpacity>
        )}
      </ScrollView>

      {/* Ritual Detail Modal */}
      <Modal
        visible={!!selectedRitual}
        transparent
        animationType="slide"
        onRequestClose={() => setSelectedRitual(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <View style={{ flex: 1 }}>
                <Text style={styles.modalTitle}>{selectedRitual?.title}</Text>
                <Text style={styles.modalSub}>
                  {selectedRitual?.sanskrit} • {selectedRitual?.timing}
                </Text>
              </View>
              <TouchableOpacity onPress={() => setSelectedRitual(null)}>
                <X size={22} color="#475569" />
              </TouchableOpacity>
            </View>
            <Text style={styles.modalSummary}>{selectedRitual?.summary}</Text>

            {selectedRitual?.id === 'naamkaran' && (
              <View style={styles.modeRow}>
                <TouchableOpacity
                  style={[styles.modePill, naamkaranMode === 'nakshatra' && styles.modePillActive]}
                  onPress={() => {
                    setNaamkaranMode('nakshatra');
                    syncBalSanskar({ naamkaranMode: 'nakshatra' });
                  }}
                >
                  <Text style={[styles.modeText, naamkaranMode === 'nakshatra' && styles.modeTextActive]}>
                    Vedic Nakshatra
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.modePill, naamkaranMode === 'numerology' && styles.modePillActive]}
                  onPress={() => {
                    setNaamkaranMode('numerology');
                    syncBalSanskar({ naamkaranMode: 'numerology' });
                  }}
                >
                  <Text style={[styles.modeText, naamkaranMode === 'numerology' && styles.modeTextActive]}>
                    Numerology
                  </Text>
                </TouchableOpacity>
              </View>
            )}

            {selectedRitual?.id === 'naamkaran' && (
              <View style={styles.modeBox}>
                <Star size={14} color="#0891B2" />
                <Text style={styles.modeBoxText}>
                  {naamkaranMode === 'nakshatra'
                    ? 'Nakshatra Method: Uses baby’s Moon sign & birth star Pada (e.g., Ashwini: Chu, Che, Cho, La).'
                    : 'Numerology Method: Aligns full name letter sum with baby’s Mulank (Birth Number) & Bhagyank.'}
                </Text>
              </View>
            )}

            <Text style={styles.stepsHeading}>Ceremony Steps &amp; Vidhi</Text>
            {selectedRitual?.details.map((step, i) => (
              <Text key={i} style={styles.stepItem}>
                {i + 1}. {step}
              </Text>
            ))}

            <TouchableOpacity
              style={styles.modalDoneBtn}
              onPress={() => {
                if (selectedRitual && !completedRituals.includes(selectedRitual.id)) {
                  toggleRitual(selectedRitual.id);
                }
                setSelectedRitual(null);
              }}
            >
              <Text style={styles.modalDoneBtnText}>Mark Ritual Reviewed ✓</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Vedic Knowledge Modal */}
      <Modal
        visible={showVedicModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowVedicModal(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>🪔 Vedic Knowledge Guide</Text>
              <TouchableOpacity onPress={() => setShowVedicModal(false)}>
                <X size={22} color="#475569" />
              </TouchableOpacity>
            </View>
            <Text style={styles.modalSummary}>
              The 6 childhood Bal Sanskaras align physical milestones (sitting, weaning, first words, schooling) with calm family rituals and positive sound vibrations.
            </Text>
            <Text style={styles.stepItem}>• Always perform rituals when baby is well-rested and fed.</Text>
            <Text style={styles.stepItem}>• Pair Naamkaran with both Nakshatra syllable and gentle mantra chanting.</Text>
            <Text style={styles.stepItem}>• Use Story Library and Shloka Audio daily before sleep for memory retention.</Text>
            <TouchableOpacity style={styles.modalDoneBtn} onPress={() => setShowVedicModal(false)}>
              <Text style={styles.modalDoneBtnText}>Close Guide</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#FAF9F6' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderColor: '#E0F2FE',
  },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#ECFEFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { fontSize: 18, fontWeight: '800', color: '#0E7490' },
  headerSub: { fontSize: 11.5, color: '#64748B' },
  pricePill: {
    backgroundColor: '#0891B2',
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
  },
  pricePillText: { color: '#FFFFFF', fontSize: 11.5, fontWeight: '800' },
  scrollContent: { padding: 16, paddingBottom: 40 },
  banner: {
    backgroundColor: '#ECFEFF',
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: '#A5F3FC',
    marginBottom: 18,
  },
  badgeRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 6 },
  badgeText: { fontSize: 11, fontWeight: '800', color: '#0891B2', letterSpacing: 0.6 },
  bannerTitle: { fontSize: 19, fontWeight: '800', color: '#0F172A', marginBottom: 6 },
  bannerText: { fontSize: 12.5, color: '#334155', lineHeight: 18 },
  sectionTitle: { fontSize: 15.5, fontWeight: '800', color: '#0F172A', marginBottom: 10, marginTop: 6 },
  toolsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 18 },
  toolCard: {
    width: '48%',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  toolEmoji: { fontSize: 22, marginBottom: 6 },
  toolTitle: { fontSize: 13.5, fontWeight: '800', color: '#0F172A' },
  toolDesc: { fontSize: 11, color: '#64748B', marginTop: 2 },
  ritualCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 10,
  },
  ritualCardDone: { backgroundColor: '#F0FDF4', borderColor: '#BBF7D0' },
  ritualIndex: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#ECFEFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ritualIndexText: { fontSize: 13, fontWeight: '800', color: '#0891B2' },
  ritualTitle: { fontSize: 14, fontWeight: '800', color: '#0F172A' },
  ritualMeta: { fontSize: 11.5, color: '#64748B', marginTop: 2 },
  subOptionsWrap: { marginTop: 4, gap: 2 },
  subOptionTag: { fontSize: 11, color: '#0891B2', fontWeight: '600' },
  activityCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  activityCardDone: { backgroundColor: '#F0FDF4', borderColor: '#BBF7D0' },
  activityInfo: { flex: 1, marginRight: 10 },
  tagRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  categoryTag: { fontSize: 10.5, fontWeight: '800', color: '#0891B2', textTransform: 'uppercase' },
  durationTag: { fontSize: 11, color: '#64748B' },
  activityTitle: { fontSize: 13.5, fontWeight: '700', color: '#0F172A' },
  sanskarGuideCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 15,
    marginTop: 8,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#BAE6FD',
  },
  guideTitle: { fontSize: 14.5, fontWeight: '800', color: '#0F172A', marginBottom: 2 },
  guideText: { fontSize: 12, color: '#475569', lineHeight: 17 },
  ctaBtn: {
    backgroundColor: '#0891B2',
    borderRadius: 14,
    paddingVertical: 15,
    alignItems: 'center',
  },
  ctaBtnText: { color: '#FFFFFF', fontWeight: '800', fontSize: 14 },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 18,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 10,
  },
  modalTitle: { fontSize: 17, fontWeight: '800', color: '#0F172A' },
  modalSub: { fontSize: 12, color: '#0891B2', fontWeight: '600', marginTop: 2 },
  modalSummary: { fontSize: 13, color: '#475569', lineHeight: 19, marginBottom: 12 },
  modeRow: { flexDirection: 'row', gap: 8, marginBottom: 10 },
  modePill: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    alignItems: 'center',
  },
  modePillActive: { backgroundColor: '#ECFEFF', borderColor: '#0891B2' },
  modeText: { fontSize: 12, fontWeight: '700', color: '#475569' },
  modeTextActive: { color: '#0E7490' },
  modeBox: {
    flexDirection: 'row',
    gap: 8,
    backgroundColor: '#F0F9FF',
    padding: 10,
    borderRadius: 10,
    marginBottom: 12,
  },
  modeBoxText: { flex: 1, fontSize: 12, color: '#0C4A6E', lineHeight: 17 },
  stepsHeading: { fontSize: 13.5, fontWeight: '800', color: '#0F172A', marginBottom: 6 },
  stepItem: { fontSize: 12.5, color: '#334155', lineHeight: 19, marginBottom: 4 },
  modalDoneBtn: {
    marginTop: 14,
    backgroundColor: '#0891B2',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  modalDoneBtnText: { color: '#FFFFFF', fontWeight: '800', fontSize: 13.5 },
});
