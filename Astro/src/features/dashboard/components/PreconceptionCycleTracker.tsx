import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  ScrollView,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Sparkles, ChevronRight, X, Flame } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { useAuthStore } from '~/store/useAuthStore';
import { api } from '~/shared/api';
import { getCourseActivitiesForProgram } from '../data/courseActivities';

const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;
const getIstDateKey = (date: Date = new Date()): string => {
  const ist = new Date(date.getTime() + IST_OFFSET_MS);
  const y = ist.getUTCFullYear();
  const m = String(ist.getUTCMonth() + 1).padStart(2, '0');
  const d = String(ist.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

export const PreconceptionCycleTracker: React.FC = () => {
  const { i18n } = useTranslation();
  const isHindi = i18n.language?.startsWith('hi');
  const navigation = useNavigation<any>();
  const [showDetailModal, setShowDetailModal] = useState(false);
  const user = useAuthStore((state) => state.user);
  const journeyData = useAuthStore((state) => state.journeyData);
  const activeProgramId = useAuthStore((state) => state.activeProgramId);
  const effectiveProgId =
    activeProgramId === 'garbhdhaan_sanskar' || activeProgramId === 'garbhadhaan'
      ? 'garbhdhaan_sanskar'
      : 'beej_sanskar';

  const [cycleLength, setCycleLength] = useState(28);
  const [periodLength, setPeriodLength] = useState(5);
  const [lmpDate, setLmpDate] = useState<string | null>(
    journeyData?.lmp_date || user?.lmp_date || null
  );
  const [serverFertilityScore, setServerFertilityScore] = useState<number | null>(null);
  const [serverCurrentPhase, setServerCurrentPhase] = useState<string | null>(null);
  const [serverIsOvulating, setServerIsOvulating] = useState<boolean>(false);
  const [activityPercent, setActivityPercent] = useState<number>(0);
  const [completedCount, setCompletedCount] = useState<number>(0);
  const [totalTasks, setTotalTasks] = useState<number>(
    getCourseActivitiesForProgram(effectiveProgId).length
  );
  const [dailyTip, setDailyTip] = useState<string>('');
  const [careNote, setCareNote] = useState<{
    affirmation?: string;
    medicalAdvice?: string;
    superfoodTip?: string;
    dos?: string;
  } | null>(null);

  const syncLiveTracker = useCallback(async () => {
    const phone = user?.phone;
    const todayKey = getIstDateKey();
    const cacheKey = `@astro_daily_progress_${effectiveProgId}_${todayKey}`;

    let cachedIds: string[] = [];
    try {
      const raw = await AsyncStorage.getItem(cacheKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.completedIds)) cachedIds = parsed.completedIds;
      }
    } catch {}

    const baseList = getCourseActivitiesForProgram(effectiveProgId);
    const baseDone = baseList.filter((a) => cachedIds.includes(a.id)).length;
    setTotalTasks(baseList.length);
    setCompletedCount(baseDone);
    setActivityPercent(
      baseList.length > 0 ? Math.round((baseDone / baseList.length) * 100) : 0
    );

    if (phone) {
      api
        .get('/api/v1/mom/fertility', { params: { phone } })
        .then((res) => {
          if (res.data?.data) {
            const d = res.data.data;
            if (d.lmpDate) setLmpDate(d.lmpDate);
            if (d.cycleLength) setCycleLength(Number(d.cycleLength) || 28);
            if (d.periodLength) setPeriodLength(Number(d.periodLength) || 5);
            if (typeof d.fertilityScore === 'number') setServerFertilityScore(d.fertilityScore);
            if (d.currentPhase) setServerCurrentPhase(d.currentPhase);
            if (typeof d.isOvulating === 'boolean') setServerIsOvulating(d.isOvulating);
          }
        })
        .catch(() => {});

      api
        .get('/api/v1/activities/daily', {
          params: { phone, programId: effectiveProgId },
        })
        .then((res) => {
          const data = res.data?.data || {};
          const serverDoneIds: string[] = Array.isArray(data.completedActivityIds)
            ? data.completedActivityIds
            : [];
          const completedDates: string[] = Array.isArray(data.completedDates)
            ? data.completedDates
            : [];
          const completedCourseDays: number[] = Array.isArray(data.completedCourseDays)
            ? data.completedCourseDays
            : [];
          const resolvedDay =
            typeof data.currentCourseDay === 'number' && data.currentCourseDay >= 1
              ? data.currentCourseDay
              : 1;
          const dayDone =
            completedDates.includes(todayKey) || completedCourseDays.includes(resolvedDay);

          if (Array.isArray(data.activities)) {
            const serverIds: string[] = data.activities
              .map((a: any) => a.id)
              .filter(Boolean);
            const doneCount = dayDone
              ? serverIds.length
              : serverIds.filter(
                  (id) => serverDoneIds.includes(id) || cachedIds.includes(id)
                ).length;

            setTotalTasks(serverIds.length);
            setCompletedCount(doneCount);
            setActivityPercent(
              serverIds.length > 0
                ? Math.round((doneCount / serverIds.length) * 100)
                : 0
            );
          }
        })
        .catch(() => {});
    }
  }, [user?.phone, effectiveProgId]);

  useEffect(() => {
    syncLiveTracker();
  }, [syncLiveTracker]);

  useFocusEffect(
    useCallback(() => {
      syncLiveTracker();
    }, [syncLiveTracker])
  );

  // Auto-calculate cycle day, phase & days to ovulation from LMP and cycleLength
  const totalDays = Math.max(21, Math.min(45, cycleLength));
  let currentDay = 1;
  if (lmpDate) {
    const lmp = new Date(lmpDate);
    if (!isNaN(lmp.getTime())) {
      const diffDays = Math.max(
        0,
        Math.floor((Date.now() - lmp.getTime()) / 86400000)
      );
      currentDay = (diffDays % totalDays) + 1;
    }
  }
  const ovulationDay = Math.max(10, totalDays - 14);
  const daysToOvulation =
    currentDay <= ovulationDay
      ? ovulationDay - currentDay
      : totalDays - currentDay + ovulationDay;

  const isMenstrual = currentDay <= periodLength;
  const isFollicular = currentDay > periodLength && currentDay < ovulationDay - 4;
  const isFertile = currentDay >= ovulationDay - 4 && currentDay <= ovulationDay + 1;
  const isLateLuteal = currentDay >= Math.max(ovulationDay + 3, totalDays - 4);
  const activePhaseKey: 'MENSTRUAL_PHASE' | 'FOLLICULAR_PHASE' | 'OVULATION_PHASE' | 'LUTEAL_PHASE' | 'LATE_LUTEAL_PHASE' =
    (serverCurrentPhase as any) ||
    (isMenstrual
      ? 'MENSTRUAL_PHASE'
      : isFollicular
      ? 'FOLLICULAR_PHASE'
      : isFertile
      ? 'OVULATION_PHASE'
      : isLateLuteal
      ? 'LATE_LUTEAL_PHASE'
      : 'LUTEAL_PHASE');
  const isOvulatingNow = serverIsOvulating || activePhaseKey === 'OVULATION_PHASE';

  useEffect(() => {
    api
      .get('/api/v1/activities/care-notes', {
        params: { month: 1, day: currentDay, programId: 'beej_sanskar' },
      })
      .then((res) => {
        const n = res.data?.data;
        if (n) {
          setCareNote(n);
          if (n.superfoodTip || n.affirmation) {
            setDailyTip(n.superfoodTip || n.affirmation);
          }
        }
      })
      .catch(() => {});
  }, [currentDay]);

  const phaseContent = {
    MENSTRUAL_PHASE: {
      badge: isHindi ? `मासिक चरण • दिन 1–${periodLength}` : `MENSTRUAL • Days 1–${periodLength}`,
      title: isHindi ? 'शरीर विश्राम व शुद्धि' : 'Rest & Gentle Reset',
      subtitle: isHindi
        ? 'हल्का सात्विक भोजन, गुनगुना पानी और गहरी नींद लें।'
        : 'Focus on warm meals, hydration, and calm rest.',
      tip: isHindi
        ? 'गुनगुना अदरक-जीरा पानी पिएं और हल्का योग निद्रा करें।'
        : 'Sip warm herbal water and keep workouts gentle today.',
      diet: isHindi
        ? 'हल्का मूंग दाल सूप, भीगे मुनक्का और देसी घी लें।'
        : 'Warm moong soup, soaked raisins, and pure A2 ghee.',
      yoga: isHindi
        ? '5 मिनट अनुलोम-विलोम व शांत शवासन।'
        : '5 mins calm breathing and restorative rest.',
    },
    FOLLICULAR_PHASE: {
      badge: isHindi ? 'फॉलिक्युलर चरण' : 'FOLLICULAR PHASE',
      title: isHindi ? 'बीज पोषण व ऊर्जा' : 'Egg Maturation & Vitality',
      subtitle: isHindi
        ? 'प्रोटीन व आयरन युक्त आहार और हल्का योग इस समय सबसे उत्तम है।'
        : 'Great time for nutrient-rich meals and pelvic-flow yoga.',
      tip: isHindi
        ? 'सुबह भीगे बादाम-अखरोट लें और तितली आसन करें।'
        : 'Add soaked almonds & walnuts and practice Butterfly Pose.',
      diet: isHindi
        ? 'भीगे बादाम, अखरोट, हरी सब्ज़ियाँ व अनार।'
        : 'Soaked almonds, leafy greens, and fresh pomegranate.',
      yoga: isHindi
        ? 'तितली आसन (Baddha Konasana) व नाड़ी शोधन।'
        : 'Butterfly Pose (Baddha Konasana) and Nadi Shodhana.',
    },
    OVULATION_PHASE: {
      badge: isHindi ? 'ओव्यूलेशन • उत्तम समय' : 'OVULATION • PEAK WINDOW',
      title: isHindi ? 'सकारात्मक व शांत समय' : 'Peak Conception Window',
      subtitle: isHindi
        ? 'अंडोत्सर्ग सक्रिय है — तनाव से दूर रहें और पर्याप्त आराम करें।'
        : 'Ovulation is active — stay relaxed, hydrated, and well-rested.',
      tip: isHindi
        ? 'तनाव मुक्त रहें, शतावरी दूध लें और संतान गोपाल मंत्र सुनें।'
        : 'Stay calm, take warm saffron milk, and listen to soothing chants.',
      diet: isHindi
        ? 'शतावरी केसर दूध, देसी घी व ताज़े फल।'
        : 'Warm Shatavari saffron milk, A2 ghee, and fresh fruits.',
      yoga: isHindi
        ? 'विपरीत करणी व 10 मिनट दंपत्ति ध्यान।'
        : 'Legs-Up-the-Wall pose and 10 mins calm meditation.',
    },
    LUTEAL_PHASE: {
      badge: isHindi ? 'ल्यूटियल व आरोपण चरण' : 'LUTEAL PHASE',
      title: isHindi ? 'गर्भाशय पोषण व स्थिरता' : 'Implantation Support',
      subtitle: isHindi
        ? 'प्रोजेस्टेरोन को सहारा देने के लिए गर्म भोजन व अच्छी नींद लें।'
        : 'Support progesterone with warm foods, gentle walks, and good sleep.',
      tip: isHindi
        ? 'शतावरी व केसर दूध पिएं और रात को 8 घंटे की गहरी नींद लें।'
        : 'Keep meals warm, avoid heavy exertion, and prioritize 8h sleep.',
      diet: isHindi
        ? 'तिल, गुड़, शतावरी दूध व सुपाच्य गर्म भोजन।'
        : 'Warm cooked meals, sesame-jaggery, and saffron milk.',
      yoga: isHindi
        ? 'धीमा भ्रामरी प्राणायाम व शांत टहलना।'
        : 'Gentle Bhramari breathing and a relaxing evening walk.',
    },
    LATE_LUTEAL_PHASE: {
      badge: isHindi ? 'उत्तर ल्यूटियल चरण' : 'LATE LUTEAL PHASE',
      title: isHindi ? 'संतुलन व प्रतीक्षा चरण' : 'Calm Pre-Cycle Balance',
      subtitle: isHindi
        ? 'तनाव मुक्त रहें, हल्का संगीत सुनें और शरीर के संकेतों पर ध्यान दें।'
        : 'Stay calm, enjoy soothing music, and rest well.',
      tip: isHindi
        ? 'शाम को गुनगुना केसर दूध लें और मन शांत रखें।'
        : 'Unwind early with warm saffron milk and calm breathing.',
      diet: isHindi
        ? 'हल्का सुपाच्य भोजन, भीगे बादाम व गुनगुना दूध।'
        : 'Light warm meals, soaked almonds, and saffron milk.',
      yoga: isHindi
        ? '10 मिनट योग निद्रा व शांत श्वास।'
        : '10 mins Yoga Nidra and gentle nasal breathing.',
    },
  }[activePhaseKey];

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        {/* Header Row */}
        <View style={styles.headerRow}>
          <View style={styles.phaseBadge}>
            <Text style={styles.phaseEmoji}>🌱</Text>
            <Text style={styles.phaseBadgeText}>{phaseContent.badge}</Text>
          </View>

          <TouchableOpacity
            style={styles.trackerLinkBtn}
            onPress={() => {
              const parent = navigation.getParent();
              if (parent) {
                parent.navigate('FertilityTracker');
              } else {
                navigation.navigate('FertilityTracker');
              }
            }}
            activeOpacity={0.8}
          >
            <Text style={styles.trackerLinkText}>
              {isHindi ? 'कैलेंडर ↗' : 'Calendar ↗'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Clear Phase Title & 1-Line Subtitle */}
        <View style={styles.mainInfoBox}>
          <Text style={styles.phaseTitle}>{phaseContent.title}</Text>
          <Text style={styles.phaseSubtitle}>{phaseContent.subtitle}</Text>
        </View>

        {/* Cycle Day & Segmented Phase Bar */}
        <View style={styles.cycleProgressSection}>
          <View style={styles.cycleLabelRow}>
            <Text style={styles.cycleDayLabel}>
              {isHindi
                ? `चक्र दिन ${currentDay} / ${totalDays}`
                : `Cycle Day ${currentDay} of ${totalDays}`}
            </Text>
            <View style={styles.fertileTag}>
              <Flame size={12} color="#B45309" />
              <Text style={styles.fertileTagText}>
                {daysToOvulation === 0
                  ? isHindi
                    ? 'आज उत्तम दिन'
                    : 'Peak Today'
                  : isHindi
                  ? `${daysToOvulation} दिन में ओव्यूलेशन`
                  : `Ovulation in ${daysToOvulation}d`}
              </Text>
            </View>
          </View>

          <View style={styles.progressBarTrack}>
            <View
              style={[
                styles.progressSegment,
                {
                  flex: 5,
                  backgroundColor:
                    activePhaseKey === 'MENSTRUAL_PHASE' ? '#D97706' : '#FDE68A',
                },
              ]}
            />
            <View
              style={[
                styles.progressSegment,
                {
                  flex: 6,
                  backgroundColor:
                    activePhaseKey === 'FOLLICULAR_PHASE' ? '#D97706' : '#FDE68A',
                },
              ]}
            />
            <View
              style={[
                styles.progressSegment,
                {
                  flex: 5,
                  backgroundColor:
                    activePhaseKey === 'OVULATION_PHASE' ? '#059669' : '#A7F3D0',
                },
              ]}
            />
            <View
              style={[
                styles.progressSegment,
                {
                  flex: 7,
                  backgroundColor:
                    activePhaseKey === 'LUTEAL_PHASE' ? '#D97706' : '#E5E7EB',
                },
              ]}
            />
            <View
              style={[
                styles.progressSegment,
                {
                  flex: 5,
                  backgroundColor:
                    activePhaseKey === 'LATE_LUTEAL_PHASE' ? '#D97706' : '#E5E7EB',
                },
              ]}
            />
          </View>

          <View style={styles.phaseLegendRow}>
            <Text
              style={[
                styles.legendTextDim,
                activePhaseKey === 'MENSTRUAL_PHASE' && styles.legendTextActive,
              ]}
            >
              {activePhaseKey === 'MENSTRUAL_PHASE' ? '● ' : ''}
              {isHindi ? 'मासिक' : 'Period'}
            </Text>
            <Text
              style={[
                styles.legendTextDim,
                activePhaseKey === 'FOLLICULAR_PHASE' && styles.legendTextActive,
              ]}
            >
              {activePhaseKey === 'FOLLICULAR_PHASE' ? '● ' : ''}
              {isHindi ? 'तैयारी' : 'Follicular'}
            </Text>
            <Text
              style={[
                styles.legendTextDim,
                isOvulatingNow && {
                  color: '#059669',
                  fontWeight: '800',
                },
              ]}
            >
              {isOvulatingNow ? '● ' : ''}
              {isHindi ? 'ओव्यूलेशन' : 'Ovulation'}
            </Text>
            <Text
              style={[
                styles.legendTextDim,
                activePhaseKey === 'LUTEAL_PHASE' && styles.legendTextActive,
              ]}
            >
              {activePhaseKey === 'LUTEAL_PHASE' ? '● ' : ''}
              {isHindi ? 'ल्यूटियल' : 'Luteal'}
            </Text>
            <Text
              style={[
                styles.legendTextDim,
                activePhaseKey === 'LATE_LUTEAL_PHASE' && styles.legendTextActive,
              ]}
            >
              {activePhaseKey === 'LATE_LUTEAL_PHASE' ? '● ' : ''}
              {isHindi ? 'उत्तर' : 'Late'}
            </Text>
          </View>
        </View>

        {/* Clean 2-Metric Row */}
        <View style={styles.metricsGrid}>
          <View style={styles.metricItem}>
            <Text style={styles.metricLabel}>
              {isHindi ? 'गर्भधारण संभावना' : 'Fertility Score'}
            </Text>
            <View style={styles.metricValRow}>
              <Text style={styles.metricValue}>
                {serverFertilityScore ?? activityPercent}%
              </Text>
              <Text
                style={[
                  styles.metricSubTag,
                  isOvulatingNow && { color: '#047857', backgroundColor: '#D1FAE5' },
                ]}
              >
                {isOvulatingNow
                  ? isHindi
                    ? 'उत्तम'
                    : 'Peak'
                  : isHindi
                  ? 'लाइव'
                  : 'Live'}
              </Text>
            </View>
          </View>

          <View
            style={[
              styles.metricItem,
              { borderLeftWidth: 1, borderLeftColor: '#E5E7EB' },
            ]}
          >
            <Text style={styles.metricLabel}>
              {isHindi ? 'पूर्ण अभ्यास' : 'Tasks Done'}
            </Text>
            <View style={styles.metricValRow}>
              <Text style={styles.metricValue}>
                {completedCount}/{totalTasks}
              </Text>
              <Text
                style={[
                  styles.metricSubTag,
                  {
                    color: completedCount > 0 ? '#047857' : '#B45309',
                    backgroundColor:
                      completedCount > 0 ? '#D1FAE5' : '#FEF3C7',
                  },
                ]}
              >
                {completedCount > 0
                  ? isHindi
                    ? '✓ सक्रिय'
                    : '✓ Active'
                  : isHindi
                  ? 'शुरू करें'
                  : 'Pending'}
              </Text>
            </View>
          </View>
        </View>

        {/* Concise Today's Tip */}
        <TouchableOpacity
          style={styles.ritualGuidanceBox}
          activeOpacity={0.85}
          onPress={() => setShowDetailModal(true)}
        >
          <View style={styles.ritualIconCircle}>
            <Sparkles size={17} color="#B45309" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.ritualHeading}>
              {isHindi
                ? `आज का सुझाव (दिन ${currentDay})`
                : `Today's Tip (Day ${currentDay})`}
            </Text>
            <Text style={styles.ritualText} numberOfLines={2}>
              {dailyTip || phaseContent.tip}
            </Text>
          </View>
          <ChevronRight size={18} color="#94A3B8" />
        </TouchableOpacity>
      </View>

      {/* Clean Phase Guide Modal */}
      <Modal
        visible={showDetailModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowDetailModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <View style={{ flex: 1 }}>
                <Text style={styles.modalTitle}>{phaseContent.title}</Text>
                <Text style={styles.modalSub}>{phaseContent.badge}</Text>
              </View>
              <TouchableOpacity
                onPress={() => setShowDetailModal(false)}
                style={styles.closeBtn}
              >
                <X size={20} color="#64748B" />
              </TouchableOpacity>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 20 }}
            >
              <View style={styles.modalSectionCard}>
                <Text style={styles.modalSecTitle}>
                  {isHindi ? 'मुख्य फोकस' : 'Phase Focus'}
                </Text>
                <Text style={styles.modalSecBody}>
                  {careNote?.medicalAdvice || careNote?.affirmation || phaseContent.subtitle}
                </Text>
              </View>

              <View style={styles.modalSectionCard}>
                <Text style={styles.modalSecTitle}>
                  🥗 {isHindi ? 'सुझाया गया आहार' : 'Recommended Diet'}
                </Text>
                <Text style={styles.modalSecBody}>
                  {careNote?.superfoodTip || phaseContent.diet}
                </Text>
              </View>

              <View style={styles.modalSectionCard}>
                <Text style={styles.modalSecTitle}>
                  🧘 {isHindi ? 'योग व श्वास' : 'Yoga & Breathwork'}
                </Text>
                <Text style={styles.modalSecBody}>
                  {careNote?.dos || phaseContent.yoga}
                </Text>
              </View>

              {/* Swift 1-Tap Course Tool Shortcuts */}
              <View style={styles.quickToolsRow}>
                <TouchableOpacity
                  style={styles.quickToolBtn}
                  onPress={() => {
                    setShowDetailModal(false);
                    (navigation.getParent() || navigation).navigate('FertilityRecipes');
                  }}
                >
                  <Text style={styles.quickToolText}>🥗 {isHindi ? 'रेसिपी' : 'Recipes'}</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.quickToolBtn}
                  onPress={() => {
                    setShowDetailModal(false);
                    (navigation.getParent() || navigation).navigate('ConceptionPoses');
                  }}
                >
                  <Text style={styles.quickToolText}>🧘‍♀️ {isHindi ? 'योगासन' : 'Poses'}</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.quickToolBtn}
                  onPress={() => {
                    setShowDetailModal(false);
                    (navigation.getParent() || navigation).navigate('BeejDailyProgress');
                  }}
                >
                  <Text style={styles.quickToolText}>📊 {isHindi ? 'प्रगति' : 'Progress'}</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 16,
    marginBottom: 16,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#FDE68A',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 2,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  phaseBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  phaseEmoji: {
    fontSize: 13,
    marginRight: 5,
  },
  phaseBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#B45309',
    letterSpacing: 0.3,
  },
  trackerLinkBtn: {
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  trackerLinkText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0F172A',
  },
  mainInfoBox: {
    marginBottom: 12,
  },
  phaseTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 3,
  },
  phaseSubtitle: {
    fontSize: 12.5,
    lineHeight: 18,
    color: '#64748B',
    fontWeight: '500',
  },
  cycleProgressSection: {
    backgroundColor: '#FFFDF7',
    padding: 12,
    borderRadius: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#FEF3C7',
  },
  cycleLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  cycleDayLabel: {
    fontSize: 13,
    fontWeight: '800',
    color: '#1F2937',
  },
  fertileTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  fertileTagText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#B45309',
  },
  progressBarTrack: {
    height: 7,
    borderRadius: 4,
    flexDirection: 'row',
    overflow: 'hidden',
    marginBottom: 6,
    gap: 3,
  },
  progressSegment: {
    height: '100%',
    borderRadius: 3,
  },
  phaseLegendRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  legendTextDim: {
    fontSize: 10.5,
    color: '#94A3B8',
    fontWeight: '600',
  },
  legendTextActive: {
    color: '#B45309',
    fontWeight: '800',
  },
  metricsGrid: {
    flexDirection: 'row',
    backgroundColor: '#F9FAFB',
    borderRadius: 14,
    padding: 10,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  metricItem: {
    flex: 1,
    paddingHorizontal: 8,
  },
  metricLabel: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '600',
    marginBottom: 3,
  },
  metricValRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metricValue: {
    fontSize: 18,
    fontWeight: '900',
    color: '#0F172A',
  },
  metricSubTag: {
    fontSize: 10,
    fontWeight: '800',
    color: '#B45309',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  ritualGuidanceBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFBEB',
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#FDE68A',
    gap: 10,
  },
  ritualIconCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#FEF3C7',
    justifyContent: 'center',
    alignItems: 'center',
  },
  ritualHeading: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#92400E',
    marginBottom: 2,
  },
  ritualText: {
    fontSize: 11.5,
    color: '#64748B',
    lineHeight: 16,
    fontWeight: '500',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    maxHeight: '75%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    paddingBottom: 12,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#0F172A',
  },
  modalSub: {
    fontSize: 11.5,
    color: '#B45309',
    marginTop: 2,
    fontWeight: '700',
  },
  closeBtn: {
    padding: 4,
  },
  modalSectionCard: {
    backgroundColor: '#FFFDF7',
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#FEF3C7',
  },
  modalSecTitle: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#92400E',
    marginBottom: 4,
  },
  modalSecBody: {
    fontSize: 12.5,
    color: '#334155',
    lineHeight: 19,
    fontWeight: '500',
  },
  quickToolsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 6,
  },
  quickToolBtn: {
    flex: 1,
    backgroundColor: '#FEF3C7',
    borderWidth: 1,
    borderColor: '#FDE68A',
    borderRadius: 12,
    paddingVertical: 10,
    alignItems: 'center',
  },
  quickToolText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#92400E',
  },
});
