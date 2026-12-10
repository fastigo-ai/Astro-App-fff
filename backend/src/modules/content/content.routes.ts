import { Router, Request, Response, NextFunction } from 'express';
import path from 'path';
import fs from 'fs';
import multer from 'multer';
import {
  StoriesCollection,
  AudioTracksCollection,
  SafetyItemsCollection,
  RemediesCollection,
  BumpFramesCollection,
  JsonCollection,
  IStoryRecord,
  IAudioTrackRecord,
  ISafetyItemRecord,
  IRemedyRecord,
  IBumpFrameRecord,
} from '../../shared/db/dbStore';
import { authMiddleware, requireAdmin } from '../../shared/middlewares/authMiddleware';

interface IDignitaryRecord {
  id: string;
  _id?: string;
  title: string;
  name: string;
  photoUrl?: string;
  bgColor?: string;
  is_deleted?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

interface IProfessorRecord {
  id: string;
  _id?: string;
  name: string;
  role: string;
  highlights: string[];
  photoUrl?: string;
  videoUrl?: string;
  is_deleted?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

const DignitariesCollection = new JsonCollection<IDignitaryRecord>('dignitaries');
const ProfessorsCollection = new JsonCollection<IProfessorRecord>('professors');

const SEED_DIGNITARIES: IDignitaryRecord[] = [
  {
    id: 'dig_1',
    title: 'Hon. Prime Minister',
    name: 'Shri. Narendra Modi',
    photoUrl: '',
    bgColor: '#F0FBFC',
  },
  {
    id: 'dig_2',
    title: 'Hon. RSS Chief',
    name: 'Shri. Mohan Bhagwat',
    photoUrl: '',
    bgColor: '#FFF9F0',
  },
];

const SEED_PROFESSORS: IProfessorRecord[] = [
  {
    id: 'prof_shashi',
    name: 'Dr. Shashi Kumar Dwivedi',
    role: 'Astrologer',
    highlights: [
      '• Vedic Jyotish & Garbh Kundali Specialist',
      '• Nakshatra, Muhurat & Santan Yog Guidance',
      '• Mentor to thousands of Parents & Expectant Mothers',
    ],
    photoUrl: '/uploads/experts/dr_shashi.jpg',
    videoUrl: '',
  },
  {
    id: 'prof_anjali',
    name: 'Dr. Anjali Dwivedi',
    role: 'Yoga and lifestyle expert',
    highlights: [
      '• Prenatal & Post-Natal Yoga and Lifestyle Expert',
      '• Garbh Samvad, Pranayama & Mindful Parenting',
      '• Holistic Wellness Mentor for Mothers & Families',
    ],
    photoUrl: '/uploads/experts/dr_anjali.jpg',
    videoUrl: '',
  },
];

const mediaStorage = multer.diskStorage({
  destination: (req, _file, cb) => {
    const folder = req.path.includes('dignitaries') ? 'dignitaries' : 'experts';
    const dest = path.join(__dirname, `../../../public/uploads/${folder}`);
    if (!fs.existsSync(dest)) fs.mkdirSync(dest, { recursive: true });
    cb(null, dest);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname) || '.jpg';
    cb(null, `${Date.now()}_${Math.random().toString(36).slice(2, 7)}${ext}`);
  },
});

const uploadMedia = multer({
  storage: mediaStorage,
  limits: { fileSize: 10 * 1024 * 1024 },
});

const SEED_STORIES: IStoryRecord[] = [
  {
    id: 's1',
    title: 'Jamvant or shri krishna ke bich yuddha',
    titleHi: 'जाम्बवान और श्रीकृष्ण के बीच युद्ध',
    category: 'krishna',
    categoryLabel: 'Shri Krishna Leela',
    categoryLabelHi: 'श्रीकृष्ण लीला',
    badge: 'NEW',
    badgeHi: 'नया',
    imageUrl: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?w=500&auto=format&fit=crop&q=80',
    readTime: '4 min read',
    shortDesc: 'The sacred epic duel for the divine Syamantaka Mani, showcasing patience, righteousness, and humility.',
    shortDescHi: 'स्यमंतक मणि का उद्धार, जाम्बवान का प्रभु पहचानना और श्रीकृष्ण का अलौकिक धैर्य व धर्मपालन।',
    fullStory:
      'When false allegations arose regarding the Syamantaka jewel, Lord Krishna embarked on a quest of truth into the deep caves of King Jamvant. The great duel continued for 28 days with supreme martial valor and mutual respect. Finally, King Jamvant realized that the warrior facing him was none other than his beloved Lord Rama reincarnated. Filled with devotion, he offered the sacred jewel and gave his daughter Jamvanti in marriage to Krishna. This story teaches unwavering pursuit of truth and honor.',
    fullStoryHi:
      'जब स्यमंतक मणि को लेकर झूठा आरोप लगा, तो श्रीकृष्ण ने सत्य की खोज के लिए जाम्बवान की गुफा में प्रवेश किया। दोनों के बीच 28 दिनों तक निरंतर महायुद्ध चला। अंततः जाम्बवान को आभास हुआ कि उनके सामने साक्षात उनके आराध्य प्रभु श्रीराम ही श्रीकृष्ण के रूप में विद्यमान हैं। उन्होंने अश्रुपूरित नेत्रों से मणि और अपनी पुत्री जाम्बवती को श्रीकृष्ण को समर्पित किया। यह कथा सिखाती है कि सत्य और धैर्य से हर बाधा को जीता जा सकता है।',
    sanskarMoral: 'Instills truthfulness, justice, composure under false blame, and supreme valor in the womb.',
    sanskarMoralHi: 'शिशु में सत्यनिष्ठा, धैर्य, न्यायप्रियता और निडर स्वभाव का बीजारोपण करता है।',
    babyBrainBenefit: 'Listening to rhythmic narration of epic battles stimulates the fetal frontotemporal cognitive network.',
    babyBrainBenefitHi: 'माँ की भावपूर्ण स्वर-ध्वनि शिशु के मस्तिष्क में एकाग्रता और शब्दावली के न्यूरॉन्स को सक्रिय करती है।',
  },
  {
    id: 's2',
    title: 'Bhim ko kese mila ek hazar hathiyo ka bal',
    titleHi: 'भीम को कैसे मिला दस हजार हाथियों का बल',
    category: 'shaurya',
    categoryLabel: 'Mahabharata & Bravery',
    categoryLabelHi: 'महाभारत व शौर्य',
    imageUrl: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=500&auto=format&fit=crop&q=80',
    readTime: '3 min read',
    shortDesc: 'How young Bheem survived the venomous waters and received the divine rasayana of 10,000 elephants in Naglok.',
    shortDescHi: 'नागलोक में नागराज वासुकी द्वारा भीम को दस हजार हाथियों का दिव्य अमृत बल प्रदान करने का प्रसंग।',
    fullStory:
      'During childhood, when conspirators poisoned young Bheem and threw him into the depths of the Ganga, the divine snakes bit away the mortal venom. Nagraj Vasuki recognized Bheem as his great-grandson and offered him eight sacred vessels of divine nectar. Each vessel conferred the physical strength of a thousand elephants. Bheem absorbed the holy rasayana and returned back to his mother Kunti stronger than ever.',
    fullStoryHi:
      'बाल्यावस्था में जब दुर्योधन ने भीम को विषैली खीर खिलाकर गंगा में बहा दिया, तो जल में नागों ने विष को सोख लिया। नागलोक पहुंचने पर नागराज वासुकी ने अपने वंशज भीम को पहचानकर आठ घड़े दिव्य अमृत रस पिलाया। प्रत्येक घड़े से एक सहस्र हाथियों का बल मिलता था। भीम पूर्ण स्वस्थ व अपराजेय शक्ति से संपन्न होकर माता कुंती के पास लौटे।',
    sanskarMoral: 'Unshakable resilience, inner vital force (Ojas), and divine maternal protection against all adversities.',
    sanskarMoralHi: 'शिशु में अजेय आत्मबल, शारीरिक ओजस्विता और कठिन परिस्थितियों में कभी न टूटने का संस्कार।',
    babyBrainBenefit: 'Inspiring heroic themes foster strong fetal heartbeat rhythm and robust neuro-cardiac resilience.',
    babyBrainBenefitHi: 'वीर रस की कथाएं माँ के शरीर में उत्साहजनक हार्मोन्स का स्राव करती हैं जो शिशु के हृदय को दृढ़ बनाती हैं।',
  },
];

const SEED_AUDIOS: IAudioTrackRecord[] = [
  {
    id: 'a1',
    title: 'Raag Yaman & 432Hz Fetal Calm',
    titleHi: 'राग यमन व 432Hz शांति नाद',
    category: 'raagas',
    categoryLabel: '432Hz Raagas',
    categoryLabelHi: 'राग संगीत',
    badge: 'POPULAR',
    badgeHi: 'लोकप्रिय',
    imageUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=500&auto=format&fit=crop&q=80',
    duration: '15 mins',
    frequency: '432Hz Healing Frequency',
    shortDesc: 'Evening harmonic raaga that slows fetal heart rate variability into deep peaceful rhythm.',
    shortDescHi: 'शाम का मधुर शास्त्रीय राग जो शिशु की धड़कन को शांत और विश्रामपूर्ण लय प्रदान करता है।',
    fullDesc:
      'Raag Yaman is revered in Indian classical music for evoking profound serenity and divine bliss. Tuned to 432Hz—the natural harmonic frequency of nature—this track pacifies maternal cortisol and gently stimulates the developing auditory cortex of the fetus.',
    fullDescHi:
      'राग यमन भारतीय शास्त्रीय संगीत का अत्यंत शांत राग है। 432Hz की प्राकृतिक आवृत्ति पर निर्मित यह नाद माँ के तनाव को शून्य करता है और गर्भस्थ शिशु की श्रवण तंत्रिकाओं को शांति और सुरक्षा का अनुभव कराता है।',
    fetalBenefit: 'Promotes alpha brain waves and stabilizes fetal heart rate during maternal rest.',
    fetalBenefitHi: 'माँ के मन में शांति उत्पन्न कर शिशु में अल्फा तरंगों का संचार करता है।',
    instrument: 'Bansuri (Flute) & Tanpura',
    instrumentHi: 'बांसुरी व तानपुरा',
  },
  {
    id: 'a2',
    title: 'Gayatri Mahamantra & Vedic Sunrise',
    titleHi: 'गायत्री महामंत्र व वैदिक प्रभात',
    category: 'mantras',
    categoryLabel: 'Vedic Mantras',
    categoryLabelHi: 'वैदिक मंत्र',
    badge: 'MUST LISTEN',
    badgeHi: 'अनिवार्य',
    imageUrl: 'https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?w=500&auto=format&fit=crop&q=80',
    duration: '12 mins',
    frequency: '528Hz DNA Resonance',
    shortDesc: '24 sacred Vedic acoustic syllables that awaken pure intelligence and vital life force (Prana).',
    shortDescHi: '24 पावन वैदिक अक्षरों की पावन ध्वनि जो शिशु की प्रज्ञा और प्राण ऊर्जा को जागृत करती है।',
    fullDesc:
      'Chanted in authentic Vedic metre, each syllable of the Gayatri Mantra produces distinct acoustic resonance points along the human endocrine system, delivering pure positive vibrations directly through the amniotic fluid to the unborn child.',
    fullDescHi:
      'वैदिक छंद में उच्चारित गायत्री मंत्र का प्रत्येक अक्षर माता के अंतःस्रावी तंत्र में दिव्य कंपन उत्पन्न करता है, जो गर्भ जल के माध्यम से शिशु तक पहुंचकर उसे तेजस्विता प्रदान करता है।',
    fetalBenefit: 'Cultivates high intellect (Dhee Shakti) and spiritual tranquility in fetal memory.',
    fetalBenefitHi: 'शिशु की स्मरण शक्ति और सात्विक बुद्धि (धी-शक्ति) को पोषित करता है।',
    instrument: 'Vedic Chanting & Temple Bells',
    instrumentHi: 'वैदिक स्वर व मंदिर की घंटियां',
  },
];

const SEED_SAFETY: ISafetyItemRecord[] = [
  {
    id: '1',
    name: 'Papaya (Ripe / Yellow)',
    hindiName: 'पका हुआ पपीता',
    category: 'food',
    status: 'safe',
    trimesterNote: 'Safe in all trimesters in moderation',
    explanation: 'Fully ripe yellow papaya is rich in vitamin C, beta-carotene, and dietary fiber that aids digestion. It does not cause uterine spasms.',
    ayurvedicView: 'पका पपीता पाचक व मधुर होता है, पर सीमित मात्रा में ही सेवन करें।',
  },
  {
    id: '2',
    name: 'Papaya (Raw / Green / Unripe)',
    hindiName: 'कच्चा पपीता',
    category: 'food',
    status: 'avoid',
    trimesterNote: 'Strictly avoid in Trimesters 1, 2, and 3',
    explanation: 'Contains concentrated latex and papain enzymes that act as prostaglandins and oxytocin, triggering premature uterine contractions.',
    ayurvedicView: 'कच्चा पपीता गर्भाशय संकोचक और उष्ण वीर्य होता है, गर्भावस्था में वर्जित है।',
  },
  {
    id: '3',
    name: 'Saffron (Kesar Milk)',
    hindiName: 'केसर युक्त दूध',
    category: 'herbs',
    status: 'safe',
    trimesterNote: 'Recommended from 4th month onward (Trimester 2 & 3)',
    explanation: '1-2 pure saffron strands soaked in warm milk aids digestion, elevates maternal mood, regulates blood pressure, and calms anxiety.',
    ayurvedicView: 'केसर सात्विक व मन को प्रसन्न करने वाला है। अत्यधिक मात्रा न लें, केवल 1-2 रेशे पर्याप्त हैं।',
  },
  {
    id: '4',
    name: 'Pineapple (Ananas)',
    hindiName: 'अनानास',
    category: 'food',
    status: 'caution',
    trimesterNote: 'Avoid large quantities in Trimester 1; safe in small portions later',
    explanation: 'Contains bromelain, an enzyme that can theoretically soften the cervix when consumed in massive quantities. A few fresh slices are harmless.',
    ayurvedicView: 'प्रथम तिमाही में अनानास से बचें, बाद में कभी-कभार थोड़ी मात्रा ले सकते हैं।',
  },
  {
    id: '5',
    name: 'Paracetamol (Crocin / Calpol)',
    hindiName: 'पैरासिटामोल',
    category: 'medicine',
    status: 'safe',
    trimesterNote: 'First-line recommended pain/fever reliever across all trimesters',
    explanation: 'Considered the safest antipyretic and mild analgesic in pregnancy when taken at normal prescribed doses (500mg-650mg). Always verify with your doctor.',
    ayurvedicView: 'बुखार होने पर पहले गिलोय या तुलसी का काढ़ा व चिकित्सक का परामर्श लें।',
  },
];

const SEED_REMEDIES: IRemedyRecord[] = [
  {
    id: '1',
    category: 'nausea',
    title: 'Lemon, Roasted Cumin & Rock Salt Water',
    hindiTitle: 'नींबू, भुना जीरा व सेंधा नमक जल',
    symptom: 'Morning sickness, metallic taste & sudden vomiting sensation',
    ingredients: [
      '1 glass of lukewarm water',
      'Juice of half fresh lemon',
      '1/4 tsp roasted jeera (cumin) powder',
      'A pinch of Sendha Namak (rock salt)',
    ],
    preparation: [
      'Warm one glass of drinking water until comfortably lukewarm.',
      'Squeeze half a fresh lemon and add freshly roasted cumin powder.',
      'Add a pinch of rock salt and stir gently.',
      'Sip slowly using a teaspoon rather than gulping.',
    ],
    dosage: 'Drink first thing upon waking or whenever nausea strikes.',
    precautions: 'Do not stay on an empty stomach; nibble on 2-3 roasted almonds afterwards.',
  },
  {
    id: '2',
    category: 'acidity',
    title: 'Fennel (Saunf) & Rock Sugar Cooling Nectar',
    hindiTitle: 'सौंफ व मिश्री का शीतल अर्क',
    symptom: 'Severe chest burning, sour burps & throat burning',
    ingredients: [
      '1 tbsp organic green saunf (fennel seeds)',
      '1 tsp crushed Dhaga Mishri (unrefined rock sugar)',
      '1 glass boiled & cooled water',
      'Optional: 2 fresh mint (pudina) leaves',
    ],
    preparation: [
      'Lightly crush fennel seeds and soak in 1 glass of water for 2 hours (or overnight).',
      'Strain the fragrant cooling water into a glass.',
      'Add crushed rock sugar and stir until dissolved.',
      'Sip slowly 30 minutes after major meals.',
    ],
    dosage: '1 glass after lunch and dinner.',
    precautions: 'Avoid lying flat immediately after eating; walk gently for 100 paces.',
  },
];

const router = Router();

router.get('/stories', async (req: Request, res: Response, next: NextFunction) => {
  try {
    let items = StoriesCollection.read().filter(s => !s.is_deleted);
    if (items.length === 0) {
      for (const s of SEED_STORIES) await StoriesCollection.insert(s);
      items = StoriesCollection.read().filter(s => !s.is_deleted);
    }
    const category = req.query.category as string | undefined;
    if (category && category !== 'all') {
      items = items.filter(s => s.category === category);
    }
    const programId = req.query.programId as string | undefined;
    if (programId && programId !== 'all') {
      const matched = items.filter((s: any) =>
        s.programId === programId ||
        (Array.isArray(s.programIds) && s.programIds.includes(programId))
      );
      if (matched.length > 0) items = matched;
    }
    return res.status(200).json({ success: true, data: items });
  } catch (error) {
    next(error);
  }
});

router.post('/stories', authMiddleware, requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.body.title) return res.status(400).json({ success: false, error: 'Title is required' });
    const created = await StoriesCollection.insert({
      id: `s_${Date.now()}`,
      ...req.body,
    });
    return res.status(201).json({ success: true, data: created });
  } catch (error) {
    next(error);
  }
});

