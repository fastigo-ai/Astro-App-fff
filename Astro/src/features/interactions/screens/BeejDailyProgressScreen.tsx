import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import {
  ArrowLeft,
  BarChart3,
  CheckCircle2,
  Circle,
  Flame,
  Calendar,
  ChevronRight,
  Flower2,
  Utensils,
  Activity,
  Droplets,
  Sparkles,
} from 'lucide-react-native';
import { api } from '~/shared/api';
import { useAuthStore } from '~/store/useAuthStore';
import { getCourseActivitiesForProgram, normalizeProgramKey } from '~/features/dashboard/data/courseActivities';

const getLocalDateKey = (d: Date = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export const BeejDailyProgressScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const { i18n } = useTranslation();
  const user = useAuthStore((s) => s.user);
  const activeProgramId = useAuthStore((s) => s.activeProgramId);
  const [useHindi, setUseHindi] = useState(i18n.language === 'hi');
  const [loading, setLoading] = useState(true);

  const [todayActivities, setTodayActivities] = useState<any[]>([]);
  const [streakDays, setStreakDays] = useState(0);
  const [cycleDay, setCycleDay] = useState(1);
  const [cycleLength, setCycleLength] = useState(28);
  const [completedDates, setCompletedDates] = useState<string[]>([]);

  // Live data from all course tools
  const [todayFertilityLog, setTodayFertilityLog] = useState<any | null>(null);
  const [fertilityScore, setFertilityScore] = useState<number>(0);
  const [recipesDoneCount, setRecipesDoneCount] = useState(0);
  const [posesDoneCount, setPosesDoneCount] = useState(0);
  const [waterMl, setWaterMl] = useState(0);
  const [waterTargetMl, setWaterTargetMl] = useState(2500);
  const [latestMood, setLatestMood] = useState<string>('');

  const programId = normalizeProgramKey(activeProgramId || 'beej_sanskar');

  const loadProgress = useCallback(async () => {
    const phone = user?.phone;
    const todayKey = getLocalDateKey(new Date());
    const cacheKey = `@astro_daily_progress_${programId}_${todayKey}`;

    let cachedIds: string[] = [];
    try {
      const [actRaw, posesRaw, recipesRaw, waterRaw, moodRaw] = await Promise.all([
        AsyncStorage.getItem(cacheKey),
        AsyncStorage.getItem(`@astrobaby_beej_poses_${todayKey}`),
        AsyncStorage.getItem(`@astrobaby_beej_recipes_${todayKey}`),
        AsyncStorage.getItem(`@astrobaby_water_${todayKey}`),
        AsyncStorage.getItem('@astrobaby_mood_logs'),
      ]);
      if (actRaw) {
        const parsed = JSON.parse(actRaw);
        if (Array.isArray(parsed.completedIds)) cachedIds = parsed.completedIds;
        if (typeof parsed.streak === 'number') setStreakDays(parsed.streak);
      }
      if (posesRaw) {
        const pIds = JSON.parse(posesRaw);
        setPosesDoneCount(Array.isArray(pIds) ? pIds.length : 0);
      } else {
        setPosesDoneCount(0);
      }
      if (recipesRaw) {
        const rIds = JSON.parse(recipesRaw);
        setRecipesDoneCount(Array.isArray(rIds) ? rIds.length : 0);
      } else {
        setRecipesDoneCount(0);
      }
      if (waterRaw) {
        const w = JSON.parse(waterRaw);
        if (typeof w.intakeMl === 'number') setWaterMl(w.intakeMl);
        if (typeof w.targetMl === 'number') setWaterTargetMl(w.targetMl);
      }
      if (moodRaw) {
        const mList = JSON.parse(moodRaw);
        if (Array.isArray(mList)) {
          const todayMood = mList.find((m: any) => String(m.date || m.createdAt || '').startsWith(todayKey));
          if (todayMood) setLatestMood(todayMood.moodLabel || todayMood.mood || '');
        }
      }
    } catch {}

    let merged = getCourseActivitiesForProgram(programId).map((a: any) => ({
      ...a,
      completed: cachedIds.includes(a.id),
    }));
    setTodayActivities(merged);

    if (!phone) {
      setLoading(false);
      return;
    }

    try {
      const [dailyRes, fertRes, waterRes, moodRes] = await Promise.all([
        api.get('/api/v1/activities/daily', { params: { phone, programId } }).catch(() => null),
        api.get('/api/v1/mom/fertility', { params: { phone } }).catch(() => null),
        api.get('/api/v1/mom/water', { params: { phone, date: todayKey } }).catch(() => null),
        api.get('/api/v1/mom/mood', { params: { phone } }).catch(() => null),
      ]);

      const data = dailyRes?.data?.data || {};
      const serverDoneIds: string[] = Array.isArray(data.completedActivityIds) ? data.completedActivityIds : [];
      const dates: string[] = Array.isArray(data.completedDates) ? data.completedDates : [];
      const dayDone = dates.includes(todayKey);
      setCompletedDates(dates);
      if (typeof data.streak === 'number') setStreakDays(data.streak);

      merged = merged.map((a: any) => ({
        ...a,
        completed: dayDone || serverDoneIds.includes(a.id) || a.completed,
      }));

      const customExtras = Array.isArray(data.activities)
        ? data.activities
            .filter((a: any) => String(a.id).startsWith('act_custom_') || String(a.id).startsWith('custom_'))
            .map((a: any, idx: number) => ({
              id: a.id || `act_custom_${idx + 1}`,
              title: a.title || 'Course Activity',
              time: a.time || '10:00 AM',
              duration: a.duration || '15m',
              completed: dayDone || serverDoneIds.includes(a.id) || cachedIds.includes(a.id) || Boolean(a.completed),
            }))
        : [];
      const existing = new Set(merged.map((m: any) => m.id));
      merged = [...merged, ...customExtras.filter((c: any) => !existing.has(c.id))];
      setTodayActivities(merged);

      if (fertRes?.data?.data) {
        const fd = fertRes.data.data;
        if (fd.cycleLength) setCycleLength(Number(fd.cycleLength) || 28);
        if (fd.cycleDay) setCycleDay(Number(fd.cycleDay) || 1);
        if (typeof fd.fertilityScore === 'number') setFertilityScore(fd.fertilityScore);
        setTodayFertilityLog(fd.dailyLogs?.[todayKey] || null);
      }

      if (waterRes?.data?.data?.today) {
        setWaterMl(Number(waterRes.data.data.today.intakeMl) || 0);
        setWaterTargetMl(Number(waterRes.data.data.today.targetMl) || 2500);
      }

      const moodList = moodRes?.data?.data;
      if (Array.isArray(moodList) && moodList.length > 0) {
        const firstToday = moodList.find((m: any) => String(m.createdAt || '').startsWith(todayKey));
        setLatestMood(firstToday?.moodLabel || firstToday?.mood || '');
      }
    } finally {
      setLoading(false);
    }
  }, [user?.phone, programId]);

  useFocusEffect(
    useCallback(() => {
      loadProgress();
    }, [loadProgress])
  );

  const completedActCount = todayActivities.filter((a) => a.completed).length;
  const totalActCount = todayActivities.length;

  // Overall combined Daily Report score across Activities + all Course Tools
  const fertilityLogged = Boolean(todayFertilityLog);
  const recipeLogged = recipesDoneCount > 0;
  const poseLogged = posesDoneCount > 0;
  const waterLogged = waterMl > 0;
  const moodLogged = Boolean(latestMood);

  const totalCheckpoints = totalActCount + 5;
  const doneCheckpoints =
    completedActCount +
    [fertilityLogged, recipeLogged, poseLogged, waterLogged, moodLogged].filter(Boolean).length;
  const overallPct =
    totalCheckpoints > 0 ? Math.round((doneCheckpoints / totalCheckpoints) * 100) : 0;

  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(Date.now() - (6 - i) * 86400000);
    const key = getLocalDateKey(d);
    const label = d.toLocaleDateString(useHindi ? 'hi-IN' : 'en-US', { weekday: 'narrow' });
    const done =
      completedDates.includes(key) || (i === 6 && totalActCount > 0 && completedActCount === totalActCount);
    return { key, label, done };
  });

  const fertilityDetailText = todayFertilityLog
    ? [
        todayFertilityLog.opkResult && todayFertilityLog.opkResult !== 'none'
          ? `OPK: ${todayFertilityLog.opkResult.toUpperCase()}`
          : '',
        todayFertilityLog.bbtTemp ? `BBT: ${todayFertilityLog.bbtTemp}°F` : '',
        fertilityScore ? `Score: ${fertilityScore}%` : '',
      ]
        .filter(Boolean)
        .join(' • ') || (useHindi ? 'आज का लॉग सहेजा गया' : 'Logged today')
    : useHindi
    ? 'आज का लॉग बाकी है — दर्ज करने के लिए टैप करें'
    : 'Not logged today — Tap to log OPK, flow or temp';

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
            {useHindi ? 'दैनिक प्रगति रिपोर्ट' : 'Daily Progress Report'}
          </Text>
          <Text style={styles.headerSub}>
            {useHindi ? 'सभी टूल्स व गतिविधियों का लाइव सारांश' : 'Live Summary Across All Tools & Activities'}
          </Text>
        </View>
        <TouchableOpacity style={styles.langBtn} onPress={() => setUseHindi((p) => !p)}>
          <Text style={styles.langBtnText}>{useHindi ? 'ENG' : 'हिंदी'}</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {loading ? (
          <View style={styles.centerBox}>
            <ActivityIndicator size="large" color="#D97706" />
          </View>
        ) : (
          <>
            {/* 3 Summary Tiles */}
            <View style={styles.statsRow}>
              <View style={styles.statCard}>
                <BarChart3 size={18} color="#D97706" />
                <Text style={styles.statValue}>{overallPct}%</Text>
                <Text style={styles.statLabel}>{useHindi ? 'कुल रिपोर्ट' : 'Overall'}</Text>
              </View>
              <View style={styles.statCard}>
                <Flame size={18} color="#059669" />
                <Text style={styles.statValue}>{streakDays}d</Text>
                <Text style={styles.statLabel}>{useHindi ? 'स्ट्रीक' : 'Streak'}</Text>
              </View>
              <View style={styles.statCard}>
                <Calendar size={18} color="#B45309" />
                <Text style={styles.statValue}>
                  {cycleDay}/{cycleLength}
                </Text>
                <Text style={styles.statLabel}>{useHindi ? 'चक्र दिन' : 'Cycle Day'}</Text>
              </View>
            </View>

            {/* Overall Progress + 7-Day Consistency */}
            <View style={styles.card}>
              <View style={styles.rowBetween}>
                <Text style={styles.cardTitle}>
                  {useHindi ? 'आज की समग्र पूर्णता' : 'Today’s Combined Progress'}
                </Text>
                <Text style={styles.countBadge}>
                  {doneCheckpoints}/{totalCheckpoints}
                </Text>
              </View>
              <View style={styles.progressTrack}>
                <View style={[styles.progressFill, { width: `${overallPct}%` }]} />
              </View>

              <View style={styles.weekStrip}>
                {last7Days.map((d) => (
                  <View key={d.key} style={styles.weekCol}>
                    <View style={[styles.weekDot, d.done && styles.weekDotDone]}>
                      <Text style={[styles.weekDotTxt, d.done && { color: '#FFFFFF' }]}>
                        {d.done ? '✓' : '·'}
                      </Text>
                    </View>
                    <Text style={styles.weekLabel}>{d.label}</Text>
                  </View>
                ))}
              </View>
            </View>

            {/* Course Tools Live Breakdown */}
            <View style={styles.card}>
              <Text style={[styles.cardTitle, { marginBottom: 10 }]}>
                {useHindi ? 'कोर्स टूल्स रिपोर्ट' : 'Course Tools Status'}
              </Text>

              <TouchableOpacity
                style={styles.toolRow}
                onPress={() => navigation.navigate('FertilityTracker')}
              >
                <View style={[styles.toolIconWrap, { backgroundColor: '#ECFDF5' }]}>
                  <Flower2 size={17} color="#059669" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.toolRowTitle}>
                    {useHindi ? 'फर्टिलिटी ट्रैकर' : 'Fertility Tracker'}
                  </Text>
                  <Text style={styles.toolRowSub}>{fertilityDetailText}</Text>
                </View>
                {fertilityLogged ? (
                  <CheckCircle2 size={18} color="#059669" />
                ) : (
                  <ChevronRight size={16} color="#9CA3AF" />
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.toolRow}
                onPress={() => navigation.navigate('ConceptionPoses')}
              >
                <View style={[styles.toolIconWrap, { backgroundColor: '#FEF3C7' }]}>
                  <Activity size={17} color="#D97706" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.toolRowTitle}>
                    {useHindi ? 'गर्भाधान योगासन' : 'Conception-Helping Poses'}
                  </Text>
                  <Text style={styles.toolRowSub}>
                    {posesDoneCount > 0
                      ? useHindi
                        ? `आज ${posesDoneCount} आसन पूर्ण ✓`
                        : `${posesDoneCount} pose(s) practiced today`
                      : useHindi
                      ? 'अभी अभ्यास नहीं किया — टैप करें'
                      : 'Not practiced yet — Tap to start'}
                  </Text>
                </View>
                {poseLogged ? (
                  <CheckCircle2 size={18} color="#059669" />
                ) : (
                  <ChevronRight size={16} color="#9CA3AF" />
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.toolRow}
                onPress={() => navigation.navigate('FertilityRecipes')}
              >
                <View style={[styles.toolIconWrap, { backgroundColor: '#FFFBEB' }]}>
                  <Utensils size={17} color="#B45309" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.toolRowTitle}>
                    {useHindi ? 'बीज शुद्धि रेसिपी' : 'Fertility Recipes'}
                  </Text>
                  <Text style={styles.toolRowSub}>
                    {recipesDoneCount > 0
                      ? useHindi
                        ? `आज ${recipesDoneCount} रेसिपी ली गई ✓`
                        : `${recipesDoneCount} recipe(s) taken today`
                      : useHindi
                      ? 'आज की रेसिपी दर्ज करें'
                      : 'Not logged yet — Tap to view recipes'}
                  </Text>
                </View>
                {recipeLogged ? (
                  <CheckCircle2 size={18} color="#059669" />
                ) : (
                  <ChevronRight size={16} color="#9CA3AF" />
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.toolRow}
                onPress={() => navigation.navigate('WaterIntake')}
              >
                <View style={[styles.toolIconWrap, { backgroundColor: '#E0F2FE' }]}>
                  <Droplets size={17} color="#0284C7" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.toolRowTitle}>
                    {useHindi ? 'जल सेवन' : 'Water Intake'}
                  </Text>
                  <Text style={styles.toolRowSub}>
                    {waterLogged
                      ? `${waterMl} / ${waterTargetMl} ml`
                      : useHindi
                      ? 'आज का पानी दर्ज करें'
                      : 'Not logged yet — Tap to log water'}
                  </Text>
                </View>
                {waterLogged ? (
                  <CheckCircle2 size={18} color="#059669" />
                ) : (
                  <ChevronRight size={16} color="#9CA3AF" />
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.toolRow, { borderBottomWidth: 0 }]}
                onPress={() => navigation.navigate('MoodTherapy')}
              >
                <View style={[styles.toolIconWrap, { backgroundColor: '#F3E8FF' }]}>
                  <Sparkles size={17} color="#7C3AED" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.toolRowTitle}>
                    {useHindi ? 'मूड और शांति' : 'Mood & Calm'}
                  </Text>
                  <Text style={styles.toolRowSub}>
                    {moodLogged
                      ? useHindi
                        ? `आज का मूड: ${latestMood}`
                        : `Checked in: ${latestMood}`
                      : useHindi
                      ? 'आज का मूड दर्ज करें'
                      : 'Not checked in yet — Tap to log mood'}
                  </Text>
                </View>
                {moodLogged ? (
                  <CheckCircle2 size={18} color="#059669" />
                ) : (
                  <ChevronRight size={16} color="#9CA3AF" />
                )}
              </TouchableOpacity>
            </View>

            {/* Auto-Synced Daily Activities Status (Read-only, completed from Activity screen) */}
            <View style={styles.card}>
              <View style={styles.rowBetween}>
                <View>
                  <Text style={styles.cardTitle}>
                    {useHindi ? 'दैनिक गतिविधियाँ' : 'Daily Activities'}
                  </Text>
                  <Text style={styles.syncSub}>
                    {useHindi ? 'गतिविधि पूर्ण करने पर स्वतः सिंक होता है' : 'Auto-synced when completed in activities'}
                  </Text>
                </View>
                <Text style={styles.countBadge}>
                  {completedActCount}/{totalActCount}
                </Text>
              </View>

              {todayActivities.map((act, idx) => (
                <TouchableOpacity
                  key={act.id || idx}
                  style={styles.actRow}
                  onPress={() => navigation.navigate('ActivityDetail', { id: act.id })}
                  activeOpacity={0.75}
                >
                  {act.completed ? (
                    <CheckCircle2 size={19} color="#059669" />
                  ) : (
                    <Circle size={19} color="#D1D5DB" />
                  )}
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.actTitle, act.completed && styles.actTitleDone]}>
                      {useHindi && act.titleHi ? act.titleHi : act.title}
                    </Text>
                    <Text style={styles.actMeta}>
                      {act.time || ''} {act.duration ? `• ${act.duration}` : ''}
                    </Text>
                  </View>
                  {act.completed ? (
                    <View style={styles.donePill}>
                      <Text style={styles.donePillTxt}>{useHindi ? 'पूर्ण' : 'Done'}</Text>
                    </View>
                  ) : (
                    <View style={styles.pendingWrap}>
                      <Text style={styles.pendingTxt}>{useHindi ? 'बाकी' : 'Pending'}</Text>
                      <ChevronRight size={14} color="#9CA3AF" />
                    </View>
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </>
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
  centerBox: { paddingVertical: 48, alignItems: 'center' },
  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 12 },
  statCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#FDE68A',
    gap: 3,
  },
  statValue: { fontSize: 18, fontWeight: '900', color: '#1F2937' },
  statLabel: { fontSize: 11, fontWeight: '700', color: '#6B7280' },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 15,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  cardTitle: { fontSize: 14.5, fontWeight: '800', color: '#1F2937' },
  countBadge: {
    fontSize: 12,
    fontWeight: '800',
    color: '#B45309',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
  },
  progressTrack: {
    height: 9,
    borderRadius: 5,
    backgroundColor: '#FEF3C7',
    overflow: 'hidden',
    marginBottom: 14,
  },
  progressFill: { height: '100%', backgroundColor: '#059669', borderRadius: 5 },
  weekStrip: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  weekCol: { alignItems: 'center', gap: 4 },
  weekDot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  weekDotDone: { backgroundColor: '#059669' },
  weekDotTxt: { fontSize: 12, fontWeight: '800', color: '#9CA3AF' },
  weekLabel: { fontSize: 10.5, fontWeight: '700', color: '#6B7280' },
  toolRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  toolIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toolRowTitle: { fontSize: 13.5, fontWeight: '700', color: '#1F2937' },
  toolRowSub: { fontSize: 11.5, color: '#6B7280', marginTop: 1 },
  actRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderBottomColor: '#F9FAFB',
  },
  actTitle: { fontSize: 13.5, fontWeight: '700', color: '#1F2937' },
  actTitleDone: { color: '#059669' },
  actMeta: { fontSize: 11, color: '#6B7280', marginTop: 1 },
  syncSub: { fontSize: 11, color: '#6B7280', marginTop: 1 },
  donePill: {
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  donePillTxt: { fontSize: 11, fontWeight: '700', color: '#059669' },
  pendingWrap: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  pendingTxt: { fontSize: 11, fontWeight: '600', color: '#9CA3AF' },
});
