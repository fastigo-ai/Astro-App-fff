import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppStackParamList } from '~/app/navigation/types';
import { useAuthStore } from '~/store/useAuthStore';
import { api } from '~/shared/api';
import { ArrowLeft, PlayCircle, FileText, Package, Sparkles, X, CheckCircle2, MessageCircle } from 'lucide-react-native';

type Props = NativeStackScreenProps<AppStackParamList, 'Prodigy'>;

const AGE_SLABS = [
  '0–6 months',
  '6–12 months',
  '12–18 months',
  '18–24 months',
  '24–36 months',
];

const DEVELOPMENT_AREAS = [
  {
    id: 'sensory',
    title: 'Sensory Development',
    icon: '👀',
    color: '#EC4899',
    videoTitle: 'Visual & Tactile Stimulation Session',
    guideline: 'High-contrast cards, gentle sound tracking & natural texture touch exercises.',
  },
  {
    id: 'motor',
    title: 'Motor Development',
    icon: '🤸',
    color: '#F59E0B',
    videoTitle: 'Gross & Fine Motor Strengthening',
    guideline: 'Tummy-time progressions, grasping reflex games, crawling & balance drills.',
  },
  {
    id: 'cognitive',
    title: 'Cognitive Development',
    icon: '🧠',
    color: '#6366F1',
    videoTitle: 'Memory, Curiosity & Logic Play',
    guideline: 'Object permanence, shape sorting, cause-effect puzzles & pattern recognition.',
  },
  {
    id: 'emotional',
    title: 'Emotional Development',
    icon: '💖',
    color: '#E11D48',
    videoTitle: 'Attachment & Emotional Security',
    guideline: 'Mirror expressions, responsive soothing, calm voice bonding & trust routines.',
  },
  {
    id: 'social',
    title: 'Social Development',
    icon: '🤝',
    color: '#10B981',
    videoTitle: 'Social Smiling, Turn-Taking & Empathy',
    guideline: 'Peek-a-boo, waving, shared play with family members & gentle social cues.',
  },
  {
    id: 'language',
    title: 'Language Development',
    icon: '🗣️',
    color: '#0EA5E9',
    videoTitle: 'Phonetics, Storytelling & Vocabulary',
    guideline: 'Slow rhythmic talking, shloka sound exposure, picture naming & reading aloud.',
  },
];