router.put('/stories/:id', authMiddleware, requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const updated = await StoriesCollection.update(String(req.params.id), req.body);
    if (!updated) return res.status(404).json({ success: false, error: 'Story not found' });
    return res.status(200).json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
});

router.delete('/stories/:id', authMiddleware, requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const deleted = await StoriesCollection.softDelete({ id: String(req.params.id) });
    if (!deleted) return res.status(404).json({ success: false, error: 'Story not found' });
    return res.status(200).json({ success: true, message: 'Story deleted' });
  } catch (error) {
    next(error);
  }
});

router.get('/audios', async (req: Request, res: Response, next: NextFunction) => {
  try {
    let items = AudioTracksCollection.read().filter(a => !a.is_deleted);
    if (items.length === 0) {
      for (const a of SEED_AUDIOS) await AudioTracksCollection.insert(a);
      items = AudioTracksCollection.read().filter(a => !a.is_deleted);
    }
    const category = req.query.category as string | undefined;
    if (category && category !== 'all') {
      items = items.filter(a => a.category === category);
    }
    const programId = req.query.programId as string | undefined;
    if (programId && programId !== 'all') {
      const matched = items.filter((a: any) =>
        a.programId === programId ||
        (Array.isArray(a.programIds) && a.programIds.includes(programId))
      );
      if (matched.length > 0) items = matched;
    }
    return res.status(200).json({ success: true, data: items });
  } catch (error) {
    next(error);
  }
});

