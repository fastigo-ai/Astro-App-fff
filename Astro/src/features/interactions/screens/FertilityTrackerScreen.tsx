import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  Alert,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation, useFocusEffect } from '@react-navigation/native';

const getLocalDateKey = (d: Date = new Date()): string => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

const parseLocalDateKey = (key: string): Date => {
  const [y, m, d] = key.split('-').map(Number);
  if (!y || !m || !d) return new Date();
  return new Date(y, m - 1, d);
};
import { useTranslation } from 'react-i18next';
import DateTimePicker from '@react-native-community/datetimepicker';
import { api } from '~/shared/api';
import {
  ArrowLeft,
  Sparkles,
  Heart,
  Crown,
  ChevronRight,
  ChevronLeft,
  CheckCircle2,
  Edit3,
  Plus,
  Minus,
  Baby,
  Thermometer,
} from 'lucide-react-native';
import { useAuthStore } from '~/store/useAuthStore';
import { FertilityCycleWheel } from '../components/FertilityCycleWheel';

interface DailyFertilityLog {
  date: string;
  flow: string;
  opkResult: string;
  cervicalMucus: string;
  bbtTemp: string;
  intimacy: boolean;
  symptoms: string[];
}

const SYMPTOM_OPTIONS = [
  { id: 'cramps', en: 'Cramps', hi: 'ऐंठन' },
  { id: 'bloating', en: 'Bloating', hi: 'सूजन' },
  { id: 'calm', en: 'Calm', hi: 'शांत मन' },
  { id: 'energy', en: 'High Energy', hi: 'ऊर्जावान' },
  { id: 'backache', en: 'Backache', hi: 'कमर दर्द' },
];

