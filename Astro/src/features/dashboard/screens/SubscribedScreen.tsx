import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image as RNImage,
  Dimensions,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Sparkles, CheckCircle2, PlayCircle, BookOpen, Clock, ChevronDown, Check } from 'lucide-react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { pastelPalette } from '~/shared/theme';
import { api } from '~/shared/api';
import { useAuthStore } from '~/store/useAuthStore';
import { CourseSwitcherModal } from '../components/CourseSwitcherModal';

const { width } = Dimensions.get('window');

// Course Metadata Catalog for Subscribed Learning Space
const ALL_COURSES_META = [
  {
    id: 'garbh_sanskar',
    title: 'Garbh Sanskar',
    shortTitle: 'Garbh Sanskar',
    icon: '🤰',
    category: 'During Pregnancy',
    subtitle: 'Positive Pregnancy Program',
    bullets: [
      '• Daily Vedic Mantras & Meditation',
      '• Trimester-Specific Nutrition Plans',
      '• 1-on-1 Doctor & Coach Guidance',
    ],
    color: '#BE123C',
    bgLight: '#FFF1F2',
    image: require('../../../assets/programs/garbh_sanskar.jpg'),
    progress: 35,
  },
  {
    id: 'beej_sanskar',
    title: 'Beej Sanskar',
    shortTitle: 'Beej Sanskar',
    icon: '🌱',
    category: 'Preconception Detox',
    subtitle: 'Preconception Cellular Detox',
    bullets: [
      '• Dual-Partner Ayurvedic Detox & Diet',
      '• Sacred Beej Shuddhi Vidhi & Mantras',
      '• Prime Oocyte & Sperm Vitality',
    ],
    color: '#059669',
    bgLight: '#ECFDF5',
    image: require('../../../assets/programs/beej_sanskar.jpg'),
    progress: 40,
  },
  {
    id: 'bal_sanskar',
    title: 'Bal Sanskar',
    shortTitle: 'Bal Sanskar',
    icon: '👶',
    category: '0-2 Yrs Infant Care',
    subtitle: 'Infant Ayurvedic Milestones',
    bullets: [
      '• Suvarna Prashan & Memory Drops',
      '• Sensory & Motor Stimulation',
      '• Ayurvedic Infant Abhyanga & Health',
    ],
    color: '#D97706',
    bgLight: '#FFFBEB',
    image: require('../../../assets/programs/bal_sanskar.jpg'),
    progress: 25,
  },
  {
    id: 'garbhdhaan_sanskar',
    title: 'Garbhadhaan Sanskar',
    shortTitle: 'Garbhadhaan',
    icon: '🌸',
    category: 'Conception Timing',
    subtitle: 'Sacred Conception Muhurat & Rituals',
    bullets: [
      '• Auspicious Vedic Muhurat Calculation',
      '• Couple Mind-Body Harmony & Yoga',
      '• Santan Gopal Chants & Blessings',
    ],
    color: '#7C3AED',
    bgLight: '#FAF5FF',
    image: require('../../../assets/programs/garbhdhaan_sanskar.jpg'),
    progress: 50,
  },
  {
    id: 'astrology',
    title: 'Astrology & Kundali',
    shortTitle: 'Astrology',
    icon: '🪐',
    category: 'Vedic Jyotish',
    subtitle: 'Couple Horoscope & Zoom Consultation',
    bullets: [
      '• Couple Kundali Milan & Putra Bhava',
      '• 1-on-1 Live Astrologer Chat & Zoom',
      '• Downloadable Kundali Report PDF',
    ],
    color: '#6D28D9',
    bgLight: '#F5F3FF',
    image: require('../../../assets/programs/consultations.jpg'),
    progress: 40,
    specializedRoute: 'Astrology',
  },
  {
    id: 'post_natal',
    title: 'Post Natal Care',
    shortTitle: 'Post Natal',
    icon: '🤱',
    category: '42-Day Recovery',
    subtitle: 'Sutika Paricharya & Lactation Support',
    bullets: [
      '• Normal & C-Section Recovery Track',
      '• Lactation-Boosting Ayurvedic Diet',
      '• Pelvic Floor & Postpartum Healing',
    ],
    color: '#DB2777',
    bgLight: '#FDF2F8',
    image: require('../../../assets/programs/garbh_sanskar.jpg'),
    progress: 30,
    specializedRoute: 'PostNatal',
  },
  {
    id: 'prodigy',
    title: 'Prodigy Programme',
    shortTitle: 'Prodigy',
    icon: '🧠',
    category: '0-6 Yrs Brain Labs',
    subtitle: 'Age-Slab Neuro & Motor Development',
    bullets: [
      '• 0–6m, 6–12m, 1–2y, 2–3y Activity Slabs',
      '• Sensory, Motor & Language Video Guides',
      '• Cognitive Flashcards & Parent Checklists',
    ],
    color: '#0284C7',
    bgLight: '#F0F9FF',
    image: require('../../../assets/programs/infant_care.jpg'),
    progress: 45,
    specializedRoute: 'Prodigy',
  },
  {
    id: 'parenting',
    title: 'Conscious Parenting',
    shortTitle: 'Parenting',
    icon: '🏡',
    category: 'Values & Mentorship',
    subtitle: 'Emotional Intelligence & Vedic Sanskars',
    bullets: [
      '• Age-Wise Behavioural & Habit Building',
      '• Weekly Live Q&A Mentorship Sessions',
      '• Peaceful Screen-Free Family Routines',
    ],
    color: '#0D9488',
    bgLight: '#F0FDFA',
    image: require('../../../assets/programs/bal_sanskar.jpg'),
    progress: 35,
    specializedRoute: 'Parenting',
  },
];