router.post('/audios', authMiddleware, requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.body.title) return res.status(400).json({ success: false, error: 'Title is required' });
    const created = await AudioTracksCollection.insert({
      id: `a_${Date.now()}`,
      ...req.body,
    });
    return res.status(201).json({ success: true, data: created });
  } catch (error) {
    next(error);
  }
});

router.put('/audios/:id', authMiddleware, requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const updated = await AudioTracksCollection.update(String(req.params.id), req.body);
    if (!updated) return res.status(404).json({ success: false, error: 'Audio track not found' });
    return res.status(200).json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
});

router.delete('/audios/:id', authMiddleware, requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const deleted = await AudioTracksCollection.softDelete({ id: String(req.params.id) });
    if (!deleted) return res.status(404).json({ success: false, error: 'Audio track not found' });
    return res.status(200).json({ success: true, message: 'Audio track deleted' });
  } catch (error) {
    next(error);
  }
});

router.get('/safety', async (req: Request, res: Response, next: NextFunction) => {
  try {
    let items = SafetyItemsCollection.read().filter(i => !i.is_deleted);
    if (items.length === 0) {
      for (const item of SEED_SAFETY) await SafetyItemsCollection.insert(item);
      items = SafetyItemsCollection.read().filter(i => !i.is_deleted);
    }
    const category = req.query.category as string | undefined;
    const q = (req.query.q as string | undefined)?.trim().toLowerCase();
    if (category && category !== 'all') {
      items = items.filter(i => i.category === category);
    }
    if (q) {
      items = items.filter(
        i =>
          i.name.toLowerCase().includes(q) ||
          (i.hindiName && i.hindiName.toLowerCase().includes(q)) ||
          i.explanation.toLowerCase().includes(q)
      );
    }
    return res.status(200).json({ success: true, data: items });
  } catch (error) {
    next(error);
  }
});

