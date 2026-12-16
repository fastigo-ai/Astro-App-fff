import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  StatusBar,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppStackParamList } from '~/app/navigation/types';
import { useAuthStore } from '~/store/useAuthStore';
import { api } from '~/shared/api';
import { ArrowLeft, Star, CheckCircle2, MessageCircle, Plus, Flame, PhoneCall, RefreshCw } from 'lucide-react-native';

type Props = NativeStackScreenProps<AppStackParamList, 'Parenting'>;

const CHILD_AGE_GROUPS = [
  { id: '0_6m', label: '0–6 Months', sub: 'Early Bonding & Care' },
  { id: '6_12m', label: '6–12 Months', sub: 'Crawling, Sitting & Speech' },
  { id: '1_3y', label: '1–3 Years', sub: 'Learning, Play & Discipline' },
];

const PARENTING_MODULES = [
  { title: '1. Understanding Child Development', topic: 'Age-wise milestones and development needs' },
  { title: '2. Child Care', topic: 'Daily nurturing routines & gentle care' },
  { title: '3. Positive Parenting', topic: 'Love, bonding, attachment and responsive care' },
  { title: '4. Communication Skills', topic: 'Active listening, storytelling and talking' },
  { title: '5. Managing Child Behaviour', topic: 'Tantrums, anger, discipline and screen time' },
  { title: '6. Emotional Development', topic: 'Identifying and managing children’s emotions' },
  { title: '7. Health, Nutrition and Hygiene', topic: 'Healthy food, sleep, hygiene and safety' },
  { title: '8. Learning Through Play', topic: 'Sensory, creative and cognitive activities' },
  { title: '9. Building Confident Children', topic: 'Independence, self-esteem and parent-child bonding' },
  { title: '10. Values for Children (Santan Values)', topic: 'Daily task, moral values & astro parenting' },
  { title: '11. Expert Support', topic: 'Direct access to child development experts' },
];

const DISCIPLINE_ITEMS = [
  'Screen-Free Mealtime',
  'Calm Bedtime Routine',
  'Active Listening & Eye Contact',
  'Santan Values Story / Moral Talk',
];

type ParentingSection = 'all' | 'discipline_tracker' | 'progress_tracker' | 'expert_qa' | 'registration';

const PARENTING_FOCUS_GOALS = [
  'Understanding Child Development',
  'Child Care',
  'Positive Parenting',
  'Communication Skills',
  'Managing Child Behaviour',
  'Emotional Development',
  'Health, Nutrition & Hygiene',
  'Learning Through Play',
  'Building Confident Children',
  'Values for Children (Santan Values)',
];

