import {
  kickSessionRepository,
  moodLogRepository,
  samvadNoteRepository,
  waterLogRepository,
  weightLogRepository,
} from './mom.repository';
import {
  PreconceiveCollection,
  UserJourneysCollection,
  GameScoresCollection,
  SubscriptionsCollection,
} from '../../shared/db/dbStore';
import { adminRepository } from '../admin/admin.repository';
import { normalizePhoneNumber } from '../../shared/utils/dateUtils';

function sortNewestFirst<T extends { createdAt?: string }>(items: T[]): T[] {
  return [...items].sort(
    (a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
  );
}

export const momService = {
  async saveKickSession(params: {
    userId: string;
    phone: string;
    babyId?: string;
    totalKicks: number;
    durationSeconds: number;
    targetKicks: number;
    completed: boolean;
    notes?: string;
    kickTimestamps?: string[];
    vigourLevel?: string;
    gameScore?: number;
    streakDays?: number;
    stimulusResponses?: Array<{
      stimulus: string;
      latencySeconds: number;
      zone?: number;
    }>;
  }) {
    const record = await kickSessionRepository.create({
      userId: params.userId,
      phone: params.phone,
      babyId: params.babyId || 'Baby 1',
      totalKicks: Number(params.totalKicks) || 0,
      durationSeconds: Number(params.durationSeconds) || 0,
      targetKicks: Number(params.targetKicks) || 10,
      completed: Boolean(params.completed),
      notes: params.notes || '',
      kickTimestamps: Array.isArray(params.kickTimestamps) ? params.kickTimestamps : [],
      vigourLevel: params.vigourLevel || (Number(params.totalKicks) >= 8 ? 'Champion Gymnast' : Number(params.totalKicks) >= 4 ? 'Playful Stretching' : 'Gentle Flutters'),
      gameScore: Number(params.gameScore) || 0,
      streakDays: Number(params.streakDays) || 1,
      stimulusResponses: Array.isArray(params.stimulusResponses) ? params.stimulusResponses : [],
    });
    console.log(
      `[KickCounter] Saved session for ${params.phone}: ${params.totalKicks} kicks in ${params.durationSeconds}s (Score: ${params.gameScore || 0})`
    );
    return record;
  },

  async getKickSessions(phone: string) {
    const all = await kickSessionRepository.find({ phone });
    return sortNewestFirst(all);
  },

  async getKickStats(phone: string) {
    const all = await kickSessionRepository.find({ phone });
    const sorted = sortNewestFirst(all);
    const totalSessions = sorted.length;
    const completedSessions = sorted.filter(s => s.completed).length;
    const totalKicks = sorted.reduce((sum, s) => sum + (s.totalKicks || 0), 0);
    const avgDuration = totalSessions > 0
      ? Math.round(sorted.reduce((sum, s) => sum + (s.durationSeconds || 0), 0) / totalSessions)
      : 0;

    // 7-day breakdown
    const now = new Date();
    const last7Days: Array<{ date: string; day: string; kicks: number; completed: boolean }> = [];
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(now.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const dayName = dayNames[d.getDay()];

      const sessionsOnDate = sorted.filter(s => {
        if (!s.createdAt) return false;
        return s.createdAt.startsWith(dateStr);
      });

      const dayKicks = sessionsOnDate.reduce((sum, s) => sum + (s.totalKicks || 0), 0);
      last7Days.push({
        date: dateStr,
        day: dayName,
        kicks: dayKicks,
        completed: dayKicks >= 10,
      });
    }

    const latest = sorted[0] || null;

    return {
      phone,
      totalSessions,
      completedSessions,
      completionRate: totalSessions > 0 ? Math.round((completedSessions / totalSessions) * 100) : 0,
      totalKicks,
      avgDurationSeconds: avgDuration,
      last7Days,
      latestSession: latest,
      clinicalStatus: latest && latest.totalKicks >= 10 && latest.durationSeconds <= 7200
        ? 'Healthy & Active (Normal Movement Met)'
        : 'Active Monitoring',
    };
  },

  async saveMoodLog(params: {
    userId: string;
    phone: string;
    moodId?: string;
    moodLabel?: string;
    moodEmoji?: string;
    calmingTherapyUsed?: string;
    breathingSeconds?: number;
    note?: string;
  }) {
    const record = await moodLogRepository.create({
      userId: params.userId,
      phone: params.phone,
      moodId: params.moodId || 'calm',
      moodLabel: params.moodLabel || 'Calm & Blessed',
      moodEmoji: params.moodEmoji || '🌸',
      calmingTherapyUsed: params.calmingTherapyUsed,
      breathingSeconds: Number(params.breathingSeconds) || 0,
      note: params.note || '',
    });
    console.log(`[MoodCheckin] Saved mood for ${params.phone}: ${params.moodEmoji} ${params.moodLabel}`);
    return record;
  },

  async getMoodLogs(phone: string) {
    const all = await moodLogRepository.find({ phone });
    return sortNewestFirst(all);
  },

  async saveSamvadNote(params: {
    userId: string;
    phone: string;
    category?: string;
    title?: string;
    promptSnippet?: string;
    momNote?: string;
    hasAudioRecording?: boolean;
    durationSeconds?: number;
    audioUrl?: string;
  }) {
    const record = await samvadNoteRepository.create({
      userId: params.userId,
      phone: params.phone,
      category: params.category || 'General',
      title: params.title || 'Womb Conversation',
      promptSnippet: params.promptSnippet || '',
      momNote: params.momNote || '',
      hasAudioRecording: Boolean(params.hasAudioRecording || params.audioUrl),
      durationSeconds: Number(params.durationSeconds) || 0,
      ...(params.audioUrl ? { audioUrl: String(params.audioUrl).trim() } : {}),
    });
    console.log(`[GarbhSamvad] Saved note for ${params.phone}: "${params.title}"`);
    return record;
  },

  async getSamvadNotes(phone: string) {
    const all = await samvadNoteRepository.find({ phone });
    return sortNewestFirst(all);
  },

  async saveWaterLog(params: {
    userId: string;
    phone: string;
    date?: string;
    intakeMl: number;
    targetMl?: number;
    history?: string[];
  }) {
    const today = params.date || new Date().toISOString().split('T')[0];
    const record = await waterLogRepository.upsert(
      { phone: params.phone, date: today } as any,
      {
        userId: params.userId,
        phone: params.phone,
        date: today,
        intakeMl: Math.max(0, Number(params.intakeMl) || 0),
        targetMl: Math.max(500, Number(params.targetMl) || 2500),
        history: Array.isArray(params.history) ? params.history.slice(0, 20) : [],
      } as any
    );
    return record;
  },

  async getWaterLog(phone: string, date?: string) {
    const today = date || new Date().toISOString().split('T')[0];
    const all = await waterLogRepository.find({ phone });
    const todayRecord = all.find(r => r.date === today) || null;

    // Calculate consecutive days meeting target
    const sorted = [...all].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    let streak = 0;
    for (const entry of sorted) {
      if (entry.intakeMl >= (entry.targetMl || 2500)) {
        streak++;
      } else if (entry.date !== today) {
        break;
      }
    }

    return {
      today: todayRecord || {
        phone,
        date: today,
        intakeMl: 0,
        targetMl: 2500,
        history: [],
      },
      streak,
      recentDays: sorted.slice(0, 7),
    };
  },

  async saveWeightLog(params: {
    userId: string;
    phone: string;
    weightKg: number;
    week?: number;
    prePregnancyWeightKg?: number;
    prePregnancyWeight?: number;
    notes?: string;
    date?: string;
  }) {
    const weightKg = Number(params.weightKg);
    const baseline = Number(params.prePregnancyWeightKg ?? params.prePregnancyWeight ?? 58);
    const diffKg = Number((weightKg - baseline).toFixed(1));
    const dateLabel =
      params.date ||
      new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

    const record = await weightLogRepository.create({
      userId: params.userId,
      phone: params.phone,
      date: dateLabel,
      week: Number(params.week) || 18,
      weightKg,
      prePregnancyWeightKg: baseline,
      diffKg,
      notes:
        params.notes ||
        (diffKg >= 0 ? `+${diffKg} kg from baseline` : `${diffKg} kg from baseline`),
    });
    return record;
  },

  async getWeightLogs(phone: string) {
    const all = await weightLogRepository.find({ phone });
    return sortNewestFirst(all);
  },

  async saveFertilityProfile(params: {
    phone: string;
    lmpDate: string;
    cycleLength: number;
    periodLength?: number;
  }) {
    const normPhone = normalizePhoneNumber(params.phone) || params.phone;
    const cycleLength = Math.min(45, Math.max(20, Number(params.cycleLength) || 28));
    const periodLength = Math.min(8, Math.max(2, Number(params.periodLength) || 5));
    await PreconceiveCollection.upsert(
      { phone: normPhone } as any,
      {
        phone: normPhone,
        lastPeriodDate: params.lmpDate,
        cycleLength,
        periodLength,
      } as any
    );
    await UserJourneysCollection.upsert(
      { phone: normPhone },
      { lmp_date: params.lmpDate } as any
    );
    return { phone: normPhone, lmpDate: params.lmpDate, cycleLength, periodLength };
  },

  async saveFertilityDailyLog(params: {
    phone: string;
    date: string;
    flow?: string;
    opkResult?: string;
    cervicalMucus?: string;
    bbtTemp?: string;
    intimacy?: boolean;
    symptoms?: string[];
    notes?: string;
  }) {
    const normPhone = normalizePhoneNumber(params.phone) || params.phone;
    const dateKey = params.date || new Date().toISOString().slice(0, 10);
    const existing = (await PreconceiveCollection.findOne({ phone: normPhone } as any)) as any;
    const prevLogs: Record<string, any> = existing?.dailyLogs || {};
    const nextLog = {
      date: dateKey,
      flow: params.flow || 'none',
      opkResult: params.opkResult || 'none',
      cervicalMucus: params.cervicalMucus || 'none',
      bbtTemp: params.bbtTemp || '',
      intimacy: Boolean(params.intimacy),
      symptoms: Array.isArray(params.symptoms) ? params.symptoms : [],
      notes: params.notes || '',
      updatedAt: new Date().toISOString(),
    };
    const nextLogs = { ...prevLogs, [dateKey]: nextLog };
    await PreconceiveCollection.upsert(
      { phone: normPhone } as any,
      {
        phone: normPhone,
        dailyLogs: nextLogs,
      } as any
    );
    return { date: dateKey, log: nextLog, dailyLogs: nextLogs };
  },

  async getFertilityProfile(phone: string) {
    const normPhone = normalizePhoneNumber(phone) || phone;
    const rec = ((await PreconceiveCollection.findOne({ phone: normPhone } as any)) ||
      (await PreconceiveCollection.findOne({ phone } as any))) as any;
    const journey =
      (await UserJourneysCollection.findOne({ phone: normPhone })) ||
      (await UserJourneysCollection.findOne({ phone }));
    const lmpDate: string | null = rec?.lastPeriodDate || journey?.lmp_date || null;
    const cycleLength = Math.min(45, Math.max(20, Number(rec?.cycleLength) || 28));
    const periodLength = Math.min(8, Math.max(2, Number(rec?.periodLength) || 5));
    const dailyLogs: Record<string, any> = rec?.dailyLogs || {};

    const lmpMs = lmpDate ? new Date(lmpDate).getTime() : Date.now();
    const validLmpMs = isNaN(lmpMs) ? Date.now() : lmpMs;
    const diffDays = Math.max(0, Math.floor((Date.now() - validLmpMs) / 86400000));
    const cycleDay = (diffDays % cycleLength) + 1;
    const ovulationDay = Math.max(10, cycleLength - 14);
    const fertileStartDay = Math.max(periodLength + 1, ovulationDay - 4);
    const fertileEndDay = Math.min(cycleLength - 4, ovulationDay + 1);
    const lateLutealStartDay = Math.max(fertileEndDay + 2, cycleLength - 4);

    type PhaseType =
      | 'MENSTRUAL_PHASE'
      | 'FOLLICULAR_PHASE'
      | 'OVULATION_PHASE'
      | 'LUTEAL_PHASE'
      | 'LATE_LUTEAL_PHASE';

    let currentPhase: PhaseType = 'LUTEAL_PHASE';
    let nextPhase: PhaseType = 'LATE_LUTEAL_PHASE';
    let isOvulating = false;

    if (cycleDay <= periodLength) {
      currentPhase = 'MENSTRUAL_PHASE';
      nextPhase = 'FOLLICULAR_PHASE';
    } else if (cycleDay < fertileStartDay) {
      currentPhase = 'FOLLICULAR_PHASE';
      nextPhase = 'OVULATION_PHASE';
    } else if (cycleDay <= fertileEndDay) {
      currentPhase = 'OVULATION_PHASE';
      nextPhase = 'LUTEAL_PHASE';
      isOvulating = true;
    } else if (cycleDay < lateLutealStartDay) {
      currentPhase = 'LUTEAL_PHASE';
      nextPhase = 'LATE_LUTEAL_PHASE';
    } else {
      currentPhase = 'LATE_LUTEAL_PHASE';
      nextPhase = 'MENSTRUAL_PHASE';
    }

    const daysUntilOvulation =
      cycleDay <= ovulationDay
        ? ovulationDay - cycleDay
        : cycleLength - cycleDay + ovulationDay;

    const todayKey = new Date().toISOString().slice(0, 10);
    const todayLog = dailyLogs[todayKey];
    let fertilityScore = 20;
    if (currentPhase === 'MENSTRUAL_PHASE') fertilityScore = 10;
    else if (currentPhase === 'FOLLICULAR_PHASE') fertilityScore = 40;
    else if (currentPhase === 'OVULATION_PHASE') {
      fertilityScore = cycleDay === ovulationDay ? 94 : 82;
    } else if (currentPhase === 'LUTEAL_PHASE') fertilityScore = 24;
    else fertilityScore = 12;

    if (todayLog?.opkResult === 'peak') fertilityScore = Math.max(fertilityScore, 96);
    else if (todayLog?.opkResult === 'high') fertilityScore = Math.min(95, fertilityScore + 12);
    if (todayLog?.cervicalMucus === 'eggwhite') fertilityScore = Math.min(98, fertilityScore + 10);

    const nextPeriodDate = new Date(
      validLmpMs + (cycleLength - cycleDay + 1 + diffDays) * 86400000
    ).toISOString();
    const ovulationDate = new Date(
      Date.now() + (ovulationDay - cycleDay) * 86400000
    ).toISOString();
    const fertileStart = new Date(
      Date.now() + (fertileStartDay - cycleDay) * 86400000
    ).toISOString();
    const fertileEnd = new Date(
      Date.now() + (fertileEndDay - cycleDay) * 86400000
    ).toISOString();

    const phases = [
      {
        phaseType: 'MENSTRUAL_PHASE',
        title: 'Menstrual Phase',
        titleHi: 'मासिक धर्म चरण',
        dayRange: `1–${periodLength}`,
        conceptionChance: 'Low',
        isCurrentPhase: currentPhase === 'MENSTRUAL_PHASE',
      },
      {
        phaseType: 'FOLLICULAR_PHASE',
        title: 'Follicular Phase',
        titleHi: 'फॉलिक्युलर चरण',
        dayRange: `${periodLength + 1}–${fertileStartDay - 1}`,
        conceptionChance: 'Moderate',
        isCurrentPhase: currentPhase === 'FOLLICULAR_PHASE',
      },
      {
        phaseType: 'OVULATION_PHASE',
        title: 'Ovulation Phase',
        titleHi: 'ओव्यूलेशन (उत्तम समय)',
        dayRange: `${fertileStartDay}–${fertileEndDay}`,
        conceptionChance: 'Peak',
        isCurrentPhase: currentPhase === 'OVULATION_PHASE',
      },
      {
        phaseType: 'LUTEAL_PHASE',
        title: 'Luteal Phase',
        titleHi: 'ल्यूटियल चरण',
        dayRange: `${fertileEndDay + 1}–${lateLutealStartDay - 1}`,
        conceptionChance: 'Low',
        isCurrentPhase: currentPhase === 'LUTEAL_PHASE',
      },
      {
        phaseType: 'LATE_LUTEAL_PHASE',
        title: 'Late Luteal Phase',
        titleHi: 'उत्तर ल्यूटियल चरण',
        dayRange: `${lateLutealStartDay}–${cycleLength}`,
        conceptionChance: 'Very Low',
        isCurrentPhase: currentPhase === 'LATE_LUTEAL_PHASE',
      },
    ];

    return {
      phone,
      lmpDate,
      cycleLength,
      periodLength,
      cycleDay,
      ovulationDay,
      fertileStartDay,
      fertileEndDay,
      lateLutealStartDay,
      daysUntilOvulation,
      currentPhase,
      nextPhase,
      isOvulating,
      fertilityScore,
      nextPeriodDate,
      ovulationDate,
      fertileStart,
      fertileEnd,
      phases,
      dailyLogs,
    };
  },

  async saveGameScore(params: { phone: string; totalPoints: number; lastMode?: string }) {
    const record = await GameScoresCollection.upsert(
      { phone: params.phone } as any,
      {
        phone: params.phone,
        totalPoints: Math.max(0, Number(params.totalPoints) || 0),
        lastMode: params.lastMode,
      } as any
    );
    return record;
  },

  async getGameScore(phone: string) {
    const rec = await GameScoresCollection.findOne({ phone } as any);
    return rec || { phone, totalPoints: 120 };
  },

  async listAllFertilityTrackers(search?: string) {
    const preconceiveList = PreconceiveCollection.read().filter((r: any) => !r.is_deleted && r.phone) as any[];
    const journeyList = UserJourneysCollection.read().filter(
      (j: any) => !j.is_deleted && j.phone && (j.lmp_date || j.stage === 'preconception')
    ) as any[];
    const allUsers = adminRepository.getAllUsers().filter((u: any) => !u.is_deleted);
    const allSubs = SubscriptionsCollection.read().filter((s: any) => !s.is_deleted && s.status === 'active');

    const phoneMap = new Map<string, string>();
    for (const r of preconceiveList) {
      const p = normalizePhoneNumber(r.phone) || String(r.phone);
      if (p) phoneMap.set(p, r.phone);
    }
    for (const j of journeyList) {
      const p = normalizePhoneNumber(j.phone) || String(j.phone);
      if (p && !phoneMap.has(p)) phoneMap.set(p, j.phone);
    }

    const results: any[] = [];
    for (const [normPhone, rawPhone] of phoneMap.entries()) {
      const profile = await this.getFertilityProfile(normPhone);
      const user = allUsers.find(
        (u: any) => (normalizePhoneNumber(u.phone) || u.phone) === normPhone || u.phone === rawPhone
      ) as any;
      const userSubs = allSubs.filter(
        (s: any) => (normalizePhoneNumber(s.phone) || s.phone) === normPhone || s.phone === rawPhone
      );
      const enrolledCourses = Array.from(
        new Set(userSubs.map((s: any) => s.programId || s.courseId || s.planName).filter(Boolean))
      );

      const logsObj = profile.dailyLogs || {};
      const logsList = Object.values(logsObj).sort((a: any, b: any) =>
        String(b.date || '').localeCompare(String(a.date || ''))
      );

      results.push({
        ...profile,
        phone: normPhone,
        userName: user?.name || user?.fullName || 'Mother / User',
        partnerName: user?.husbandName || user?.fatherName || '',
        email: user?.email || '',
        enrolledCourses,
        logsList,
        totalLogsCount: logsList.length,
        lastActiveDate: (logsList[0] as any)?.date || profile.lmpDate || null,
      });
    }

    // Sort by most recently logged / highest fertility score
    results.sort((a, b) => {
      const da = String(a.lastActiveDate || '');
      const db = String(b.lastActiveDate || '');
      if (db !== da) return db.localeCompare(da);
      return (b.fertilityScore || 0) - (a.fertilityScore || 0);
    });

    const q = String(search || '').trim().toLowerCase();
    const filtered = q
      ? results.filter((u) =>
          `${u.userName} ${u.phone} ${u.partnerName} ${u.currentPhase} ${(u.enrolledCourses || []).join(' ')}`
            .toLowerCase()
            .includes(q)
        )
      : results;

    return {
      users: filtered,
      summary: {
        totalUsers: results.length,
        ovulatingCount: results.filter((u) => u.isOvulating).length,
        totalDailyLogs: results.reduce((sum, u) => sum + (u.totalLogsCount || 0), 0),
      },
    };
  },
};

