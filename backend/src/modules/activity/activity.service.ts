import {
  DailyActivitiesCollection,
  DailyCareNotesCollection,
  IDailyActivityRecord,
  IDailyCareNoteRecord,
  UserJourneysCollection,
} from '../../shared/db/dbStore';
import { normalizePhoneNumber } from '../../shared/utils/dateUtils';
import { activityRepository } from './activity.repository';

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
      moduleName: 'Vedic Chanting',
      title: 'Vishnu Sahasranama & 432Hz Calm',
      type: 'Guided Audio',
      time: '07:00 AM',
      duration: '15m',
      icon: '🕉️',
      mediaUrl: 'https://cdn.pixabay.com/download/audio/2022/05/16/audio_c89013e896.mp3',
      description: 'Sacred acoustic vibrations that calm maternal stress and nurture fetal memory.',
    },
    {
      id: 'act_custom_garbh_2',
      programId: 'garbh_sanskar',
      moduleName: 'Garbh Katha',
      title: 'Abhimanyu & Prahlad Womb Story',
      type: 'Story Reading',
      time: '08:00 PM',
      duration: '15m',
      icon: '📖',
      description: 'Evening Vedic story reading to plant courage, wisdom, and devotion in the womb.',
    },
  ],
  beej_sanskar: [
    {
      id: 'act_custom_beej_1',
      programId: 'beej_sanskar',
      moduleName: 'Beej Shuddhi',
      title: 'Beej Mantra Jaap & Couple Dhyan',
      type: 'Guided Audio',
      time: '07:30 PM',
      duration: '15m',
      icon: '🕯️',
      mediaUrl: 'https://cdn.pixabay.com/download/audio/2022/05/16/audio_c89013e896.mp3',
      description: 'Evening couple meditation and Beej mantra chanting for cellular & mental purity.',
    },
    {
      id: 'act_custom_beej_2',
      programId: 'beej_sanskar',
      moduleName: 'Ayurvedic Detox',
      title: 'Shatavari & Sattvic Diet Protocol',
      type: 'Nutrition Routine',
      time: '01:00 PM',
      duration: '10m',
      icon: '🥗',
      description: 'Preconception nourishment with soaked nuts, ghee, and herbs.',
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
    let completedActivityIds: string[] = [];
    if (phone) {
      const norm = normalizePhoneNumber(phone) || phone;
      const journey = UserJourneysCollection.read().find(
        (j) => j.phone === phone || (norm && normalizePhoneNumber(j.phone) === norm)
      ) as any;
      const progProgress = journey?.dailyProgress?.[targetProg];
      if (progProgress) {
        const todayKey = new Date().toISOString().slice(0, 10);
        const yest = new Date();
        yest.setDate(yest.getDate() - 1);
        const yesterdayKey = yest.toISOString().slice(0, 10);
        if (progProgress.lastCompletedDate === todayKey || progProgress.lastCompletedDate === yesterdayKey) {
          realStreak = Number(progProgress.streak) || 0;
        }
        if (Array.isArray(progProgress.completedDates)) {
          completedDates = progProgress.completedDates;
        }
        if (Array.isArray(progProgress.completedActivityIdsByDate?.[todayKey])) {
          completedActivityIds = progProgress.completedActivityIdsByDate[todayKey];
        }
      }
    }
    const courseCustomExtras: any[] = [];
    allSaved.forEach((record) => {
      if (Array.isArray(record.customActivities)) {
        record.customActivities.forEach((act, idx) => {
          const actProg = act.programId || record.programId || 'garbh_sanskar';
          if (actProg === targetProg) {
            courseCustomExtras.push({
              id: act.id || `act_custom_${idx + 1}`,
              programId: actProg,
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
              mediaUrl: act.mediaUrl,
            });
          }
        });
      }
    });

    const custom =
      (month && day
        ? allSaved.find(
            (item) =>
              Number(item.month) === Number(month) &&
              Number(item.day) === Number(day) &&
              (!item.programId || item.programId === targetProg)
          )
        : null) ||
      allSaved.find((item) => item.programId === targetProg) ||
      allSaved[allSaved.length - 1];

    if (!custom) {
      return {
        ...base,
        streak: realStreak,
        completedDates,
        completedActivityIds,
        activities: [...base.activities, ...courseCustomExtras],
      };
    }

    const customExtras =
      courseCustomExtras.length > 0
        ? courseCustomExtras
        : Array.isArray(custom.customActivities)
        ? custom.customActivities.map((act, idx) => ({
            id: act.id || `custom_${idx + 1}`,
            programId: act.programId || targetProg,
            moduleName: act.moduleName || '',
            title: act.title,
            type: act.type || 'Wellness',
            duration: act.duration || '15 mins',
            time: act.time || '10:00 AM',
            icon: act.icon || '✨',
            completed: false,
            color: '#10B981',
            iconName: 'Sparkles',
            description: act.description,
            steps: act.steps,
            mediaUrl: act.mediaUrl,
          }))
        : [];

    return {
      ...base,
      streak: realStreak,
      completedDates,
      completedActivityIds,
      activities: [
        {
          id: '1',
          title: custom.yogaPose || base.activities[0].title,
          type: 'Yoga',
          duration: '15 mins',
          completed: true,
          color: '#EC4899',
          iconName: 'PlayCircle',
        },
        {
          id: '2',
          title: custom.gameTitle || base.activities[1].title,
          type: custom.gameType || 'Learning',
          duration: '20 mins',
          completed: true,
          color: '#3B82F6',
          iconName: 'BookOpen',
        },
        {
          id: '3',
          title: custom.samvadTopic || base.activities[2].title,
          type: 'Bonding',
          duration: '10 mins',
          completed: false,
          color: '#F59E0B',
          iconName: 'CheckCircle2',
        },
        {
          id: '4',
          title: custom.mantraTitle || custom.bedtimeRaaga || base.activities[3].title,
          type: 'Music',
          duration: '30 mins',
          completed: false,
          color: '#8B5CF6',
          iconName: 'Music',
        },
        ...customExtras,
      ],
      customSchedule: custom,
    };
  },

  async markDayComplete(day: number | string, phone?: string, programId?: string) {
    const targetProg = programId || 'garbh_sanskar';
    const today = new Date();
    const todayKey = today.toISOString().slice(0, 10);
    const yest = new Date(today);
    yest.setDate(today.getDate() - 1);
    const yesterdayKey = yest.toISOString().slice(0, 10);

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
      await UserJourneysCollection.upsert(
        { phone: norm },
        {
          dailyProgress: {
            ...dailyProgress,
            [targetProg]: {
              streak: newStreak,
              lastCompletedDate: todayKey,
              completedDates: nextDates,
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

  async toggleActivityComplete(activityId: string, phone: string, programId: string, completed: boolean) {
    const targetProg = programId || 'garbh_sanskar';
    const todayKey = new Date().toISOString().slice(0, 10);
    const norm = normalizePhoneNumber(phone) || phone;
    const journey = UserJourneysCollection.read().find(
      (j) => j.phone === phone || (norm && normalizePhoneNumber(j.phone) === norm)
    ) as any;
    const dailyProgress = journey?.dailyProgress || {};
    const prev = dailyProgress[targetProg] || {};
    const byDate = prev.completedActivityIdsByDate || {};
    const currentList: string[] = Array.isArray(byDate[todayKey]) ? byDate[todayKey] : [];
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
    const allSaved = DailyActivitiesCollection.read();
    for (const record of allSaved) {
      if (Array.isArray(record.customActivities)) {
        const match = record.customActivities.find((a) => a.id === id);
        if (match) {
          return {
            id: match.id,
            title: match.title,
            type: match.moduleName ? `${match.moduleName} • ${match.type}` : match.type || 'Module Activity',
            duration: match.duration || '15 mins',
            color: '#0F766E',
            iconName: 'Sparkles',
            contentBlocks: [
              {
                type: 'text',
                text: match.description || `Guided practice for ${match.title}. Complete this activity mindfully with your child.`,
              },
              ...(match.mediaUrl
                ? [{ type: 'image', url: match.mediaUrl }]
                : []),
              {
                type: 'steps',
                steps:
                  Array.isArray(match.steps) && match.steps.length > 0
                    ? match.steps
                    : [
                        'Set aside calm, screen-free time together.',
                        `Follow the ${match.title} routine at your child’s pace.`,
                        'Reflect on your child’s response and mark complete to earn +10 Stars.',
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
        return {
          id: match.id,
          title: match.title,
          type: match.moduleName ? `${match.moduleName} • ${match.type}` : match.type || 'Module Activity',
          duration: match.duration || '15 mins',
          color: '#0F766E',
          iconName: match.mediaUrl ? 'Music' : 'Sparkles',
          audioUrl: match.mediaUrl || undefined,
          contentBlocks: [
            {
              type: 'text',
              text: match.description || `Guided practice for ${match.title}.`,
            },
            {
              type: 'steps',
              steps:
                Array.isArray(match.steps) && match.steps.length > 0
                  ? match.steps
                  : [
                      'Set aside calm, screen-free time together.',
                      `Follow the ${match.title} routine at your child’s pace.`,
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
    const all = DailyActivitiesCollection.read();
    const record = all.find((item) => item.id === `course_${prog}` || item.programId === prog);
    const saved = record?.customActivities || [];
    if (saved.length > 0) {
      return {
        programId: prog,
        activities: saved,
      };
    }
    const seeded = DEFAULT_COURSE_ACTIVITIES[prog] || DEFAULT_COURSE_ACTIVITIES.parenting || [];
    return {
      programId: prog,
      activities: seeded,
    };
  },

  async saveCourseActivities(programId: string, activities: NonNullable<IDailyActivityRecord['customActivities']>) {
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
    return DailyActivitiesCollection.upsert({ id } as any, record);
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

  getDailySchedule(month: number, day: number): IDailyActivityRecord {
    const m = Number(month) || 4;
    const d = Number(day) || 1;
    const all = DailyActivitiesCollection.read();
    const found = all.find((item) => Number(item.month) === m && Number(item.day) === d);

    if (found) return found;

    return {
      id: `act_m${m}_d${d}`,
      month: m,
      day: d,
      mantraTitle: `Day ${d} Vedic Shloka & Chanting`,
      mantraText: 'ॐ नमो भगवते वासुदेवाय॥',
      mantraAudioUrl: 'https://cdn.pixabay.com/download/audio/2022/05/16/audio_c89013e896.mp3',
      samvadTopic: `Day ${d} Womb Talk: Gratitude & Love`,
      samvadAudioUrl: 'https://cdn.pixabay.com/download/audio/2022/03/15/audio_2492161f52.mp3',
      gameType: 'Brain Game',
      gameTitle: `Day ${d} Cognitive Stimulation Challenge`,
      yogaPose: 'Tadasana & Gentle Breathwork',
      yogaVideoUrl: 'https://www.youtube.com/watch?v=sample1',
      dietTip: 'High-fiber seasonal fruits & iron-rich spinach soup.',
      bedtimeRaaga: 'Raag Bageshri Classical Lullaby',
      updatedAt: new Date().toISOString(),
    };
  },

  async saveDailySchedule(body: Partial<IDailyActivityRecord> & { month: number; day: number }) {
    const m = Number(body.month);
    const d = Number(body.day);
    const id = `act_m${m}_d${d}`;

    const record: IDailyActivityRecord = {
      id,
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

    return DailyActivitiesCollection.upsert({ month: m, day: d }, record);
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
};