export const ParentingScreen: React.FC<Props> = ({ navigation, route }) => {
  const isSubscribed = useAuthStore((s) => s.isProgramSubscribed('parenting'));
  const userPhone = useAuthStore((s) => s.user?.phone || s.phoneNumber);
  const parentingSub = useAuthStore((s) => s.activeSubscriptions?.parenting);
  const daysRemaining = useAuthStore((s) => s.daysRemaining);
  const totalDays = useAuthStore((s) => s.totalDays);
  const initialSection: ParentingSection = (route?.params?.section as ParentingSection) || 'all';
  const [activeTab, setActiveTab] = useState<ParentingSection>(initialSection);

  useEffect(() => {
    setActiveTab((route?.params?.section as ParentingSection) || 'all');
  }, [route?.params?.section]);

  const isToolMode =
    activeTab === 'discipline_tracker' ||
    activeTab === 'progress_tracker' ||
    activeTab === 'expert_qa';

  const headerMeta =
    activeTab === 'discipline_tracker'
      ? { title: 'Discipline Tracker', sub: 'Daily routines, screen-time & +5 Star habits' }
      : activeTab === 'progress_tracker'
      ? { title: 'Mera Sitara & Progress', sub: 'Weekly Sitara growth & 10-Module mastery' }
      : activeTab === 'expert_qa'
      ? { title: 'Expert Support Q&A', sub: 'Ask child development specialists' }
      : { title: 'Parenting Programme', sub: 'Jyotish • Ayurveda • Yoga • Parenting • ₹30,000' };
  const [selectedAge, setSelectedAge] = useState(CHILD_AGE_GROUPS[2].id);
  const [childName, setChildName] = useState('');
  const [childAgeText, setChildAgeText] = useState('');
  const [selectedGoals, setSelectedGoals] = useState<string[]>(['Positive Parenting', 'Values for Children (Santan Values)']);
  const [routineGoal, setRoutineGoal] = useState('Screen-free meals & calm 8:30 PM bedtime');
  const [parentChallenge, setParentChallenge] = useState('');
  const [savingForm, setSavingForm] = useState(false);
  const [isRegistered, setIsRegistered] = useState(false);
  const [stars, setStars] = useState(0);
  const [streakDays, setStreakDays] = useState(0);
  const [weeklyStars, setWeeklyStars] = useState<Array<{ label: string; stars: number }>>([
    { label: 'Wk 1', stars: 0 },
    { label: 'Wk 2', stars: 0 },
    { label: 'Wk 3', stars: 0 },
    { label: 'This Wk', stars: 0 },
  ]);
  const [completedActivity, setCompletedActivity] = useState(false);
  const [completedActivityIds, setCompletedActivityIds] = useState<string[]>([]);
  const [completedModuleIds, setCompletedModuleIds] = useState<number[]>([]);
  const [customHabits, setCustomHabits] = useState<string[]>([]);
  const [newHabitText, setNewHabitText] = useState('');
  const [disciplineChecked, setDisciplineChecked] = useState<Record<string, boolean>>({});
  const [disciplineHistory, setDisciplineHistory] = useState<Record<string, number>>({});
  const [lastDisciplineDate, setLastDisciplineDate] = useState<string>('');
  const [savingDiscipline, setSavingDiscipline] = useState(false);
  const [savedTodayBanner, setSavedTodayBanner] = useState<string | null>(null);
  const userName = useAuthStore((s) => s.user?.name || 'Astro Parent');
  const [question, setQuestion] = useState('');
  const [expertTicket, setExpertTicket] = useState<any | null>(null);
  const [submittingTicket, setSubmittingTicket] = useState(false);
  const [sendingReply, setSendingReply] = useState(false);
  const [chatReply, setChatReply] = useState('');
  const [qaList, setQaList] = useState([
    {
      q: 'My child often wakes up at night. What should I do?',
      a: 'Dr. Seema Sharma (Child Development Specialist): Increase daytime physical play and offer a light, soothing dinner before bedtime.',
    },
  ]);

  const syncTrackers = (patch: Record<string, any>) => {
    api
      .post('/api/v1/activities/parenting/trackers', {
        phone: userPhone,
        ...patch,
      })
      .catch(() => {});
  };

  const applyStarsDelta = (delta: number, extraPatch: Record<string, any> = {}) => {
    const nextStars = Math.max(0, stars + delta);
    const nextWeekly = weeklyStars.map((w, idx) =>
      idx === weeklyStars.length - 1
        ? { ...w, label: 'This Wk', stars: Math.max(0, w.stars + delta) }
        : w
    );
    setStars(nextStars);
    setWeeklyStars(nextWeekly);
    syncTrackers({ stars: nextStars, weeklyStars: nextWeekly, ...extraPatch });
  };

  const fetchTrackers = useCallback(() => {
    api
      .get('/api/v1/activities/parenting/trackers', {
        params: userPhone ? { phone: userPhone } : undefined,
      })
      .then((res) => {
        const d = res.data?.data;
        if (!d) return;
        if (typeof d.stars === 'number') setStars(d.stars);
        if (typeof d.streakDays === 'number') setStreakDays(d.streakDays);
        if (Array.isArray(d.weeklyStars) && d.weeklyStars.length > 0) {
          setWeeklyStars(
            d.weeklyStars.map((w: any, idx: number) => ({
              label: idx === d.weeklyStars.length - 1 ? 'This Wk' : (w.label || `Wk ${idx + 1}`),
              stars: Number(w.stars) || 0,
            }))
          );
        }
        if (d.selectedAge) setSelectedAge(d.selectedAge);
        if (Array.isArray(d.completedActivityIds)) setCompletedActivityIds(d.completedActivityIds);
        if (Array.isArray(d.completedModuleIds)) setCompletedModuleIds(d.completedModuleIds);
        if (Array.isArray(d.customHabits)) setCustomHabits(d.customHabits);
        if (d.disciplineChecked) setDisciplineChecked(d.disciplineChecked);
        if (d.disciplineHistory && typeof d.disciplineHistory === 'object') {
          setDisciplineHistory(d.disciplineHistory);
        }
        if (d.lastDisciplineDate) {
          setLastDisciplineDate(d.lastDisciplineDate);
          const todayKey = new Date().toISOString().slice(0, 10);
          if (d.lastDisciplineDate === todayKey) {
            setSavedTodayBanner('Saved for today');
          }
        }
        if (Array.isArray(d.qaList)) setQaList(d.qaList);
        if (d.parentingProfile) {
          if (d.parentingProfile.ageGroup) setSelectedAge(d.parentingProfile.ageGroup);
          if (d.parentingProfile.childName) {
            setChildName(d.parentingProfile.childName);
            setIsRegistered(true);
          }
          if (d.parentingProfile.childAgeText) setChildAgeText(d.parentingProfile.childAgeText);
          if (Array.isArray(d.parentingProfile.selectedGoals)) setSelectedGoals(d.parentingProfile.selectedGoals);
          if (d.parentingProfile.routineGoal) setRoutineGoal(d.parentingProfile.routineGoal);
          if (d.parentingProfile.parentChallenge) setParentChallenge(d.parentingProfile.parentChallenge);
        }
      })
      .catch(() => {});
  }, [userPhone]);

  const fetchExpertTicket = useCallback(() => {
    api
      .get('/api/v1/support/tickets', {
        params: userPhone ? { phone: userPhone } : undefined,
      })
      .then((res) => {
        const list = Array.isArray(res.data?.data) ? res.data.data : [];
        const parentingTicket = list.find(
          (t: any) => t.category === 'parenting' || String(t.subject || '').includes('Parenting')
        );
        if (parentingTicket) {
          setExpertTicket(parentingTicket);
        }
      })
      .catch(() => {});
  }, [userPhone]);

  useEffect(() => {
    fetchTrackers();
    fetchExpertTicket();
  }, [fetchTrackers, fetchExpertTicket]);

  useFocusEffect(
    useCallback(() => {
      fetchTrackers();
      fetchExpertTicket();
    }, [fetchTrackers, fetchExpertTicket])
  );

  useEffect(() => {
    if (activeTab !== 'expert_qa' && activeTab !== 'all') return;
    if (!expertTicket || expertTicket.status === 'resolved') return;
    const timer = setInterval(fetchExpertTicket, 8000);
    return () => clearInterval(timer);
  }, [activeTab, expertTicket, fetchExpertTicket]);

  const handleToggleGoal = (goal: string) => {
    if (isRegistered) return;
    setSelectedGoals((prev) =>
      prev.includes(goal) ? prev.filter((g) => g !== goal) : [...prev, goal]
    );
  };

  const allGoalsSelected = selectedGoals.length === PARENTING_FOCUS_GOALS.length;

  const handleToggleAllGoals = () => {
    if (isRegistered) return;
    setSelectedGoals(allGoalsSelected ? [] : [...PARENTING_FOCUS_GOALS]);
  };

  const handleSaveRegistration = async () => {
    if (isRegistered) return;
    if (!childName.trim()) {
      Alert.alert('Child Name Required', 'Please enter your child’s name to personalize the modules.');
      return;
    }
    if (selectedGoals.length === 0) {
      Alert.alert('Select Modules', 'Please select at least one module or tap "Select All Modules".');
      return;
    }
    setSavingForm(true);
    try {
      const parentingProfile = {
        childName: childName.trim(),
        ageGroup: selectedAge,
        childAgeText: childAgeText.trim() || selectedAge.replace('_', '–'),
        selectedGoals,
        routineGoal: routineGoal.trim(),
        parentChallenge: parentChallenge.trim(),
        updatedAt: new Date().toISOString(),
      };
      await api.post('/api/v1/activities/parenting/trackers', {
        phone: userPhone,
        selectedAge,
        parentingProfile,
      });
      setIsRegistered(true);
      Alert.alert(
        'Registration Saved! ✅',
        `Parenting modules & trackers are now personalized for ${childName.trim()}.`,
        [{ text: 'Continue', onPress: () => setActiveTab('all') }]
      );
    } catch {
      Alert.alert('Error', 'Unable to save registration right now.');
    } finally {
      setSavingForm(false);
    }
  };

  const allDisciplineItems = [...DISCIPLINE_ITEMS, ...customHabits];
  const disciplineDoneCount = allDisciplineItems.filter((item) => !!disciplineChecked[item]).length;
  const disciplinePercent =
    allDisciplineItems.length > 0
      ? Math.round((disciplineDoneCount / allDisciplineItems.length) * 100)
      : 0;

  // Auto-tick modules based on course duration elapsed & completed course activities
  const durationAutoCount = (() => {
    if (parentingSub?.startDate) {
      const startMs = new Date(parentingSub.startDate).getTime();
      const fallbackDays = Number(totalDays) || 84;
      const endRaw = parentingSub.endDate || parentingSub.expiresAt;
      const endMs = endRaw ? new Date(endRaw).getTime() : startMs + fallbackDays * 86400000;
      const totalMs = Math.max(86400000, endMs - startMs);
      const elapsedMs = Math.max(0, Math.min(totalMs, Date.now() - startMs));
      return Math.min(10, Math.floor((elapsedMs / totalMs) * 10));
    }
    if (typeof daysRemaining === 'number' && typeof totalDays === 'number' && totalDays > 0) {
      const elapsedDays = Math.max(0, totalDays - daysRemaining);
      return Math.min(10, Math.floor((elapsedDays / totalDays) * 10));
    }
    return 0;
  })();

  const activityAutoCount = Math.min(
    10,
    completedActivityIds.length + (completedActivity ? 1 : 0)
  );
  const autoCompletedCount = Math.max(durationAutoCount, activityAutoCount);
  const autoCompletedIds = Array.from({ length: autoCompletedCount }, (_, i) => i + 1);
  const effectiveModuleIds = Array.from(new Set([...completedModuleIds, ...autoCompletedIds]));
  const moduleMasteryPercent = Math.round((effectiveModuleIds.length / 10) * 100);

  // Real-time Child Growth & Improvement Analysis (based on activities done, modules, discipline & streak)
  const activitiesDoneCount = completedActivityIds.length + (completedActivity ? 1 : 0);
  const activitiesTotalTarget = 6;
  const activityAttendancePercent = Math.min(100, Math.round((activitiesDoneCount / activitiesTotalTarget) * 100));
  const streakScorePercent = Math.min(100, Math.round((streakDays / 7) * 100));

  const overallImprovementPercent = Math.min(
    100,
    Math.round(
      moduleMasteryPercent * 0.35 +
      disciplinePercent * 0.30 +
      activityAttendancePercent * 0.25 +
      streakScorePercent * 0.10
    )
  );

  const growthStageLabel =
    overallImprovementPercent >= 75
      ? 'Thriving & Confident'
      : overallImprovementPercent >= 50
      ? 'Steady Growth'
      : overallImprovementPercent >= 25
      ? 'Building Habits'
      : 'Starting Journey';

  const countDoneMods = (ids: number[]) => ids.filter((id) => effectiveModuleIds.includes(id)).length;
  const emotionalScore = Math.min(
    100,
    Math.round(((countDoneMods([3, 6]) / 2) * 70) + (disciplineChecked['Active Listening & Eye Contact'] ? 15 : 0) + (completedActivity ? 15 : 0))
  );
  const behaviourScore = Math.min(
    100,
    Math.round(((countDoneMods([5]) / 1) * 40) + (disciplinePercent * 0.6))
  );
  const cognitiveScore = Math.min(
    100,
    Math.round(((countDoneMods([1, 4, 8]) / 3) * 65) + (activityAttendancePercent * 0.35))
  );
  const valuesHealthScore = Math.min(
    100,
    Math.round(
      ((countDoneMods([2, 7, 9, 10]) / 4) * 70) +
      (disciplineChecked['Santan Values Story / Moral Talk'] ? 15 : 0) +
      (disciplineChecked['Calm Bedtime Routine'] ? 15 : 0)
    )
  );

  const growthPillars = [
    { label: 'Emotional & Bonding', pct: emotionalScore, color: '#0F766E' },
    { label: 'Behaviour & Discipline', pct: behaviourScore, color: '#0369A1' },
    { label: 'Cognitive & Play', pct: cognitiveScore, color: '#7C3AED' },
    { label: 'Health, Care & Sanskar Values', pct: valuesHealthScore, color: '#B45309' },
  ];

  const nextModuleIndex = PARENTING_MODULES.findIndex((_, idx) => idx < 10 && !effectiveModuleIds.includes(idx + 1));
  const nextRecommendedModule =
    nextModuleIndex >= 0
      ? PARENTING_MODULES[nextModuleIndex].title
      : 'All 10 Core Modules Practiced!';

  const handleCompleteActivity = () => {
    if (!completedActivity) {
      setCompletedActivity(true);
      applyStarsDelta(10);
      Alert.alert('Great Job! +10 Stars ⭐', 'You completed today’s Muskaan Samvad activity!');
    }
  };

  const handleToggleDiscipline = (item: string) => {
    const nextVal = !disciplineChecked[item];
    const nextMap = { ...disciplineChecked, [item]: nextVal };
    setDisciplineChecked(nextMap);
    applyStarsDelta(nextVal ? 5 : -5, { disciplineChecked: nextMap });
  };

  const handleAddCustomHabit = () => {
    const trimmed = newHabitText.trim();
    if (!trimmed || allDisciplineItems.includes(trimmed)) return;
    const nextHabits = [...customHabits, trimmed];
    const nextMap = { ...disciplineChecked, [trimmed]: true };
    setCustomHabits(nextHabits);
    setDisciplineChecked(nextMap);
    setNewHabitText('');
    applyStarsDelta(5, { customHabits: nextHabits, disciplineChecked: nextMap });
  };

  const handleSaveDisciplineLog = async () => {
    const todayKey = new Date().toISOString().slice(0, 10);
    const nextHistory = { ...disciplineHistory, [todayKey]: disciplinePercent };
    const nextStreak = lastDisciplineDate !== todayKey ? streakDays + 1 : Math.max(1, streakDays);
    setSavingDiscipline(true);
    try {
      await api.post('/api/v1/activities/parenting/trackers', {
        phone: userPhone,
        disciplineChecked,
        customHabits,
        disciplineHistory: nextHistory,
        lastDisciplineDate: todayKey,
        streakDays: nextStreak,
      });
      setDisciplineHistory(nextHistory);
      setLastDisciplineDate(todayKey);
      setStreakDays(nextStreak);
      setSavedTodayBanner(`Saved today at ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`);
      Alert.alert(
        'Discipline Log Saved! ✅',
        `Today's consistency (${disciplineDoneCount}/${allDisciplineItems.length} • ${disciplinePercent}%) has been saved to your weekly tracker.`
      );
    } catch {
      Alert.alert('Error', 'Unable to save today’s discipline log right now.');
    } finally {
      setSavingDiscipline(false);
    }
  };

  const handleToggleModuleMastery = (modNumber: number) => {
    if (modNumber > 10) return;
    const exists = completedModuleIds.includes(modNumber);
    const nextIds = exists
      ? completedModuleIds.filter((id) => id !== modNumber)
      : [...completedModuleIds, modNumber];
    setCompletedModuleIds(nextIds);
    applyStarsDelta(exists ? -10 : 10, { completedModuleIds: nextIds });
  };

  const handleAskExpert = async () => {
    const trimmed = question.trim();
    if (!trimmed) {
      Alert.alert('Question Required', 'Please enter your parenting question to raise a support ticket.');
      return;
    }
    setSubmittingTicket(true);
    try {
      const res = await api.post('/api/v1/support/tickets', {
        userPhone: userPhone || '',
        phone: userPhone || '',
        userName,
        category: 'parenting',
        subject: childName ? `Parenting Expert Q&A (${childName})` : 'Parenting Expert Q&A',
        priority: 'normal',
        initialMessage: trimmed,
        message: trimmed,
      });
      if (res.data?.data) {
        setExpertTicket(res.data.data);
        setQuestion('');
        Alert.alert(
          'Ticket Raised! 🎫',
          'Your parenting ticket has been sent to the AstroBaby Admin Support team. Once accepted, live chat & our AstroBaby Expert contact number will unlock.'
        );
      }
    } catch {
      Alert.alert('Error', 'Unable to raise support ticket right now.');
    } finally {
      setSubmittingTicket(false);
    }
  };

  const handleSendExpertReply = async () => {
    const trimmed = chatReply.trim();
    const tid = expertTicket?._id || expertTicket?.id;
    if (!trimmed || !tid || sendingReply) return;
    setSendingReply(true);
    try {
      const res = await api.post(`/api/v1/support/tickets/${tid}/reply`, {
        sender: 'user',
        senderName: userName,
        text: trimmed,
        message: trimmed,
      });
      if (res.data?.data) {
        setExpertTicket(res.data.data);
        setChatReply('');
      }
    } catch {
      Alert.alert('Error', 'Unable to send message right now.');
    } finally {
      setSendingReply(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <ArrowLeft size={22} color="#0F766E" />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>{headerMeta.title}</Text>
          <Text style={styles.headerSub}>{headerMeta.sub}</Text>
        </View>
        {!isToolMode && (
          <TouchableOpacity
            style={styles.enrollPill}
            onPress={() => navigation.navigate('Course', { courseId: 'parenting' })}
          >
            <Text style={styles.enrollPillText}>₹30,000</Text>
          </TouchableOpacity>
        )}
      </View>

      {!isToolMode && (
        <View style={styles.tabBarWrapper}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabBarContent}>
            {[
              { id: 'all', label: 'All Overview' },
              { id: 'registration', label: isRegistered ? '✅ Registration' : '📝 Registration' },
            ].map((tab) => {
              const active = activeTab === tab.id;
              return (
                <TouchableOpacity
                  key={tab.id}
                  style={[styles.tabPill, active && styles.tabPillActive]}
                  onPress={() => setActiveTab(tab.id as ParentingSection)}
                >
                  <Text style={[styles.tabPillText, active && styles.tabPillTextActive]}>{tab.label}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
      )}

      <ScrollView style={{ flex: 1, backgroundColor: '#FAF9F6' }} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Parenting Registration Form (One-time registration, auto-filled & locked once completed) */}
        {activeTab === 'registration' && (
          <>
            <Text style={styles.sectionTitle}>Parenting Child &amp; Goal Registration</Text>
            {isRegistered ? (
              <View style={styles.card}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#ECFDF5', padding: 12, borderRadius: 12, borderWidth: 1, borderColor: '#A7F3D0' }}>
                  <CheckCircle2 size={20} color="#059669" />
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 13.5, fontWeight: '800', color: '#065F46' }}>
                      Registration Completed
                    </Text>
                    <Text style={{ fontSize: 11.5, color: '#047857', marginTop: 2 }}>
                      One-time registration is saved and synced with your Parenting modules &amp; admin team.
                    </Text>
                  </View>
                </View>

                <Text style={styles.goalText}>Child Name</Text>
                <View style={[styles.input, { backgroundColor: '#F8FAFC' }]}>
                  <Text style={{ fontSize: 13, fontWeight: '700', color: '#0F172A' }}>{childName}</Text>
                </View>

                <Text style={styles.goalText}>Exact Age / Age Slab</Text>
                <View style={[styles.input, { backgroundColor: '#F8FAFC' }]}>
                  <Text style={{ fontSize: 13, fontWeight: '700', color: '#0F172A' }}>
                    {childAgeText || selectedAge.replace('_', '–')} ({CHILD_AGE_GROUPS.find((g) => g.id === selectedAge)?.label || selectedAge})
                  </Text>
                </View>

                <Text style={styles.goalText}>
                  Selected Modules ({allGoalsSelected ? 'All 10 Modules' : `${selectedGoals.length} Modules`})
                </Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                  {selectedGoals.map((goal) => (
                    <View
                      key={goal}
                      style={{
                        paddingHorizontal: 10,
                        paddingVertical: 6,
                        borderRadius: 999,
                        borderWidth: 1,
                        borderColor: '#0F766E',
                        backgroundColor: '#F0FDFA',
                      }}
                    >
                      <Text style={{ fontSize: 11.5, fontWeight: '700', color: '#0F766E' }}>
                        ✓ {goal}
                      </Text>
                    </View>
                  ))}
                </View>

                <Text style={styles.goalText}>Daily Routine &amp; Screen-Time Goal</Text>
                <View style={[styles.input, { backgroundColor: '#F8FAFC' }]}>
                  <Text style={{ fontSize: 13, color: '#0F172A' }}>{routineGoal || '—'}</Text>
                </View>

                {!!parentChallenge && (
                  <>
                    <Text style={styles.goalText}>Parenting Challenge / Question</Text>
                    <View style={[styles.input, { backgroundColor: '#F8FAFC' }]}>
                      <Text style={{ fontSize: 13, color: '#0F172A' }}>{parentChallenge}</Text>
                    </View>
                  </>
                )}
              </View>
            ) : (
              <View style={styles.card}>
                <Text style={styles.goalText}>Child Details (for Development &amp; Care Modules)</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Child's Name (e.g. Aarav)"
                  placeholderTextColor="#9CA3AF"
                  value={childName}
                  onChangeText={setChildName}
                />
                <TextInput
                  style={styles.input}
                  placeholder="Exact Age or DOB (e.g. 2 Years 4 Months)"
                  placeholderTextColor="#9CA3AF"
                  value={childAgeText}
                  onChangeText={setChildAgeText}
                />

                <Text style={styles.goalText}>Select Age Slab</Text>
                <View style={styles.ageRow}>
                  {CHILD_AGE_GROUPS.map((g) => {
                    const active = selectedAge === g.id;
                    return (
                      <TouchableOpacity
                        key={g.id}
                        style={[styles.ageCard, active && styles.ageCardActive]}
                        onPress={() => setSelectedAge(g.id)}
                      >
                        <Text style={[styles.ageLabel, active && styles.ageLabelActive]}>{g.label}</Text>
                        <Text style={styles.ageSub}>{g.sub}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 }}>
                  <Text style={styles.goalText}>Select Modules ({selectedGoals.length}/10)</Text>
                  <TouchableOpacity
                    onPress={handleToggleAllGoals}
                    style={{
                      paddingHorizontal: 10,
                      paddingVertical: 5,
                      borderRadius: 999,
                      backgroundColor: allGoalsSelected ? '#0F766E' : '#F0FDFA',
                      borderWidth: 1,
                      borderColor: '#0F766E',
                    }}
                  >
                    <Text style={{ fontSize: 11, fontWeight: '800', color: allGoalsSelected ? '#FFFFFF' : '#0F766E' }}>
                      {allGoalsSelected ? '✓ All Modules Selected' : 'Select All Modules'}
                    </Text>
                  </TouchableOpacity>
                </View>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                  {PARENTING_FOCUS_GOALS.map((goal) => {
                    const selected = selectedGoals.includes(goal);
                    return (
                      <TouchableOpacity
                        key={goal}
                        onPress={() => handleToggleGoal(goal)}
                        style={{
                          paddingHorizontal: 10,
                          paddingVertical: 6,
                          borderRadius: 999,
                          borderWidth: 1,
                          borderColor: selected ? '#0F766E' : '#E2E8F0',
                          backgroundColor: selected ? '#F0FDFA' : '#F8FAFC',
                        }}
                      >
                        <Text
                          style={{
                            fontSize: 11.5,
                            fontWeight: '700',
                            color: selected ? '#0F766E' : '#475569',
                          }}
                        >
                          {selected ? '✓ ' : ''}{goal}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                <Text style={styles.goalText}>Daily Routine &amp; Screen-Time Goal</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. Screen-free meals & 8:30 PM bedtime"
                  placeholderTextColor="#9CA3AF"
                  value={routineGoal}
                  onChangeText={setRoutineGoal}
                />

                <Text style={styles.goalText}>Biggest Parenting Challenge / Question (Optional)</Text>
                <TextInput
                  style={[styles.input, { minHeight: 68, textAlignVertical: 'top' }]}
                  multiline
                  placeholder="Share any behaviour, sleep, or nutrition concern for our experts..."
                  placeholderTextColor="#9CA3AF"
                  value={parentChallenge}
                  onChangeText={setParentChallenge}
                />

                <TouchableOpacity
                  style={[styles.completeBtn, savingForm && { opacity: 0.7 }]}
                  onPress={handleSaveRegistration}
                  disabled={savingForm}
                >
                  <CheckCircle2 size={18} color="#FFFFFF" />
                  <Text style={styles.completeBtnText}>
                    {savingForm ? 'Saving Registration...' : 'Save Parenting Registration'}
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </>
        )}

        {/* Age Group (Auto-fetched from Registration) */}
        {activeTab === 'all' && (
          <>
            <Text style={styles.sectionTitle}>1. Age Group</Text>
            {isRegistered ? (
              (() => {
                const activeGroup = CHILD_AGE_GROUPS.find((g) => g.id === selectedAge) || CHILD_AGE_GROUPS[2];
                return (
                  <View style={[styles.ageCard, styles.ageCardActive, { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 14, paddingVertical: 12 }]}>
                    <View>
                      <Text style={[styles.ageLabel, styles.ageLabelActive]}>
                        {activeGroup.label}{childName ? ` • ${childName}` : ''}
                      </Text>
                      <Text style={[styles.ageSub, { marginTop: 2 }]}>{activeGroup.sub}</Text>
                    </View>
                    <View style={{ backgroundColor: '#CCFBF1', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 999 }}>
                      <Text style={{ fontSize: 10.5, fontWeight: '700', color: '#0F766E' }}>From Registration ✓</Text>
                    </View>
                  </View>
                );
              })()
            ) : (
              <View style={styles.ageRow}>
                {CHILD_AGE_GROUPS.map((g) => {
                  const active = selectedAge === g.id;
                  return (
                    <TouchableOpacity
                      key={g.id}
                      style={[styles.ageCard, active && styles.ageCardActive]}
                      onPress={() => setSelectedAge(g.id)}
                    >
                      <Text style={[styles.ageLabel, active && styles.ageLabelActive]}>{g.label}</Text>
                      <Text style={styles.ageSub}>{g.sub}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}
          </>
        )}

        {/* Step 4-6: Weekly Plan & Interactive Activity (+10 Stars) */}
        {(activeTab === 'all' || activeTab === 'progress_tracker') && (
          <>
            <Text style={styles.sectionTitle}>
              {activeTab === 'progress_tracker' ? 'Weekly Activity (+10 Stars)' : '2. Week 1 Activity • Muskaan Samvad (5 Mins)'}
            </Text>
            <View style={styles.card}>
              <Text style={styles.goalText}>Weekly Goals: More bonding • Eye contact • Smile &amp; affection</Text>
              <Text style={styles.stepsText}>
                1. Look into your child&apos;s eyes{'\n'}
                2. Speak warmly with a smile{'\n'}
                3. Call your child lovingly by name
              </Text>
              <TouchableOpacity
                style={[styles.completeBtn, completedActivity && styles.completeBtnDone]}
                onPress={handleCompleteActivity}
              >
                <CheckCircle2 size={18} color="#FFFFFF" />
                <Text style={styles.completeBtnText}>
                  {completedActivity ? 'Completed (+10 Stars Earned ⭐)' : 'Complete Activity (+10 Stars)'}
                </Text>
              </TouchableOpacity>
            </View>

            {/* Step 7: Mera Sitara & Real-Time Progress Tracker */}
            <Text style={styles.sectionTitle}>
              {activeTab === 'progress_tracker' ? 'Mera Sitara & Real-Time Progress' : '3. Mera Sitara & Progress Tracker'}
            </Text>
            <View style={styles.trackerCard}>
              {/* Header: Sitara Emblem + Level + Streak */}
              <View style={styles.starHeader}>
                <View style={styles.starTitleGroup}>
                  <View style={styles.sitaraIconCircle}>
                    <Star size={20} color="#B45309" fill="#F59E0B" />
                  </View>
                  <View>
                    <Text style={styles.starCount}>{stars} Sitara Points</Text>
                    <Text style={styles.starLevelSub}>
                      मेरा सितारा • {stars >= 80 ? 'Sanskar Mentor' : stars >= 60 ? 'Calm Maa' : 'Loving Guide'}
                    </Text>
                  </View>
                </View>
                <View style={styles.streakPill}>
                  <Flame size={14} color="#B45309" />
                  <Text style={styles.streakPillText}>{streakDays}d Streak</Text>
                </View>
              </View>

              {/* 2-Column Summary Metrics */}
              <View style={styles.metricsSplitRow}>
                <View style={styles.metricMiniTile}>
                  <View style={styles.metricMiniTop}>
                    <Text style={styles.metricMiniLabel}>Modules</Text>
                    <Text style={styles.metricMiniPct}>{moduleMasteryPercent}%</Text>
                  </View>
                  <Text style={styles.metricMiniCount}>{effectiveModuleIds.length} of 10 practiced</Text>
                  <View style={styles.metricTrack}>
                    <View style={[styles.metricFill, { width: `${moduleMasteryPercent}%`, backgroundColor: '#0F766E' }]} />
                  </View>
                </View>

                <View style={styles.metricMiniTile}>
                  <View style={styles.metricMiniTop}>
                    <Text style={styles.metricMiniLabel}>Daily Habits</Text>
                    <Text style={[styles.metricMiniPct, { color: '#0369A1' }]}>{disciplinePercent}%</Text>
                  </View>
                  <Text style={styles.metricMiniCount}>{disciplineDoneCount} of {allDisciplineItems.length} today</Text>
                  <View style={styles.metricTrack}>
                    <View style={[styles.metricFill, { width: `${disciplinePercent}%`, backgroundColor: '#0369A1' }]} />
                  </View>
                </View>
              </View>

              {/* Grounded Weekly Sitara Growth Chart (100% Real-Time) */}
              <View style={styles.chartContainer}>
                <Text style={styles.chartCaption}>Weekly Sitara Growth (Real-Time)</Text>
                <View style={styles.barsRow}>
                  {(() => {
                    const maxVal = Math.max(...weeklyStars.map((w) => w.stars), 10);
                    return weeklyStars.map((bar, idx) => {
                      const isCurrent = idx === weeklyStars.length - 1;
                      const scaledHeight = bar.stars > 0 ? Math.max(18, Math.round((bar.stars / maxVal) * 76)) : 10;
                      return (
                        <View key={bar.label} style={styles.barCol}>
                          <Text style={[styles.barValueText, isCurrent && { color: '#0F766E', fontWeight: '800' }]}>
                            {bar.stars}★
                          </Text>
                          <View
                            style={[
                              styles.barFill,
                              {
                                height: scaledHeight,
                                backgroundColor: isCurrent ? '#0F766E' : '#CCFBF1',
                                borderColor: isCurrent ? '#0F766E' : '#99F6E4',
                              },
                            ]}
                          />
                          <Text style={[styles.barLabel, isCurrent && { color: '#0F172A', fontWeight: '800' }]}>
                            {bar.label}
                          </Text>
                        </View>
                      );
                    });
                  })()}
                </View>
              </View>

              {/* Encouraging Milestone Footer */}
              <View style={styles.milestoneStrip}>
                <Text style={styles.milestoneText}>
                  ✨ {stars < 60
                    ? `Earn ${60 - stars} more Sitara points to unlock the "Calm Maa" milestone`
                    : stars < 80
                    ? `Earn ${80 - stars} more Sitara points to unlock "Sanskar Mentor"`
                    : 'Milestone unlocked: Inspiring Sanskar Mentor!'}
                </Text>
              </View>
            </View>

            {activeTab === 'progress_tracker' && (
              <>
                <Text style={styles.sectionTitle}>
                  {childName ? `${childName}'s Growth & Improvement Analysis` : 'Child Growth & Improvement Analysis'}
                </Text>
                <View style={styles.card}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontSize: 12, fontWeight: '700', color: '#64748B' }}>
                        Overall Child Improvement ({CHILD_AGE_GROUPS.find((g) => g.id === selectedAge)?.label || '1–3 Years'})
                      </Text>
                      <Text style={{ fontSize: 26, fontWeight: '800', color: '#0F766E', marginTop: 2 }}>
                        {overallImprovementPercent}%
                      </Text>
                    </View>
                    <View style={{ backgroundColor: '#F0FDFA', borderWidth: 1, borderColor: '#99F6E4', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999 }}>
                      <Text style={{ fontSize: 11.5, fontWeight: '800', color: '#0F766E' }}>{growthStageLabel}</Text>
                    </View>
                  </View>

                  <View style={styles.metricTrack}>
                    <View style={[styles.metricFill, { width: `${overallImprovementPercent}%`, backgroundColor: '#0F766E' }]} />
                  </View>

                  {/* Activities Attended & Key Inputs Summary */}
                  <View style={styles.metricsSplitRow}>
                    <View style={styles.metricMiniTile}>
                      <Text style={styles.metricMiniLabel}>Activities Attended</Text>
                      <Text style={{ fontSize: 16, fontWeight: '800', color: '#7C3AED', marginTop: 2 }}>
                        {activitiesDoneCount}/{activitiesTotalTarget}
                      </Text>
                      <Text style={styles.metricMiniCount}>{activityAttendancePercent}% weekly target</Text>
                    </View>
                    <View style={styles.metricMiniTile}>
                      <Text style={styles.metricMiniLabel}>Course Pillars</Text>
                      <Text style={{ fontSize: 16, fontWeight: '800', color: '#0369A1', marginTop: 2 }}>
                        {effectiveModuleIds.length}/10
                      </Text>
                      <Text style={styles.metricMiniCount}>{disciplineDoneCount}/{allDisciplineItems.length} habits today</Text>
                    </View>
                  </View>

                  {/* 4-Pillar Developmental Breakdown */}
                  <Text style={[styles.goalText, { marginTop: 4 }]}>Developmental Area Analysis</Text>
                  <View style={{ gap: 10 }}>
                    {growthPillars.map((pillar) => (
                      <View key={pillar.label} style={{ gap: 4 }}>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Text style={{ fontSize: 12, fontWeight: '700', color: '#1E293B' }}>{pillar.label}</Text>
                          <Text style={{ fontSize: 12, fontWeight: '800', color: pillar.color }}>{pillar.pct}%</Text>
                        </View>
                        <View style={styles.metricTrack}>
                          <View style={[styles.metricFill, { width: `${pillar.pct}%`, backgroundColor: pillar.color }]} />
                        </View>
                      </View>
                    ))}
                  </View>

                  {/* Next Recommended Focus */}
                  <View style={[styles.milestoneStrip, { backgroundColor: '#FFFBEB', borderColor: '#FDE68A' }]}>
                    <Text style={[styles.milestoneText, { color: '#92400E' }]}>
                      🎯 Next Focus: {nextRecommendedModule}
                    </Text>
                  </View>
                </View>
              </>
            )}
          </>
        )}

        {/* Discipline Tracker */}
        {(activeTab === 'all' || activeTab === 'discipline_tracker') && (
          <>
            <Text style={styles.sectionTitle}>
              {activeTab === 'discipline_tracker' ? 'Discipline & Daily Habit Tracker' : '4. Discipline Tracker'}
            </Text>
            <View style={styles.card}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={{ fontSize: 12.5, fontWeight: '800', color: '#0F766E' }}>
                  Today&apos;s Consistency: {disciplineDoneCount}/{allDisciplineItems.length} ({disciplinePercent}%)
                </Text>
                <Text style={{ fontSize: 11, fontWeight: '700', color: '#B45309' }}>+5 Stars / habit</Text>
              </View>
              <Text style={{ fontSize: 11.5, color: '#64748B', marginTop: -4 }}>
                Tap any habit below to tick what you completed today, then tap Save.
              </Text>
              <View style={{ height: 6, backgroundColor: '#E2E8F0', borderRadius: 4, overflow: 'hidden' }}>
                <View style={{ width: `${disciplinePercent}%`, height: '100%', backgroundColor: '#0F766E' }} />
              </View>

              <View style={{ gap: 8 }}>
                {allDisciplineItems.map((item) => {
                  const checked = !!disciplineChecked[item];
                  return (
                    <TouchableOpacity
                      key={item}
                      style={[
                        styles.checkRow,
                        {
                          backgroundColor: checked ? '#F0FDFA' : '#F8FAFC',
                          borderWidth: 1,
                          borderColor: checked ? '#99F6E4' : '#E2E8F0',
                          borderRadius: 12,
                          paddingHorizontal: 12,
                          paddingVertical: 10,
                          justifyContent: 'space-between',
                        },
                      ]}
                      activeOpacity={0.8}
                      onPress={() => handleToggleDiscipline(item)}
                    >
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
                        <CheckCircle2 size={20} color={checked ? '#059669' : '#94A3B8'} />
                        <Text style={[styles.checkText, checked && styles.checkTextDone]}>{item}</Text>
                      </View>
                      <View
                        style={{
                          paddingHorizontal: 8,
                          paddingVertical: 3,
                          borderRadius: 999,
                          backgroundColor: checked ? '#CCFBF1' : '#FFFFFF',
                          borderWidth: 1,
                          borderColor: checked ? '#0F766E' : '#CBD5E1',
                        }}
                      >
                        <Text style={{ fontSize: 10, fontWeight: '800', color: checked ? '#0F766E' : '#64748B' }}>
                          {checked ? 'Done ✓' : 'Tap to Tick'}
                        </Text>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <View style={{ flexDirection: 'row', gap: 8, marginTop: 4 }}>
                <TextInput
                  style={[styles.input, { flex: 1 }]}
                  placeholder="Add custom habit (e.g. No yelling today)"
                  placeholderTextColor="#9CA3AF"
                  value={newHabitText}
                  onChangeText={setNewHabitText}
                />
                <TouchableOpacity
                  style={[styles.askBtn, { backgroundColor: '#0F766E' }]}
                  onPress={handleAddCustomHabit}
                >
                  <Plus size={18} color="#FFFFFF" />
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                style={[styles.completeBtn, savingDiscipline && { opacity: 0.7 }]}
                onPress={handleSaveDisciplineLog}
                disabled={savingDiscipline}
              >
                <CheckCircle2 size={18} color="#FFFFFF" />
                <Text style={styles.completeBtnText}>
                  {savingDiscipline ? 'Saving Daily Log...' : "Save Today's Discipline Log"}
                </Text>
              </TouchableOpacity>
              {!!savedTodayBanner && (
                <Text style={{ fontSize: 11, fontWeight: '700', color: '#059669', textAlign: 'center' }}>
                  ✓ {savedTodayBanner}
                </Text>
              )}
            </View>

            {activeTab === 'discipline_tracker' && (
              <>
                <Text style={styles.sectionTitle}>Weekly Discipline &amp; Habit Analysis</Text>
                <View style={styles.card}>
                  {(() => {
                    const last7Days = Array.from({ length: 7 }, (_, i) => {
                      const d = new Date();
                      d.setDate(d.getDate() - (6 - i));
                      const key = d.toISOString().slice(0, 10);
                      const isToday = i === 6;
                      const pct = isToday ? disciplinePercent : (disciplineHistory[key] ?? 0);
                      const label = isToday
                        ? 'Today'
                        : d.toLocaleDateString('en-US', { weekday: 'short' }).slice(0, 3);
                      return { key, label, pct, isToday };
                    });
                    const weeklyAvg = Math.round(
                      last7Days.reduce((sum, x) => sum + x.pct, 0) / 7
                    );
                    const pendingHabits = allDisciplineItems.filter((item) => !disciplineChecked[item]);

                    return (
                      <>
                        <View style={styles.metricsSplitRow}>
                          <View style={styles.metricMiniTile}>
                            <Text style={styles.metricMiniLabel}>7-Day Average</Text>
                            <Text style={{ fontSize: 18, fontWeight: '800', color: '#0F766E', marginTop: 2 }}>
                              {weeklyAvg}%
                            </Text>
                            <Text style={styles.metricMiniCount}>Weekly consistency</Text>
                          </View>
                          <View style={styles.metricMiniTile}>
                            <Text style={styles.metricMiniLabel}>Active Streak</Text>
                            <Text style={{ fontSize: 18, fontWeight: '800', color: '#B45309', marginTop: 2 }}>
                              {streakDays}d 🔥
                            </Text>
                            <Text style={styles.metricMiniCount}>{disciplineDoneCount}/{allDisciplineItems.length} today</Text>
                          </View>
                        </View>

                        <View style={styles.chartContainer}>
                          <Text style={styles.chartCaption}>Last 7 Days Consistency (%)</Text>
                          <View style={styles.barsRow}>
                            {last7Days.map((day) => {
                              const barH = day.pct > 0 ? Math.max(16, Math.round((day.pct / 100) * 72)) : 8;
                              return (
                                <View key={day.key} style={styles.barCol}>
                                  <Text style={[styles.barValueText, day.isToday && { color: '#0F766E', fontWeight: '800' }]}>
                                    {day.pct}%
                                  </Text>
                                  <View
                                    style={[
                                      styles.barFill,
                                      {
                                        width: 24,
                                        height: barH,
                                        backgroundColor: day.isToday ? '#0F766E' : '#CCFBF1',
                                        borderColor: day.isToday ? '#0F766E' : '#99F6E4',
                                      },
                                    ]}
                                  />
                                  <Text style={[styles.barLabel, day.isToday && { color: '#0F766E', fontWeight: '800' }]}>
                                    {day.label}
                                  </Text>
                                </View>
                              );
                            })}
                          </View>
                        </View>

                        <View style={[styles.milestoneStrip, { backgroundColor: pendingHabits.length === 0 ? '#ECFDF5' : '#FFFBEB', borderColor: pendingHabits.length === 0 ? '#A7F3D0' : '#FDE68A' }]}>
                          <Text style={[styles.milestoneText, { color: pendingHabits.length === 0 ? '#065F46' : '#92400E' }]}>
                            {pendingHabits.length === 0
                              ? '🎉 All daily discipline habits completed today!'
                              : `💡 Pending today: ${pendingHabits.join(', ')}`}
                          </Text>
                        </View>
                      </>
                    );
                  })()}
                </View>
              </>
            )}
          </>
        )}

        {/* All 11 Modules (Tap to mark practiced for real-time Progress Tracker) */}
        {(activeTab === 'all' || activeTab === 'progress_tracker') && (
          <>
            <Text style={styles.sectionTitle}>
              {activeTab === 'progress_tracker' ? 'Tap Any Module to Log Practice (+10 Stars)' : '5. All 11 Parenting Modules'}
            </Text>
            {PARENTING_MODULES.map((m, idx) => {
              const modNum = idx + 1;
              const isPracticed = effectiveModuleIds.includes(modNum);
              return (
                <TouchableOpacity
                  key={idx}
                  style={[styles.moduleRow, isPracticed && { borderColor: '#0F766E', backgroundColor: '#F0FDFA' }]}
                  activeOpacity={0.8}
                  onPress={() => handleToggleModuleMastery(modNum)}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                    <Text style={styles.moduleTitle}>{m.title}</Text>
                    {modNum <= 10 && (
                      <CheckCircle2 size={17} color={isPracticed ? '#0F766E' : '#CBD5E1'} />
                    )}
                  </View>
                  <Text style={styles.moduleTopic}>{m.topic}</Text>
                </TouchableOpacity>
              );
            })}
          </>
        )}

        {/* Step 8: Expert Support Q&A (Ticket Raise -> Admin Accept -> Live Chat & AstroBaby Expert No.) */}
        {(activeTab === 'all' || activeTab === 'expert_qa') && (
          <>
            <Text style={styles.sectionTitle}>
              {activeTab === 'expert_qa' ? 'Expert Support Q&A' : '6. Connect With Child Development Expert'}
            </Text>
            <View style={styles.card}>
              {!expertTicket || expertTicket.status === 'resolved' ? (
                <>
                  <Text style={{ fontSize: 12, color: '#475569', lineHeight: 17 }}>
                    Raise a support ticket for our child development team. Once accepted from the Admin Panel, live chat and our AstroBaby Expert number will unlock.
                  </Text>
                  <TextInput
                    style={[styles.input, { minHeight: 72, textAlignVertical: 'top' }]}
                    multiline
                    placeholder="Describe your parenting question or concern..."
                    placeholderTextColor="#9CA3AF"
                    value={question}
                    onChangeText={setQuestion}
                  />
                  <TouchableOpacity
                    style={[styles.completeBtn, submittingTicket && { opacity: 0.7 }]}
                    onPress={handleAskExpert}
                    disabled={submittingTicket}
                  >
                    <MessageCircle size={18} color="#FFFFFF" />
                    <Text style={styles.completeBtnText}>
                      {submittingTicket ? 'Raising Ticket...' : 'Raise Expert Support Ticket'}
                    </Text>
                  </TouchableOpacity>
                </>
              ) : expertTicket.status === 'open' ? (
                <>
                  <View style={{ backgroundColor: '#FFFBEB', borderWidth: 1, borderColor: '#FDE68A', borderRadius: 12, padding: 12, gap: 6 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                      <Text style={{ fontSize: 12.5, fontWeight: '800', color: '#92400E' }}>
                        🎫 Ticket Raised • Waiting for Acceptance
                      </Text>
                      <TouchableOpacity
                        onPress={fetchExpertTicket}
                        style={{ flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#FEF3C7', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 999 }}
                      >
                        <RefreshCw size={12} color="#92400E" />
                        <Text style={{ fontSize: 10.5, fontWeight: '700', color: '#92400E' }}>Refresh</Text>
                      </TouchableOpacity>
                    </View>
                    <Text style={{ fontSize: 11.5, color: '#78350F', lineHeight: 16 }}>
                      Once an AstroBaby support specialist accepts your ticket from the Admin Panel, you can chat here or call our AstroBaby Expert number directly.
                    </Text>
                    <Text style={{ fontSize: 11, fontWeight: '700', color: '#64748B' }}>
                      Your Question: &ldquo;{expertTicket.messages?.[0]?.text || 'Submitted'}&rdquo;
                    </Text>
                  </View>
                </>
              ) : (
                <>
                  {/* Accepted: Show AstroBaby Expert Number + Live Chat */}
                  <View style={{ backgroundColor: '#ECFDF5', borderWidth: 1, borderColor: '#A7F3D0', borderRadius: 12, padding: 12, gap: 8 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                      <Text style={{ fontSize: 12.5, fontWeight: '800', color: '#065F46' }}>
                        ✅ Accepted by {expertTicket.assignedAdmin || 'AstroBaby Support'}
                      </Text>
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#FFFFFF', padding: 10, borderRadius: 10, borderWidth: 1, borderColor: '#D1FAE5' }}>
                      <View>
                        <Text style={{ fontSize: 10.5, fontWeight: '700', color: '#64748B' }}>AstroBaby Expert Helpline</Text>
                        <Text style={{ fontSize: 13.5, fontWeight: '800', color: '#0F766E' }}>
                          {expertTicket.expertPhone || '+91 98100 00108'}
                        </Text>
                      </View>
                      <TouchableOpacity
                        style={{ flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: '#0F766E', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999 }}
                        onPress={() => Linking.openURL(`tel:${(expertTicket.expertPhone || '+919810000108').replace(/\s+/g, '')}`)}
                      >
                        <PhoneCall size={14} color="#FFFFFF" />
                        <Text style={{ fontSize: 11.5, fontWeight: '800', color: '#FFFFFF' }}>Call Expert</Text>
                      </TouchableOpacity>
                    </View>
                  </View>

                  <View style={{ gap: 8 }}>
                    {(expertTicket.messages || []).map((m: any, idx: number) => {
                      const isAdmin = m.sender === 'admin';
                      return (
                        <View
                          key={m.id || idx}
                          style={{
                            alignSelf: isAdmin ? 'flex-start' : 'flex-end',
                            backgroundColor: isAdmin ? '#F0FDFA' : '#0F766E',
                            borderWidth: isAdmin ? 1 : 0,
                            borderColor: '#99F6E4',
                            borderRadius: 12,
                            paddingHorizontal: 12,
                            paddingVertical: 8,
                            maxWidth: '88%',
                          }}
                        >
                          <Text style={{ fontSize: 10, fontWeight: '700', color: isAdmin ? '#0F766E' : '#CCFBF1', marginBottom: 2 }}>
                            {m.senderName || (isAdmin ? 'AstroBaby Expert' : 'You')}
                          </Text>
                          <Text style={{ fontSize: 12.5, color: isAdmin ? '#0F172A' : '#FFFFFF', lineHeight: 17 }}>
                            {m.text}
                          </Text>
                        </View>
                      );
                    })}
                  </View>

                  <View style={{ flexDirection: 'row', gap: 8, marginTop: 4 }}>
                    <TextInput
                      style={[styles.input, { flex: 1 }]}
                      placeholder="Reply to AstroBaby Expert..."
                      placeholderTextColor="#9CA3AF"
                      value={chatReply}
                      onChangeText={setChatReply}
                    />
                    <TouchableOpacity
                      style={[styles.askBtn, { backgroundColor: '#0F766E', opacity: sendingReply ? 0.6 : 1 }]}
                      onPress={handleSendExpertReply}
                      disabled={sendingReply}
                    >
                      <MessageCircle size={18} color="#FFFFFF" />
                    </TouchableOpacity>
                  </View>
                </>
              )}
            </View>
          </>
        )}

        {!isSubscribed && (
          <TouchableOpacity
            style={styles.ctaBtn}
            onPress={() => navigation.navigate('Course', { courseId: 'parenting' })}
          >
            <Text style={styles.ctaBtnText}>Enroll in Parenting Programme (₹30,000)</Text>
          </TouchableOpacity>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#FFFFFF' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    gap: 10,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#F0FDFA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { fontSize: 18, fontWeight: '800', color: '#0F172A' },
  headerSub: { fontSize: 11, color: '#64748B' },
  enrollPill: {
    backgroundColor: '#0F766E',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  enrollPillText: { color: '#FFFFFF', fontWeight: '800', fontSize: 12 },
  tabBarWrapper: {
    height: 54,
    flexShrink: 0,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    justifyContent: 'center',
  },
  tabBarContent: {
    paddingHorizontal: 16,
    alignItems: 'center',
    gap: 8,
  },
  tabPill: {
    height: 36,
    paddingHorizontal: 14,
    borderRadius: 999,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  tabPillActive: {
    backgroundColor: '#0F766E',
    borderColor: '#0F766E',
  },
  tabPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#475569',
  },
  tabPillTextActive: {
    color: '#FFFFFF',
  },
  scrollContent: { padding: 16 },
  sectionTitle: { fontSize: 15, fontWeight: '800', color: '#0F172A', marginBottom: 10, marginTop: 8 },
  ageRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  ageCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    borderRadius: 14,
    padding: 10,
  },
  ageCardActive: { borderColor: '#0F766E', backgroundColor: '#F0FDFA' },
  ageLabel: { fontSize: 13, fontWeight: '800', color: '#1E293B' },
  ageLabelActive: { color: '#0F766E' },
  ageSub: { fontSize: 10, color: '#64748B', marginTop: 2 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 10,
    marginBottom: 12,
  },
  goalText: { fontSize: 12, fontWeight: '700', color: '#0F766E' },
  stepsText: { fontSize: 13, color: '#374151', lineHeight: 20 },
  completeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#0F766E',
    borderRadius: 12,
    paddingVertical: 12,
  },
  completeBtnDone: { backgroundColor: '#059669' },
  completeBtnText: { color: '#FFFFFF', fontWeight: '800', fontSize: 13 },
  trackerCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 14,
    gap: 14,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 1,
  },
  starHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  starTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  sitaraIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FEF3C7',
    borderWidth: 1,
    borderColor: '#FDE68A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  starCount: { fontSize: 18, fontWeight: '900', color: '#0F172A' },
  starLevelSub: { fontSize: 11.5, fontWeight: '600', color: '#64748B', marginTop: 1 },
  streakPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FFFBEB',
    borderWidth: 1,
    borderColor: '#FDE68A',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  streakPillText: { fontSize: 11.5, fontWeight: '800', color: '#92400E' },
  metricsSplitRow: {
    flexDirection: 'row',
    gap: 10,
  },
  metricMiniTile: {
    flex: 1,
    backgroundColor: '#FAF9F6',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 10,
    gap: 5,
  },
  metricMiniTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  metricMiniLabel: { fontSize: 11.5, fontWeight: '800', color: '#0F172A' },
  metricMiniPct: { fontSize: 12, fontWeight: '800', color: '#0F766E' },
  metricMiniCount: { fontSize: 11, color: '#64748B', fontWeight: '500' },
  metricTrack: {
    height: 6,
    backgroundColor: '#E2E8F0',
    borderRadius: 3,
    overflow: 'hidden',
    marginTop: 2,
  },
  metricFill: { height: '100%', borderRadius: 3 },
  chartContainer: {
    backgroundColor: '#FAF9F6',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 12,
  },
  chartCaption: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#475569',
    marginBottom: 8,
  },
  barsRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-around',
    height: 110,
    paddingTop: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    paddingBottom: 6,
  },
  barCol: { alignItems: 'center', gap: 5 },
  barValueText: { fontSize: 10.5, fontWeight: '700', color: '#64748B' },
  barFill: { width: 28, borderTopLeftRadius: 8, borderTopRightRadius: 8, borderWidth: 1 },
  barLabel: { fontSize: 11, fontWeight: '600', color: '#64748B' },
  milestoneStrip: {
    backgroundColor: '#F0FDFA',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#CCFBF1',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  milestoneText: { fontSize: 11.5, fontWeight: '600', color: '#0F766E', textAlign: 'center' },
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 4 },
  checkText: { fontSize: 13, color: '#374151', fontWeight: '600' },
  checkTextDone: { color: '#065F46', fontWeight: '700' },
  moduleRow: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginBottom: 8,
  },
  moduleTitle: { fontSize: 13, fontWeight: '800', color: '#111827' },
  moduleTopic: { fontSize: 12, color: '#6B7280', marginTop: 2 },
  input: {
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    color: '#111827',
  },
  askBtn: {
    backgroundColor: '#7C3AED',
    borderRadius: 12,
    paddingHorizontal: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  qaItem: { backgroundColor: '#F9FAFB', borderRadius: 10, padding: 10, gap: 4 },
  qaQ: { fontSize: 12, fontWeight: '700', color: '#1F2937' },
  qaA: { fontSize: 12, color: '#059669', lineHeight: 17 },
  ctaBtn: {
    backgroundColor: '#0F766E',
    borderRadius: 14,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 6,
  },
  ctaBtnText: { color: '#FFFFFF', fontWeight: '800', fontSize: 15 },
});
