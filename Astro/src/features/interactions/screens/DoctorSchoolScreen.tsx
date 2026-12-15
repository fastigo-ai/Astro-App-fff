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
  GraduationCap,
  Stethoscope,
  Clock,
  CheckCircle2,
  Play,
  Pause,
  Volume2,
  Sparkles,
} from 'lucide-react-native';
import { api } from '~/shared/api';
import { useAuthStore } from '~/store/useAuthStore';

export interface DoctorLesson {
  id: string;
  courseId?: string;
  category: string;
  categoryLabelEn: string;
  categoryLabelHi: string;
  titleEn: string;
  titleHi: string;
  doctorName: string;
  doctorRole: string;
  duration: string;
  summaryEn: string;
  summaryHi: string;
  keyTakeawaysEn: string;
  keyTakeawaysHi: string;
  videoUrl?: string;
  audioUrl?: string;
  thumbnailUrl?: string;
}

const COURSE_LABELS: Record<string, { en: string; hi: string }> = {
  garbh_sanskar: { en: 'Garbh Sanskar', hi: 'गर्भ संस्कार' },
  garbh_sanskar_essential: { en: 'Garbhankur (Essential)', hi: 'गर्भांकुर' },
  garbh_sanskar_premium: { en: 'Garbhprabha (Premium)', hi: 'गर्भप्रभा' },
  garbh_sanskar_elite: { en: 'Garbhdivyam (Elite)', hi: 'गर्भदिव्यम' },
  parenting_0_3: { en: 'Parenting (0–3 Yrs)', hi: 'पैरेंटिंग (0–3 वर्ष)' },
  beej_sanskar: { en: 'Beej Sanskar', hi: 'बीज संस्कार' },
  prodigy: { en: 'Prodigy Program', hi: 'प्रॉडिजी प्रोग्राम' },
  bal_sanskar: { en: 'Bal Sanskar', hi: 'बाल संस्कार' },
};

