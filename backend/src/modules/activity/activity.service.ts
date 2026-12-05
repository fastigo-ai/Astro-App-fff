import {
  DailyActivitiesCollection,
  DailyCareNotesCollection,
  IDailyActivityRecord,
  IDailyCareNoteRecord,
} from '../../shared/db/dbStore';
import { activityRepository } from './activity.repository';

export const activityService = {
  getDailyJourney(month?: number, day?: number) {
    const base = activityRepository.getDailyJourneyTemplate();
    const allSaved = DailyActivitiesCollection.read();
    const custom =
      (month && day
        ? allSaved.find(item => Number(item.month) === Number(month) && Number(item.day) === Number(day))
        : null) || allSaved[allSaved.length - 1];

    if (!custom) return base;

    const customExtras = Array.isArray(custom.customActivities)
      ? custom.customActivities.map((act, idx) => ({
          id: act.id || `custom_${idx + 1}`,
          title: act.title,
          type: act.type || 'Wellness',
          duration: act.duration || '15 mins',
          completed: false,
          color: '#10B981',
          iconName: 'Sparkles',
          description: act.description,
          mediaUrl: act.mediaUrl,
        }))
      : [];

    return {
      ...base,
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

  markDayComplete(day: number | string) {
    console.log(`[Backend] Marked Day ${day} as complete!`);
    return {
      message: 'Day marked as complete',
      newStreak: 6,
    };
  },

  getActivityDetail(id: string) {
    return activityRepository.getActivityDetailById(id);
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

