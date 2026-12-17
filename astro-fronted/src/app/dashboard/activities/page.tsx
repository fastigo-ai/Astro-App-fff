'use client';

import React, { useState, useEffect } from 'react';
import {
  CalendarDays,
  Sparkles,
  Music,
  Heart,
  Gamepad2,
  Utensils,
  Moon,
  Plus,
  Save,
  CheckCircle2,
  Play,
  Layers,
  Trash2,
  Upload,
  Video,
  AlertCircle,
  Edit3,
  Copy,
  Check,
  Repeat,
  Image as ImageIcon,
  BookOpen,
  HelpCircle,
} from 'lucide-react';
import Link from 'next/link';
import Header from '@/components/Header';
import { VEDIC_MONTH_MILESTONES } from '@/lib/constants';
import { api } from '@/lib/api';
import ModuleForms from '@/components/activities/ModuleForms';
import ModulePreviewCard from '@/components/activities/ModulePreviewCard';
import TagSelector from '@/components/activities/TagSelector';
import {
  ActivityContentType,
  GalleryPhotoItem,
  GameConfig,
  QuizConfig,
  ReadingPageItem,
} from '@/components/activities/types';

interface CustomActivity {
  id: string;
  title: string;
  type: string;
  duration: string;
  description?: string;
  mediaUrl?: string;
}

interface DailySchedule {
  day: number;
  mantraTitle: string;
  mantraText: string;
  mantraAudioUrl: string;
  samvadTopic: string;
  samvadAudioUrl: string;
  gameType: string;
  gameTitle: string;
  yogaPose: string;
  yogaVideoUrl: string;
  dietTip: string;
  bedtimeRaaga: string;
  customActivities?: CustomActivity[];
}

const DEFAULT_DAYS_SCHEDULE: Record<number, DailySchedule> = {
  1: {
    day: 1,
    mantraTitle: 'Pratah Smaran & Gayatri Shloka (ॐ भूर्भुवः स्वः)',
    mantraText: 'ॐ भूर्भुवः स्वः तत्सवितुर्वरेण्यं भर्गो देवस्य धीमहि धियो यो नः प्रचोदयात्॥',
    mantraAudioUrl: 'https://cdn.pixabay.com/download/audio/2022/05/16/audio_c89013e896.mp3',
    samvadTopic: 'Welcoming Baby to a Peaceful Home (स्नेह संवाद)',
    samvadAudioUrl: 'https://cdn.pixabay.com/download/audio/2022/03/15/audio_2492161f52.mp3',
    gameType: 'Vedic Memory Match',
    gameTitle: 'Lotus & Sacred Geometry Concentration Challenge',
    yogaPose: 'Marjaryasana (Cat-Cow Pose) for Spine Flexibility',
    yogaVideoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    dietTip: 'Soaked almonds (5) + saffron lukewarm organic cow milk.',
    bedtimeRaaga: 'Raag Yaman in 432Hz (Pure Flute for Deep Sleep)',
  },
  2: {
    day: 2,
    mantraTitle: 'Santan Gopal Stotra for Divine Radiance',
    mantraText: 'देवकीसुत गोविन्द वासुदेव जगत्पते। देहि मे तनयं कृष्ण त्वामहं शरणं गतः॥',
    mantraAudioUrl: 'https://cdn.pixabay.com/download/audio/2022/05/16/audio_c89013e896.mp3',
    samvadTopic: 'Father’s Touch & Gentle Womb Greeting (पिता का संवाद)',
    samvadAudioUrl: 'https://cdn.pixabay.com/download/audio/2022/03/15/audio_2492161f52.mp3',
    gameType: 'Math & Logic Riddle',
    gameTitle: 'Visual Pattern Sequence & Memory Card Boost',
    yogaPose: 'Baddha Konasana (Butterfly Pose) for Pelvic Circulation',
    yogaVideoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    dietTip: 'Fresh coconut water + handful of soaked walnuts for brain DHA.',
    bedtimeRaaga: 'Raag Bhairav Instrumental (Calming Brainwaves)',
  },
};

const COURSE_LIST = [
  { id: 'parenting', label: 'Parenting (10 Modules)' },
  { id: 'prodigy', label: 'Prodigy (0-6 Yrs)' },
  { id: 'post_natal', label: 'Post-Natal Care' },
  { id: 'astrology', label: 'Astrology & Kundali' },
  { id: 'garbh_sanskar', label: 'Garbh Sanskar' },
  { id: 'beej_sanskar', label: 'Beej Sanskar' },
  { id: 'garbhdhaan_sanskar', label: 'Garbhadhaan' },
  { id: 'bal_sanskar', label: 'Bal Sanskar' },
];

const PARENTING_MODULES = [
  '1. Understanding Child Development',
  '2. Child Care',
  '3. Positive Parenting',
  '4. Communication Skills',
  '5. Managing Child Behaviour',
  '6. Emotional Development',
  '7. Health, Nutrition and Hygiene',
  '8. Learning Through Play',
  '9. Building Confident Children',
  '10. Values for Children (Santan Values)',
];

const BEEJ_SANSKAR_MODULES = [
  'Yoga (Daily Group & Monthly 1-on-1)',
  'Diet and Nutrition (Fertility Diet Plan)',
  'Meditation & Yoga Nidra',
  'Music (Classical Ragas & Instrumental)',
  'Hymn Recitation (Stotra Recitation)',
  'Brainopedia Content',
  'Astrology-Based Guidance (Remedies & Affirmations)',
  'Spiritual Corner (Mantra & Sandhya Prarthana)',
  'Pampering (Self-Care, Hobby & Reading)',
  'Couple as a Team (Bonding & Couple Exercises)',
];

const BEEJ_SANSKAR_TOOLS = [
  {
    id: 'recipes',
    title: 'Daily Fertility Recipes',
    emoji: '🥗',
    desc: 'Create recipes, mark ★ Featured, search & paginate',
    href: '/dashboard/content?type=recipes&courseId=beej_sanskar',
    badge: 'Manage in CMS →',
  },
  {
    id: 'conception_poses',
    title: 'Conception-Helping Poses',
    emoji: '🧘‍♀️',
    desc: 'Fertility yoga, Pranayama & Kumbhaka',
    href: '/dashboard/content?type=conception-poses&courseId=beej_sanskar',
    badge: 'Manage in CMS →',
  },
  {
    id: 'music',
    title: 'Raga & Soothing Music',
    emoji: '🎵',
    desc: '432Hz classical ragas & instrumental audio',
    href: '/dashboard/content?type=audios&courseId=beej_sanskar',
    badge: 'Manage in CMS →',
  },
  {
    id: 'fertility_tracker',
    title: 'Fertility Tracker',
    emoji: '🌸',
    desc: 'Ovulation & fertile window tracker (Mobile App)',
    href: null,
    badge: 'Active in App',
  },
  {
    id: 'daily_progress',
    title: 'Daily Progress Report',
    emoji: '📊',
    desc: '150-day daily routine completion log (Mobile App)',
    href: null,
    badge: 'Active in App',
  },
];

const COURSE_CATEGORIES_MAP: Record<string, Array<{ category: string; activities: string }>> = {
  beej_sanskar: [
    { category: 'Yoga', activities: 'Daily group yoga; monthly one-to-one session' },
    { category: 'Diet and Nutrition', activities: 'Diet plan' },
    { category: 'Meditation', activities: 'Meditation; Yoga Nidra (yogic sleep)' },
    { category: 'Music', activities: 'Ragas (classical melodies); instrumental soothing music' },
    { category: 'Hymn Recitation', activities: 'Stotra recitation' },
    { category: 'Brainopedia', activities: 'Brainopedia content' },
    { category: 'Astrology-Based Guidance', activities: 'Remedies; affirmations' },
    { category: 'Spiritual Corner', activities: 'Mantra chanting; evening prayer (Sandhya Prarthana)' },
    { category: 'Pampering', activities: 'Self-care; hobby; reading' },
    { category: 'Couple as a Team', activities: 'Bonding; couple exercises' },
  ],
  garbhdhaan_sanskar: [
    { category: 'Muhurat & Auspicious Windows', activities: 'Auspicious time windows and dates based on Muhurat' },
    { category: 'Vedic Mantras & Prayer', activities: 'Vedic mantras; Daily evening prayer' },
    { category: 'Garbhadhan Ceremony', activities: 'Garbhadhan (conception) ceremony; Resolution ritual – Sankalp (live)' },
    { category: 'Meditation & Yoga', activities: 'Garbhadhan meditation session; Yoga' },
    { category: 'Garbhadhan Music', activities: 'Special Garbhadhan music' },
    { category: 'Satsang & Support', activities: 'Satsang (spiritual gathering); Support companion (Sahayata Sakhi)' },
    { category: 'Expert Sessions', activities: 'Diet expert; Gynaecologist session (live); Astro support; Special sessions' },
  ],
  garbh_sanskar: [
    { category: 'Vedic Rituals', activities: 'Sankalp Pujan; Pumsavan Sanskar; Simanton Sanskar; Suprajaa Santanotpatti Havan' },
    { category: 'Garbh Samvad', activities: 'Conversations with the baby' },
    { category: 'Pregnancy Music', activities: 'Garbh Sangeet based on various ragas' },
    { category: 'Yoga & Pranayama', activities: 'Daily prenatal yoga & breathing' },
    { category: 'Stories & Puzzles', activities: 'Moral stories; Puzzles and riddles' },
    { category: 'Diet & Nutrition', activities: 'Satvik pregnancy diet & nutrition' },
    { category: 'Vedic Mantras & Prayer', activities: 'Vedic mantras; Ishta Mantra; Garbh Kalyan Prarthana' },
    { category: 'Brainopedia & Library', activities: 'Brainopedia; Library; Doctor Corner; Astro routine' },
  ],
  post_natal: [
    { category: 'Nutrition & Lactation', activities: 'Postpartum strength; Lactation nutrition' },
    { category: 'Yoga & Exercise', activities: 'Postpartum poses; Pranayama' },
    { category: 'Baby Care & Massage', activities: 'Infant massage; Loi (traditional baby-care practice); Exercise' },
    { category: 'Feeding & Diapering', activities: 'How to breastfeed; Burping; Hiccups; Langot & Dry sheet' },
    { category: 'Baby Hygiene & Sleep', activities: 'Bath, nose/oral care; Swaddling; Lullabies & sleep posture' },
    { category: 'Mother Self-Care & Relaxing Zone', activities: 'Music; Yoga Nidra; Meditation; Reading; Hobbies; Meri Apni Sakhi' },
    { category: 'Spiritual Support', activities: 'Ishta Mantra chanting; Festival sessions; Sandhya Prarthana' },
  ],
  prodigy: [
    { category: 'Sensory Development', activities: 'Activities video; written guideline (0–36m)' },
    { category: 'Motor Development', activities: 'Activities video; written guideline' },
    { category: 'Cognitive Development', activities: 'Activities video; written guideline' },
    { category: 'Emotional Development', activities: 'Activities video; written guideline' },
    { category: 'Social Development', activities: 'Activities video; written guideline' },
    { category: 'Language Development', activities: 'Activities video; written guideline' },
  ],
  parenting: [
    { category: 'Understanding Child Development', activities: 'Age-wise milestones and development needs' },
    { category: 'Positive Parenting & Bonding', activities: 'Love; bonding; attachment and responsive care' },
    { category: 'Communication Skills', activities: 'Active listening, storytelling and talking' },
    { category: 'Managing Child Behaviour', activities: 'Tantrums, anger, discipline and screen time' },
    { category: 'Emotional Development', activities: 'Identifying and managing children’s emotions' },
    { category: 'Health, Nutrition and Hygiene', activities: 'Healthy food, sleep, hygiene and safety' },
    { category: 'Learning Through Play', activities: 'Sensory, creative and cognitive activities' },
    { category: 'Building Confident Children', activities: 'Independence, self-esteem and parent-child bonding' },
    { category: 'Values for Children (Santan Values)', activities: 'Daily task; moral values; astro parenting' },
  ],
  bal_sanskar: [
    { category: 'Story Library', activities: 'Moral, mythological & character stories' },
    { category: 'Shloka Audio', activities: 'Daily Sanskrit shloka recitation' },
    { category: 'Vedic Knowledge & Rituals', activities: 'Naamkaran, Nishkraman, Annaprashan, Chudakarm, Karnavedha, Vidyarambh' },
    { category: 'IQ Activities', activities: 'Memory, pattern & logic brain exercises' },
    { category: 'Audio & Meditation', activities: 'Soothing chants & focus melodies' },
  ],
  astrology: [
    { category: 'Couple Birth Chart Intake', activities: 'Name, DOB, POB & TOB of both partners' },
    { category: 'Horoscope & Gemstone Advice', activities: 'Horoscope analysis; Gemstone advice' },
    { category: 'Remedies & PDF Report', activities: 'Vedic remedies; Consultation & PDF report' },
  ],
};

const COURSE_PILLAR_LABELS: Record<
  string,
  { p1: string; p1Sub: string; p2: string; p2Sub: string; p3: string; p3Sub: string; p4: string; p4Sub: string }
> = {
  beej_sanskar: {
    p1: '1. Spiritual Corner & Stotra',
    p1Sub: 'Mantra chanting & Sandhya Prarthana',
    p2: '2. Couple as a Team & Bonding',
    p2Sub: 'Partner exercises & Sankalpa',
    p3: '3. Brainopedia & Astrology Guidance',
    p3Sub: 'Remedies, affirmations & Brainopedia',
    p4: '4. Fertility Yoga & Kumbhaka',
    p4Sub: 'Asanas, Pranayama & Yoga Nidra',
  },
  garbhdhaan_sanskar: {
    p1: '1. Vedic Mantras & Evening Prayer',
    p1Sub: 'Auspicious Muhurat chanting',
    p2: '2. Live Sankalp & Ceremony',
    p2Sub: 'Garbhadhan meditation & bonding',
    p3: '3. Satsang & Astro Support',
    p3Sub: 'Sahayata Sakhi & spiritual gathering',
    p4: '4. Conception Yoga & Meditation',
    p4Sub: 'Stress relief & mind-body harmony',
  },
  post_natal: {
    p1: '1. Ishta Mantra & Sandhya Prarthana',
    p1Sub: 'Spiritual recovery & calm',
    p2: '2. Baby Care, Massage & Loi',
    p2Sub: 'Feeding, burping & baby hygiene',
    p3: '3. Mother Self-Care & Relaxing Zone',
    p3Sub: 'Hobbies, reading & Meri Apni Sakhi',
    p4: '4. Postpartum Yoga & Pranayama',
    p4Sub: 'Normal / C-section safe recovery',
  },
  prodigy: {
    p1: '1. Language & Phonetics',
    p1Sub: '0–36m sound & speech play',
    p2: '2. Emotional & Social Bonding',
    p2Sub: 'Responsive parent-child interaction',
    p3: '3. Sensory & Cognitive Video',
    p3Sub: 'Brain & motor stimulation activity',
    p4: '4. Motor Development Activity',
    p4Sub: 'Age-slab physical coordination',
  },
  parenting: {
    p1: '1. Santan Values & Moral Task',
    p1Sub: 'Daily character & astro parenting',
    p2: '2. Communication & Bonding',
    p2Sub: 'Active listening & storytelling',
    p3: '3. Learning Through Play',
    p3Sub: 'Sensory, creative & cognitive play',
    p4: '4. Managing Behaviour & Routine',
    p4Sub: 'Discipline & screen-time balance',
  },
  bal_sanskar: {
    p1: '1. Morning Shloka & Gayatri',
    p1Sub: 'Child-friendly Sanskrit chanting',
    p2: '2. Vedic Knowledge & Sanskars',
    p2Sub: 'Naamkaran, Annaprashan & Vidyarambh',
    p3: '3. IQ Activities & Brain Games',
    p3Sub: 'Memory, pattern & logic puzzles',
    p4: '4. Kids Yoga & Suryanamaskar',
    p4Sub: 'Focus, posture & breathwork',
  },
  astrology: {
    p1: '1. Planetary Remedy & Mantra',
    p1Sub: 'Personalized Nakshatra chanting',
    p2: '2. Couple Birth Chart & Muhurat',
    p2Sub: 'DOB, POB & TOB consultation prep',
    p3: '3. Gemstone & Jyotish Guidance',
    p3Sub: 'Horoscope insights & affirmations',
    p4: '4. Nadi Shodhana & Meditation',
    p4Sub: 'Calm mental alignment',
  },
  garbh_sanskar: {
    p1: '1. Morning Mantra & Shloka',
    p1Sub: 'Dawn spiritual vibration',
    p2: '2. Garbh Samvad (Womb Talk)',
    p2Sub: 'Mother & Father bonding script',
    p3: '3. Brain Stimulation Game',
    p3Sub: 'Cognitive development challenge',
    p4: '4. Prenatal Yoga & Breathing',
    p4Sub: 'Safe trimester movement',
  },
};

function createDefaultReadingPages(): ReadingPageItem[] {
  return [
    {
      id: `pg_init_${Date.now()}`,
      pageNumber: 1,
      heading: 'Page 1: Introduction',
      body: '',
      imageUrl: '',
    },
  ];
}

function createDefaultQuizConfig(): QuizConfig {
  return {
    instructions: 'Select the best answer for each question.',
    passingPercentage: 60,
    timeLimitMinutes: undefined,
    maxAttempts: 3,
    randomizeQuestions: false,
    showAnswersAfterSubmit: true,
    displayMode: 'one_by_one',
    quizAttachments: [],
    questions: [
      {
        id: 'qq_init_1',
        questionText: '',
        explanation: '',
        order: 1,
        options: [
          { id: 'opt_init_a', label: 'A', text: '', isCorrect: true },
          { id: 'opt_init_b', label: 'B', text: '', isCorrect: false },
          { id: 'opt_init_c', label: 'C', text: '', isCorrect: false },
          { id: 'opt_init_d', label: 'D', text: '', isCorrect: false },
        ],
        attachments: [],
      },
    ],
  };
}