export const ProdigyScreen: React.FC<Props> = ({ navigation }) => {
  const userPhone = useAuthStore((s) => s.user?.phone || s.phoneNumber);
  const isSubscribed = useAuthStore((s) => s.isProgramSubscribed('prodigy'));
  const [selectedSlab, setSelectedSlab] = useState(AGE_SLABS[0]);
  const [kitOption, setKitOption] = useState<'with_kit' | 'without_kit'>('with_kit');
  const [activeModal, setActiveModal] = useState<{
    area: (typeof DEVELOPMENT_AREAS)[number];
    mode: 'video' | 'guideline';
  } | null>(null);
  const [completedKeys, setCompletedKeys] = useState<string[]>([]);

  const syncProdigy = (patch: Record<string, any>) => {
    api
      .post('/api/v1/activities/prodigy/progress', {
        phone: userPhone,
        ...patch,
      })
      .catch(() => {});
  };

  useEffect(() => {
    AsyncStorage.getItem('@astrobaby_prodigy_done')
      .then((val) => {
        if (val) setCompletedKeys(JSON.parse(val));
      })
      .catch(() => {});

    api
      .get('/api/v1/subscription/prodigy-profile', {
        params: userPhone ? { phone: userPhone } : undefined,
      })
      .then((res) => {
        const d = res.data?.data;
        if (!d) return;
        if (d.selectedSlab && AGE_SLABS.includes(d.selectedSlab)) setSelectedSlab(d.selectedSlab);
        if (d.kitOption === 'with_kit' || d.kitOption === 'without_kit') setKitOption(d.kitOption);
      })
      .catch(() => {});

    api
      .get('/api/v1/activities/prodigy/progress', {
        params: userPhone ? { phone: userPhone } : undefined,
      })
      .then((res) => {
        const d = res.data?.data;
        if (!d) return;
        if (d.selectedSlab && AGE_SLABS.includes(d.selectedSlab)) setSelectedSlab(d.selectedSlab);
        if (d.kitOption === 'with_kit' || d.kitOption === 'without_kit') setKitOption(d.kitOption);
        if (Array.isArray(d.completedKeys)) {
          setCompletedKeys(d.completedKeys);
          AsyncStorage.setItem('@astrobaby_prodigy_done', JSON.stringify(d.completedKeys)).catch(() => {});
        }
      })
      .catch(() => {});
  }, [userPhone]);

  const toggleCompleted = (areaId: string) => {
    const key = `${selectedSlab}:${areaId}`;
    setCompletedKeys((prev) => {
      const next = prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key];
      AsyncStorage.setItem('@astrobaby_prodigy_done', JSON.stringify(next)).catch(() => {});
      syncProdigy({ completedKeys: next, selectedSlab, kitOption });
      return next;
    });
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <ArrowLeft size={22} color="#0C4A6E" />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>Prodigy Programme</Text>
          <Text style={styles.headerSub}>Child Growth (0–6 Years) • ₹2,50,000</Text>
        </View>
        <View style={styles.badge}>
          <Sparkles size={13} color="#0284C7" />
          <Text style={styles.badgeText}>PRODIGY</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Kit Option */}
        <Text style={styles.sectionTitle}>1. Select Kit Option</Text>
        <View style={styles.row}>
          <TouchableOpacity
            style={[styles.kitCard, kitOption === 'with_kit' && styles.kitCardActive]}
            onPress={() => {
              setKitOption('with_kit');
              syncProdigy({ kitOption: 'with_kit' });
            }}
          >
            <Package size={18} color={kitOption === 'with_kit' ? '#0284C7' : '#6B7280'} />
            <Text style={[styles.kitText, kitOption === 'with_kit' && styles.kitTextActive]}>
              With Kit
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.kitCard, kitOption === 'without_kit' && styles.kitCardActive]}
            onPress={() => {
              setKitOption('without_kit');
              syncProdigy({ kitOption: 'without_kit' });
            }}
          >
            <FileText size={18} color={kitOption === 'without_kit' ? '#0284C7' : '#6B7280'} />
            <Text style={[styles.kitText, kitOption === 'without_kit' && styles.kitTextActive]}>
              Without Kit
            </Text>
          </TouchableOpacity>
        </View>

        {/* Age Slab Selector */}
        <Text style={styles.sectionTitle}>2. Select Your Slab (Age Group)</Text>
        <View style={styles.slabsWrap}>
          {AGE_SLABS.map((slab) => {
            const active = selectedSlab === slab;
            return (
              <TouchableOpacity
                key={slab}
                style={[styles.slabChip, active && styles.slabChipActive]}
                onPress={() => {
                  setSelectedSlab(slab);
                  syncProdigy({ selectedSlab: slab });
                }}
              >
                <Text style={[styles.slabText, active && styles.slabTextActive]}>{slab}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* 6 Development Areas + Expert Support */}
        <Text style={styles.sectionTitle}>
          3. Daily Activities ({selectedSlab})
        </Text>
        {DEVELOPMENT_AREAS.map((area) => {
          const isDone = completedKeys.includes(`${selectedSlab}:${area.id}`);
          return (
          <View key={area.id} style={[styles.areaCard, isDone && { borderColor: '#86EFAC', backgroundColor: '#F0FDF4' }]}>
            <View style={styles.areaTop}>
              <Text style={styles.areaIcon}>{area.icon}</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.areaTitle}>{area.title}</Text>
                <Text style={styles.areaGuideline}>{area.guideline}</Text>
              </View>
              <TouchableOpacity onPress={() => toggleCompleted(area.id)}>
                <CheckCircle2 size={20} color={isDone ? '#16A34A' : '#CBD5E1'} />
              </TouchableOpacity>
            </View>
            <View style={styles.areaActions}>
              <TouchableOpacity
                style={[styles.actionPill, { backgroundColor: `${area.color}15` }]}
                onPress={() => setActiveModal({ area, mode: 'video' })}
              >
                <PlayCircle size={15} color={area.color} />
                <Text style={[styles.actionPillText, { color: area.color }]}>Activities Video</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.guidelinePill}
                onPress={() => setActiveModal({ area, mode: 'guideline' })}
              >
                <FileText size={14} color="#374151" />
                <Text style={styles.guidelinePillText}>Written Guideline</Text>
              </TouchableOpacity>
            </View>
          </View>
          );
        })}

        {/* Expert Support */}
        <TouchableOpacity
          style={styles.expertCard}
          activeOpacity={0.85}
          onPress={() => navigation.navigate('SupportChat')}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text style={styles.expertTitle}>👩‍⚕️ Expert Support Included</Text>
            <MessageCircle size={18} color="#0E7490" />
          </View>
          <Text style={styles.expertBody}>
            Direct access to child development specialists for milestone reviews across all slabs. Tap to ask an expert →
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.ctaBtn}
          onPress={async () => {
            if (isSubscribed) {
              await useAuthStore.getState().setActiveProgramId('prodigy');
              (navigation as any).navigate('MainTabs', { screen: 'Dashboard' });
            } else {
              navigation.navigate('Course', { courseId: 'prodigy' });
            }
          }}
        >
          <Text style={styles.ctaBtnText}>
            {isSubscribed
              ? `Go to Prodigy Home Dashboard (${selectedSlab}) →`
              : `Enroll in Prodigy (${kitOption === 'with_kit' ? 'With Kit' : 'Without Kit'} • ₹2,50,000)`}
          </Text>
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* Interactive Video & Written Guideline Modal */}
      <Modal
        visible={!!activeModal}
        transparent
        animationType="slide"
        onRequestClose={() => setActiveModal(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <View style={{ flex: 1 }}>
                <Text style={styles.modalTitle}>
                  {activeModal?.area.icon} {activeModal?.area.title}
                </Text>
                <Text style={styles.modalSub}>
                  Slab: {selectedSlab} • {kitOption === 'with_kit' ? 'With Kit' : 'Without Kit'}
                </Text>
              </View>
              <TouchableOpacity onPress={() => setActiveModal(null)}>
                <X size={22} color="#475569" />
              </TouchableOpacity>
            </View>

            {activeModal?.mode === 'video' ? (
              <View style={styles.videoPreviewBox}>
                <PlayCircle size={40} color={activeModal.area.color} />
                <Text style={styles.videoPreviewTitle}>{activeModal.area.videoTitle}</Text>
                <Text style={styles.videoPreviewSub}>
                  {isSubscribed
                    ? 'HD Guided Session Ready • 12 mins daily routine'
                    : 'Enroll in Prodigy Programme to stream full HD guided activity videos.'}
                </Text>
              </View>
            ) : null}

            <Text style={styles.guideHeading}>Written Activity Guideline ({selectedSlab})</Text>
            <Text style={styles.guideBody}>{activeModal?.area.guideline}</Text>
            <Text style={styles.guideStep}>1. Prepare a calm, well-lit play mat for 10–15 minutes.</Text>
            <Text style={styles.guideStep}>
              2. {kitOption === 'with_kit' ? 'Use the Prodigy tactile/visual kit card for this slab.' : 'Use safe household objects with high contrast & gentle sound.'}
            </Text>
            <Text style={styles.guideStep}>3. Observe your child’s eye contact and smile response.</Text>

            <TouchableOpacity
              style={styles.modalDoneBtn}
              onPress={() => {
                if (activeModal) {
                  const key = `${selectedSlab}:${activeModal.area.id}`;
                  if (!completedKeys.includes(key)) {
                    toggleCompleted(activeModal.area.id);
                  }
                }
                setActiveModal(null);
              }}
            >
              <Text style={styles.modalDoneBtnText}>Mark Activity Complete ✓</Text>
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
    borderBottomColor: '#E0F2FE',
    gap: 10,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#F0F9FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { fontSize: 18, fontWeight: '800', color: '#0C4A6E' },
  headerSub: { fontSize: 12, color: '#6B7280' },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#E0F2FE',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  badgeText: { fontSize: 11, fontWeight: '800', color: '#0284C7' },
  scrollContent: { padding: 16 },
  sectionTitle: { fontSize: 15, fontWeight: '800', color: '#0F172A', marginBottom: 10, marginTop: 6 },
  row: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  kitCard: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    borderRadius: 14,
    paddingVertical: 12,
  },
  kitCardActive: { borderColor: '#0284C7', backgroundColor: '#F0F9FF' },
  kitText: { fontSize: 14, fontWeight: '700', color: '#4B5563' },
  kitTextActive: { color: '#0369A1' },
  slabsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  slabChip: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  slabChipActive: { backgroundColor: '#0284C7', borderColor: '#0284C7' },
  slabText: { fontSize: 12, fontWeight: '700', color: '#374151' },
  slabTextActive: { color: '#FFFFFF' },
  areaCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginBottom: 10,
    gap: 10,
  },
  areaTop: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  areaIcon: { fontSize: 24 },
  areaTitle: { fontSize: 15, fontWeight: '800', color: '#111827' },
  areaGuideline: { fontSize: 12, color: '#6B7280', marginTop: 2, lineHeight: 17 },
  areaActions: { flexDirection: 'row', gap: 8 },
  actionPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 8,
    borderRadius: 10,
  },
  actionPillText: { fontSize: 12, fontWeight: '700' },
  guidelinePill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: '#F3F4F6',
  },
  guidelinePillText: { fontSize: 12, fontWeight: '700', color: '#374151' },
  expertCard: {
    backgroundColor: '#ECFEFF',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#A5F3FC',
    marginTop: 6,
    marginBottom: 14,
  },
  expertTitle: { fontSize: 14, fontWeight: '800', color: '#155E75', marginBottom: 4 },
  expertBody: { fontSize: 12, color: '#0E7490', lineHeight: 18 },
  ctaBtn: {
    backgroundColor: '#0284C7',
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
    marginBottom: 12,
  },
  modalTitle: { fontSize: 17, fontWeight: '800', color: '#0F172A' },
  modalSub: { fontSize: 12, color: '#0284C7', fontWeight: '600', marginTop: 2 },
  videoPreviewBox: {
    backgroundColor: '#F0F9FF',
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#BAE6FD',
    gap: 6,
  },
  videoPreviewTitle: { fontSize: 14, fontWeight: '800', color: '#0C4A6E', textAlign: 'center' },
  videoPreviewSub: { fontSize: 12, color: '#475569', textAlign: 'center' },
  guideHeading: { fontSize: 14, fontWeight: '800', color: '#0F172A', marginBottom: 4 },
  guideBody: { fontSize: 13, color: '#334155', lineHeight: 19, marginBottom: 8 },
  guideStep: { fontSize: 12.5, color: '#475569', lineHeight: 19, marginBottom: 3 },
  modalDoneBtn: {
    marginTop: 14,
    backgroundColor: '#0284C7',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  modalDoneBtnText: { color: '#FFFFFF', fontWeight: '800', fontSize: 13.5 },
});
