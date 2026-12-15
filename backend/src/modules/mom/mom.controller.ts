import { Request, Response, NextFunction } from 'express';
import { momService } from './mom.service';

export const momController = {
  saveKickSession: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = req.user;
      const phone = user?.phone || req.body.phone || '9366128220';
      const userId = user?.id || 'usr_123';
      const record = await momService.saveKickSession({
        userId,
        phone,
        ...req.body,
      });

      return res.status(201).json({
        success: true,
        message: 'Kick session saved successfully',
        data: record,
      });
    } catch (error) {
      next(error);
    }
  },

  getKickSessions: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const phone = req.user?.phone || (req.query.phone as string) || '9366128220';
      const data = await momService.getKickSessions(phone);
      return res.status(200).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  },

  getKickStats: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const phone = req.user?.phone || (req.query.phone as string) || '9366128220';
      const data = await momService.getKickStats(phone);
      return res.status(200).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  },

  saveMoodLog: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = req.user;
      const phone = user?.phone || req.body.phone || '9366128220';
      const userId = user?.id || 'usr_123';
      const record = await momService.saveMoodLog({
        userId,
        phone,
        ...req.body,
      });

      return res.status(201).json({
        success: true,
        message: 'Mood check-in saved successfully',
        data: record,
      });
    } catch (error) {
      next(error);
    }
  },

  getMoodLogs: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const phone = req.user?.phone || (req.query.phone as string) || '9366128220';
      const data = await momService.getMoodLogs(phone);
      return res.status(200).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  },

  saveSamvadNote: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = req.user;
      const phone = user?.phone || req.body.phone || '9366128220';
      const userId = user?.id || 'usr_123';
      const record = await momService.saveSamvadNote({
        userId,
        phone,
        ...req.body,
      });

      return res.status(201).json({
        success: true,
        message: 'Garbh Samvad note saved successfully',
        data: record,
      });
    } catch (error) {
      next(error);
    }
  },

  getSamvadNotes: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const phone = req.user?.phone || (req.query.phone as string) || '9366128220';
      const data = await momService.getSamvadNotes(phone);
      return res.status(200).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  },

  saveWaterLog: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const phone = req.user?.phone || req.body.phone || '9366128220';
      const userId = req.user?.id || 'usr_123';
      const record = await momService.saveWaterLog({
        userId,
        phone,
        ...req.body,
      });
      return res.status(200).json({ success: true, data: record });
    } catch (error) {
      next(error);
    }
  },

  getWaterLog: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const phone = req.user?.phone || (req.query.phone as string) || '9366128220';
      const date = req.query.date as string | undefined;
      const data = await momService.getWaterLog(phone, date);
      return res.status(200).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  },

  saveWeightLog: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const phone = req.user?.phone || req.body.phone || '9366128220';
      const userId = req.user?.id || 'usr_123';
      if (req.body.weightKg === undefined || isNaN(Number(req.body.weightKg))) {
        return res.status(400).json({ success: false, error: 'Valid weightKg is required' });
      }
      const record = await momService.saveWeightLog({
        userId,
        phone,
        ...req.body,
      });
      return res.status(201).json({ success: true, data: record });
    } catch (error) {
      next(error);
    }
  },

  getWeightLogs: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const phone = req.user?.phone || (req.query.phone as string) || '9366128220';
      const data = await momService.getWeightLogs(phone);
      return res.status(200).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  },

  saveFertilityProfile: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const phone = req.user?.phone || req.body.phone || '9366128220';
      const { lmpDate, cycleLength, periodLength } = req.body;
      if (!lmpDate) {
        return res.status(400).json({ success: false, error: 'lmpDate is required' });
      }
      const data = await momService.saveFertilityProfile({
        phone,
        lmpDate: String(lmpDate),
        cycleLength: Number(cycleLength) || 28,
        periodLength: Number(periodLength) || 5,
      });
      return res.status(200).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  },

  saveFertilityDailyLog: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const phone = req.user?.phone || req.body.phone || '9366128220';
      const data = await momService.saveFertilityDailyLog({
        phone,
        date: String(req.body.date || new Date().toISOString().slice(0, 10)),
        flow: req.body.flow,
        opkResult: req.body.opkResult,
        cervicalMucus: req.body.cervicalMucus,
        bbtTemp: req.body.bbtTemp,
        intimacy: req.body.intimacy,
        symptoms: req.body.symptoms,
        notes: req.body.notes,
      });
      return res.status(200).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  },

  getFertilityProfile: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const phone = req.user?.phone || (req.query.phone as string) || '9366128220';
      const data = await momService.getFertilityProfile(phone);
      return res.status(200).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  },

  saveGameScore: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const phone = req.user?.phone || req.body.phone || '9366128220';
      const data = await momService.saveGameScore({
        phone,
        totalPoints: Number(req.body.totalPoints) || 0,
        lastMode: req.body.lastMode,
      });
      return res.status(200).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  },

  getGameScore: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const phone = req.user?.phone || (req.query.phone as string) || '9366128220';
      const data = await momService.getGameScore(phone);
      return res.status(200).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  },
};

