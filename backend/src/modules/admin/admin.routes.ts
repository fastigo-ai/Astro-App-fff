import { Router } from 'express';
import { adminController } from './admin.controller';
import { supportController } from '../support/support.controller';
import { classesController } from '../classes/classes.controller';
import { coursesController } from '../courses/courses.controller';
import { activityController } from '../activity/activity.controller';
import { beejConsultationsController } from '../consultations/beejConsultations.controller';
import { activityService } from '../activity/activity.service';
import { momService } from '../mom/mom.service';
import {
  KickSessionsCollection,
  MoodLogsCollection,
  SamvadNotesCollection,
  KundliCollection,
  BumpFramesCollection,
  UserJourneysCollection,
  BalSanskarCollection,
  BroadcastNotificationsCollection,
} from '../../shared/db/dbStore';
import { adminRepository } from './admin.repository';
import { normalizePhoneNumber } from '../../shared/utils/dateUtils';
import {
  authMiddleware,
  requireAdmin,
  requireAssignedCourseAccess,
  requireAstrologerOrAdmin,
  requireCourseManager,
  requireDoctorOrAdmin,
  requireStaff,
  requireSuperAdmin,
} from '../../shared/middlewares/authMiddleware';
import { uploadBabyMiddleware } from '../../shared/middlewares/babyUploadMiddleware';
import multer from 'multer';

const router = Router();
const pdfUpload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 15 * 1024 * 1024 } });

// Astrology Consultations (Accessible to Astrologer, Admin & Super Admin)
router.get('/astrology/consultations', authMiddleware, requireAstrologerOrAdmin, adminController.listAstrologyConsultations);
router.put('/astrology/consultations/:id/accept', authMiddleware, requireAstrologerOrAdmin, adminController.acceptAstrologyConsultation);
router.put('/astrology/consultations/:id/decline', authMiddleware, requireAstrologerOrAdmin, adminController.declineAstrologyConsultation);
router.put('/astrology/consultations/:id/zoom', authMiddleware, requireAstrologerOrAdmin, adminController.updateAstrologyZoom);
router.post('/astrology/consultations/:id/pdf', authMiddleware, requireAstrologerOrAdmin, pdfUpload.single('pdf'), adminController.uploadAstrologyPdf);
router.post('/astrology/consultations/:id/chat', authMiddleware, requireAstrologerOrAdmin, adminController.replyAstrologyChat);

// Shared Staff Stats (Accessible to all staff roles: doctor, astrologer, course_master, admin, super_admin)
router.get('/stats', authMiddleware, requireStaff, adminController.getStats);

