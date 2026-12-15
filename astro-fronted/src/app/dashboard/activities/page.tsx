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
} from 'lucide-react';
import Link from 'next/link';
import Header from '@/components/Header';
import { VEDIC_MONTH_MILESTONES } from '@/lib/constants';
import { api } from '@/lib/api';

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
    yogaVideoUrl: 'https://www.youtube.com/watch?v=sample1',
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
    yogaVideoUrl: 'https://www.youtube.com/watch?v=sample2',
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

const BEEJ_CATEGORIES = [
  'Yoga',
  'Diet and Nutrition',
  'Meditation',
  'Music',
  'Hymn Recitation',
  'Brainopedia',
  'Astrology-Based Guidance',
  'Spiritual Corner',
  'Pampering',
  'Couple as a Team',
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

export default function DailyActivitiesPage() {
  const [selectedCourse, setSelectedCourse] = useState<string>('parenting');
  const [courseActivities, setCourseActivities] = useState<any[]>([]);
  const [courseActForm, setCourseActForm] = useState({
    title: '',
    moduleName: PARENTING_MODULES[0],
    scheduleType: 'Daily' as 'Daily' | 'Weekly',
    time: '09:00 AM',
    duration: '15m',
    icon: '🧘‍♀️',
    description: '',
    bannerUrl: '',
    mediaUrl: '',
    mediaUrls: [] as string[],
    audioUrl: '',
    stepsText: '',
    quizQuestion: '',
    quizOptionA: '',
    quizOptionB: '',
    quizCorrectIndex: 0,
  });
  const [editingAct, setEditingAct] = useState<any | null>(null);
  const [courseSavedMsg, setCourseSavedMsg] = useState(false);
  const [uploadingMediaId, setUploadingMediaId] = useState<string | null>(null);

  const [selectedMonth, setSelectedMonth] = useState<number>(4);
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
      if (cid && COURSE_LIST.some((c) => c.id === cid)) {
        setSelectedCourse(cid);
        if (cid === 'beej_sanskar') {
          setCourseActForm((p) => ({ ...p, moduleName: BEEJ_SANSKAR_MODULES[0] }));
        }
      }
    }
  }, []);

  useEffect(() => {
    fetchSchedule(selectedMonth, selectedDay);
  }, [selectedMonth, selectedDay]);

  useEffect(() => {
    api
      .getCourseActivities(selectedCourse)
      .then((res) => {
        if (res.success && res.data?.activities) {
          setCourseActivities(res.data.activities);
        } else {
          setCourseActivities([]);
        }
      })
      .catch(() => setCourseActivities([]));
  }, [selectedCourse]);

  const handleAddCourseModuleActivity = async () => {
    if (!courseActForm.title.trim()) return;
    const steps = courseActForm.stepsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    const nextList = [
      ...courseActivities,
      {
        id: `act_custom_${selectedCourse}_${Date.now()}`,
        programId: selectedCourse,
        moduleName:
          selectedCourse === 'parenting' || selectedCourse === 'beej_sanskar'
            ? courseActForm.moduleName
            : undefined,
        title: courseActForm.title.trim(),
        type: `${courseActForm.scheduleType} • ${
          selectedCourse === 'parenting' ? courseActForm.moduleName : 'Yoga & Wellness'
        }`,
        time: courseActForm.time || '09:00 AM',
        duration: courseActForm.duration || '15m',
        icon: courseActForm.icon || '🧘‍♀️',
        description: courseActForm.description.trim(),
        bannerUrl: courseActForm.bannerUrl.trim() || undefined,
        mediaUrl: courseActForm.mediaUrls[0] || courseActForm.mediaUrl.trim(),
        mediaUrls:
          courseActForm.mediaUrls.length > 0
            ? courseActForm.mediaUrls
            : courseActForm.mediaUrl.trim()
            ? [courseActForm.mediaUrl.trim()]
            : [],
        ...(courseActForm.audioUrl.trim() ? { audioUrl: courseActForm.audioUrl.trim() } : {}),
        steps,
        ...(courseActForm.quizQuestion.trim()
          ? {
              quiz: {
                question: courseActForm.quizQuestion.trim(),
                options: [
                  courseActForm.quizOptionA.trim() || 'Option A',
                  courseActForm.quizOptionB.trim() || 'Option B',
                ],
                correctIndex: Number(courseActForm.quizCorrectIndex) || 0,
              },
            }
          : {}),
      },
    ];
    setCourseActivities(nextList);
    setCourseActForm({
      title: '',
      moduleName: selectedCourse === 'beej_sanskar' ? BEEJ_SANSKAR_MODULES[0] : PARENTING_MODULES[0],
      scheduleType: 'Daily',
      time: '09:00 AM',
      duration: '15m',
      icon: '🧘‍♀️',
      description: '',
      bannerUrl: '',
      mediaUrl: '',
      mediaUrls: [],
      audioUrl: '',
      stepsText: '',
      quizQuestion: '',
      quizOptionA: '',
      quizOptionB: '',
      quizCorrectIndex: 0,
    });
    await api.saveCourseActivities(selectedCourse, nextList);
    setCourseSavedMsg(true);
    setTimeout(() => setCourseSavedMsg(false), 2500);
  };

  const handleSaveEditedActivity = async () => {
    if (!editingAct) return;
    const steps = String(editingAct.stepsText || '')
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    const updated = courseActivities.map((item) =>
      item.id === editingAct.id
        ? {
            ...item,
            title: editingAct.title,
            type: editingAct.type,
            time: editingAct.time,
            duration: editingAct.duration,
            description: editingAct.description,
            bannerUrl: editingAct.bannerUrl?.trim() || undefined,
            mediaUrl: (editingAct.mediaUrls && editingAct.mediaUrls[0]) || editingAct.mediaUrl,
            mediaUrls: Array.isArray(editingAct.mediaUrls) ? editingAct.mediaUrls : [],
            audioUrl: editingAct.audioUrl?.trim() || undefined,
            steps,
            ...(editingAct.quizQuestion?.trim()
              ? {
                  quiz: {
                    question: editingAct.quizQuestion.trim(),
                    options: [
                      editingAct.quizOptionA?.trim() || 'Option A',
                      editingAct.quizOptionB?.trim() || 'Option B',
                    ],
                    correctIndex: Number(editingAct.quizCorrectIndex) || 0,
                  },
                }
              : { quiz: undefined }),
          }
        : item
    );
    setCourseActivities(updated);
    setEditingAct(null);
    await api.saveCourseActivities(selectedCourse, updated);
    setCourseSavedMsg(true);
    setTimeout(() => setCourseSavedMsg(false), 2500);
  };

  const handleDeleteCourseModuleActivity = async (id: string) => {
    const nextList = courseActivities.filter((a) => a.id !== id);
    setCourseActivities(nextList);
    await api.saveCourseActivities(selectedCourse, nextList);
  };

  const fetchSchedule = async (m: number, d: number) => {
    try {
      const res = await api.getDailySchedule(m, d);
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
    setSavedSuccess(false);
    fetchSchedule(selectedMonth, dayNum);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.saveDailySchedule({
        ...schedule,
        month: selectedMonth,
        day: selectedDay,
      });
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch (err: any) {
      alert(err.message || 'Failed to save daily schedule');
    }
  };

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
                Create dynamic activities for Parenting&apos;s 10 modules or any other course. They sync immediately to the mobile Activity screen.
              </p>
            </div>
            {courseSavedMsg && (
              <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
                ✓ Synced to Mobile App
              </span>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {COURSE_LIST.map((c) => (
              <button
                key={c.id}
                onClick={() => {
                  setSelectedCourse(c.id);
                  if (c.id === 'parenting') {
                    setCourseActForm((p) => ({ ...p, moduleName: PARENTING_MODULES[0] }));
                  } else if (c.id === 'beej_sanskar') {
                    setCourseActForm((p) => ({ ...p, moduleName: BEEJ_SANSKAR_MODULES[0] }));
                  }
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                  selectedCourse === c.id
                    ? 'bg-teal-700 text-white border-teal-700'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>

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

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
              <input
                type="text"
                placeholder="Activity Title (e.g. Gratitude Bedtime Circle)"
                value={courseActForm.title}
                onChange={(e) => setCourseActForm((p) => ({ ...p, title: e.target.value }))}
                className="px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white"
              />
            <div className="flex gap-2 items-center md:col-span-3">
              <input
                type="text"
                placeholder="Activity Card Banner Image URL (shown on Home Dashboard)"
                value={courseActForm.bannerUrl}
                onChange={(e) => setCourseActForm((p) => ({ ...p, bannerUrl: e.target.value }))}
                className="flex-1 px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white"
              />
              <label className="cursor-pointer px-3 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-[11px] font-bold inline-flex items-center gap-1 shrink-0">
                <Upload className="w-3.5 h-3.5" />
                <span>{uploadingMediaId === 'new_banner' ? '...' : 'Upload Banner'}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    setUploadingMediaId('new_banner');
                    try {
                      const res = await api.uploadMedia(file);
                      if (res?.url) setCourseActForm((p) => ({ ...p, bannerUrl: res.url }));
                    } finally {
                      setUploadingMediaId(null);
                    }
                  }}
                />
              </label>
            </div>
            {selectedCourse === 'parenting' || selectedCourse === 'beej_sanskar' ? (
              <select
                value={courseActForm.moduleName}
                onChange={(e) => setCourseActForm((p) => ({ ...p, moduleName: e.target.value }))}
                className="px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white"
              >
                {(selectedCourse === 'beej_sanskar' ? BEEJ_SANSKAR_MODULES : PARENTING_MODULES).map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            ) : selectedCourse === 'beej_sanskar' ? (
              <select
                value={BEEJ_CATEGORIES.includes(courseActForm.moduleName) ? courseActForm.moduleName : BEEJ_CATEGORIES[0]}
                onChange={(e) => setCourseActForm((p) => ({ ...p, moduleName: e.target.value }))}
                className="px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white"
              >
                {BEEJ_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type="text"
                placeholder="Time (e.g. 09:00 AM)"
                value={courseActForm.time}
                onChange={(e) => setCourseActForm((p) => ({ ...p, time: e.target.value }))}
                className="px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white"
              />
            )}
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Duration (15m)"
                value={courseActForm.duration}
                onChange={(e) => setCourseActForm((p) => ({ ...p, duration: e.target.value }))}
                className="w-24 px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white"
              />
              <input
                type="text"
                placeholder="Icon (🌟)"
                value={courseActForm.icon}
                onChange={(e) => setCourseActForm((p) => ({ ...p, icon: e.target.value }))}
                className="w-16 px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white text-center"
              />
              <button
                onClick={handleAddCourseModuleActivity}
                className="flex-1 inline-flex items-center justify-center gap-1 bg-teal-700 hover:bg-teal-600 text-white text-xs font-bold rounded-lg px-3 py-2"
              >
                <Plus className="w-3.5 h-3.5" /> Add &amp; Publish
              </button>
            </div>
            <input
              type="text"
              placeholder="Step-by-step guidance / description..."
              value={courseActForm.description}
              onChange={(e) => setCourseActForm((p) => ({ ...p, description: e.target.value }))}
              className="md:col-span-2 px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white"
            />
            <div className="flex gap-2 items-center">
              <input
                type="text"
                placeholder="Photo / Video URL (Cloudinary)"
                value={courseActForm.mediaUrl}
                onChange={(e) => setCourseActForm((p) => ({ ...p, mediaUrl: e.target.value }))}
                className="flex-1 px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white"
              />
              <label className="cursor-pointer px-2.5 py-2 rounded-lg bg-teal-700 hover:bg-teal-600 text-white text-[11px] font-bold inline-flex items-center gap-1 shrink-0">
                <Upload className="w-3.5 h-3.5" />
                <span>{uploadingMediaId === 'new' ? '...' : 'Upload +'}</span>
                <input
                  type="file"
                  multiple
                  accept="image/*,video/*"
                  className="hidden"
                  onChange={async (e) => {
                    const files = Array.from(e.target.files || []);
                    if (files.length === 0) return;
                    setUploadingMediaId('new');
                    try {
                      const uploaded: string[] = [];
                      for (const file of files) {
                        const res = await api.uploadMedia(file);
                        if (res?.url) uploaded.push(res.url);
                      }
                      if (uploaded.length > 0) {
                        setCourseActForm((p) => ({
                          ...p,
                          mediaUrl: p.mediaUrl || uploaded[0],
                          mediaUrls: [...p.mediaUrls, ...uploaded],
                        }));
                      }
                    } finally {
                      setUploadingMediaId(null);
                    }
                  }}
                />
              </label>
            </div>
            {courseActForm.mediaUrls.length > 0 && (
              <div className="md:col-span-3 flex flex-wrap gap-2">
                {courseActForm.mediaUrls.map((u, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-teal-50 border border-teal-200 text-[11px] font-semibold text-teal-800"
                  >
                    {/\.(mp4|mov|webm|m3u8)/i.test(u) ? `🎬 Video ${idx + 1}` : `🖼️ Photo ${idx + 1}`}
                    <button
                      type="button"
                      onClick={() =>
                        setCourseActForm((p) => ({
                          ...p,
                          mediaUrls: p.mediaUrls.filter((_, i) => i !== idx),
                        }))
                      }
                      className="text-rose-600 font-bold"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}
            <div className="md:col-span-3 grid grid-cols-1 md:grid-cols-4 gap-3">
              <select
                value={courseActForm.scheduleType}
                onChange={(e) =>
                  setCourseActForm((p) => ({ ...p, scheduleType: e.target.value as 'Daily' | 'Weekly' }))
                }
                className="px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white font-semibold"
              >
                <option value="Daily">Daily Yoga / Routine</option>
                <option value="Weekly">Weekly Yoga / Routine</option>
              </select>
              <textarea
                rows={2}
                placeholder="Posture Instructions / Checklist (one step per line, e.g. Lie down comfortably...)"
                value={courseActForm.stepsText}
                onChange={(e) => setCourseActForm((p) => ({ ...p, stepsText: e.target.value }))}
                className="md:col-span-3 px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white"
              />
            </div>
            <div className="md:col-span-3 grid grid-cols-1 md:grid-cols-4 gap-2 pt-1 border-t border-slate-200">
              <input
                type="text"
                placeholder="Brainopedia / Story Quiz Question (optional)"
                value={courseActForm.quizQuestion}
                onChange={(e) => setCourseActForm((p) => ({ ...p, quizQuestion: e.target.value }))}
                className="md:col-span-2 px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white"
              />
              <input
                type="text"
                placeholder="Option A"
                value={courseActForm.quizOptionA}
                onChange={(e) => setCourseActForm((p) => ({ ...p, quizOptionA: e.target.value }))}
                className="px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white"
              />
              <div className="flex gap-1.5">
                <input
                  type="text"
                  placeholder="Option B"
                  value={courseActForm.quizOptionB}
                  onChange={(e) => setCourseActForm((p) => ({ ...p, quizOptionB: e.target.value }))}
                  className="flex-1 px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white"
                />
                <select
                  value={courseActForm.quizCorrectIndex}
                  onChange={(e) =>
                    setCourseActForm((p) => ({ ...p, quizCorrectIndex: Number(e.target.value) }))
                  }
                  className="px-2 py-2 text-xs rounded-lg border border-slate-200 bg-white font-semibold"
                  title="Correct Option"
                >
                  <option value={0}>Ans: A</option>
                  <option value={1}>Ans: B</option>
                </select>
              </div>
            </div>
          </div>

          {courseActivities.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {courseActivities.map((act) => (
                <div
                  key={act.id}
                  className="flex items-start justify-between gap-2 p-3 rounded-xl border border-slate-200 bg-slate-50"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-slate-900 truncate">
                      {act.icon || '✨'} {act.title}
                    </p>
                    {act.moduleName && (
                      <p className="text-[11px] font-semibold text-teal-700 truncate">{act.moduleName}</p>
                    )}
                    <p className="text-[11px] text-slate-500">
                      {act.time || '09:00 AM'} • {act.duration || '15m'}
                      {act.mediaUrl ? (/\.(mp4|mov|webm|m3u8)/i.test(act.mediaUrl) ? ' • 🎬 Video' : ' • 🖼️ Photo') : ''}
                    </p>
                    <label className="mt-1.5 inline-flex items-center gap-1 cursor-pointer text-[10.5px] font-bold text-teal-700 hover:text-teal-900">
                      <Upload className="w-3 h-3" />
                      <span>
                        {uploadingMediaId === act.id
                          ? 'Uploading...'
                          : act.mediaUrl
                          ? 'Change Photo / Video'
                          : 'Attach Photo / Video'}
                      </span>
                      <input
                        type="file"
                        accept="image/*,video/*"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          setUploadingMediaId(act.id);
                          try {
                            const res = await api.uploadMedia(file);
                            if (res?.url) {
                              const updated = courseActivities.map((item) =>
                                item.id === act.id ? { ...item, mediaUrl: res.url } : item
                              );
                              setCourseActivities(updated);
                              await api.saveCourseActivities(selectedCourse, updated);
                              setCourseSavedMsg(true);
                              setTimeout(() => setCourseSavedMsg(false), 3000);
                            }
                          } finally {
                            setUploadingMediaId(null);
                          }
                        }}
                      />
                    </label>
                    <button
                      onClick={() =>
                        setEditingAct({
                          ...act,
                          mediaUrls:
                            Array.isArray(act.mediaUrls) && act.mediaUrls.length > 0
                              ? act.mediaUrls
                              : act.mediaUrl
                              ? [act.mediaUrl]
                              : [],
                          stepsText: Array.isArray(act.steps) ? act.steps.join('\n') : '',
                          quizQuestion: act.quiz?.question || '',
                          quizOptionA: act.quiz?.options?.[0] || '',
                          quizOptionB: act.quiz?.options?.[1] || '',
                          quizCorrectIndex: act.quiz?.correctIndex ?? 0,
                        })
                      }
                      className="mt-1.5 ml-3 text-[10.5px] font-bold text-amber-700 hover:text-amber-900"
                    >
                      Edit Instructions
                    </button>
                  </div>
                  <button
                    onClick={() => handleDeleteCourseModuleActivity(act.id)}
                    className="text-rose-500 hover:text-rose-700 p-1"
                    title="Delete activity"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
          {editingAct && (
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-extrabold text-amber-900">
                  Edit Yoga Posture / Activity: {editingAct.title}
                </h4>
                <button
                  onClick={() => setEditingAct(null)}
                  className="text-xs font-bold text-slate-500 hover:text-slate-800"
                >
                  Cancel
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <input
                  value={editingAct.title || ''}
                  onChange={(e) => setEditingAct((p: any) => ({ ...p, title: e.target.value }))}
                  placeholder="Title"
                  className="px-3 py-2 text-xs rounded-lg border border-amber-200 bg-white"
                />
                <input
                  value={editingAct.type || ''}
                  onChange={(e) => setEditingAct((p: any) => ({ ...p, type: e.target.value }))}
                  placeholder="Type (e.g. Daily • Yoga)"
                  className="px-3 py-2 text-xs rounded-lg border border-amber-200 bg-white"
                />
                <input
                  value={editingAct.duration || ''}
                  onChange={(e) => setEditingAct((p: any) => ({ ...p, duration: e.target.value }))}
                  placeholder="Duration (15m)"
                  className="px-3 py-2 text-xs rounded-lg border border-amber-200 bg-white"
                />
                <input
                  value={editingAct.description || ''}
                  onChange={(e) => setEditingAct((p: any) => ({ ...p, description: e.target.value }))}
                  placeholder="Intro guidance text"
                  className="md:col-span-2 px-3 py-2 text-xs rounded-lg border border-amber-200 bg-white"
                />
                  <div className="md:col-span-3 flex gap-2 items-center">
                    <input
                      value={editingAct.bannerUrl || ''}
                      onChange={(e) => setEditingAct((p: any) => ({ ...p, bannerUrl: e.target.value }))}
                      placeholder="Activity Card Banner Image URL (Home Dashboard)"
                      className="flex-1 px-3 py-2 text-xs rounded-lg border border-amber-200 bg-white"
                    />
                    <label className="cursor-pointer px-3 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-[11px] font-bold inline-flex items-center gap-1 shrink-0">
                      <Upload className="w-3.5 h-3.5" />
                      <span>{uploadingMediaId === `${editingAct.id}_banner` ? '...' : 'Upload Banner'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          setUploadingMediaId(`${editingAct.id}_banner`);
                          try {
                            const res = await api.uploadMedia(file);
                            if (res?.url) setEditingAct((p: any) => ({ ...p, bannerUrl: res.url }));
                          } finally {
                            setUploadingMediaId(null);
                          }
                        }}
                      />
                    </label>
                  </div>
                <div className="flex gap-2 items-center">
                  <input
                    value={editingAct.mediaUrl || ''}
                    onChange={(e) => setEditingAct((p: any) => ({ ...p, mediaUrl: e.target.value }))}
                    placeholder="Photo / Video URL"
                    className="flex-1 px-3 py-2 text-xs rounded-lg border border-amber-200 bg-white"
                  />
                  <label className="cursor-pointer px-2.5 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-[11px] font-bold inline-flex items-center gap-1 shrink-0">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploadingMediaId === `${editingAct.id}_multi` ? '...' : 'Add +'}</span>
                    <input
                      type="file"
                      multiple
                      accept="image/*,video/*"
                      className="hidden"
                      onChange={async (e) => {
                        const files = Array.from(e.target.files || []);
                        if (files.length === 0) return;
                        setUploadingMediaId(`${editingAct.id}_multi`);
                        try {
                          const uploaded: string[] = [];
                          for (const file of files) {
                            const res = await api.uploadMedia(file);
                            if (res?.url) uploaded.push(res.url);
                          }
                          if (uploaded.length > 0) {
                            setEditingAct((p: any) => ({
                              ...p,
                              mediaUrl: p.mediaUrl || uploaded[0],
                              mediaUrls: [...(p.mediaUrls || []), ...uploaded],
                            }));
                          }
                        } finally {
                          setUploadingMediaId(null);
                        }
                      }}
                    />
                  </label>
                </div>
                {Array.isArray(editingAct.mediaUrls) && editingAct.mediaUrls.length > 0 && (
                  <div className="md:col-span-3 flex flex-wrap gap-2">
                    {editingAct.mediaUrls.map((u: string, idx: number) => (
                      <span
                        key={idx}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-amber-300 text-[11px] font-semibold text-amber-900"
                      >
                        {/\.(mp4|mov|webm|m3u8)/i.test(u) ? `🎬 Video ${idx + 1}` : `🖼️ Photo ${idx + 1}`}
                        <button
                          type="button"
                          onClick={() =>
                            setEditingAct((p: any) => ({
                              ...p,
                              mediaUrls: (p.mediaUrls || []).filter((_: string, i: number) => i !== idx),
                            }))
                          }
                          className="text-rose-600 font-bold"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                )}
                <div className="md:col-span-3 flex gap-2 items-center">
                  <input
                    value={editingAct.audioUrl || ''}
                    onChange={(e) => setEditingAct((p: any) => ({ ...p, audioUrl: e.target.value }))}
                    placeholder="Optional Story / Activity Audio URL (.mp3/.m4a)"
                    className="flex-1 px-3 py-2 text-xs rounded-lg border border-amber-200 bg-white"
                  />
                  <label className="cursor-pointer px-3 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-[11px] font-bold inline-flex items-center gap-1 shrink-0">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploadingMediaId === `${editingAct.id}_audio` ? 'Uploading...' : 'Upload Audio'}</span>
                    <input
                      type="file"
                      accept="audio/*"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        setUploadingMediaId(`${editingAct.id}_audio`);
                        try {
                          const res = await api.uploadMedia(file);
                          if (res?.url) {
                            setEditingAct((p: any) => ({ ...p, audioUrl: res.url }));
                          }
                        } finally {
                          setUploadingMediaId(null);
                        }
                      }}
                    />
                  </label>
                </div>
                <textarea
                  rows={4}
                  value={editingAct.stepsText || ''}
                  onChange={(e) => setEditingAct((p: any) => ({ ...p, stepsText: e.target.value }))}
                  placeholder="Step-by-step yoga instructions (one per line)..."
                  className="md:col-span-3 px-3 py-2 text-xs rounded-lg border border-amber-200 bg-white"
                />
                <input
                  value={editingAct.quizQuestion || ''}
                  onChange={(e) => setEditingAct((p: any) => ({ ...p, quizQuestion: e.target.value }))}
                  placeholder="Brainopedia / Story Quiz Question (optional)"
                  className="md:col-span-3 px-3 py-2 text-xs rounded-lg border border-amber-200 bg-white"
                />
                <input
                  value={editingAct.quizOptionA || ''}
                  onChange={(e) => setEditingAct((p: any) => ({ ...p, quizOptionA: e.target.value }))}
                  placeholder="Quiz Option A"
                  className="px-3 py-2 text-xs rounded-lg border border-amber-200 bg-white"
                />
                <input
                  value={editingAct.quizOptionB || ''}
                  onChange={(e) => setEditingAct((p: any) => ({ ...p, quizOptionB: e.target.value }))}
                  placeholder="Quiz Option B"
                  className="px-3 py-2 text-xs rounded-lg border border-amber-200 bg-white"
                />
                <select
                  value={editingAct.quizCorrectIndex ?? 0}
                  onChange={(e) =>
                    setEditingAct((p: any) => ({ ...p, quizCorrectIndex: Number(e.target.value) }))
                  }
                  className="px-3 py-2 text-xs rounded-lg border border-amber-200 bg-white font-semibold"
                >
                  <option value={0}>Correct Answer: A</option>
                  <option value={1}>Correct Answer: B</option>
                </select>
              </div>
              <button
                onClick={handleSaveEditedActivity}
                className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold"
              >
                Save Posture &amp; Instructions
              </button>
            </div>
          )}

        </div>

        {/* Month Selector Tabs */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
            Select Gestational Month:
          </p>
          <div className="flex flex-wrap items-center gap-2">
            {VEDIC_MONTH_MILESTONES.map((m) => (
              <button
                key={m.month}
                onClick={() => setSelectedMonth(m.month)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition ${
                  selectedMonth === m.month
                    ? 'bg-saffron-600 text-white shadow-md shadow-saffron-900/20'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                Month {m.month} • {m.sanskritName.split(' ')[0]}
              </button>
            ))}
          </div>

          {/* Active Month Banner */}
          <div className="mt-4 p-4 rounded-xl bg-amber-50 border border-amber-200 flex items-start justify-between">
            <div>
              <span className="text-[11px] font-bold uppercase text-amber-800 bg-amber-200/60 px-2 py-0.5 rounded">
                Trimester {activeMilestone.trimester} • {activeMilestone.weeksRange}
              </span>
              <h4 className="text-base font-bold text-slate-900 mt-1">{activeMilestone.sanskritName}</h4>
              <p className="text-xs text-amber-900 font-medium">{activeMilestone.hindiTitle}</p>
              <p className="text-xs text-slate-600 mt-1.5">{activeMilestone.fetalDevelopment}</p>
            </div>
            <div className="text-right max-w-xs text-xs text-slate-500">
              <span className="font-semibold text-slate-700 block">Primary Focus:</span>
              <span>{activeMilestone.primaryPractice}</span>
            </div>
          </div>
        </div>

        {/* 30-Day Quick Selector Grid */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
              <CalendarDays className="w-4 h-4 text-saffron-600" />
              <span>Days of Month {selectedMonth} (1 to 30)</span>
            </h4>
            <span className="text-xs text-slate-400">Click any day to edit its daily activities</span>
          </div>

          <div className="grid grid-cols-6 sm:grid-cols-10 md:grid-cols-15 gap-2">
            {Array.from({ length: 30 }, (_, i) => i + 1).map((d) => (
              <button
                key={d}
                onClick={() => handleDaySelect(d)}
                className={`py-2 text-xs font-bold rounded-lg border transition ${
                  selectedDay === d
                    ? 'bg-purple-900 text-white border-purple-900 shadow-sm'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                Day {d}
              </button>
            ))}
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

        {/* Day's 5 Core Pillars Form */}
        <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Pillar 1: Morning Mantra & Shloka */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center">
                <Music className="w-5 h-5" />
              </div>
              <div>
                <h5 className="font-bold text-slate-900 text-sm">1. Morning Mantra & Shloka</h5>
                <p className="text-xs text-slate-400">Dawn spiritual vibration</p>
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
                <h5 className="font-bold text-slate-900 text-sm">2. Garbh Samvad (Womb Talk)</h5>
                <p className="text-xs text-slate-400">Mother & Father bonding script</p>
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
                <h5 className="font-bold text-slate-900 text-sm">3. Brain Stimulation Game</h5>
                <p className="text-xs text-slate-400">Cognitive development challenge</p>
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
                <h5 className="font-bold text-slate-900 text-sm">4. Prenatal Yoga & Breathing</h5>
                <p className="text-xs text-slate-400">Safe trimester movement</p>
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
      </div>
    </div>
  );
}
