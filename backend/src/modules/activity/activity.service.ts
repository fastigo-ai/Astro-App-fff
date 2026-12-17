import {
  DailyActivitiesCollection,
  DailyCareNotesCollection,
  IDailyActivityRecord,
  IDailyCareNoteRecord,
  UserJourneysCollection,
  SubscriptionsCollection,
} from '../../shared/db/dbStore';
import { normalizePhoneNumber } from '../../shared/utils/dateUtils';
import { activityRepository } from './activity.repository';
import { adminRepository } from '../admin/admin.repository';

const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000; // +05:30 (Asia/Kolkata)

/**
 * Returns YYYY-MM-DD in Indian Standard Time (Asia/Kolkata, UTC+05:30).
 */
function getIstDateKey(date: Date = new Date()): string {
  const ist = new Date(date.getTime() + IST_OFFSET_MS);
  const y = ist.getUTCFullYear();
  const m = String(ist.getUTCMonth() + 1).padStart(2, '0');
  const d = String(ist.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Returns the UTC timestamp (ms) corresponding to 00:00:00.000 IST for the given date's IST calendar day.
 */
function getIstMidnightMs(date: Date = new Date()): number {
  const ist = new Date(date.getTime() + IST_OFFSET_MS);
  return Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate()) - IST_OFFSET_MS;
}

const DEFAULT_COURSE_ACTIVITIES: Record<string, NonNullable<IDailyActivityRecord['customActivities']>> = {
  parenting: [
    {
      id: 'act_custom_parenting_1',
      programId: 'parenting',
      moduleName: '3. Positive Parenting',
      title: 'Muskaan Samvad (Morning Smile)',
      type: 'Daily Bonding',
      time: '08:30 AM',
      duration: '5m',
      icon: '😊',
      description: 'Greet your child with warm eye contact, a gentle smile, and calm affirmation.',
      steps: ['Make warm eye contact', 'Speak lovingly by name', 'Share one positive affirmation'],
    },
    {
      id: 'act_custom_parenting_2',
      programId: 'parenting',
      moduleName: '10. Values for Children (Santan Values)',
      title: 'Santan Values Bedtime Story',
      type: 'Story Reading',
      time: '08:00 PM',
      duration: '15m',
      icon: '📖',
      description: 'Read a screen-free moral story focused on honesty, gratitude, and kindness.',
      steps: ['Choose a quiet, screen-free corner', 'Read the story aloud warmly', 'Ask one gentle reflection question'],
    },
    {
      id: 'act_custom_parenting_3',
      programId: 'parenting',
      moduleName: '5. Managing Child Behaviour',
      title: 'Calm Bedtime Lullaby Audio',
      type: 'Guided Audio',
      time: '09:00 PM',
      duration: '15m',
      icon: '🌙',
      mediaUrl: 'https://cdn.pixabay.com/download/audio/2022/05/16/audio_c89013e896.mp3',
      description: 'Soothing evening melody to help toddlers wind down peacefully without screens.',
      steps: ['Dim room lights 30 minutes before sleep', 'Play calming bedtime audio', 'Practice 3 slow breaths together'],
    },
  ],
  prodigy: [
    {
      id: 'act_custom_prodigy_1',
      programId: 'prodigy',
      moduleName: 'Sensory & Visual Domain',
      title: 'High-Contrast Sensory Focus Cards',
      type: 'Sensory Play',
      time: '09:00 AM',
      duration: '15m',
      icon: '👁️',
      description: 'Stimulate visual tracking and early neural pathways using gentle card movement.',
      steps: ['Hold card 10–12 inches away', 'Move slowly left to right', 'Follow baby’s eye tracking'],
    },
    {
      id: 'act_custom_prodigy_2',
      programId: 'prodigy',
      moduleName: 'Language & Phonetics',
      title: 'Rhythmic Phonetics & Brain Audio',
      type: 'Guided Audio',
      time: '04:30 PM',
      duration: '10m',
      icon: '🎶',
      mediaUrl: 'https://cdn.pixabay.com/download/audio/2022/05/16/audio_c89013e896.mp3',
      description: 'Rhythmic acoustic syllables to boost early auditory discrimination (0–36m).',
      steps: ['Play rhythmic audio softly', 'Clap gently to the beat', 'Smile and repeat soft vowel sounds'],
    },
  ],
  post_natal: [
    {
      id: 'act_custom_post_natal_1',
      programId: 'post_natal',
      moduleName: 'Sutika Recovery',
      title: 'Sutika Loi Massage & Warm Rest',
      type: 'Recovery Routine',
      time: '08:00 AM',
      duration: '20m',
      icon: '🤱',
      description: 'Traditional warm-oil recovery care for maternal strength and uterine healing.',
      steps: ['Warm sesame/ayurvedic oil gently', 'Practice slow abdominal breathing', 'Hydrate with warm ajwain water'],
    },
    {
      id: 'act_custom_post_natal_2',
      programId: 'post_natal',
      moduleName: 'Infant Bonding',
      title: 'Newborn Soothing Lullaby Audio',
      type: 'Guided Audio',
      time: '07:30 PM',
      duration: '15m',
      icon: '🎵',
      mediaUrl: 'https://cdn.pixabay.com/download/audio/2022/05/16/audio_c89013e896.mp3',
      description: 'Gentle evening lullaby to soothe newborn fussiness and support deep sleep.',
    },
  ],
  astrology: [
    {
      id: 'act_custom_astrology_1',
      programId: 'astrology',
      moduleName: 'Jyotish Remedies',
      title: 'Santan Gopal Mantra Chanting',
      type: 'Guided Audio',
      time: '06:30 AM',
      duration: '12m',
      icon: '🕉️',
      mediaUrl: 'https://cdn.pixabay.com/download/audio/2022/05/16/audio_c89013e896.mp3',
      description: 'Sacred mantra recitation for planetary harmony and auspicious child blessings.',
    },
    {
      id: 'act_custom_astrology_2',
      programId: 'astrology',
      moduleName: 'Kundali Guidance',
      title: 'Vedic Remedies & Nakshatra Story',
      type: 'Story Reading',
      time: '05:00 PM',
      duration: '10m',
      icon: '🪐',
      description: 'Daily Vedic wisdom on Nakshatra alignment and sattvic remedies.',
    },
  ],
  garbh_sanskar: [
    {
      id: 'act_custom_garbh_1',
      programId: 'garbh_sanskar',
      moduleName: 'Vedic Rituals',
      title: 'Sankalp Pujan, Pumsavan & Simanton Sanskar',
      type: 'Vedic Ritual',
      time: '06:30 AM',
      duration: '15m',
      icon: '🪔',
      description: 'Sacred Vedic pregnancy sanskars including Sankalp Pujan, Pumsavan, Simanton Sanskar & Suprajaa Santanotpatti Havan guidance.',
      steps: ['Light a pure ghee diya with calm sankalpa', 'Recite your personal Ishta Mantra', 'Offer gratitude for mother & baby wellbeing'],
    },
    {
      id: 'act_custom_garbh_2',
      programId: 'garbh_sanskar',
      moduleName: 'Vedic Mantras & Prayer',
      title: 'Ishta Mantra, Prayer & Garbh Kalyan Prarthana',
      type: 'Guided Audio',
      time: '07:00 AM',
      duration: '15m',
      icon: '🕉️',
      mediaUrl: 'https://cdn.pixabay.com/download/audio/2022/05/16/audio_c89013e896.mp3',
      description: 'Daily Vedic mantras, Vishnu Sahasranama, personal deity Ishta Mantra & Garbh Kalyan Prarthana for auspicious fetal serenity.',
      steps: ['Sit comfortably with spine straight', 'Listen and chant along softly', 'Visualize radiant golden light around the womb'],
    },
    {
      id: 'act_custom_garbh_3',
      programId: 'garbh_sanskar',
      moduleName: 'Garbh Samwad',
      title: 'Garbh Samwad (Loving Womb Talk)',
      type: 'Daily Bonding',
      time: '08:00 AM',
      duration: '10m',
      icon: '💛',
      description: 'Speak lovingly to your baby in your own voice to nurture emotional security and virtues.',
      steps: ['Place both palms gently on your belly', 'Speak today’s Garbh Samwad script warmly', 'Record a keepsake voice note if desired'],
    },
    {
      id: 'act_custom_garbh_4',
      programId: 'garbh_sanskar',
      moduleName: 'Yoga & Meditation',
      title: 'Prenatal Yoga, Pranayama & Meditation',
      type: 'Yoga & Breath',
      time: '08:30 AM',
      duration: '20m',
      icon: '🧘‍♀️',
      description: 'Trimester-safe prenatal yoga postures, 4-4-4 Pranayama, and calming meditation to lower maternal cortisol.',
      steps: ['Practice 5 minutes of 4-4-4 slow breathing', 'Perform gentle butterfly & cat-cow stretches', 'Rest in left-side Shavasana for 5 minutes'],
    },
    {
      id: 'act_custom_garbh_5',
      programId: 'garbh_sanskar',
      moduleName: 'Diet & Nutrition',
      title: 'Sattvic Pregnancy Diet & Hydration',
      type: 'Nutrition Routine',
      time: '01:00 PM',
      duration: '10m',
      icon: '🥗',
      description: 'Trimester-wise sattvic nourishment, soaked almonds/walnuts, saffron milk, and 2.5–3L hydration.',
      steps: ['Include seasonal fruits, greens & iron-rich foods', 'Keep 2-hour gap between Iron and Calcium', 'Log your daily water intake'],
    },
    {
      id: 'act_custom_garbh_6',
      programId: 'garbh_sanskar',
      moduleName: 'Brainopedia & Puzzles',
      title: 'Brainopedia Mind Puzzles & IQ Stimulation',
      type: 'Brain Training',
      time: '04:00 PM',
      duration: '15m',
      icon: '🧩',
      description: 'Interactive puzzles, memory games, and Brainopedia exercises to stimulate maternal focus and fetal neural pathways.',
      steps: ['Solve today’s logic or pattern puzzle calmly', 'Avoid rushing—enjoy mindful concentration', 'Celebrate progress without stress'],
    },
    {
      id: 'act_custom_garbh_7',
      programId: 'garbh_sanskar',
      moduleName: 'Garbh Sangeet',
      title: 'Garbh Sangeet (432Hz Ragas & Vedic Music)',
      type: 'Guided Audio',
      time: '05:30 PM',
      duration: '15m',
      icon: '🎵',
      mediaUrl: 'https://cdn.pixabay.com/download/audio/2022/05/16/audio_c89013e896.mp3',
      description: '432Hz classical ragas (Raag Yaman, Bhairavi) and soothing flute melodies for fetal auditory harmony.',
      steps: ['Open Audio Library and pick today’s Raga', 'Listen at comfortable speaker volume', 'Notice baby’s gentle movements'],
    },
    {
      id: 'act_custom_garbh_8',
      programId: 'garbh_sanskar',
      moduleName: 'Doctor & Astro Routine',
      title: 'Doctor School Lesson & Astro Routine Check',
      type: 'Clinical & Vedic',
      time: '06:30 PM',
      duration: '10m',
      icon: '🩺',
      description: 'Review today’s Doctor Corner clinical guidance, Garbh Satsang, and daily Astro routine.',
      steps: ['Read 1 Doctor School clinical takeaway', 'Check daily Astro/Nakshatra positivity note', 'Log fetal kicks & mood check-in'],
    },
    {
      id: 'act_custom_garbh_9',
      programId: 'garbh_sanskar',
      moduleName: 'Garbh Katha & Library',
      title: 'Bedtime Vedic Story (Abhimanyu & Prahlad)',
      type: 'Story Reading',
      time: '08:30 PM',
      duration: '15m',
      icon: '📖',
      description: 'Evening Vedic story reading from the Garbh Sanskar Library to plant courage, wisdom, and devotion in the womb.',
      steps: ['Read aloud with warm expression', 'Reflect on the moral virtue together', 'Prepare for peaceful left-side sleep'],
    },
  ],
  beej_sanskar: [
    {
      id: 'beej_1',
      programId: 'beej_sanskar',
      moduleName: 'Yoga',
      title: 'Daily group yoga; monthly one-to-one session',
      type: 'Yoga Routine',
      time: '06:30 AM',
      duration: '25m',
      icon: '🧘‍♀️',
      mediaUrl: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?q=80&w=1000&auto=format&fit=crop',
      description: 'Daily group fertility yoga practice with monthly 1-to-1 guidance.',
    },
    {
      id: 'beej_2',
      programId: 'beej_sanskar',
      moduleName: 'Diet and Nutrition',
      title: 'Diet plan',
      type: 'Nutrition Routine',
      time: '08:00 AM',
      duration: '10m',
      icon: '🥗',
      bannerUrl: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?q=80&w=1000&auto=format&fit=crop',
      mediaUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
      description: 'Satvik & Ayurvedic preconception diet plan for egg and sperm vitality.',
      steps: [
        'Prepare fresh, warm Satvik ingredients for today’s meal.',
        'Follow the portion and meal-timing guidance shown in the video.',
        'Include soaked almonds, A2 ghee, and warm herbal hydration.',
        'Mark complete after following today’s nutrition plan.',
      ],
    },
    {
      id: 'beej_3',
      programId: 'beej_sanskar',
      moduleName: 'Meditation',
      title: 'Meditation; Yoga Nidra (yogic sleep)',
      type: 'Guided Meditation',
      time: '09:00 AM',
      duration: '15m',
      icon: '🕊️',
      mediaUrl: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?q=80&w=1000&auto=format&fit=crop',
      description: 'Welcome to your meditation practice. Find a comfortable, quiet seated posture where you can rest undisturbed, softly close your eyes, and bring calm awareness to each breath.',
    },
    {
      id: 'beej_4',
      programId: 'beej_sanskar',
      moduleName: 'Music',
      title: 'Ragas (classical melodies); instrumental soothing music',
      type: 'Guided Audio',
      time: '11:00 AM',
      duration: '15m',
      icon: '🎵',
      bannerUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=1000&auto=format&fit=crop',
      description: 'Classical Indian ragas and soothing instrumental melodies.',
    },
    {
      id: 'beej_5',
      programId: 'beej_sanskar',
      moduleName: 'Hymn Recitation',
      title: 'Stotra recitation',
      type: 'Guided Audio',
      time: '12:30 PM',
      duration: '10m',
      icon: '📿',
      bannerUrl: 'https://images.unsplash.com/photo-1545389336-cf090694435e?q=80&w=1000&auto=format&fit=crop',
      description: 'Sacred stotra recitation for calm focus and spiritual harmony.',
    },
    {
      id: 'beej_6',
      programId: 'beej_sanskar',
      moduleName: 'Brainopedia',
      title: 'Brainopedia content',
      type: 'Learning',
      time: '03:00 PM',
      duration: '15m',
      icon: '🧠',
      bannerUrl: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?q=80&w=1000&auto=format&fit=crop',
      description: 'In ancient India, scholars like Aryabhata and Brahmagupta transformed mathematics. Brahmagupta was the first to formalize zero (shunya) as a number with defined rules of arithmetic, shaping modern science and computing.',
      quiz: {
        question: 'Which ancient scholar formalized zero as a number?',
        options: ['Aryabhata', 'Brahmagupta'],
        correctIndex: 1,
      },
    },
    {
      id: 'beej_7',
      programId: 'beej_sanskar',
      moduleName: 'Astrology-Based Guidance',
      title: 'Remedies; affirmations',
      type: 'Astrology Guidance',
      time: '05:00 PM',
      duration: '10m',
      icon: '🪐',
      bannerUrl: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?q=80&w=1000&auto=format&fit=crop',
      mediaUrl: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?q=80&w=1000&auto=format&fit=crop',
      description: 'Astrology-based daily remedies and positive conception affirmations.',
    },
    {
      id: 'beej_8',
      programId: 'beej_sanskar',
      moduleName: 'Spiritual Corner',
      title: 'Mantra chanting; evening prayer (Sandhya Prarthana)',
      type: 'Spiritual Routine',
      time: '06:30 PM',
      duration: '15m',
      icon: '🕉️',
      bannerUrl: 'https://images.unsplash.com/photo-1528715471579-d1bcf0ba5e83?q=80&w=1000&auto=format&fit=crop',
      description: 'Beej mantra chanting and evening Sandhya Prarthana.',
    },
    {
      id: 'beej_9',
      programId: 'beej_sanskar',
      moduleName: 'Pampering',
      title: 'Self-care; hobby; reading',
      type: 'Self-Care',
      time: '07:30 PM',
      duration: '20m',
      icon: '📖',
      bannerUrl: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?q=80&w=1000&auto=format&fit=crop',
      description: 'Joyful self-care, creative hobbies, and uplifting reading.',
    },
    {
      id: 'beej_10',
      programId: 'beej_sanskar',
      moduleName: 'Couple as a Team',
      title: 'Bonding; couple exercises',
      type: 'Couple Routine',
      time: '08:30 PM',
      duration: '20m',
      icon: '💑',
      bannerUrl: 'https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?q=80&w=1000&auto=format&fit=crop',
      mediaUrl: 'https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?q=80&w=1000&auto=format&fit=crop',
      description: 'Partner bonding activities and guided couple exercises.',
    },
  ],
  garbhdhaan_sanskar: [
    {
      id: 'act_custom_gd_1',
      programId: 'garbhdhaan_sanskar',
      moduleName: 'Garbhadhaan Vidhi',
      title: 'Santan Gopal Stotra Audio',
      type: 'Guided Audio',
      time: '06:30 PM',
      duration: '15m',
      icon: '🌸',
      mediaUrl: 'https://cdn.pixabay.com/download/audio/2022/05/16/audio_c89013e896.mp3',
      description: 'Sacred evening prayer for auspicious conception sankalpa.',
    },
  ],
  bal_sanskar: [
    {
      id: 'act_custom_bal_1',
      programId: 'bal_sanskar',
      moduleName: 'Suvarna Prashan',
      title: 'Vedic Lullaby & Shloka Audio',
      type: 'Guided Audio',
      time: '08:00 PM',
      duration: '15m',
      icon: '🎵',
      mediaUrl: 'https://cdn.pixabay.com/download/audio/2022/05/16/audio_c89013e896.mp3',
      description: 'Soothing Vedic lullaby and memory-boosting shlokas for infants.',
    },
  ],
};

export const activityService = {
  getDailyJourney(month?: number, day?: number, programId?: string, phone?: string) {
    const base = activityRepository.getDailyJourneyTemplate();
    const allSaved = DailyActivitiesCollection.read();
    const targetProg = programId || 'garbh_sanskar';

    let realStreak = 0;
    let completedDates: string[] = [];
    let completedCourseDays: number[] = [];
    let completedActivityIds: string[] = [];
    let currentCourseDay = 1;
    let totalCourseDays: number | undefined;
    let courseStartDate: string | undefined;
    if (phone) {
      const norm = normalizePhoneNumber(phone) || phone;
      const nowMs = Date.now();
      const matchingSubs = SubscriptionsCollection.read()
        .filter(
          (s: any) =>
            !s.is_deleted &&
            s.status === 'active' &&
            (!s.expiresAt || new Date(s.expiresAt).getTime() >= nowMs) &&
            (s.programId === targetProg || (!s.programId && targetProg === 'garbh_sanskar')) &&
            (s.phone === phone || (norm && normalizePhoneNumber(s.phone) === norm))
        )
        .sort(
          (a: any, b: any) =>
            new Date(b.activatedAt || b.startDate || b.createdAt || 0).getTime() -
            new Date(a.activatedAt || a.startDate || a.createdAt || 0).getTime()
        );
      const activeSub = matchingSubs[0] as any;
      if (activeSub) {
        const startRaw = activeSub.startDate || activeSub.activatedAt || activeSub.createdAt;
        if (startRaw) {
          courseStartDate = String(startRaw);
          const now = new Date();
          const startD = new Date(startRaw);
          if (!Number.isNaN(startD.getTime())) {
            const todayMid = getIstMidnightMs(now);
            const startMid = getIstMidnightMs(startD);
            currentCourseDay = Math.max(1, Math.floor((todayMid - startMid) / 86400000) + 1);
          }
        }
        totalCourseDays =
          activeSub.durationDays ||
          (activeSub.durationMonths ? Number(activeSub.durationMonths) * 30 : undefined);
      }
    }
    const effectiveDay = day ? Number(day) : currentCourseDay;

    if (phone) {
      const norm = normalizePhoneNumber(phone) || phone;
      const journey = UserJourneysCollection.read().find(
        (j) => j.phone === phone || (norm && normalizePhoneNumber(j.phone) === norm)
      ) as any;
      const progProgress = journey?.dailyProgress?.[targetProg];
      if (progProgress) {
        const todayKey = getIstDateKey();
        const yesterdayKey = getIstDateKey(new Date(Date.now() - 86400000));
        if (progProgress.lastCompletedDate === todayKey || progProgress.lastCompletedDate === yesterdayKey) {
          realStreak = Number(progProgress.streak) || 0;
        }
        if (Array.isArray(progProgress.completedDates)) {
          completedDates = progProgress.completedDates;
        }
        if (Array.isArray(progProgress.completedCourseDays)) {
          completedCourseDays = progProgress.completedCourseDays.map((n: any) => Number(n)).filter((n: number) => !Number.isNaN(n));
        }
        const dayKey = `day_${effectiveDay}`;
        if (Array.isArray(progProgress.completedActivityIdsByDay?.[dayKey])) {
          completedActivityIds = progProgress.completedActivityIdsByDay[dayKey];
        } else if (
          effectiveDay === currentCourseDay &&
          Array.isArray(progProgress.completedActivityIdsByDate?.[todayKey])
        ) {
          completedActivityIds = progProgress.completedActivityIdsByDate[todayKey];
        }
      }
    }

    const courseCustomExtras: any[] = [];
    allSaved.forEach((record) => {
      if (Array.isArray(record.customActivities)) {
        record.customActivities.forEach((act: any, idx: number) => {
          const actProg = act.programId || record.programId || 'garbh_sanskar';
          if (actProg !== targetProg) return;
          if (act.status === 'draft') return;
          const isAdminScheduled =
            String(act.id || '').startsWith('act_custom_') ||
            Boolean(act.scheduleType) ||
            Boolean(act.dayNumber) ||
            Boolean(act.weekNumber) ||
            Boolean(act.monthNumber);
          if (!isAdminScheduled) return;
          if (effectiveDay) {
            const sched = String(act.scheduleType || '').toLowerCase();
            if (sched === 'weekly') {
              const targetWeek = Math.ceil(effectiveDay / 7);
              if (act.weekNumber && Number(act.weekNumber) !== targetWeek) return;
            } else if (sched === 'monthly') {
              if (act.monthNumber && month && Number(act.monthNumber) !== Number(month)) return;
            } else if (act.dayNumber && Number(act.dayNumber) !== effectiveDay) {
              return;
            }
          }
          const resolvedBanner =
            act.bannerUrl ||
            act.thumbnailUrl ||
            (Array.isArray(act.galleryPhotos) && act.galleryPhotos[0]?.url) ||
            (Array.isArray(act.mediaUrls) ? act.mediaUrls[0] : undefined) ||
            (act.mediaUrl && !/\.(mp4|mov|m4v|webm|m3u8|mp3|wav|m4a)/i.test(act.mediaUrl)
              ? act.mediaUrl
              : undefined);
          courseCustomExtras.push({
            id: act.id || `act_custom_${idx + 1}`,
            programId: actProg,
            moduleName: act.moduleName || '',
            title: act.title,
            type: act.type || act.moduleName || 'Wellness',
            contentType: act.contentType,
            scheduleType: act.scheduleType,
            monthNumber: act.monthNumber,
            weekNumber: act.weekNumber,
            dayNumber: act.dayNumber,
            scheduledDate: act.scheduledDate,
            duration: act.duration || '15 mins',
            time: act.time || '10:00 AM',
            icon: act.icon || '✨',
            completed: false,
            color: '#0F766E',
            bgColor: '#F0FDFA',
            iconName: 'Sparkles',
            description: act.description,
            steps: act.steps,
            bannerUrl: resolvedBanner,
            thumbnailUrl: act.thumbnailUrl || resolvedBanner,
            mediaUrl: act.mediaUrl,
            mediaUrls: act.mediaUrls,
            audioUrl: act.audioUrl,
            quiz: act.quiz,
            galleryPhotos: act.galleryPhotos,
            readingPages: act.readingPages,
            quizConfig: act.quizConfig,
            gameConfig: act.gameConfig,
            mediaItems: act.mediaItems,
            tags: act.tags,
          });
        });
      }
    });

    // If admin uploaded custom (act_custom_ / dayNumber) items for a category on this day,
    // replace the undated seeded placeholder for that same category so it doesn't duplicate.
    const customCategoriesForDay = new Set(
      courseCustomExtras
        .filter((a) => String(a.id || '').startsWith('act_custom_') || Boolean(a.dayNumber))
        .map((a) => String(a.moduleName || '').trim().toLowerCase())
        .filter(Boolean)
    );
    const resolvedCustomExtras = (
      customCategoriesForDay.size > 0
        ? courseCustomExtras.filter((a) => {
            const isSeededPlaceholder =
              !String(a.id || '').startsWith('act_custom_') && !a.dayNumber;
            const catKey = String(a.moduleName || '').trim().toLowerCase();
            return !(isSeededPlaceholder && catKey && customCategoriesForDay.has(catKey));
          })
        : courseCustomExtras
    ).slice().sort((a, b) => {
      const parseMinutes = (t?: string) => {
        const m = String(t || '').trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i);
        if (!m) return 9999;
        let h = Number(m[1]) % 12;
        const min = Number(m[2]);
        if (m[3]?.toUpperCase() === 'PM') h += 12;
        return h * 60 + min;
      };
      return parseMinutes(a.time) - parseMinutes(b.time);
    });

    const hasSavedCourseRecord = allSaved.some(
      (r) =>
        (r.id === `course_${targetProg}` || r.programId === targetProg) &&
        Array.isArray(r.customActivities) &&
        r.customActivities.length > 0
    );

    const seededProgramDefaults =
      !hasSavedCourseRecord &&
      courseCustomExtras.length === 0 &&
      Array.isArray(DEFAULT_COURSE_ACTIVITIES[targetProg])
        ? DEFAULT_COURSE_ACTIVITIES[targetProg].map((act: any, idx: number) => ({
            id: act.id || `${targetProg}_${idx + 1}`,
            programId: targetProg,
            moduleName: act.moduleName || '',
            title: act.title,
            type: act.type || act.moduleName || 'Wellness',
            duration: act.duration || '15 mins',
            time: act.time || '10:00 AM',
            icon: act.icon || '✨',
            completed: false,
            color: '#0F766E',
            bgColor: '#F0FDFA',
            iconName: 'Sparkles',
            description: act.description,
            steps: act.steps,
            bannerUrl: act.bannerUrl,
            mediaUrl: act.mediaUrl,
            mediaUrls: act.mediaUrls,
            audioUrl: act.audioUrl,
            quiz: act.quiz,
          }))
        : [];

    const custom =
      (month && day
        ? allSaved.find(
            (item) =>
              Number(item.month) === Number(month) &&
              Number(item.day) === Number(day) &&
              (!item.programId || item.programId === targetProg)
          )
        : null) ||
      allSaved.find(
        (item) =>
          item.id === `course_${targetProg}` ||
          item.programId === targetProg ||
          (!item.programId && targetProg === 'garbh_sanskar')
      );

    if (!custom) {
      return {
        ...base,
        selectedDay: effectiveDay,
        currentCourseDay,
        totalCourseDays,
        courseStartDate,
        streak: realStreak,
        completedDates,
        completedCourseDays,
        completedActivityIds,
        activities: resolvedCustomExtras,
      };
    }

    return {
      ...base,
      selectedDay: effectiveDay,
      currentCourseDay,
      totalCourseDays,
      courseStartDate,
      streak: realStreak,
      completedDates,
      completedCourseDays,
      completedActivityIds,
      activities: resolvedCustomExtras,
    };
  },

  async markDayComplete(day: number | string, phone?: string, programId?: string) {
    const targetProg = programId || 'garbh_sanskar';
    const now = new Date();
    const todayKey = getIstDateKey(now);
    const yesterdayKey = getIstDateKey(new Date(now.getTime() - 86400000));

    let newStreak = 1;
    if (phone) {
      const norm = normalizePhoneNumber(phone) || phone;
      const journey = UserJourneysCollection.read().find(
        (j) => j.phone === phone || (norm && normalizePhoneNumber(j.phone) === norm)
      ) as any;
      const dailyProgress = journey?.dailyProgress || {};
      const prev = dailyProgress[targetProg] || {};
      const prevStreak = Number(prev.streak) || 0;
      const prevDates: string[] = Array.isArray(prev.completedDates) ? prev.completedDates : [];

      if (prev.lastCompletedDate === todayKey) {
        newStreak = Math.max(1, prevStreak);
      } else if (prev.lastCompletedDate === yesterdayKey) {
        newStreak = prevStreak + 1;
      } else {
        newStreak = 1;
      }

      const nextDates = Array.from(new Set([...prevDates, todayKey]));
      const prevCourseDays: number[] = Array.isArray(prev.completedCourseDays) ? prev.completedCourseDays : [];
      const dayNum = Number(day);
      const nextCourseDays = !Number.isNaN(dayNum) && dayNum > 0
        ? Array.from(new Set([...prevCourseDays, dayNum]))
        : prevCourseDays;
      await UserJourneysCollection.upsert(
        { phone: norm },
        {
          dailyProgress: {
            ...dailyProgress,
            [targetProg]: {
              ...prev,
              streak: newStreak,
              lastCompletedDate: todayKey,
              completedDates: nextDates,
              completedCourseDays: nextCourseDays,
              lastDay: day,
              updatedAt: new Date().toISOString(),
            },
          },
        } as any
      );
    }

    return {
      message: 'Day marked as complete',
      newStreak,
      dateKey: todayKey,
    };
  },

  async toggleActivityComplete(activityId: string, phone: string, programId: string, completed: boolean, day?: number) {
    const targetProg = programId || 'garbh_sanskar';
    const todayKey = getIstDateKey();
    const norm = normalizePhoneNumber(phone) || phone;
    const journey = UserJourneysCollection.read().find(
      (j) => j.phone === phone || (norm && normalizePhoneNumber(j.phone) === norm)
    ) as any;
    const dailyProgress = journey?.dailyProgress || {};
    const prev = dailyProgress[targetProg] || {};
    const byDate = prev.completedActivityIdsByDate || {};
    const byDay = prev.completedActivityIdsByDay || {};
    const dayKey = day ? `day_${Number(day)}` : undefined;
    const currentList: string[] =
      dayKey && Array.isArray(byDay[dayKey])
        ? byDay[dayKey]
        : Array.isArray(byDate[todayKey])
        ? byDate[todayKey]
        : [];
    const nextList = completed
      ? Array.from(new Set([...currentList, activityId]))
      : currentList.filter((id) => id !== activityId);

    await UserJourneysCollection.upsert(
      { phone: norm },
      {
        dailyProgress: {
          ...dailyProgress,
          [targetProg]: {
            ...prev,
            completedActivityIdsByDate: {
              ...byDate,
              [todayKey]: nextList,
            },
            ...(dayKey
              ? {
                  completedActivityIdsByDay: {
                    ...byDay,
                    [dayKey]: nextList,
                  },
                }
              : {}),
            updatedAt: new Date().toISOString(),
          },
        },
      } as any
    );

    return {
      activityId,
      completed,
      completedActivityIds: nextList,
    };
  },

  getActivityDetail(id: string) {
    const classifyMedia = (url?: string): { kind: 'video' | 'audio' | 'image' | null; url?: string } => {
      if (!url) return { kind: null };
      const lower = url.toLowerCase();
      if (
        /\.(mp4|mov|m4v|webm|m3u8)(\?|$)/.test(lower) ||
        lower.includes('/video/upload/')
      ) {
        return { kind: 'video', url };
      }
      if (/\.(mp3|wav|m4a|aac|ogg)(\?|$)/.test(lower)) {
        return { kind: 'audio', url };
      }
      return { kind: 'image', url };
    };

    const buildMediaBlocks = (match: {
      mediaUrl?: string;
      mediaUrls?: string[];
      galleryPhotos?: Array<{ url?: string }>;
      mediaItems?: Array<{ url?: string }>;
      readingPages?: Array<{ imageUrl?: string }>;
    }) => {
      const urls = Array.from(
        new Set([
          ...(Array.isArray(match.mediaUrls) ? match.mediaUrls : []),
          ...(Array.isArray(match.galleryPhotos) ? match.galleryPhotos.map((p) => p?.url || '') : []),
          ...(Array.isArray(match.mediaItems) ? match.mediaItems.map((m) => m?.url || '') : []),
          ...(Array.isArray(match.readingPages) ? match.readingPages.map((rp) => rp?.imageUrl || '') : []),
          ...(match.mediaUrl ? [match.mediaUrl] : []),
        ].filter(Boolean))
      );
      const blocks: Array<{ type: 'video' | 'image'; url: string }> = [];
      let firstAudioUrl: string | undefined;
      for (const u of urls) {
        const media = classifyMedia(u);
        if (media.kind === 'video' && media.url) {
          blocks.push({ type: 'video', url: media.url });
        } else if (media.kind === 'image' && media.url) {
          blocks.push({ type: 'image', url: media.url });
        } else if (media.kind === 'audio' && media.url && !firstAudioUrl) {
          firstAudioUrl = media.url;
        }
      }
      return { blocks, firstAudioUrl };
    };

    const allSaved = DailyActivitiesCollection.read();
    for (const record of allSaved) {
      if (Array.isArray(record.customActivities)) {
        const match = record.customActivities.find((a) => a.id === id);
        if (match) {
          const mAny = match as any;
          const { blocks: mediaBlocks, firstAudioUrl } = buildMediaBlocks(mAny);
          const resolvedAudio = firstAudioUrl || mAny.audioUrl;
          const firstQuizQ = Array.isArray(mAny.quizConfig?.questions) ? mAny.quizConfig.questions[0] : null;
          const resolvedQuiz =
            mAny.quiz ||
            (firstQuizQ && firstQuizQ.questionText
              ? {
                  question: firstQuizQ.questionText,
                  options: Array.isArray(firstQuizQ.options)
                    ? firstQuizQ.options.map((o: any) => o.text || o.label || '').filter(Boolean)
                    : [],
                  correctIndex: Math.max(
                    0,
                    Array.isArray(firstQuizQ.options)
                      ? firstQuizQ.options.findIndex((o: any) => Boolean(o.isCorrect))
                      : 0
                  ),
                }
              : undefined);
          const readingBlocks = Array.isArray(mAny.readingPages)
            ? mAny.readingPages
                .filter((rp: any) => rp?.body || rp?.heading)
                .map((rp: any) => ({
                  type: 'text',
                  text: [rp.heading, rp.body].filter(Boolean).join('\n\n'),
                }))
            : [];
          return {
            id: match.id,
            title: match.title,
            type: match.moduleName ? `${match.moduleName} • ${match.type}` : match.type || 'Module Activity',
            contentType: mAny.contentType,
            duration: match.duration || '15 mins',
            color: '#0F766E',
            iconName: resolvedAudio ? 'Music' : 'Sparkles',
            ...(mAny.bannerUrl || mAny.thumbnailUrl ? { bannerUrl: mAny.bannerUrl || mAny.thumbnailUrl, thumbnailUrl: mAny.thumbnailUrl || mAny.bannerUrl } : {}),
            ...(Array.isArray(mAny.galleryPhotos) ? { galleryPhotos: mAny.galleryPhotos } : {}),
            ...(Array.isArray(mAny.readingPages) ? { readingPages: mAny.readingPages } : {}),
            ...(mAny.quizConfig ? { quizConfig: mAny.quizConfig } : {}),
            ...(mAny.gameConfig ? { gameConfig: mAny.gameConfig } : {}),
            ...(Array.isArray(mAny.mediaItems) ? { mediaItems: mAny.mediaItems } : {}),
            ...(Array.isArray(mAny.tags) ? { tags: mAny.tags } : {}),
            ...(resolvedAudio ? { audioUrl: resolvedAudio } : {}),
            ...(resolvedQuiz ? { quiz: resolvedQuiz } : {}),
            contentBlocks: [
              ...(readingBlocks.length > 0
                ? readingBlocks
                : [
                    {
                      type: 'text',
                      text: match.description || `Guided practice for ${match.title}.`,
                    },
                  ]),
              ...mediaBlocks,
              {
                type: 'steps',
                steps:
                  Array.isArray(match.steps) && match.steps.length > 0
                    ? match.steps
                    : [
                        'Set aside calm, screen-free time together.',
                        `Follow the ${match.title} routine at your own comfortable pace.`,
                        'Mark complete when done to earn +10 Stars.',
                      ],
              },
            ],
          };
        }
      }
    }
    for (const list of Object.values(DEFAULT_COURSE_ACTIVITIES)) {
      const match = list.find((a) => a.id === id);
      if (match) {
        const { blocks: mediaBlocks, firstAudioUrl } = buildMediaBlocks(match);
        const resolvedAudio = firstAudioUrl || match.audioUrl;
        const isMeditation =
          String(match.title || '').toLowerCase().includes('meditation') ||
          String(match.type || '').toLowerCase().includes('meditation') ||
          String(match.title || '').toLowerCase().includes('nidra');
        return {
          id: match.id,
          title: match.title,
          type: match.moduleName ? `${match.moduleName} • ${match.type}` : match.type || 'Module Activity',
          duration: match.duration || '15 mins',
          color: '#0F766E',
          iconName: resolvedAudio ? 'Music' : 'Sparkles',
          ...(resolvedAudio ? { audioUrl: resolvedAudio } : {}),
          ...(match.quiz ? { quiz: match.quiz } : {}),
          contentBlocks: isMeditation
            ? [
                ...mediaBlocks,
                {
                  type: 'text',
                  text: match.description || `Guided meditation practice for ${match.title}.`,
                },
              ]
            : [
                {
                  type: 'text',
                  text: match.description || `Guided practice for ${match.title}.`,
                },
                ...mediaBlocks,
                {
                  type: 'steps',
                  steps:
                    Array.isArray(match.steps) && match.steps.length > 0
                      ? match.steps
                      : [
                          'Set aside calm, screen-free time together.',
                          `Follow the ${match.title} routine at your own comfortable pace.`,
                          'Mark complete when done to earn +10 Stars.',
                        ],
                },
              ],
        };
      }
    }
    return activityRepository.getActivityDetailById(id);
  },

  getCourseActivities(programId = 'parenting') {
    const prog = programId || 'parenting';
    const all = DailyActivitiesCollection.read().filter((item: any) => !item.is_deleted);
    const courseRecord = all.find((item) => item.id === `course_${prog}`);
    if (courseRecord && Array.isArray(courseRecord.customActivities)) {
      return {
        programId: prog,
        activities: courseRecord.customActivities,
      };
    }
    const legacyRecord = all.find(
      (item) =>
        item.programId === prog &&
        Array.isArray(item.customActivities) &&
        item.customActivities.length > 0
    );
    if (legacyRecord?.customActivities) {
      return {
        programId: prog,
        activities: legacyRecord.customActivities,
      };
    }
    const seeded = DEFAULT_COURSE_ACTIVITIES[prog] || DEFAULT_COURSE_ACTIVITIES.parenting || [];
    return {
      programId: prog,
      activities: seeded,
    };
  },

  async saveCourseActivities(programId: string, activities: NonNullable<IDailyActivityRecord['customActivities']>) {
    if (!Array.isArray(activities)) {
      throw new Error('activities must be an array');
    }
    const prog = programId || 'parenting';
    const id = `course_${prog}`;
    const record: IDailyActivityRecord = {
      id,
      programId: prog,
      month: 0,
      day: 0,
      mantraTitle: `${prog} Custom Activities`,
      mantraText: '',
      samvadTopic: '',
      gameType: 'Module Activity',
      gameTitle: '',
      yogaPose: '',
      dietTip: '',
      customActivities: activities.map((a, idx) => ({
        ...a,
        id: a.id || `act_custom_${prog}_${Date.now()}_${idx}`,
        programId: prog,
      })),
      updatedAt: new Date().toISOString(),
    };
    return DailyActivitiesCollection.upsert({ id } as any, { ...record, is_deleted: false } as any);
  },

  getParentingTrackers(phone: string) {
    const norm = normalizePhoneNumber(phone) || phone;
    const journey = UserJourneysCollection.read().find(
      (j) => j.phone === phone || (norm && normalizePhoneNumber(j.phone) === norm)
    ) as any;

    const getMondayKey = (d = new Date()) => {
      const copy = new Date(d);
      const day = copy.getDay();
      const diff = copy.getDate() - day + (day === 0 ? -6 : 1);
      copy.setDate(diff);
      return copy.toISOString().slice(0, 10);
    };
    const weekKey = getMondayKey();

    const defaults = {
      stars: 0,
      streakDays: 0,
      selectedAge: '1_3y',
      completedActivityIds: [] as string[],
      disciplineChecked: {} as Record<string, boolean>,
      customHabits: [] as string[],
      completedModuleIds: [] as number[],
      currentWeekKey: weekKey,
      weeklyStars: [
        { label: 'Wk 1', stars: 0 },
        { label: 'Wk 2', stars: 0 },
        { label: 'Wk 3', stars: 0 },
        { label: 'This Wk', stars: 0 },
      ],
      qaList: [] as Array<{ q: string; a: string }>,
      updatedAt: new Date().toISOString(),
    };

    if (!journey?.parentingTrackers) return defaults;

    const saved = { ...defaults, ...journey.parentingTrackers };
    // Roll over weeklyStars automatically when a new calendar week starts
    if (saved.currentWeekKey && saved.currentWeekKey !== weekKey && Array.isArray(saved.weeklyStars)) {
      const rolled = [
        ...saved.weeklyStars.slice(1).map((w: any, idx: number) => ({
          label: `Wk ${idx + 1}`,
          stars: Number(w?.stars) || 0,
        })),
        { label: 'This Wk', stars: 0 },
      ];
      return { ...saved, currentWeekKey: weekKey, weeklyStars: rolled };
    }
    return { ...saved, currentWeekKey: saved.currentWeekKey || weekKey };
  },

  async saveParentingTrackers(phone: string, trackers: Record<string, any>) {
    const norm = normalizePhoneNumber(phone) || phone;
    const current = this.getParentingTrackers(norm);
    const merged = {
      ...current,
      ...trackers,
      updatedAt: new Date().toISOString(),
    };
    await UserJourneysCollection.upsert({ phone: norm }, { parentingTrackers: merged } as any);
    return merged;
  },

  getJourneySection<T extends Record<string, any>>(phone: string, field: string, defaults: T): T {
    const norm = normalizePhoneNumber(phone) || phone;
    const journey = UserJourneysCollection.read().find(
      (j) => j.phone === phone || (norm && normalizePhoneNumber(j.phone) === norm)
    ) as any;
    const saved = journey?.[field];
    return saved ? { ...defaults, ...saved } : defaults;
  },

  async saveJourneySection<T extends Record<string, any>>(
    phone: string,
    field: string,
    defaults: T,
    patch: Record<string, any>
  ): Promise<T & { updatedAt: string }> {
    const norm = normalizePhoneNumber(phone) || phone;
    const current = this.getJourneySection(norm, field, defaults);
    const merged = {
      ...current,
      ...patch,
      updatedAt: new Date().toISOString(),
    };
    await UserJourneysCollection.upsert({ phone: norm }, { [field]: merged } as any);
    return merged;
  },

  getPostNatalTrackers(phone: string) {
    return this.getJourneySection(phone, 'postNatalTrackers', {
      motherName: '',
      deliveryDate: '',
      deliveryType: 'normal',
      toolLogs: {} as Record<string, string[]>,
    });
  },

  savePostNatalTrackers(phone: string, patch: Record<string, any>) {
    return this.saveJourneySection(
      phone,
      'postNatalTrackers',
      {
        motherName: '',
        deliveryDate: '',
        deliveryType: 'normal',
        toolLogs: {} as Record<string, string[]>,
      },
      patch
    );
  },

  getProdigyProgress(phone: string) {
    return this.getJourneySection(phone, 'prodigyProgress', {
      selectedSlab: '0–6 months',
      kitOption: 'with_kit',
      completedKeys: [] as string[],
    });
  },

  saveProdigyProgress(phone: string, patch: Record<string, any>) {
    return this.saveJourneySection(
      phone,
      'prodigyProgress',
      {
        selectedSlab: '0–6 months',
        kitOption: 'with_kit',
        completedKeys: [] as string[],
      },
      patch
    );
  },

  getBalSanskarProgress(phone: string) {
    return this.getJourneySection(phone, 'balSanskarProgress', {
      completedRituals: [] as string[],
      completedIqIds: [] as string[],
      naamkaranMode: 'nakshatra',
    });
  },

  saveBalSanskarProgress(phone: string, patch: Record<string, any>) {
    return this.saveJourneySection(
      phone,
      'balSanskarProgress',
      {
        completedRituals: [] as string[],
        completedIqIds: [] as string[],
        naamkaranMode: 'nakshatra',
      },
      patch
    );
  },

  getDailySchedule(month: number, day: number, programId?: string): IDailyActivityRecord {
    const m = Number(month) || 4;
    const d = Number(day) || 1;
    const prog = programId || 'garbh_sanskar';
    const all = DailyActivitiesCollection.read();
    const found =
      all.find((item: any) => Number(item.month) === m && Number(item.day) === d && item.programId === prog) ||
      (prog === 'garbh_sanskar'
        ? all.find((item: any) => Number(item.month) === m && Number(item.day) === d && !item.programId)
        : undefined);

    if (found) return found;

    const COURSE_DEFAULTS: Record<string, Partial<IDailyActivityRecord>> = {
      beej_sanskar: {
        mantraTitle: `Day ${d} Sandhya Prarthana & Stotra Recitation`,
        mantraText: 'ॐ नमः शिवाय॥',
        samvadTopic: `Day ${d} Couple Bonding & Sankalpa Exercise`,
        gameType: 'Brainopedia & Remedies',
        gameTitle: `Day ${d} Brainopedia & Astrology Affirmation`,
        yogaPose: 'Fertility Yoga, Pranayama & Kumbhaka Therapy',
        dietTip: 'Shatavari Kesar Milk, soaked almonds & Satvik fertility diet.',
        bedtimeRaaga: '432Hz Raga Yaman & Yoga Nidra',
      },
      garbhdhaan_sanskar: {
        mantraTitle: `Day ${d} Garbhadhan Vedic Mantra & Evening Prayer`,
        mantraText: 'ॐ हिरण्यगर्भाय नमः॥',
        samvadTopic: `Day ${d} Live Sankalp & Auspicious Muhurat Focus`,
        gameType: 'Astro & Satsang',
        gameTitle: `Day ${d} Satsang & Sahayata Sakhi Check-in`,
        yogaPose: 'Conception Yoga & Garbhadhan Meditation',
        dietTip: 'Fertility-enhancing Satvik meals & hydration.',
        bedtimeRaaga: 'Special Garbhadhan Soothing Music',
      },
      post_natal: {
        mantraTitle: `Day ${d} Ishta Mantra & Evening Prayer`,
        mantraText: 'ॐ शान्तिः शान्तिः शान्तिः॥',
        samvadTopic: `Day ${d} Infant Massage, Loi & Baby Care`,
        gameType: 'Mother Self-Care',
        gameTitle: `Day ${d} Relaxing Zone: Hobby, Reading & Rest`,
        yogaPose: 'Gentle Postpartum Recovery & Pranayama',
        dietTip: 'Lactation-boosting ajwain, gond laddu & warm ghee khichdi.',
        bedtimeRaaga: 'Soothing Baby Lullaby & Yoga Nidra',
      },
      prodigy: {
        mantraTitle: `Day ${d} Language & Phonetics Sounds`,
        mantraText: 'Rhythmic vowel & Sanskrit sound play',
        samvadTopic: `Day ${d} Emotional & Social Bonding Activity`,
        gameType: 'Cognitive & Sensory',
        gameTitle: `Day ${d} Sensory & Cognitive Stimulation Video`,
        yogaPose: 'Age-Slab Motor Development Movement',
        dietTip: 'Brain-boosting DHA & iron-rich toddler/infant nutrition.',
        bedtimeRaaga: 'Calm Bedtime Melody for 0–6 Yrs',
      },
      parenting: {
        mantraTitle: `Day ${d} Santan Values & Moral Task`,
        mantraText: 'Gratitude, truthfulness & kindness reflection',
        samvadTopic: `Day ${d} Active Listening & Positive Parenting`,
        gameType: 'Learning Through Play',
        gameTitle: `Day ${d} Screen-Free Cognitive & Creative Play`,
        yogaPose: 'Parent-Child Calm Breathing & Stretching',
        dietTip: 'Balanced child nutrition, hydration & sleep hygiene.',
        bedtimeRaaga: 'Santan Values Bedtime Story & Calm Audio',
      },
      bal_sanskar: {
        mantraTitle: `Day ${d} Morning Shloka & Gayatri Chanting`,
        mantraText: 'ॐ भूर्भुवः स्वः॥',
        samvadTopic: `Day ${d} Vedic Knowledge & Sanskar Story`,
        gameType: 'IQ Activities',
        gameTitle: `Day ${d} Visual Memory & Pattern Puzzle`,
        yogaPose: 'Kids Suryanamaskar & Concentration Pranayama',
        dietTip: 'Fresh fruits, soaked walnuts & warm milk.',
        bedtimeRaaga: 'Flute & Tanpura Sleep Audio',
      },
      astrology: {
        mantraTitle: `Day ${d} Planetary Remedy & Mantra`,
        mantraText: 'Personalized Nakshatra & Ishta Mantra',
        samvadTopic: `Day ${d} Couple Birth Chart & Muhurat Guidance`,
        gameType: 'Jyotish Remedy',
        gameTitle: `Day ${d} Gemstone & Sankalpa Affirmation`,
        yogaPose: 'Nadi Shodhana & Mindful Meditation',
        dietTip: 'Tridosha-balancing Satvik meal.',
        bedtimeRaaga: '432Hz Peaceful Evening Raga',
      },
    };

    const preset = COURSE_DEFAULTS[prog] || {};

    return {
      id: `act_${prog}_m${m}_d${d}`,
      programId: prog,
      month: m,
      day: d,
      mantraTitle: preset.mantraTitle || `Day ${d} Vedic Shloka & Chanting`,
      mantraText: preset.mantraText || 'ॐ नमो भगवते वासुदेवाय॥',
      mantraAudioUrl: 'https://cdn.pixabay.com/download/audio/2022/05/16/audio_c89013e896.mp3',
      samvadTopic: preset.samvadTopic || `Day ${d} Womb Talk: Gratitude & Love`,
      samvadAudioUrl: 'https://cdn.pixabay.com/download/audio/2022/03/15/audio_2492161f52.mp3',
      gameType: preset.gameType || 'Brain Game',
      gameTitle: preset.gameTitle || `Day ${d} Cognitive Stimulation Challenge`,
      yogaPose: preset.yogaPose || 'Tadasana & Gentle Breathwork',
      yogaVideoUrl: 'https://www.youtube.com/watch?v=sample1',
      dietTip: preset.dietTip || 'High-fiber seasonal fruits & iron-rich spinach soup.',
      bedtimeRaaga: preset.bedtimeRaaga || 'Raag Bageshri Classical Lullaby',
      updatedAt: new Date().toISOString(),
    };
  },

  async saveDailySchedule(body: Partial<IDailyActivityRecord> & { month: number; day: number; programId?: string }) {
    const m = Number(body.month);
    const d = Number(body.day);
    const prog = body.programId || 'garbh_sanskar';
    const id = `act_${prog}_m${m}_d${d}`;

    const record: any = {
      id,
      programId: prog,
      month: m,
      day: d,
      mantraTitle: body.mantraTitle || `Day ${d} Shloka`,
      mantraText: body.mantraText || 'ॐ नमो भगवते वासुदेवाय॥',
      mantraAudioUrl: body.mantraAudioUrl,
      samvadTopic: body.samvadTopic || `Day ${d} Samvad`,
      samvadAudioUrl: body.samvadAudioUrl,
      gameType: body.gameType || 'Brain Game',
      gameTitle: body.gameTitle || `Day ${d} Game`,
      yogaPose: body.yogaPose || 'Yoga',
      yogaVideoUrl: body.yogaVideoUrl,
      dietTip: body.dietTip || 'Diet',
      bedtimeRaaga: body.bedtimeRaaga,
      customActivities: Array.isArray(body.customActivities) ? body.customActivities : [],
      updatedAt: new Date().toISOString(),
    };

    return DailyActivitiesCollection.upsert({ id } as any, record);
  },

  getCareNotes(month: number, day: number, programId = 'garbh_sanskar'): IDailyCareNoteRecord {
    const m = Number(month) || 4;
    const d = Number(day) || 1;
    const prog = programId || 'garbh_sanskar';
    const all = DailyCareNotesCollection.read();
    const found =
      all.find((item) => Number(item.month) === m && Number(item.day) === d && (item.programId || 'garbh_sanskar') === prog) ||
      all.find((item) => Number(item.month) === m && Number(item.day) === d);

    if (found) return found;

    if (prog === 'parenting') {
      return {
        id: `care_${prog}_m${m}_d${d}`,
        programId: prog,
        month: m,
        day: d,
        status: 'published',
        dos: '• Practice 10 minutes of screen-free active listening with your child.\n• Maintain a calm, predictable bedtime routine.',
        donts: '• Avoid shouting or using screens during mealtimes.\n• Avoid comparing your child with others.',
        fatherDuties: '• Share an evening Santan Values moral story before sleep.\n• Praise effort and kindness specifically.',
        medicalAdvice: '• Ensure balanced home-cooked meals, hydration, and 10–12 hours of restful sleep.',
        hydrationLiters: 2.5,
        affirmation: 'I guide my child with patience, warmth, and mindful Santan values.',
        superfoodTip: 'Soaked almonds, seasonal fruits, and warm turmeric milk before bedtime.',
        warningSigns: '• Sudden sleep disruption, persistent irritability, or excessive screen dependency.',
        updatedAt: new Date().toISOString(),
      };
    }

    return {
      id: `care_${prog}_m${m}_d${d}`,
      programId: prog,
      month: m,
      day: d,
      status: 'published',
      dos: '• Sleep in left-lateral position for optimal uterine circulation.\n• Stay well hydrated with lukewarm water.\n• Listen to calming classical music.',
      donts: '• Avoid heavy lifting.\n• Avoid spicy and oily deep-fried foods.\n• Avoid stressful media and late nights.',
      fatherDuties: '• Read the daily Garbh Samvad aloud to baby at night.\n• Offer gentle foot massage to relieve fatigue.\n• Ensure plenty of rest and cheerful companionship.',
      medicalAdvice: '• Track daily baby movements.\n• Maintain balanced diet rich in leafy greens and protein.',
      hydrationLiters: 2.8,
      affirmation: 'My body is calm, strong, and creating a joyful, healthy sanctuary for my baby.',
      superfoodTip: '5 soaked almonds + 1 tsp A2 cow ghee in lukewarm saffron milk.',
      warningSigns: '• Sudden severe swelling in face/hands, persistent headache, or noticeably reduced baby movements.',
      updatedAt: new Date().toISOString(),
    };
  },

  async saveCareNotes(body: Partial<IDailyCareNoteRecord> & { month: number; day: number }) {
    const m = Number(body.month);
    const d = Number(body.day);
    const prog = body.programId || 'garbh_sanskar';
    const id = `care_${prog}_m${m}_d${d}`;

    const record: IDailyCareNoteRecord = {
      id,
      programId: prog,
      month: m,
      day: d,
      scheduledDate: body.scheduledDate || undefined,
      status: body.status === 'scheduled' ? 'scheduled' : 'published',
      dos: body.dos || '',
      donts: body.donts || '',
      fatherDuties: body.fatherDuties || '',
      medicalAdvice: body.medicalAdvice || '',
      hydrationLiters: Number(body.hydrationLiters) || 2.5,
      affirmation: body.affirmation || '',
      superfoodTip: body.superfoodTip || '',
      warningSigns: body.warningSigns || '',
      updatedAt: new Date().toISOString(),
    };

    return DailyCareNotesCollection.upsert({ month: m, day: d, programId: prog } as any, record);
  },

  listAllDailyProgress(search?: string, courseId?: string) {
    const journeys = UserJourneysCollection.read().filter((j: any) => !j.is_deleted && j.phone) as any[];
    const allUsers = adminRepository.getAllUsers().filter((u: any) => !u.is_deleted);
    const allSubs = SubscriptionsCollection.read().filter((s: any) => !s.is_deleted && s.status === 'active');

    const TARGET_DAYS: Record<string, number> = {
      beej_sanskar: 150,
      garbhdhaan_sanskar: 90,
      garbh_sanskar: 270,
      post_natal: 150,
    };

    const todayMs = new Date(new Date().toISOString().slice(0, 10)).getTime();
    const entries: any[] = [];

    for (const j of journeys) {
      const dailyProgress = j.dailyProgress || {};
      const progKeys = Object.keys(dailyProgress);
      if (progKeys.length === 0) continue;

      const normPhone = normalizePhoneNumber(j.phone) || String(j.phone);
      const user = allUsers.find(
        (u: any) => (normalizePhoneNumber(u.phone) || u.phone) === normPhone || u.phone === j.phone
      ) as any;
      const userSubs = allSubs.filter(
        (s: any) => (normalizePhoneNumber(s.phone) || s.phone) === normPhone || s.phone === j.phone
      );
      const enrolledCourses = Array.from(
        new Set(userSubs.map((s: any) => s.programId || s.courseId || s.planName).filter(Boolean))
      );

      for (const progId of progKeys) {
        if (courseId && courseId !== 'all' && progId !== courseId) continue;
        const p = dailyProgress[progId] || {};
        const completedDates: string[] = Array.isArray(p.completedDates)
          ? [...p.completedDates].sort((a, b) => b.localeCompare(a))
          : [];
        const byDate: Record<string, string[]> = p.completedActivityIdsByDate || {};
        const allDates = Array.from(new Set([...completedDates, ...Object.keys(byDate)])).sort((a, b) =>
          b.localeCompare(a)
        );

        const lastDate = p.lastCompletedDate || allDates[0] || null;
        let daysMissed = 0;
        if (lastDate) {
          const lastMs = new Date(String(lastDate).slice(0, 10)).getTime();
          if (!isNaN(lastMs)) {
            daysMissed = Math.max(0, Math.floor((todayMs - lastMs) / 86400000));
          }
        }

        const targetDays = TARGET_DAYS[progId] || 150;
        const totalDaysCompleted = completedDates.length;
        const completionPct = Math.min(100, Math.round((totalDaysCompleted / targetDays) * 100));

        const dailyHistory = allDates.map((d) => ({
          date: d,
          dayCompleted: completedDates.includes(d),
          activityIds: Array.isArray(byDate[d]) ? byDate[d] : [],
          activityCount: Array.isArray(byDate[d]) ? byDate[d].length : 0,
        }));

        const totalActivitiesCompleted = dailyHistory.reduce((sum, h) => sum + h.activityCount, 0);

        entries.push({
          id: `${normPhone}_${progId}`,
          phone: normPhone,
          userName: user?.name || user?.fullName || 'Mother / User',
          partnerName: user?.husbandName || user?.fatherName || '',
          programId: progId,
          enrolledCourses,
          streak: Number(p.streak) || 0,
          lastCompletedDate: lastDate,
          lastDay: p.lastDay || totalDaysCompleted || 1,
          totalDaysCompleted,
          targetDays,
          completionPct,
          daysMissed,
          isAtRisk: daysMissed >= 2,
          totalActivitiesCompleted,
          dailyHistory,
        });
      }
    }

    entries.sort((a, b) => {
      if (b.streak !== a.streak) return b.streak - a.streak;
      return String(b.lastCompletedDate || '').localeCompare(String(a.lastCompletedDate || ''));
    });

    const q = String(search || '').trim().toLowerCase();
    const filtered = q
      ? entries.filter((e) =>
          `${e.userName} ${e.phone} ${e.partnerName} ${e.programId}`.toLowerCase().includes(q)
        )
      : entries;

    return {
      users: filtered,
      summary: {
        totalUsers: entries.length,
        activeStreakUsers: entries.filter((e) => e.streak > 0 && !e.isAtRisk).length,
        atRiskCount: entries.filter((e) => e.isAtRisk).length,
        totalDaysLogged: entries.reduce((sum, e) => sum + e.totalDaysCompleted, 0),
      },
    };
  },
};

