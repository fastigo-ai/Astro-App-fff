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
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Play,
  Pause,
} from 'lucide-react-native';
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
  const [playingId, setPlayingId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .get('/api/v1/content/conception-poses', {
        params: { courseId: activeProgramId || 'beej_sanskar' },
      })
      .then((res) => {
        const list = res?.data?.data;
        if (active && Array.isArray(list)) setPoses(list);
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
    return [{ id: 'all', en: 'All Poses', hi: 'सभी आसन' }, ...Array.from(map.values())];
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
          <ArrowLeft size={22} color="#1F2937" />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>
            {useHindi ? 'गर्भाधान सहायक योगासन' : 'Conception-Helping Poses'}
          </Text>
          <Text style={styles.headerSub}>
            {useHindi ? 'फर्टिलिटी योग, प्राणायाम व कुंभक' : 'Fertility Yoga, Pranayama & Kumbhaka'}
          </Text>
        </View>
        <TouchableOpacity style={styles.langBtn} onPress={() => setUseHindi((p) => !p)}>
          <Text style={styles.langBtnText}>{useHindi ? 'ENG' : 'हिंदी'}</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.heroCard}>
          <View style={styles.heroIconWrap}>
            <Activity size={24} color="#B45309" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.heroTitle}>
              {useHindi ? 'श्रोणि रक्त प्रवाह व हार्मोन संतुलन' : 'Pelvic Flow & Hormonal Balance'}
            </Text>
            <Text style={styles.heroDesc}>
              {useHindi
                ? 'अंडाशय व गर्भाशय में रक्त संचार बढ़ाने और तनाव घटाने के लिए सहज योगासन व प्राणायाम।'
                : 'Gentle yoga postures and Kumbhaka breathing to boost pelvic circulation and lower cortisol.'}
            </Text>
          </View>
        </View>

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
            <Activity size={34} color="#D97706" />
            <Text style={styles.emptyTitle}>
              {useHindi ? 'अभी कोई योगासन उपलब्ध नहीं है' : 'No poses available yet'}
            </Text>
            <Text style={styles.emptySub}>
              {useHindi
                ? 'एडमिन पैनल (Content CMS → Conception Poses) से जोड़े गए आसन यहाँ दिखेंगे।'
                : 'Poses uploaded in Content CMS → Conception Poses will appear here automatically.'}
            </Text>
          </View>
        ) : (
          filtered.map((pose) => {
            const steps = (useHindi ? pose.stepsHi : pose.stepsEn)
              .split('\n')
              .map((s) => s.trim())
              .filter(Boolean);
            const precaution = useHindi ? pose.precautionsHi : pose.precautionsEn;
            const isPlaying = playingId === pose.id;

            return (
              <View key={pose.id} style={styles.card}>
                <View style={styles.cardTopRow}>
                  <View style={styles.badge}>
                    <Sparkles size={11} color="#B45309" />
                    <Text style={styles.badgeText}>
                      {useHindi ? pose.categoryLabelHi : pose.categoryLabelEn}
                    </Text>
                  </View>
                  <View style={styles.timeRow}>
                    <Clock size={12} color="#6B7280" />
                    <Text style={styles.timeText}>{pose.duration}</Text>
                  </View>
                </View>

                {Boolean(pose.photoUrl) && (
                  <Image source={{ uri: pose.photoUrl }} style={styles.poseImg} />
                )}

                <Text style={styles.cardTitle}>{useHindi ? pose.titleHi : pose.titleEn}</Text>
                <Text style={styles.phaseLine}>
                  {useHindi ? 'उपयुक्त समय: ' : 'Best Phase: '}
                  {useHindi ? pose.bestPhaseHi : pose.bestPhaseEn}
                </Text>
                <Text style={styles.cardBenefit}>{useHindi ? pose.benefitHi : pose.benefitEn}</Text>

                {steps.length > 0 && (
                  <View style={styles.stepsBox}>
                    <Text style={styles.sectionHeading}>
                      {useHindi ? 'अभ्यास विधि' : 'How to Practice'}
                    </Text>
                    {steps.map((st, idx) => (
                      <View key={idx} style={styles.stepRow}>
                        <CheckCircle2 size={14} color="#059669" style={{ marginTop: 2 }} />
                        <Text style={styles.stepText}>{st}</Text>
                      </View>
                    ))}
                  </View>
                )}

                {Boolean(precaution) && (
                  <View style={styles.precautionBox}>
                    <AlertCircle size={14} color="#B45309" style={{ marginTop: 2 }} />
                    <Text style={styles.precautionText}>{precaution}</Text>
                  </View>
                )}

                {Boolean(pose.videoUrl) && (
                  <View style={{ marginTop: 12 }}>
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
                      {isPlaying ? <Pause size={16} color="#FFF" /> : <Play size={16} color="#FFF" />}
                      <Text style={styles.playBtnText}>
                        {isPlaying
                          ? useHindi
                            ? 'वीडियो बंद करें'
                            : 'Close Pose Video'
                          : useHindi
                            ? 'योग वीडियो देखें'
                            : 'Watch Guided Pose Video'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            );
          })
        )}

        <View style={{ height: 32 }} />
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
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FEF3C7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCenter: { flex: 1, alignItems: 'center', paddingHorizontal: 8 },
  headerTitle: { fontSize: 17, fontWeight: '800', color: '#1F2937' },
  headerSub: { fontSize: 11, fontWeight: '600', color: '#B45309', marginTop: 2 },
  langBtn: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  langBtnText: { fontSize: 12, fontWeight: '800', color: '#B45309' },
  scrollContent: { padding: 16 },
  heroCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#FDE68A',
    gap: 12,
    marginBottom: 14,
    alignItems: 'center',
  },
  heroIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: '#FEF3C7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroTitle: { fontSize: 15, fontWeight: '800', color: '#1F2937', marginBottom: 3 },
  heroDesc: { fontSize: 12, color: '#6B7280', lineHeight: 17 },
  catScroll: { gap: 8, paddingBottom: 14 },
  catPill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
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
    borderRadius: 20,
    padding: 28,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#F3F4F6',
    gap: 8,
  },
  emptyTitle: { fontSize: 15, fontWeight: '800', color: '#1F2937' },
  emptySub: { fontSize: 12, color: '#6B7280', textAlign: 'center', lineHeight: 18 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 18,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#F3F4F6',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: { fontSize: 11, fontWeight: '700', color: '#B45309' },
  timeRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  timeText: { fontSize: 11, fontWeight: '600', color: '#6B7280' },
  poseImg: { width: '100%', height: 150, borderRadius: 14, marginBottom: 10 },
  cardTitle: { fontSize: 16, fontWeight: '800', color: '#111827', marginBottom: 3 },
  phaseLine: { fontSize: 11.5, fontWeight: '700', color: '#059669', marginBottom: 6 },
  cardBenefit: { fontSize: 13, color: '#374151', lineHeight: 19, marginBottom: 12 },
  stepsBox: {
    backgroundColor: '#ECFDF5',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: '#D1FAE5',
    gap: 6,
  },
  sectionHeading: { fontSize: 12, fontWeight: '800', color: '#065F46', marginBottom: 2 },
  stepRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  stepText: { flex: 1, fontSize: 12.5, color: '#064E3B', lineHeight: 18 },
  precautionBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: '#FFFBEB',
    borderRadius: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: '#FDE68A',
    marginTop: 10,
  },
  precautionText: { flex: 1, fontSize: 12, color: '#92400E', lineHeight: 17 },
  videoWrap: {
    width: '100%',
    height: 190,
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: '#000',
    marginBottom: 10,
  },
  video: { width: '100%', height: '100%' },
  playBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#D97706',
    borderRadius: 14,
    paddingVertical: 11,
    gap: 8,
  },
  playBtnActive: { backgroundColor: '#92400E' },
  playBtnText: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' },
});
