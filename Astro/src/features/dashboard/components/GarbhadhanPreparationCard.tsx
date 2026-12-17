import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  Sparkles,
  Calendar,
  Check,
  Users,
  CheckCircle2,
  ChevronRight,
  Flame,
} from 'lucide-react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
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

const PHASES = [
  {
    num: 1,
    short: 'Shodhana',
    sub: '(Detox)',
    title: 'Phase 1: Shodhana (Detox)',
    focus: 'Cellular cleansing, Agni balance & cycle rhythm',
    minDay: 1,
    maxDay: 22,
  },
  {
    num: 2,
    short: 'Rasayana',
    sub: '(Nourish)',
    title: 'Phase 2: Rasayana (Nourishing)',
    focus: 'Shukra-Shonita nourishing & emotional calm',
    minDay: 23,
    maxDay: 45,
  },
  {
    num: 3,
    short: 'Garbh Sadhana',
    sub: '',
    title: 'Phase 3: Garbh Sadhana',
    focus: 'Vedic mantras, Sankalp & couple harmony',
    minDay: 46,
    maxDay: 70,
  },
  {
    num: 4,
    short: 'Muhurat',
    sub: '(Conception)',
    title: 'Phase 4: Muhurat (Conception)',
    focus: 'Auspicious Muhurat alignment & peak fertility',
    minDay: 71,
    maxDay: 90,
  },
];