export const FertilityTrackerScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const scrollViewRef = useRef<ScrollView>(null);
  const [logSectionY, setLogSectionY] = useState<number>(0);
  const { i18n } = useTranslation();
  const isHindi = i18n.language?.startsWith('hi');

  const user = useAuthStore((state) => state.user);
  const journeyData = useAuthStore((state) => state.journeyData);
  const isProgramSubscribed = useAuthStore((state) => state.isProgramSubscribed);
  const activeSubscriptions = useAuthStore((state) => state.activeSubscriptions);
  const fetchSubscriptionStatus = useAuthStore((state) => state.fetchSubscriptionStatus);

  useFocusEffect(
    React.useCallback(() => {
      fetchSubscriptionStatus().catch(() => {});
    }, [fetchSubscriptionStatus])
  );

  const isBeejSanskarSubscribed =
    isProgramSubscribed('garbhadhaan') ||
    isProgramSubscribed('garbhdhaan_sanskar') ||
    isProgramSubscribed('beej_sanskar') ||
    !!activeSubscriptions['garbhadhaan'] ||
    !!activeSubscriptions['garbhdhaan_sanskar'] ||
    !!activeSubscriptions['beej_sanskar'];

  const [demoOverride, setDemoOverride] = useState(false);
  const isUnlocked = isBeejSanskarSubscribed || (__DEV__ && demoOverride);

  const [cycleLength, setCycleLength] = useState(28);
  const [periodLength, setPeriodLength] = useState(5);
  const [lmpDate, setLmpDate] = useState<Date>(() => {
    const raw = journeyData?.lmp_date || user?.lmp_date;
    if (raw) {
      const parsed = new Date(raw);
      if (!isNaN(parsed.getTime())) return parsed;
    }
    return new Date();
  });
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showLogDatePicker, setShowLogDatePicker] = useState(false);

  // Monthly calendar & daily log state
  const todayKey = getLocalDateKey(new Date());
  const yesterdayKey = getLocalDateKey(new Date(Date.now() - 86400000));
  const twoDaysAgoKey = getLocalDateKey(new Date(Date.now() - 2 * 86400000));
  const [calMonthDate, setCalMonthDate] = useState<Date>(
    () => new Date(new Date().getFullYear(), new Date().getMonth(), 1)
  );
  const [selectedDateKey, setSelectedDateKey] = useState<string>(todayKey);
  const [dailyLogs, setDailyLogs] = useState<Record<string, DailyFertilityLog>>({});

  // Editable daily log fields for selectedDateKey
  const [flow, setFlow] = useState<string>('none');
  const [opkResult, setOpkResult] = useState<string>('none');
  const [cervicalMucus, setCervicalMucus] = useState<string>('none');
  const [bbtTemp, setBbtTemp] = useState<string>('');
  const [intimacy, setIntimacy] = useState<boolean>(false);
  const [symptoms, setSymptoms] = useState<string[]>([]);
  const [savingLog, setSavingLog] = useState(false);
  const [serverFertilityScore, setServerFertilityScore] = useState<number | null>(null);
  const [serverCurrentPhase, setServerCurrentPhase] = useState<string | null>(null);
  const [serverIsOvulating, setServerIsOvulating] = useState<boolean>(false);
  const [countdownStr, setCountdownStr] = useState<string>('00 : 00 : 00');

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      const midnight = new Date(now);
      midnight.setHours(24, 0, 0, 0);
      const diff = Math.max(0, Math.floor((midnight.getTime() - now.getTime()) / 1000));
      const h = String(Math.floor(diff / 3600)).padStart(2, '0');
      const m = String(Math.floor((diff % 3600) / 60)).padStart(2, '0');
      const s = String(diff % 60).padStart(2, '0');
      setCountdownStr(`${h} : ${m} : ${s}`);
    };
    updateClock();
    const timer = setInterval(updateClock, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const cacheKey = `@astrobaby_fertility_${user?.phone || 'guest'}`;
    AsyncStorage.getItem(cacheKey)
      .then((raw) => {
        if (!raw) return;
        const cached = JSON.parse(raw);
        if (cached.lmpDate) {
          const parsed = new Date(cached.lmpDate);
          if (!isNaN(parsed.getTime())) setLmpDate(parsed);
        }
        if (cached.cycleLength) setCycleLength(Number(cached.cycleLength) || 28);
        if (cached.periodLength) setPeriodLength(Number(cached.periodLength) || 5);
        if (cached.dailyLogs) setDailyLogs(cached.dailyLogs);
      })
      .catch(() => {});

    if (!user?.phone) return;
    api
      .get('/api/v1/mom/fertility', { params: { phone: user.phone } })
      .then((res) => {
        if (res?.data?.success && res.data.data) {
          const d = res.data.data;
          if (d.lmpDate) {
            const parsed = new Date(d.lmpDate);
            if (!isNaN(parsed.getTime())) setLmpDate(parsed);
          }
          if (d.cycleLength) setCycleLength(Number(d.cycleLength) || 28);
          if (d.periodLength) setPeriodLength(Number(d.periodLength) || 5);
          if (d.dailyLogs) setDailyLogs(d.dailyLogs);
          if (typeof d.fertilityScore === 'number') setServerFertilityScore(d.fertilityScore);
          if (d.currentPhase) setServerCurrentPhase(d.currentPhase);
          if (typeof d.isOvulating === 'boolean') setServerIsOvulating(d.isOvulating);
          AsyncStorage.setItem(cacheKey, JSON.stringify(d)).catch(() => {});
        }
      })
      .catch(() => {});
  }, [user?.phone]);

  // Populate log editor when selectedDateKey or dailyLogs changes
  useEffect(() => {
    const existing = dailyLogs[selectedDateKey];
    setFlow(existing?.flow || 'none');
    setOpkResult(existing?.opkResult || 'none');
    setCervicalMucus(existing?.cervicalMucus || 'none');
    setBbtTemp(existing?.bbtTemp || '');
    setIntimacy(Boolean(existing?.intimacy));
    setSymptoms(Array.isArray(existing?.symptoms) ? existing.symptoms : []);
  }, [selectedDateKey, dailyLogs]);

  // Biological cycle calculations
  const diffDays = Math.max(
    0,
    Math.floor((Date.now() - lmpDate.getTime()) / (24 * 60 * 60 * 1000))
  );
  const currentCycleDay = Math.max(1, (diffDays % cycleLength) + 1);
  const ovulationDay = Math.max(10, cycleLength - 14);
  const fertileStartDay = Math.max(6, ovulationDay - 4);
  const fertileEndDay = ovulationDay + 1;

  // Dynamic Fertility Score (0-100%, like Ovia)
  const todayLog = dailyLogs[todayKey];
  const fertilityScore = useMemo(() => {
    let base = 15;
    if (currentCycleDay <= periodLength) base = 10;
    else if (currentCycleDay < fertileStartDay) base = 35;
    else if (currentCycleDay === ovulationDay) base = 92;
    else if (currentCycleDay >= fertileStartDay && currentCycleDay <= fertileEndDay)
      base = 80;
    else base = 22;

    if (todayLog?.opkResult === 'peak') base = Math.max(base, 96);
    else if (todayLog?.opkResult === 'high') base = Math.min(95, base + 12);
    if (todayLog?.cervicalMucus === 'eggwhite') base = Math.min(98, base + 10);
    return Math.min(100, Math.max(5, base));
  }, [currentCycleDay, periodLength, fertileStartDay, ovulationDay, fertileEndDay, todayLog]);

  const phaseInfo = useMemo(() => {
    const lateStart = Math.max(fertileEndDay + 2, cycleLength - 4);
    if (serverCurrentPhase === 'MENSTRUAL_PHASE' || (!serverCurrentPhase && currentCycleDay <= periodLength)) {
      return {
        name: isHindi ? 'मासिक धर्म चरण' : 'Menstrual Phase',
        chance: isHindi ? 'कम' : 'Low',
        badgeBg: '#FEE2E2',
        color: '#B91C1C',
        desc: isHindi
          ? 'विश्राम, गुनगुना पानी और बीज शुद्धि आहार का समय।'
          : 'Rest, warm hydration, and gentle cycle reset.',
      };
    }
    if (serverCurrentPhase === 'FOLLICULAR_PHASE' || (!serverCurrentPhase && currentCycleDay < fertileStartDay)) {
      return {
        name: isHindi ? 'फॉलिक्युलर चरण' : 'Follicular Phase',
        chance: isHindi ? 'मध्यम' : 'Moderate',
        badgeBg: '#FEF3C7',
        color: '#B45309',
        desc: isHindi
          ? 'डिंब परिपक्व हो रहे हैं। भीगे बादाम व योग लाभकारी हैं।'
          : 'Follicles are maturing. Great time for Ojas foods & pelvic yoga.',
      };
    }
    if (serverCurrentPhase === 'OVULATION_PHASE' || (!serverCurrentPhase && currentCycleDay <= fertileEndDay)) {
      return {
        name: isHindi ? 'ओव्यूलेशन • उत्तम समय' : 'Ovulation Phase (Peak)',
        chance: isHindi ? 'उच्चतम' : 'Peak',
        badgeBg: '#DCFCE7',
        color: '#047857',
        desc: isHindi
          ? 'गर्भधारण की सर्वाधिक संभावना। शांत मन और सकारात्मक भाव रखें।'
          : 'Prime conception window. Stay relaxed, rested, and positive.',
      };
    }
    if (serverCurrentPhase === 'LATE_LUTEAL_PHASE' || (!serverCurrentPhase && currentCycleDay >= lateStart)) {
      return {
        name: isHindi ? 'उत्तर ल्यूटियल चरण' : 'Late Luteal Phase',
        chance: isHindi ? 'कम' : 'Very Low',
        badgeBg: '#F3F4F6',
        color: '#4B5563',
        desc: isHindi
          ? 'शांत श्वास, हल्का सात्विक भोजन व पर्याप्त नींद लें।'
          : 'Calm pre-cycle balance. Unwind early and rest well.',
      };
    }
    return {
      name: isHindi ? 'ल्यूटियल व आरोपण चरण' : 'Luteal & Implantation',
      chance: isHindi ? 'सामान्य' : 'Low',
      badgeBg: '#F3F4F6',
      color: '#374151',
      desc: isHindi
        ? 'गर्म सात्विक भोजन व 8 घंटे की गहरी नींद लें।'
        : 'Support implantation with warm meals and restful sleep.',
    };
  }, [serverCurrentPhase, currentCycleDay, periodLength, fertileStartDay, fertileEndDay, cycleLength, isHindi]);

  const saveCycleSettings = (nextLmp: Date, nextCycleLen: number, nextPeriodLen: number) => {
    if (!user?.phone) return;
    api
      .post('/api/v1/mom/fertility', {
        phone: user.phone,
        lmpDate: nextLmp.toISOString(),
        cycleLength: nextCycleLen,
        periodLength: nextPeriodLen,
      })
      .catch(() => {});
  };

  const handleDateChange = (_event: any, selectedDate?: Date) => {
    setShowDatePicker(Platform.OS === 'ios');
    if (selectedDate) {
      setLmpDate(selectedDate);
      saveCycleSettings(selectedDate, cycleLength, periodLength);
    }
  };

  const adjustCycleLength = (delta: number) => {
    const next = Math.min(45, Math.max(20, cycleLength + delta));
    setCycleLength(next);
    saveCycleSettings(lmpDate, next, periodLength);
  };

  const adjustPeriodLength = (delta: number) => {
    const next = Math.min(8, Math.max(2, periodLength + delta));
    setPeriodLength(next);
    saveCycleSettings(lmpDate, cycleLength, next);
  };

  const handleSaveDailyLog = async () => {
    setSavingLog(true);
    const payload: DailyFertilityLog = {
      date: selectedDateKey,
      flow,
      opkResult,
      cervicalMucus,
      bbtTemp: bbtTemp.trim(),
      intimacy,
      symptoms,
    };
    const nextLogs = { ...dailyLogs, [selectedDateKey]: payload };
    setDailyLogs(nextLogs);
    const cacheKey = `@astrobaby_fertility_${user?.phone || 'guest'}`;
    AsyncStorage.setItem(
      cacheKey,
      JSON.stringify({ lmpDate: lmpDate.toISOString(), cycleLength, periodLength, dailyLogs: nextLogs })
    ).catch(() => {});
    try {
      if (user?.phone) {
        const res = await api.post('/api/v1/mom/fertility/log', {
          phone: user.phone,
          ...payload,
        });
        if (res?.data?.data?.dailyLogs) {
          setDailyLogs(res.data.data.dailyLogs);
          AsyncStorage.setItem(
            cacheKey,
            JSON.stringify({
              lmpDate: lmpDate.toISOString(),
              cycleLength,
              periodLength,
              dailyLogs: res.data.data.dailyLogs,
            })
          ).catch(() => {});
        }
      }
      Alert.alert(
        isHindi ? 'दैनिक लॉग सुरक्षित ✓' : 'Daily Log Saved ✓',
        isHindi
          ? `${selectedDateKey} का आपका फर्टिलिटी डेटा सुरक्षित हो गया है।`
          : `Your fertility & symptom log for ${selectedDateKey} has been saved.`
      );
    } catch {
      Alert.alert('Saved Locally', 'Will sync when online.');
    } finally {
      setSavingLog(false);
    }
  };

  // Next Period / Ovulation / Fertile dates
  const nextPeriodDate = new Date(
    lmpDate.getTime() + (cycleLength - currentCycleDay + 1 + diffDays) * 86400000
  );
  const ovulationDate = new Date(
    Date.now() + (ovulationDay - currentCycleDay) * 86400000
  );
  const fertileStart = new Date(
    Date.now() + (fertileStartDay - currentCycleDay) * 86400000
  );
  const fertileEnd = new Date(
    Date.now() + (fertileEndDay - currentCycleDay) * 86400000
  );

  const formatDate = (d: Date) =>
    d.toLocaleDateString(isHindi ? 'hi-IN' : 'en-US', {
      month: 'short',
      day: 'numeric',
    });

  // Build monthly calendar cells
  const calendarDays = useMemo(() => {
    const year = calMonthDate.getFullYear();
    const month = calMonthDate.getMonth();
    const firstWeekday = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells: ({ day: number; key: string; type: 'period' | 'fertile' | 'ovulation' | 'normal' } | null)[] = [];
    for (let i = 0; i < firstWeekday; i++) cells.push(null);

    const lmpMidnight = new Date(lmpDate.getFullYear(), lmpDate.getMonth(), lmpDate.getDate()).getTime();
    for (let d = 1; d <= daysInMonth; d++) {
      const cellDate = new Date(year, month, d);
      const key = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const delta = Math.floor((cellDate.getTime() - lmpMidnight) / 86400000);
      const cycDay = ((delta % cycleLength) + cycleLength) % cycleLength + 1;
      let type: 'period' | 'fertile' | 'ovulation' | 'normal' = 'normal';
      if (cycDay <= periodLength) type = 'period';
      else if (cycDay === ovulationDay) type = 'ovulation';
      else if (cycDay >= fertileStartDay && cycDay <= fertileEndDay) type = 'fertile';
      cells.push({ day: d, key, type });
    }
    return cells;
  }, [calMonthDate, lmpDate, cycleLength, periodLength, ovulationDay, fertileStartDay, fertileEndDay]);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      {/* Header */}
      <View style={styles.headerBar}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation.goBack()}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
        >
          <ArrowLeft size={22} color="#1F2937" />
        </TouchableOpacity>
        <View style={styles.headerTitleBox}>
          <Text style={styles.headerTitle}>
            {isHindi ? 'फर्टिलिटी व ओव्यूलेशन ट्रैकर' : 'Fertility & Ovulation Tracker'}
          </Text>
          <Text style={styles.headerSubtitle}>
            {isHindi ? 'चक्र कैलेंडर, स्कोर व दैनिक लॉग' : 'Cycle Calendar, Daily Score & Symptom Log'}
          </Text>
        </View>
        {isUnlocked && (
          <TouchableOpacity
            style={styles.editLmpBtn}
            onPress={() => setShowDatePicker(true)}
            activeOpacity={0.8}
          >
            <Edit3 size={13} color="#B45309" />
            <Text style={styles.editLmpText}>{isHindi ? 'LMP बदलें' : 'Edit LMP'}</Text>
          </TouchableOpacity>
        )}
      </View>

      <ScrollView ref={scrollViewRef} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {!isUnlocked && (
          <View style={styles.lockedPaywallCard}>
            <View style={styles.lockCrownWrap}>
              <Crown size={26} color="#D97706" />
            </View>
            <Text style={styles.lockedHeading}>
              {isHindi ? 'बीज संस्कार विशेष सुविधा 🌸' : 'Beej Sanskar Fertility Tracker'}
            </Text>
            <Text style={styles.lockedSubtext}>
              {isHindi
                ? 'अपना ओव्यूलेशन कैलेंडर, फर्टिलिटी स्कोर और दैनिक लक्षण लॉग ट्रैक करें।'
                : 'Track your fertile window, daily conception score, OPK tests, and symptoms.'}
            </Text>
            <TouchableOpacity
              style={styles.unlockCourseBtn}
              onPress={() => {
                const parent = navigation.getParent();
                (parent || navigation).navigate('Course', {
                  courseId: 'beej_sanskar',
                  initialTab: 'pricing',
                });
              }}
            >
              <Sparkles size={16} color="#FFFFFF" />
              <Text style={styles.unlockCourseBtnText}>
                {isHindi ? 'बीज संस्कार अनलॉक करें →' : 'Unlock Beej Sanskar →'}
              </Text>
            </TouchableOpacity>
            {__DEV__ && (
              <TouchableOpacity style={styles.previewDemoBtn} onPress={() => setDemoOverride(true)}>
                <Text style={styles.previewDemoBtnText}>
                  {isHindi ? 'डेमो प्रीव्यू देखें' : 'Try Interactive Preview'}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        {/* Gated Interactive Fertility Content */}
        <View pointerEvents={isUnlocked ? 'auto' : 'none'}>
        {/* 0. Quick Cycle Setup Bar (Always visible & effortless to edit) */}
        <View style={[styles.quickSetupCard, !isUnlocked && styles.blurredCard]}>
          <TouchableOpacity
            style={styles.lmpQuickBtn}
            onPress={() => setShowDatePicker(true)}
            activeOpacity={0.8}
          >
            <View>
              <Text style={styles.quickSetupLbl}>
                {isHindi ? 'अंतिम मासिक तिथि (LMP)' : 'Last Period Date (LMP)'}
              </Text>
              <Text style={styles.quickSetupVal}>
                📅 {formatDate(lmpDate)} {isHindi ? '• बदलने के लिए टैप करें' : '• Tap to change'}
              </Text>
            </View>
            <Edit3 size={16} color="#B45309" />
          </TouchableOpacity>

          <View style={styles.quickSteppersRow}>
            <View style={styles.settingItemBox}>
              <Text style={styles.settingLbl}>{isHindi ? 'चक्र अवधि' : 'Cycle Length'}</Text>
              <View style={styles.stepperRow}>
                <TouchableOpacity style={styles.stepBtn} onPress={() => adjustCycleLength(-1)}>
                  <Minus size={14} color="#1F2937" />
                </TouchableOpacity>
                <Text style={styles.stepVal}>{cycleLength}d</Text>
                <TouchableOpacity style={styles.stepBtn} onPress={() => adjustCycleLength(1)}>
                  <Plus size={14} color="#1F2937" />
                </TouchableOpacity>
              </View>
            </View>
            <View style={styles.settingDivider} />
            <View style={styles.settingItemBox}>
              <Text style={styles.settingLbl}>{isHindi ? 'मासिक दिन' : 'Period Days'}</Text>
              <View style={styles.stepperRow}>
                <TouchableOpacity style={styles.stepBtn} onPress={() => adjustPeriodLength(-1)}>
                  <Minus size={14} color="#1F2937" />
                </TouchableOpacity>
                <Text style={styles.stepVal}>{periodLength}d</Text>
                <TouchableOpacity style={styles.stepBtn} onPress={() => adjustPeriodLength(1)}>
                  <Plus size={14} color="#1F2937" />
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>

        {/* 1. Reference-Style Circular Cycle Wheel + 3 Summary Cards + Day Tip Card */}
        <View style={[styles.wheelHeroCard, !isUnlocked && styles.blurredCard]}>
          <View style={styles.wheelHeroTop}>
            <View>
              <Text style={styles.wheelHeroTitle}>
                {isHindi ? 'फर्टिलिटी ट्रैकर' : 'Fertility Tracker'}
              </Text>
              <Text style={styles.wheelHeroSub}>
                {isHindi ? 'आज गर्भधारण की संभावना जानें' : 'Know Your Conception Chances Today'}
              </Text>
            </View>
            {isUnlocked && (
              <TouchableOpacity
                style={styles.wheelEditLmpPill}
                onPress={() => setShowDatePicker(true)}
                activeOpacity={0.8}
              >
                <Edit3 size={12} color="#86EFAC" />
                <Text style={styles.wheelEditLmpTxt}>
                  {isHindi ? `LMP: ${formatDate(lmpDate)}` : `LMP: ${formatDate(lmpDate)}`}
                </Text>
              </TouchableOpacity>
            )}
          </View>

          <FertilityCycleWheel
            cycleLength={cycleLength}
            periodLength={periodLength}
            fertileStartDay={fertileStartDay}
            fertileEndDay={fertileEndDay}
            lateLutealStartDay={Math.max(fertileEndDay + 2, cycleLength - 4)}
            currentCycleDay={currentCycleDay}
            currentPhase={
              serverCurrentPhase ||
              (currentCycleDay <= periodLength
                ? 'MENSTRUAL_PHASE'
                : currentCycleDay < fertileStartDay
                ? 'FOLLICULAR_PHASE'
                : currentCycleDay <= fertileEndDay
                ? 'OVULATION_PHASE'
                : currentCycleDay >= Math.max(fertileEndDay + 2, cycleLength - 4)
                ? 'LATE_LUTEAL_PHASE'
                : 'LUTEAL_PHASE')
            }
            phaseDisplayName={phaseInfo.name}
            conceptionChance={phaseInfo.chance}
            conceptionChanceColor={
              phaseInfo.chance === 'Peak' || phaseInfo.chance === 'उच्चतम'
                ? '#059669'
                : phaseInfo.chance === 'Moderate' || phaseInfo.chance === 'मध्यम'
                ? '#D97706'
                : '#DC2626'
            }
            isHindi={Boolean(isHindi)}
            onCenterInfoPress={() =>
              Alert.alert(
                phaseInfo.name,
                `${phaseInfo.desc}\n\n${isHindi ? 'आज का स्कोर' : 'Fertility Score'}: ${serverFertilityScore ?? fertilityScore}%`
              )
            }
          />

          {/* 3 Summary Cards (Next Period, Likely Ovulation, Most Fertile Period) */}
          <View style={styles.wheelSummaryRow}>
            <View style={styles.wheelSummaryBox}>
              <Text style={styles.wheelSummaryLbl}>
                {isHindi ? 'अगला मासिक\nअपेक्षित' : 'Next Period\nExpected On'}
              </Text>
              <Text style={styles.wheelSummaryVal}>{formatDate(nextPeriodDate)}</Text>
            </View>
            <View style={styles.wheelSummaryBox}>
              <Text style={styles.wheelSummaryLbl}>
                {isHindi ? 'संभावित\nओव्यूलेशन' : 'Likely\nOvulation Date'}
              </Text>
              <Text style={styles.wheelSummaryVal}>{formatDate(ovulationDate)}</Text>
            </View>
            <View style={styles.wheelSummaryBox}>
              <Text style={styles.wheelSummaryLbl}>
                {isHindi ? 'सर्वाधिक\nउर्वर समय' : 'Most Fertile\nPeriod'}
              </Text>
              <Text style={styles.wheelSummaryVal} numberOfLines={1}>
                {formatDate(fertileStart)} - {formatDate(fertileEnd)}
              </Text>
            </View>
          </View>

          {/* Bottom Day Tip Card matching Reference */}
          <View style={styles.dayTipCard}>
            <View style={styles.dayTipTopRow}>
              <View style={styles.dayBadgeGold}>
                <Text style={styles.dayBadgeGoldText}>
                  {isHindi ? `दिन ${currentCycleDay}` : `Day ${currentCycleDay}`}
                </Text>
              </View>
              <Text style={styles.nextTipCountdown}>
                {isHindi ? `अगला सुझाव: ${countdownStr}` : `Next Tip In: ${countdownStr} Hours`}
              </Text>
            </View>

            <View style={styles.phaseBannerBlue}>
              <Text style={styles.phaseBannerBlueText}>
                {isHindi
                  ? `आप ${phaseInfo.name} में हैं`
                  : `You Are In Your ${phaseInfo.name}`}
              </Text>
            </View>

            <Text style={styles.dayTipHeadline}>
              {isHindi ? 'स्वस्थ चक्र के लिए आज की सलाह' : 'Preparing for a Healthy Cycle'}
            </Text>
            <Text style={styles.dayTipBody}>{phaseInfo.desc}</Text>

            <TouchableOpacity
              style={styles.quickLogJumpBtn}
              onPress={() => {
                setSelectedDateKey(todayKey);
                scrollViewRef.current?.scrollTo({ y: Math.max(0, logSectionY - 12), animated: true });
              }}
              activeOpacity={0.85}
            >
              <Text style={styles.quickLogJumpText}>
                {isHindi ? '+ आज के लक्षण / OPK / तापमान दर्ज करें ↓' : '+ Log Today’s Symptoms, OPK & Temp ↓'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* 3. Color-Coded Monthly Cycle Calendar */}
        <View style={[styles.calendarCard, !isUnlocked && styles.blurredCard]}>
          <View style={styles.calHeader}>
            <TouchableOpacity
              style={styles.calNavBtn}
              onPress={() =>
                setCalMonthDate(
                  new Date(calMonthDate.getFullYear(), calMonthDate.getMonth() - 1, 1)
                )
              }
            >
              <ChevronLeft size={18} color="#1F2937" />
            </TouchableOpacity>
            <Text style={styles.calMonthTitle}>
              {calMonthDate.toLocaleDateString(isHindi ? 'hi-IN' : 'en-US', {
                month: 'long',
                year: 'numeric',
              })}
            </Text>
            <TouchableOpacity
              style={styles.calNavBtn}
              onPress={() =>
                setCalMonthDate(
                  new Date(calMonthDate.getFullYear(), calMonthDate.getMonth() + 1, 1)
                )
              }
            >
              <ChevronRight size={18} color="#1F2937" />
            </TouchableOpacity>
          </View>

          <View style={styles.weekRow}>
            {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((w, idx) => (
              <Text key={idx} style={styles.weekDayText}>
                {w}
              </Text>
            ))}
          </View>

          <View style={styles.daysGrid}>
            {calendarDays.map((cell, idx) => {
              if (!cell) return <View key={`empty_${idx}`} style={styles.dayCell} />;
              const isSelected = cell.key === selectedDateKey;
              const isToday = cell.key === todayKey;
              const hasLog = Boolean(dailyLogs[cell.key]);
              const cellBg =
                cell.type === 'ovulation'
                  ? '#DCFCE7'
                  : cell.type === 'fertile'
                  ? '#FEF3C7'
                  : cell.type === 'period'
                  ? '#FEE2E2'
                  : '#F9FAFB';
              const cellColor =
                cell.type === 'ovulation'
                  ? '#047857'
                  : cell.type === 'fertile'
                  ? '#B45309'
                  : cell.type === 'period'
                  ? '#B91C1C'
                  : '#1F2937';

              return (
                <TouchableOpacity
                  key={cell.key}
                  style={[
                    styles.dayCell,
                    { backgroundColor: cellBg },
                    isToday && styles.dayCellToday,
                    isSelected && styles.dayCellSelected,
                  ]}
                  onPress={() => {
                    setSelectedDateKey(cell.key);
                    scrollViewRef.current?.scrollTo({ y: Math.max(0, logSectionY - 12), animated: true });
                  }}
                >
                  <Text style={[styles.dayCellText, { color: cellColor }]}>{cell.day}</Text>
                  {hasLog && <View style={styles.logDot} />}
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={styles.legendRow}>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: '#FCA5A5' }]} />
              <Text style={styles.legendTxt}>{isHindi ? 'मासिक' : 'Period'}</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: '#FCD34D' }]} />
              <Text style={styles.legendTxt}>{isHindi ? 'उर्वर काल' : 'Fertile'}</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: '#34D399' }]} />
              <Text style={styles.legendTxt}>{isHindi ? 'ओव्यूलेशन' : 'Ovulation'}</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: '#D97706' }]} />
              <Text style={styles.legendTxt}>{isHindi ? 'लॉग' : 'Logged'}</Text>
            </View>
          </View>
        </View>

        {/* 4. Swift Course Tools Bar */}
        <View style={styles.swiftToolsRow}>
          <TouchableOpacity
            style={styles.swiftToolBtn}
            onPress={() => navigation.navigate('FertilityRecipes')}
          >
            <Text style={styles.swiftToolTxt}>🥗 {isHindi ? 'रेसिपी' : 'Recipes'}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.swiftToolBtn}
            onPress={() => navigation.navigate('ConceptionPoses')}
          >
            <Text style={styles.swiftToolTxt}>🧘‍♀️ {isHindi ? 'योगासन' : 'Poses'}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.swiftToolBtn}
            onPress={() => navigation.navigate('BeejDailyProgress')}
          >
            <Text style={styles.swiftToolTxt}>📊 {isHindi ? 'प्रगति' : 'Progress'}</Text>
          </TouchableOpacity>
        </View>

        {/* 5. Daily Fertility Log (Saved to Backend) */}
        <View
          onLayout={(e) => setLogSectionY(e.nativeEvent.layout.y)}
          style={[styles.logCard, !isUnlocked && styles.blurredCard]}
        >
          <View style={styles.logHeader}>
            <View style={styles.logHeaderRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.logTitle}>
                  {isHindi ? `दैनिक लॉग • ${selectedDateKey}` : `Daily Log • ${selectedDateKey}`}
                </Text>
                <Text style={styles.logSub}>
                  {selectedDateKey !== todayKey
                    ? isHindi
                      ? 'पिछले छूटे हुए दिन का डेटा भरें'
                      : 'Backfilling missed day log'
                    : isHindi
                    ? 'लक्षण, OPK व तापमान सहेजें'
                    : 'OPK, Cervical Fluid, BBT & Symptoms'}
                </Text>
              </View>
              <TouchableOpacity
                style={styles.pickPastDateBtn}
                onPress={() => setShowLogDatePicker(true)}
              >
                <Edit3 size={12} color="#B45309" />
                <Text style={styles.pickPastDateTxt}>
                  {isHindi ? 'तिथि चुनें' : 'Pick Date'}
                </Text>
              </TouchableOpacity>
            </View>

            {/* Quick Missed-Day Switcher Chips */}
            <View style={styles.quickDayChipsRow}>
              {[
                { key: twoDaysAgoKey, label: twoDaysAgoKey.slice(5) },
                { key: yesterdayKey, label: isHindi ? 'कल' : 'Yesterday' },
                { key: todayKey, label: isHindi ? 'आज' : 'Today' },
              ].map((dItem) => {
                const isSel = selectedDateKey === dItem.key;
                const isLogged = Boolean(dailyLogs[dItem.key]);
                return (
                  <TouchableOpacity
                    key={dItem.key}
                    style={[styles.quickDayChip, isSel && styles.quickDayChipActive]}
                    onPress={() => setSelectedDateKey(dItem.key)}
                  >
                    <Text style={[styles.quickDayChipTxt, isSel && { color: '#FFFFFF' }]}>
                      {isLogged ? '✓ ' : '+ '}
                      {dItem.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          <Text style={styles.fieldLabel}>{isHindi ? 'मासिक प्रवाह (Flow)' : 'Period Flow'}</Text>
          <View style={styles.chipGroup}>
            {[
              { id: 'none', en: 'None', hi: 'नहीं' },
              { id: 'light', en: 'Light', hi: 'हल्का' },
              { id: 'medium', en: 'Medium', hi: 'मध्यम' },
              { id: 'heavy', en: 'Heavy', hi: 'अधिक' },
            ].map((opt) => (
              <TouchableOpacity
                key={opt.id}
                style={[styles.choiceChip, flow === opt.id && styles.choiceChipActive]}
                onPress={() => setFlow(opt.id)}
              >
                <Text style={[styles.choiceText, flow === opt.id && styles.choiceTextActive]}>
                  {isHindi ? opt.hi : opt.en}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.fieldLabel}>
            {isHindi ? 'ओव्यूलेशन टेस्ट (OPK Kit)' : 'Ovulation Test (OPK)'}
          </Text>
          <View style={styles.chipGroup}>
            {[
              { id: 'none', en: 'Not Taken', hi: 'नहीं किया' },
              { id: 'negative', en: 'Low', hi: 'कम' },
              { id: 'high', en: 'High', hi: 'उच्च' },
              { id: 'peak', en: 'Peak', hi: 'शीर्ष (Peak)' },
            ].map((opt) => (
              <TouchableOpacity
                key={opt.id}
                style={[styles.choiceChip, opkResult === opt.id && styles.choiceChipActive]}
                onPress={() => setOpkResult(opt.id)}
              >
                <Text style={[styles.choiceText, opkResult === opt.id && styles.choiceTextActive]}>
                  {isHindi ? opt.hi : opt.en}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.fieldLabel}>
            {isHindi ? 'सर्वाइकल म्यूकस' : 'Cervical Fluid'}
          </Text>
          <View style={styles.chipGroup}>
            {[
              { id: 'none', en: 'None', hi: 'सामान्य' },
              { id: 'dry', en: 'Dry', hi: 'सूखा' },
              { id: 'creamy', en: 'Creamy', hi: 'क्रीमी' },
              { id: 'eggwhite', en: 'Egg-White (Peak)', hi: 'स्पष्ट (उत्तम)' },
            ].map((opt) => (
              <TouchableOpacity
                key={opt.id}
                style={[styles.choiceChip, cervicalMucus === opt.id && styles.choiceChipActive]}
                onPress={() => setCervicalMucus(opt.id)}
              >
                <Text style={[styles.choiceText, cervicalMucus === opt.id && styles.choiceTextActive]}>
                  {isHindi ? opt.hi : opt.en}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.bbtRow}>
            <View style={styles.bbtBox}>
              <Text style={styles.fieldLabel}>
                {isHindi ? 'शरीर तापमान (BBT °F)' : 'Basal Temp (BBT °F)'}
              </Text>
              <View style={styles.bbtInputWrap}>
                <Thermometer size={15} color="#6B7280" />
                <TextInput
                  style={styles.bbtInput}
                  placeholder="97.8"
                  placeholderTextColor="#9CA3AF"
                  keyboardType="decimal-pad"
                  value={bbtTemp}
                  onChangeText={setBbtTemp}
                />
              </View>
            </View>
            <View style={styles.bbtBox}>
              <Text style={styles.fieldLabel}>
                {isHindi ? 'दंपत्ति समय' : 'Intimacy'}
              </Text>
              <TouchableOpacity
                style={[styles.intimacyBtn, intimacy && styles.intimacyBtnActive]}
                onPress={() => setIntimacy((p) => !p)}
              >
                <Heart size={15} color={intimacy ? '#FFFFFF' : '#D97706'} />
                <Text style={[styles.intimacyText, intimacy && { color: '#FFFFFF' }]}>
                  {intimacy ? (isHindi ? 'लॉग किया ✓' : 'Logged ✓') : isHindi ? 'जोड़ें' : 'Log'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          <Text style={styles.fieldLabel}>{isHindi ? 'लक्षण व मूड' : 'Symptoms & Mood'}</Text>
          <View style={styles.chipGroup}>
            {SYMPTOM_OPTIONS.map((sym) => {
              const active = symptoms.includes(sym.id);
              return (
                <TouchableOpacity
                  key={sym.id}
                  style={[styles.choiceChip, active && styles.choiceChipActive]}
                  onPress={() =>
                    setSymptoms((prev) =>
                      prev.includes(sym.id) ? prev.filter((s) => s !== sym.id) : [...prev, sym.id]
                    )
                  }
                >
                  <Text style={[styles.choiceText, active && styles.choiceTextActive]}>
                    {isHindi ? sym.hi : sym.en}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <TouchableOpacity
            style={[styles.saveLogBtn, savingLog && { opacity: 0.7 }]}
            onPress={handleSaveDailyLog}
            disabled={savingLog}
          >
            <CheckCircle2 size={17} color="#FFFFFF" />
            <Text style={styles.saveLogBtnText}>
              {savingLog
                ? isHindi
                  ? 'सहेजा जा रहा है...'
                  : 'Saving...'
                : isHindi
                  ? 'दैनिक लॉग सुरक्षित करें'
                  : 'Save Daily Fertility Log'}
            </Text>
          </TouchableOpacity>
        </View>
        </View>

        {/* 6. Conceived? Switch to Garbh Sanskar */}
        <TouchableOpacity
          style={styles.conceivedBanner}
          onPress={() =>
            navigation.navigate('Course', {
              courseId: 'garbh_sanskar',
              initialTab: 'overview',
            })
          }
          activeOpacity={0.85}
        >
          <View style={styles.conceivedIcon}>
            <Baby size={20} color="#047857" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.conceivedTitle}>
              {isHindi ? 'गर्भधारण की खुशखबरी मिली? 🎉' : 'Got Positive Test? Switch to Garbh Sanskar 🎉'}
            </Text>
            <Text style={styles.conceivedSub}>
              {isHindi
                ? '9-महीने की गर्भ संस्कार यात्रा शुरू करने के लिए टैप करें।'
                : 'Transition smoothly to week-by-week Garbh Sanskar pregnancy care.'}
            </Text>
          </View>
          <ChevronRight size={18} color="#047857" />
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>

      {showDatePicker && (
        <DateTimePicker
          value={lmpDate}
          mode="date"
          display="default"
          maximumDate={new Date()}
          onChange={handleDateChange}
        />
      )}
      {showLogDatePicker && (
        <DateTimePicker
          value={parseLocalDateKey(selectedDateKey)}
          mode="date"
          display="default"
          maximumDate={new Date()}
          onChange={(_e, d) => {
            setShowLogDatePicker(false);
            if (d) {
              setSelectedDateKey(getLocalDateKey(d));
            }
          }}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#FFFDF9' },
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
    gap: 10,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#FEF3C7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitleBox: { flex: 1 },
  headerTitle: { fontSize: 16.5, fontWeight: '800', color: '#1F2937' },
  headerSubtitle: { fontSize: 11, color: '#B45309', fontWeight: '600', marginTop: 1 },
  editLmpBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  editLmpText: { fontSize: 11.5, fontWeight: '800', color: '#B45309' },
  scrollContent: { padding: 16 },
  blurredCard: { opacity: 0.45 },
  lockedPaywallCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 18,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#FDE68A',
    alignItems: 'center',
  },
  lockCrownWrap: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FEF3C7',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  lockedHeading: { fontSize: 16, fontWeight: '800', color: '#1F2937', marginBottom: 4 },
  lockedSubtext: { fontSize: 12.5, color: '#6B7280', textAlign: 'center', marginBottom: 12 },
  unlockCourseBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#D97706',
    borderRadius: 14,
    paddingVertical: 11,
    paddingHorizontal: 18,
    width: '100%',
    marginBottom: 8,
  },
  unlockCourseBtnText: { color: '#FFFFFF', fontWeight: '800', fontSize: 13 },
  previewDemoBtn: { paddingVertical: 6 },
  previewDemoBtnText: { fontSize: 12, fontWeight: '700', color: '#B45309' },

  scoreCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#FDE68A',
    marginBottom: 12,
    gap: 12,
  },
  scoreLeft: { flex: 1, gap: 5 },
  phasePill: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  phasePillText: { fontSize: 11, fontWeight: '800' },
  scoreTitle: { fontSize: 16.5, fontWeight: '800', color: '#1F2937' },
  scoreDesc: { fontSize: 12, color: '#6B7280', lineHeight: 17 },
  scoreCircle: {
    width: 74,
    height: 74,
    borderRadius: 37,
    backgroundColor: '#ECFDF5',
    borderWidth: 2.5,
    borderColor: '#10B981',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scorePct: { fontSize: 18, fontWeight: '900', color: '#047857' },
  scoreCircleLbl: { fontSize: 10, fontWeight: '700', color: '#059669' },

  settingsCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: '#F3F4F6',
    marginBottom: 12,
    alignItems: 'center',
  },
  settingItemBox: { flex: 1, alignItems: 'center', gap: 6 },
  settingDivider: { width: 1, height: 36, backgroundColor: '#E5E7EB' },
  settingLbl: { fontSize: 11, fontWeight: '700', color: '#6B7280' },
  stepperRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  stepBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#FEF3C7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepVal: { fontSize: 14, fontWeight: '800', color: '#1F2937' },

  calendarCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 14,
    borderWidth: 1,
    borderColor: '#F3F4F6',
    marginBottom: 12,
  },
  calHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  calNavBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F9FAFB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  calMonthTitle: { fontSize: 15, fontWeight: '800', color: '#1F2937' },
  weekRow: { flexDirection: 'row', marginBottom: 6 },
  weekDayText: {
    flex: 1,
    textAlign: 'center',
    fontSize: 11,
    fontWeight: '700',
    color: '#9CA3AF',
  },
  daysGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 4 },
  dayCell: {
    width: '13.1%',
    aspectRatio: 1,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  dayCellToday: { borderWidth: 1.5, borderColor: '#059669' },
  dayCellSelected: { borderWidth: 2, borderColor: '#D97706' },
  dayCellText: { fontSize: 12, fontWeight: '700' },
  logDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#D97706',
    position: 'absolute',
    bottom: 3,
  },
  legendRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  legendTxt: { fontSize: 10.5, fontWeight: '600', color: '#6B7280' },

  bottomSummaryRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  summaryCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 10,
    borderWidth: 1,
    borderColor: '#F3F4F6',
    alignItems: 'center',
    gap: 4,
  },
  summaryCardLabel: { fontSize: 10.5, fontWeight: '700', color: '#6B7280', textAlign: 'center' },
  summaryDateText: { fontSize: 12, fontWeight: '800', color: '#1F2937', textAlign: 'center' },

  logCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#FDE68A',
    marginBottom: 12,
  },
  logHeader: { marginBottom: 10 },
  logTitle: { fontSize: 15, fontWeight: '800', color: '#1F2937' },
  logSub: { fontSize: 11.5, color: '#6B7280', marginTop: 2 },
  fieldLabel: { fontSize: 12, fontWeight: '700', color: '#374151', marginTop: 10, marginBottom: 6 },
  chipGroup: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  choiceChip: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  choiceChipActive: { backgroundColor: '#D97706', borderColor: '#D97706' },
  choiceText: { fontSize: 11.5, fontWeight: '700', color: '#4B5563' },
  choiceTextActive: { color: '#FFFFFF' },

  bbtRow: { flexDirection: 'row', gap: 10, marginTop: 4 },
  bbtBox: { flex: 1 },
  bbtInputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 6,
    gap: 6,
  },
  bbtInput: { flex: 1, fontSize: 13, color: '#1F2937', padding: 0 },
  intimacyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#FEF3C7',
    borderWidth: 1,
    borderColor: '#FDE68A',
    borderRadius: 12,
    paddingVertical: 9,
  },
  intimacyBtnActive: { backgroundColor: '#D97706', borderColor: '#D97706' },
  intimacyText: { fontSize: 12.5, fontWeight: '800', color: '#B45309' },

  saveLogBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#059669',
    borderRadius: 14,
    paddingVertical: 12,
    marginTop: 16,
  },
  saveLogBtnText: { color: '#FFFFFF', fontSize: 13.5, fontWeight: '800' },

  conceivedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ECFDF5',
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: '#A7F3D0',
    gap: 12,
  },
  conceivedIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#D1FAE5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  conceivedTitle: { fontSize: 13.5, fontWeight: '800', color: '#065F46' },
  conceivedSub: { fontSize: 11.5, color: '#047857', marginTop: 2 },
  swiftToolsRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  swiftToolBtn: {
    flex: 1,
    backgroundColor: '#FEF3C7',
    borderWidth: 1,
    borderColor: '#FDE68A',
    borderRadius: 12,
    paddingVertical: 10,
    alignItems: 'center',
  },
  swiftToolTxt: { fontSize: 12, fontWeight: '800', color: '#92400E' },
  wheelHeroCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#FDE68A',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 2,
  },
  wheelHeroTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  wheelHeroTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#1F2937',
  },
  wheelHeroSub: {
    fontSize: 11.5,
    color: '#B45309',
    fontWeight: '600',
    marginTop: 2,
  },
  wheelEditLmpPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  wheelEditLmpTxt: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#B45309',
  },
  wheelSummaryRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
    marginBottom: 12,
  },
  wheelSummaryBox: {
    flex: 1,
    backgroundColor: '#FFFBEB',
    borderRadius: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: '#FDE68A',
    justifyContent: 'space-between',
    minHeight: 68,
  },
  wheelSummaryLbl: {
    fontSize: 10.5,
    color: '#6B7280',
    fontWeight: '600',
    lineHeight: 14,
  },
  wheelSummaryVal: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#B45309',
    marginTop: 6,
  },
  dayTipCard: {
    backgroundColor: '#FFFDF7',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#FEF3C7',
  },
  dayTipTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  dayBadgeGold: {
    backgroundColor: '#FEF3C7',
    borderWidth: 1,
    borderColor: '#FDE68A',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 999,
  },
  dayBadgeGoldText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#B45309',
  },
  nextTipCountdown: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#D97706',
  },
  phaseBannerBlue: {
    backgroundColor: '#D97706',
    borderRadius: 999,
    paddingVertical: 8,
    paddingHorizontal: 14,
    alignItems: 'center',
    marginBottom: 10,
  },
  phaseBannerBlueText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  dayTipHeadline: {
    fontSize: 14,
    fontWeight: '800',
    color: '#1F2937',
    marginBottom: 4,
  },
  dayTipBody: {
    fontSize: 12,
    color: '#4B5563',
    lineHeight: 17,
  },
  quickSetupCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 12,
    borderWidth: 1,
    borderColor: '#FDE68A',
    marginBottom: 12,
    gap: 10,
  },
  lmpQuickBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFBEB',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  quickSetupLbl: {
    fontSize: 11,
    fontWeight: '700',
    color: '#6B7280',
  },
  quickSetupVal: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#92400E',
    marginTop: 2,
  },
  quickSteppersRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  quickLogJumpBtn: {
    marginTop: 10,
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    borderRadius: 12,
    paddingVertical: 9,
    alignItems: 'center',
  },
  quickLogJumpText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#047857',
  },
  logHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  pickPastDateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FEF3C7',
    borderWidth: 1,
    borderColor: '#FDE68A',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },
  pickPastDateTxt: {
    fontSize: 11,
    fontWeight: '800',
    color: '#B45309',
  },
  quickDayChipsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
  },
  quickDayChip: {
    flex: 1,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: '#FFFBEB',
    borderWidth: 1,
    borderColor: '#FDE68A',
    alignItems: 'center',
  },
  quickDayChipActive: {
    backgroundColor: '#D97706',
    borderColor: '#D97706',
  },
  quickDayChipTxt: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#92400E',
  },
});
