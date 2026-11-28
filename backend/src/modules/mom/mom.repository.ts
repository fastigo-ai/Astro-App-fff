import {
  IKickSession,
  IMoodLog,
  ISamvadNote,
  IWaterLog,
  IWeightLog,
  KickSessionsCollection,
  MoodLogsCollection,
  SamvadNotesCollection,
  WaterLogsCollection,
  WeightLogsCollection,
} from '../../shared/db/dbStore';
import { BaseRepository } from '../../shared/repositories/baseRepository';

export class KickSessionRepository extends BaseRepository<IKickSession> {
  constructor() {
    super(KickSessionsCollection);
  }
}

export class MoodLogRepository extends BaseRepository<IMoodLog> {
  constructor() {
    super(MoodLogsCollection);
  }
}

export class SamvadNoteRepository extends BaseRepository<ISamvadNote> {
  constructor() {
    super(SamvadNotesCollection);
  }
}

export class WaterLogRepository extends BaseRepository<IWaterLog> {
  constructor() {
    super(WaterLogsCollection);
  }
}

export class WeightLogRepository extends BaseRepository<IWeightLog> {
  constructor() {
    super(WeightLogsCollection);
  }
}

export const kickSessionRepository = new KickSessionRepository();
export const moodLogRepository = new MoodLogRepository();
export const samvadNoteRepository = new SamvadNoteRepository();
export const waterLogRepository = new WaterLogRepository();
export const weightLogRepository = new WeightLogRepository();