export const GarbhadhanPreparationCard: React.FC = () => {
  const { i18n } = useTranslation();
  const isHindi = i18n.language?.startsWith('hi');
  const navigation = useNavigation<any>();

  const user = useAuthStore((s) => s.user);
  const journeyData = useAuthStore((s) => s.journeyData);
  const fatherDetails = useAuthStore((s) => s.fatherDetails);
  const activeSubscriptions = useAuthStore((s) => s.activeSubscriptions);

  const sub = activeSubscriptions?.garbhdhaan_sanskar || activeSubscriptions?.garbhadhaan;

  const [cycleLength, setCycleLength] = useState(28);
  const [periodLength, setPeriodLength] = useState(5);
  const [lmpDate, setLmpDate] = useState<string | null>(
    journeyData?.lmp_date || user?.lmp_date || null
  );
  const [serverFertilityScore, setServerFertilityScore] = useState<number | null>(null);
  const [serverPhase, setServerPhase] = useState<string | null>(null);
  const [waterPercent, setWaterPercent] = useState<number | null>(null);
  const [courseDay, setCourseDay] = useState<number>(() => {
    const startRaw = sub?.startDate || sub?.activatedAt || sub?.createdAt;
    if (!startRaw) return 1;
    const ms = new Date(startRaw).getTime();
    if (isNaN(ms)) return 1;
    const startIst = new Date(ms + IST_OFFSET_MS);
    const nowIst = new Date(Date.now() + IST_OFFSET_MS);
    const sDay = Date.UTC(startIst.getUTCFullYear(), startIst.getUTCMonth(), startIst.getUTCDate());
    const nDay = Date.UTC(nowIst.getUTCFullYear(), nowIst.getUTCMonth(), nowIst.getUTCDate());
    return Math.min(90, Math.max(1, Math.floor((nDay - sDay) / 86400000) + 1));
  });
  const [completedCount, setCompletedCount] = useState(0);
  const [totalTasks, setTotalTasks] = useState(
    getCourseActivitiesForProgram('garbhdhaan_sanskar').length
  );
  const [careNote, setCareNote] = useState<{
    affirmation?: string;
    superfoodTip?: string;
    medicalAdvice?: string;
  } | null>(null);

  const syncData = useCallback(async () => {
    const phone = user?.phone;
    const todayKey = getIstDateKey();
    const cacheKey = `@astro_daily_progress_garbhdhaan_sanskar_${todayKey}`;
    const fertilityCacheKey = `@astrobaby_fertility_${phone || 'guest'}`;

    try {
      const rawFert = await AsyncStorage.getItem(fertilityCacheKey);
      if (rawFert) {
        const parsedFert = JSON.parse(rawFert);
        if (parsedFert.lmpDate) setLmpDate(parsedFert.lmpDate);
        if (parsedFert.cycleLength) setCycleLength(Number(parsedFert.cycleLength) || 28);
        if (parsedFert.periodLength) setPeriodLength(Number(parsedFert.periodLength) || 5);
        if (typeof parsedFert.fertilityScore === 'number') {
          setServerFertilityScore(parsedFert.fertilityScore);
        }
        if (parsedFert.currentPhase) setServerPhase(parsedFert.currentPhase);
      }
    } catch {}

    try {
      const raw = await AsyncStorage.getItem(cacheKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.completedIds)) {
          setCompletedCount(parsed.completedIds.length);
        }
      }
    } catch {}

    if (!phone) return;

    api
      .get('/api/v1/mom/fertility', { params: { phone } })
      .then((res) => {
        const d = res?.data?.data;
        if (!d) return;
        if (d.lmpDate) setLmpDate(d.lmpDate);
        if (d.cycleLength) setCycleLength(Number(d.cycleLength) || 28);
        if (d.periodLength) setPeriodLength(Number(d.periodLength) || 5);
        if (typeof d.fertilityScore === 'number') setServerFertilityScore(d.fertilityScore);
        if (d.currentPhase) setServerPhase(d.currentPhase);
      })
      .catch(() => {});

    api
      .get('/api/v1/mom/water', { params: { phone } })
      .then((res) => {
        const d = res?.data?.data;
        if (d && typeof d.intake === 'number' && typeof d.target === 'number' && d.target > 0) {
          setWaterPercent(Math.min(100, Math.round((d.intake / d.target) * 100)));
        }
      })
      .catch(() => {});

    api
      .get('/api/v1/activities/daily', {
        params: { programId: 'garbhdhaan_sanskar', phone },
      })
      .then((res) => {
        const d = res?.data?.data;
        if (!d) return;
        if (typeof d.currentCourseDay === 'number') {
          setCourseDay(Math.min(90, Math.max(1, d.currentCourseDay)));
        }
        if (Array.isArray(d.activities)) {
          setTotalTasks(d.activities.length || 15);
          setCompletedCount(d.activities.filter((a: any) => a.completed).length);
        }
        if (d.careNote) setCareNote(d.careNote);
      })
      .catch(() => {});
  }, [user?.phone]);

  useEffect(() => {
    syncData();
  }, [syncData]);

  useFocusEffect(
    useCallback(() => {
      syncData();
    }, [syncData])
  );

  // Cycle & Muhurat Calculations from user's LMP + cycleLength (IST calendar days)
  const cycleMetrics = useMemo(() => {
    const ovDay = Math.max(10, cycleLength - 14);
    const fertileStart = Math.max(6, ovDay - 4);
    const fertileEnd = Math.min(cycleLength - 1, ovDay + 1);

    let currentCycleDay = 1;
    let peakRangeLabel = isHindi ? 'चक्र तिथि जोड़ें' : 'Set LMP in Cycle';
    let hasLmp = false;

    if (lmpDate) {
      const lmpParsed = new Date(lmpDate);
      if (!isNaN(lmpParsed.getTime())) {
        hasLmp = true;
        const lmpIst = new Date(lmpParsed.getTime() + IST_OFFSET_MS);
        const nowIst = new Date(Date.now() + IST_OFFSET_MS);
        const lmpUtcMid = Date.UTC(lmpIst.getUTCFullYear(), lmpIst.getUTCMonth(), lmpIst.getUTCDate());
        const nowUtcMid = Date.UTC(nowIst.getUTCFullYear(), nowIst.getUTCMonth(), nowIst.getUTCDate());
        const daysSince = Math.max(0, Math.floor((nowUtcMid - lmpUtcMid) / 86400000));
        currentCycleDay = (daysSince % cycleLength) + 1;

        const cycleIndex = Math.floor(daysSince / cycleLength);
        const cycleStartUtc = lmpUtcMid + cycleIndex * cycleLength * 86400000;
        const shiftCycle = currentCycleDay > fertileEnd ? 1 : 0;
        const targetStartMs = cycleStartUtc + (shiftCycle * cycleLength + fertileStart - 1) * 86400000;
        const targetEndMs = cycleStartUtc + (shiftCycle * cycleLength + fertileEnd - 1) * 86400000;
        const startD = new Date(targetStartMs);
        const endD = new Date(targetEndMs);
        const fmt = (dt: Date) =>
          dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
        peakRangeLabel =
          startD.getUTCMonth() === endD.getUTCMonth()
            ? `${fmt(startD)}–${endD.getUTCDate()}`
            : `${fmt(startD)}–${fmt(endD)}`;
      }
    }

    let daysToMuhurat = 0;
    let muhuratActive = false;
    if (currentCycleDay >= fertileStart && currentCycleDay <= fertileEnd) {
      muhuratActive = true;
      daysToMuhurat = 0;
    } else if (currentCycleDay < fertileStart) {
      daysToMuhurat = fertileStart - currentCycleDay;
    } else {
      daysToMuhurat = cycleLength - currentCycleDay + fertileStart;
    }

    // Derived Body / Mind / Ojas Readiness
    const sadhanaPct = totalTasks > 0 ? Math.round((completedCount / totalTasks) * 100) : 0;
    const baseBody =
      serverFertilityScore !== null
        ? serverFertilityScore
        : muhuratActive
        ? 92
        : currentCycleDay <= periodLength
        ? 64
        : 78;
    const bodyScore =
      waterPercent !== null ? Math.round(baseBody * 0.7 + waterPercent * 0.3) : baseBody;
    const mindScore = Math.min(100, Math.max(60, 62 + Math.round(sadhanaPct * 0.38)));
    const partnerSynced = Boolean(fatherDetails?.name || fatherDetails?.phone);
    const ojasScore = Math.min(
      100,
      Math.round((bodyScore + mindScore) / 2) + (partnerSynced ? 4 : 0)
    );
    const readiness = Math.round((bodyScore + mindScore + ojasScore) / 3);

    const readinessLabel =
      readiness >= 75
        ? isHindi
          ? 'उत्तम'
          : 'Optimal'
        : readiness >= 58
        ? isHindi
          ? 'प्रगतिशील'
          : 'Rising'
        : isHindi
        ? 'तैयारी'
        : 'Preparing';

    // Cycle-aware daily practice suggestion
    let suggestion =
      careNote?.superfoodTip ||
      careNote?.affirmation ||
      'Chant Garbha Raksha Mantra (10 min) + 1 tsp Shatavari ghee in lukewarm saffron milk.';
    if (!careNote?.superfoodTip && !careNote?.affirmation) {
      if (muhuratActive || serverPhase === 'OVULATION_PHASE') {
        suggestion =
          'Peak Muhurat Window: Perform Sankalp prayer together, Shatavari saffron milk & calm Garbhadhan meditation.';
      } else if (currentCycleDay <= periodLength || serverPhase === 'MENSTRUAL_PHASE') {
        suggestion =
          'Restorative Flow: Sip warm ajwain-jeera water, gentle breathing & evening Sandhya Prarthana.';
      } else if (currentCycleDay < fertileStart || serverPhase === 'FOLLICULAR_PHASE') {
        suggestion =
          'Chant Garbha Raksha Mantra (10 min) + 1 tsp Shatavari ghee in lukewarm saffron milk.';
      } else {
        suggestion =
          'Luteal Nourishment: Ashwagandha warm milk at bedtime, light Yoga Nidra & 432Hz Garbhadhan music.';
      }
    }

    return {
      hasLmp,
      currentCycleDay,
      daysToMuhurat,
      muhuratActive,
      peakRangeLabel,
      bodyScore,
      mindScore,
      ojasScore,
      readiness,
      readinessLabel,
      partnerSynced,
      suggestion,
    };
  }, [
    lmpDate,
    cycleLength,
    periodLength,
    serverFertilityScore,
    serverPhase,
    waterPercent,
    completedCount,
    totalTasks,
    fatherDetails,
    careNote,
    isHindi,
  ]);

  const activePhase =
    PHASES.find((p) => courseDay >= p.minDay && courseDay <= p.maxDay) || PHASES[0];

  return (
    <View style={styles.outerCard}>
      {/* Top Row */}
      <View style={styles.topRow}>
        <View style={styles.prepBadge}>
          <Sparkles size={12} color="#B45309" />
          <Text style={styles.prepBadgeText}>GARBHADHAAN PREPARATION</Text>
        </View>
        <TouchableOpacity
          style={styles.calendarBtn}
          onPress={() => navigation.navigate('FertilityTracker')}
          activeOpacity={0.85}
        >
          <Text style={styles.calendarBtnText}>Muhurat &amp; Calendar ↗</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.title}>
        {isHindi ? 'गर्भाधान तत्परता और मुहूर्त' : 'Conception Readiness & Muhurat'}
      </Text>
      <Text style={styles.subtitle}>
        {isHindi
          ? 'शरीर, मन और प्राण ऊर्जा के लिए आयुर्वेदिक गर्भाधान तैयारी।'
          : 'Ayurvedic preconception preparation for body, mind, and vital energy.'}
      </Text>

      {/* Cream Phase & 4-Step Progress Box */}
      <View style={styles.phaseBox}>
        <Text style={styles.phaseTitle}>
          {activePhase.title} • Day {courseDay} of 90
        </Text>
        <View style={styles.muhuratSubRow}>
          <Calendar size={13} color="#B45309" />
          <Text style={styles.muhuratSubText}>
            {cycleMetrics.muhuratActive
              ? 'Auspicious Muhurat Window Active Today'
              : `Auspicious Muhurat in ${cycleMetrics.daysToMuhurat} Days`}
          </Text>
        </View>

        {/* 4-Step Horizontal Stepper */}
        <View style={styles.stepperRow}>
          {PHASES.map((p, idx) => {
            const isDone = activePhase.num > p.num;
            const isCurrent = activePhase.num === p.num;
            return (
              <React.Fragment key={p.num}>
                <View style={styles.stepItem}>
                  <View
                    style={[
                      styles.stepCircle,
                      isDone && styles.stepCircleDone,
                      isCurrent && styles.stepCircleCurrent,
                    ]}
                  >
                    {isDone ? (
                      <Check size={12} color="#FFFFFF" strokeWidth={3} />
                    ) : isCurrent ? (
                      <View style={styles.stepInnerDot} />
                    ) : p.num === 4 ? (
                      <Text style={{ fontSize: 11 }}>🪷</Text>
                    ) : null}
                  </View>
                  <Text
                    style={[
                      styles.stepLabel,
                      (isDone || isCurrent) && styles.stepLabelActive,
                    ]}
                    numberOfLines={1}
                  >
                    {p.short}
                  </Text>
                  {!!p.sub && <Text style={styles.stepSub}>{p.sub}</Text>}
                </View>
                {idx < PHASES.length - 1 && (
                  <View
                    style={[
                      styles.stepLine,
                      isDone && styles.stepLineDone,
                    ]}
                  />
                )}
              </React.Fragment>
            );
          })}
        </View>

        <View style={styles.focusDivider} />
        <Text style={styles.focusText}>Current Focus: {activePhase.focus}</Text>
      </View>

      {/* Two Metric Cards */}
      <View style={styles.metricsRow}>
        <TouchableOpacity
          style={styles.metricCard}
          onPress={() => navigation.navigate('FertilityTracker')}
          activeOpacity={0.85}
        >
          <Text style={styles.metricLabel}>Conception Readiness</Text>
          <View style={styles.metricValueRow}>
            <Text style={styles.metricPercent}>{cycleMetrics.readiness}%</Text>
            <View style={styles.optimalPill}>
              <Text style={styles.optimalPillText}>{cycleMetrics.readinessLabel}</Text>
            </View>
          </View>
          <Text style={styles.metricSub} numberOfLines={1}>
            Body: {cycleMetrics.bodyScore}% • Mind: {cycleMetrics.mindScore}% • Ojas:{' '}
            {cycleMetrics.ojasScore}%
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.metricCard}
          onPress={() => navigation.navigate('FertilityTracker')}
          activeOpacity={0.85}
        >
          <Text style={styles.metricLabel}>Next Auspicious Muhurat</Text>
          <View style={styles.metricValueRow}>
            <Text style={styles.metricDays}>
              {cycleMetrics.muhuratActive
                ? 'Active Now'
                : `In ${cycleMetrics.daysToMuhurat} Days`}
            </Text>
            <Flame size={16} color="#EA580C" />
          </View>
          <Text style={styles.metricSub} numberOfLines={1}>
            Peak Fertility • {cycleMetrics.peakRangeLabel}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Two Status Pills */}
      <View style={styles.statusPillsRow}>
        <TouchableOpacity
          style={styles.statusPill}
          onPress={() => navigation.navigate('FatherProfile')}
          activeOpacity={0.8}
        >
          <Users size={13} color="#475569" />
          <Text style={styles.statusPillText}>
            Partner Routine: {cycleMetrics.partnerSynced ? 'Synced' : 'Setup'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.statusPill}
          onPress={() => navigation.navigate('Activity')}
          activeOpacity={0.8}
        >
          <CheckCircle2 size={13} color="#059669" />
          <Text style={styles.statusPillText}>
            Daily Sadhana: {completedCount}/{totalTasks} Done
          </Text>
        </TouchableOpacity>
      </View>

      {/* Bottom Today's Garbhadhaan Practice Banner */}
      <TouchableOpacity
        style={styles.practiceBanner}
        onPress={() => navigation.navigate('Activity')}
        activeOpacity={0.85}
      >
        <View style={styles.practiceIconCircle}>
          <Text style={{ fontSize: 18 }}>🪷</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.practiceTitle}>
            Today&apos;s Garbhadhaan Practice (Day {courseDay})
          </Text>
          <Text style={styles.practiceSub}>{cycleMetrics.suggestion}</Text>
        </View>
        <ChevronRight size={18} color="#94A3B8" />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  outerCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 16,
    marginHorizontal: 16,
    marginTop: 12,
    borderWidth: 1,
    borderColor: '#F1E8D6',
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
    gap: 8,
  },
  prepBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  prepBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#B45309',
    letterSpacing: 0.4,
  },
  calendarBtn: {
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  calendarBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0F172A',
  },
  title: {
    fontSize: 18,
    fontWeight: '900',
    color: '#0F172A',
    letterSpacing: -0.2,
  },
  subtitle: {
    fontSize: 12,
    color: '#475569',
    marginTop: 3,
    marginBottom: 12,
  },
  phaseBox: {
    backgroundColor: '#FFF9E6',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#FDE68A',
    marginBottom: 12,
  },
  phaseTitle: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#0F172A',
  },
  muhuratSubRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 4,
    marginBottom: 12,
  },
  muhuratSubText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#B45309',
  },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  stepItem: {
    alignItems: 'center',
    width: 64,
  },
  stepCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 5,
  },
  stepCircleDone: {
    backgroundColor: '#EA580C',
    borderColor: '#EA580C',
  },
  stepCircleCurrent: {
    backgroundColor: '#FFF7ED',
    borderColor: '#EA580C',
    borderWidth: 2,
  },
  stepInnerDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#EA580C',
  },
  stepLabel: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#64748B',
    textAlign: 'center',
  },
  stepLabelActive: {
    color: '#0F172A',
  },
  stepSub: {
    fontSize: 9.5,
    color: '#64748B',
    textAlign: 'center',
  },
  stepLine: {
    flex: 1,
    height: 2,
    backgroundColor: '#E2E8F0',
    marginTop: 11,
    marginHorizontal: -6,
  },
  stepLineDone: {
    backgroundColor: '#EA580C',
  },
  focusDivider: {
    height: 1,
    backgroundColor: '#FDE68A',
    marginVertical: 8,
  },
  focusText: {
    fontSize: 11.5,
    fontWeight: '600',
    color: '#475569',
  },
  metricsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 10,
  },
  metricCard: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  metricLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#475569',
    marginBottom: 4,
  },
  metricValueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  metricPercent: {
    fontSize: 20,
    fontWeight: '900',
    color: '#0F172A',
  },
  metricDays: {
    fontSize: 18,
    fontWeight: '900',
    color: '#0F172A',
  },
  optimalPill: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
  },
  optimalPillText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#15803D',
  },
  metricSub: {
    fontSize: 10,
    color: '#64748B',
    fontWeight: '500',
  },
  statusPillsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  statusPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 999,
    paddingVertical: 7,
    paddingHorizontal: 8,
  },
  statusPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#1E293B',
  },
  practiceBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#FFF9E6',
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  practiceIconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#FEF3C7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  practiceTitle: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#92400E',
    marginBottom: 2,
  },
  practiceSub: {
    fontSize: 11.5,
    color: '#475569',
    lineHeight: 16,
  },
});