router.post('/safety', authMiddleware, requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.body.name) return res.status(400).json({ success: false, error: 'Name is required' });
    const created = await SafetyItemsCollection.insert({
      id: `safe_${Date.now()}`,
      ...req.body,
    });
    return res.status(201).json({ success: true, data: created });
  } catch (error) {
    next(error);
  }
});

router.put('/safety/:id', authMiddleware, requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const updated = await SafetyItemsCollection.update(String(req.params.id), req.body);
    if (!updated) return res.status(404).json({ success: false, error: 'Safety item not found' });
    return res.status(200).json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
});

router.delete('/safety/:id', authMiddleware, requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const deleted = await SafetyItemsCollection.softDelete({ id: String(req.params.id) });
    if (!deleted) return res.status(404).json({ success: false, error: 'Safety item not found' });
    return res.status(200).json({ success: true, message: 'Safety item deleted' });
  } catch (error) {
    next(error);
  }
});

router.get('/remedies', async (req: Request, res: Response, next: NextFunction) => {
  try {
    let items = RemediesCollection.read().filter(r => !r.is_deleted);
    if (items.length === 0) {
      for (const r of SEED_REMEDIES) await RemediesCollection.insert(r);
      items = RemediesCollection.read().filter(r => !r.is_deleted);
    }
    const category = req.query.category as string | undefined;
    if (category && category !== 'all') {
      items = items.filter(r => r.category === category);
    }
    return res.status(200).json({ success: true, data: items });
  } catch (error) {
    next(error);
  }
});

