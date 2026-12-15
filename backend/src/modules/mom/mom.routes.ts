import { Router, Request, Response, NextFunction } from 'express';
import path from 'path';
import fs from 'fs';
import multer from 'multer';
import { momController } from './mom.controller';
import { optionalAuthMiddleware } from '../../shared/middlewares/authMiddleware';
import { cloudinaryMediaStorage } from '../../shared/services/cloudinary.service';

const isCloudinaryConfigured = () =>
  Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );

const mediaDir = path.join(process.cwd(), 'uploads', 'media');
if (!fs.existsSync(mediaDir)) {
  fs.mkdirSync(mediaDir, { recursive: true });
}

const localAudioStorage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, mediaDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname) || '.m4a';
    cb(null, `samvad_${Date.now()}${ext}`);
  },
});

const uploadSamvadAudio = multer({
  storage: isCloudinaryConfigured() ? cloudinaryMediaStorage : localAudioStorage,
  limits: { fileSize: 25 * 1024 * 1024 },
});

const router = Router();

router.post('/kicks', optionalAuthMiddleware, momController.saveKickSession);
router.get('/kicks/stats', optionalAuthMiddleware, momController.getKickStats);
router.get('/kicks', optionalAuthMiddleware, momController.getKickSessions);

router.post('/mood', optionalAuthMiddleware, momController.saveMoodLog);
router.get('/mood', optionalAuthMiddleware, momController.getMoodLogs);

router.post('/samvad', optionalAuthMiddleware, momController.saveSamvadNote);
router.get('/samvad', optionalAuthMiddleware, momController.getSamvadNotes);
router.post('/samvad/audio', optionalAuthMiddleware, uploadSamvadAudio.single('file'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, error: 'No audio file provided' });
    }
    const cloudFile = req.file as Express.Multer.File & { url?: string };
    const url = cloudFile.url || `/uploads/media/${req.file.filename}`;
    return res.status(200).json({ success: true, url });
  } catch (error) {
    next(error);
  }
});

router.post('/water', optionalAuthMiddleware, momController.saveWaterLog);
router.get('/water', optionalAuthMiddleware, momController.getWaterLog);

router.post('/weight', optionalAuthMiddleware, momController.saveWeightLog);
router.get('/weight', optionalAuthMiddleware, momController.getWeightLogs);

router.post('/fertility', optionalAuthMiddleware, momController.saveFertilityProfile);
router.post('/fertility/log', optionalAuthMiddleware, momController.saveFertilityDailyLog);
router.get('/fertility', optionalAuthMiddleware, momController.getFertilityProfile);

router.post('/games/score', optionalAuthMiddleware, momController.saveGameScore);
router.get('/games/score', optionalAuthMiddleware, momController.getGameScore);

export default router;

