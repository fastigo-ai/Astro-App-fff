import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import Video from 'react-native-video';
import {
  ArrowLeft,
  Activity,
  Clock,
  CheckCircle2,
  AlertCircle,
  Play,
  Pause,
  ChevronDown,
  ChevronUp,
} from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { api } from '~/shared/api';
import { useAuthStore } from '~/store/useAuthStore';

interface PoseItem {
  id: string;
  courseId?: string;
  category: string;
  categoryLabelEn: string;
  categoryLabelHi: string;
  titleEn: string;
  titleHi: string;
  duration: string;
  bestPhaseEn: string;
  bestPhaseHi: string;
  benefitEn: string;
  benefitHi: string;
  stepsEn: string;
  stepsHi: string;
  precautionsEn?: string;
  precautionsHi?: string;
  photoUrl?: string;
  videoUrl?: string;
}

export const ConceptionPosesScreen: React.FC = () => {
  const navigation = useNavigation();
  const { i18n } = useTranslation();
  const activeProgramId = useAuthStore((s) => s.activeProgramId);
  const [useHindi, setUseHindi] = useState(i18n.language === 'hi');
  const [poses, setPoses] = useState<PoseItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [practicedTodayIds, setPracticedTodayIds] = useState<string[]>([]);

  const now = new Date();
  const todayKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const practiceStorageKey = `@astrobaby_beej_poses_${todayKey}`;

  useEffect(() => {
    AsyncStorage.getItem(practiceStorageKey)
      .then((raw) => {
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) setPracticedTodayIds(parsed);
        }
      })
      .catch(() => {});
  }, [practiceStorageKey]);

  const togglePracticedToday = async (poseId: string) => {
    const next = practicedTodayIds.includes(poseId)
      ? practicedTodayIds.filter((id) => id !== poseId)
      : [...practicedTodayIds, poseId];
    setPracticedTodayIds(next);
    await AsyncStorage.setItem(practiceStorageKey, JSON.stringify(next)).catch(() => {});
  };

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .get('/api/v1/content/conception-poses', {
        params: { courseId: activeProgramId || 'beej_sanskar' },
      })
      .then((res) => {
        const list = res?.data?.data;
        if (active && Array.isArray(list)) {
          setPoses(list);
          if (list.length > 0) setExpandedId(list[0].id);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [activeProgramId]);

  const categories = useMemo(() => {
    const map = new Map<string, { id: string; en: string; hi: string }>();
    poses.forEach((p) => {
      if (!map.has(p.category)) {
        map.set(p.category, {
          id: p.category,
          en: p.categoryLabelEn || p.category,
          hi: p.categoryLabelHi || p.categoryLabelEn || p.category,
        });
      }
    });
    return [{ id: 'all', en: 'All', hi: 'सभी' }, ...Array.from(map.values())];
  }, [poses]);

  const filtered = useMemo(() => {
    if (selectedCategory === 'all') return poses;
    return poses.filter((p) => p.category === selectedCategory);
  }, [poses, selectedCategory]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation.goBack()}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <ArrowLeft size={20} color="#1F2937" />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>
            {useHindi ? 'गर्भाधान सहायक योगासन' : 'Conception-Helping Poses'}
          </Text>
          <Text style={styles.headerSub}>
            {useHindi ? 'सरल फर्टिलिटी योग व प्राणायाम' : 'Gentle Fertility Yoga & Breathwork'}
          </Text>
        </View>
        <TouchableOpacity style={styles.langBtn} onPress={() => setUseHindi((p) => !p)}>
          <Text style={styles.langBtnText}>{useHindi ? 'ENG' : 'हिंदी'}</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.catScroll}>
          {categories.map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <TouchableOpacity
                key={cat.id}
                style={[styles.catPill, active && styles.catPillActive]}
                onPress={() => setSelectedCategory(cat.id)}
              >
                <Text style={[styles.catText, active && styles.catTextActive]}>
                  {useHindi ? cat.hi : cat.en}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {loading ? (
          <View style={styles.centerBox}>
            <ActivityIndicator size="large" color="#D97706" />
          </View>
        ) : filtered.length === 0 ? (
          <View style={styles.emptyBox}>
            <Activity size={30} color="#D97706" />
            <Text style={styles.emptyTitle}>
              {useHindi ? 'अभी कोई योगासन उपलब्ध नहीं है' : 'No poses available yet'}
            </Text>
          </View>
        ) : (
          filtered.map((pose) => {
            const isExpanded = expandedId === pose.id;
            const steps = String((useHindi ? pose.stepsHi || pose.stepsEn : pose.stepsEn) || '')
              .split('\n')
              .map((s) => s.trim())
              .filter(Boolean);
            const precaution = useHindi ? pose.precautionsHi : pose.precautionsEn;
            const isPlaying = playingId === pose.id;

            return (
              <View key={pose.id} style={styles.card}>
                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={() => setExpandedId(isExpanded ? null : pose.id)}
                >
                  <View style={styles.cardTopRow}>
                    <View style={styles.badge}>
                      <Text style={styles.badgeText}>
                        {useHindi ? (pose.categoryLabelHi || pose.categoryLabelEn) : pose.categoryLabelEn}
                      </Text>
                    </View>
                    <View style={styles.timeRow}>
                      <Clock size={12} color="#6B7280" />
                      <Text style={styles.timeText}>{pose.duration}</Text>
                      {isExpanded ? <ChevronUp size={16} color="#B45309" /> : <ChevronDown size={16} color="#6B7280" />}
                    </View>
                  </View>

                  {Boolean(pose.photoUrl) && (
                    <Image source={{ uri: pose.photoUrl }} style={styles.poseImg} />
                  )}

                  <Text style={styles.cardTitle}>{useHindi ? (pose.titleHi || pose.titleEn) : pose.titleEn}</Text>
                  <Text style={styles.phaseLine}>
                    {useHindi ? 'उपयुक्त समय: ' : 'Best: '}
                    {useHindi ? (pose.bestPhaseHi || pose.bestPhaseEn) : pose.bestPhaseEn}
                  </Text>
                  <Text style={styles.cardBenefit} numberOfLines={isExpanded ? undefined : 2}>
                    {useHindi ? (pose.benefitHi || pose.benefitEn) : pose.benefitEn}
                  </Text>
                </TouchableOpacity>

                {isExpanded && (
                  <View style={styles.expandedSection}>
                    {steps.length > 0 && (
                      <View style={styles.stepsBox}>
                        <Text style={styles.sectionHeading}>
                          {useHindi ? 'अभ्यास विधि' : 'Steps'}
                        </Text>
                        {steps.map((st, idx) => (
                          <View key={idx} style={styles.stepRow}>
                            <CheckCircle2 size={13} color="#059669" style={{ marginTop: 2 }} />
                            <Text style={styles.stepText}>{st}</Text>
                          </View>
                        ))}
                      </View>
                    )}

                    {Boolean(precaution) && (
                      <View style={styles.precautionBox}>
                        <AlertCircle size={14} color="#B45309" style={{ marginTop: 1 }} />
                        <Text style={styles.precautionText}>{precaution}</Text>
                      </View>
                    )}

                    {Boolean(pose.videoUrl) && (
                      <View style={{ marginTop: 8 }}>
                        {isPlaying && (
                          <View style={styles.videoWrap}>
                            <Video
                              source={{ uri: pose.videoUrl! }}
                              style={styles.video}
                              controls
                              resizeMode="contain"
                              paused={!isPlaying}
                              onEnd={() => setPlayingId(null)}
                              onError={() => setPlayingId(null)}
                            />
                          </View>
                        )}
                        <TouchableOpacity
                          style={[styles.playBtn, isPlaying && styles.playBtnActive]}
                          onPress={() => setPlayingId(isPlaying ? null : pose.id)}
                        >
                          {isPlaying ? <Pause size={15} color="#FFF" /> : <Play size={15} color="#FFF" />}
                          <Text style={styles.playBtnText}>
                            {isPlaying
                              ? useHindi
                                ? 'वीडियो बंद करें'
                                : 'Close Video'
                              : useHindi
                                ? 'योग वीडियो देखें'
                                : 'Watch Guided Video'}
                          </Text>
                        </TouchableOpacity>
                      </View>
                    )}

                    <TouchableOpacity
                      style={[
                        styles.practiceBtn,
                        practicedTodayIds.includes(pose.id) && styles.practiceBtnDone,
                      ]}
                      onPress={() => togglePracticedToday(pose.id)}
                    >
                      <CheckCircle2
                        size={15}
                        color={practicedTodayIds.includes(pose.id) ? '#FFFFFF' : '#059669'}
                      />
                      <Text
                        style={[
                          styles.practiceBtnText,
                          practicedTodayIds.includes(pose.id) && { color: '#FFFFFF' },
                        ]}
                      >
                        {practicedTodayIds.includes(pose.id)
                          ? useHindi
                            ? 'आज अभ्यास पूर्ण ✓'
                            : 'Practiced Today ✓'
                          : useHindi
                            ? 'आज के अभ्यास में जोड़ें'
                            : 'Mark Practiced Today'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            );
          })
        )}

        <View style={{ height: 28 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#FFFDF9' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#FEF3C7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCenter: { flex: 1, alignItems: 'center', paddingHorizontal: 8 },
  headerTitle: { fontSize: 16.5, fontWeight: '800', color: '#1F2937' },
  headerSub: { fontSize: 11, fontWeight: '600', color: '#B45309', marginTop: 1 },
  langBtn: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  langBtnText: { fontSize: 11.5, fontWeight: '800', color: '#B45309' },
  scrollContent: { padding: 16 },
  catScroll: { gap: 8, paddingBottom: 14 },
  catPill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  catPillActive: { backgroundColor: '#D97706', borderColor: '#D97706' },
  catText: { fontSize: 12, fontWeight: '700', color: '#4B5563' },
  catTextActive: { color: '#FFFFFF' },
  centerBox: { paddingVertical: 48, alignItems: 'center' },
  emptyBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#F3F4F6',
    gap: 8,
  },
  emptyTitle: { fontSize: 14, fontWeight: '700', color: '#1F2937' },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 15,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  badge: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
  },
  badgeText: { fontSize: 11, fontWeight: '700', color: '#B45309' },
  timeRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  timeText: { fontSize: 11, fontWeight: '600', color: '#6B7280' },
  poseImg: { width: '100%', height: 140, borderRadius: 12, marginBottom: 8 },
  cardTitle: { fontSize: 15.5, fontWeight: '800', color: '#1F2937', marginBottom: 2 },
  phaseLine: { fontSize: 11.5, fontWeight: '700', color: '#059669', marginBottom: 4 },
  cardBenefit: { fontSize: 12.5, color: '#4B5563', lineHeight: 18 },
  expandedSection: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    gap: 8,
  },
  stepsBox: {
    backgroundColor: '#ECFDF5',
    borderRadius: 12,
    padding: 11,
    gap: 5,
  },
  sectionHeading: { fontSize: 12, fontWeight: '800', color: '#065F46', marginBottom: 2 },
  stepRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 7 },
  stepText: { flex: 1, fontSize: 12, color: '#064E3B', lineHeight: 17 },
  precautionBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 7,
    backgroundColor: '#FFFBEB',
    borderRadius: 10,
    padding: 9,
  },
  precautionText: { flex: 1, fontSize: 11.5, color: '#92400E', lineHeight: 16 },
  videoWrap: {
    width: '100%',
    height: 180,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#000',
    marginBottom: 8,
  },
  video: { width: '100%', height: '100%' },
  playBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#D97706',
    borderRadius: 12,
    paddingVertical: 10,
    gap: 7,
  },
  playBtnActive: { backgroundColor: '#92400E' },
  playBtnText: { color: '#FFFFFF', fontSize: 12.5, fontWeight: '700' },
  practiceBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 8,
    paddingVertical: 9,
    borderRadius: 12,
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  practiceBtnDone: {
    backgroundColor: '#059669',
    borderColor: '#059669',
  },
  practiceBtnText: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#047857',
  },
});
