import { Router } from 'express';
import { activityController } from './activity.controller';

const router = Router();

router.get('/daily', activityController.getDailyJourney);
router.post('/complete', activityController.markDayComplete);
router.post('/:id/complete', activityController.toggleActivityComplete);
router.get('/schedule', activityController.getDailySchedule);
router.post('/schedule', activityController.saveDailySchedule);
router.get('/care-notes', activityController.getCareNotes);
router.post('/care-notes', activityController.saveCareNotes);
router.get('/parenting/trackers', activityController.getParentingTrackers);
router.post('/parenting/trackers', activityController.saveParentingTrackers);
router.get('/post-natal/trackers', activityController.getPostNatalTrackers);
router.post('/post-natal/trackers', activityController.savePostNatalTrackers);
router.get('/prodigy/progress', activityController.getProdigyProgress);
router.post('/prodigy/progress', activityController.saveProdigyProgress);
router.get('/bal-sanskar/progress', activityController.getBalSanskarProgress);
router.post('/bal-sanskar/progress', activityController.saveBalSanskarProgress);
router.get('/:id', activityController.getActivityDetail);
router.post('/', activityController.adminCreateActivity);

export default router;