router.post('/remedies', authMiddleware, requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.body.title) return res.status(400).json({ success: false, error: 'Title is required' });
    const created = await RemediesCollection.insert({
      id: `rem_${Date.now()}`,
      ...req.body,
    });
    return res.status(201).json({ success: true, data: created });
  } catch (error) {
    next(error);
  }
});

router.put('/remedies/:id', authMiddleware, requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const updated = await RemediesCollection.update(String(req.params.id), req.body);
    if (!updated) return res.status(404).json({ success: false, error: 'Remedy not found' });
    return res.status(200).json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
});

router.delete('/remedies/:id', authMiddleware, requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const deleted = await RemediesCollection.softDelete({ id: String(req.params.id) });
    if (!deleted) return res.status(404).json({ success: false, error: 'Remedy not found' });
    return res.status(200).json({ success: true, message: 'Remedy deleted' });
  } catch (error) {
    next(error);
  }
});

const SEED_BUMP_FRAMES: IBumpFrameRecord[] = [
  { id: 'w4', week: 4, name: 'Week 4 • Poppy Seed', emoji: '🌱', sizeLabel: 'Poppy Seed', accentColor: '#EC4899', bgTint: '#FDF2F8', borderColor: '#F472B6', borderRadius: 16 },
  { id: 'w6', week: 6, name: 'Week 6 • Sweet Pea', emoji: '🫛', sizeLabel: 'Sweet Pea', accentColor: '#10B981', bgTint: '#ECFDF5', borderColor: '#34D399', borderRadius: 20 },
  { id: 'w8', week: 8, name: 'Week 8 • Raspberry', emoji: '🫐', sizeLabel: 'Raspberry', accentColor: '#8B5CF6', bgTint: '#F5F3FF', borderColor: '#A78BFA', borderRadius: 18 },
  { id: 'w10', week: 10, name: 'Week 10 • Strawberry', emoji: '🍓', sizeLabel: 'Strawberry', accentColor: '#E11D48', bgTint: '#FFF1F2', borderColor: '#FB7185', borderRadius: 22 },
  { id: 'w12', week: 12, name: 'Week 12 • Lime', emoji: '🍋', sizeLabel: 'Lime', accentColor: '#65A30D', bgTint: '#F7FEE7', borderColor: '#A3E635', borderRadius: 16 },
  { id: 'w14', week: 14, name: 'Week 14 • Peach', emoji: '🍑', sizeLabel: 'Peach', accentColor: '#EA580C', bgTint: '#FFF7ED', borderColor: '#FB923C', borderRadius: 24 },
  { id: 'w16', week: 16, name: 'Week 16 • Avocado', emoji: '🥑', sizeLabel: 'Avocado', accentColor: '#059669', bgTint: '#ECFDF5', borderColor: '#10B981', borderRadius: 18 },
  { id: 'w18', week: 18, name: 'Week 18 • Pomegranate', emoji: '🍎', sizeLabel: 'Pomegranate', accentColor: '#DC2626', bgTint: '#FEF2F2', borderColor: '#F87171', borderRadius: 20 },
  { id: 'w20', week: 20, name: 'Week 20 • Mango', emoji: '🥭', sizeLabel: 'Mango (Halfway!)', accentColor: '#D97706', bgTint: '#FFFBEB', borderColor: '#FBBF24', borderRadius: 22 },
  { id: 'w24', week: 24, name: 'Week 24 • Corn', emoji: '🌽', sizeLabel: 'Ear of Corn', accentColor: '#CA8A04', bgTint: '#FEFCE8', borderColor: '#FACC15', borderRadius: 24 },
  { id: 'w28', week: 28, name: 'Week 28 • Eggplant', emoji: '🍆', sizeLabel: 'Eggplant (Tri 3!)', accentColor: '#7C3AED', bgTint: '#FAF5FF', borderColor: '#C084FC', borderRadius: 22 },
  { id: 'w32', week: 32, name: 'Week 32 • Coconut', emoji: '🥥', sizeLabel: 'Coconut', accentColor: '#B45309', bgTint: '#FFFBEB', borderColor: '#F59E0B', borderRadius: 24 },
  { id: 'w36', week: 36, name: 'Week 36 • Honeydew', emoji: '🍈', sizeLabel: 'Honeydew Melon', accentColor: '#16A34A', bgTint: '#F0FDF4', borderColor: '#4ADE80', borderRadius: 22 },
  { id: 'w40', week: 40, name: 'Week 40 • Watermelon', emoji: '🍉', sizeLabel: 'Ready for Baby!', accentColor: '#BE185D', bgTint: '#FFF1F2', borderColor: '#F43F5E', borderRadius: 26 },
];