// Doctor & Admin Clinical / Consultation / Patient Tracking Routes
router.get('/users', authMiddleware, requireDoctorOrAdmin, adminController.getUsers);
router.get('/kicks', authMiddleware, requireDoctorOrAdmin, adminController.listKicks);
router.get('/fertility/users', authMiddleware, requireDoctorOrAdmin, async (req, res, next) => {
  try {
    const search = typeof req.query.search === 'string' ? req.query.search : undefined;
    const data = await momService.listAllFertilityTrackers(search);
    return res.status(200).json({ success: true, count: data.users.length, data: data.users, summary: data.summary });
  } catch (error) {
    next(error);
  }
});
router.get('/daily-progress/users', authMiddleware, requireDoctorOrAdmin, async (req, res, next) => {
  try {
    const search = typeof req.query.search === 'string' ? req.query.search : undefined;
    const courseId = typeof req.query.courseId === 'string' ? req.query.courseId : undefined;
    const data = activityService.listAllDailyProgress(search, courseId);
    return res.status(200).json({ success: true, count: data.users.length, data: data.users, summary: data.summary });
  } catch (error) {
    next(error);
  }
});
router.post('/tools/send-guidance', authMiddleware, requireDoctorOrAdmin, async (req, res, next) => {
  try {
    const { phone, userName, toolType, toolTitle, issueSummary, message } = req.body;
    if (!phone || !message) {
      return res.status(400).json({ success: false, error: 'phone and message are required' });
    }
    const normPhone = normalizePhoneNumber(String(phone)) || String(phone);
    const created = await BroadcastNotificationsCollection.insert({
      id: `guide_${Date.now()}`,
      title: `${toolTitle || toolType || 'Coach'} — Improvement Tip`,
      message: String(message).trim(),
      type: 'tool_guidance',
      targetProgram: 'all',
      targetPhone: normPhone,
      userName: String(userName || 'Mother / User').trim(),
      toolType: String(toolType || 'general').trim(),
      issueSummary: String(issueSummary || '').trim(),
      sentBy: (req as any).user?.phone || 'admin',
    } as any);
    return res.status(201).json({ success: true, data: created });
  } catch (error) {
    next(error);
  }
});
router.get('/tools/guidance-history', authMiddleware, requireDoctorOrAdmin, async (req, res, next) => {
  try {
    const toolType = typeof req.query.toolType === 'string' ? req.query.toolType.trim() : '';
    const phone = typeof req.query.phone === 'string' ? req.query.phone.trim() : '';
    const normPhone = phone ? normalizePhoneNumber(phone) || phone : '';
    let list = BroadcastNotificationsCollection.read()
      .filter((n: any) => !n.is_deleted && n.type === 'tool_guidance')
      .sort((a: any, b: any) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
    if (toolType) list = list.filter((n: any) => n.toolType === toolType);
    if (normPhone) {
      list = list.filter((n: any) => (normalizePhoneNumber(n.targetPhone || '') || n.targetPhone) === normPhone);
    }
    return res.status(200).json({ success: true, count: list.length, data: list });
  } catch (error) {
    next(error);
  }
});
router.get('/support/tickets', authMiddleware, requireDoctorOrAdmin, supportController.adminListTickets);
router.post('/support/tickets/:id/reply', authMiddleware, requireDoctorOrAdmin, supportController.adminReplyTicket);
router.post('/support/tickets/:id/claim', authMiddleware, requireDoctorOrAdmin, supportController.claimTicket);
router.put('/support/tickets/:id/status', authMiddleware, requireDoctorOrAdmin, supportController.adminUpdateStatus);
router.get('/beej-consultations', authMiddleware, requireDoctorOrAdmin, beejConsultationsController.adminGetAll);
router.put('/beej-consultations/plans/:category', authMiddleware, requireDoctorOrAdmin, beejConsultationsController.adminUpdatePlan);
router.post('/beej-consultations/grant', authMiddleware, requireDoctorOrAdmin, beejConsultationsController.adminGrantAccess);
router.put('/beej-consultations/requests/:id', authMiddleware, requireDoctorOrAdmin, beejConsultationsController.adminUpdateRequest);
router.post('/beej-consultations/requests/:id/claim', authMiddleware, requireDoctorOrAdmin, beejConsultationsController.adminClaimRequest);

// Course Master & Admin Course Content Management Routes
router.post('/courses', authMiddleware, requireAdmin, coursesController.adminCreateCourse);
router.put('/courses/:id', authMiddleware, requireCourseManager, requireAssignedCourseAccess, coursesController.adminUpdateCourse);
router.delete('/courses/:id', authMiddleware, requireAdmin, coursesController.adminDeleteCourse);
router.get('/activities/daily', authMiddleware, requireCourseManager, requireAssignedCourseAccess, activityController.getDailySchedule);
router.post('/activities/daily', authMiddleware, requireCourseManager, requireAssignedCourseAccess, activityController.saveDailySchedule);
router.get('/activities/course', authMiddleware, requireCourseManager, requireAssignedCourseAccess, activityController.getCourseActivities);
router.post('/activities/course', authMiddleware, requireCourseManager, requireAssignedCourseAccess, activityController.saveCourseActivities);
router.get('/care-notes', authMiddleware, requireCourseManager, requireAssignedCourseAccess, activityController.getCareNotes);
router.post('/care-notes', authMiddleware, requireCourseManager, requireAssignedCourseAccess, activityController.saveCareNotes);
router.get('/classes', authMiddleware, requireCourseManager, classesController.adminListClasses);
router.post('/classes', authMiddleware, requireCourseManager, requireAssignedCourseAccess, classesController.adminCreateClass);
router.put('/classes/:id', authMiddleware, requireCourseManager, classesController.adminUpdateClass);
router.post('/classes/:id/publish-recording', authMiddleware, requireCourseManager, classesController.adminPublishRecording);
router.delete('/classes/:id', authMiddleware, requireCourseManager, classesController.adminDeleteClass);
router.get('/recorded', authMiddleware, requireCourseManager, classesController.adminListRecorded);
router.post('/recorded', authMiddleware, requireCourseManager, classesController.adminCreateRecorded);
router.put('/recorded/:id', authMiddleware, requireCourseManager, classesController.adminUpdateRecorded);
router.delete('/recorded/:id', authMiddleware, requireCourseManager, classesController.adminDeleteRecorded);
router.get('/courses/:id/lessons', authMiddleware, requireCourseManager, requireAssignedCourseAccess, coursesController.adminListLessons);
router.post('/courses/:id/lessons', authMiddleware, requireCourseManager, requireAssignedCourseAccess, coursesController.adminCreateLesson);
router.put('/courses/:id/lessons/:lessonId', authMiddleware, requireCourseManager, requireAssignedCourseAccess, coursesController.adminUpdateLesson);
router.delete('/courses/:id/lessons/:lessonId', authMiddleware, requireCourseManager, requireAssignedCourseAccess, coursesController.adminDeleteLesson);

// Protect ALL remaining admin routes with authMiddleware and requireAdmin by default
router.use(authMiddleware, requireAdmin);

// Staff Management (Admins & Super Admins)
router.get('/staff', adminController.listStaff);
router.post('/staff/create', adminController.createStaff);

// Super-admin exclusive: 3-Tier Role Management (Assign / Promote / Demote)
router.post('/roles/assign', requireSuperAdmin, adminController.assignRole);

// Super-admin exclusive: Manual Subscription Grant & Revoke
router.post('/users/grant', requireSuperAdmin, adminController.grantUser);
router.post('/users/revoke', requireSuperAdmin, adminController.revokeUser);

// Payments (Admins & Super Admins)
router.get('/payments', adminController.getPayments);

router.get('/tools/:toolType/analytics', async (req, res, next) => {
  try {
    const toolType = String(req.params.toolType || '').trim();
    const search = typeof req.query.search === 'string' ? req.query.search.trim().toLowerCase() : '';
    const allUsers = adminRepository.getAllUsers().filter((u: any) => !u.is_deleted);
    const findUser = (phone?: string) => {
      const norm = normalizePhoneNumber(phone || '') || phone || '';
      return allUsers.find((u: any) => (normalizePhoneNumber(u.phone) || u.phone) === norm) as any;
    };

    let items: any[] = [];
    let summary: Record<string, any> = {};

    if (toolType === 'kick_counter') {
      const kicks = KickSessionsCollection.read()
        .filter((k: any) => !k.is_deleted)
        .sort((a: any, b: any) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
      items = kicks.map((k: any) => {
        const u = findUser(k.phone);
        const lowMovementAlert = Number(k.totalKicks || 0) < 10;
        return {
          ...k,
          userName: u?.name || 'Mother / User',
          alertFlag: lowMovementAlert ? 'Low Movement (< 10 kicks)' : null,
        };
      });
      summary = {
        totalSessions: items.length,
        completedTen: items.filter((i) => i.totalKicks >= 10).length,
        lowMovementAlerts: items.filter((i) => i.alertFlag).length,
      };
    } else if (toolType === 'mood_calming') {
      const moods = MoodLogsCollection.read()
        .filter((m: any) => !m.is_deleted)
        .sort((a: any, b: any) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
      items = moods.map((m: any) => ({ ...m, userName: findUser(m.phone)?.name || 'Mother / User' }));
      summary = { totalCheckIns: items.length };
    } else if (toolType === 'garbh_samvad') {
      const notes = SamvadNotesCollection.read()
        .filter((n: any) => !n.is_deleted)
        .sort((a: any, b: any) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
      items = notes.map((n: any) => ({ ...n, userName: findUser(n.phone)?.name || 'Mother / User' }));
      summary = { totalNotes: items.length };
    } else if (toolType === 'baby_bump') {
      const frames = BumpFramesCollection.read().filter((f: any) => !f.is_deleted);
      items = frames;
      summary = { totalFrames: items.length };
    } else if (toolType === 'kundali' || toolType === 'astrology_pdf') {
      const kundlis = KundliCollection.read()
        .filter((k: any) => !k.is_deleted)
        .sort((a: any, b: any) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
      items = kundlis.map((k: any) => ({ ...k, userName: k.name || findUser(k.phone)?.name || 'User' }));
      summary = { totalRequests: items.length };
    } else if (
      ['baby_weight', 'baby_sleep', 'feeding_tracker', 'vaccination_tracker', 'recovery_tracker', 'mothers_diary', 'moment_capture'].includes(toolType)
    ) {
      const journeys = UserJourneysCollection.read().filter((j: any) => !j.is_deleted && j.postNatalTrackers) as any[];
      for (const j of journeys) {
        const u = findUser(j.phone);
        const pn = j.postNatalTrackers || {};
        const keyMap: Record<string, string> = {
          baby_weight: 'weightLogs',
          baby_sleep: 'sleepLogs',
          feeding_tracker: 'feedingLogs',
          vaccination_tracker: 'vaccinations',
          recovery_tracker: 'recoveryLogs',
          mothers_diary: 'diaryNotes',
          moment_capture: 'moments',
        };
        const arr = Array.isArray(pn[keyMap[toolType]]) ? pn[keyMap[toolType]] : [];
        for (const entry of arr) {
          items.push({ ...entry, phone: j.phone, userName: u?.name || 'Post-Natal Mother' });
        }
      }
      summary = { totalLogs: items.length, activeMothers: journeys.length };
    } else if (['progress_tracker', 'discipline_tracker', 'dev_videos', 'slab_selector', 'kit_option', 'vedic_knowledge', 'iq_activities'].includes(toolType)) {
      const journeys = UserJourneysCollection.read().filter((j: any) => !j.is_deleted) as any[];
      const balList = BalSanskarCollection.read().filter((b: any) => !b.is_deleted) as any[];
      for (const j of journeys) {
        const u = findUser(j.phone);
        if (toolType === 'progress_tracker' || toolType === 'discipline_tracker') {
          const stars = j.meraSitaraStars || j.parentingProgress?.stars || 0;
          if (stars > 0 || j.parentingProgress) {
            items.push({
              id: j.phone,
              phone: j.phone,
              userName: u?.name || 'Parent',
              stars,
              completedModules: j.parentingProgress?.completedModules || [],
              updatedAt: j.updatedAt,
            });
          }
        } else if (j.prodigyProgress && ['dev_videos', 'slab_selector', 'kit_option'].includes(toolType)) {
          items.push({
            id: j.phone,
            phone: j.phone,
            userName: u?.name || 'Parent',
            ...j.prodigyProgress,
          });
        }
      }
      if (['vedic_knowledge', 'iq_activities'].includes(toolType)) {
        for (const b of balList) {
          items.push({ ...b, userName: findUser(b.phone)?.name || 'Parent / Child' });
        }
      }
      summary = { totalRecords: items.length };
    }

    if (search) {
      items = items.filter((it) => JSON.stringify(it).toLowerCase().includes(search));
    }

    return res.status(200).json({ success: true, toolType, count: items.length, summary, data: items });
  } catch (error) {
    next(error);
  }
});

// Coupons
router.get('/coupons', adminController.getCoupons);
router.post('/coupons', adminController.createCoupon);
router.delete('/coupons/:id', adminController.deleteCoupon);
router.post('/coupons/verify', adminController.verifyCoupon);

// Physical Kit Dispatches
router.get('/dispatches', adminController.getDispatches);
router.post('/dispatches', adminController.createDispatch);
router.put('/dispatches/:id', adminController.updateDispatch);

// Broadcast Notifications
router.get('/broadcasts', adminController.getBroadcasts);
router.post('/broadcasts', adminController.createBroadcast);

// Delivered Babies Showcase (Admin CRUD)
router.get('/delivered-babies', adminController.getDeliveredBabies);
router.post('/delivered-babies', uploadBabyMiddleware, adminController.createDeliveredBaby);
router.delete('/delivered-babies/:id', adminController.deleteDeliveredBaby);

export default router;