function inferActivityContentType(act: any): ActivityContentType {
  if (act?.contentType && ['audio', 'video', 'photo', 'reading', 'quiz', 'game'].includes(act.contentType)) {
    return act.contentType as ActivityContentType;
  }
  if (act?.gameConfig?.gameType) return 'game';
  if (act?.quizConfig?.questions?.length > 0 || act?.quiz) return 'quiz';
  if (Array.isArray(act?.readingPages) && act.readingPages.length > 0) return 'reading';
  if (Array.isArray(act?.galleryPhotos) && act.galleryPhotos.length > 0) return 'photo';
  const mediaStr = String(act?.audioUrl || act?.mediaUrl || '').toLowerCase();
  const typeStr = String(act?.type || '').toLowerCase();
  if (act?.audioUrl || /\.(mp3|wav|m4a|ogg|aac)(\?|$)/i.test(mediaStr) || typeStr.includes('audio')) {
    return 'audio';
  }
  return 'video';
}

export default function DailyActivitiesPage() {
  const currentUser = api.getStoredUser();
  const assignedCourses: string[] =
    currentUser?.role === 'course_master' && Array.isArray(currentUser?.assignedCourses)
      ? currentUser.assignedCourses
      : [];
  const availableCourses =
    assignedCourses.length > 0
      ? COURSE_LIST.filter((c) => assignedCourses.includes(c.id))
      : COURSE_LIST;
  const [selectedCourse, setSelectedCourse] = useState<string>(availableCourses[0]?.id || 'parenting');
  const [courseActivities, setCourseActivities] = useState<any[]>([]);
  const [courseActivitiesLoaded, setCourseActivitiesLoaded] = useState(false);
  const [courseActivitiesLoading, setCourseActivitiesLoading] = useState(true);
  const [courseLoadError, setCourseLoadError] = useState<string | null>(null);
  const [courseSaveError, setCourseSaveError] = useState<string | null>(null);
  const [savingCourseActivity, setSavingCourseActivity] = useState(false);
  const [activityFilter, setActivityFilter] = useState<'all' | 'daily' | 'weekly' | 'monthly'>('all');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('all');
  const [dayListFilter, setDayListFilter] = useState<'all' | number>('all');
  const [urlHydrated, setUrlHydrated] = useState(false);
  const [uploadingActivityMedia, setUploadingActivityMedia] = useState(false);
  const [editingActivityId, setEditingActivityId] = useState<string | null>(null);
  const [queuedBundle, setQueuedBundle] = useState<any[]>([]);
  const [calendarViewMode, setCalendarViewMode] = useState<'daily' | 'weekly' | 'monthly'>('daily');
  const [selectedWeek, setSelectedWeek] = useState<number>(1);
  const [applyScope, setApplyScope] = useState<'day' | 'week' | 'month'>('day');
  const [showPendingDetails, setShowPendingDetails] = useState(false);
  const [builderTab, setBuilderTab] = useState<'media' | 'zoom'>('media');
  const [activeContentType, setActiveContentType] = useState<ActivityContentType>('video');
  const [allZoomClasses, setAllZoomClasses] = useState<any[]>([]);
  const [savingZoom, setSavingZoom] = useState(false);
  const [editingZoomId, setEditingZoomId] = useState<string | null>(null);
  const [copiedZoomId, setCopiedZoomId] = useState<string | null>(null);
  const [showCopyPanel, setShowCopyPanel] = useState(false);
  const [copyStatusMsg, setCopyStatusMsg] = useState<string | null>(null);
  const [copyConfig, setCopyConfig] = useState({
    mode: 'day' as 'day' | 'week' | 'month',
    srcMonth: '1',
    srcWeek: '1',
    srcDay: '1',
    dayTarget: 'next6' as 'next6' | 'rest_of_month' | 'specific',
    dstMonth: '2',
    dstWeek: '2',
    dstDay: '2',
    includeWeeklyDailyInMonth: 'monthly_only' as 'monthly_only' | 'all_layers',
    includeDailyInWeek: 'weekly_and_daily' as 'weekly_only' | 'weekly_and_daily',
  });
  const [zoomForm, setZoomForm] = useState({
    title: '',
    description: '',
    coverImageUrl: '',
    category: 'Yoga',
    mentorName: 'Dr. Kavita Sharma',
    meetingDate: '',
    startTime: '',
    endTime: '',
    timeZone: 'Asia/Kolkata',
    platform: 'Zoom',
    durationMinutes: '45',
    meetingUrl: '',
    recordingUrl: '',
    status: 'scheduled' as 'scheduled' | 'live' | 'completed' | 'cancelled',
    tags: [] as string[],
  });
  const [courseActForm, setCourseActForm] = useState({
    title: '',
    moduleName: PARENTING_MODULES[0],
    scheduleType: 'daily' as 'daily' | 'weekly' | 'monthly',
    monthNumber: '1',
    weekNumber: '1',
    dayNumber: '1',
    scheduledDate: '',
    time: '09:00 AM',
    duration: '15m',
    icon: '🌟',
    description: '',
    thumbnailUrl: '',
    status: 'published' as 'published' | 'draft',
    tags: [] as string[],
    galleryPhotos: [] as GalleryPhotoItem[],
    readingPages: [
      { id: 'pg_init_1', pageNumber: 1, heading: 'Page 1: Introduction', body: '', imageUrl: '' },
    ] as ReadingPageItem[],
    quizConfig: {
      instructions: 'Select the best answer for each question.',
      passingPercentage: 60,
      timeLimitMinutes: undefined as number | undefined,
      maxAttempts: 3,
      randomizeQuestions: false,
      showAnswersAfterSubmit: true,
      displayMode: 'one_by_one' as 'one_by_one' | 'all',
      quizAttachments: [],
      questions: [
        {
          id: 'qq_init_1',
          questionText: '',
          explanation: '',
          order: 1,
          options: [
            { id: 'opt_init_a', label: 'A', text: '', isCorrect: true },
            { id: 'opt_init_b', label: 'B', text: '', isCorrect: false },
            { id: 'opt_init_c', label: 'C', text: '', isCorrect: false },
            { id: 'opt_init_d', label: 'D', text: '', isCorrect: false },
          ],
          attachments: [],
        },
      ],
    } as QuizConfig,
    gameConfig: {
      gameType: 'memory',
      instructions: '',
      targetScore: 50,
    } as GameConfig,
    mediaUrl: '',
    mediaItems: [] as Array<{
      id: string;
      mediaType: 'video' | 'image' | 'audio';
      title: string;
      description: string;
      url: string;
    }>,
  });
  const [mediaDraft, setMediaDraft] = useState({
    mediaType: 'video' as 'video' | 'image' | 'audio',
    title: '',
    description: '',
    url: '',
  });
  const [mediaDraftError, setMediaDraftError] = useState<string | null>(null);
  const [courseSavedMsg, setCourseSavedMsg] = useState(false);

  const [selectedMonth, setSelectedMonth] = useState<number>(1);
  const [selectedDay, setSelectedDay] = useState<number>(1);
  const [schedule, setSchedule] = useState<DailySchedule>(DEFAULT_DAYS_SCHEDULE[1]!);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [showAddActivity, setShowAddActivity] = useState(false);
  const [newAct, setNewAct] = useState({
    title: '',
    type: 'Wellness',
    duration: '15 mins',
    description: '',
    mediaUrl: '',
  });

  const handleAddCustomActivity = () => {
    if (!newAct.title.trim()) return;
    const created: CustomActivity = {
      id: `act_custom_${Date.now()}`,
      title: newAct.title.trim(),
      type: newAct.type,
      duration: newAct.duration || '15 mins',
      description: newAct.description.trim(),
      mediaUrl: newAct.mediaUrl.trim(),
    };
    setSchedule((prev) => ({
      ...prev,
      customActivities: [...(prev.customActivities || []), created],
    }));
    setNewAct({ title: '', type: 'Wellness', duration: '15 mins', description: '', mediaUrl: '' });
    setShowAddActivity(false);
  };

  const handleRemoveCustomActivity = (id: string) => {
    setSchedule((prev) => ({
      ...prev,
      customActivities: (prev.customActivities || []).filter((a) => a.id !== id),
    }));
  };

  const activeMilestone =
    VEDIC_MONTH_MILESTONES.find((m) => m.month === selectedMonth) || VEDIC_MONTH_MILESTONES[3]!;

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const cid = params.get('courseId');
      const cat = params.get('category');
      const freq = params.get('freq');
      const monthParam = Number(params.get('month'));
      const dayParam = Number(params.get('day'));
      const tabParam = params.get('tab');

      if (cid && availableCourses.some((c) => c.id === cid)) {
        setSelectedCourse(cid);
        const firstCat = (COURSE_CATEGORIES_MAP[cid] || [])[0]?.category;
        if (cat) {
          setSelectedCategoryFilter(cat);
          setCourseActForm((p) => ({ ...p, moduleName: cat }));
          setZoomForm((z) => ({ ...z, category: cat }));
        } else if (cid === 'beej_sanskar') {
          setCourseActForm((p) => ({ ...p, moduleName: firstCat || BEEJ_SANSKAR_MODULES[0] }));
        } else if (firstCat) {
          setCourseActForm((p) => ({ ...p, moduleName: firstCat }));
        }
      } else if (cat) {
        setSelectedCategoryFilter(cat);
        setCourseActForm((p) => ({ ...p, moduleName: cat }));
        setZoomForm((z) => ({ ...z, category: cat }));
      }

      if (freq === 'daily' || freq === 'weekly' || freq === 'monthly' || freq === 'all') {
        setActivityFilter(freq);
      }
      if (monthParam >= 1 && monthParam <= 9) {
        setSelectedMonth(monthParam);
        setCourseActForm((p) => ({ ...p, monthNumber: String(monthParam) }));
      }
      if (dayParam >= 1 && dayParam <= 30) {
        setSelectedDay(dayParam);
        setSelectedWeek(Math.floor((dayParam - 1) / 7) + 1);
        setCourseActForm((p) => ({ ...p, dayNumber: String(dayParam) }));
      }
      const viewParam = params.get('view');
      if (viewParam === 'daily' || viewParam === 'weekly' || viewParam === 'monthly') {
        setCalendarViewMode(viewParam);
        setCourseActForm((p) => ({ ...p, scheduleType: viewParam }));
        setApplyScope(viewParam === 'weekly' ? 'week' : viewParam === 'monthly' ? 'month' : 'day');
      }
      if (tabParam === 'zoom' || tabParam === 'media') {
        setBuilderTab(tabParam);
      }
      setUrlHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!urlHydrated || typeof window === 'undefined') return;
    const qs = new URLSearchParams();
    qs.set('courseId', selectedCourse);
    if (selectedCategoryFilter && selectedCategoryFilter !== 'all') {
      qs.set('category', selectedCategoryFilter);
    }
    if (activityFilter && activityFilter !== 'all') {
      qs.set('freq', activityFilter);
    }
    qs.set('month', String(selectedMonth));
    qs.set('day', String(selectedDay));
    qs.set('view', calendarViewMode);
    if (builderTab === 'zoom') {
      qs.set('tab', 'zoom');
    }
    const nextUrl = `${window.location.pathname}?${qs.toString()}`;
    window.history.replaceState(null, '', nextUrl);
  }, [urlHydrated, selectedCourse, selectedCategoryFilter, activityFilter, selectedMonth, selectedDay, calendarViewMode, builderTab]);

  useEffect(() => {
    fetchSchedule(selectedMonth, selectedDay, selectedCourse);
  }, [selectedMonth, selectedDay, selectedCourse]);

  const loadZoomClasses = () => {
    api
      .listClasses()
      .then((res) => {
        if (res?.success && Array.isArray(res.data)) {
          setAllZoomClasses(res.data);
        }
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadZoomClasses();
  }, []);

  const handleScheduleMonthlyZoom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!zoomForm.title.trim() || !zoomForm.meetingUrl.trim()) return;
    setSavingZoom(true);
    try {
      if (editingZoomId) {
        await api.deleteClass(editingZoomId);
      }
      const combinedStart =
        zoomForm.meetingDate && zoomForm.startTime && !zoomForm.startTime.includes('T')
          ? `${zoomForm.meetingDate}T${zoomForm.startTime}`
          : zoomForm.startTime || new Date(Date.now() + 86400000).toISOString();
      await api.createClass({
        title: zoomForm.title.trim(),
        subtitle: `${COURSE_LIST.find((c) => c.id === selectedCourse)?.label || selectedCourse} • ${zoomForm.category}`,
        description: zoomForm.description.trim() || undefined,
        coverImageUrl: zoomForm.coverImageUrl.trim() || undefined,
        mentorName: zoomForm.mentorName.trim() || 'AstroBaby Expert',
        startTime: combinedStart,
        durationMinutes: Number(zoomForm.durationMinutes) || 45,
        meetingUrl: zoomForm.meetingUrl.trim(),
        programId: selectedCourse,
        category: zoomForm.category,
      });
      setEditingZoomId(null);
      setZoomForm({
        title: '',
        description: '',
        coverImageUrl: '',
        category: courseActForm.moduleName || 'Yoga',
        mentorName: 'Dr. Kavita Sharma',
        meetingDate: '',
        startTime: '',
        endTime: '',
        timeZone: 'Asia/Kolkata',
        platform: 'Zoom',
        durationMinutes: '45',
        meetingUrl: '',
        recordingUrl: '',
        status: 'scheduled',
        tags: [],
      });
      loadZoomClasses();
      setCourseSavedMsg(true);
      setTimeout(() => setCourseSavedMsg(false), 3000);
    } finally {
      setSavingZoom(false);
    }
  };

  const handleEditZoomClass = (cls: any) => {
    const joinLink = cls.meetingUrl || cls.zoomLink || cls.joinUrl || '';
    const startStr = cls.startTime ? String(cls.startTime) : '';
    setEditingZoomId(cls.id);
    setBuilderTab('zoom');
    setZoomForm({
      title: cls.title || '',
      description: cls.description || '',
      coverImageUrl: cls.coverImageUrl || '',
      category: cls.category || selectedCategoryFilter || 'Yoga',
      mentorName: cls.mentorName || 'Dr. Kavita Sharma',
      meetingDate: startStr.slice(0, 10),
      startTime: startStr.includes('T') ? startStr.slice(11, 16) : startStr.slice(0, 16),
      endTime: '',
      timeZone: cls.timeZone || 'Asia/Kolkata',
      platform: cls.platform || 'Zoom',
      durationMinutes: String(cls.durationMinutes || '45'),
      meetingUrl: joinLink,
      recordingUrl: cls.recordingUrl || '',
      status: cls.status || 'scheduled',
      tags: Array.isArray(cls.tags) ? cls.tags : [],
    });
    if (typeof document !== 'undefined') {
      document.getElementById('activity-upload-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleDeleteZoomClass = async (classId: string) => {
    try {
      await api.deleteClass(classId);
      if (editingZoomId === classId) setEditingZoomId(null);
      loadZoomClasses();
    } catch (err: any) {
      alert(err?.message || 'Failed to delete Zoom session');
    }
  };

  const handleCopyZoomLink = async (cls: any) => {
    const joinLink = cls.meetingUrl || cls.zoomLink || cls.joinUrl;
    if (!joinLink) return;
    try {
      await navigator.clipboard.writeText(joinLink);
      setCopiedZoomId(cls.id);
      setTimeout(() => setCopiedZoomId(null), 2000);
    } catch {
      // Fallback
    }
  };

  const loadCourseActivities = async (courseId: string) => {
    setCourseActivitiesLoading(true);
    setCourseLoadError(null);
    try {
      const res = await api.getCourseActivities(courseId);
      if (res?.success && Array.isArray(res.data?.activities)) {
        setCourseActivities(res.data.activities);
        setCourseActivitiesLoaded(true);
        setCourseLoadError(null);
      } else {
        setCourseActivitiesLoaded(false);
        setCourseLoadError('Unable to verify saved activities from server. Saving is paused to prevent data loss.');
      }
    } catch (err: any) {
      setCourseActivitiesLoaded(false);
      setCourseLoadError(
        err?.message || 'Failed to load course activities from server. Please check your session and retry.'
      );
    } finally {
      setCourseActivitiesLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    setCourseActivitiesLoaded(false);
    setCourseActivitiesLoading(true);
    setCourseLoadError(null);
    setCourseSaveError(null);

    api
      .getCourseActivities(selectedCourse)
      .then((res) => {
        if (cancelled) return;
        if (res?.success && Array.isArray(res.data?.activities)) {
          setCourseActivities(res.data.activities);
          setCourseActivitiesLoaded(true);
          setCourseLoadError(null);
        } else {
          setCourseActivitiesLoaded(false);
          setCourseLoadError('Unable to verify saved activities from server. Saving is paused to prevent data loss.');
        }
      })
      .catch((err: any) => {
        if (cancelled) return;
        setCourseActivitiesLoaded(false);
        setCourseLoadError(
          err?.message || 'Failed to load course activities from server. Please check your session and retry.'
        );
      })
      .finally(() => {
        if (!cancelled) setCourseActivitiesLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedCourse]);

  const handleAddMediaDraftToActivity = () => {
    const targetUrl = mediaDraft.url.trim();
    const targetTitle = mediaDraft.title.trim();
    if (!targetUrl || !targetTitle) {
      setMediaDraftError('Please enter a Photo/Video Title and upload or paste a Media URL first.');
      return;
    }
    setMediaDraftError(null);
    const item = {
      id: `med_${Date.now()}`,
      mediaType: mediaDraft.mediaType,
      title: targetTitle,
      description: mediaDraft.description.trim(),
      url: targetUrl,
    };
    setCourseActForm((p) => ({
      ...p,
      mediaItems: [...p.mediaItems, item],
      mediaUrl: p.mediaUrl || targetUrl,
    }));
    setMediaDraft({ mediaType: mediaDraft.mediaType, title: '', description: '', url: '' });
  };

  const resetCourseActFormInputs = (dayOverride?: number, monthOverride?: number) => {
    setCourseActForm((prev) => ({
      ...prev,
      title: '',
      monthNumber: monthOverride ? String(monthOverride) : prev.monthNumber,
      dayNumber: dayOverride ? String(dayOverride) : prev.dayNumber,
      time: '09:00 AM',
      duration: '15m',
      icon: '🌟',
      description: '',
      thumbnailUrl: '',
      status: 'published',
      tags: [],
      galleryPhotos: [],
      mediaUrl: '',
      mediaItems: [],
      readingPages: createDefaultReadingPages(),
      quizConfig: createDefaultQuizConfig(),
      gameConfig: { gameType: 'memory', instructions: '', targetScore: 50 } as GameConfig,
    }));
    setMediaDraft({ mediaType: 'video', title: '', description: '', url: '' });
  };

  const buildCurrentModuleRecord = (idOverride?: string) => {
    const schedType = courseActForm.scheduleType || 'daily';
    const pendingDraftUrl = mediaDraft.url.trim();
    const finalMediaItems = [...courseActForm.mediaItems];
    if (pendingDraftUrl && mediaDraft.title.trim()) {
      finalMediaItems.push({
        id: `med_${Date.now()}`,
        mediaType: mediaDraft.mediaType,
        title: mediaDraft.title.trim(),
        description: mediaDraft.description.trim(),
        url: pendingDraftUrl,
      });
    }
    const baseDay = Math.max(1, Math.min(30, Number(courseActForm.dayNumber) || selectedDay || 1));
    const baseWeek = Math.max(1, Math.min(5, Number(courseActForm.weekNumber) || selectedWeek || 1));
    const baseMonth = Number(courseActForm.monthNumber) || selectedMonth || 1;
    const baseMediaUrl = finalMediaItems[0]?.url || courseActForm.mediaUrl.trim();
    const baseModuleName =
      courseActForm.moduleName ||
      (schedType === 'monthly'
        ? `Month ${baseMonth}`
        : schedType === 'weekly'
        ? `Week ${baseWeek}`
        : 'Daily Routine');

    return {
      id: idOverride || editingActivityId || `act_custom_${selectedCourse}_${schedType}_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      programId: selectedCourse,
      contentType: activeContentType,
      status: courseActForm.status || 'published',
      scheduleType: schedType,
      monthNumber: baseMonth,
      weekNumber: schedType === 'weekly' ? baseWeek : undefined,
      dayNumber: schedType === 'daily' ? baseDay : undefined,
      scheduledDate: courseActForm.scheduledDate || undefined,
      moduleName: baseModuleName,
      title: courseActForm.title.trim(),
      type:
        schedType === 'monthly'
          ? 'Monthly Programme'
          : schedType === 'weekly'
          ? 'Weekly Programme'
          : 'Daily Programme',
      time: courseActForm.time || '09:00 AM',
      duration: courseActForm.duration || '15m',
      icon: courseActForm.icon || '🌟',
      description: courseActForm.description.trim(),
      thumbnailUrl: courseActForm.thumbnailUrl.trim() || undefined,
      bannerUrl: courseActForm.thumbnailUrl.trim() || undefined,
      tags: courseActForm.tags || [],
      galleryPhotos: activeContentType === 'photo' ? courseActForm.galleryPhotos : undefined,
      readingPages: activeContentType === 'reading' ? courseActForm.readingPages : undefined,
      quizConfig: activeContentType === 'quiz' ? courseActForm.quizConfig : undefined,
      gameConfig: activeContentType === 'game' ? courseActForm.gameConfig : undefined,
      mediaUrl: baseMediaUrl,
      mediaItems: finalMediaItems,
    };
  };

  const handleQueueCurrentItem = () => {
    if (!courseActForm.title.trim()) return;
    const rec = buildCurrentModuleRecord();
    setQueuedBundle((prev) => [...prev, rec]);
    resetCourseActFormInputs();
  };

  const fetchFreshCourseActivities = async () => {
    const fresh = await api.getCourseActivities(selectedCourse);
    if (!fresh?.success || !Array.isArray(fresh.data?.activities)) {
      throw new Error('Could not verify existing activities on server before saving.');
    }
    return fresh.data.activities as any[];
  };

  const handleAddCourseModuleActivity = async () => {
    if (!courseActivitiesLoaded || courseLoadError) {
      setCourseSaveError('Cannot save while course activities failed to load. Click Retry Load first.');
      return;
    }
    setCourseSaveError(null);

    if (editingActivityId) {
      if (!courseActForm.title.trim()) {
        setCourseSaveError('Please enter an activity title before saving.');
        return;
      }
      setSavingCourseActivity(true);
      try {
        const builtRecord = buildCurrentModuleRecord(editingActivityId);
        const serverList = await fetchFreshCourseActivities();
        const exists = serverList.some((a) => a.id === editingActivityId);
        const nextList = exists
          ? serverList.map((a) => (a.id === editingActivityId ? builtRecord : a))
          : [...serverList, builtRecord];
        const saveRes: any = await api.saveCourseActivities(selectedCourse, nextList);
        if (saveRes?.success === false) {
          throw new Error(saveRes?.message || 'Failed to save activity changes.');
        }
        setCourseActivities(nextList);
        setEditingActivityId(null);
        setApplyScope(calendarViewMode === 'weekly' ? 'week' : calendarViewMode === 'monthly' ? 'month' : 'day');
        resetCourseActFormInputs(selectedDay, selectedMonth);
        setCourseSavedMsg(true);
        setTimeout(() => setCourseSavedMsg(false), 2500);
      } catch (err: any) {
        setCourseSaveError(err?.message || 'Failed to save activity changes. Your previous data was preserved.');
      } finally {
        setSavingCourseActivity(false);
      }
      return;
    }

    const itemsToPublish = [...queuedBundle];
    if (courseActForm.title.trim()) {
      itemsToPublish.push(buildCurrentModuleRecord());
    }
    if (itemsToPublish.length === 0) {
      setCourseSaveError('Please enter an activity title or add an item to the queue first.');
      return;
    }

    setSavingCourseActivity(true);
    try {
      const serverList = await fetchFreshCourseActivities();
      const newIds = new Set(itemsToPublish.map((i) => i.id));
      const nextList = [...serverList.filter((a) => !newIds.has(a.id)), ...itemsToPublish];
      const saveRes: any = await api.saveCourseActivities(selectedCourse, nextList);
      if (saveRes?.success === false) {
        throw new Error(saveRes?.message || 'Failed to publish activities.');
      }
      setCourseActivities(nextList);
      setQueuedBundle([]);
      setApplyScope(calendarViewMode === 'weekly' ? 'week' : calendarViewMode === 'monthly' ? 'month' : 'day');
      resetCourseActFormInputs(selectedDay, selectedMonth);
      setCourseSavedMsg(true);
      setTimeout(() => setCourseSavedMsg(false), 2500);
    } catch (err: any) {
      setCourseSaveError(err?.message || 'Failed to publish activity. Please retry.');
    } finally {
      setSavingCourseActivity(false);
    }
  };

  const handleDeleteCourseModuleActivity = async (id: string) => {
    if (!courseActivitiesLoaded || courseLoadError) {
      setCourseSaveError('Cannot delete while course activities failed to load. Click Retry Load first.');
      return;
    }
    setCourseSaveError(null);
    setSavingCourseActivity(true);
    try {
      const serverList = await fetchFreshCourseActivities();
      const nextList = serverList.filter((a) => a.id !== id);
      const saveRes: any = await api.saveCourseActivities(selectedCourse, nextList);
      if (saveRes?.success === false) {
        throw new Error(saveRes?.message || 'Failed to delete activity.');
      }
      if (editingActivityId === id) {
        setEditingActivityId(null);
        resetCourseActFormInputs(selectedDay, selectedMonth);
      }
      setCourseActivities(nextList);
    } catch (err: any) {
      setCourseSaveError(err?.message || 'Failed to delete activity.');
    } finally {
      setSavingCourseActivity(false);
    }
  };

  const handleCloneActivityToScope = async (act: any, scope: 'week' | 'month') => {
    if (!courseActivitiesLoaded || courseLoadError) {
      setCourseSaveError('Cannot clone while course activities failed to load.');
      return;
    }
    setCourseSaveError(null);
    const baseDay = Math.max(1, Math.min(30, Number(act.dayNumber) || selectedDay || 1));
    const baseMonth = Number(act.monthNumber) || selectedMonth || 1;
    let targetDays: number[] = [];
    if (scope === 'week') {
      const weekStart = Math.floor((baseDay - 1) / 7) * 7 + 1;
      const weekEnd = Math.min(30, weekStart + 6);
      targetDays = Array.from({ length: weekEnd - weekStart + 1 }, (_, i) => weekStart + i);
    } else {
      targetDays = Array.from({ length: 30 }, (_, i) => i + 1);
    }

    setSavingCourseActivity(true);
    try {
      const serverList = await fetchFreshCourseActivities();
      const existingDays = new Set(
        serverList
          .filter(
            (a) =>
              String(a.moduleName || '').toLowerCase() === String(act.moduleName || '').toLowerCase() &&
              String(a.title || '').toLowerCase() === String(act.title || '').toLowerCase() &&
              (a.monthNumber ? Number(a.monthNumber) === baseMonth : baseMonth === 1)
          )
          .map((a) => Number(a.dayNumber))
      );

      const nowTs = Date.now();
      const cloned = targetDays
        .filter((d) => !existingDays.has(d))
        .map((d, idx) => ({
          ...act,
          id: `act_custom_${selectedCourse}_${nowTs}_clone_m${baseMonth}_d${d}_${idx}`,
          monthNumber: baseMonth,
          dayNumber: d,
          mediaItems: Array.isArray(act.mediaItems)
            ? act.mediaItems.map((mi: any, mIdx: number) => ({ ...mi, id: `${mi.id || 'm'}_c${d}_${mIdx}` }))
            : [],
        }));

      if (cloned.length === 0) return;
      const nextList = [...serverList, ...cloned];
      const saveRes: any = await api.saveCourseActivities(selectedCourse, nextList);
      if (saveRes?.success === false) {
        throw new Error(saveRes?.message || 'Failed to clone activity.');
      }
      setCourseActivities(nextList);
      setCourseSavedMsg(true);
      setTimeout(() => setCourseSavedMsg(false), 2500);
    } catch (err: any) {
      setCourseSaveError(err?.message || 'Failed to clone activity.');
    } finally {
      setSavingCourseActivity(false);
    }
  };

  const handleExecuteCopySchedule = async () => {
    const srcM = Number(copyConfig.srcMonth) || selectedMonth || 1;
    const srcW = Number(copyConfig.srcWeek) || selectedWeek || 1;
    const srcD = Number(copyConfig.srcDay) || selectedDay || 1;
    const dstM = Number(copyConfig.dstMonth) || srcM;
    const dstW = Number(copyConfig.dstWeek) || srcW;
    const dstD = Number(copyConfig.dstDay) || srcD;

    const catMatches = (a: any) =>
      selectedCategoryFilter === 'all'
        ? true
        : String(a.moduleName || '').toLowerCase() === selectedCategoryFilter.toLowerCase();

    const makeKey = (a: any) =>
      `${a.scheduleType || 'daily'}|${String(a.moduleName || '').toLowerCase()}|${String(a.title || '').toLowerCase()}|${a.monthNumber || 1}|${a.weekNumber || ''}|${a.dayNumber || ''}`;

    const existingKeys = new Set(courseActivities.map(makeKey));
    const additions: any[] = [];
    const nowTs = Date.now();

    if (copyConfig.mode === 'day') {
      const sourceItems = courseActivities.filter(
        (a) =>
          catMatches(a) &&
          (!a.scheduleType || a.scheduleType === 'daily') &&
          (a.monthNumber ? Number(a.monthNumber) === srcM : srcM === 1) &&
          Number(a.dayNumber) === srcD
      );
      let targets: Array<{ m: number; d: number }> = [];
      if (copyConfig.dayTarget === 'next6') {
        for (let d = srcD + 1; d <= Math.min(30, srcD + 6); d++) targets.push({ m: srcM, d });
      } else if (copyConfig.dayTarget === 'rest_of_month') {
        for (let d = srcD + 1; d <= 30; d++) targets.push({ m: srcM, d });
      } else {
        targets = [{ m: dstM, d: dstD }];
      }

      sourceItems.forEach((src, sIdx) => {
        targets.forEach((t, tIdx) => {
          const copyObj = {
            ...src,
            id: `act_copy_${selectedCourse}_${nowTs}_d_${sIdx}_${tIdx}`,
            scheduleType: 'daily',
            monthNumber: t.m,
            dayNumber: t.d,
            weekNumber: undefined,
            mediaItems: Array.isArray(src.mediaItems)
              ? src.mediaItems.map((mi: any, mIdx: number) => ({ ...mi, id: `${mi.id || 'm'}_cp_${tIdx}_${mIdx}` }))
              : [],
          };
          const key = makeKey(copyObj);
          if (!existingKeys.has(key)) {
            existingKeys.add(key);
            additions.push(copyObj);
          }
        });
      });
    } else if (copyConfig.mode === 'week') {
      const srcStart = (srcW - 1) * 7 + 1;
      const srcEnd = Math.min(30, srcW * 7);
      const dstStart = (dstW - 1) * 7 + 1;
      const dstEnd = Math.min(30, dstW * 7);

      const weeklySources = courseActivities.filter(
        (a) =>
          catMatches(a) &&
          a.scheduleType === 'weekly' &&
          (a.monthNumber ? Number(a.monthNumber) === srcM : srcM === 1) &&
          Number(a.weekNumber) === srcW
      );
      weeklySources.forEach((src, sIdx) => {
        const copyObj = {
          ...src,
          id: `act_copy_${selectedCourse}_${nowTs}_w_${sIdx}`,
          scheduleType: 'weekly',
          monthNumber: dstM,
          weekNumber: dstW,
          dayNumber: undefined,
          mediaItems: Array.isArray(src.mediaItems)
            ? src.mediaItems.map((mi: any, mIdx: number) => ({ ...mi, id: `${mi.id || 'm'}_cpw_${mIdx}` }))
            : [],
        };
        const key = makeKey(copyObj);
        if (!existingKeys.has(key)) {
          existingKeys.add(key);
          additions.push(copyObj);
        }
      });

      if (copyConfig.includeDailyInWeek === 'weekly_and_daily') {
        const dailySources = courseActivities.filter(
          (a) =>
            catMatches(a) &&
            (!a.scheduleType || a.scheduleType === 'daily') &&
            (a.monthNumber ? Number(a.monthNumber) === srcM : srcM === 1) &&
            Number(a.dayNumber) >= srcStart &&
            Number(a.dayNumber) <= srcEnd
        );
        dailySources.forEach((src, sIdx) => {
          const offset = Number(src.dayNumber) - srcStart;
          const targetDay = dstStart + offset;
          if (targetDay <= dstEnd) {
            const copyObj = {
              ...src,
              id: `act_copy_${selectedCourse}_${nowTs}_wd_${sIdx}`,
              scheduleType: 'daily',
              monthNumber: dstM,
              dayNumber: targetDay,
              weekNumber: undefined,
              mediaItems: Array.isArray(src.mediaItems)
                ? src.mediaItems.map((mi: any, mIdx: number) => ({ ...mi, id: `${mi.id || 'm'}_cpwd_${mIdx}` }))
                : [],
            };
            const key = makeKey(copyObj);
            if (!existingKeys.has(key)) {
              existingKeys.add(key);
              additions.push(copyObj);
            }
          }
        });
      }
    } else if (copyConfig.mode === 'month') {
      const monthSources = courseActivities.filter((a) => {
        if (!catMatches(a)) return false;
        const mMatches = a.monthNumber ? Number(a.monthNumber) === srcM : srcM === 1;
        if (!mMatches) return false;
        if (copyConfig.includeWeeklyDailyInMonth === 'monthly_only') {
          return a.scheduleType === 'monthly';
        }
        return true;
      });
      monthSources.forEach((src, sIdx) => {
        const copyObj = {
          ...src,
          id: `act_copy_${selectedCourse}_${nowTs}_m_${sIdx}`,
          monthNumber: dstM,
          mediaItems: Array.isArray(src.mediaItems)
            ? src.mediaItems.map((mi: any, mIdx: number) => ({ ...mi, id: `${mi.id || 'm'}_cpm_${mIdx}` }))
            : [],
        };
        const key = makeKey(copyObj);
        if (!existingKeys.has(key)) {
          existingKeys.add(key);
          additions.push(copyObj);
        }
      });
    }

    if (additions.length === 0) {
      setCopyStatusMsg('No new items to copy (source is empty or target already has identical items).');
      setTimeout(() => setCopyStatusMsg(null), 3500);
      return;
    }

    if (!courseActivitiesLoaded || courseLoadError) {
      setCourseSaveError('Cannot copy while course activities failed to load.');
      return;
    }
    setCourseSaveError(null);
    setSavingCourseActivity(true);
    try {
      const serverList = await fetchFreshCourseActivities();
      const serverKeys = new Set(serverList.map(makeKey));
      const safeAdditions = additions.filter((a) => !serverKeys.has(makeKey(a)));
      if (safeAdditions.length === 0) {
        setCopyStatusMsg('No new items to copy (target already has identical items).');
        setTimeout(() => setCopyStatusMsg(null), 3500);
        return;
      }
      const nextList = [...serverList, ...safeAdditions];
      const saveRes: any = await api.saveCourseActivities(selectedCourse, nextList);
      if (saveRes?.success === false) {
        throw new Error(saveRes?.message || 'Failed to save copied schedule.');
      }
      setCourseActivities(nextList);
      setCopyStatusMsg(`✓ Copied ${safeAdditions.length} item${safeAdditions.length > 1 ? 's' : ''} successfully!`);
      setTimeout(() => setCopyStatusMsg(null), 6000);
    } catch (err: any) {
      setCourseSaveError(err?.message || 'Failed to copy schedule.');
    } finally {
      setSavingCourseActivity(false);
    }
  };

  const handleEditCourseModuleActivity = (act: any) => {
    const st: 'daily' | 'weekly' | 'monthly' =
      act.scheduleType === 'monthly'
        ? 'monthly'
        : act.scheduleType === 'weekly'
        ? 'weekly'
        : 'daily';
    const inferredType = inferActivityContentType(act);
    setCourseSaveError(null);
    setEditingActivityId(act.id);
    setBuilderTab('media');
    setCalendarViewMode(st);
    setActiveContentType(inferredType);
    setMediaDraft({ mediaType: 'video', title: '', description: '', url: '' });
    setCourseActForm((prev) => ({
      ...prev,
      title: act.title || '',
      moduleName: act.moduleName || (COURSE_CATEGORIES_MAP[selectedCourse] || [])[0]?.category || PARENTING_MODULES[0],
      scheduleType: st,
      monthNumber: String(act.monthNumber || selectedMonth || 1),
      weekNumber: String(act.weekNumber || selectedWeek || 1),
      dayNumber: String(act.dayNumber || selectedDay || 1),
      scheduledDate: act.scheduledDate || '',
      time: act.time || '09:00 AM',
      duration: act.duration || '15m',
      icon: act.icon || '🌟',
      description: act.description || '',
      thumbnailUrl: act.thumbnailUrl || act.bannerUrl || '',
      status: act.status === 'draft' ? 'draft' : 'published',
      tags: Array.isArray(act.tags) ? act.tags : [],
      galleryPhotos: Array.isArray(act.galleryPhotos) ? act.galleryPhotos : [],
      readingPages:
        Array.isArray(act.readingPages) && act.readingPages.length > 0
          ? act.readingPages
          : createDefaultReadingPages(),
      quizConfig: act.quizConfig ? act.quizConfig : createDefaultQuizConfig(),
      mediaUrl: act.mediaUrl || act.audioUrl || '',
      mediaItems: Array.isArray(act.mediaItems) ? act.mediaItems : [],
    }));
    if (typeof document !== 'undefined') {
      document.getElementById('activity-upload-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const fetchSchedule = async (m: number, d: number, progId = selectedCourse) => {
    try {
      const res = await api.getDailySchedule(m, d, progId);
      if (res.success && res.data) {
        setSchedule(res.data);
      }
    } catch {
      // Fallback to local template
      setSchedule(DEFAULT_DAYS_SCHEDULE[d] || {
        day: d,
        mantraTitle: `Day ${d} Vedic Shloka & Chanting`,
        mantraText: 'ॐ नमो भगवते वासुदेवाय॥',
        mantraAudioUrl: '',
        samvadTopic: `Day ${d} Womb Talk: Gratitude & Love`,
        samvadAudioUrl: '',
        gameType: 'Brain Game',
        gameTitle: `Day ${d} Cognitive Stimulation`,
        yogaPose: 'Tadasana & Gentle Breathwork',
        yogaVideoUrl: '',
        dietTip: 'High-fiber seasonal fruits & iron-rich spinach soup.',
        bedtimeRaaga: 'Raag Bageshri Classical Lullaby',
      });
    }
  };

  const handleDaySelect = (dayNum: number) => {
    setSelectedDay(dayNum);
    if (!editingActivityId) {
      setCourseActForm((p) => ({
        ...p,
        dayNumber: String(dayNum),
        monthNumber: String(selectedMonth),
      }));
    }
    setSavedSuccess(false);
    fetchSchedule(selectedMonth, dayNum, selectedCourse);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.saveDailySchedule({
        ...schedule,
        programId: selectedCourse,
        month: selectedMonth,
        day: selectedDay,
      });
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch (err: any) {
      alert(err.message || 'Failed to save daily schedule');
    }
  };

  const pillarLabels = COURSE_PILLAR_LABELS[selectedCourse] || COURSE_PILLAR_LABELS.garbh_sanskar;

  return (
    <div className="flex-1 pb-16">
      <Header
        title="Monthly & Daily Activities"
        subtitle="Manage 30-day Garbh Sanskar schedules: Shlokas, Samvad, Brain Games, Yoga, and Diet charts."
        actionButton={
          <button
            onClick={handleSave}
            className="inline-flex items-center px-5 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-saffron-600 to-amber-500 hover:from-saffron-500 hover:to-amber-400 text-white shadow-md shadow-saffron-900/20 transition"
          >
            <Save className="w-4 h-4 mr-1.5" /> Save Day {selectedDay} Schedule
          </button>
        }
      />

      <div className="p-8 max-w-7xl mx-auto space-y-8">
        {/* Course & Module Dynamic Activity Studio */}
        <div className="bg-white rounded-2xl border border-teal-200 p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Layers className="w-4 h-4 text-teal-600" />
                <span>Course &amp; Module Activity Builder (Live Sync to Mobile App)</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Select a course from the dropdown to view only its activities and add Daily or Monthly activities.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {courseSavedMsg && (
                <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
                  ✓ Synced to Mobile App
                </span>
              )}
              <label htmlFor="course-select-dropdown" className="text-xs font-bold text-slate-600">
                Course:
              </label>
              <select
                id="course-select-dropdown"
                name="selectedCourse"
                value={selectedCourse}
                onChange={(e) => {
                  const cid = e.target.value;
                  setSelectedCourse(cid);
                  setEditingActivityId(null);
                  setQueuedBundle([]);
                  setCourseSaveError(null);
                  setDayListFilter('all');
                  setActivityFilter('all');
                  setSelectedCategoryFilter('all');
                  const firstCat = (COURSE_CATEGORIES_MAP[cid] || [])[0]?.category;
                  if (cid === 'parenting') {
                    setCourseActForm((p) => ({ ...p, moduleName: PARENTING_MODULES[0] }));
                  } else if (firstCat) {
                    setCourseActForm((p) => ({ ...p, moduleName: firstCat }));
                  }
                }}
                className="px-3.5 py-2 rounded-xl border border-teal-300 bg-teal-50/60 text-xs font-extrabold text-teal-900 focus:ring-2 focus:ring-teal-500 outline-none"
              >
                {availableCourses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {courseLoadError && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 flex flex-wrap items-center justify-between gap-2 text-xs text-rose-900">
              <div className="flex items-center gap-2 font-bold">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{courseLoadError}</span>
              </div>
              <button
                type="button"
                onClick={() => loadCourseActivities(selectedCourse)}
                disabled={courseActivitiesLoading}
                className="px-3 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-bold disabled:opacity-50"
              >
                {courseActivitiesLoading ? 'Retrying...' : 'Retry Load'}
              </button>
            </div>
          )}

          {/* Beej Sanskar Tools Panel */}
          {selectedCourse === 'beej_sanskar' && (
            <div className="bg-amber-50/70 border border-amber-200 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-amber-900">
                    🌱 Beej Sanskar Tools &amp; Daily Content (150-Day Programme)
                  </h4>
                  <p className="text-[11px] text-amber-800/80 mt-0.5">
                    Manage Beej Sanskar tools: Fertility Recipes (with Featured &amp; Pagination), Conception Poses, Music, Fertility Tracker &amp; Daily Progress.
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
                {BEEJ_SANSKAR_TOOLS.map((tool) =>
                  tool.href ? (
                    <Link
                      key={tool.id}
                      href={tool.href}
                      className="p-3 rounded-xl bg-white border border-amber-200 hover:border-amber-400 hover:shadow-sm transition flex flex-col justify-between gap-1.5"
                    >
                      <div>
                        <div className="text-lg">{tool.emoji}</div>
                        <div className="text-xs font-bold text-slate-900 mt-1">{tool.title}</div>
                        <div className="text-[11px] text-slate-500 leading-snug mt-0.5">{tool.desc}</div>
                      </div>
                      <span className="text-[10.5px] font-bold text-amber-700">{tool.badge}</span>
                    </Link>
                  ) : (
                    <div
                      key={tool.id}
                      className="p-3 rounded-xl bg-white/80 border border-slate-200 flex flex-col justify-between gap-1.5"
                    >
                      <div>
                        <div className="text-lg">{tool.emoji}</div>
                        <div className="text-xs font-bold text-slate-900 mt-1">{tool.title}</div>
                        <div className="text-[11px] text-slate-500 leading-snug mt-0.5">{tool.desc}</div>
                      </div>
                      <span className="text-[10.5px] font-semibold text-emerald-700">{tool.badge}</span>
                    </div>
                  )
                )}
              </div>
            </div>
          )}

          {/* Pending Actions Queue Banner (Checks daily media & monthly Zoom readiness) */}
          {(() => {
            const rows = COURSE_CATEGORIES_MAP[selectedCourse] || [];
            const courseClasses = allZoomClasses.filter(
              (cls: any) => !cls.programId || cls.programId === 'all' || cls.programId === selectedCourse
            );
            const rowStatuses = rows.map((row) => {
              const catLower = row.category.toLowerCase();
              const actLower = row.activities.toLowerCase();
              const needsZoom =
                actLower.includes('monthly') ||
                actLower.includes('one-to-one') ||
                actLower.includes('live') ||
                actLower.includes('consultation') ||
                actLower.includes('session');
              const catActs = courseActivities.filter(
                (a) => String(a.moduleName || '').toLowerCase() === catLower
              );
              const hasMedia = catActs.length > 0;
              const currentYm = new Date().toISOString().slice(0, 7);
              const hasZoom = courseClasses.some((cls: any) => {
                const matchesCategory =
                  String(cls.category || '').toLowerCase().includes(catLower) ||
                  String(cls.title || '').toLowerCase().includes(catLower) ||
                  String(cls.subtitle || '').toLowerCase().includes(catLower);
                const clsYm = String(cls.startTime || '').slice(0, 7);
                return matchesCategory && (!clsYm || clsYm === currentYm);
              });
              return {
                ...row,
                count: catActs.length,
                needsZoom,
                hasMedia,
                hasZoom,
              };
            });

            const pendingList = rowStatuses.filter((r) => !r.hasMedia || (r.needsZoom && !r.hasZoom));

            return (
              <>
                {pendingList.length > 0 ? (
                  <div className="bg-amber-50/80 border border-amber-200 rounded-xl px-4 py-2.5 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="text-xs font-extrabold text-amber-950 flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                        <span>
                          {pendingList.length} Pending Actions for{' '}
                          {COURSE_LIST.find((c) => c.id === selectedCourse)?.label || selectedCourse}
                        </span>
                        <span className="hidden sm:inline text-[11px] font-medium text-amber-800">
                          • Missing media or monthly 1-on-1 Zoom links
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowPendingDetails((v) => !v)}
                        className="px-2.5 py-1 rounded-lg bg-white border border-amber-300 text-[11px] font-bold text-amber-900 hover:bg-amber-100/60"
                      >
                        {showPendingDetails ? 'Hide Details ▲' : `View ${pendingList.length} Pending ▼`}
                      </button>
                    </div>
                    {showPendingDetails && (
                      <div className="flex flex-wrap gap-2 pt-1 border-t border-amber-200/70">
                        {pendingList.map((p) => (
                          <div
                            key={p.category}
                            className="flex items-center gap-2 bg-white border border-amber-200 rounded-xl px-3 py-1.5 text-[11px]"
                          >
                            <span className="font-bold text-slate-800">{p.category}:</span>
                            {!p.hasMedia && (
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedCategoryFilter(p.category);
                                  setCourseActForm((f) => ({ ...f, moduleName: p.category }));
                                  setBuilderTab('media');
                                  document.getElementById('activity-upload-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                                }}
                                className="px-2 py-0.5 rounded-md bg-rose-100 hover:bg-rose-200 text-rose-800 font-bold"
                              >
                                + Upload Media
                              </button>
                            )}
                            {p.needsZoom && !p.hasZoom && (
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedCategoryFilter(p.category);
                                  setZoomForm((z) => ({
                                    ...z,
                                    category: p.category,
                                    title: `${p.category} Monthly 1-on-1 Session`,
                                  }));
                                  setBuilderTab('zoom');
                                  document.getElementById('activity-upload-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                                }}
                                className="px-2 py-0.5 rounded-md bg-indigo-100 hover:bg-indigo-200 text-indigo-800 font-bold"
                              >
                                + Schedule Zoom
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-2.5 text-xs font-bold text-emerald-800 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>All categories have uploaded content and scheduled Zoom sessions for this course!</span>
                  </div>
                )}

                {/* Course Programme Categories Table (Click any activity row to select & upload daily data) */}
                <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                  <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
                    <div className="text-xs font-extrabold text-slate-900">
                      Daily Programme Categories — {COURSE_LIST.find((c) => c.id === selectedCourse)?.label || selectedCourse}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] text-slate-500">Click any category row to upload daily data or schedule Zoom</span>
                      {selectedCategoryFilter !== 'all' && (
                        <button
                          type="button"
                          onClick={() => setSelectedCategoryFilter('all')}
                          className="px-2.5 py-1 rounded-lg bg-teal-600 text-white text-[10px] font-bold"
                        >
                          Show All Categories
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50/70 text-[10.5px] font-bold uppercase text-slate-500 border-b border-slate-200">
                        <tr>
                          <th className="px-4 py-2.5">Category</th>
                          <th className="px-4 py-2.5">Activities</th>
                          <th className="px-4 py-2.5">Readiness Status</th>
                          <th className="px-4 py-2.5 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {rowStatuses.map((row) => {
                          const isSelected = selectedCategoryFilter === row.category;
                          return (
                            <tr
                              key={row.category}
                              onClick={() => {
                                setSelectedCategoryFilter(isSelected ? 'all' : row.category);
                                setCourseActForm((p) => ({ ...p, moduleName: row.category }));
                                setZoomForm((z) => ({ ...z, category: row.category }));
                              }}
                              className={`cursor-pointer transition ${
                                isSelected ? 'bg-teal-50/80' : 'hover:bg-slate-50'
                              }`}
                            >
                              <td className="px-4 py-2.5 font-bold text-slate-900 whitespace-nowrap">
                                {row.category}
                                {row.count > 0 && (
                                  <span className="ml-2 px-1.5 py-0.5 rounded-full bg-teal-100 text-teal-800 text-[10px] font-bold">
                                    {row.count}
                                  </span>
                                )}
                              </td>
                              <td className="px-4 py-2.5 text-slate-600">{row.activities}</td>
                              <td className="px-4 py-2.5 whitespace-nowrap">
                                <div className="flex flex-wrap gap-1">
                                  {row.hasMedia ? (
                                    <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                                      ✓ Media Uploaded
                                    </span>
                                  ) : (
                                    <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 text-[10px] font-bold">
                                      ⚠ Pending Media
                                    </span>
                                  )}
                                  {row.needsZoom &&
                                    (row.hasZoom ? (
                                      <span className="px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800 text-[10px] font-bold">
                                        ✓ Zoom Scheduled
                                      </span>
                                    ) : (
                                      <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-bold">
                                        ⚠ Pending Monthly Zoom
                                      </span>
                                    ))}
                                </div>
                              </td>
                              <td className="px-4 py-2.5 text-right whitespace-nowrap">
                                <span
                                  className={`px-2.5 py-1 rounded-lg text-[10.5px] font-bold ${
                                    isSelected
                                      ? 'bg-teal-700 text-white'
                                      : 'bg-slate-100 text-slate-700'
                                  }`}
                                >
                                  {isSelected ? '✓ Selected' : 'Select & Upload →'}
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            );
          })()}

        </div>

        {/* Unified Interactive Schedule Planner (Daily | Weekly | Monthly) */}
        {(() => {
          const catMatches = (a: any) =>
            selectedCategoryFilter === 'all'
              ? true
              : String(a.moduleName || '').toLowerCase() === selectedCategoryFilter.toLowerCase();

          const dayStatusList = Array.from({ length: 30 }, (_, i) => {
            const d = i + 1;
            const dayActs = courseActivities.filter(
              (a) =>
                catMatches(a) &&
                (!a.scheduleType || a.scheduleType === 'daily') &&
                Number(a.dayNumber || 1) === d &&
                (a.monthNumber ? Number(a.monthNumber) === selectedMonth : selectedMonth === 1)
            );
            return { day: d, isDone: dayActs.length > 0, count: dayActs.length };
          });
          const doneCount = dayStatusList.filter((x) => x.isDone).length;

          const monthWeeklyActs = courseActivities.filter(
            (a) =>
              catMatches(a) &&
              a.scheduleType === 'weekly' &&
              (a.monthNumber ? Number(a.monthNumber) === selectedMonth : selectedMonth === 1)
          );
          const monthMonthlyActs = courseActivities.filter(
            (a) =>
              catMatches(a) &&
              a.scheduleType === 'monthly' &&
              (a.monthNumber ? Number(a.monthNumber) === selectedMonth : selectedMonth === 1)
          );

          const weeksList = [
            { week: 1, start: 1, end: 7 },
            { week: 2, start: 8, end: 14 },
            { week: 3, start: 15, end: 21 },
            { week: 4, start: 22, end: 28 },
            { week: 5, start: 29, end: 30 },
          ].map((w) => {
            const weeklyItems = monthWeeklyActs.filter((a) => Number(a.weekNumber) === w.week);
            const daysInWeek = dayStatusList.filter((d) => d.day >= w.start && d.day <= w.end);
            const doneInWeek = daysInWeek.filter((d) => d.isDone).length;
            return {
              ...w,
              weeklyCount: weeklyItems.length,
              hasWeekly: weeklyItems.length > 0,
              daysInWeek,
              doneInWeek,
              totalInWeek: daysInWeek.length,
            };
          });

          const courseLabel = COURSE_LIST.find((c) => c.id === selectedCourse)?.label || selectedCourse;

          return (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
              {/* Top Header + Daily / Weekly / Monthly Switcher */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <h4 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                    <CalendarDays className="w-4 h-4 text-saffron-600" />
                    <span>
                      Schedule Planner — {courseLabel}
                      {selectedCategoryFilter !== 'all' ? ` • ${selectedCategoryFilter}` : ''}
                    </span>
                  </h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Switch between Daily, Weekly, or Monthly view to pick your target slot and publish below.
                  </p>
                </div>

                {/* 3-Mode Granularity Tabs + Copy Schedule Button */}
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setCopyConfig((c) => ({
                        ...c,
                        mode: calendarViewMode === 'weekly' ? 'week' : calendarViewMode === 'monthly' ? 'month' : 'day',
                        srcMonth: String(selectedMonth),
                        srcWeek: String(selectedWeek),
                        srcDay: String(selectedDay),
                        dstMonth: String(selectedMonth < 9 ? selectedMonth + 1 : 1),
                        dstWeek: String(selectedWeek < 5 ? selectedWeek + 1 : 1),
                      }));
                      setShowCopyPanel((v) => !v);
                    }}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                      showCopyPanel
                        ? 'bg-indigo-700 text-white border-indigo-700'
                        : 'bg-indigo-50 text-indigo-800 border-indigo-200 hover:bg-indigo-100'
                    }`}
                  >
                    <Repeat className="w-3.5 h-3.5" />
                    <span>Copy / Replicate Schedule</span>
                  </button>
                  <div className="inline-flex bg-slate-100 p-1 rounded-xl border border-slate-200">
                  {(
                    [
                      { id: 'daily', label: 'Daily (Days 1–30)' },
                      { id: 'weekly', label: 'Weekly (Weeks 1–5)' },
                      { id: 'monthly', label: 'Monthly (Months 1–9)' },
                    ] as const
                  ).map((mode) => (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => {
                        setCalendarViewMode(mode.id);
                        if (mode.id === 'daily') {
                          setApplyScope('day');
                          setCourseActForm((p) => ({ ...p, scheduleType: 'daily' }));
                        } else if (mode.id === 'weekly') {
                          const wStart = (selectedWeek - 1) * 7 + 1;
                          setSelectedDay(wStart);
                          setApplyScope('week');
                          setCourseActForm((p) => ({
                            ...p,
                            scheduleType: 'weekly',
                            weekNumber: String(selectedWeek),
                            dayNumber: String(wStart),
                            monthNumber: String(selectedMonth),
                          }));
                        } else {
                          setApplyScope('month');
                          setCourseActForm((p) => ({
                            ...p,
                            scheduleType: 'monthly',
                            monthNumber: String(selectedMonth),
                          }));
                        }
                      }}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition ${
                        calendarViewMode === mode.id
                          ? 'bg-white text-teal-800 shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {mode.label}
                    </button>
                  ))}
                  </div>
                </div>
              </div>

              {/* Collapsible Copy / Replicate Schedule Panel (Day -> Days, Week -> Week/Month, Month -> Month) */}
              {showCopyPanel && (
                <div className="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-200 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h5 className="text-xs font-extrabold text-indigo-950 flex items-center gap-1.5">
                        <Repeat className="w-3.5 h-3.5 text-indigo-600" />
                        <span>Copy / Replicate Schedule Across Days, Weeks, or Months</span>
                      </h5>
                      <p className="text-[11px] text-indigo-800/80">
                        Scope: {selectedCategoryFilter === 'all' ? 'All Categories' : selectedCategoryFilter} • Existing identical items are skipped automatically.
                      </p>
                    </div>
                    <div className="inline-flex bg-white p-1 rounded-xl border border-indigo-200">
                      {(
                        [
                          { id: 'day', label: 'Copy Day' },
                          { id: 'week', label: 'Copy Week' },
                          { id: 'month', label: 'Copy Month' },
                        ] as const
                      ).map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setCopyConfig((c) => ({ ...c, mode: m.id }))}
                          className={`px-3 py-1 rounded-lg text-[11px] font-bold ${
                            copyConfig.mode === m.id ? 'bg-indigo-600 text-white' : 'text-slate-600'
                          }`}
                        >
                          {m.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
                    <div>
                      <label htmlFor="copy-src-month" className="block text-[10.5px] font-bold text-indigo-900 mb-1">
                        Source Month
                      </label>
                      <select
                        id="copy-src-month"
                        name="copySrcMonth"
                        value={copyConfig.srcMonth}
                        onChange={(e) => setCopyConfig((c) => ({ ...c, srcMonth: e.target.value }))}
                        className="w-full px-3 py-2 text-xs font-semibold rounded-lg border border-indigo-200 bg-white"
                      >
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((m) => (
                          <option key={m} value={String(m)}>
                            Month {m}
                          </option>
                        ))}
                      </select>
                    </div>

                    {copyConfig.mode === 'day' && (
                      <>
                        <div>
                          <label htmlFor="copy-src-day" className="block text-[10.5px] font-bold text-indigo-900 mb-1">
                            Source Day (1–30)
                          </label>
                          <input
                            id="copy-src-day"
                            name="copySrcDay"
                            type="number"
                            min={1}
                            max={30}
                            value={copyConfig.srcDay}
                            onChange={(e) => setCopyConfig((c) => ({ ...c, srcDay: e.target.value }))}
                            className="w-full px-3 py-2 text-xs font-semibold rounded-lg border border-indigo-200 bg-white"
                          />
                        </div>
                        <div>
                          <label htmlFor="copy-day-target" className="block text-[10.5px] font-bold text-indigo-900 mb-1">
                            Copy To
                          </label>
                          <select
                            id="copy-day-target"
                            name="copyDayTarget"
                            value={copyConfig.dayTarget}
                            onChange={(e) =>
                              setCopyConfig((c) => ({
                                ...c,
                                dayTarget: e.target.value as 'next6' | 'rest_of_month' | 'specific',
                              }))
                            }
                            className="w-full px-3 py-2 text-xs font-semibold rounded-lg border border-indigo-200 bg-white"
                          >
                            <option value="next6">Next 6 Days (Week)</option>
                            <option value="rest_of_month">Rest of Month (Up to Day 30)</option>
                            <option value="specific">Specific Month &amp; Day</option>
                          </select>
                        </div>
                        {copyConfig.dayTarget === 'specific' && (
                          <div className="flex gap-2">
                            <div className="flex-1">
                              <label htmlFor="copy-dst-month-day" className="block text-[10.5px] font-bold text-indigo-900 mb-1">
                                Target Month
                              </label>
                              <select
                                id="copy-dst-month-day"
                                name="copyDstMonthDay"
                                value={copyConfig.dstMonth}
                                onChange={(e) => setCopyConfig((c) => ({ ...c, dstMonth: e.target.value }))}
                                className="w-full px-2.5 py-2 text-xs font-semibold rounded-lg border border-indigo-200 bg-white"
                              >
                                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((m) => (
                                  <option key={m} value={String(m)}>
                                    M{m}
                                  </option>
                                ))}
                              </select>
                            </div>
                            <div className="flex-1">
                              <label htmlFor="copy-dst-day" className="block text-[10.5px] font-bold text-indigo-900 mb-1">
                                Target Day
                              </label>
                              <input
                                id="copy-dst-day"
                                name="copyDstDay"
                                type="number"
                                min={1}
                                max={30}
                                value={copyConfig.dstDay}
                                onChange={(e) => setCopyConfig((c) => ({ ...c, dstDay: e.target.value }))}
                                className="w-full px-2.5 py-2 text-xs font-semibold rounded-lg border border-indigo-200 bg-white"
                              />
                            </div>
                          </div>
                        )}
                      </>
                    )}

                    {copyConfig.mode === 'week' && (
                      <>
                        <div>
                          <label htmlFor="copy-src-week" className="block text-[10.5px] font-bold text-indigo-900 mb-1">
                            Source Week
                          </label>
                          <select
                            id="copy-src-week"
                            name="copySrcWeek"
                            value={copyConfig.srcWeek}
                            onChange={(e) => setCopyConfig((c) => ({ ...c, srcWeek: e.target.value }))}
                            className="w-full px-3 py-2 text-xs font-semibold rounded-lg border border-indigo-200 bg-white"
                          >
                            {[1, 2, 3, 4, 5].map((w) => (
                              <option key={w} value={String(w)}>
                                Week {w}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="flex gap-2">
                          <div className="flex-1">
                            <label htmlFor="copy-dst-month-wk" className="block text-[10.5px] font-bold text-indigo-900 mb-1">
                              Target Month
                            </label>
                            <select
                              id="copy-dst-month-wk"
                              name="copyDstMonthWk"
                              value={copyConfig.dstMonth}
                              onChange={(e) => setCopyConfig((c) => ({ ...c, dstMonth: e.target.value }))}
                              className="w-full px-2.5 py-2 text-xs font-semibold rounded-lg border border-indigo-200 bg-white"
                            >
                              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((m) => (
                                <option key={m} value={String(m)}>
                                  M{m}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div className="flex-1">
                            <label htmlFor="copy-dst-week" className="block text-[10.5px] font-bold text-indigo-900 mb-1">
                              Target Week
                            </label>
                            <select
                              id="copy-dst-week"
                              name="copyDstWeek"
                              value={copyConfig.dstWeek}
                              onChange={(e) => setCopyConfig((c) => ({ ...c, dstWeek: e.target.value }))}
                              className="w-full px-2.5 py-2 text-xs font-semibold rounded-lg border border-indigo-200 bg-white"
                            >
                              {[1, 2, 3, 4, 5].map((w) => (
                                <option key={w} value={String(w)}>
                                  W{w}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                        <div>
                          <label htmlFor="copy-week-layers" className="block text-[10.5px] font-bold text-indigo-900 mb-1">
                            Items to Copy
                          </label>
                          <select
                            id="copy-week-layers"
                            name="copyWeekLayers"
                            value={copyConfig.includeDailyInWeek}
                            onChange={(e) =>
                              setCopyConfig((c) => ({
                                ...c,
                                includeDailyInWeek: e.target.value as 'weekly_only' | 'weekly_and_daily',
                              }))
                            }
                            className="w-full px-3 py-2 text-xs font-semibold rounded-lg border border-indigo-200 bg-white"
                          >
                            <option value="weekly_and_daily">Weekly + Daily Items</option>
                            <option value="weekly_only">Weekly Programme Only</option>
                          </select>
                        </div>
                      </>
                    )}

                    {copyConfig.mode === 'month' && (
                      <>
                        <div>
                          <label htmlFor="copy-dst-month" className="block text-[10.5px] font-bold text-indigo-900 mb-1">
                            Target Month
                          </label>
                          <select
                            id="copy-dst-month"
                            name="copyDstMonth"
                            value={copyConfig.dstMonth}
                            onChange={(e) => setCopyConfig((c) => ({ ...c, dstMonth: e.target.value }))}
                            className="w-full px-3 py-2 text-xs font-semibold rounded-lg border border-indigo-200 bg-white"
                          >
                            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((m) => (
                              <option key={m} value={String(m)}>
                                Month {m}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label htmlFor="copy-month-layers" className="block text-[10.5px] font-bold text-indigo-900 mb-1">
                            Items to Copy
                          </label>
                          <select
                            id="copy-month-layers"
                            name="copyMonthLayers"
                            value={copyConfig.includeWeeklyDailyInMonth}
                            onChange={(e) =>
                              setCopyConfig((c) => ({
                                ...c,
                                includeWeeklyDailyInMonth: e.target.value as 'monthly_only' | 'all_layers',
                              }))
                            }
                            className="w-full px-3 py-2 text-xs font-semibold rounded-lg border border-indigo-200 bg-white"
                          >
                            <option value="monthly_only">Monthly Programme Only</option>
                            <option value="all_layers">All (Monthly + Weekly + Daily)</option>
                          </select>
                        </div>
                      </>
                    )}

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleExecuteCopySchedule}
                        className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm"
                      >
                        Copy Now
                      </button>
                      {copyStatusMsg && (
                        <span className="text-[11px] font-bold text-emerald-700">{copyStatusMsg}</span>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Month Tabs Strip (shown in Daily & Weekly modes) */}
              {calendarViewMode !== 'monthly' && (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    {VEDIC_MONTH_MILESTONES.map((m) => {
                      const monthActs = courseActivities.filter(
                        (a) =>
                          catMatches(a) &&
                          (a.monthNumber ? Number(a.monthNumber) === m.month : m.month === 1)
                      );
                      const doneDaysSet = new Set(
                        monthActs
                          .filter((a) => !a.scheduleType || a.scheduleType === 'daily')
                          .map((a) => Number(a.dayNumber || 1))
                          .filter((n) => n >= 1 && n <= 30)
                      );
                      const hasMonthlyDone = monthActs.some((a) => a.scheduleType === 'monthly');
                      const isSelected = selectedMonth === m.month;
                      const isAnyDone = doneDaysSet.size > 0 || hasMonthlyDone;
                      return (
                        <button
                          key={m.month}
                          type="button"
                          onClick={() => {
                            setSelectedMonth(m.month);
                            if (!editingActivityId) {
                              setCourseActForm((p) => ({ ...p, monthNumber: String(m.month) }));
                            }
                          }}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition border flex items-center gap-1.5 ${
                            isSelected
                              ? 'bg-saffron-600 text-white border-saffron-600 shadow-sm'
                              : isAnyDone
                              ? 'bg-emerald-50 text-emerald-900 border-emerald-300 hover:bg-emerald-100'
                              : 'bg-amber-50/50 text-slate-700 border-amber-200 hover:bg-amber-100/60'
                          }`}
                        >
                          <span>
                            M{m.month} • {m.sanskritName.split(' ')[0]}
                          </span>
                          <span
                            className={`px-1.5 py-0.5 rounded-full text-[9.5px] font-extrabold ${
                              isSelected
                                ? 'bg-white/25 text-white'
                                : isAnyDone
                                ? 'bg-emerald-200/80 text-emerald-900'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {doneDaysSet.size > 0 ? `✓ ${doneDaysSet.size}/30` : hasMonthlyDone ? '✓' : 'Pending'}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Compact Milestone Context Strip */}
                  <div className="px-4 py-2.5 rounded-xl bg-amber-50/80 border border-amber-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[10.5px] font-extrabold uppercase text-amber-800 bg-amber-200/70 px-2 py-0.5 rounded">
                        Trimester {activeMilestone.trimester} • {activeMilestone.weeksRange}
                      </span>
                      <span className="font-bold text-slate-900">{activeMilestone.sanskritName}</span>
                      <span className="text-amber-900">({activeMilestone.hindiTitle})</span>
                    </div>
                    <span className="text-[11px] text-slate-600">
                      <strong className="text-slate-800">Focus:</strong> {activeMilestone.primaryPractice}
                    </span>
                  </div>
                </div>
              )}

              {/* VIEW 1: DAILY CALENDAR (30 Days) */}
              {calendarViewMode === 'daily' && (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-700">
                      Month {selectedMonth} — Click any day to edit or upload content
                    </span>
                    <div className="flex items-center gap-2 text-[11px] font-bold">
                      <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800">
                        ✓ Done ({doneCount}/30)
                      </span>
                      <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-900">
                        Pending ({30 - doneCount}/30)
                      </span>
                    </div>
                  </div>
                  <div className="grid grid-cols-5 sm:grid-cols-6 md:grid-cols-10 gap-2">
                    {dayStatusList.map(({ day: d, isDone, count }) => {
                      const isSel = selectedDay === d;
                      return (
                        <button
                          key={d}
                          type="button"
                          onClick={() => {
                            handleDaySelect(d);
                            setSelectedWeek(Math.floor((d - 1) / 7) + 1);
                            setApplyScope('day');
                          }}
                          className={`py-2 px-1.5 rounded-xl border transition flex flex-col items-center justify-center gap-0.5 ${
                            isDone
                              ? 'bg-emerald-50 text-emerald-900 border-emerald-400 hover:bg-emerald-100'
                              : 'bg-amber-50/40 text-slate-700 border-amber-200 hover:bg-amber-50'
                          } ${isSel ? 'ring-2 ring-purple-700 ring-offset-1 shadow-sm' : ''}`}
                        >
                          <span className="text-xs font-extrabold">Day {d}</span>
                          <span className={`text-[9.5px] font-bold ${isDone ? 'text-emerald-700' : 'text-amber-700'}`}>
                            {isDone ? `✓ Done (${count})` : 'Pending'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* VIEW 2: WEEKLY CALENDAR (Week 1 to Week 5 — Independent Weekly Programme) */}
              {calendarViewMode === 'weekly' && (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-700">
                      Month {selectedMonth} Weekly Programme — Content that stays active for the full week (alongside Daily &amp; Monthly content)
                    </span>
                    <span className="text-[11px] font-semibold text-teal-700">
                      Week {selectedWeek} selected (Days {(selectedWeek - 1) * 7 + 1}–{Math.min(30, selectedWeek * 7)})
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                    {weeksList.map((w) => {
                      const isSelWeek = selectedWeek === w.week;
                      return (
                        <button
                          key={w.week}
                          type="button"
                          onClick={() => {
                            setSelectedWeek(w.week);
                            setSelectedDay(w.start);
                            setApplyScope('week');
                            setCourseActForm((p) => ({
                              ...p,
                              scheduleType: 'weekly',
                              monthNumber: String(selectedMonth),
                              weekNumber: String(w.week),
                              dayNumber: String(w.start),
                            }));
                          }}
                          className={`p-4 rounded-2xl border text-left transition flex flex-col justify-between gap-3 ${
                            w.hasWeekly
                              ? 'bg-emerald-50/90 border-emerald-400 hover:bg-emerald-100/70'
                              : 'bg-amber-50/40 border-amber-200 hover:bg-amber-50'
                          } ${isSelWeek ? 'ring-2 ring-purple-700 ring-offset-1 shadow-md' : ''}`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="text-sm font-extrabold text-slate-900">Week {w.week}</div>
                              <div className="text-[11px] font-semibold text-slate-500">
                                Days {w.start}–{w.end}
                              </div>
                            </div>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                                w.hasWeekly
                                  ? 'bg-emerald-200 text-emerald-900'
                                  : 'bg-amber-100 text-amber-800'
                              }`}
                            >
                              {w.hasWeekly ? `✓ ${w.weeklyCount} Weekly` : 'Pending'}
                            </span>
                          </div>
                          <div className="flex items-center justify-between text-[10px] text-slate-500 pt-1 border-t border-slate-200/60">
                            <span>Daily items in week:</span>
                            <span className="font-bold text-slate-700">
                              {w.doneInWeek}/{w.totalInWeek} days
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* VIEW 3: MONTHLY CALENDAR (Month 1 to Month 9 — Independent Monthly Programme) */}
              {calendarViewMode === 'monthly' && (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-700">
                      Monthly Programme (Months 1–9) — Content that stays active for the whole month (independent of Weekly &amp; Daily)
                    </span>
                    <span className="text-[11px] font-semibold text-teal-700">
                      Month {selectedMonth} selected
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {VEDIC_MONTH_MILESTONES.map((m) => {
                      const monthActs = courseActivities.filter(
                        (a) =>
                          catMatches(a) &&
                          (a.monthNumber ? Number(a.monthNumber) === m.month : m.month === 1)
                      );
                      const monthlyCount = monthActs.filter((a) => a.scheduleType === 'monthly').length;
                      const weeklyCount = monthActs.filter((a) => a.scheduleType === 'weekly').length;
                      const dailyDaysSet = new Set(
                        monthActs
                          .filter((a) => !a.scheduleType || a.scheduleType === 'daily')
                          .map((a) => Number(a.dayNumber))
                          .filter((n) => n >= 1 && n <= 30)
                      );
                      const isSelected = selectedMonth === m.month;
                      const hasMonthly = monthlyCount > 0;

                      return (
                        <button
                          key={m.month}
                          type="button"
                          onClick={() => {
                            setSelectedMonth(m.month);
                            setApplyScope('month');
                            setCourseActForm((p) => ({
                              ...p,
                              scheduleType: 'monthly',
                              monthNumber: String(m.month),
                            }));
                          }}
                          className={`p-4 rounded-2xl border text-left transition space-y-2.5 ${
                            hasMonthly
                              ? 'bg-emerald-50/90 border-emerald-400 hover:bg-emerald-100/70'
                              : 'bg-amber-50/40 border-amber-200 hover:bg-amber-50'
                          } ${isSelected ? 'ring-2 ring-purple-700 ring-offset-1 shadow-md' : ''}`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="text-[10px] font-extrabold uppercase text-amber-800">
                                Trimester {m.trimester} • {m.weeksRange}
                              </div>
                              <div className="text-sm font-extrabold text-slate-900 mt-0.5">
                                Month {m.month} • {m.sanskritName.split(' ')[0]}
                              </div>
                              <div className="text-[11px] text-slate-600 truncate max-w-[210px]">{m.hindiTitle}</div>
                            </div>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold shrink-0 ${
                                hasMonthly
                                  ? 'bg-emerald-200 text-emerald-900'
                                  : 'bg-amber-100 text-amber-800'
                              }`}
                            >
                              {hasMonthly ? `✓ ${monthlyCount} Monthly` : 'Pending'}
                            </span>
                          </div>
                          <div className="flex items-center justify-between text-[10.5px] text-slate-500 pt-1.5 border-t border-slate-200/60">
                            <span>Weekly: <strong className="text-slate-700">{weeklyCount}</strong></span>
                            <span>Daily: <strong className="text-slate-700">{dailyDaysSet.size}/30 days</strong></span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          );
        })()}

        {/* Activity Upload / Monthly Zoom Form & Published Items (After Calendar) */}
        <div id="activity-upload-form" className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
          {/* 6-Module Content Type Switcher + Target Context Pill */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-b border-slate-100 pb-3">
            <div className="flex flex-wrap bg-slate-100 p-1 rounded-xl gap-1">
              {(
                [
                  { id: 'audio', label: 'Audio', icon: Music },
                  { id: 'video', label: 'Video', icon: Video },
                  { id: 'photo', label: 'Photo Gallery', icon: ImageIcon },
                  { id: 'reading', label: 'Reading (Pages)', icon: BookOpen },
                  { id: 'quiz', label: 'Brainopedia (Quiz)', icon: HelpCircle },
                  { id: 'game', label: 'Game', icon: Gamepad2 },
                  { id: 'meeting', label: 'Meetings (Zoom)', icon: Video },
                ] as const
              ).map((mod) => {
                const IconComp = mod.icon;
                const isActive =
                  mod.id === 'meeting'
                    ? builderTab === 'zoom'
                    : builderTab === 'media' && activeContentType === mod.id;
                return (
                  <button
                    key={mod.id}
                    type="button"
                    onClick={() => {
                      if (mod.id === 'meeting') {
                        setBuilderTab('zoom');
                        setActiveContentType('meeting');
                      } else {
                        setBuilderTab('media');
                        setActiveContentType(mod.id);
                      }
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition inline-flex items-center gap-1.5 ${
                      isActive
                        ? mod.id === 'meeting'
                          ? 'bg-white text-indigo-800 shadow-sm'
                          : 'bg-white text-teal-800 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <IconComp className="w-3.5 h-3.5" />
                    <span>{mod.label}</span>
                  </button>
                );
              })}
            </div>
            <div className="px-3 py-1.5 rounded-xl bg-teal-50 border border-teal-200 text-[11px] font-bold text-teal-900">
              Target:{' '}
              <span className="text-teal-700">
                {courseActForm.moduleName} • Month {courseActForm.monthNumber || selectedMonth}
                {courseActForm.scheduleType === 'monthly'
                  ? ' • Monthly Programme (Whole Month)'
                  : courseActForm.scheduleType === 'weekly'
                  ? ` • Weekly Programme (Week ${courseActForm.weekNumber || selectedWeek}: Days ${(Number(courseActForm.weekNumber || selectedWeek) - 1) * 7 + 1}–${Math.min(30, Number(courseActForm.weekNumber || selectedWeek) * 7)})`
                  : ` • Daily Programme (Day ${courseActForm.dayNumber || selectedDay})`}
              </span>
            </div>
          </div>

          {builderTab === 'zoom' ? (
            <form
              onSubmit={handleScheduleMonthlyZoom}
              className="space-y-3 bg-indigo-50/60 p-4 rounded-xl border border-indigo-200"
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label htmlFor="zoom-session-title" className="block text-[10.5px] font-bold text-indigo-950 mb-1">
                    Meeting Title *
                  </label>
                  <input
                    id="zoom-session-title"
                    name="zoomTitle"
                    type="text"
                    required
                    placeholder="e.g. Monthly Yoga Discussion *"
                    value={zoomForm.title}
                    onChange={(e) => setZoomForm((z) => ({ ...z, title: e.target.value }))}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-indigo-200 bg-white"
                  />
                </div>
                <div>
                  <label htmlFor="zoom-category" className="block text-[10.5px] font-bold text-indigo-950 mb-1">
                    Category *
                  </label>
                  <select
                    id="zoom-category"
                    name="zoomCategory"
                    value={zoomForm.category}
                    onChange={(e) => setZoomForm((z) => ({ ...z, category: e.target.value }))}
                    className="w-full px-3 py-2 text-xs font-semibold rounded-lg border border-indigo-200 bg-white"
                  >
                    {(COURSE_CATEGORIES_MAP[selectedCourse] || []).map((row) => (
                      <option key={row.category} value={row.category}>
                        {row.category}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="zoom-mentor-name" className="block text-[10.5px] font-bold text-indigo-950 mb-1">
                    Instructor / Mentor
                  </label>
                  <input
                    id="zoom-mentor-name"
                    name="zoomMentorName"
                    type="text"
                    placeholder="Instructor / Mentor Name"
                    value={zoomForm.mentorName}
                    onChange={(e) => setZoomForm((z) => ({ ...z, mentorName: e.target.value }))}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-indigo-200 bg-white"
                  />
                </div>
                <div className="md:col-span-2">
                  <label htmlFor="zoom-description" className="block text-[10.5px] font-bold text-indigo-950 mb-1">
                    Meeting Description / Agenda
                  </label>
                  <input
                    id="zoom-description"
                    name="zoomDescription"
                    type="text"
                    placeholder="Enter meeting agenda and details..."
                    value={zoomForm.description}
                    onChange={(e) => setZoomForm((z) => ({ ...z, description: e.target.value }))}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-indigo-200 bg-white"
                  />
                </div>
                <div>
                  <label htmlFor="zoom-cover-url" className="block text-[10.5px] font-bold text-indigo-950 mb-1">
                    Meeting Cover Image
                  </label>
                  <div className="flex gap-1.5">
                    <input
                      id="zoom-cover-url"
                      name="zoomCoverUrl"
                      type="text"
                      placeholder="https://.../cover.jpg"
                      value={zoomForm.coverImageUrl}
                      onChange={(e) => setZoomForm((z) => ({ ...z, coverImageUrl: e.target.value }))}
                      className="flex-1 px-2.5 py-2 text-xs rounded-lg border border-indigo-200 bg-white"
                    />
                    <label className="cursor-pointer inline-flex items-center gap-1 px-2.5 py-2 rounded-lg bg-white border border-indigo-200 text-[10.5px] font-bold text-indigo-900">
                      <Upload className="w-3 h-3" /> Upload
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          const f = e.target.files?.[0];
                          if (!f) return;
                          const res = await api.uploadMedia(f);
                          if (res?.success && res?.url) {
                            setZoomForm((z) => ({ ...z, coverImageUrl: res.url }));
                          }
                        }}
                      />
                    </label>
                  </div>
                </div>
                <div>
                  <label htmlFor="zoom-meeting-date" className="block text-[10.5px] font-bold text-indigo-950 mb-1">
                    Meeting Date *
                  </label>
                  <input
                    id="zoom-meeting-date"
                    name="zoomMeetingDate"
                    type="date"
                    value={zoomForm.meetingDate}
                    onChange={(e) => setZoomForm((z) => ({ ...z, meetingDate: e.target.value }))}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-indigo-200 bg-white"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label htmlFor="zoom-start-time" className="block text-[10.5px] font-bold text-indigo-950 mb-1">
                      Start Time *
                    </label>
                    <input
                      id="zoom-start-time"
                      name="zoomStartTime"
                      type="time"
                      value={zoomForm.startTime}
                      onChange={(e) => setZoomForm((z) => ({ ...z, startTime: e.target.value }))}
                      className="w-full px-2.5 py-2 text-xs rounded-lg border border-indigo-200 bg-white"
                    />
                  </div>
                  <div>
                    <label htmlFor="zoom-end-time" className="block text-[10.5px] font-bold text-indigo-950 mb-1">
                      End Time *
                    </label>
                    <input
                      id="zoom-end-time"
                      name="zoomEndTime"
                      type="time"
                      value={zoomForm.endTime}
                      onChange={(e) => setZoomForm((z) => ({ ...z, endTime: e.target.value }))}
                      className="w-full px-2.5 py-2 text-xs rounded-lg border border-indigo-200 bg-white"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label htmlFor="zoom-timezone" className="block text-[10.5px] font-bold text-indigo-950 mb-1">
                      Time Zone *
                    </label>
                    <select
                      id="zoom-timezone"
                      name="zoomTimeZone"
                      value={zoomForm.timeZone}
                      onChange={(e) => setZoomForm((z) => ({ ...z, timeZone: e.target.value }))}
                      className="w-full px-2.5 py-2 text-xs font-semibold rounded-lg border border-indigo-200 bg-white"
                    >
                      <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
                      <option value="UTC">UTC</option>
                      <option value="America/New_York">America/New_York</option>
                      <option value="Europe/London">Europe/London</option>
                      <option value="Asia/Dubai">Asia/Dubai</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="zoom-platform" className="block text-[10.5px] font-bold text-indigo-950 mb-1">
                      Platform
                    </label>
                    <select
                      id="zoom-platform"
                      name="zoomPlatform"
                      value={zoomForm.platform}
                      onChange={(e) => setZoomForm((z) => ({ ...z, platform: e.target.value }))}
                      className="w-full px-2.5 py-2 text-xs font-semibold rounded-lg border border-indigo-200 bg-white"
                    >
                      <option value="Zoom">Zoom</option>
                      <option value="Google Meet">Google Meet</option>
                      <option value="Microsoft Teams">Microsoft Teams</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label htmlFor="zoom-meeting-url" className="block text-[10.5px] font-bold text-indigo-950 mb-1">
                    Meeting URL *
                  </label>
                  <input
                    id="zoom-meeting-url"
                    name="zoomMeetingUrl"
                    type="url"
                    required
                    placeholder="https://zoom.us/j/... *"
                    value={zoomForm.meetingUrl}
                    onChange={(e) => setZoomForm((z) => ({ ...z, meetingUrl: e.target.value }))}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-indigo-200 bg-white"
                  />
                </div>
                <div>
                  <label htmlFor="zoom-recording-url" className="block text-[10.5px] font-bold text-indigo-950 mb-1">
                    Recording URL (Optional)
                  </label>
                  <input
                    id="zoom-recording-url"
                    name="zoomRecordingUrl"
                    type="url"
                    placeholder="Add recording after meeting..."
                    value={zoomForm.recordingUrl}
                    onChange={(e) => setZoomForm((z) => ({ ...z, recordingUrl: e.target.value }))}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-indigo-200 bg-white"
                  />
                </div>
                <div>
                  <label htmlFor="zoom-status" className="block text-[10.5px] font-bold text-indigo-950 mb-1">
                    Meeting Status
                  </label>
                  <select
                    id="zoom-status"
                    name="zoomStatus"
                    value={zoomForm.status}
                    onChange={(e) =>
                      setZoomForm((z) => ({
                        ...z,
                        status: e.target.value as 'scheduled' | 'live' | 'completed' | 'cancelled',
                      }))
                    }
                    className="w-full px-3 py-2 text-xs font-semibold rounded-lg border border-indigo-200 bg-white"
                  >
                    <option value="scheduled">Scheduled</option>
                    <option value="live">Live</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
              </div>

              <TagSelector
                selectedTags={zoomForm.tags}
                onChange={(tags) => setZoomForm((z) => ({ ...z, tags }))}
              />

              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={savingZoom}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg disabled:opacity-50"
                >
                  {savingZoom
                    ? 'Saving...'
                    : editingZoomId
                    ? 'Save Meeting Changes'
                    : '+ Schedule Meeting'}
                </button>
                {editingZoomId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingZoomId(null);
                      setZoomForm({
                        title: '',
                        description: '',
                        coverImageUrl: '',
                        category: courseActForm.moduleName || 'Yoga',
                        mentorName: 'Dr. Kavita Sharma',
                        meetingDate: '',
                        startTime: '',
                        endTime: '',
                        timeZone: 'Asia/Kolkata',
                        platform: 'Zoom',
                        durationMinutes: '45',
                        meetingUrl: '',
                        recordingUrl: '',
                        status: 'scheduled',
                        tags: [],
                      });
                    }}
                    className="px-3 py-2 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          ) : (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
            <div>
              <label htmlFor="activity-title-input" className="sr-only">Activity Title</label>
              <input
                id="activity-title-input"
                name="activityTitle"
                type="text"
                placeholder="Activity Title (e.g. Gratitude Bedtime Circle)"
                value={courseActForm.title}
                onChange={(e) => setCourseActForm((p) => ({ ...p, title: e.target.value }))}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white"
              />
            </div>
            <div className="flex gap-2">
              <label htmlFor="activity-frequency-select" className="sr-only">Programme Frequency</label>
              <select
                id="activity-frequency-select"
                name="scheduleType"
                aria-label="Activity Frequency"
                value={courseActForm.scheduleType}
                onChange={(e) => {
                  const val = e.target.value as 'daily' | 'weekly' | 'monthly';
                  setCalendarViewMode(val);
                  setCourseActForm((p) => ({
                    ...p,
                    scheduleType: val,
                  }));
                }}
                className="flex-1 px-3 py-2 text-xs font-bold rounded-lg border border-slate-200 bg-white"
              >
                <option value="daily">Daily Programme</option>
                <option value="weekly">Weekly Programme</option>
                <option value="monthly">Monthly Programme</option>
              </select>
              {courseActForm.scheduleType === 'monthly' && (
                <select
                  aria-label="Select Month"
                  value={courseActForm.monthNumber}
                  onChange={(e) => {
                    setSelectedMonth(Number(e.target.value) || 1);
                    setCourseActForm((p) => ({ ...p, monthNumber: e.target.value }));
                  }}
                  className="px-2.5 py-2 text-xs font-bold rounded-lg border border-slate-200 bg-white"
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((m) => (
                    <option key={m} value={String(m)}>
                      Month {m}
                    </option>
                  ))}
                </select>
              )}
              {courseActForm.scheduleType === 'weekly' && (
                <select
                  aria-label="Select Week"
                  value={courseActForm.weekNumber}
                  onChange={(e) => {
                    const wNum = Number(e.target.value) || 1;
                    setSelectedWeek(wNum);
                    setCourseActForm((p) => ({ ...p, weekNumber: e.target.value }));
                  }}
                  className="px-2.5 py-2 text-xs font-bold rounded-lg border border-slate-200 bg-white"
                >
                  {[1, 2, 3, 4, 5].map((w) => (
                    <option key={w} value={String(w)}>
                      Week {w}
                    </option>
                  ))}
                </select>
              )}
            </div>
            <select
              id="activity-category-select"
              name="moduleName"
              aria-label="Activity Category"
              value={courseActForm.moduleName}
              onChange={(e) => setCourseActForm((p) => ({ ...p, moduleName: e.target.value }))}
              className="px-3 py-2 text-xs font-semibold rounded-lg border border-slate-200 bg-white"
            >
              {(COURSE_CATEGORIES_MAP[selectedCourse] || []).map((row) => (
                <option key={row.category} value={row.category}>
                  {row.category}
                </option>
              ))}
              {selectedCourse === 'parenting' &&
                PARENTING_MODULES.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              {courseActForm.moduleName &&
                !(COURSE_CATEGORIES_MAP[selectedCourse] || []).some((r) => r.category === courseActForm.moduleName) &&
                !(selectedCourse === 'parenting' && PARENTING_MODULES.includes(courseActForm.moduleName)) && (
                  <option value={courseActForm.moduleName}>{courseActForm.moduleName}</option>
                )}
            </select>
            <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-lg px-3 py-1.5">
              <label htmlFor="activity-icon-input" className="text-[11px] font-bold text-slate-500 whitespace-nowrap">
                Icon:
              </label>
              <input
                id="activity-icon-input"
                name="activityIcon"
                aria-label="Activity Icon"
                type="text"
                placeholder="🌟"
                value={courseActForm.icon}
                onChange={(e) => setCourseActForm((p) => ({ ...p, icon: e.target.value }))}
                className="w-12 text-xs rounded bg-transparent text-center outline-none"
              />
            </div>
            <input
              id="activity-description-input"
              name="activityDescription"
              aria-label="Activity Description"
              type="text"
              placeholder="Step-by-step guidance / description..."
              value={courseActForm.description}
              onChange={(e) => setCourseActForm((p) => ({ ...p, description: e.target.value }))}
              className="md:col-span-2 px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white"
            />
            {courseActForm.scheduleType === 'daily' && (
              <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-lg px-3 py-1.5">
                <span className="text-[11px] font-bold text-slate-500 whitespace-nowrap">Course Day #:</span>
                <input
                  id="activity-day-number-input"
                  name="dayNumber"
                  type="number"
                  min={1}
                  max={30}
                  placeholder="1"
                  aria-label="Course Day Number"
                  value={courseActForm.dayNumber}
                  onChange={(e) => setCourseActForm((p) => ({ ...p, dayNumber: e.target.value }))}
                  className="w-16 text-xs font-extrabold text-slate-900 bg-transparent outline-none"
                />
              </div>
            )}
            <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-lg px-3 py-1.5">
              <label htmlFor="activity-time-input" className="text-[11px] font-bold text-slate-500 whitespace-nowrap">
                Time:
              </label>
              <input
                id="activity-time-input"
                name="activityTime"
                aria-label="Scheduled Time"
                type="text"
                placeholder="08:00 AM"
                value={courseActForm.time}
                onChange={(e) => setCourseActForm((p) => ({ ...p, time: e.target.value }))}
                className="w-24 text-xs font-extrabold text-slate-900 bg-transparent outline-none"
              />
            </div>
            <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-lg px-3 py-1.5">
              <label htmlFor="activity-duration-input" className="text-[11px] font-bold text-slate-500 whitespace-nowrap">
                Duration:
              </label>
              <input
                id="activity-duration-input"
                name="activityDuration"
                aria-label="Duration"
                type="text"
                placeholder="15m"
                value={courseActForm.duration}
                onChange={(e) => setCourseActForm((p) => ({ ...p, duration: e.target.value }))}
                className="w-20 text-xs font-extrabold text-slate-900 bg-transparent outline-none"
              />
            </div>
            <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-lg px-3 py-1.5">
              <label htmlFor="activity-status-select" className="text-[11px] font-bold text-slate-500 whitespace-nowrap">
                Status:
              </label>
              <select
                id="activity-status-select"
                name="status"
                value={courseActForm.status}
                onChange={(e) =>
                  setCourseActForm((p) => ({ ...p, status: e.target.value as 'published' | 'draft' }))
                }
                className="text-xs font-extrabold text-slate-900 bg-transparent outline-none"
              >
                <option value="published">Published</option>
                <option value="draft">Draft</option>
              </select>
            </div>
            <ModuleForms
              contentType={activeContentType}
              thumbnailUrl={courseActForm.thumbnailUrl}
              onThumbnailChange={(url) => setCourseActForm((p) => ({ ...p, thumbnailUrl: url }))}
              mediaUrl={courseActForm.mediaUrl}
              onMediaUrlChange={(url) => setCourseActForm((p) => ({ ...p, mediaUrl: url }))}
              duration={courseActForm.duration}
              onDurationChange={(val) => setCourseActForm((p) => ({ ...p, duration: val }))}
              tags={courseActForm.tags}
              onTagsChange={(tags) => setCourseActForm((p) => ({ ...p, tags }))}
              galleryPhotos={courseActForm.galleryPhotos}
              onGalleryPhotosChange={(galleryPhotos) => setCourseActForm((p) => ({ ...p, galleryPhotos }))}
              readingPages={courseActForm.readingPages}
              onReadingPagesChange={(readingPages) => setCourseActForm((p) => ({ ...p, readingPages }))}
              quizConfig={courseActForm.quizConfig}
              onQuizConfigChange={(quizConfig) => setCourseActForm((p) => ({ ...p, quizConfig }))}
              gameConfig={courseActForm.gameConfig}
              onGameConfigChange={(gameConfig) => setCourseActForm((p) => ({ ...p, gameConfig }))}
            />
            {activeContentType !== 'quiz' && (
              <div className="md:col-span-4">
                <TagSelector
                  selectedTags={courseActForm.tags}
                  onChange={(tags) => setCourseActForm((p) => ({ ...p, tags }))}
                />
              </div>
            )}
            {queuedBundle.length > 0 && (
              <div className="md:col-span-4 p-3.5 rounded-xl bg-teal-50/70 border border-teal-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-teal-950">
                    Queued Items to Publish Together ({queuedBundle.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => setQueuedBundle([])}
                    className="text-[11px] font-bold text-rose-600 hover:underline"
                  >
                    Clear Queue
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {queuedBundle.map((q) => (
                    <div
                      key={q.id}
                      className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-white border border-teal-200 text-[11px]"
                    >
                      <span className="px-1.5 py-0.5 rounded bg-teal-100 text-teal-800 text-[9.5px] font-extrabold uppercase">
                        {q.contentType || 'item'}
                      </span>
                      <span className="font-bold text-slate-900">{q.title}</span>
                      <span className="text-slate-500">
                        ({q.scheduleType === 'monthly' ? `M${q.monthNumber}` : q.scheduleType === 'weekly' ? `M${q.monthNumber} W${q.weekNumber}` : `M${q.monthNumber} D${q.dayNumber}`})
                      </span>
                      <button
                        type="button"
                        onClick={() => setQueuedBundle((prev) => prev.filter((x) => x.id !== q.id))}
                        className="text-rose-600 font-bold hover:text-rose-800"
                        title="Remove from queue"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {courseSaveError && (
              <div className="md:col-span-4 p-3 rounded-xl bg-rose-50 border border-rose-200 flex items-center gap-2 text-xs font-bold text-rose-800">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{courseSaveError}</span>
              </div>
            )}
            {editingActivityId && (
              <div className="md:col-span-4 p-3 rounded-xl bg-amber-50 border border-amber-200 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-950">
                <span className="font-bold">
                  Editing existing activity: <strong>{courseActForm.title || 'Untitled'}</strong> (Month{' '}
                  {courseActForm.monthNumber || 1}
                  {courseActForm.scheduleType === 'daily'
                    ? ` • Day ${courseActForm.dayNumber || 1}`
                    : courseActForm.scheduleType === 'weekly'
                    ? ` • Week ${courseActForm.weekNumber || 1}`
                    : ' • Monthly'}
                  )
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setEditingActivityId(null);
                    setCourseSaveError(null);
                    resetCourseActFormInputs(selectedDay, selectedMonth);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-white border border-amber-300 text-[11px] font-bold text-amber-900 hover:bg-amber-100"
                >
                  Cancel Edit
                </button>
              </div>
            )}
            <div className="md:col-span-4 flex flex-wrap items-center justify-between gap-3 pt-1">
              <span className="text-[11px] text-slate-500">
                Saves this {activeContentType.toUpperCase()} item into{' '}
                <strong className="text-slate-700">{courseActForm.moduleName}</strong> (
                {courseActForm.scheduleType === 'monthly'
                  ? `Month ${courseActForm.monthNumber || selectedMonth} Monthly Programme`
                  : courseActForm.scheduleType === 'weekly'
                  ? `Month ${courseActForm.monthNumber || selectedMonth} • Week ${courseActForm.weekNumber || selectedWeek} Weekly Programme`
                  : `Month ${courseActForm.monthNumber || selectedMonth} • Day ${courseActForm.dayNumber || selectedDay} Daily Programme`}
                ).
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {editingActivityId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingActivityId(null);
                      setCourseSaveError(null);
                      resetCourseActFormInputs(selectedDay, selectedMonth);
                    }}
                    className="px-3.5 py-2 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold"
                  >
                    Cancel
                  </button>
                )}
                {!editingActivityId && (
                  <button
                    type="button"
                    disabled={!courseActForm.title.trim() || savingCourseActivity || !courseActivitiesLoaded || Boolean(courseLoadError)}
                    onClick={handleQueueCurrentItem}
                    className="inline-flex items-center justify-center gap-1.5 bg-white hover:bg-teal-50 text-teal-800 border border-teal-300 text-xs font-bold rounded-lg px-4 py-2.5 shadow-sm whitespace-nowrap disabled:opacity-40"
                  >
                    <Plus className="w-4 h-4" />
                    <span>+ Add Another Item (Queue)</span>
                  </button>
                )}
                <button
                  type="button"
                  disabled={savingCourseActivity || !courseActivitiesLoaded || Boolean(courseLoadError)}
                  onClick={handleAddCourseModuleActivity}
                  className="inline-flex items-center justify-center gap-1.5 bg-teal-700 hover:bg-teal-600 text-white text-xs font-bold rounded-lg px-5 py-2.5 shadow-sm whitespace-nowrap disabled:opacity-50"
                >
                  <Plus className="w-4 h-4" />
                  <span>
                    {savingCourseActivity
                      ? 'Saving...'
                      : editingActivityId
                      ? 'Save Changes'
                      : queuedBundle.length > 0
                      ? `Save & Publish All (${queuedBundle.length + (courseActForm.title.trim() ? 1 : 0)} Items)`
                      : courseActForm.status === 'draft'
                      ? 'Save as Draft'
                      : courseActForm.scheduleType === 'monthly'
                      ? `Save & Publish Monthly (Month ${courseActForm.monthNumber || selectedMonth})`
                      : courseActForm.scheduleType === 'weekly'
                      ? `Save & Publish Weekly (Week ${courseActForm.weekNumber || selectedWeek})`
                      : `Save & Publish Daily (Day ${courseActForm.dayNumber || selectedDay})`}
                  </span>
                </button>
              </div>
            </div>
          </div>
          )}

          <div className="space-y-3">
            {(() => {
              const visibleActivities = courseActivities.filter((a) => {
                const matchFreq =
                  activityFilter === 'all' ? true : (a.scheduleType || 'daily') === activityFilter;
                const matchCat =
                  selectedCategoryFilter === 'all'
                    ? true
                    : String(a.moduleName || '').toLowerCase() === selectedCategoryFilter.toLowerCase();
                const matchDay =
                  dayListFilter === 'all'
                    ? true
                    : (!a.monthNumber || Number(a.monthNumber) === selectedMonth) &&
                      (!a.dayNumber || Number(a.dayNumber) === dayListFilter);
                return matchFreq && matchCat && matchDay;
              });

              return (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-600">
                      Showing {visibleActivities.length} activities for{' '}
                      <strong className="text-teal-700">
                        {COURSE_LIST.find((c) => c.id === selectedCourse)?.label || selectedCourse}
                      </strong>
                      {selectedCategoryFilter !== 'all' && (
                        <span className="ml-1 text-purple-700">• {selectedCategoryFilter}</span>
                      )}
                      {dayListFilter !== 'all' && (
                        <span className="ml-1 text-amber-700">
                          • Month {selectedMonth} Day {dayListFilter}
                        </span>
                      )}
                    </span>
                    <div className="flex flex-wrap items-center gap-2">
                      {selectedCategoryFilter !== 'all' && (
                        <button
                          type="button"
                          onClick={() => setSelectedCategoryFilter('all')}
                          className="px-2.5 py-1.5 rounded-xl text-[11px] font-bold bg-purple-100 text-purple-900 border border-purple-200 hover:bg-purple-200"
                        >
                          All Categories
                        </button>
                      )}
                      <select
                        aria-label="Filter activities by day"
                        value={dayListFilter === 'all' ? 'all' : String(dayListFilter)}
                        onChange={(e) => {
                          const v = e.target.value;
                          setDayListFilter(v === 'all' ? 'all' : Number(v));
                        }}
                        className="px-2.5 py-1.5 rounded-xl text-[11px] font-bold border border-slate-200 bg-slate-100 text-slate-700"
                      >
                        <option value="all">All Days</option>
                        {Array.from({ length: 30 }, (_, i) => i + 1).map((d) => (
                          <option key={d} value={String(d)}>
                            Day {d}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() =>
                          setDayListFilter((prev) => (prev === selectedDay ? 'all' : selectedDay))
                        }
                        className={`px-3 py-1.5 rounded-xl text-[11px] font-bold border transition ${
                          dayListFilter === selectedDay
                            ? 'bg-amber-100 text-amber-900 border-amber-300'
                            : 'bg-slate-100 text-slate-600 border-slate-200 hover:text-slate-900'
                        }`}
                      >
                        {dayListFilter === selectedDay
                          ? `✓ Month ${selectedMonth} Day ${selectedDay} Only`
                          : `Filter: Day ${selectedDay} Only`}
                      </button>
                      <div className="inline-flex bg-slate-100 p-1 rounded-xl">
                        {(['all', 'daily', 'weekly', 'monthly'] as const).map((tab) => (
                          <button
                            key={tab}
                            type="button"
                            onClick={() => setActivityFilter(tab)}
                            className={`px-3 py-1 rounded-lg text-[11px] font-bold capitalize ${
                              activityFilter === tab
                                ? 'bg-white text-teal-800 shadow-sm'
                                : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            {tab === 'all' ? 'All' : tab}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {visibleActivities.length === 0 ? (
                    <div className="p-6 rounded-xl bg-slate-50 border border-dashed border-slate-200 text-center text-xs text-slate-500">
                      No {activityFilter === 'all' ? '' : activityFilter} activities added for this selection yet. Select any category row above and click Add &amp; Publish to upload daily data.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {visibleActivities.map((act) => {
                        const resolvedType = inferActivityContentType(act);
                        return (
                        <div
                          key={act.id}
                          className={`flex items-start justify-between gap-2 p-3 rounded-xl border ${
                            editingActivityId === act.id
                              ? 'border-amber-400 bg-amber-50/60 ring-1 ring-amber-300'
                              : 'border-slate-200 bg-slate-50'
                          }`}
                        >
                          <div className="min-w-0 space-y-1">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <p className="text-xs font-bold text-slate-900 truncate">
                                {act.icon || '✨'} {act.title}
                              </p>
                              <span
                                className={`px-1.5 py-0.5 rounded text-[9px] font-bold shrink-0 ${
                                  act.scheduleType === 'monthly'
                                    ? 'bg-purple-100 text-purple-800'
                                    : act.scheduleType === 'weekly'
                                    ? 'bg-indigo-100 text-indigo-800'
                                    : 'bg-teal-100 text-teal-800'
                                }`}
                              >
                                {act.scheduleType === 'monthly'
                                  ? `Monthly M${act.monthNumber || 1}`
                                  : act.scheduleType === 'weekly'
                                  ? `Weekly M${act.monthNumber || 1} W${act.weekNumber || 1}`
                                  : `M${act.monthNumber || 1} • Day ${act.dayNumber || 1}`}
                              </span>
                              <span className="px-1.5 py-0.5 rounded bg-slate-200/80 text-slate-700 text-[9px] font-extrabold uppercase shrink-0">
                                {resolvedType}
                              </span>
                              {act.status === 'draft' && (
                                <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 text-[9px] font-extrabold shrink-0">
                                  DRAFT
                                </span>
                              )}
                            </div>
                            {act.moduleName && (
                              <p className="text-[11px] font-semibold text-teal-700 truncate">{act.moduleName}</p>
                            )}
                            <p className="text-[11px] text-slate-500">
                              {act.time || '09:00 AM'} • {act.duration || '15m'}
                            </p>
                            {Array.isArray(act.mediaItems) && act.mediaItems.length > 0 && (
                              <div className="pt-1 space-y-1">
                                {act.mediaItems.map((mi: any, idx: number) => (
                                  <div
                                    key={mi.id || idx}
                                    className="px-2 py-1 rounded bg-white border border-slate-200 text-[10px] text-slate-700"
                                  >
                                    <span className="font-bold text-teal-700">
                                      [{(mi.mediaType || 'media').toUpperCase()}]
                                    </span>{' '}
                                    <span className="font-semibold">{mi.title}</span>
                                    {mi.description ? ` — ${mi.description}` : ''}
                                  </div>
                                ))}
                              </div>
                            )}
                            {act.scheduleType !== 'monthly' && (
                              <div className="pt-1.5 flex flex-wrap gap-1">
                                <button
                                  type="button"
                                  onClick={() => handleCloneActivityToScope(act, 'week')}
                                  className="px-2 py-0.5 rounded bg-white border border-slate-200 hover:border-teal-400 text-[10px] font-bold text-slate-700 hover:text-teal-800"
                                  title="Duplicate this activity to all 7 days of its week"
                                >
                                  + Apply Week
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleCloneActivityToScope(act, 'month')}
                                  className="px-2 py-0.5 rounded bg-white border border-slate-200 hover:border-teal-400 text-[10px] font-bold text-slate-700 hover:text-teal-800"
                                  title="Duplicate this activity to all 30 days of its month"
                                >
                                  + Apply Month
                                </button>
                              </div>
                            )}
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleEditCourseModuleActivity(act)}
                              className="text-slate-500 hover:text-teal-700 p-1"
                              title="Edit activity"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={savingCourseActivity || !courseActivitiesLoaded || Boolean(courseLoadError)}
                              onClick={() => handleDeleteCourseModuleActivity(act.id)}
                              className="text-rose-500 hover:text-rose-700 p-1 disabled:opacity-40"
                              title="Delete activity"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                        );
                      })}
                    </div>
                  )}
                </>
              );
            })()}
          </div>

        </div>

        {/* Save Confirmation Toast */}
        {savedSuccess && (
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center space-x-2 shadow-sm">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
            <span className="font-semibold">
              Month {selectedMonth}, Day {selectedDay} activities successfully saved and published!
            </span>
          </div>
        )}

        {/* Focused Selected Category View OR Full 6-Pillar Day Schedule */}
        {selectedCategoryFilter !== 'all' ? (
          <div className="bg-white rounded-2xl border border-teal-200 p-6 shadow-sm space-y-4">
            {(() => {
              const catMeta = (COURSE_CATEGORIES_MAP[selectedCourse] || []).find(
                (r) => r.category === selectedCategoryFilter
              );
              const currentWeek = Math.floor((selectedDay - 1) / 7) + 1;
              const catActivitiesForDay = courseActivities.filter(
                (a) =>
                  String(a.moduleName || '').toLowerCase() === selectedCategoryFilter.toLowerCase() &&
                  (!a.monthNumber || Number(a.monthNumber) === selectedMonth) &&
                  (((!a.scheduleType || a.scheduleType === 'daily') && (!a.dayNumber || Number(a.dayNumber) === selectedDay)) ||
                    (a.scheduleType === 'weekly' && Number(a.weekNumber) === currentWeek) ||
                    a.scheduleType === 'monthly')
              );
              const catLower = selectedCategoryFilter.toLowerCase();
              const needsZoom = String(catMeta?.activities || '')
                .toLowerCase()
                .match(/monthly|one-to-one|live|consultation|session/);
              const catZooms = allZoomClasses.filter(
                (cls: any) =>
                  (!cls.programId || cls.programId === 'all' || cls.programId === selectedCourse) &&
                  (String(cls.category || '').toLowerCase().includes(catLower) ||
                    String(cls.title || '').toLowerCase().includes(catLower))
              );

              return (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                    <div>
                      <div className="text-[11px] font-bold uppercase tracking-wider text-teal-700">
                        {COURSE_LIST.find((c) => c.id === selectedCourse)?.label || selectedCourse} • Month{' '}
                        {selectedMonth} • Day {selectedDay}
                      </div>
                      <h4 className="text-lg font-extrabold text-slate-900 mt-0.5">
                        {selectedCategoryFilter}
                      </h4>
                      {catMeta?.activities && (
                        <p className="text-xs text-slate-500 mt-0.5">{catMeta.activities}</p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedCategoryFilter('all')}
                      className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50"
                    >
                      Show All Pillars for Day {selectedDay}
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-extrabold text-slate-900">
                          Uploaded Items for {selectedCategoryFilter} (Day {selectedDay})
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setBuilderTab('media');
                            setCourseActForm((p) => ({
                              ...p,
                              moduleName: selectedCategoryFilter,
                              dayNumber: String(selectedDay),
                            }));
                            document.getElementById('activity-upload-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                          }}
                          className="text-[11px] font-bold text-teal-700 hover:underline"
                        >
                          + Upload Day {selectedDay} Media
                        </button>
                      </div>
                      {catActivitiesForDay.length === 0 ? (
                        <p className="text-xs text-slate-500">
                          No daily video/photo/instructions uploaded yet for {selectedCategoryFilter} on Day{' '}
                          {selectedDay}. Click <strong>+ Upload Day {selectedDay} Media</strong> above.
                        </p>
                      ) : (
                        <div className="space-y-2">
                          {catActivitiesForDay.map((act) => (
                            <div
                              key={act.id}
                              className="p-3 rounded-xl bg-white border border-slate-200 flex items-start justify-between gap-2"
                            >
                              <div>
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <span className="text-xs font-bold text-slate-900">
                                    {act.icon || '✨'} {act.title}
                                  </span>
                                  <span
                                    className={`px-2 py-0.5 rounded-full text-[9.5px] font-extrabold ${
                                      act.scheduleType === 'monthly'
                                        ? 'bg-purple-100 text-purple-800'
                                        : act.scheduleType === 'weekly'
                                        ? 'bg-indigo-100 text-indigo-800'
                                        : 'bg-teal-100 text-teal-800'
                                    }`}
                                  >
                                    {act.scheduleType === 'monthly'
                                      ? `Monthly (Month ${act.monthNumber || selectedMonth})`
                                      : act.scheduleType === 'weekly'
                                      ? `Weekly (Week ${act.weekNumber || currentWeek})`
                                      : `Daily (Day ${act.dayNumber || selectedDay})`}
                                  </span>
                                  {act.contentType && (
                                    <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[9.5px] font-extrabold uppercase">
                                      {act.contentType}
                                    </span>
                                  )}
                                  {act.status === 'draft' && (
                                    <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[9.5px] font-extrabold">
                                      DRAFT
                                    </span>
                                  )}
                                </div>
                                {act.description && (
                                  <div className="text-[11px] text-slate-500 mt-0.5">{act.description}</div>
                                )}
                                {Array.isArray(act.tags) && act.tags.length > 0 && (
                                  <div className="flex flex-wrap gap-1 mt-1">
                                    {act.tags.map((t: string) => (
                                      <span
                                        key={t}
                                        className="px-1.5 py-0.5 rounded bg-teal-50 border border-teal-200 text-[9.5px] font-bold text-teal-800"
                                      >
                                        #{t}
                                      </span>
                                    ))}
                                  </div>
                                )}
                                <ModulePreviewCard act={act} />
                                {Array.isArray(act.mediaItems) && act.mediaItems.length > 0 ? (
                                  <div className="mt-3 grid grid-cols-1 gap-3">
                                    {act.mediaItems.map((mi: any, idx: number) => {
                                      const url = String(mi.url || '');
                                      const ytMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]+)/);
                                      return (
                                        <div
                                          key={mi.id || idx}
                                          className="rounded-2xl border border-slate-200 bg-slate-50 overflow-hidden shadow-sm"
                                        >
                                          <div className="px-3 py-2 bg-white border-b border-slate-100 flex items-center justify-between text-[11px]">
                                            <span className="font-extrabold text-slate-900">
                                              {selectedCategoryFilter} • Day {selectedDay}
                                            </span>
                                            <span className="px-2 py-0.5 rounded-full bg-teal-100 text-teal-800 text-[10px] font-bold">
                                              {(mi.mediaType || 'media').toUpperCase()}
                                            </span>
                                          </div>
                                          {mi.mediaType === 'image' && url ? (
                                            <img
                                              src={url}
                                              alt={mi.title || 'Activity Photo'}
                                              className="w-full h-52 object-cover bg-slate-200"
                                            />
                                          ) : mi.mediaType === 'audio' && url ? (
                                            <div className="p-3 bg-indigo-50">
                                              <audio controls className="w-full" src={url} />
                                            </div>
                                          ) : ytMatch ? (
                                            <iframe
                                              className="w-full aspect-video bg-black"
                                              src={`https://www.youtube.com/embed/${ytMatch[1]}`}
                                              title={mi.title || 'YouTube Video'}
                                              allowFullScreen
                                            />
                                          ) : url ? (
                                            <video controls className="w-full max-h-60 bg-black" src={url} />
                                          ) : null}
                                          <div className="p-3 bg-white space-y-0.5">
                                            <div className="text-xs font-extrabold text-slate-900">{mi.title}</div>
                                            {mi.description && (
                                              <p className="text-[11px] text-slate-600">{mi.description}</p>
                                            )}
                                          </div>
                                        </div>
                                      );
                                    })}
                                  </div>
                                ) : act.mediaUrl ? (
                                  <a
                                    href={act.mediaUrl}
                                    target="_blank"
                                    className="text-[10.5px] font-semibold text-teal-700 underline mt-1 inline-block"
                                  >
                                    View Uploaded Media →
                                  </a>
                                ) : null}
                              </div>
                              <div className="flex items-center gap-1 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => handleEditCourseModuleActivity(act)}
                                  className="text-slate-500 hover:text-teal-700 p-1"
                                  title="Edit activity"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteCourseModuleActivity(act.id)}
                                  className="text-rose-500 hover:text-rose-700 p-1"
                                  title="Delete activity"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {needsZoom && (
                      <div className="p-4 rounded-xl bg-indigo-50/70 border border-indigo-200 space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-extrabold text-indigo-950">
                            Monthly 1-on-1 / Live Zoom Sessions ({catZooms.length})
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setBuilderTab('zoom');
                              setZoomForm((z) => ({
                                ...z,
                                category: selectedCategoryFilter,
                                title: `${selectedCategoryFilter} Monthly 1-on-1 Session`,
                              }));
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                            className="text-[11px] font-bold text-indigo-700 hover:underline"
                          >
                            + Schedule Zoom
                          </button>
                        </div>
                        {catZooms.length === 0 ? (
                          <p className="text-xs text-indigo-900/70">
                            No Zoom meeting scheduled yet for {selectedCategoryFilter}. Click{' '}
                            <strong>+ Schedule Zoom</strong> to publish a meeting link.
                          </p>
                        ) : (
                          <div className="space-y-2">
                            {catZooms.map((cls: any) => {
                              const joinLink = cls.meetingUrl || cls.zoomLink || cls.joinUrl || '';
                              return (
                              <div
                                key={cls.id}
                                className="p-3 rounded-xl bg-white border border-indigo-200 space-y-1.5"
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <div className="min-w-0">
                                    <div className="text-xs font-bold text-slate-900">{cls.title}</div>
                                    <div className="text-[11px] text-slate-500">
                                      {cls.mentorName} • {cls.startTime ? String(cls.startTime).slice(0, 16).replace('T', ' ') : ''}
                                    </div>
                                  </div>
                                  <div className="flex items-center gap-1 shrink-0">
                                    {joinLink && (
                                      <button
                                        type="button"
                                        onClick={() => handleCopyZoomLink(cls)}
                                        className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-[10px] font-bold"
                                        title="Copy Zoom meeting link"
                                      >
                                        {copiedZoomId === cls.id ? (
                                          <>
                                            <Check className="w-3 h-3" /> Copied
                                          </>
                                        ) : (
                                          <>
                                            <Copy className="w-3 h-3" /> Copy Link
                                          </>
                                        )}
                                      </button>
                                    )}
                                    <button
                                      type="button"
                                      onClick={() => handleEditZoomClass(cls)}
                                      className="p-1 text-slate-500 hover:text-indigo-700"
                                      title="Edit Zoom session"
                                    >
                                      <Edit3 className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteZoomClass(cls.id)}
                                      className="p-1 text-rose-500 hover:text-rose-700"
                                      title="Delete Zoom session"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </div>
                                {joinLink && (
                                  <a
                                    href={joinLink}
                                    target="_blank"
                                    className="text-[10.5px] font-bold text-indigo-700 underline inline-block break-all"
                                  >
                                    {joinLink}
                                  </a>
                                )}
                              </div>
                            );})}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </>
              );
            })()}
          </div>
        ) : (
        /* Day's 5 Core Pillars Form */
        <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Pillar 1: Morning Mantra & Shloka */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center">
                <Music className="w-5 h-5" />
              </div>
              <div>
                <h5 className="font-bold text-slate-900 text-sm">{pillarLabels.p1}</h5>
                <p className="text-xs text-slate-400">{pillarLabels.p1Sub}</p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Mantra Title</label>
              <input
                type="text"
                value={schedule.mantraTitle}
                onChange={(e) => setSchedule({ ...schedule, mantraTitle: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Sanskrit Shloka Text</label>
              <textarea
                rows={2}
                value={schedule.mantraText}
                onChange={(e) => setSchedule({ ...schedule, mantraText: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm font-serif"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Audio Recording URL (MP3/HLS)</label>
              <input
                type="text"
                value={schedule.mantraAudioUrl}
                onChange={(e) => setSchedule({ ...schedule, mantraAudioUrl: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm"
              />
            </div>
          </div>

          {/* Pillar 2: Garbh Samvad (Womb Conversation) */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-800 flex items-center justify-center">
                <Heart className="w-5 h-5" />
              </div>
              <div>
                <h5 className="font-bold text-slate-900 text-sm">{pillarLabels.p2}</h5>
                <p className="text-xs text-slate-400">{pillarLabels.p2Sub}</p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Samvad Theme / Topic</label>
              <input
                type="text"
                value={schedule.samvadTopic}
                onChange={(e) => setSchedule({ ...schedule, samvadTopic: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Guided Audio URL</label>
              <input
                type="text"
                value={schedule.samvadAudioUrl}
                onChange={(e) => setSchedule({ ...schedule, samvadAudioUrl: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm"
              />
            </div>
          </div>

          {/* Pillar 3: Brain Stimulation Game */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-800 flex items-center justify-center">
                <Gamepad2 className="w-5 h-5" />
              </div>
              <div>
                <h5 className="font-bold text-slate-900 text-sm">{pillarLabels.p3}</h5>
                <p className="text-xs text-slate-400">{pillarLabels.p3Sub}</p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Game Category</label>
              <select
                value={schedule.gameType}
                onChange={(e) => setSchedule({ ...schedule, gameType: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm"
              >
                <option value="Vedic Memory Match">Vedic Memory Match</option>
                <option value="Math & Logic Riddle">Math & Logic Riddle</option>
                <option value="Raaga Sound Quiz">Raaga Sound Quiz</option>
                <option value="Word & Vocabulary Puzzle">Word & Vocabulary Puzzle</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Challenge Title</label>
              <input
                type="text"
                value={schedule.gameTitle}
                onChange={(e) => setSchedule({ ...schedule, gameTitle: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm"
              />
            </div>
          </div>

          {/* Pillar 4: Prenatal Yoga & Pranayama */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center">
                <Layers className="w-5 h-5" />
              </div>
              <div>
                <h5 className="font-bold text-slate-900 text-sm">{pillarLabels.p4}</h5>
                <p className="text-xs text-slate-400">{pillarLabels.p4Sub}</p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Yoga Asana Name</label>
              <input
                type="text"
                value={schedule.yogaPose}
                onChange={(e) => setSchedule({ ...schedule, yogaPose: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Instructional Video URL</label>
              <input
                type="text"
                value={schedule.yogaVideoUrl}
                onChange={(e) => setSchedule({ ...schedule, yogaVideoUrl: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm"
              />
            </div>
          </div>

          {/* Pillar 5: Ayurvedic Diet & Bedtime Raaga */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4 md:col-span-2">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <div className="flex items-center space-x-3 mb-3">
                  <div className="w-10 h-10 rounded-xl bg-teal-100 text-teal-800 flex items-center justify-center">
                    <Utensils className="w-5 h-5" />
                  </div>
                  <div>
                    <h5 className="font-bold text-slate-900 text-sm">5. Ayurvedic Diet & Nutrition</h5>
                    <p className="text-xs text-slate-400">Sattvic recipe and hydration advice</p>
                  </div>
                </div>
                <textarea
                  rows={3}
                  value={schedule.dietTip}
                  onChange={(e) => setSchedule({ ...schedule, dietTip: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm"
                />
              </div>

              <div>
                <div className="flex items-center space-x-3 mb-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-800 flex items-center justify-center">
                    <Moon className="w-5 h-5" />
                  </div>
                  <div>
                    <h5 className="font-bold text-slate-900 text-sm">6. Bedtime Raaga & Lullaby</h5>
                    <p className="text-xs text-slate-400">432Hz sleep soothing audio</p>
                  </div>
                </div>
                <input
                  type="text"
                  value={schedule.bedtimeRaaga}
                  onChange={(e) => setSchedule({ ...schedule, bedtimeRaaga: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm"
                />
              </div>
            </div>
          </div>

          {/* Custom / Extra Activities Section */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4 md:col-span-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h5 className="font-bold text-slate-900 text-sm">Extra / Custom Daily Activities</h5>
                  <p className="text-xs text-slate-400">Add additional activities for Month {selectedMonth}, Day {selectedDay}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAddActivity((prev) => !prev)}
                className="inline-flex items-center px-3.5 py-2 rounded-xl text-xs font-bold bg-saffron-600 text-white hover:bg-saffron-700 transition"
              >
                <Plus className="w-4 h-4 mr-1" /> {showAddActivity ? 'Cancel' : 'Add New Activity'}
              </button>
            </div>

            {showAddActivity && (
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <input
                    type="text"
                    placeholder="Activity Title *"
                    value={newAct.title}
                    onChange={(e) => setNewAct({ ...newAct, title: e.target.value })}
                    className="px-3 py-2 bg-white border border-slate-300 rounded-xl text-sm"
                  />
                  <select
                    value={newAct.type}
                    onChange={(e) => setNewAct({ ...newAct, type: e.target.value })}
                    className="px-3 py-2 bg-white border border-slate-300 rounded-xl text-sm"
                  >
                    <option value="Wellness">Wellness</option>
                    <option value="Yoga">Yoga</option>
                    <option value="Meditation">Meditation</option>
                    <option value="Music">Music / Raaga</option>
                    <option value="Bonding">Garbh Samvad</option>
                    <option value="Nutrition">Nutrition</option>
                    <option value="Learning">Learning / Story</option>
                  </select>
                  <input
                    type="text"
                    placeholder="Duration (e.g. 15 mins)"
                    value={newAct.duration}
                    onChange={(e) => setNewAct({ ...newAct, duration: e.target.value })}
                    className="px-3 py-2 bg-white border border-slate-300 rounded-xl text-sm"
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="Short Description (optional)"
                    value={newAct.description}
                    onChange={(e) => setNewAct({ ...newAct, description: e.target.value })}
                    className="px-3 py-2 bg-white border border-slate-300 rounded-xl text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Audio / Video URL (optional)"
                    value={newAct.mediaUrl}
                    onChange={(e) => setNewAct({ ...newAct, mediaUrl: e.target.value })}
                    className="px-3 py-2 bg-white border border-slate-300 rounded-xl text-sm"
                  />
                </div>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleAddCustomActivity}
                    className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700"
                  >
                    Add to Day {selectedDay}
                  </button>
                </div>
              </div>
            )}

            {(!schedule.customActivities || schedule.customActivities.length === 0) ? (
              <p className="text-xs text-slate-400">No extra activities added for this day yet. Click &quot;Add New Activity&quot; to add one.</p>
            ) : (
              <div className="space-y-2">
                {schedule.customActivities.map((act) => (
                  <div key={act.id} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200">
                    <div>
                      <div className="font-bold text-sm text-slate-900">{act.title}</div>
                      <div className="text-xs text-slate-500">
                        {act.type} • {act.duration} {act.description ? `• ${act.description}` : ''}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveCustomActivity(act.id)}
                      className="p-2 rounded-lg text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </form>
        )}
      </div>
    </div>
  );
}