router.get('/bump-frames', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    let items = BumpFramesCollection.read().filter(f => !f.is_deleted);
    if (items.length === 0) {
      for (const frame of SEED_BUMP_FRAMES) await BumpFramesCollection.insert(frame);
      items = BumpFramesCollection.read().filter(f => !f.is_deleted);
    }
    return res.status(200).json({ success: true, data: items });
  } catch (error) {
    next(error);
  }
});

router.post('/bump-frames', authMiddleware, requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.body.name) return res.status(400).json({ success: false, error: 'Frame name is required' });
    const created = await BumpFramesCollection.insert({
      id: req.body.id || `frame_${Date.now()}`,
      ...req.body,
      week: req.body.week ? Number(req.body.week) : undefined,
      borderRadius: req.body.borderRadius ? Number(req.body.borderRadius) : 18,
    });
    return res.status(201).json({ success: true, data: created });
  } catch (error) {
    next(error);
  }
});

router.put('/bump-frames/:id', authMiddleware, requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const updated = await BumpFramesCollection.update(String(req.params.id), {
      ...req.body,
      ...(req.body.week !== undefined ? { week: Number(req.body.week) } : {}),
      ...(req.body.borderRadius !== undefined ? { borderRadius: Number(req.body.borderRadius) } : {}),
    });
    if (!updated) return res.status(404).json({ success: false, error: 'Bump frame not found' });
    return res.status(200).json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
});

