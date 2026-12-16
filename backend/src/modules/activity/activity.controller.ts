import { Request, Response, NextFunction } from 'express';
import { activityService } from './activity.service';

export const activityController = {
  getDailyJourney: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const month = req.query.month ? Number(req.query.month) : undefined;
      const day = req.query.day ? Number(req.query.day) : undefined;
      const programId = (req.query.programId as string) || undefined;
      const phone = req.user?.phone || (req.query.phone as string) || '9366128220';
      const data = activityService.getDailyJourney(month, day, programId, phone);
      return res.status(200).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  },

  markDayComplete: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const phone = req.user?.phone || (req.body.phone as string) || '9366128220';
      const programId = (req.body.programId as string) || undefined;
      const data = await activityService.markDayComplete(req.body.day, phone, programId);
      return res.status(200).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  },

  toggleActivityComplete: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const activityId = String(req.params.id);
      const phone = req.user?.phone || (req.body.phone as string) || '9366128220';
      const programId = (req.body.programId as string) || 'garbh_sanskar';
      const completed = req.body.completed !== undefined ? Boolean(req.body.completed) : true;
      const day = req.body.day ? Number(req.body.day) : undefined;
      const data = await activityService.toggleActivityComplete(activityId, phone, programId, completed, day);
      return res.status(200).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  },

  getActivityDetail: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = activityService.getActivityDetail(String(req.params.id));
      return res.status(200).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  },

  adminCreateActivity: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = activityService.saveDailySchedule(req.body);
      return res.status(201).json({
        success: true,
        message: 'Daily schedule saved successfully',
        data,
      });
    } catch (error) {
      next(error);
    }
  },

  getDailySchedule: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const month = Number(req.query.month) || 4;
      const day = Number(req.query.day) || 1;
      const programId = typeof req.query.programId === 'string' ? req.query.programId : 'garbh_sanskar';
      const data = activityService.getDailySchedule(month, day, programId);
      return res.status(200).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  },

  saveDailySchedule: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { month, day } = req.body;
      if (!month || !day) {
        return res.status(400).json({ success: false, error: 'Month and day are required' });
      }
      const data = await activityService.saveDailySchedule(req.body);
      return res.status(200).json({ success: true, message: 'Daily schedule saved', data });
    } catch (error) {
      next(error);
    }
  },

  getCourseActivities: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const programId = (req.query.programId as string) || 'parenting';
      const data = activityService.getCourseActivities(programId);
      return res.status(200).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  },

  saveCourseActivities: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { programId, activities } = req.body;
      if (!programId || !Array.isArray(activities)) {
        return res.status(400).json({ success: false, error: 'programId and activities array are required' });
      }
      const data = await activityService.saveCourseActivities(programId, activities);
      return res.status(200).json({ success: true, message: 'Course activities saved', data });
    } catch (error) {
      next(error);
    }
  },

  getParentingTrackers: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const phone = req.user?.phone || (req.query.phone as string) || '9366128220';
      const data = activityService.getParentingTrackers(phone);
      return res.status(200).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  },

  saveParentingTrackers: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const phone = req.user?.phone || (req.body.phone as string) || '9366128220';
      const data = await activityService.saveParentingTrackers(phone, req.body);
      return res.status(200).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  },

  getPostNatalTrackers: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const phone = req.user?.phone || (req.query.phone as string) || '9366128220';
      const data = activityService.getPostNatalTrackers(phone);
      return res.status(200).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  },

  savePostNatalTrackers: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const phone = req.user?.phone || (req.body.phone as string) || '9366128220';
      const data = await activityService.savePostNatalTrackers(phone, req.body);
      return res.status(200).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  },

  getProdigyProgress: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const phone = req.user?.phone || (req.query.phone as string) || '9366128220';
      const data = activityService.getProdigyProgress(phone);
      return res.status(200).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  },

  saveProdigyProgress: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const phone = req.user?.phone || (req.body.phone as string) || '9366128220';
      const data = await activityService.saveProdigyProgress(phone, req.body);
      return res.status(200).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  },

  getBalSanskarProgress: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const phone = req.user?.phone || (req.query.phone as string) || '9366128220';
      const data = activityService.getBalSanskarProgress(phone);
      return res.status(200).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  },

  saveBalSanskarProgress: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const phone = req.user?.phone || (req.body.phone as string) || '9366128220';
      const data = await activityService.saveBalSanskarProgress(phone, req.body);
      return res.status(200).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  },

  getCareNotes: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const month = Number(req.query.month) || 4;
      const day = Number(req.query.day) || 1;
      const programId = (req.query.programId as string) || 'garbh_sanskar';
      const data = activityService.getCareNotes(month, day, programId);
      return res.status(200).json({ success: true, data });
    } catch (error) {
      next(error);
    }
  },

  saveCareNotes: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { month, day } = req.body;
      if (!month || !day) {
        return res.status(400).json({ success: false, error: 'Month and day are required' });
      }
      const data = await activityService.saveCareNotes(req.body);
      return res.status(200).json({ success: true, message: 'Care notes saved', data });
    } catch (error) {
      next(error);
    }
  },
};
