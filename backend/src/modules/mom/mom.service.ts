import {
  kickSessionRepository,
  moodLogRepository,
  samvadNoteRepository,
  waterLogRepository,
  weightLogRepository,
} from './mom.repository';
import { PreconceiveCollection, UserJourneysCollection, GameScoresCollection } from '../../shared/db/dbStore';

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
  }) {
    const record = await samvadNoteRepository.create({
      userId: params.userId,
      phone: params.phone,
      category: params.category || 'General',
      title: params.title || 'Womb Conversation',
      promptSnippet: params.promptSnippet || '',
      momNote: params.momNote || '',
      hasAudioRecording: Boolean(params.hasAudioRecording),
      durationSeconds: Number(params.durationSeconds) || 0,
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
  }) {
    const cycleLength = Math.min(45, Math.max(20, Number(params.cycleLength) || 28));
    await PreconceiveCollection.upsert(
      { phone: params.phone } as any,
      {
        phone: params.phone,
        lastPeriodDate: params.lmpDate,
        cycleLength,
      } as any
    );
    await UserJourneysCollection.upsert(
      { phone: params.phone },
      { lmp_date: params.lmpDate } as any
    );
    return { phone: params.phone, lmpDate: params.lmpDate, cycleLength };
  },

  async getFertilityProfile(phone: string) {
    const rec = await PreconceiveCollection.findOne({ phone } as any);
    const journey = await UserJourneysCollection.findOne({ phone });
    return {
      phone,
      lmpDate: (rec as any)?.lastPeriodDate || journey?.lmp_date || null,
      cycleLength: Number((rec as any)?.cycleLength) || 28,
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
};