router.delete('/bump-frames/:id', authMiddleware, requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const deleted = await BumpFramesCollection.softDelete({ id: String(req.params.id) });
    if (!deleted) return res.status(404).json({ success: false, error: 'Bump frame not found' });
    return res.status(200).json({ success: true, message: 'Bump frame deleted' });
  } catch (error) {
    next(error);
  }
});

// ==================== DIGNITARIES ====================
router.get('/dignitaries', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    let items = DignitariesCollection.read().filter((d) => !d.is_deleted);
    if (items.length === 0) {
      for (const d of SEED_DIGNITARIES) await DignitariesCollection.insert(d);
      items = DignitariesCollection.read().filter((d) => !d.is_deleted);
    }
    return res.status(200).json({ success: true, data: items });
  } catch (error) {
    next(error);
  }
});

router.post('/dignitaries', authMiddleware, requireAdmin, uploadMedia.single('photo'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.body.name) return res.status(400).json({ success: false, error: 'Dignitary name is required' });
    const uploadedUrl = req.file ? `/uploads/dignitaries/${req.file.filename}` : (req.body.photoUrl || '');
    const created = await DignitariesCollection.insert({
      id: `dig_${Date.now()}`,
      title: req.body.title || 'Hon. Dignitary',
      name: req.body.name,
      photoUrl: uploadedUrl,
      bgColor: req.body.bgColor || '#F0FBFC',
    });
    return res.status(201).json({ success: true, data: created });
  } catch (error) {
    next(error);
  }
});

