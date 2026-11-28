import { Router } from 'express';
import { momController } from './mom.controller';
import { optionalAuthMiddleware } from '../../shared/middlewares/authMiddleware';

const router = Router();

router.post('/kicks', optionalAuthMiddleware, momController.saveKickSession);
router.get('/kicks/stats', optionalAuthMiddleware, momController.getKickStats);
router.get('/kicks', optionalAuthMiddleware, momController.getKickSessions);

router.post('/mood', optionalAuthMiddleware, momController.saveMoodLog);
router.get('/mood', optionalAuthMiddleware, momController.getMoodLogs);

router.post('/samvad', optionalAuthMiddleware, momController.saveSamvadNote);
router.get('/samvad', optionalAuthMiddleware, momController.getSamvadNotes);

router.post('/water', optionalAuthMiddleware, momController.saveWaterLog);
router.get('/water', optionalAuthMiddleware, momController.getWaterLog);

router.post('/weight', optionalAuthMiddleware, momController.saveWeightLog);
router.get('/weight', optionalAuthMiddleware, momController.getWeightLogs);

router.post('/fertility', optionalAuthMiddleware, momController.saveFertilityProfile);
router.get('/fertility', optionalAuthMiddleware, momController.getFertilityProfile);

router.post('/games/score', optionalAuthMiddleware, momController.saveGameScore);
router.get('/games/score', optionalAuthMiddleware, momController.getGameScore);

export default router;