// Dynamic Routine Tasks tailored for each Course Program
const COURSE_TASKS: Record<string, any[]> = {
  garbh_sanskar: [
    {
      id: 'gs-1',
      title: 'Morning Yognidra',
      duration: '15 mins',
      tag: 'Mental Calmness',
      bullets: ['• Deep relaxation', '• Stress release'],
      completed: true,
    },
    {
      id: 'gs-2',
      title: 'Brainopedia Music Therapy',
      duration: '20 mins',
      tag: 'Classical Raagas',
      bullets: ['• Raag Yaman', '• Brain stimulation'],
      completed: false,
    },
    {
      id: 'gs-3',
      title: 'Garbh Samvaad',
      duration: '10 mins',
      tag: 'Bonding Talk',
      bullets: ['• Heart-to-heart with baby', '• Positive affirmations'],
      completed: false,
    },
  ],
  beej_sanskar: [
    {
      id: 'bs-1',
      title: 'Beej Shuddhi Vidhi & Snan',
      duration: '15 mins',
      tag: 'Cellular Detox',
      bullets: ['• Ayurvedic herb infusion', '• Toxin release'],
      completed: true,
    },
    {
      id: 'bs-2',
      title: 'Panchakarma Satvik Diet',
      duration: '20 mins',
      tag: 'Nutrition Protocol',
      bullets: ['• Oocyte vitality diet', '• High prana foods'],
      completed: false,
    },
    {
      id: 'bs-3',
      title: 'Swara & Prana Fertility Yoga',
      duration: '25 mins',
      tag: 'Hormonal Balance',
      bullets: ['• Pelvic circulation asanas', '• Guided breathwork'],
      completed: false,
    },
    {
      id: 'bs-4',
      title: 'Vedic Beej Mantra Jaap',
      duration: '12 mins',
      tag: 'Spiritual Purity',
      bullets: ['• Sacred Om chants', '• Positive vibrations'],
      completed: false,
    },
  ],
  bal_sanskar: [
    {
      id: 'bl-1',
      title: 'Suvarna Prashan Drops',
      duration: '10 mins',
      tag: 'Medha & Immunity',
      bullets: ['• Gold ash & honey nectar', '• Cognitive boost'],
      completed: true,
    },
    {
      id: 'bl-2',
      title: 'Infant Sensory & Visual Play',
      duration: '20 mins',
      tag: 'Brain Growth',
      bullets: ['• High-contrast stimulation', '• Gentle motor play'],
      completed: false,
    },
    {
      id: 'bl-3',
      title: 'Ayurvedic Baby Abhyanga & Snan',
      duration: '15 mins',
      tag: 'Body Tonification',
      bullets: ['• Warm sesame oil massage', '• Deep restful sleep'],
      completed: false,
    },
  ],
  garbhdhaan_sanskar: [
    {
      id: 'gd-1',
      title: 'Auspicious Muhurat & Cycle Alignment',
      duration: '15 mins',
      tag: 'Sacred Timing',
      bullets: ['• Vedic planetary alignment', '• Ovulation window check'],
      completed: true,
    },
    {
      id: 'gd-2',
      title: 'Couple Mindful Asanas & Dhyan',
      duration: '25 mins',
      tag: 'Union Harmony',
      bullets: ['• Pelvic alignment poses', '• Calm togetherness'],
      completed: false,
    },
    {
      id: 'gd-3',
      title: 'Santan Gopal Stotra Recitation',
      duration: '20 mins',
      tag: 'Sacred Blessing',
      bullets: ['• Divine child invocations', '• Peace & prosperity'],
      completed: false,
    },
  ],
  astrology: [
    {
      id: 'ast-1',
      title: 'Couple Birth Chart Review',
      duration: '15 mins',
      tag: 'Jyotish Insight',
      bullets: ['• Verify partner DOB, time & place', '• Review 5th house blessings'],
      completed: true,
    },
    {
      id: 'ast-2',
      title: 'Santan Gopal Mantra & Remedies',
      duration: '12 mins',
      tag: 'Vedic Remedy',
      bullets: ['• Dawn mantra recitation', '• Planetary harmony'],
      completed: false,
    },
  ],
  post_natal: [
    {
      id: 'pn-1',
      title: 'Sutika Warm Oil Abhyanga & Rest',
      duration: '20 mins',
      tag: '42-Day Healing',
      bullets: ['• Gentle warm sesame oil massage', '• Core & back warmth'],
      completed: true,
    },
    {
      id: 'pn-2',
      title: 'Lactation & Shatavari Hydration',
      duration: '15 mins',
      tag: 'Nourishment',
      bullets: ['• Ajwain water & warm meals', '• Galactagogue nutrition'],
      completed: false,
    },
    {
      id: 'pn-3',
      title: 'Pelvic Floor Breathwork',
      duration: '10 mins',
      tag: 'Gentle Recovery',
      bullets: ['• Diaphragmatic breathing', '• Gradual core activation'],
      completed: false,
    },
  ],
  prodigy: [
    {
      id: 'pr-1',
      title: 'High-Contrast & Sensory Focus Play',
      duration: '15 mins',
      tag: 'Visual & Neuro',
      bullets: ['• Age-slab tracking cards', '• Auditory bell & voice cues'],
      completed: true,
    },
    {
      id: 'pr-2',
      title: 'Cross-Crawl & Motor Coordination',
      duration: '20 mins',
      tag: 'Motor Slab',
      bullets: ['• Tummy time / balance play', '• Tactile grip exploration'],
      completed: false,
    },
    {
      id: 'pr-3',
      title: 'Bilingual Sound & Rhythm Bonding',
      duration: '10 mins',
      tag: 'Language Brain',
      bullets: ['• Rhythmic Sanskrit & folk rhymes', '• Eye-contact narration'],
      completed: false,
    },
  ],
  parenting: [
    {
      id: 'par-1',
      title: '10-Minute Connection & Story Ritual',
      duration: '15 mins',
      tag: 'Emotional Bond',
      bullets: ['• Screen-free presence', '• Empathy-first listening'],
      completed: true,
    },
    {
      id: 'par-2',
      title: 'Gratitude & Sanskar Bedtime Circle',
      duration: '12 mins',
      tag: 'Value Building',
      bullets: ['• Positive evening reflection', '• Calm sleep transition'],
      completed: false,
    },
  ],
};