router.put('/dignitaries/:id', authMiddleware, requireAdmin, uploadMedia.single('photo'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const patch: Partial<IDignitaryRecord> = {
      ...(req.body.title !== undefined ? { title: req.body.title } : {}),
      ...(req.body.name !== undefined ? { name: req.body.name } : {}),
      ...(req.body.bgColor !== undefined ? { bgColor: req.body.bgColor } : {}),
      ...(req.body.photoUrl !== undefined ? { photoUrl: req.body.photoUrl } : {}),
    };
    if (req.file) {
      patch.photoUrl = `/uploads/dignitaries/${req.file.filename}`;
    }
    const updated = await DignitariesCollection.update(String(req.params.id), patch);
    if (!updated) return res.status(404).json({ success: false, error: 'Dignitary not found' });
    return res.status(200).json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
});

router.delete('/dignitaries/:id', authMiddleware, requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const deleted = await DignitariesCollection.softDelete({ id: String(req.params.id) });
    if (!deleted) return res.status(404).json({ success: false, error: 'Dignitary not found' });
    return res.status(200).json({ success: true, message: 'Dignitary deleted' });
  } catch (error) {
    next(error);
  }
});

// ==================== PROFESSORS / EXPERTS ====================
router.get('/professors', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    let items = ProfessorsCollection.read().filter((p) => !p.is_deleted);
    if (items.length === 0) {
      for (const p of SEED_PROFESSORS) await ProfessorsCollection.insert(p);
      items = ProfessorsCollection.read().filter((p) => !p.is_deleted);
    }
    return res.status(200).json({ success: true, data: items });
  } catch (error) {
    next(error);
  }
});

router.post('/professors', authMiddleware, requireAdmin, uploadMedia.single('photo'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.body.name) return res.status(400).json({ success: false, error: 'Professor name is required' });
    const uploadedUrl = req.file ? `/uploads/experts/${req.file.filename}` : (req.body.photoUrl || '');
    const rawHighlights = req.body.highlights;
    const highlights = Array.isArray(rawHighlights)
      ? rawHighlights
      : typeof rawHighlights === 'string' && rawHighlights.trim()
      ? rawHighlights.split('\n').map((s: string) => s.trim()).filter(Boolean)
      : [];
    const created = await ProfessorsCollection.insert({
      id: `prof_${Date.now()}`,
      name: req.body.name,
      role: req.body.role || 'Expert',
      highlights,
      photoUrl: uploadedUrl,
      videoUrl: req.body.videoUrl || '',
    });
    return res.status(201).json({ success: true, data: created });
  } catch (error) {
    next(error);
  }
});

router.put('/professors/:id', authMiddleware, requireAdmin, uploadMedia.single('photo'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const patch: Partial<IProfessorRecord> = {
      ...(req.body.name !== undefined ? { name: req.body.name } : {}),
      ...(req.body.role !== undefined ? { role: req.body.role } : {}),
      ...(req.body.videoUrl !== undefined ? { videoUrl: req.body.videoUrl } : {}),
      ...(req.body.photoUrl !== undefined ? { photoUrl: req.body.photoUrl } : {}),
    };
    if (req.body.highlights !== undefined) {
      patch.highlights = Array.isArray(req.body.highlights)
        ? req.body.highlights
        : String(req.body.highlights).split('\n').map((s) => s.trim()).filter(Boolean);
    }
    if (req.file) {
      patch.photoUrl = `/uploads/experts/${req.file.filename}`;
    }
    const updated = await ProfessorsCollection.update(String(req.params.id), patch);
    if (!updated) return res.status(404).json({ success: false, error: 'Professor not found' });
    return res.status(200).json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
});

router.delete('/professors/:id', authMiddleware, requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const deleted = await ProfessorsCollection.softDelete({ id: String(req.params.id) });
    if (!deleted) return res.status(404).json({ success: false, error: 'Professor not found' });
    return res.status(200).json({ success: true, message: 'Professor deleted' });
  } catch (error) {
    next(error);
  }
});

export default router;