export const DoctorSchoolScreen = () => {
  const navigation = useNavigation();
  const { i18n } = useTranslation();
  const user = useAuthStore((state) => state.user);
  const [useHindi, setUseHindi] = useState(i18n.language === 'hi');
  const [lessons, setLessons] = useState<DoctorLesson[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [playingId, setPlayingId] = useState<string | null>(null);

  const activeCourseId = user?.selected_module || 'garbh_sanskar';
  const courseBadge = COURSE_LABELS[activeCourseId] || {
    en: activeCourseId.replace(/_/g, ' '),
    hi: activeCourseId.replace(/_/g, ' '),
  };

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .get('/api/v1/content/doctor-school', {
        params: activeCourseId ? { courseId: activeCourseId } : undefined,
      })
      .then((res) => {
        const list = res?.data?.data;
        if (active && Array.isArray(list)) {
          setLessons(list);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [activeCourseId]);

  const categories = useMemo(() => {
    const map = new Map<string, { id: string; en: string; hi: string }>();
    lessons.forEach((l) => {
      if (!map.has(l.category)) {
        map.set(l.category, {
          id: l.category,
          en: l.categoryLabelEn || l.category,
          hi: l.categoryLabelHi || l.categoryLabelEn || l.category,
        });
      }
    });
    return [{ id: 'all', en: 'All Lessons', hi: 'सभी पाठ' }, ...Array.from(map.values())];
  }, [lessons]);

  const filteredLessons = useMemo(() => {
    if (selectedCategory === 'all') return lessons;
    return lessons.filter((l) => l.category === selectedCategory);
  }, [lessons, selectedCategory]);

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
            {useHindi ? 'डॉक्टर कक्षाएं' : 'Doctor School'}
          </Text>
          <Text style={styles.headerSub}>
            {useHindi ? `${courseBadge.hi} • विशेषज्ञ चिकित्सा पाठ` : `${courseBadge.en} • Clinical Specialist Lessons`}
          </Text>
        </View>
        <TouchableOpacity
          style={styles.langBtn}
          onPress={() => setUseHindi((prev) => !prev)}
        >
          <Text style={styles.langBtnText}>{useHindi ? 'ENG' : 'हिंदी'}</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.heroCard}>
          <View style={styles.heroIconWrap}>
            <GraduationCap size={26} color="#B45309" />
          </View>
          <View style={styles.heroTextWrap}>
            <Text style={styles.heroTitle}>
              {useHindi ? 'प्रमाणित डॉक्टरों द्वारा मार्गदर्शन' : 'Evidence-Based Doctor Guidance'}
            </Text>
            <Text style={styles.heroDesc}>
              {useHindi
                ? 'आपके सक्रिय कोर्स के अनुसार स्त्री रोग विशेषज्ञ, बाल रोग विशेषज्ञ व आयुर्वेद चिकित्सकों के संक्षिप्त पाठ।'
                : 'Course-tailored medical lessons from OB-GYNs, Pediatricians, and Prenatal Specialists.'}
            </Text>
          </View>
        </View>

        {/* Category Filter Pills */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.catScroll}
        >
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
            <Text style={styles.loadingText}>
              {useHindi ? 'चिकित्सा पाठ लोड हो रहे हैं...' : 'Loading clinical lessons...'}
            </Text>
          </View>
        ) : filteredLessons.length === 0 ? (
          <View style={styles.emptyBox}>
            <Stethoscope size={36} color="#D97706" />
            <Text style={styles.emptyTitle}>
              {useHindi ? 'इस श्रेणी में अभी कोई पाठ नहीं है' : 'No lessons in this category yet'}
            </Text>
            <Text style={styles.emptySub}>
              {useHindi
                ? 'एडमिन पैनल से इस कोर्स के लिए नए डॉक्टर पाठ जोड़े जा सकते हैं।'
                : 'New doctor lessons added from the Admin Panel will appear here automatically.'}
            </Text>
          </View>
        ) : (
          filteredLessons.map((lesson) => {
            const takeawaysRaw = useHindi ? lesson.keyTakeawaysHi : lesson.keyTakeawaysEn;
            const takeaways = (takeawaysRaw || '')
              .split('\n')
              .map((line) => line.replace(/^[•\-]\s*/, '').trim())
              .filter(Boolean);
            const mediaUrl = lesson.videoUrl || lesson.audioUrl;
            const isVideo = Boolean(lesson.videoUrl);
            const isPlaying = playingId === lesson.id;

            return (
              <View key={lesson.id} style={styles.lessonCard}>
                <View style={styles.lessonTopRow}>
                  <View style={styles.catBadge}>
                    <Sparkles size={12} color="#B45309" />
                    <Text style={styles.catBadgeText}>
                      {useHindi ? lesson.categoryLabelHi : lesson.categoryLabelEn}
                    </Text>
                  </View>
                  <View style={styles.durationRow}>
                    <Clock size={12} color="#6B7280" />
                    <Text style={styles.durationText}>{lesson.duration}</Text>
                  </View>
                </View>

                <Text style={styles.lessonTitle}>
                  {useHindi ? lesson.titleHi : lesson.titleEn}
                </Text>

                <View style={styles.doctorRow}>
                  {lesson.thumbnailUrl ? (
                    <Image source={{ uri: lesson.thumbnailUrl }} style={styles.docAvatar} />
                  ) : (
                    <View style={styles.docAvatarPlaceholder}>
                      <Stethoscope size={16} color="#B45309" />
                    </View>
                  )}
                  <View style={{ flex: 1 }}>
                    <Text style={styles.doctorName}>{lesson.doctorName}</Text>
                    <Text style={styles.doctorRole}>{lesson.doctorRole}</Text>
                  </View>
                </View>

                <Text style={styles.lessonSummary}>
                  {useHindi ? lesson.summaryHi : lesson.summaryEn}
                </Text>

                {takeaways.length > 0 && (
                  <View style={styles.takeawaysBox}>
                    <Text style={styles.takeawaysHeading}>
                      {useHindi ? 'मुख्य चिकित्सा बिंदु' : 'Clinical Key Takeaways'}
                    </Text>
                    {takeaways.map((point, idx) => (
                      <View key={idx} style={styles.takeawayRow}>
                        <CheckCircle2 size={15} color="#059669" style={{ marginTop: 2 }} />
                        <Text style={styles.takeawayText}>{point}</Text>
                      </View>
                    ))}
                  </View>
                )}

                {Boolean(mediaUrl) && (
                  <View style={styles.mediaSection}>
                    {isVideo && isPlaying && (
                      <View style={styles.videoPlayerWrap}>
                        <Video
                          source={{ uri: mediaUrl! }}
                          style={styles.videoPlayer}
                          controls
                          resizeMode="contain"
                          paused={!isPlaying}
                          onEnd={() => setPlayingId(null)}
                          onError={() => setPlayingId(null)}
                        />
                      </View>
                    )}
                    {!isVideo && isPlaying && (
                      <Video
                        source={{ uri: mediaUrl! }}
                        paused={!isPlaying}
                        onEnd={() => setPlayingId(null)}
                        onError={() => setPlayingId(null)}
                        style={{ width: 0, height: 0 }}
                      />
                    )}
                    <TouchableOpacity
                      style={[styles.playBtn, isPlaying && styles.playBtnActive]}
                      onPress={() => setPlayingId(isPlaying ? null : lesson.id)}
                    >
                      {isVideo ? (
                        isPlaying ? <Pause size={16} color="#FFF" /> : <Play size={16} color="#FFF" />
                      ) : (
                        <Volume2 size={16} color="#FFF" />
                      )}
                      <Text style={styles.playBtnText}>
                        {isPlaying
                          ? useHindi
                            ? 'रोकें'
                            : isVideo
                              ? 'Close Video Lesson'
                              : 'Pause Audio Brief'
                          : useHindi
                            ? isVideo
                              ? 'डॉक्टर वीडियो देखें'
                              : 'डॉक्टर ऑडियो सुनें'
                            : isVideo
                              ? 'Watch Doctor Video'
                              : 'Listen to Doctor Audio'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            );
          })
        )}

        <View style={{ height: 36 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFDF9',
  },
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
  headerCenter: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#1F2937',
  },
  headerSub: {
    fontSize: 11,
    fontWeight: '600',
    color: '#B45309',
    marginTop: 2,
  },
  langBtn: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  langBtnText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#B45309',
  },
  scrollContent: {
    padding: 16,
  },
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
  heroTextWrap: {
    flex: 1,
  },
  heroTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#1F2937',
    marginBottom: 3,
  },
  heroDesc: {
    fontSize: 12,
    color: '#6B7280',
    lineHeight: 17,
  },
  catScroll: {
    gap: 8,
    paddingBottom: 14,
  },
  catPill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  catPillActive: {
    backgroundColor: '#D97706',
    borderColor: '#D97706',
  },
  catText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#4B5563',
  },
  catTextActive: {
    color: '#FFFFFF',
  },
  centerBox: {
    paddingVertical: 48,
    alignItems: 'center',
    gap: 10,
  },
  loadingText: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '600',
  },
  emptyBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 28,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#F3F4F6',
    gap: 8,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#1F2937',
  },
  emptySub: {
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 18,
  },
  lessonCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 18,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#F3F4F6',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  lessonTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  catBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  catBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#B45309',
  },
  durationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  durationText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#6B7280',
  },
  lessonTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#111827',
    lineHeight: 22,
    marginBottom: 12,
  },
  doctorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#F9FAFB',
    padding: 10,
    borderRadius: 14,
    marginBottom: 12,
  },
  docAvatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
  },
  docAvatarPlaceholder: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#FEF3C7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  doctorName: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1F2937',
  },
  doctorRole: {
    fontSize: 11,
    color: '#6B7280',
    marginTop: 1,
  },
  lessonSummary: {
    fontSize: 13,
    color: '#374151',
    lineHeight: 20,
    marginBottom: 12,
  },
  takeawaysBox: {
    backgroundColor: '#ECFDF5',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: '#D1FAE5',
    gap: 6,
  },
  takeawaysHeading: {
    fontSize: 12,
    fontWeight: '800',
    color: '#065F46',
    marginBottom: 2,
  },
  takeawayRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  takeawayText: {
    flex: 1,
    fontSize: 12,
    color: '#064E3B',
    lineHeight: 18,
    fontWeight: '500',
  },
  mediaSection: {
    marginTop: 14,
  },
  videoPlayerWrap: {
    width: '100%',
    height: 190,
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: '#000',
    marginBottom: 10,
  },
  videoPlayer: {
    width: '100%',
    height: '100%',
  },
  playBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#D97706',
    borderRadius: 14,
    paddingVertical: 11,
    gap: 8,
  },
  playBtnActive: {
    backgroundColor: '#92400E',
  },
  playBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
});