export const SubscribedScreen = () => {
  const navigation = useNavigation<any>();

  // Global Multi-Course Subscription State
  const activeProgramId = useAuthStore((state) => state.activeProgramId);
  const setActiveProgramId = useAuthStore((state) => state.setActiveProgramId);
  const subscribedPrograms = useAuthStore((state) => state.subscribedPrograms);
  const subscriptionStatus = useAuthStore((state) => state.subscriptionStatus);
  const isProgramSubscribed = useAuthStore((state) => state.isProgramSubscribed);
  const fetchSubscriptionStatus = useAuthStore((state) => state.fetchSubscriptionStatus);

  const [showCourseModal, setShowCourseModal] = useState(false);
  const [careNotes, setCareNotes] = useState<{
    doctorNote?: string;
    medicalAdvice?: string;
    dos?: string;
    fatherDuties?: string;
    affirmation?: string;
    superfoodTip?: string;
    garbhaSamvad?: string;
    warningSigns?: string;
  } | null>(null);

  // Auto-sync live subscription grant status when screen gains focus or mounts
  useEffect(() => {
    fetchSubscriptionStatus().catch(() => {});
  }, [fetchSubscriptionStatus]);

  useFocusEffect(
    useCallback(() => {
      fetchSubscriptionStatus().catch(() => {});
    }, [fetchSubscriptionStatus])
  );

  // Determine all courses the user has active subscription to
  const enrolledCourses = useMemo(() => {
    const list = ALL_COURSES_META.filter(
      (c) =>
        isProgramSubscribed(c.id) ||
        (c.id === 'garbhdhaan_sanskar' && isProgramSubscribed('garbhadhaan'))
    );
    if (list.length === 0) {
      return [ALL_COURSES_META[0]]; // fallback to Garbh Sanskar
    }
    return list;
  }, [subscribedPrograms, subscriptionStatus, isProgramSubscribed]);

  // Current active course metadata
  const currentProgram = useMemo(() => {
    const normalizedActive =
      activeProgramId === 'garbhadhaan' ? 'garbhdhaan_sanskar' : activeProgramId;
    const found = ALL_COURSES_META.find((c) => c.id === normalizedActive);
    return found || enrolledCourses[0] || ALL_COURSES_META[0];
  }, [activeProgramId, enrolledCourses]);

  // Dynamic Routine tasks state
  const [tasks, setTasks] = useState<any[]>(
    COURSE_TASKS[currentProgram.id] || COURSE_TASKS['garbh_sanskar']
  );
  const [isTodayRoutineCompleted, setIsTodayRoutineCompleted] = useState(false);

  const syncTodayRoutineAndNotes = useCallback(() => {
    const baseTasks = (COURSE_TASKS[currentProgram.id] || COURSE_TASKS['garbh_sanskar']).map((t: any) => ({
      ...t,
      completed: false,
    }));
    setTasks(baseTasks);
    setIsTodayRoutineCompleted(false);

    const userPhone = useAuthStore.getState().user?.phone || useAuthStore.getState().phoneNumber;
    const todayKey = new Date().toISOString().slice(0, 10);

    api
      .get('/api/v1/activities/daily', {
        params: {
          programId: currentProgram.id,
          ...(userPhone ? { phone: userPhone } : {}),
        },
      })
      .then((res) => {
        const completedDates: string[] = res.data?.data?.completedDates || [];
        if (completedDates.includes(todayKey)) {
          setIsTodayRoutineCompleted(true);
          setTasks(baseTasks.map((t: any) => ({ ...t, completed: true })));
        }
      })
      .catch(() => {});

    if (currentProgram.id === 'parenting') {
      api
        .get('/api/v1/activities/parenting/trackers', {
          params: userPhone ? { phone: userPhone } : undefined,
        })
        .then((res) => {
          const completedIds: string[] = res.data?.data?.completedActivityIds || [];
          if (completedIds.length >= 6) {
            setIsTodayRoutineCompleted(true);
            setTasks(baseTasks.map((t: any) => ({ ...t, completed: true })));
          }
        })
        .catch(() => {});
    }

    api
      .get('/api/v1/activities/care-notes', {
        params: { month: 4, day: 1, programId: currentProgram.id },
      })
      .then((res) => {
        if (res.data?.success && res.data?.data) {
          setCareNotes(res.data.data);
        }
      })
      .catch(() => {});
  }, [currentProgram.id]);

  useEffect(() => {
    syncTodayRoutineAndNotes();
  }, [syncTodayRoutineAndNotes]);

  useFocusEffect(
    useCallback(() => {
      syncTodayRoutineAndNotes();
    }, [syncTodayRoutineAndNotes])
  );

  const handleToggleTask = (taskId: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, completed: !t.completed } : t))
    );
  };

  const handleOpenLibrary = () => {
    const parent = navigation.getParent();
    const nav = (parent || navigation) as any;
    const specializedRoute = (currentProgram as any).specializedRoute;
    if (specializedRoute) {
      nav.navigate(specializedRoute, { courseId: currentProgram.id });
    } else {
      nav.navigate('Course', { courseId: currentProgram.id });
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        bounces={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Screen Header */}
        <View style={styles.screenHeader}>
          <View>
            <Text style={styles.headerTitle}>My Learning Space</Text>
            <Text style={styles.headerSubtitle}>
              {enrolledCourses.length > 1
                ? `${enrolledCourses.length} Enrolled Courses • Active Workspace`
                : 'Personalized Daily Sacred Routine'}
            </Text>
          </View>
          <View style={styles.activePill}>
            <Text style={styles.activePillText}>
              {enrolledCourses.length > 1
                ? `✨ ${enrolledCourses.length} COURSES`
                : 'ACTIVE SUBSCRIBER'}
            </Text>
          </View>
        </View>

        {/* Dynamic Multi-Course Switcher Bar */}
        <View style={styles.courseSwitchContainer}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.courseChipsScroll}
          >
            {enrolledCourses.map((c) => {
              const isActive = c.id === currentProgram.id;
              return (
                <TouchableOpacity
                  key={c.id}
                  style={[
                    styles.courseChip,
                    isActive && { backgroundColor: c.color, borderColor: c.color },
                  ]}
                  onPress={() => setActiveProgramId(c.id)}
                  activeOpacity={0.8}
                >
                  <Text style={styles.courseChipIcon}>{c.icon}</Text>
                  <Text
                    style={[
                      styles.courseChipText,
                      isActive && styles.courseChipTextActive,
                    ]}
                  >
                    {c.shortTitle}
                  </Text>
                  {isActive ? (
                    <View style={styles.activeDot} />
                  ) : (
                    <View style={styles.enrolledPill}>
                      <Text style={styles.enrolledPillText}>ACTIVE</Text>
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          <TouchableOpacity
            style={styles.switchMoreBtn}
            onPress={() => setShowCourseModal(true)}
            activeOpacity={0.8}
          >
            <Text style={styles.switchMoreText}>Switch</Text>
            <ChevronDown size={14} color="#6D28D9" />
          </TouchableOpacity>
        </View>

        {/* Clean Minimal Program Card Container */}
        <View style={styles.programCard}>
          {/* Top Banner Row with Category Badge Pill & Title */}
          <View style={styles.programHeaderRow}>
            <View style={[styles.categoryBadge, { backgroundColor: currentProgram.color }]}>
              <Text style={styles.categoryBadgeText}>{currentProgram.category}</Text>
            </View>
            <View style={[styles.sparkleBadge, { backgroundColor: currentProgram.bgLight }]}>
              <Sparkles size={14} color={currentProgram.color} />
            </View>
          </View>

          <View style={styles.programRow}>
            <View style={styles.programInfoCol}>
              <Text style={styles.programTitle}>{currentProgram.title}</Text>
              <Text style={[styles.programSubtitle, { color: currentProgram.color }]}>
                {currentProgram.subtitle}
              </Text>

              {/* Concise 2-3 Bullet Points */}
              <View style={styles.bulletsBox}>
                {currentProgram.bullets.map((bullet, idx) => (
                  <Text key={idx} style={styles.bulletText}>
                    {bullet}
                  </Text>
                ))}
              </View>
            </View>

            <RNImage
              source={currentProgram.image}
              style={styles.programThumb}
              resizeMode="cover"
            />
          </View>

          {/* Gentle Pastel Progress Indicator */}
          <View style={styles.progressContainer}>
            <View style={styles.progressHeader}>
              <Text style={styles.progressLabel}>Course Completion</Text>
              <Text style={[styles.progressPercent, { color: currentProgram.color }]}>
                {currentProgram.progress}%
              </Text>
            </View>
            <View style={styles.progressBarBg}>
              <View
                style={[
                  styles.progressBarFill,
                  { width: `${currentProgram.progress}%`, backgroundColor: currentProgram.color },
                ]}
              />
            </View>
          </View>
        </View>

        {/* Today's Routine Section */}
        <View style={styles.routineSectionHeader}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text style={styles.sectionTitle}>Today's Routine</Text>
            {isTodayRoutineCompleted ? (
              <View style={{ backgroundColor: '#DCFCE7', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 }}>
                <Text style={{ fontSize: 11, fontWeight: '800', color: '#166534' }}>
                  ✓ Completed Today
                </Text>
              </View>
            ) : (
              <Text style={[styles.routineCourseBadge, { color: currentProgram.color }]}>
                {currentProgram.icon} {currentProgram.shortTitle}
              </Text>
            )}
          </View>
          <Text style={styles.sectionSubtitle}>
            {isTodayRoutineCompleted
              ? 'All scheduled activities for today are completed!'
              : 'Tap card to toggle completed status'}
          </Text>
        </View>

        {tasks.map((task) => (
          <TouchableOpacity
            key={task.id}
            style={[styles.taskCard, task.completed && styles.taskCardCompleted]}
            activeOpacity={0.8}
            onPress={() => handleToggleTask(task.id)}
            accessibilityRole="button"
            accessibilityLabel={`${task.title}, ${task.duration}`}
          >
            <View
              style={[
                styles.taskIconBg,
                {
                  backgroundColor: task.completed ? currentProgram.color : '#F3F4F6',
                },
              ]}
            >
              {task.completed ? (
                <CheckCircle2 size={22} color="#FFFFFF" />
              ) : (
                <PlayCircle size={22} color="#9CA3AF" />
              )}
            </View>

            <View style={styles.taskInfo}>
              <View style={styles.taskTitleRow}>
                <Text
                  style={[
                    styles.taskTitle,
                    task.completed && styles.taskTitleCompleted,
                  ]}
                >
                  {task.title}
                </Text>
                <View style={styles.taskDurationPill}>
                  <Clock size={11} color="#6B7280" />
                  <Text style={styles.taskDurationText}>{task.duration}</Text>
                </View>
              </View>

              {/* Concise 2 Bullet Points for Routine Tasks */}
              <View style={styles.taskBulletsRow}>
                {task.bullets.map((b: string, i: number) => (
                  <Text key={i} style={styles.taskBulletItem}>
                    {b}
                  </Text>
                ))}
              </View>
            </View>
          </TouchableOpacity>
        ))}

        {/* Daily Care Notes for Active Course */}
        {careNotes && (
          <View style={styles.careNotesCard}>
            <Text style={styles.careNotesHeading}>Daily Care Notes • {currentProgram.shortTitle}</Text>
            {!!careNotes.affirmation && (
              <Text style={styles.careNotesAffirmation}>✨ “{careNotes.affirmation}”</Text>
            )}
            {!!careNotes.dos && (
              <Text style={styles.careNotesBody}>✅ Do&apos;s:{'\n'}{careNotes.dos}</Text>
            )}
            {!!(careNotes.medicalAdvice || careNotes.doctorNote) && (
              <Text style={styles.careNotesBody}>🩺 Guidance: {careNotes.medicalAdvice || careNotes.doctorNote}</Text>
            )}
            {!!careNotes.superfoodTip && (
              <Text style={styles.careNotesBody}>🥗 Nutrition Tip: {careNotes.superfoodTip}</Text>
            )}
            {!!(careNotes.fatherDuties || careNotes.garbhaSamvad) && (
              <Text style={styles.careNotesBody}>💛 Family Bonding: {careNotes.fatherDuties || careNotes.garbhaSamvad}</Text>
            )}
            {!!careNotes.warningSigns && (
              <Text style={styles.careNotesWarning}>⚠️ Watch Out: {careNotes.warningSigns}</Text>
            )}
          </View>
        )}

        {/* Open Program Library Button */}
        <TouchableOpacity
          style={[styles.libraryButton, { borderColor: currentProgram.color }]}
          activeOpacity={0.85}
          onPress={handleOpenLibrary}
          accessibilityRole="button"
          accessibilityLabel="Open Program Library"
        >
          <BookOpen size={18} color={currentProgram.color} style={{ marginRight: 8 }} />
          <Text style={[styles.libraryButtonText, { color: currentProgram.color }]}>
            Open {currentProgram.title} Library & Syllabus
          </Text>
        </TouchableOpacity>

        {/* Scheduled Live & Past Recorded Classes Button */}
        <TouchableOpacity
          style={[styles.libraryButton, { borderColor: '#7C3AED', marginTop: 12, backgroundColor: '#FAF5FF' }]}
          activeOpacity={0.85}
          onPress={() => navigation.navigate('Classes')}
          accessibilityRole="button"
          accessibilityLabel="View Scheduled & Past Recorded Classes"
        >
          <Sparkles size={18} color="#7C3AED" style={{ marginRight: 8 }} />
          <Text style={[styles.libraryButtonText, { color: '#7C3AED' }]}>
            Scheduled Live & Past Recorded Classes
          </Text>
        </TouchableOpacity>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Global Course Switcher Modal */}
      <CourseSwitcherModal
        visible={showCourseModal}
        onClose={() => setShowCourseModal(false)}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FAF9F6', // Warm screen background
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  careNotesCard: {
    backgroundColor: '#FFFBEB',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#FDE68A',
    padding: 14,
    marginBottom: 14,
    gap: 6,
  },
  careNotesHeading: {
    fontSize: 14,
    fontWeight: '700',
    color: '#92400E',
    marginBottom: 2,
  },
  careNotesAffirmation: {
    fontSize: 13,
    fontStyle: 'italic',
    color: '#78350F',
    fontWeight: '600',
  },
  careNotesBody: {
    fontSize: 13,
    color: '#374151',
    lineHeight: 18,
  },
  careNotesWarning: {
    fontSize: 12,
    color: '#B91C1C',
    lineHeight: 17,
    marginTop: 2,
  },
  screenHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#1E1B4B',
    letterSpacing: -0.3,
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
    fontWeight: '500',
  },
  activePill: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#BBF7D0',
  },
  activePillText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#15803D',
    letterSpacing: 0.5,
  },
  // Multi-Course Switcher Bar
  courseSwitchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
    gap: 8,
  },
  courseChipsScroll: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingRight: 8,
  },
  courseChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    gap: 6,
  },
  courseChipIcon: {
    fontSize: 14,
  },
  courseChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#374151',
  },
  courseChipTextActive: {
    color: '#FFFFFF',
  },
  activeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#FFFFFF',
    marginLeft: 2,
  },
  enrolledPill: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 6,
  },
  enrolledPillText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#6B7280',
  },
  switchMoreBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F3FF',
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#DDD6FE',
    gap: 3,
  },
  switchMoreText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#6D28D9',
  },
  programCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: 18,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  programHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  categoryBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  categoryBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  sparkleBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  programRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  programInfoCol: {
    flex: 1,
    paddingRight: 12,
  },
  programTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#1E1B4B',
    marginBottom: 2,
    letterSpacing: -0.3,
  },
  programSubtitle: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 8,
  },
  bulletsBox: {
    gap: 3,
  },
  bulletText: {
    fontSize: 12,
    color: '#4B5563',
    lineHeight: 18,
    fontWeight: '500',
  },
  programThumb: {
    width: 80,
    height: 80,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  progressContainer: {
    backgroundColor: '#F9FAFB',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  progressLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#4B5563',
  },
  progressPercent: {
    fontSize: 13,
    fontWeight: '800',
  },
  progressBarBg: {
    height: 8,
    backgroundColor: '#E5E7EB',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  routineSectionHeader: {
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1E1B4B',
  },
  routineCourseBadge: {
    fontSize: 12,
    fontWeight: '700',
  },
  sectionSubtitle: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  taskCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: 14,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 1,
  },
  taskCardCompleted: {
    backgroundColor: '#FDFEFE',
    borderColor: '#D1FAE5',
  },
  taskIconBg: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  taskInfo: {
    flex: 1,
  },
  taskTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  taskTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1F2937',
    flex: 1,
  },
  taskTitleCompleted: {
    color: '#9CA3AF',
    textDecorationLine: 'line-through',
  },
  taskDurationPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  taskDurationText: {
    fontSize: 11,
    color: '#4B5563',
    fontWeight: '600',
  },
  taskBulletsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  taskBulletItem: {
    fontSize: 11,
    color: '#6B7280',
    fontWeight: '500',
  },
  libraryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1.5,
    paddingVertical: 14,
    marginTop: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 1,
  },
  libraryButtonText: {
    fontSize: 15,
    fontWeight: '700',
  },
});
