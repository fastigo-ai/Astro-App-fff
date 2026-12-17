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
  FaqsCollection,
  JsonCollection,
  IStoryRecord,
  IAudioTrackRecord,
  ISafetyItemRecord,
  IRemedyRecord,
  IBumpFrameRecord,
  IFaqRecord,
} from '../../shared/db/dbStore';
import { authMiddleware, requireAdmin, requireCourseManager } from '../../shared/middlewares/authMiddleware';
import { cloudinaryMediaStorage } from '../../shared/services/cloudinary.service';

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

interface IShlokaRecord {
  id: string;
  _id?: string;
  title: string;
  shlokaText: string;
  meaningEn: string;
  meaningHi?: string;
  audioUrlHi?: string;
  audioUrlEn?: string;
  duration?: string;
  is_deleted?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

const ShlokasCollection = new JsonCollection<IShlokaRecord>('shlokas');

interface ISamvadRecord {
  id: string;
  _id?: string;
  courseId?: string;
  category: string;
  categoryLabelEn: string;
  categoryLabelHi: string;
  iconName?: string;
  titleEn: string;
  titleHi: string;
  guideEn: string;
  guideHi: string;
  scriptEn: string;
  scriptHi: string;
  sanskritVerse?: string;
  audioUrlHi?: string;
  audioUrlEn?: string;
  is_deleted?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

const SamvadCollection = new JsonCollection<ISamvadRecord>('samvad_scripts');

interface IDoctorSchoolRecord {
  id: string;
  _id?: string;
  courseId?: string;
  category: string;
  categoryLabelEn: string;
  categoryLabelHi: string;
  titleEn: string;
  titleHi: string;
  doctorName: string;
  doctorRole: string;
  duration: string;
  summaryEn: string;
  summaryHi: string;
  keyTakeawaysEn: string;
  keyTakeawaysHi: string;
  videoUrl?: string;
  audioUrl?: string;
  thumbnailUrl?: string;
  is_deleted?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

const DoctorSchoolCollection = new JsonCollection<IDoctorSchoolRecord>('doctor_school');

const SEED_DOCTOR_SCHOOL: IDoctorSchoolRecord[] = [
  {
    id: 'ds_trimester_nutrition',
    courseId: 'garbh_sanskar',
    category: 'nutrition',
    categoryLabelEn: 'Nutrition & Blood',
    categoryLabelHi: 'पोषण व स्वास्थ्य',
    titleEn: 'Iron, Folate & Calcium Timing During Pregnancy',
    titleHi: 'गर्भावस्था में आयरन, फोलिक एसिड और कैल्शियम का सही समय',
    doctorName: 'Dr. Meera Deshmukh (MD, OB-GYN)',
    doctorRole: 'Senior Obstetrician • 18+ Yrs Exp',
    duration: '8 min clinical lesson',
    summaryEn: 'Never take Iron and Calcium together—Calcium blocks Iron absorption. Take Iron with Vitamin C (lemon/amla water) in the morning, and Calcium after dinner.',
    summaryHi: 'आयरन और कैल्शियम कभी एक साथ न लें क्योंकि कैल्शियम आयरन के अवशोषण को रोकता है। सुबह आयरन (नींबू/आंवला के साथ) और रात को कैल्शियम लें।',
    keyTakeawaysEn: '• Separate Iron and Calcium by at least 2 hours\n• Pair Iron with Vitamin C for 3x better absorption\n• Hydrate 2.5–3L daily to prevent constipation',
    keyTakeawaysHi: '• आयरन और कैल्शियम में कम से कम 2 घंटे का अंतर रखें\n• बेहतर अवशोषण के लिए विटामिन सी के साथ आयरन लें\n• कब्ज से बचने के लिए रोज़ 2.5–3 लीटर पानी पिएं',
    videoUrl: '',
    audioUrl: '',
    thumbnailUrl: '',
  },
  {
    id: 'ds_fetal_brain',
    courseId: 'garbh_sanskar',
    category: 'neuroscience',
    categoryLabelEn: 'Fetal Brain Science',
    categoryLabelHi: 'शिशु मस्तिष्क विज्ञान',
    titleEn: 'How Maternal Cortisol & Sound Shape Fetal Neurons',
    titleHi: 'माँ का तनाव और मधुर ध्वनि शिशु के मस्तिष्क को कैसे आकार देते हैं',
    doctorName: 'Dr. Anjali Dwivedi',
    doctorRole: 'Prenatal Yoga & Lifestyle Specialist',
    duration: '10 min clinical lesson',
    summaryEn: 'From Week 20, auditory pathways mature rapidly. Slow 4-4-4 breathing lowers maternal cortisol, allowing calm neural myelination in the baby.',
    summaryHi: '20वें सप्ताह से शिशु की सुनने की क्षमता तेज़ी से विकसित होती है। धीमा 4-4-4 प्राणायाम कोर्टिसोल घटाकर शिशु के मस्तिष्क विकास को शांत व सशक्त बनाता है।',
    keyTakeawaysEn: '• Practice 5 mins of 4-4-4 Pranayama twice daily\n• Talk and sing softly at fixed times so baby recognizes rhythm\n• Avoid loud jarring noises near the abdomen',
    keyTakeawaysHi: '• दिन में दो बार 5 मिनट 4-4-4 प्राणायाम करें\n• तय समय पर शिशु से मधुर संवाद करें\n• पेट के पास तेज़ व कर्कश आवाज़ से बचें',
    videoUrl: '',
    audioUrl: '',
    thumbnailUrl: '',
  },
  {
    id: 'ds_labor_prep',
    courseId: 'garbh_sanskar',
    category: 'delivery',
    categoryLabelEn: 'Labor & Delivery',
    categoryLabelHi: 'प्रसव की तैयारी',
    titleEn: 'Recognizing True Labor vs Braxton Hicks & Pelvic Floor Prep',
    titleHi: 'असली प्रसव पीड़ा की पहचान और पेल्विक फ्लोर की तैयारी',
    doctorName: 'Dr. Kavita Nair (MS, OB-GYN)',
    doctorRole: 'Maternal-Fetal Specialist',
    duration: '12 min clinical lesson',
    summaryEn: 'True contractions come at regular, shortening intervals (5-1-1 rule) and intensify when walking, whereas Braxton Hicks ease with rest and hydration.',
    summaryHi: 'असली प्रसव संकुचन नियमित अंतराल पर आते हैं और चलने पर बढ़ते हैं, जबकि नकली दर्द (Braxton Hicks) आराम व पानी पीने से शांत हो जाता है।',
    keyTakeawaysEn: '• Follow the 5-1-1 rule: contractions 5 mins apart, 1 min long, for 1 hour\n• Daily gentle butterfly & pelvic tilts improve fetal positioning\n• Keep hospital bag & medical file ready by Week 35',
    keyTakeawaysHi: '• 5-1-1 नियम याद रखें: हर 5 मिनट में 1 मिनट का संकुचन 1 घंटे तक\n• रोज़ाना हल्का तितली आसन प्रसव में मदद करता है\n• 35वें सप्ताह तक हॉस्पिटल बैग तैयार रखें',
    videoUrl: '',
    audioUrl: '',
    thumbnailUrl: '',
  },
  {
    id: 'ds_parenting_milestones',
    courseId: 'parenting_0_3',
    category: 'pediatrics',
    categoryLabelEn: 'Pediatric Milestones',
    categoryLabelHi: 'शिशु विकास चरण',
    titleEn: '0–3 Years Brain Synapses, Tummy Time & Red Flags',
    titleHi: '0–3 वर्ष मस्तिष्क विकास, टमी टाइम और ज़रूरी संकेत',
    doctorName: 'Dr. Rohan Kulkarni (MD Pediatrics)',
    doctorRole: 'Senior Pediatrician & Neuro-Dev',
    duration: '9 min clinical lesson',
    summaryEn: '80% of brain volume develops by age 3. Responsive serve-and-return talk, zero screens under 2 years, and daily tummy time build core motor and speech circuits.',
    summaryHi: '3 वर्ष की आयु तक 80% मस्तिष्क विकसित हो जाता है। शिशु से आँख मिलाकर बात करना, 2 वर्ष तक स्क्रीन से दूरी और रोज़ टमी टाइम बेहद ज़रूरी है।',
    keyTakeawaysEn: '• Zero passive screens under 24 months\n• Narrate daily actions to boost vocabulary 2x\n• Consult pediatrician if eye contact or babbling lags by 9 months',
    keyTakeawaysHi: '• 2 साल तक मोबाइल/टीवी स्क्रीन बिल्कुल न दें\n• शिशु के सामने बोलकर हर काम बताएं\n• 9 महीने तक आँख न मिलाने पर डॉक्टर से सलाह लें',
    videoUrl: '',
    audioUrl: '',
    thumbnailUrl: '',
  },
  {
    id: 'ds_beej_preconception',
    courseId: 'beej_sanskar',
    category: 'preconception',
    categoryLabelEn: 'Preconception Care',
    categoryLabelHi: 'गर्भधारण पूर्व देखभाल',
    titleEn: '90-Day Egg & Sperm Quality Optimization Before Conception',
    titleHi: 'गर्भधारण से 90 दिन पहले शारीरिक व मानसिक शुद्धिकरण',
    doctorName: 'Dr. Meera Deshmukh (MD, OB-GYN)',
    doctorRole: 'Fertility & Preconception Advisor',
    duration: '11 min clinical lesson',
    summaryEn: 'Both egg maturation and spermogenesis take ~90 days. Folic acid, CoQ10-rich whole foods, deep sleep, and stress detox directly uplift embryo vitality.',
    summaryHi: 'अंडाणु व शुक्राणु के पूर्ण निर्माण में लगभग 90 दिन लगते हैं। फोलिक एसिड, संतुलित आहार, गहरी नींद और तनाव मुक्ति स्वस्थ गर्भ की नींव रखते हैं।',
    keyTakeawaysEn: '• Start 400mcg Folate 3 months before trying to conceive\n• Maintain stable thyroid, vitamin D & B12 levels\n• Both partners avoid smoking, alcohol & late-night screens',
    keyTakeawaysHi: '• गर्भधारण से 3 महीने पहले फोलिक एसिड शुरू करें\n• थायरॉइड, विटामिन D और B12 की जांच कराएं\n• दोनों साथी धूम्रपान व देर रात जागने से बचें',
    videoUrl: '',
    audioUrl: '',
    thumbnailUrl: '',
  },
];

interface IMamaGuideRecord {
  id: string;
  _id?: string;
  courseId?: string;
  category: string;
  categoryLabelEn: string;
  categoryLabelHi: string;
  titleEn: string;
  titleHi: string;
  subtitleEn: string;
  subtitleHi: string;
  badgeText?: string;
  contentEn: string;
  contentHi: string;
  checklistEn?: string;
  checklistHi?: string;
  is_deleted?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

const MamaGuideCollection = new JsonCollection<IMamaGuideRecord>('mama_guide');

interface IRecipeRecord {
  id: string;
  _id?: string;
  courseId?: string;
  linkedCourses?: string[];
  category: string;
  categoryLabelEn: string;
  categoryLabelHi: string;
  titleEn: string;
  titleHi: string;
  prepTime: string;
  benefitEn: string;
  benefitHi: string;
  ingredientsEn: string;
  ingredientsHi: string;
  stepsEn: string;
  stepsHi: string;
  photoUrl?: string;
  isFeatured?: boolean;
  dayNumber?: number;
  is_deleted?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

const RecipesCollection = new JsonCollection<IRecipeRecord>('recipes');

const SEED_RECIPES: IRecipeRecord[] = [
  {
    id: 'rec_shatavari_milk',
    courseId: 'beej_sanskar',
    category: 'hormonal',
    categoryLabelEn: 'Hormonal Balance',
    categoryLabelHi: 'हार्मोन संतुलन',
    titleEn: 'Shatavari, Saffron & Almond Ojas Milk',
    titleHi: 'शतावरी, केसर व बादाम ओजस दूध',
    prepTime: '10 mins',
    benefitEn: 'Nourishes reproductive tissues (Shukra Dhatu), balances estrogen, and calms the nervous system before sleep.',
    benefitHi: 'प्रजनन धातुओं को पोषण देता है, हार्मोन संतुलित करता है और गहरी नींद में सहायक है।',
    ingredientsEn: '• 1 cup warm A2 cow milk\n• 1/2 tsp organic Shatavari powder\n• 3–4 strands Kashmiri Saffron\n• 4 soaked & peeled almonds (crushed)\n• 1/2 tsp cardamom & jaggery to taste',
    ingredientsHi: '• 1 कप गुनगुना देसी गाय का दूध\n• 1/2 चम्मच शतावरी चूर्ण\n• 3–4 केसर के रेशे\n• 4 भीगे व छिले बादाम\n• 1/2 चम्मच इलायची व स्वादानुसार गुड़',
    stepsEn: '1. Gently simmer A2 milk with saffron strands for 3 minutes.\n2. Stir in crushed soaked almonds and cardamom.\n3. Let cool slightly, mix Shatavari powder and drink warm at bedtime.',
    stepsHi: '1. केसर के साथ दूध को 3 मिनट धीमी आंच पर उबालें।\n2. कुटे हुए बादाम व इलायची मिलाएं।\n3. हल्का गुनगुना होने पर शतावरी मिलाकर रात को पिएं।',
    photoUrl: '',
    isFeatured: true,
    dayNumber: 1,
  },
  {
    id: 'rec_pomegranate_beet',
    courseId: 'beej_sanskar',
    category: 'implantation',
    categoryLabelEn: 'Uterine Lining',
    categoryLabelHi: 'गर्भाशय पोषण',
    titleEn: 'Pomegranate, Beetroot & Amla Blood-Builder Elixir',
    titleHi: 'अनार, चुकंदर व आंवला रक्तवर्धक रस',
    prepTime: '8 mins',
    benefitEn: 'Boosts nitric oxide and uterine blood flow to support healthy endometrial thickness during implantation.',
    benefitHi: 'गर्भाशय में रक्त प्रवाह और एंडोमेट्रियल स्वास्थ्य को बेहतर बनाता है।',
    ingredientsEn: '• 1 cup fresh pomegranate seeds\n• 1/2 small peeled beetroot\n• 1/2 fresh amla (Indian gooseberry)\n• Pinch of rock salt & roasted cumin',
    ingredientsHi: '• 1 कप ताज़ा अनार के दाने\n• 1/2 छोटा चुकंदर\n• 1/2 ताज़ा आंवला\n• चुटकी भर सेंधा नमक व भुना जीरा',
    stepsEn: '1. Blend pomegranate, beetroot, and amla with 1/2 cup water.\n2. Strain gently and add rock salt + cumin.\n3. Consume fresh mid-morning 3–4 times a week.',
    stepsHi: '1. अनार, चुकंदर व आंवला को थोड़े पानी के साथ पीस लें।\n2. छानकर सेंधा नमक व जीरा मिलाएं।\n3. सुबह नाश्ते के बाद सप्ताह में 3–4 बार लें।',
    photoUrl: '',
    isFeatured: true,
    dayNumber: 2,
  },
  {
    id: 'rec_moong_ghee',
    courseId: 'beej_sanskar',
    category: 'detox',
    categoryLabelEn: 'Beej Shuddhi Detox',
    categoryLabelHi: 'बीज शुद्धि आहार',
    titleEn: 'Satvik Yellow Moong & A2 Ghee Khichdi',
    titleHi: 'सात्विक मूंग दाल व देसी घी खिचड़ी',
    prepTime: '20 mins',
    benefitEn: 'Light, easy-to-digest Ayurvedic detox meal that clears Ama (toxins) and restores gut Agni.',
    benefitHi: 'पाचन अग्नि को प्रबल कर शरीर से विषाक्त तत्व (आम) बाहर निकालता है।',
    ingredientsEn: '• 1/2 cup split yellow moong dal\n• 1/4 cup aged rice\n• 1 tbsp pure A2 desi ghee\n• Cumin, turmeric, ginger & fresh coriander',
    ingredientsHi: '• 1/2 कप पीली मूंग दाल\n• 1/4 कप पुराना चावल\n• 1 बड़ा चम्मच देसी गाय का घी\n• जीरा, हल्दी, अदरक व हरा धनिया',
    stepsEn: '1. Wash and soak moong dal & rice for 20 minutes.\n2. Temper cumin, ginger & turmeric in A2 ghee.\n3. Pressure cook with 3 cups water for 2–3 whistles and serve warm.',
    stepsHi: '1. दाल व चावल को 20 मिनट भिगोएं।\n2. घी में जीरा, अदरक व हल्दी का तड़का लगाएं।\n3. 3 कप पानी डालकर 2–3 सीटी में पकाएं और गरम परोसें।',
    photoUrl: '',
    isFeatured: false,
    dayNumber: 3,
  },
  {
    id: 'rec_ashwagandha_dates',
    courseId: 'beej_sanskar',
    category: 'vitality',
    categoryLabelEn: 'Couple Ojas & Vitality',
    categoryLabelHi: 'दंपत्ति ओजस शक्ति',
    titleEn: 'Medjool Dates, Fig & Walnut Energy Bites',
    titleHi: 'खजूर, अंजीर व अखरोट ओजस लड्डू',
    prepTime: '12 mins',
    benefitEn: 'Rich in plant iron, zinc, and omega-3 fatty acids to support egg & sperm quality for both partners.',
    benefitHi: 'आयरन, जिंक व ओमेगा-3 से भरपूर जो दोनों जीवनसाथी की प्रजनन ऊर्जा बढ़ाता है।',
    ingredientsEn: '• 6 soft seedless dates\n• 3 soaked dried figs (Anjeer)\n• 5 walnuts & 1 tbsp pumpkin seeds\n• 1 tsp A2 cow ghee & cardamom',
    ingredientsHi: '• 6 नरम खजूर\n• 3 भीगे अंजीर\n• 5 अखरोट व 1 चम्मच कद्दू के बीज\n• 1 चम्मच देसी घी व इलायची',
    stepsEn: '1. Lightly roast walnuts and pumpkin seeds in A2 ghee.\n2. Blend soaked figs and dates into a smooth paste.\n3. Mix with chopped nuts and roll into small laddoos.',
    stepsHi: '1. अखरोट व कद्दू के बीज को घी में हल्का भून लें।\n2. खजूर व अंजीर को पीसकर पेस्ट बनाएं।\n3. मेवे मिलाकर छोटे लड्डू बनाएं।',
    photoUrl: '',
    isFeatured: false,
    dayNumber: 4,
  },
  {
    id: 'rec_coconut_fennel',
    courseId: 'beej_sanskar',
    category: 'cooling',
    categoryLabelEn: 'Pitta Cooling',
    categoryLabelHi: 'पित्त शमन पेय',
    titleEn: 'Tender Coconut, Fennel & Rose Petal Sherbet',
    titleHi: 'नारियल, सौंफ व गुलाब शीतल पेय',
    prepTime: '5 mins',
    benefitEn: 'Pacifies excess Pitta heat in the pelvic region and keeps cervical hydration balanced.',
    benefitHi: 'शरीर की अतिरिक्त गर्मी को शांत कर गर्भधारण के अनुकूल वातावरण बनाता है।',
    ingredientsEn: '• 1 glass fresh tender coconut water\n• 1 tsp overnight-soaked fennel water\n• 1 tsp organic gulkand (rose petal preserve)\n• 2 soaked sabja (sweet basil) seeds',
    ingredientsHi: '• 1 गिलास ताज़ा नारियल पानी\n• 1 चम्मच रात भर भीगी सौंफ का पानी\n• 1 चम्मच गुलकंद\n• 2 चुटकी भीगे सब्जा बीज',
    stepsEn: '1. Strain soaked fennel water into fresh coconut water.\n2. Stir in gulkand and soaked sabja seeds.\n3. Drink fresh at mid-day.',
    stepsHi: '1. नारियल पानी में सौंफ का पानी मिलाएं।\n2. गुलकंद व भीगे सब्जा बीज डालकर चलाएं।\n3. दोपहर के समय ताज़ा पिएं।',
    photoUrl: '',
    isFeatured: false,
    dayNumber: 5,
  },
  {
    id: 'rec_sesame_jaggery',
    courseId: 'beej_sanskar',
    category: 'hormonal',
    categoryLabelEn: 'Follicular Support',
    categoryLabelHi: 'अंडाशय पोषण',
    titleEn: 'Black Sesame, Flax & Jaggery Follicular Chikki',
    titleHi: 'काले तिल, अलसी व गुड़ की चिक्की',
    prepTime: '15 mins',
    benefitEn: 'Provides natural lignans, calcium, and healthy fats ideal for days 1–14 of the menstrual cycle.',
    benefitHi: 'मासिक चक्र के पहले 14 दिनों में प्राकृतिक कैल्शियम व हार्मोन संतुलन देता है।',
    ingredientsEn: '• 2 tbsp roasted black sesame seeds\n• 1 tbsp freshly ground flaxseeds\n• 2 tbsp organic palm jaggery\n• 1/2 tsp dry ginger powder',
    ingredientsHi: '• 2 चम्मच भुने काले तिल\n• 1 चम्मच पिसी अलसी\n• 2 चम्मच देसी गुड़\n• 1/2 चम्मच सोंठ पाउडर',
    stepsEn: '1. Melt jaggery with 1 tbsp water to soft-ball stage.\n2. Fold in roasted sesame, flaxseed, and dry ginger.\n3. Flatten on a greased plate and cut into squares.',
    stepsHi: '1. गुड़ को थोड़े पानी के साथ पिघलाएं।\n2. भुने तिल, अलसी व सोंठ मिलाएं।\n3. थाली में फैलाकर चौकोर टुकड़ों में काट लें।',
    photoUrl: '',
    isFeatured: false,
    dayNumber: 6,
  },
  {
    id: 'rec_moringa_soup',
    courseId: 'beej_sanskar',
    category: 'detox',
    categoryLabelEn: 'Folate & Iron Rich',
    categoryLabelHi: 'फोलिक व आयरन सूप',
    titleEn: 'Warm Drumstick (Moringa) & Spinach Folate Soup',
    titleHi: 'सहजन व पालक फोलिक एसिड सूप',
    prepTime: '18 mins',
    benefitEn: 'Natural plant-based folate, iron, and antioxidants to prepare the body prior to conception.',
    benefitHi: 'गर्भधारण से पूर्व प्राकृतिक फोलिक एसिड और हीमोग्लोबिन बढ़ाने वाला सूप।',
    ingredientsEn: '• 1 cup chopped drumstick pods or moringa leaves\n• 1 cup fresh baby spinach\n• 1/2 tsp cumin & black pepper\n• 1 tsp A2 cow ghee',
    ingredientsHi: '• 1 कप सहजन की फली या पत्ते\n• 1 कप ताज़ा पालक\n• 1/2 चम्मच जीरा व काली मिर्च\n• 1 चम्मच देसी घी',
    stepsEn: '1. Steam drumstick pods and spinach with 2 cups water for 8 minutes.\n2. Blend smooth and strain if using pods.\n3. Temper with ghee, cumin, and black pepper; serve warm.',
    stepsHi: '1. सहजन व पालक को 2 कप पानी में 8 मिनट उबालें।\n2. पीसकर छान लें।\n3. घी व जीरे का तड़का लगाकर गरम परोसें।',
    photoUrl: '',
    isFeatured: false,
    dayNumber: 7,
  },
  {
    id: 'rec_ghee_raisins',
    courseId: 'beej_sanskar',
    category: 'implantation',
    categoryLabelEn: 'Morning Ojas Ritual',
    categoryLabelHi: 'प्रातः ओजस आहार',
    titleEn: 'Overnight Soaked Black Raisins & Saffron Water',
    titleHi: 'भीगी काली मुनक्का व केसर जल',
    prepTime: '5 mins',
    benefitEn: 'Supports gentle morning bowel detox, iron absorption, and hormone regularity.',
    benefitHi: 'सुबह की पाचन शुद्धि, आयरन अवशोषण व हार्मोनल नियमितता में सहायक।',
    ingredientsEn: '• 8–10 organic black raisins (Munakka)\n• 2 strands Kashmiri saffron\n• 1/2 cup warm water',
    ingredientsHi: '• 8–10 काली मुनक्का\n• 2 केसर के रेशे\n• 1/2 कप गुनगुना पानी',
    stepsEn: '1. Soak washed black raisins and saffron in 1/2 cup water overnight.\n2. Chew the raisins thoroughly and drink the saffron water first thing in the morning.',
    stepsHi: '1. रात को मुनक्का और केसर को आधे कप पानी में भिगो दें।\n2. सुबह खाली पेट मुनक्का चबाकर केसर का पानी पिएं।',
    photoUrl: '',
    isFeatured: false,
    dayNumber: 8,
  },
];

interface IConceptionPoseRecord {
  id: string;
  _id?: string;
  courseId?: string;
  category: string;
  categoryLabelEn: string;
  categoryLabelHi: string;
  titleEn: string;
  titleHi: string;
  duration: string;
  bestPhaseEn: string;
  bestPhaseHi: string;
  benefitEn: string;
  benefitHi: string;
  stepsEn: string;
  stepsHi: string;
  precautionsEn?: string;
  precautionsHi?: string;
  photoUrl?: string;
  videoUrl?: string;
  is_deleted?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

const ConceptionPosesCollection = new JsonCollection<IConceptionPoseRecord>('conception_poses');

const SEED_CONCEPTION_POSES: IConceptionPoseRecord[] = [
  {
    id: 'pose_baddha_konasana',
    courseId: 'beej_sanskar',
    category: 'pelvic',
    categoryLabelEn: 'Pelvic Flow',
    categoryLabelHi: 'पेल्विक रक्त प्रवाह',
    titleEn: 'Baddha Konasana (Butterfly Pose)',
    titleHi: 'बद्ध कोणासन (तितली आसन)',
    duration: '5 mins',
    bestPhaseEn: 'Follicular & Ovulation Phase',
    bestPhaseHi: 'फॉलिक्युलर व ओव्यूलेशन चरण',
    benefitEn: 'Increases fresh blood circulation to the ovaries, uterus, and pelvic floor while relieving inner-thigh tension.',
    benefitHi: 'अंडाशय और गर्भाशय में रक्त संचार बढ़ाता है तथा पेल्विक तनाव कम करता है।',
    stepsEn: '1. Sit tall with legs extended.\n2. Bring soles of feet together and draw heels comfortably close to pelvis.\n3. Flap knees gently like butterfly wings for 2–3 minutes with slow nasal breathing.',
    stepsHi: '1. रीढ़ सीधी रखकर बैठें।\n2. दोनों पैरों के तलवों को आपस में मिलाएं और एड़ियों को पास लाएं।\n3. गहरी सांस लेते हुए घुटनों को तितली के पंखों की तरह धीरे-धीरे हिलाएं।',
    precautionsEn: 'Avoid forcing knees down if you have knee or groin pain; place cushions under thighs for support.',
    precautionsHi: 'घुटनों में दर्द हो तो ज़ोर न लगाएं, जांघों के नीचे तकिया रखें।',
    photoUrl: '',
    videoUrl: '',
  },
  {
    id: 'pose_viparita_karani',
    courseId: 'beej_sanskar',
    category: 'relaxation',
    categoryLabelEn: 'Hormonal Calm',
    categoryLabelHi: 'हार्मोन शांति',
    titleEn: 'Viparita Karani (Legs-Up-the-Wall Pose)',
    titleHi: 'विपरीत करणी (दीवार के सहारे पैर ऊपर)',
    duration: '8 mins',
    bestPhaseEn: 'All Phases (Especially Post-Ovulation)',
    bestPhaseHi: 'सभी चरण (विशेषकर ओव्यूलेशन के बाद)',
    benefitEn: 'Calms the parasympathetic nervous system, reduces cortisol, and gently pools oxygenated blood in the pelvic basin.',
    benefitHi: 'तनाव हार्मोन (कोर्टिसोल) घटाता है और श्रोणि क्षेत्र में ऑक्सीजन युक्त रक्त प्रवाह बढ़ाता है।',
    stepsEn: '1. Sit sideways next to a wall and swing legs gently up the wall as you lie back.\n2. Rest arms out to sides with palms facing up.\n3. Close eyes and breathe slowly for 5–8 minutes.',
    stepsHi: '1. दीवार के पास बैठकर पीठ के बल लेटें और पैरों को दीवार पर ऊपर टिकाएं।\n2. दोनों हाथ बगल में खुले रखें।\n3. आंखें बंद कर 5–8 मिनट शांत श्वास लें।',
    precautionsEn: 'Avoid during heavy menstrual flow days.',
    precautionsHi: 'मासिक धर्म के भारी दिनों में न करें।',
    photoUrl: '',
    videoUrl: '',
  },
  {
    id: 'pose_nadi_shodhana',
    courseId: 'beej_sanskar',
    category: 'pranayama',
    categoryLabelEn: 'Pranayama & Kumbhaka',
    categoryLabelHi: 'प्राणायाम व कुंभक',
    titleEn: 'Nadi Shodhana & Gentle Kumbhaka Breath',
    titleHi: 'नाड़ी शोधन प्राणायाम व सहज कुंभक',
    duration: '7 mins',
    bestPhaseEn: 'Daily Morning & Evening',
    bestPhaseHi: 'रोज़ सुबह व शाम',
    benefitEn: 'Balances Ida and Pingala energy channels, harmonizes pituitary-ovarian axis, and deepens emotional calm for couples.',
    benefitHi: 'इड़ा व पिंगला नाड़ी को संतुलित कर हार्मोनल अक्ष और मानसिक शांति को सशक्त बनाता है।',
    stepsEn: '1. Close right nostril with thumb, inhale slowly through left nostril (4 counts).\n2. Hold gently without strain (2–4 counts), then exhale through right nostril (6 counts).\n3. Repeat 9–12 cycles silently.',
    stepsHi: '1. दाहिना नाक बंद कर बाएं से 4 गिनती में सांस लें।\n2. बिना दबाव 2–4 गिनती रोकें, फिर दाएं से 6 गिनती में छोड़ें।\n3. यह क्रम 9–12 बार दोहराएं।',
    precautionsEn: 'Do not hold breath forcefully; keep retention completely effortless.',
    precautionsHi: 'सांस को ज़बरदस्ती न रोकें; कुंभक बिल्कुल सहज रखें।',
    photoUrl: '',
    videoUrl: '',
  },
];

const SEED_MAMA_GUIDE: IMamaGuideRecord[] = [
  {
    id: 'mg_hospital_bag',
    courseId: 'garbh_sanskar',
    category: 'checklist',
    categoryLabelEn: 'Hospital Bag',
    categoryLabelHi: 'हॉस्पिटल बैग',
    titleEn: 'Complete Hospital Delivery Bag Checklist (Mom, Baby & Docs)',
    titleHi: 'डिलीवरी के लिए हॉस्पिटल बैग की पूरी सूची (माँ, शिशु व दस्तावेज़)',
    subtitleEn: 'Pack by Week 35 so labor day stays calm and stress-free',
    subtitleHi: '35वें सप्ताह तक बैग तैयार रखें ताकि प्रसव के समय कोई हड़बड़ी न हो',
    badgeText: 'Essential',
    contentEn: 'Keep two separate pouches inside one cabin bag: one for immediate labor-room essentials and one for the post-delivery recovery room.',
    contentHi: 'एक बैग में दो अलग पाउच रखें: एक लेबर रूम की तुरंत ज़रूरतों के लिए और दूसरा डिलीवरी के बाद के आराम के लिए।',
    checklistEn: '• All prenatal ultrasound reports, blood group & ID cards\n• 3 front-open feeding gowns & warm socks for Mom\n• Maternity pads, nursing bra & lip balm\n• 4 soft cotton jablas, swaddles, cap & mittens for Baby\n• Baby wipes, diaper rash cream & newborn diapers',
    checklistHi: '• सभी सोनोग्राफी रिपोर्ट, ब्लड ग्रुप व पहचान पत्र\n• माँ के लिए 3 फ्रंट-ओपन गाउन और गर्म मोज़े\n• मैटरनिटी पैड, नर्सिंग ब्रा व लिप बाम\n• शिशु के 4 सूती झबले, लपेटने का कपड़ा, टोपी व मोज़े\n• बेबी वाइप्स, रैश क्रीम और न्यूबॉर्न डायपर',
  },
  {
    id: 'mg_trimester_comfort',
    courseId: 'garbh_sanskar',
    category: 'wellness',
    categoryLabelEn: 'Body & Sleep',
    categoryLabelHi: 'शरीर व नींद',
    titleEn: 'Left-Side Sleeping, Swelling Relief & Back Comfort',
    titleHi: 'बाईं करवट सोना, सूजन कम करना और कमर दर्द से राहत',
    subtitleEn: 'Daily ergonomic habits for better placenta blood flow',
    subtitleHi: 'शिशु तक बेहतर रक्त प्रवाह के लिए रोज़ाना की सही आदतें',
    badgeText: 'Daily Guide',
    contentEn: 'Sleeping on your left side (SOS position) keeps pressure off the inferior vena cava, maximizing oxygen and nutrient delivery to your baby.',
    contentHi: 'बाईं करवट सोने से मुख्य रक्त वाहिका पर दबाव नहीं पड़ता, जिससे शिशु को भरपूर ऑक्सीजन व पोषण मिलता है।',
    checklistEn: '• Place a soft pillow between knees and under your bump\n• Elevate feet for 15 mins in the evening to reduce ankle edema\n• Stand up slowly via side-lying roll instead of sitting straight up',
    checklistHi: '• घुटनों के बीच और पेट के नीचे मुलायम तकिया रखें\n• शाम को पैरों की सूजन घटाने के लिए 15 मिनट पैर ऊपर रखें\n• बिस्तर से सीधे न उठें, करवट लेकर सहारे से उठें',
  },
  {
    id: 'mg_daily_sanskar',
    courseId: 'garbh_sanskar',
    category: 'ritual',
    categoryLabelEn: 'Daily Routine',
    categoryLabelHi: 'दैनिक दिनचर्या',
    titleEn: 'Ideal 24-Hour Garbh Sanskar Mother Routine',
    titleHi: 'गर्भ संस्कार माँ की आदर्श 24 घंटे की दिनचर्या',
    subtitleEn: 'Simple, joyful rhythm from sunrise to bedtime lullaby',
    subtitleHi: 'सूर्योदय से रात्रि विश्राम तक की सरल व आनंदमयी दिनचर्या',
    badgeText: 'Vedic Routine',
    contentEn: 'Consistency matters more than perfection. Even 20 minutes of mindful morning prayer, nutritious meals, and bedtime Garbh Samvad creates deep calm.',
    contentHi: 'कठोर नियम नहीं, निरंतरता ज़रूरी है। सुबह का शांत ध्यान, सात्विक भोजन और रात का गर्भ संवाद शिशु में गहरा संतुलन लाता है।',
    checklistEn: '• Morning: Soaked almonds/walnuts + 5 min Gratitude & Gayatri Mantra\n• Afternoon: Balanced warm meal + 15 min gentle walk + Vedic story\n• Evening: Fetal kick count check + light stretching\n• Night: Warm milk + Garbh Samvad lullaby before sleep',
    checklistHi: '• सुबह: भीगे बादाम/अखरोट + 5 मिनट आभार व गायत्री मंत्र\n• दोपहर: ताज़ा गरम भोजन + 15 मिनट टहलना + वैदिक कहानी\n• शाम: बेबी किक काउंट + हल्की स्ट्रेचिंग\n• रात: गुनगुना दूध + सोने से पहले गर्भ संवाद लोरी',
  },
  {
    id: 'mg_parenting_routine',
    courseId: 'parenting_0_3',
    category: 'parenting',
    categoryLabelEn: 'Positive Parenting',
    categoryLabelHi: 'सकारात्मक पालन-पोषण',
    titleEn: 'Handling Tantrums Without Shouting (Calm Connection Method)',
    titleHi: 'बिना डांटे-चिल्लाए बच्चे की ज़िद और गुस्से को कैसे संभालें',
    subtitleEn: 'Build emotional regulation and trust in ages 0–3',
    subtitleHi: '0–3 वर्ष के बच्चे में भावनात्मक संतुलन व विश्वास जगाने के तरीके',
    badgeText: 'Parenting Guide',
    contentEn: 'Toddlers do not give you a hard time—they are having a hard time expressing big feelings. Co-regulation comes before correction.',
    contentHi: 'छोटे बच्चे जानबूझकर परेशान नहीं करते, वे अपनी बड़ी भावनाओं को संभालना सीख रहे होते हैं। सुधार से पहले शांत जुड़ाव ज़रूरी है।',
    checklistEn: '• Kneel to eye level and validate the feeling ("I see you are upset")\n• Offer two safe choices instead of a flat "No"\n• Keep a predictable meal, play & bedtime rhythm',
    checklistHi: '• बच्चे के स्तर पर बैठकर उसकी भावना को स्वीकार करें\n• सीधे "नहीं" कहने के बजाय दो सुरक्षित विकल्प दें\n• खाने, खेलने और सोने का एक निश्चित समय रखें',
  },
];

const SEED_SAMVAD_SCRIPTS: ISamvadRecord[] = [
  {
    id: 'samvad_morning',
    courseId: 'all',
    category: 'morning',
    categoryLabelHi: 'प्रातः वंदन',
    categoryLabelEn: 'Morning Blessing',
    iconName: 'Sun',
    titleHi: 'शुभ प्रभात, मेरे नन्हे प्राण',
    titleEn: 'Good Morning, My Little Miracle',
    guideHi: 'नाभि पर दायां हाथ रखें, मंद मुस्कान के साथ शिशु से बोलें:',
    guideEn: 'Place your palm gently over your belly and whisper with a smile:',
    scriptHi: 'नमस्ते मेरे प्रिय शिशु! आज एक सुंदर और पवित्र नया दिन है। सूर्य की स्वर्णिम किरणें हमारे भीतर नई ऊर्जा और तेज भर रही हैं। मम्मा स्वस्थ है और तुम भी मेरे गर्भ में पूर्णतः सुरक्षित और प्रसन्न हो। आज हम मिलकर सुंदर ज्ञान और मधुर संगीत का अनुभव करेंगे। तुम मेरे जीवन का सबसे अनमोल वरदान हो।',
    scriptEn: 'Good morning, my precious baby! Today is a beautiful, sacred day. The golden morning light fills us with strength and purity. I am healthy, and you are completely safe and cherished in my womb. Today, we will experience sweet melodies and joyful thoughts together. You are the greatest blessing of my life.',
    sanskritVerse: '॥ ॐ तेजस्वि नावधीतमस्तु मा विद्विषावहै ॥',
    audioUrlHi: '',
    audioUrlEn: '',
  },
  {
    id: 'samvad_virtue',
    courseId: 'all',
    category: 'virtue',
    categoryLabelHi: 'सद्गुण व संस्कार',
    categoryLabelEn: 'Virtue & Wisdom',
    iconName: 'Compass',
    titleHi: 'साहस और करुणा का बीजारोपण',
    titleEn: 'Seeds of Courage and Kindness',
    guideHi: 'शांत चित्त से बैठें, हृदय से हृदय का संवाद करें:',
    guideEn: 'Breathe deeply and speak from the depths of your maternal heart:',
    scriptHi: 'मेरे प्यारे बच्चे, यह संसार अद्भुत संभावनाओं से भरा है। तुम बड़े होकर सदा सत्य, धैर्य और करुणा के मार्ग पर चलना। किसी निर्बल की सहायता करना और विपरीत परिस्थितियों में भी साहस बनाए रखना। तुम्हारे विचार शांत और तुम्हारा मन निर्मल हो। मम्मा का हर आशीर्वाद तुम्हारी आत्मा को सशक्त बना रहा है।',
    scriptEn: 'My dear child, this universe is full of wonderful possibilities. As you grow, may you walk the path of truth, patience, and boundless compassion. Be courageous in times of difficulty and kind to every living being. Your thoughts are calm and pure. Every heartbeat of mine surrounds you with divine strength.',
    sanskritVerse: '॥ सत्यं वद धर्मं चर ॥',
    audioUrlHi: '',
    audioUrlEn: '',
  },
  {
    id: 'samvad_father',
    courseId: 'all',
    category: 'father',
    categoryLabelHi: 'पिता का स्नेह',
    categoryLabelEn: 'Father’s Loving Voice',
    iconName: 'User',
    titleHi: 'पापा की नन्हीं दुनिया (पिता-शिशु संवाद)',
    titleEn: 'Daddy’s Voice to the Bump',
    guideHi: 'शिशु के पिता अपना हाथ पेट पर रखें और स्नेह से कहें:',
    guideEn: 'Have the father place his warm hand on the bump and speak softly:',
    scriptHi: 'नमस्ते मेरी नन्हीं जान! मैं तुम्हारे पापा हूँ। यद्यपि तुम अभी अपनी मम्मा के गर्भ में हो, परंतु मेरी आवाज तुम्हें पहचानती है। मैं प्रतिदिन तुम्हारी प्रतीक्षा कर रहा हूँ। तुम्हारी मम्मा का मैं पूरा ध्यान रख रहा हूँ और जब तुम आओगे, तो मैं तुम्हें दुनिया की हर खुशी दूंगा। तुम बहुत प्यारे हो!',
    scriptEn: 'Hello, my little bundle of joy! This is your Daddy speaking. Even though you are safely nestled inside Mumma, I know you can hear my voice. I think about you every single day. I am taking care of your Mumma, and when you arrive, we will show you how beautiful this world is. We love you so much!',
    sanskritVerse: '॥ पिता धर्मः पिता स्वर्गः ॥',
    audioUrlHi: '',
    audioUrlEn: '',
  },
  {
    id: 'samvad_night',
    courseId: 'all',
    category: 'night',
    categoryLabelHi: 'शुभ रात्रि लोरी',
    categoryLabelEn: 'Bedtime Lullaby & Peace',
    iconName: 'Moon',
    titleHi: 'मीठी निद्रा व शांति का आलिंगन',
    titleEn: 'Lullaby of Peaceful Slumber',
    guideHi: 'बाईं करवट लेटें, धीमी आवाज में लोरी की तरह कहें:',
    guideEn: 'Lie down on your left side and speak in a soft, soothing lullaby cadence:',
    scriptHi: 'दिन बीत गया है मेरे नन्हे देवदूत, अब विश्राम की बेला है। मम्मा अपनी बाहों में तुम्हें समेटे हुए है। तारों की शीतल छाया तुम्हारे ऊपर बरस रही है। शांत हो जाओ, सुखद स्वप्नों में खो जाओ। कल की नई भोर तुम्हारे लिए और भी सुंदर होगी। शुभ रात्रि, मेरे नन्हे सितारे।',
    scriptEn: 'The day has come to a peaceful close, my little angel. Mumma is holding you tenderly within. Feel the stillness of the night and let all movements soften. Sleep peacefully in this warm sanctuary. Tomorrow brings new joys. Good night, my shining star.',
    sanskritVerse: '॥ ॐ शांतिः शांतिः शांतिः ॥',
    audioUrlHi: '',
    audioUrlEn: '',
  },
];

const SEED_SHLOKAS: IShlokaRecord[] = [
  {
    id: 'shloka_gayatri',
    title: 'Gayatri Mantra & Shloka',
    shlokaText: '॥ ॐ भूर्भुवः स्वः तत्सवितुर्वरेण्यं भर्गो देवस्य धीमहि धियो यो नः प्रचोदयात् ॥',
    meaningEn: 'May the divine light of wisdom dispel all fears, blessing both mother and womb with auspicious serenity.',
    meaningHi: 'हे परमात्मा, उस प्राणस्वरूप, दुःखनाशक तेजस्वी परमात्मा को हम अंतःकरण में धारण करें, जो हमारी व शिशु की बुद्धि को सन्मार्ग पर प्रेरित करे।',
    audioUrlHi: '',
    audioUrlEn: '',
    duration: '432Hz Womb Relaxation',
  },
];

interface IAppUiConfig {
  id: string;
  faqSectionTitle: string;
  faqSectionSubtitle: string;
  faqSectionTitleHi: string;
  faqSectionSubtitleHi: string;
  reviewsBadgeText: string;
  reviewsHeroTitle: string;
  reviewsHeroSubtitle: string;
  dignitariesHeading: string;
  professorsHeading: string;
  thoughtOfTheDay: string;
  thoughtOfTheDayHi: string;
  promoBannerText: string;
  supportBannerTitle: string;
  supportBannerSubtitle: string;
  moodShlokaText: string;
  moodShlokaMeaning: string;
  moodShlokaMeaningHi: string;
  moodAudioTitle: string;
  moodAudioUrlHi: string;
  moodAudioUrlEn: string;
  updatedAt?: string;
}

const AppUiConfigCollection = new JsonCollection<IAppUiConfig>('app_ui_config');

const DEFAULT_UI_CONFIG: IAppUiConfig = {
  id: 'global',
  faqSectionTitle: 'Frequently Asked Questions',
  faqSectionSubtitle: 'Everything you need to know about Garbh Sanskar & AstroBaby',
  faqSectionTitleHi: 'अक्सर पूछे जाने वाले प्रश्न',
  faqSectionSubtitleHi: 'गर्भ संस्कार व एस्ट्रोबेबी से जुड़े आपके सभी सवालों के उत्तर',
  reviewsBadgeText: 'Verified Mother Experiences',
  reviewsHeroTitle: 'Transforming lives, one miracle at a time.',
  reviewsHeroSubtitle: 'Hear from expecting mothers experiencing the magic of Garbhsanskar.',
  dignitariesHeading: 'APPRECIATED BY DIGNITARIES',
  professorsHeading: 'All Videos of',
  thoughtOfTheDay: 'A calm mother nurtures a radiant, confident soul within.',
  thoughtOfTheDayHi: 'शांत और प्रसन्न माँ अपने भीतर एक तेजस्वी और आत्मविश्वासी शिशु का निर्माण करती है।',
  promoBannerText: 'Special Vedic Maternity Offer Active',
  supportBannerTitle: 'Still have questions?',
  supportBannerSubtitle: 'Chat with our senior maternal counselor for free guidance',
  moodShlokaText: '॥ ॐ भूर्भुवः स्वः तत्सवितुर्वरेण्यं भर्गो देवस्य धीमहि धियो यो नः प्रचोदयात् ॥',
  moodShlokaMeaning: 'May the divine light of wisdom dispel all fears, blessing both mother and womb with auspicious serenity.',
  moodShlokaMeaningHi: 'हे परमात्मा, उस प्राणस्वरूप, दुःखनाशक तेजस्वी परमात्मा को हम अंतःकरण में धारण करें, जो हमारी व शिशु की बुद्धि को सन्मार्ग पर प्रेरित करे।',
  moodAudioTitle: 'Gayatri Mantra & Shloka Chants',
  moodAudioUrlHi: '',
  moodAudioUrlEn: '',
};

const SEED_FAQS: IFaqRecord[] = [
  {
    id: 'faq_dash_1',
    screen: 'dashboard',
    category: 'general',
    question: 'What is Garbh Sanskar and when should I start?',
    answer: 'Garbh Sanskar is the ancient Vedic science of educating and nurturing your baby inside the womb. You can start from planning or any gestational month. Fetal hearing develops by week 16 and neural memory actively records from week 20 onward.',
    questionHi: 'गर्भ संस्कार क्या है और इसे कब शुरू करना चाहिए?',
    answerHi: 'गर्भ संस्कार गर्भ में पल रहे शिशु को वैदिक, वैज्ञानिक और सकारात्मक संस्कारों से पोषित करने की प्राचीन पद्धति है। आप इसे गर्भधारण की योजना से या किसी भी महीने से शुरू कर सकती हैं।',
    askCount: 120,
    order: 1,
    status: 'published',
  },
  {
    id: 'faq_dash_2',
    screen: 'dashboard',
    category: 'general',
    question: "How do daily Vedic activities boost baby's IQ and EQ?",
    answer: 'Listening to 432Hz Vedic mantras, solving logical puzzles, and practicing calm breathing lowers maternal cortisol and stimulates healthy neural connections in the fetal brain.',
    questionHi: 'दैनिक वैदिक गतिविधियाँ शिशु के IQ और EQ को कैसे बढ़ाती हैं?',
    answerHi: '432Hz वैदिक मंत्र सुनना, पहेलियाँ सुलझाना और शांत श्वास अभ्यास माँ के तनाव को कम करता है और शिशु के मस्तिष्क के विकास में मदद करता है।',
    askCount: 95,
    order: 2,
    status: 'published',
  },
  {
    id: 'faq_dash_3',
    screen: 'dashboard',
    category: 'general',
    question: 'What if I missed starting in the first trimester?',
    answer: 'Our dynamic timeline adjusts automatically to your current month. You never lose value—whether you join in month 2 or month 8, you get tailored daily rituals for your stage.',
    questionHi: 'यदि मैं पहली तिमाही में शुरू नहीं कर पाई तो क्या होगा?',
    answerHi: 'हमारा डैशबोर्ड आपके वर्तमान महीने के अनुसार अपने आप समायोजित हो जाता है। आप किसी भी महीने में जुड़ सकती हैं।',
    askCount: 82,
    order: 3,
    status: 'published',
  },
  {
    id: 'faq_dash_4',
    screen: 'dashboard',
    category: 'classes',
    question: 'How are live doctor masterclasses conducted?',
    answer: 'Every week our team of Garbh Sanskar coaches, gynecologists, and Vedic astrologers host live interactive Zoom sessions where you can ask questions directly.',
    questionHi: 'लाइव डॉक्टर मास्टरक्लास कैसे आयोजित की जाती हैं?',
    answerHi: 'प्रत्येक सप्ताह हमारे विशेषज्ञ डॉक्टर और वैदिक गुरु लाइव ज़ूम सत्र आयोजित करते हैं जहाँ आप सीधे प्रश्न पूछ सकती हैं।',
    askCount: 74,
    order: 4,
    status: 'published',
  },
  {
    id: 'faq_dash_5',
    screen: 'dashboard',
    category: 'family',
    question: 'Can the father/husband participate in daily sessions?',
    answer: 'Yes! Father bonding (Garbh Samvad) is a core pillar. Fathers get dedicated evening talking scripts, mantra audio, and partner duties inside the app.',
    questionHi: 'क्या पिता/पति भी दैनिक सत्रों में भाग ले सकते हैं?',
    answerHi: 'हाँ! पिता के लिए गर्भ संवाद, सायंकालीन प्रार्थना और विशेष जिम्मेदारियाँ ऐप में शामिल हैं।',
    askCount: 68,
    order: 5,
    status: 'published',
  },
  {
    id: 'faq_dash_6',
    screen: 'dashboard',
    category: 'payment',
    question: 'Is payment safe and are easy installment options available?',
    answer: '100% secure via Razorpay UPI, Cards & NetBanking. All plans include prorated pricing based on your remaining pregnancy months.',
    questionHi: 'क्या भुगतान सुरक्षित है और क्या आसान विकल्प उपलब्ध हैं?',
    answerHi: 'Razorpay UPI, कार्ड और नेटबैंकिंग के माध्यम से भुगतान 100% सुरक्षित है।',
    askCount: 61,
    order: 6,
    status: 'published',
  },
  {
    id: 'faq_kick_1',
    screen: 'kick_counter',
    category: 'kick_counter',
    question: 'How often should I count kicks?',
    answer: 'Most doctors recommend counting kicks once or twice a day during the 3rd trimester (week 28+), aiming for 10 movements within 2 hours after a meal.',
    askCount: 55,
    order: 1,
    status: 'published',
  },
  {
    id: 'faq_kick_2',
    screen: 'kick_counter',
    category: 'kick_counter',
    question: 'Does it count twins separately?',
    answer: "Yes! Use the 'Baby 1' and 'Baby 2' toggle pills above the counter to record independent kick counts and durations for each baby.",
    askCount: 42,
    order: 2,
    status: 'published',
  },
  {
    id: 'faq_weight_1',
    screen: 'weight_tracker',
    category: 'weight_tracker',
    question: 'How much weight should I expect to gain per week?',
    answer: 'In the 1st trimester total gain is 0.5–2 kg. In the 2nd and 3rd trimesters, healthy gain is typically 0.4–0.5 kg per week for a singleton pregnancy.',
    askCount: 49,
    order: 1,
    status: 'published',
  },
  {
    id: 'faq_safety_1',
    screen: 'pregnancy_safety',
    category: 'pregnancy_safety',
    question: 'Can I check specific Indian foods and herbs here?',
    answer: 'Yes! Use the search bar or category filters to check safety guidance and Ayurvedic context for foods, herbs, travel, and daily habits.',
    askCount: 38,
    order: 1,
    status: 'published',
  },
  {
    id: 'faq_dadi_1',
    screen: 'dadi_nuskha',
    category: 'dadi_nuskha',
    question: 'Are Dadi Ke Nuskhe remedies safe during pregnancy?',
    answer: 'Our curated home remedies use gentle kitchen ingredients, always paired with trimester precautions. Consult your OB-GYN for persistent symptoms.',
    askCount: 34,
    order: 1,
    status: 'published',
  },
];

const SEED_DIGNITARIES: IDignitaryRecord[] = [
  {
    id: 'dig_1',
    title: 'Yoga & Lifestyle Expert',
    name: 'Dr. Anjali Dwivedi',
    photoUrl: '/uploads/experts/dr_anjali.jpg',
    bgColor: '#F0FBFC',
  },
  {
    id: 'dig_2',
    title: 'Vedic Astrologer',
    name: 'Dr. Shashi Kumar Dwivedi',
    photoUrl: '/uploads/experts/dr_shashi.jpg',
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

const isCloudinaryConfigured = () =>
  Boolean(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET);

const mediaStorage = multer.diskStorage({
  destination: (req, _file, cb) => {
    const folder = req.path.includes('dignitaries') ? 'dignitaries' : req.path.includes('professors') ? 'experts' : 'media';
    const dest = path.join(__dirname, `../../../public/uploads/${folder}`);
    if (!fs.existsSync(dest)) fs.mkdirSync(dest, { recursive: true });
    cb(null, dest);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname) || '.bin';
    cb(null, `${Date.now()}_${Math.random().toString(36).slice(2, 7)}${ext}`);
  },
});

const uploadMedia = multer({
  storage: isCloudinaryConfigured() ? cloudinaryMediaStorage : mediaStorage,
  limits: { fileSize: 100 * 1024 * 1024 },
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
    programId: 'beej_sanskar',
    programIds: ['beej_sanskar', 'garbhdhaan_sanskar', 'garbh_sanskar'],
    linkedCourses: ['beej_sanskar', 'garbhdhaan_sanskar', 'garbh_sanskar'],
    isFeatured: true,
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
    programId: 'beej_sanskar',
    programIds: ['beej_sanskar', 'garbh_sanskar', 'bal_sanskar'],
    linkedCourses: ['beej_sanskar', 'garbh_sanskar', 'bal_sanskar'],
    isFeatured: true,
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
    const programId = (req.query.courseId || req.query.programId) as string | undefined;
    if (programId && programId !== 'all') {
      const matched = items.filter((s: any) => {
        const linked = Array.isArray(s.linkedCourses) ? s.linkedCourses : [];
        const progIds = Array.isArray(s.programIds) ? s.programIds : [];
        return (
          (!s.programId && linked.length === 0 && progIds.length === 0) ||
          s.programId === 'all' ||
          s.programId === programId ||
          linked.includes('all') ||
          linked.includes(programId) ||
          progIds.includes('all') ||
          progIds.includes(programId)
        );
      });
      items = matched;
    }
    if (req.query.featured === 'true') {
      items = items.filter((s: any) => Boolean(s.isFeatured));
    }
    const search = typeof req.query.search === 'string' ? req.query.search.trim().toLowerCase() : '';
    if (search) {
      items = items.filter((s: any) =>
        `${s.title || ''} ${s.titleHi || ''} ${s.categoryLabel || ''} ${s.shortDesc || ''} ${s.sanskarMoral || ''}`
          .toLowerCase()
          .includes(search)
      );
    }
    const featured = items.filter((s: any) => Boolean(s.isFeatured));
    return res.status(200).json({ success: true, data: items, featured });
  } catch (error) {
    next(error);
  }
});

router.post('/stories', authMiddleware, requireCourseManager, async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.body.title) return res.status(400).json({ success: false, error: 'Title is required' });
    const linked = Array.isArray(req.body.linkedCourses) && req.body.linkedCourses.length > 0
      ? req.body.linkedCourses.map((c: any) => String(c).trim()).filter(Boolean)
      : Array.isArray(req.body.programIds) && req.body.programIds.length > 0
      ? req.body.programIds.map((c: any) => String(c).trim()).filter(Boolean)
      : [String(req.body.programId || 'all').trim()];
    const created = await StoriesCollection.insert({
      id: `s_${Date.now()}`,
      ...req.body,
      programId: linked[0] || req.body.programId || 'all',
      programIds: linked,
      linkedCourses: linked,
      isFeatured: Boolean(req.body.isFeatured),
    });
    return res.status(201).json({ success: true, data: created });
  } catch (error) {
    next(error);
  }
});

router.put('/stories/:id', authMiddleware, requireCourseManager, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const linked = Array.isArray(req.body.linkedCourses) && req.body.linkedCourses.length > 0
      ? req.body.linkedCourses.map((c: any) => String(c).trim()).filter(Boolean)
      : Array.isArray(req.body.programIds) && req.body.programIds.length > 0
      ? req.body.programIds.map((c: any) => String(c).trim()).filter(Boolean)
      : undefined;
    const updated = await StoriesCollection.update(String(req.params.id), {
      ...req.body,
      ...(linked ? { programId: linked[0], programIds: linked, linkedCourses: linked } : {}),
      ...(req.body.isFeatured !== undefined ? { isFeatured: Boolean(req.body.isFeatured) } : {}),
    });
    if (!updated) return res.status(404).json({ success: false, error: 'Story not found' });
    return res.status(200).json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
});

router.patch('/stories/:id/feature', authMiddleware, requireCourseManager, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = String(req.params.id);
    const existing = StoriesCollection.read().find((s: any) => !s.is_deleted && (s.id === id || s._id === id));
    if (!existing) return res.status(404).json({ success: false, error: 'Story not found' });
    const nextFeatured = req.body?.isFeatured !== undefined ? Boolean(req.body.isFeatured) : !(existing as any).isFeatured;
    const updated = await StoriesCollection.update(id, { isFeatured: nextFeatured } as any);
    return res.status(200).json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
});

router.delete('/stories/:id', authMiddleware, requireCourseManager, async (req: Request, res: Response, next: NextFunction) => {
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
    } else {
      let migrated = false;
      for (const seed of SEED_AUDIOS) {
        const existing = items.find((x: any) => x.id === seed.id) as any;
        if (existing && (!Array.isArray(existing.linkedCourses) || existing.linkedCourses.length === 0)) {
          await AudioTracksCollection.update(seed.id, {
            programId: seed.programId,
            programIds: seed.programIds,
            linkedCourses: seed.linkedCourses,
            ...(existing.isFeatured === undefined ? { isFeatured: seed.isFeatured } : {}),
          } as any);
          migrated = true;
        }
      }
      if (migrated) items = AudioTracksCollection.read().filter(a => !a.is_deleted);
    }
    const category = req.query.category as string | undefined;
    if (category && category !== 'all') {
      items = items.filter(a => a.category === category);
    }
    const programId = (req.query.courseId || req.query.programId) as string | undefined;
    if (programId && programId !== 'all') {
      const normalizedProgram = programId.startsWith('garbh_sanskar') ? 'garbh_sanskar' : programId;
      const matched = items.filter((a: any) => {
        const linked = Array.isArray(a.linkedCourses) ? a.linkedCourses : [];
        const progIds = Array.isArray(a.programIds) ? a.programIds : [];
        return (
          (!a.programId && linked.length === 0 && progIds.length === 0) ||
          a.programId === 'all' ||
          a.programId === programId ||
          a.programId === normalizedProgram ||
          linked.includes('all') ||
          linked.includes(programId) ||
          linked.includes(normalizedProgram) ||
          progIds.includes('all') ||
          progIds.includes(programId) ||
          progIds.includes(normalizedProgram)
        );
      });
      items = matched;
    }
    const featuredOnly = req.query.featured === 'true';
    if (featuredOnly) {
      items = items.filter((a: any) => Boolean(a.isFeatured));
    }
    const search = typeof req.query.search === 'string' ? req.query.search.trim().toLowerCase() : '';
    if (search) {
      items = items.filter((a: any) =>
        `${a.title || ''} ${a.titleHi || ''} ${a.categoryLabel || ''} ${a.shortDesc || ''} ${a.instrument || ''} ${a.frequency || ''}`
          .toLowerCase()
          .includes(search)
      );
    }
    const featured = items.filter((a: any) => Boolean(a.isFeatured));
    return res.status(200).json({ success: true, data: items, featured });
  } catch (error) {
    next(error);
  }
});

router.post('/audios', authMiddleware, requireCourseManager, async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.body.title) return res.status(400).json({ success: false, error: 'Title is required' });
    const linked = Array.isArray(req.body.linkedCourses) && req.body.linkedCourses.length > 0
      ? req.body.linkedCourses.map((c: any) => String(c).trim()).filter(Boolean)
      : Array.isArray(req.body.programIds) && req.body.programIds.length > 0
      ? req.body.programIds.map((c: any) => String(c).trim()).filter(Boolean)
      : [String(req.body.programId || 'all').trim()];
    const created = await AudioTracksCollection.insert({
      id: `a_${Date.now()}`,
      ...req.body,
      programId: linked[0] || req.body.programId || 'all',
      programIds: linked,
      linkedCourses: linked,
      isFeatured: Boolean(req.body.isFeatured),
    });
    return res.status(201).json({ success: true, data: created });
  } catch (error) {
    next(error);
  }
});

router.put('/audios/:id', authMiddleware, requireCourseManager, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const linked = Array.isArray(req.body.linkedCourses) && req.body.linkedCourses.length > 0
      ? req.body.linkedCourses.map((c: any) => String(c).trim()).filter(Boolean)
      : Array.isArray(req.body.programIds) && req.body.programIds.length > 0
      ? req.body.programIds.map((c: any) => String(c).trim()).filter(Boolean)
      : undefined;
    const updated = await AudioTracksCollection.update(String(req.params.id), {
      ...req.body,
      ...(linked ? { programId: linked[0], programIds: linked, linkedCourses: linked } : {}),
      ...(req.body.isFeatured !== undefined ? { isFeatured: Boolean(req.body.isFeatured) } : {}),
    });
    if (!updated) return res.status(404).json({ success: false, error: 'Audio track not found' });
    return res.status(200).json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
});

router.patch('/audios/:id/feature', authMiddleware, requireCourseManager, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = String(req.params.id);
    const existing = AudioTracksCollection.read().find((a: any) => !a.is_deleted && (a.id === id || a._id === id));
    if (!existing) return res.status(404).json({ success: false, error: 'Audio track not found' });
    const nextFeatured = req.body?.isFeatured !== undefined ? Boolean(req.body.isFeatured) : !(existing as any).isFeatured;
    const updated = await AudioTracksCollection.update(id, { isFeatured: nextFeatured } as any);
    return res.status(200).json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
});

router.delete('/audios/:id', authMiddleware, requireCourseManager, async (req: Request, res: Response, next: NextFunction) => {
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
    const hasLegacy = items.some((d) => d.name === 'Shri. Narendra Modi' || d.name === 'Shri. Mohan Bhagwat');
    if (items.length === 0 || hasLegacy) {
      for (const old of items) {
        if (old.name === 'Shri. Narendra Modi' || old.name === 'Shri. Mohan Bhagwat') {
          await DignitariesCollection.softDelete({ id: old.id });
        }
      }
      for (const d of SEED_DIGNITARIES) {
        await DignitariesCollection.insert({ ...d, id: `${d.id}_${Date.now()}` });
      }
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
    const uploadedUrl = (req.file as any)?.url || (req.file ? `/uploads/dignitaries/${req.file.filename}` : (req.body.photoUrl || ''));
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
      patch.photoUrl = (req.file as any).url || `/uploads/dignitaries/${req.file.filename}`;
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
    const uploadedUrl = (req.file as any)?.url || (req.file ? `/uploads/experts/${req.file.filename}` : (req.body.photoUrl || ''));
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
      patch.photoUrl = (req.file as any).url || `/uploads/experts/${req.file.filename}`;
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

// ==================== DYNAMIC FAQs (SORTED BY USER POPULARITY & ORDER) ====================
async function ensureSeedFaqs() {
  const existing = FaqsCollection.read().filter((f) => !f.is_deleted);
  if (existing.length === 0) {
    for (const f of SEED_FAQS) {
      await FaqsCollection.insert(f);
    }
  }
}

router.get('/faqs', async (req: Request, res: Response, next: NextFunction) => {
  try {
    await ensureSeedFaqs();
    const screen = req.query.screen ? String(req.query.screen) : '';
    const includePending = req.query.includePending === 'true';
    const searchQuery = String(req.query.q || req.query.search || '').trim().toLowerCase();
    let items = FaqsCollection.read().filter((f) => !f.is_deleted);
    if (!includePending) {
      items = items.filter((f) => f.status !== 'pending');
    }
    if (screen && screen !== 'all') {
      items = items.filter((f) => (f.screen || f.category || 'dashboard') === screen);
    }
    if (searchQuery) {
      items = items.filter((f) => {
        const haystack = [
          f.question,
          f.questionHi,
          f.answer,
          f.answerHi,
          f.category,
          f.screen,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        return haystack.includes(searchQuery);
      });
    }
    const sorted = [...items].sort((a, b) => {
      const countDiff = (b.askCount || 0) - (a.askCount || 0);
      if (countDiff !== 0) return countDiff;
      return (a.order || 999) - (b.order || 999);
    });
    return res.status(200).json({ success: true, data: sorted });
  } catch (error) {
    next(error);
  }
});

router.post('/faqs', authMiddleware, requireCourseManager, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const question = req.body.question || req.body.q;
    const answer = req.body.answer || req.body.a;
    if (!question || !answer) {
      return res.status(400).json({ success: false, error: 'Question and answer are required' });
    }
    const created = await FaqsCollection.insert({
      id: `faq_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      screen: req.body.screen || 'dashboard',
      category: req.body.category || req.body.screen || 'general',
      question: String(question).trim(),
      answer: String(answer).trim(),
      questionHi: req.body.questionHi ? String(req.body.questionHi).trim() : '',
      answerHi: req.body.answerHi ? String(req.body.answerHi).trim() : '',
      askCount: Number(req.body.askCount) || 1,
      order: Number(req.body.order) || 10,
      status: req.body.status === 'pending' ? 'pending' : 'published',
    });
    return res.status(201).json({ success: true, data: created });
  } catch (error) {
    next(error);
  }
});

router.put('/faqs/:id', authMiddleware, requireCourseManager, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const patch: Partial<IFaqRecord> = {
      ...(req.body.screen !== undefined ? { screen: String(req.body.screen) } : {}),
      ...(req.body.category !== undefined ? { category: String(req.body.category) } : {}),
      ...(req.body.question !== undefined ? { question: String(req.body.question).trim() } : {}),
      ...(req.body.answer !== undefined ? { answer: String(req.body.answer).trim() } : {}),
      ...(req.body.questionHi !== undefined ? { questionHi: String(req.body.questionHi).trim() } : {}),
      ...(req.body.answerHi !== undefined ? { answerHi: String(req.body.answerHi).trim() } : {}),
      ...(req.body.askCount !== undefined ? { askCount: Number(req.body.askCount) } : {}),
      ...(req.body.order !== undefined ? { order: Number(req.body.order) } : {}),
      ...(req.body.status !== undefined ? { status: req.body.status } : {}),
    };
    const updated = await FaqsCollection.update(String(req.params.id), patch);
    if (!updated) return res.status(404).json({ success: false, error: 'FAQ not found' });
    return res.status(200).json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
});

router.delete('/faqs/:id', authMiddleware, requireCourseManager, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const deleted = await FaqsCollection.softDelete({ id: String(req.params.id) });
    if (!deleted) return res.status(404).json({ success: false, error: 'FAQ not found' });
    return res.status(200).json({ success: true, message: 'FAQ deleted' });
  } catch (error) {
    next(error);
  }
});

// Track user FAQ tap/ask so average user questions automatically rank higher
router.post('/faqs/:id/ask', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const existing = FaqsCollection.read().find((f) => f.id === String(req.params.id));
    if (!existing) return res.status(404).json({ success: false, error: 'FAQ not found' });
    const updated = await FaqsCollection.update(existing.id, {
      askCount: (existing.askCount || 0) + 1,
    });
    return res.status(200).json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
});

// Allow app users to submit a new question for admin to answer & publish
router.post('/faqs/submit-question', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { question, screen, askedBy } = req.body;
    if (!question || !String(question).trim()) {
      return res.status(400).json({ success: false, error: 'Question is required' });
    }
    const qText = String(question).trim();
    const targetScreen = String(screen || 'dashboard');
    const existing = FaqsCollection.read().find(
      (f) => !f.is_deleted && (f.screen || 'dashboard') === targetScreen && f.question.toLowerCase() === qText.toLowerCase()
    );
    if (existing) {
      const updated = await FaqsCollection.update(existing.id, { askCount: (existing.askCount || 0) + 1 });
      return res.status(200).json({ success: true, data: updated, matchedExisting: true });
    }
    const created = await FaqsCollection.insert({
      id: `faq_u_${Date.now()}`,
      screen: targetScreen,
      category: targetScreen,
      question: qText,
      answer: '',
      askCount: 1,
      order: 99,
      status: 'pending',
      askedBy: askedBy ? String(askedBy) : 'User',
    });
    return res.status(201).json({ success: true, data: created });
  } catch (error) {
    next(error);
  }
});

// ==================== SHLOKAS & AUDIO CHANTS ====================
router.get('/shlokas', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    let items = ShlokasCollection.read().filter((s) => !s.is_deleted);
    if (items.length === 0) {
      for (const s of SEED_SHLOKAS) await ShlokasCollection.insert(s);
      items = ShlokasCollection.read().filter((s) => !s.is_deleted);
    }
    return res.status(200).json({ success: true, data: items });
  } catch (error) {
    next(error);
  }
});

router.post('/shlokas', authMiddleware, requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { title, shlokaText, meaningEn, meaningHi, audioUrlHi, audioUrlEn, duration } = req.body;
    if (!title || !shlokaText) {
      return res.status(400).json({ success: false, error: 'Title and shlokaText are required' });
    }
    const created = await ShlokasCollection.insert({
      id: `shloka_${Date.now()}`,
      title: String(title).trim(),
      shlokaText: String(shlokaText).trim(),
      meaningEn: String(meaningEn || '').trim(),
      meaningHi: String(meaningHi || '').trim(),
      audioUrlHi: String(audioUrlHi || '').trim(),
      audioUrlEn: String(audioUrlEn || '').trim(),
      duration: String(duration || '432Hz Womb Relaxation').trim(),
    });
    return res.status(201).json({ success: true, data: created });
  } catch (error) {
    next(error);
  }
});

router.put('/shlokas/:id', authMiddleware, requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const updated = await ShlokasCollection.update(String(req.params.id), {
      ...(req.body.title !== undefined ? { title: String(req.body.title).trim() } : {}),
      ...(req.body.shlokaText !== undefined ? { shlokaText: String(req.body.shlokaText).trim() } : {}),
      ...(req.body.meaningEn !== undefined ? { meaningEn: String(req.body.meaningEn).trim() } : {}),
      ...(req.body.meaningHi !== undefined ? { meaningHi: String(req.body.meaningHi).trim() } : {}),
      ...(req.body.audioUrlHi !== undefined ? { audioUrlHi: String(req.body.audioUrlHi).trim() } : {}),
      ...(req.body.audioUrlEn !== undefined ? { audioUrlEn: String(req.body.audioUrlEn).trim() } : {}),
      ...(req.body.duration !== undefined ? { duration: String(req.body.duration).trim() } : {}),
    });
    if (!updated) return res.status(404).json({ success: false, error: 'Shloka not found' });
    return res.status(200).json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
});

router.delete('/shlokas/:id', authMiddleware, requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const deleted = await ShlokasCollection.softDelete({ id: String(req.params.id) });
    if (!deleted) return res.status(404).json({ success: false, error: 'Shloka not found' });
    return res.status(200).json({ success: true, message: 'Shloka deleted' });
  } catch (error) {
    next(error);
  }
});

// ==================== GARBH SAMVAD (WOMB TALK) ====================
router.get('/samvad', async (req: Request, res: Response, next: NextFunction) => {
  try {
    let items = SamvadCollection.read().filter((s) => !s.is_deleted);
    if (items.length === 0) {
      for (const s of SEED_SAMVAD_SCRIPTS) await SamvadCollection.insert(s);
      items = SamvadCollection.read().filter((s) => !s.is_deleted);
    }
    const courseId = typeof req.query.courseId === 'string' ? req.query.courseId.trim() : '';
    if (courseId && courseId !== 'all') {
      items = items.filter((s) => !s.courseId || s.courseId === 'all' || s.courseId === courseId);
    }
    return res.status(200).json({ success: true, data: items });
  } catch (error) {
    next(error);
  }
});

router.post('/samvad', authMiddleware, requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {
      courseId,
      category,
      categoryLabelEn,
      categoryLabelHi,
      iconName,
      titleEn,
      titleHi,
      guideEn,
      guideHi,
      scriptEn,
      scriptHi,
      sanskritVerse,
      audioUrlHi,
      audioUrlEn,
    } = req.body;
    if (!titleEn || !scriptEn) {
      return res.status(400).json({ success: false, error: 'titleEn and scriptEn are required' });
    }
    const created = await SamvadCollection.insert({
      id: `samvad_${Date.now()}`,
      courseId: String(courseId || 'all').trim(),
      category: String(category || 'custom').trim(),
      categoryLabelEn: String(categoryLabelEn || titleEn).trim(),
      categoryLabelHi: String(categoryLabelHi || titleHi || categoryLabelEn || titleEn).trim(),
      iconName: String(iconName || 'Heart').trim(),
      titleEn: String(titleEn).trim(),
      titleHi: String(titleHi || titleEn).trim(),
      guideEn: String(guideEn || '').trim(),
      guideHi: String(guideHi || guideEn || '').trim(),
      scriptEn: String(scriptEn).trim(),
      scriptHi: String(scriptHi || scriptEn).trim(),
      sanskritVerse: String(sanskritVerse || '').trim(),
      audioUrlHi: String(audioUrlHi || '').trim(),
      audioUrlEn: String(audioUrlEn || '').trim(),
    });
    return res.status(201).json({ success: true, data: created });
  } catch (error) {
    next(error);
  }
});

router.put('/samvad/:id', authMiddleware, requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const updated = await SamvadCollection.update(String(req.params.id), {
      ...(req.body.courseId !== undefined ? { courseId: String(req.body.courseId).trim() } : {}),
      ...(Array.isArray(req.body.linkedCourses) ? { linkedCourses: req.body.linkedCourses.map((c: any) => String(c).trim()).filter(Boolean) } : {}),
      ...(req.body.category !== undefined ? { category: String(req.body.category).trim() } : {}),
      ...(req.body.categoryLabelEn !== undefined ? { categoryLabelEn: String(req.body.categoryLabelEn).trim() } : {}),
      ...(req.body.categoryLabelHi !== undefined ? { categoryLabelHi: String(req.body.categoryLabelHi).trim() } : {}),
      ...(req.body.iconName !== undefined ? { iconName: String(req.body.iconName).trim() } : {}),
      ...(req.body.titleEn !== undefined ? { titleEn: String(req.body.titleEn).trim() } : {}),
      ...(req.body.titleHi !== undefined ? { titleHi: String(req.body.titleHi).trim() } : {}),
      ...(req.body.guideEn !== undefined ? { guideEn: String(req.body.guideEn).trim() } : {}),
      ...(req.body.guideHi !== undefined ? { guideHi: String(req.body.guideHi).trim() } : {}),
      ...(req.body.scriptEn !== undefined ? { scriptEn: String(req.body.scriptEn).trim() } : {}),
      ...(req.body.scriptHi !== undefined ? { scriptHi: String(req.body.scriptHi).trim() } : {}),
      ...(req.body.sanskritVerse !== undefined ? { sanskritVerse: String(req.body.sanskritVerse).trim() } : {}),
      ...(req.body.audioUrlHi !== undefined ? { audioUrlHi: String(req.body.audioUrlHi).trim() } : {}),
      ...(req.body.audioUrlEn !== undefined ? { audioUrlEn: String(req.body.audioUrlEn).trim() } : {}),
    });
    if (!updated) return res.status(404).json({ success: false, error: 'Garbh Samvad script not found' });
    return res.status(200).json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
});

router.delete('/samvad/:id', authMiddleware, requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const deleted = await SamvadCollection.softDelete({ id: String(req.params.id) });
    if (!deleted) return res.status(404).json({ success: false, error: 'Garbh Samvad script not found' });
    return res.status(200).json({ success: true, message: 'Garbh Samvad script deleted' });
  } catch (error) {
    next(error);
  }
});

// ==================== DOCTOR SCHOOL (COURSE CLINICAL LESSONS) ====================
router.get('/doctor-school', async (req: Request, res: Response, next: NextFunction) => {
  try {
    let items = DoctorSchoolCollection.read().filter((d) => !d.is_deleted);
    if (items.length === 0) {
      for (const d of SEED_DOCTOR_SCHOOL) await DoctorSchoolCollection.insert(d);
      items = DoctorSchoolCollection.read().filter((d) => !d.is_deleted);
    }
    const courseId = typeof req.query.courseId === 'string' ? req.query.courseId.trim() : '';
    if (courseId && courseId !== 'all') {
      items = items.filter((d) => !d.courseId || d.courseId === 'all' || d.courseId === courseId || (courseId.startsWith('garbh_sanskar') && d.courseId === 'garbh_sanskar'));
    }
    return res.status(200).json({ success: true, data: items });
  } catch (error) {
    next(error);
  }
});

router.post('/doctor-school', authMiddleware, requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {
      courseId,
      category,
      categoryLabelEn,
      categoryLabelHi,
      titleEn,
      titleHi,
      doctorName,
      doctorRole,
      duration,
      summaryEn,
      summaryHi,
      keyTakeawaysEn,
      keyTakeawaysHi,
      videoUrl,
      audioUrl,
      thumbnailUrl,
    } = req.body;
    if (!titleEn || !doctorName) {
      return res.status(400).json({ success: false, error: 'titleEn and doctorName are required' });
    }
    const created = await DoctorSchoolCollection.insert({
      id: `ds_${Date.now()}`,
      courseId: String(courseId || 'all').trim(),
      category: String(category || 'general').trim(),
      categoryLabelEn: String(categoryLabelEn || category || 'Clinical Lesson').trim(),
      categoryLabelHi: String(categoryLabelHi || categoryLabelEn || 'चिकित्सा पाठ').trim(),
      titleEn: String(titleEn).trim(),
      titleHi: String(titleHi || titleEn).trim(),
      doctorName: String(doctorName).trim(),
      doctorRole: String(doctorRole || 'Medical Specialist').trim(),
      duration: String(duration || '10 min lesson').trim(),
      summaryEn: String(summaryEn || '').trim(),
      summaryHi: String(summaryHi || summaryEn || '').trim(),
      keyTakeawaysEn: String(keyTakeawaysEn || '').trim(),
      keyTakeawaysHi: String(keyTakeawaysHi || keyTakeawaysEn || '').trim(),
      videoUrl: String(videoUrl || '').trim(),
      audioUrl: String(audioUrl || '').trim(),
      thumbnailUrl: String(thumbnailUrl || '').trim(),
    });
    return res.status(201).json({ success: true, data: created });
  } catch (error) {
    next(error);
  }
});

router.put('/doctor-school/:id', authMiddleware, requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const updated = await DoctorSchoolCollection.update(String(req.params.id), {
      ...(req.body.courseId !== undefined ? { courseId: String(req.body.courseId).trim() } : {}),
      ...(Array.isArray(req.body.linkedCourses) ? { linkedCourses: req.body.linkedCourses.map((c: any) => String(c).trim()).filter(Boolean) } : {}),
      ...(req.body.category !== undefined ? { category: String(req.body.category).trim() } : {}),
      ...(req.body.categoryLabelEn !== undefined ? { categoryLabelEn: String(req.body.categoryLabelEn).trim() } : {}),
      ...(req.body.categoryLabelHi !== undefined ? { categoryLabelHi: String(req.body.categoryLabelHi).trim() } : {}),
      ...(req.body.titleEn !== undefined ? { titleEn: String(req.body.titleEn).trim() } : {}),
      ...(req.body.titleHi !== undefined ? { titleHi: String(req.body.titleHi).trim() } : {}),
      ...(req.body.doctorName !== undefined ? { doctorName: String(req.body.doctorName).trim() } : {}),
      ...(req.body.doctorRole !== undefined ? { doctorRole: String(req.body.doctorRole).trim() } : {}),
      ...(req.body.duration !== undefined ? { duration: String(req.body.duration).trim() } : {}),
      ...(req.body.summaryEn !== undefined ? { summaryEn: String(req.body.summaryEn).trim() } : {}),
      ...(req.body.summaryHi !== undefined ? { summaryHi: String(req.body.summaryHi).trim() } : {}),
      ...(req.body.keyTakeawaysEn !== undefined ? { keyTakeawaysEn: String(req.body.keyTakeawaysEn).trim() } : {}),
      ...(req.body.keyTakeawaysHi !== undefined ? { keyTakeawaysHi: String(req.body.keyTakeawaysHi).trim() } : {}),
      ...(req.body.videoUrl !== undefined ? { videoUrl: String(req.body.videoUrl).trim() } : {}),
      ...(req.body.audioUrl !== undefined ? { audioUrl: String(req.body.audioUrl).trim() } : {}),
      ...(req.body.thumbnailUrl !== undefined ? { thumbnailUrl: String(req.body.thumbnailUrl).trim() } : {}),
    });
    if (!updated) return res.status(404).json({ success: false, error: 'Doctor School lesson not found' });
    return res.status(200).json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
});

router.delete('/doctor-school/:id', authMiddleware, requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const deleted = await DoctorSchoolCollection.softDelete({ id: String(req.params.id) });
    if (!deleted) return res.status(404).json({ success: false, error: 'Doctor School lesson not found' });
    return res.status(200).json({ success: true, message: 'Doctor School lesson deleted' });
  } catch (error) {
    next(error);
  }
});

// ==================== MAMA GUIDE (COURSE HANDBOOK & CHECKLISTS) ====================
router.get('/mama-guide', async (req: Request, res: Response, next: NextFunction) => {
  try {
    let items = MamaGuideCollection.read().filter((m) => !m.is_deleted);
    if (items.length === 0) {
      for (const m of SEED_MAMA_GUIDE) await MamaGuideCollection.insert(m);
      items = MamaGuideCollection.read().filter((m) => !m.is_deleted);
    }
    const courseId = typeof req.query.courseId === 'string' ? req.query.courseId.trim() : '';
    if (courseId && courseId !== 'all') {
      items = items.filter((m) => !m.courseId || m.courseId === 'all' || m.courseId === courseId || (courseId.startsWith('garbh_sanskar') && m.courseId === 'garbh_sanskar'));
    }
    return res.status(200).json({ success: true, data: items });
  } catch (error) {
    next(error);
  }
});

router.post('/mama-guide', authMiddleware, requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {
      courseId,
      category,
      categoryLabelEn,
      categoryLabelHi,
      titleEn,
      titleHi,
      subtitleEn,
      subtitleHi,
      badgeText,
      contentEn,
      contentHi,
      checklistEn,
      checklistHi,
    } = req.body;
    if (!titleEn || !contentEn) {
      return res.status(400).json({ success: false, error: 'titleEn and contentEn are required' });
    }
    const created = await MamaGuideCollection.insert({
      id: `mg_${Date.now()}`,
      courseId: String(courseId || 'all').trim(),
      category: String(category || 'wellness').trim(),
      categoryLabelEn: String(categoryLabelEn || category || 'Guide').trim(),
      categoryLabelHi: String(categoryLabelHi || categoryLabelEn || 'गाइड').trim(),
      titleEn: String(titleEn).trim(),
      titleHi: String(titleHi || titleEn).trim(),
      subtitleEn: String(subtitleEn || '').trim(),
      subtitleHi: String(subtitleHi || subtitleEn || '').trim(),
      badgeText: String(badgeText || 'Guide').trim(),
      contentEn: String(contentEn).trim(),
      contentHi: String(contentHi || contentEn).trim(),
      checklistEn: String(checklistEn || '').trim(),
      checklistHi: String(checklistHi || checklistEn || '').trim(),
    });
    return res.status(201).json({ success: true, data: created });
  } catch (error) {
    next(error);
  }
});

router.put('/mama-guide/:id', authMiddleware, requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const updated = await MamaGuideCollection.update(String(req.params.id), {
      ...(req.body.courseId !== undefined ? { courseId: String(req.body.courseId).trim() } : {}),
      ...(Array.isArray(req.body.linkedCourses) ? { linkedCourses: req.body.linkedCourses.map((c: any) => String(c).trim()).filter(Boolean) } : {}),
      ...(req.body.category !== undefined ? { category: String(req.body.category).trim() } : {}),
      ...(req.body.categoryLabelEn !== undefined ? { categoryLabelEn: String(req.body.categoryLabelEn).trim() } : {}),
      ...(req.body.categoryLabelHi !== undefined ? { categoryLabelHi: String(req.body.categoryLabelHi).trim() } : {}),
      ...(req.body.titleEn !== undefined ? { titleEn: String(req.body.titleEn).trim() } : {}),
      ...(req.body.titleHi !== undefined ? { titleHi: String(req.body.titleHi).trim() } : {}),
      ...(req.body.subtitleEn !== undefined ? { subtitleEn: String(req.body.subtitleEn).trim() } : {}),
      ...(req.body.subtitleHi !== undefined ? { subtitleHi: String(req.body.subtitleHi).trim() } : {}),
      ...(req.body.badgeText !== undefined ? { badgeText: String(req.body.badgeText).trim() } : {}),
      ...(req.body.contentEn !== undefined ? { contentEn: String(req.body.contentEn).trim() } : {}),
      ...(req.body.contentHi !== undefined ? { contentHi: String(req.body.contentHi).trim() } : {}),
      ...(req.body.checklistEn !== undefined ? { checklistEn: String(req.body.checklistEn).trim() } : {}),
      ...(req.body.checklistHi !== undefined ? { checklistHi: String(req.body.checklistHi).trim() } : {}),
    });
    if (!updated) return res.status(404).json({ success: false, error: 'Mama Guide item not found' });
    return res.status(200).json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
});

router.delete('/mama-guide/:id', authMiddleware, requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const deleted = await MamaGuideCollection.softDelete({ id: String(req.params.id) });
    if (!deleted) return res.status(404).json({ success: false, error: 'Mama Guide item not found' });
    return res.status(200).json({ success: true, message: 'Mama Guide item deleted' });
  } catch (error) {
    next(error);
  }
});

// ==================== FERTILITY & COURSE RECIPES ====================
router.get('/recipes', async (req: Request, res: Response, next: NextFunction) => {
  try {
    let items = RecipesCollection.read().filter((r) => !r.is_deleted);
    if (items.length === 0) {
      for (const r of SEED_RECIPES) await RecipesCollection.insert(r);
      items = RecipesCollection.read().filter((r) => !r.is_deleted);
    }

    const courseId = typeof req.query.courseId === 'string' ? req.query.courseId.trim() : '';
    if (courseId && courseId !== 'all') {
      const normalized = courseId.includes('beej') || courseId.includes('garbhd') ? 'beej_sanskar' : courseId;
      items = items.filter((r) => {
        const linked = Array.isArray(r.linkedCourses) ? r.linkedCourses : [];
        return (
          !r.courseId ||
          r.courseId === 'all' ||
          r.courseId === courseId ||
          r.courseId === normalized ||
          linked.includes('all') ||
          linked.includes(courseId) ||
          linked.includes(normalized)
        );
      });
    }

    const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
    if (category && category !== 'all') {
      items = items.filter((r) => r.category === category);
    }

    const search = typeof req.query.search === 'string' ? req.query.search.trim().toLowerCase() : '';
    if (search) {
      items = items.filter(
        (r) =>
          (r.titleEn || '').toLowerCase().includes(search) ||
          (r.titleHi || '').toLowerCase().includes(search) ||
          (r.categoryLabelEn || '').toLowerCase().includes(search) ||
          (r.benefitEn || '').toLowerCase().includes(search) ||
          (r.ingredientsEn || '').toLowerCase().includes(search)
      );
    }

    const featuredOnly = req.query.featured === 'true';
    if (featuredOnly) {
      items = items.filter((r) => Boolean(r.isFeatured));
    }

    // Sort featured recipes first, then by dayNumber / newest
    const sorted = [...items].sort((a, b) => {
      const featDiff = (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0);
      if (featDiff !== 0) return featDiff;
      const dayA = Number(a.dayNumber) || 999;
      const dayB = Number(b.dayNumber) || 999;
      if (dayA !== dayB) return dayA - dayB;
      return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
    });

    const featured = sorted.filter((r) => Boolean(r.isFeatured));

    const hasPaging = req.query.page !== undefined || req.query.limit !== undefined;
    const total = sorted.length;
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = hasPaging ? Math.max(1, Math.min(50, Number(req.query.limit) || 4)) : Math.max(1, total);
    const startIdx = (page - 1) * limit;
    const paged = hasPaging ? sorted.slice(startIdx, startIdx + limit) : sorted;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const hasMore = hasPaging ? startIdx + paged.length < total : false;

    return res.status(200).json({
      success: true,
      data: paged,
      featured,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasMore,
      },
    });
  } catch (error) {
    next(error);
  }
});

router.post('/recipes', authMiddleware, requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {
      titleEn,
      titleHi,
      courseId,
      linkedCourses,
      category,
      categoryLabelEn,
      categoryLabelHi,
      prepTime,
      benefitEn,
      benefitHi,
      ingredientsEn,
      ingredientsHi,
      stepsEn,
      stepsHi,
      photoUrl,
      isFeatured,
      dayNumber,
    } = req.body;
    if (!titleEn) return res.status(400).json({ success: false, error: 'titleEn is required' });
    const normalizedLinked = Array.isArray(linkedCourses) && linkedCourses.length > 0
      ? linkedCourses.map((c: any) => String(c).trim()).filter(Boolean)
      : [String(courseId || 'beej_sanskar').trim()];
    const created = await RecipesCollection.insert({
      id: `rec_${Date.now()}`,
      courseId: normalizedLinked[0] || String(courseId || 'beej_sanskar').trim(),
      linkedCourses: normalizedLinked,
      category: String(category || 'hormonal').trim(),
      categoryLabelEn: String(categoryLabelEn || category || 'Fertility Recipe').trim(),
      categoryLabelHi: String(categoryLabelHi || categoryLabelEn || 'सात्विक रेसिपी').trim(),
      titleEn: String(titleEn).trim(),
      titleHi: String(titleHi || titleEn).trim(),
      prepTime: String(prepTime || '10 mins').trim(),
      benefitEn: String(benefitEn || '').trim(),
      benefitHi: String(benefitHi || benefitEn || '').trim(),
      ingredientsEn: String(ingredientsEn || '').trim(),
      ingredientsHi: String(ingredientsHi || ingredientsEn || '').trim(),
      stepsEn: String(stepsEn || '').trim(),
      stepsHi: String(stepsHi || stepsEn || '').trim(),
      photoUrl: String(photoUrl || '').trim(),
      isFeatured: Boolean(isFeatured),
      dayNumber: dayNumber !== undefined && dayNumber !== '' ? Number(dayNumber) : undefined,
    });
    return res.status(201).json({ success: true, data: created });
  } catch (error) {
    next(error);
  }
});

router.put('/recipes/:id', authMiddleware, requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const updated = await RecipesCollection.update(String(req.params.id), {
      ...(req.body.courseId !== undefined ? { courseId: String(req.body.courseId).trim() } : {}),
      ...(Array.isArray(req.body.linkedCourses) ? { linkedCourses: req.body.linkedCourses.map((c: any) => String(c).trim()).filter(Boolean) } : {}),
      ...(req.body.category !== undefined ? { category: String(req.body.category).trim() } : {}),
      ...(req.body.categoryLabelEn !== undefined ? { categoryLabelEn: String(req.body.categoryLabelEn).trim() } : {}),
      ...(req.body.categoryLabelHi !== undefined ? { categoryLabelHi: String(req.body.categoryLabelHi).trim() } : {}),
      ...(req.body.titleEn !== undefined ? { titleEn: String(req.body.titleEn).trim() } : {}),
      ...(req.body.titleHi !== undefined ? { titleHi: String(req.body.titleHi).trim() } : {}),
      ...(req.body.prepTime !== undefined ? { prepTime: String(req.body.prepTime).trim() } : {}),
      ...(req.body.benefitEn !== undefined ? { benefitEn: String(req.body.benefitEn).trim() } : {}),
      ...(req.body.benefitHi !== undefined ? { benefitHi: String(req.body.benefitHi).trim() } : {}),
      ...(req.body.ingredientsEn !== undefined ? { ingredientsEn: String(req.body.ingredientsEn).trim() } : {}),
      ...(req.body.ingredientsHi !== undefined ? { ingredientsHi: String(req.body.ingredientsHi).trim() } : {}),
      ...(req.body.stepsEn !== undefined ? { stepsEn: String(req.body.stepsEn).trim() } : {}),
      ...(req.body.stepsHi !== undefined ? { stepsHi: String(req.body.stepsHi).trim() } : {}),
      ...(req.body.photoUrl !== undefined ? { photoUrl: String(req.body.photoUrl).trim() } : {}),
      ...(req.body.isFeatured !== undefined ? { isFeatured: Boolean(req.body.isFeatured) } : {}),
      ...(req.body.dayNumber !== undefined && req.body.dayNumber !== '' ? { dayNumber: Number(req.body.dayNumber) } : {}),
    });
    if (!updated) return res.status(404).json({ success: false, error: 'Recipe not found' });
    return res.status(200).json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
});

router.patch('/recipes/:id/feature', authMiddleware, requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = String(req.params.id);
    const existing = RecipesCollection.read().find((r) => !r.is_deleted && (r.id === id || r._id === id));
    if (!existing) return res.status(404).json({ success: false, error: 'Recipe not found' });
    const nextFeatured = req.body?.isFeatured !== undefined ? Boolean(req.body.isFeatured) : !existing.isFeatured;
    const updated = await RecipesCollection.update(id, { isFeatured: nextFeatured });
    return res.status(200).json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
});

router.delete('/recipes/:id', authMiddleware, requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const deleted = await RecipesCollection.softDelete({ id: String(req.params.id) });
    if (!deleted) return res.status(404).json({ success: false, error: 'Recipe not found' });
    return res.status(200).json({ success: true, message: 'Recipe deleted' });
  } catch (error) {
    next(error);
  }
});

// ==================== CONCEPTION-HELPING POSES ====================
router.get('/conception-poses', async (req: Request, res: Response, next: NextFunction) => {
  try {
    let items = ConceptionPosesCollection.read().filter((p) => !p.is_deleted);
    if (items.length === 0) {
      for (const p of SEED_CONCEPTION_POSES) await ConceptionPosesCollection.insert(p);
      items = ConceptionPosesCollection.read().filter((p) => !p.is_deleted);
    }
    const courseId = typeof req.query.courseId === 'string' ? req.query.courseId.trim() : '';
    if (courseId && courseId !== 'all') {
      const normalized = courseId.includes('beej') || courseId.includes('garbhd') ? 'beej_sanskar' : courseId;
      items = items.filter((p) => !p.courseId || p.courseId === 'all' || p.courseId === courseId || p.courseId === normalized);
    }
    return res.status(200).json({ success: true, data: items });
  } catch (error) {
    next(error);
  }
});

router.post('/conception-poses', authMiddleware, requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { titleEn, titleHi, courseId, category, categoryLabelEn, categoryLabelHi, duration, bestPhaseEn, bestPhaseHi, benefitEn, benefitHi, stepsEn, stepsHi, precautionsEn, precautionsHi, photoUrl, videoUrl } = req.body;
    if (!titleEn) return res.status(400).json({ success: false, error: 'titleEn is required' });
    const created = await ConceptionPosesCollection.insert({
      id: `pose_${Date.now()}`,
      courseId: String(courseId || 'beej_sanskar').trim(),
      category: String(category || 'pelvic').trim(),
      categoryLabelEn: String(categoryLabelEn || category || 'Fertility Pose').trim(),
      categoryLabelHi: String(categoryLabelHi || categoryLabelEn || 'योगासन').trim(),
      titleEn: String(titleEn).trim(),
      titleHi: String(titleHi || titleEn).trim(),
      duration: String(duration || '5 mins').trim(),
      bestPhaseEn: String(bestPhaseEn || 'Follicular & Ovulation Phase').trim(),
      bestPhaseHi: String(bestPhaseHi || bestPhaseEn || 'फॉलिक्युलर व ओव्यूलेशन चरण').trim(),
      benefitEn: String(benefitEn || '').trim(),
      benefitHi: String(benefitHi || benefitEn || '').trim(),
      stepsEn: String(stepsEn || '').trim(),
      stepsHi: String(stepsHi || stepsEn || '').trim(),
      precautionsEn: String(precautionsEn || '').trim(),
      precautionsHi: String(precautionsHi || precautionsEn || '').trim(),
      photoUrl: String(photoUrl || '').trim(),
      videoUrl: String(videoUrl || '').trim(),
    });
    return res.status(201).json({ success: true, data: created });
  } catch (error) {
    next(error);
  }
});

router.put('/conception-poses/:id', authMiddleware, requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const updated = await ConceptionPosesCollection.update(String(req.params.id), {
      ...(req.body.courseId !== undefined ? { courseId: String(req.body.courseId).trim() } : {}),
      ...(Array.isArray(req.body.linkedCourses) ? { linkedCourses: req.body.linkedCourses.map((c: any) => String(c).trim()).filter(Boolean) } : {}),
      ...(req.body.category !== undefined ? { category: String(req.body.category).trim() } : {}),
      ...(req.body.categoryLabelEn !== undefined ? { categoryLabelEn: String(req.body.categoryLabelEn).trim() } : {}),
      ...(req.body.categoryLabelHi !== undefined ? { categoryLabelHi: String(req.body.categoryLabelHi).trim() } : {}),
      ...(req.body.titleEn !== undefined ? { titleEn: String(req.body.titleEn).trim() } : {}),
      ...(req.body.titleHi !== undefined ? { titleHi: String(req.body.titleHi).trim() } : {}),
      ...(req.body.duration !== undefined ? { duration: String(req.body.duration).trim() } : {}),
      ...(req.body.bestPhaseEn !== undefined ? { bestPhaseEn: String(req.body.bestPhaseEn).trim() } : {}),
      ...(req.body.bestPhaseHi !== undefined ? { bestPhaseHi: String(req.body.bestPhaseHi).trim() } : {}),
      ...(req.body.benefitEn !== undefined ? { benefitEn: String(req.body.benefitEn).trim() } : {}),
      ...(req.body.benefitHi !== undefined ? { benefitHi: String(req.body.benefitHi).trim() } : {}),
      ...(req.body.stepsEn !== undefined ? { stepsEn: String(req.body.stepsEn).trim() } : {}),
      ...(req.body.stepsHi !== undefined ? { stepsHi: String(req.body.stepsHi).trim() } : {}),
      ...(req.body.precautionsEn !== undefined ? { precautionsEn: String(req.body.precautionsEn).trim() } : {}),
      ...(req.body.precautionsHi !== undefined ? { precautionsHi: String(req.body.precautionsHi).trim() } : {}),
      ...(req.body.photoUrl !== undefined ? { photoUrl: String(req.body.photoUrl).trim() } : {}),
      ...(req.body.videoUrl !== undefined ? { videoUrl: String(req.body.videoUrl).trim() } : {}),
    });
    if (!updated) return res.status(404).json({ success: false, error: 'Pose not found' });
    return res.status(200).json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
});

router.delete('/conception-poses/:id', authMiddleware, requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const deleted = await ConceptionPosesCollection.softDelete({ id: String(req.params.id) });
    if (!deleted) return res.status(404).json({ success: false, error: 'Pose not found' });
    return res.status(200).json({ success: true, message: 'Pose deleted' });
  } catch (error) {
    next(error);
  }
});

// ==================== UNIFIED CLOUDINARY MEDIA UPLOAD (PHOTO, AUDIO, VIDEO) ====================
router.post('/upload-media', authMiddleware, requireCourseManager, uploadMedia.single('file'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, error: 'No media file provided' });
    }
    const cloudFile = req.file as Express.Multer.File & { url?: string; publicId?: string; format?: string };
    const url = cloudFile.url || `/uploads/media/${req.file.filename}`;
    return res.status(200).json({
      success: true,
      url,
      publicId: cloudFile.publicId || null,
      format: cloudFile.format || null,
      storage: cloudFile.url ? 'cloudinary' : 'local',
    });
  } catch (error) {
    next(error);
  }
});

// ==================== UNIFIED APP UI TEXT & SECTION CONFIG ====================
router.get('/ui-config', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const stored = AppUiConfigCollection.read().find((c) => c.id === 'global');
    return res.status(200).json({
      success: true,
      data: { ...DEFAULT_UI_CONFIG, ...(stored || {}) },
    });
  } catch (error) {
    next(error);
  }
});

router.put('/ui-config', authMiddleware, requireCourseManager, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const current = AppUiConfigCollection.read().find((c) => c.id === 'global');
    const nextConfig: IAppUiConfig = {
      ...DEFAULT_UI_CONFIG,
      ...(current || {}),
      ...req.body,
      id: 'global',
      updatedAt: new Date().toISOString(),
    };
    if (current) {
      await AppUiConfigCollection.update('global', nextConfig);
    } else {
      await AppUiConfigCollection.insert(nextConfig);
    }
    return res.status(200).json({ success: true, data: nextConfig });
  } catch (error) {
    next(error);
  }
});

// ==================== INDEPENDENT COURSE TOOLS & LINKED ACTIVITIES ====================
interface ICourseToolEntry {
  id: string;
  title: string;
  subtitle?: string;
  details?: string;
  mediaUrl?: string;
  isFeatured?: boolean;
  linkedCourses?: string[];
  createdAt?: string;
}

interface ICourseToolRecord {
  id: string;
  _id?: string;
  title: string;
  emoji: string;
  description: string;
  toolType: string;
  bannerUrl?: string;
  linkedCourses: string[];
  entries?: ICourseToolEntry[];
  is_deleted?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

const CourseToolsCollection = new JsonCollection<ICourseToolRecord>('course_tools');

const SEED_COURSE_TOOLS: ICourseToolRecord[] = [
  {
    id: 'tool_fertility_tracker',
    title: 'Fertility tracker',
    emoji: '🌸',
    description: 'Track ovulation, cycle length, basal body temperature (BBT), cervical mucus & auspicious conception Muhurat window.',
    toolType: 'fertility_tracker',
    linkedCourses: ['beej_sanskar', 'garbhdhaan_sanskar'],
    entries: [
      {
        id: 'ent_ft_1',
        title: 'Ovulation & Fertile Window Calculator',
        subtitle: 'Cycle Days 11–16 (Peak Fertility)',
        details: 'Log Last Period Date (LMP) and average cycle length (26–32 days) to auto-compute ovulation day, 6-day fertile window, and next cycle prediction.',
        isFeatured: true,
        linkedCourses: ['beej_sanskar', 'garbhdhaan_sanskar'],
      },
      {
        id: 'ent_ft_2',
        title: 'Basal Body Temperature (BBT) & Mucus Log',
        subtitle: 'Daily Morning 6:30 AM Check',
        details: 'Record waking BBT (°F/°C) and cervical mucus quality (egg-white / creamy / dry) to confirm LH surge and luteal phase stability.',
        isFeatured: true,
        linkedCourses: ['beej_sanskar', 'garbhdhaan_sanskar'],
      },
      {
        id: 'ent_ft_3',
        title: 'Auspicious Garbhadhana Muhurat Sync',
        subtitle: 'Panchang & Nakshatra Alignment',
        details: 'Cross-references fertile window days with favorable Chandra Bala, Tithi, and Nakshatra windows guided by our Vedic astrologer.',
        isFeatured: false,
        linkedCourses: ['beej_sanskar', 'garbhdhaan_sanskar'],
      },
    ],
  },
  {
    id: 'tool_recipes',
    title: 'Recipes',
    emoji: '🥗',
    description: 'Daily Satvik, Ayurvedic & fertility-boosting conception recipes with Featured picks, Search & Load More.',
    toolType: 'recipes',
    linkedCourses: ['beej_sanskar', 'garbhdhaan_sanskar'],
    entries: [
      {
        id: 'ent_rec_1',
        title: 'Shatavari & Kesar Milk (Beej Shuddhi Tonic)',
        subtitle: 'Featured • Morning Rasayana',
        details: 'Warm A2 cow milk infused with Shatavari churna, 3 strands Kashmiri Kesar, cardamom & soaked almonds for reproductive nourishment.',
        isFeatured: true,
        linkedCourses: ['beej_sanskar', 'garbhdhaan_sanskar'],
      },
      {
        id: 'ent_rec_2',
        title: 'Phala Ghrita & Pomegranate Fertility Bowl',
        subtitle: 'Featured • Mid-Morning Satvik',
        details: 'Fresh pomegranate pearls, soaked black raisins, dates, pumpkin seeds & 1 tsp A2 bilona ghee to support uterine lining.',
        isFeatured: true,
        linkedCourses: ['beej_sanskar', 'garbhdhaan_sanskar'],
      },
      {
        id: 'ent_rec_3',
        title: 'Moong Dal Khichdi with Cow Ghee & Jeera',
        subtitle: 'Evening Light Digestion',
        details: 'Tridosha-balancing split yellow moong & aged basmati rice cooked with ginger, turmeric & cumin for Agni balance.',
        isFeatured: false,
        linkedCourses: ['beej_sanskar', 'garbhdhaan_sanskar'],
      },
    ],
  },
  {
    id: 'tool_daily_progress',
    title: 'Daily progress report',
    emoji: '📊',
    description: '150-day daily routine completion log, streaks, Yoga/Diet/Meditation adherence & couple check-in summary.',
    toolType: 'daily_progress',
    linkedCourses: ['beej_sanskar'],
    entries: [
      {
        id: 'ent_dp_1',
        title: '150-Day Beej Shuddhi Milestone Tracker',
        subtitle: 'Daily 10-Category Check-in',
        details: 'Tracks daily completion across Yoga, Diet, Meditation, Music, Hymn Recitation, Brainopedia, Astrology Remedies, Spiritual Corner, Pampering & Couple Bonding.',
        isFeatured: true,
        linkedCourses: ['beej_sanskar'],
      },
      {
        id: 'ent_dp_2',
        title: 'Couple Synchronization & Streak Score',
        subtitle: 'Partner Readiness Index',
        details: 'Combines both partners’ daily Sattvic habits, sleep hygiene, and stress score into a weekly readiness report for your Ayurvedic & Dietician follow-up.',
        isFeatured: false,
        linkedCourses: ['beej_sanskar'],
      },
    ],
  },
  {
    id: 'tool_conception_poses',
    title: 'Conception-helping poses',
    emoji: '🧘‍♀️',
    description: 'Fertility yoga asanas, Pranayama, Kumbhaka (breath-retention) therapy & Yoga Nidra guided sessions.',
    toolType: 'conception_poses',
    linkedCourses: ['beej_sanskar'],
    entries: [
      {
        id: 'ent_cp_1',
        title: 'Baddha Konasana (Butterfly Pose)',
        subtitle: 'Pelvic Circulation • 5 mins',
        details: 'Opens hip flexors, improves pelvic blood flow, and relieves lower-back tension during pre-conception preparation.',
        isFeatured: true,
        linkedCourses: ['beej_sanskar'],
      },
      {
        id: 'ent_cp_2',
        title: 'Viparita Karani (Legs-Up-the-Wall) & Kumbhaka',
        subtitle: 'Restorative + Breath Retention • 10 mins',
        details: 'Calms cortisol levels, balances endocrine hormones, and pairs gentle inversion with guided Nadi Shodhana & Kumbhaka.',
        isFeatured: true,
        linkedCourses: ['beej_sanskar'],
      },
    ],
  },
  {
    id: 'tool_water_intake',
    title: 'Water Intake',
    emoji: '💧',
    description: 'Daily hydration & warm water tracker for cycle and pregnancy wellness.',
    toolType: 'water_intake',
    linkedCourses: ['beej_sanskar', 'garbhdhaan_sanskar', 'garbh_sanskar'],
    entries: [
      {
        id: 'ent_wi_1',
        title: 'Daily Hydration & Warm Water Goal',
        subtitle: '8–10 Glasses / Day',
        details: 'Tracks daily water intake and warm herbal hydration reminders.',
        isFeatured: true,
        linkedCourses: ['beej_sanskar', 'garbhdhaan_sanskar', 'garbh_sanskar'],
      },
    ],
  },
  {
    id: 'tool_music',
    title: 'Music',
    emoji: '🎵',
    description: '432Hz Classical Ragas (Bhairav, Yaman, Bageshri) & instrumental soothing melodies for mind-body harmony.',
    toolType: 'music',
    linkedCourses: ['beej_sanskar', 'garbhdhaan_sanskar', 'garbh_sanskar'],
    entries: [
      {
        id: 'ent_mus_1',
        title: 'Raga Yaman — Evening Peace & Conception Harmony',
        subtitle: '432Hz Bansuri & Santoor • 15 mins',
        details: 'Listen together as a couple before Sandhya Prarthana to lower stress and cultivate Sattvic emotional resonance.',
        isFeatured: true,
        linkedCourses: ['beej_sanskar', 'garbhdhaan_sanskar', 'garbh_sanskar'],
      },
      {
        id: 'ent_mus_2',
        title: 'Raga Bhairav — Morning Prana Awakening',
        subtitle: '432Hz Veena Instrumental • 12 mins',
        details: 'Ideal background melody for morning Pranayama, Meditation, and positive sankalpa affirmations.',
        isFeatured: false,
        linkedCourses: ['beej_sanskar', 'garbh_sanskar'],
      },
    ],
  },
  // ==================== GARBH SANSKAR & PREGNANCY SYSTEM TOOLS ====================
  {
    id: 'tool_kick_counter',
    title: 'Baby Kick Counter',
    emoji: '👣',
    description: 'Track fetal movements, 10-kick session timer, daily movement history & pattern alerts.',
    toolType: 'kick_counter',
    linkedCourses: ['garbh_sanskar'],
    entries: [
      { id: 'ent_kc_1', title: 'Count-to-10 Kick Timer', subtitle: 'Daily Fetal Movement Log', details: 'Tap on every baby kick or flutter after meals to record 10 movements within 2 hours.', isFeatured: true },
      { id: 'ent_kc_2', title: 'Weekly Movement Trend Report', subtitle: 'Trimester 2 & 3 Insights', details: 'Visualizes active hours, average time to 10 kicks, and doctor-ready export.', isFeatured: false },
    ],
  },
  {
    id: 'tool_baby_bump',
    title: 'Baby Bump Photo Diary',
    emoji: '🤰',
    description: 'Capture weekly pregnancy bump photos, milestone captions & trimester memory timeline.',
    toolType: 'baby_bump',
    linkedCourses: ['garbh_sanskar'],
    entries: [
      { id: 'ent_bb_1', title: 'Weekly Bump Milestone Frame', subtitle: 'Weeks 4 to 40', details: 'Upload weekly bump photos with baby fruit-size comparison and personal notes.', isFeatured: true },
    ],
  },
  {
    id: 'tool_garbh_samvad',
    title: 'Garbh Samvad Audio',
    emoji: '🎙️',
    description: 'Guided mother-father-baby bonding conversations, affirmations & womb communication.',
    toolType: 'garbh_samvad',
    linkedCourses: ['garbh_sanskar'],
    entries: [
      { id: 'ent_gs_1', title: 'Morning & Bedtime Garbh Samvad', subtitle: 'Daily Baby Talk • 10 mins', details: 'Guided loving dialogue scripts for mother and father to nurture baby emotional security.', isFeatured: true },
    ],
  },
  {
    id: 'tool_pregnancy_tracker',
    title: 'Week-by-Week Pregnancy Tracker',
    emoji: '🗓️',
    description: '40-week fetal growth, Vedic Sanskar milestones (Sankalp, Pumsavana, Simantonnayana) & checkups.',
    toolType: 'pregnancy_tracker',
    linkedCourses: ['garbh_sanskar'],
    entries: [
      { id: 'ent_pt_1', title: 'Trimester & Sanskar Milestone Guide', subtitle: 'Weeks 1–40', details: 'Tracks fetal organ development alongside Vedic month themes from Srishti to Janma.', isFeatured: true },
    ],
  },
  {
    id: 'tool_mood_calming',
    title: 'Mood & Calming Therapy',
    emoji: '🕊️',
    description: 'Emotional check-ins, breathing exercises, anxiety relief & soothing affirmations.',
    toolType: 'mood_calming',
    linkedCourses: ['garbh_sanskar', 'post_natal'],
    entries: [
      { id: 'ent_mc_1', title: 'Daily Mood & Stress Check-In', subtitle: '2-Minute Calming Reset', details: 'Log daily mood, gratitude, and play instant calming breathwork audio.', isFeatured: true },
    ],
  },
  {
    id: 'tool_brainopedia_library',
    title: 'Brainopedia & Stories Library',
    emoji: '📚',
    description: 'Puzzles, riddles, Panchatantra & inspirational stories, and Vedic brain-building reads.',
    toolType: 'brainopedia',
    linkedCourses: ['beej_sanskar', 'garbh_sanskar', 'bal_sanskar'],
    entries: [
      { id: 'ent_br_1', title: 'Daily Brainopedia & Logic Puzzles', subtitle: 'Cognitive & Value Enrichment', details: 'Curated puzzles, riddles, and wisdom stories designed for maternal & child intellect.', isFeatured: true },
    ],
  },
  // ==================== ASTROLOGY & KUNDALI TOOLS ====================
  {
    id: 'tool_kundali_form',
    title: 'Couple Kundali & Birth Details Form',
    emoji: '🔮',
    description: 'Collect Name, Date of Birth (DOB), Place of Birth (POB) & Time of Birth (TOB) of both partners.',
    toolType: 'kundali',
    linkedCourses: ['astrology', 'beej_sanskar'],
    entries: [
      { id: 'ent_kf_1', title: 'Partner 1 & Partner 2 Birth Chart Intake', subtitle: 'DOB • POB • TOB Form', details: 'Submits accurate birth coordinates for Ashtakoota, Nakshatra & Muhurat analysis.', isFeatured: true },
    ],
  },
  {
    id: 'tool_horoscope_remedies',
    title: 'Horoscope, Gemstone & Remedies PDF',
    emoji: '📜',
    description: 'Personalized horoscope analysis, gemstone advice, Vedic remedies & downloadable PDF report.',
    toolType: 'astrology_pdf',
    linkedCourses: ['astrology'],
    entries: [
      { id: 'ent_hr_1', title: 'Astrologer Consultation & PDF Report', subtitle: '₹2,100 (No PDF) / ₹3,100 (With Kundali PDF)', details: 'Includes Zoom consultation link, gemstone guidance, and personalized Vedic remedies PDF.', isFeatured: true },
    ],
  },
  // ==================== BAL SANSKAR TOOLS ====================
  {
    id: 'tool_story_library',
    title: 'Story library',
    emoji: '📖',
    description: 'Moral, mythological & cultural stories for Bal Sanskar character building.',
    toolType: 'story_library',
    linkedCourses: ['bal_sanskar'],
    entries: [
      { id: 'ent_sl_1', title: 'Prahlad, Dhruva & Abhimanyu Value Stories', subtitle: 'Illustrated & Audio Stories', details: 'Age-appropriate Vedic character stories teaching courage, truthfulness, and compassion.', isFeatured: true },
    ],
  },
  {
    id: 'tool_shloka_audio',
    title: 'Shloka audio',
    emoji: '🕉️',
    description: 'Daily Sanskrit shlokas & mantras with pronunciation guide and meaning.',
    toolType: 'shloka_audio',
    linkedCourses: ['bal_sanskar', 'garbh_sanskar'],
    entries: [
      { id: 'ent_sa_1', title: 'Morning & Bedtime Shloka Chants', subtitle: 'Gayatri, Saraswati Vandana & Shanti Path', details: 'Repeat-after-me child-friendly shloka audio tracks with Hindi & English meanings.', isFeatured: true },
    ],
  },
  {
    id: 'tool_vedic_knowledge',
    title: 'Vedic knowledge & Sanskar Rituals',
    emoji: '🪔',
    description: 'Naamkaran (Nakshatra & Numerology), Nishkraman, Annaprashan, Chudakarm, Karnavedha & Vidyarambh.',
    toolType: 'vedic_knowledge',
    linkedCourses: ['bal_sanskar'],
    entries: [
      { id: 'ent_vk_1', title: '6 Core Childhood Vedic Sanskars', subtitle: 'Ritual Guide & Muhurat', details: 'Step-by-step guidance for Naamkaran (Nakshatra/Numerology), Nishkraman, Annaprashan, Chudakarm, Karnavedha & Vidyarambh.', isFeatured: true },
    ],
  },
  {
    id: 'tool_iq_activities',
    title: 'IQ activities',
    emoji: '🧩',
    description: 'Memory, pattern recognition, logic puzzles & creative brain-boosting exercises.',
    toolType: 'iq_activities',
    linkedCourses: ['bal_sanskar', 'prodigy'],
    entries: [
      { id: 'ent_iq_1', title: 'Daily Pattern & Memory Challenges', subtitle: 'Interactive Brain Games', details: 'Fun visual memory, matching, and reasoning games tailored for growing minds.', isFeatured: true },
    ],
  },
  {
    id: 'tool_bal_audio',
    title: 'Audio Library (Bal Sanskar)',
    emoji: '🎧',
    description: 'Soothing Vedic chants, lullabies & focus melodies for children.',
    toolType: 'bal_audio',
    linkedCourses: ['bal_sanskar'],
    entries: [
      { id: 'ent_ba_1', title: 'Calm Focus & Sleep Audio Pack', subtitle: 'Flute & Tanpura Meditations', details: 'Helps children settle before study time or bedtime.', isFeatured: true },
    ],
  },
  // ==================== POST-NATAL CARE TOOLS (7 TOOLS) ====================
  {
    id: 'tool_baby_weight',
    title: 'Baby weight tracker',
    emoji: '⚖️',
    description: 'Track newborn weight gain milestones across the 5-month post-natal journey.',
    toolType: 'baby_weight',
    linkedCourses: ['post_natal'],
    entries: [
      { id: 'ent_bw_1', title: 'Weekly Baby Weight Log', subtitle: 'WHO Growth Curve Reference', details: 'Record baby weight in kg/g and monitor healthy post-natal growth.', isFeatured: true },
    ],
  },
  {
    id: 'tool_baby_sleep',
    title: 'Baby sleep-time tracker',
    emoji: '😴',
    description: 'Log daytime naps, night sleep duration & soothing lullaby routines.',
    toolType: 'baby_sleep',
    linkedCourses: ['post_natal'],
    entries: [
      { id: 'ent_bs_1', title: 'Sleep & Nap Duration Log', subtitle: 'Day & Night Cycles', details: 'Track total sleep hours, lay-down posture tips, and calming lullabies.', isFeatured: true },
    ],
  },
  {
    id: 'tool_moment_capture',
    title: 'Moment capture',
    emoji: '📸',
    description: 'Save baby firsts — first smile, roll-over, massage & family milestones.',
    toolType: 'moment_capture',
    linkedCourses: ['post_natal'],
    entries: [
      { id: 'ent_moc_1', title: 'Post-Natal Memory Scrapbook', subtitle: '5-Month Milestone Album', details: 'Capture precious baby photos and milestone dates securely.', isFeatured: true },
    ],
  },
  {
    id: 'tool_feeding_tracker',
    title: 'Feeding tracker',
    emoji: '🍼',
    description: 'Track breastfeeding side, duration, burping & hiccup notes.',
    toolType: 'feeding_tracker',
    linkedCourses: ['post_natal'],
    entries: [
      { id: 'ent_feed_1', title: 'Nursing & Burping Log', subtitle: 'Left / Right / Bottle Timer', details: 'Includes latch posture tips, burping technique & lactation nutrition reminders.', isFeatured: true },
    ],
  },
  {
    id: 'tool_vaccination_tracker',
    title: 'Vaccination tracker',
    emoji: '💉',
    description: 'Immunization schedule, due-date reminders & completed vaccine records.',
    toolType: 'vaccination_tracker',
    linkedCourses: ['post_natal'],
    entries: [
      { id: 'ent_vac_1', title: '0–5 Month Immunization Checklist', subtitle: 'BCG, OPV, Hep-B, Pentavalent, Rotavirus', details: 'Mark vaccines completed and get timely pediatric reminders.', isFeatured: true },
    ],
  },
  {
    id: 'tool_recovery_tracker',
    title: 'Recovery tracker',
    emoji: '🩺',
    description: 'Track mother post-delivery recovery (Normal / C-section), rest, massage & checkups.',
    toolType: 'recovery_tracker',
    linkedCourses: ['post_natal'],
    entries: [
      { id: 'ent_recov_1', title: 'Postpartum Healing & Self-Care Log', subtitle: 'Normal & C-Section Support', details: 'Tracks physical rest, breast care, gentle postpartum yoga, and energy levels.', isFeatured: true },
    ],
  },
  {
    id: 'tool_mothers_diary',
    title: "Mother's diary (notes pad)",
    emoji: '📝',
    description: 'Private journal for mother thoughts, gratitude, baby observations & doctor questions.',
    toolType: 'mothers_diary',
    linkedCourses: ['post_natal'],
    entries: [
      { id: 'ent_md_1', title: 'Daily Motherhood Reflection Pad', subtitle: 'Private Notes & Reminders', details: 'Write daily notes, emotional check-ins, and questions for Meri Apni Sakhi.', isFeatured: true },
    ],
  },
  // ==================== PRODIGY (0–6 YRS) TOOLS ====================
  {
    id: 'tool_age_slab_selector',
    title: 'Age Slab Selector (0–36m)',
    emoji: '📅',
    description: 'Select child slab: 0–6m, 6–12m, 12–18m, 18–24m, or 24–36m for tailored daily activities.',
    toolType: 'slab_selector',
    linkedCourses: ['prodigy'],
    entries: [
      { id: 'ent_ass_1', title: '5 Age-Specific Neuro Slabs', subtitle: '0–6m to 24–36m', details: 'Unlocks age-appropriate sensory, motor, cognitive, emotional, social & language activities.', isFeatured: true },
    ],
  },
  {
    id: 'tool_prodigy_kit',
    title: 'Prodigy Kit Option (With / Without Kit)',
    emoji: '🎁',
    description: 'Physical flashcard & sensory development kit selection paired with digital curriculum.',
    toolType: 'kit_option',
    linkedCourses: ['prodigy'],
    entries: [
      { id: 'ent_pk_1', title: 'With Kit vs Without Kit Plan', subtitle: 'Home Delivery Sensory Box', details: 'Includes contrast cards, wooden motor toys, and parent activity cards.', isFeatured: true },
    ],
  },
  {
    id: 'tool_dev_videos_guides',
    title: 'Development Videos & Guidelines',
    emoji: '🎬',
    description: 'Activity videos & written guidelines across Sensory, Motor, Cognitive, Emotional, Social & Language.',
    toolType: 'dev_videos',
    linkedCourses: ['prodigy'],
    entries: [
      { id: 'ent_dv_1', title: '6 Core Child Development Domains', subtitle: 'Video + Step-by-Step Guide', details: 'Daily 15-minute parent-child stimulation videos and printable instructions.', isFeatured: true },
    ],
  },
  // ==================== PARENTING TOOLS ====================
  {
    id: 'tool_discipline_tracker',
    title: 'Discipline tracker',
    emoji: '📋',
    description: 'Track positive routines, screen-time limits, bedtime consistency & calm behaviour habits.',
    toolType: 'discipline_tracker',
    linkedCourses: ['parenting'],
    entries: [
      { id: 'ent_dt_1', title: 'Daily Positive Habit Checklist', subtitle: 'Tantrum & Screen-Time Balance', details: 'Log daily routine adherence without harshness using gentle positive reinforcement.', isFeatured: true },
    ],
  },
  {
    id: 'tool_progress_tracker',
    title: 'Progress tracker (Mera Sitara Stars)',
    emoji: '⭐',
    description: 'Colourful star chart linked to Parenting activities — earn +1 Sitara for each completed task.',
    toolType: 'progress_tracker',
    linkedCourses: ['parenting'],
    entries: [
      { id: 'ent_mep_1', title: 'Mera Sitara Colourful Star Board', subtitle: '11-Module Activity Rewards', details: 'Celebrates child milestones across Santan Values, Communication, and Learning Through Play.', isFeatured: true },
    ],
  },
  {
    id: 'tool_parenting_expert_qa',
    title: 'Expert Support Q&A',
    emoji: '👩‍⚕️',
    description: 'Direct access to child development specialists, astrologers & parenting counsellors.',
    toolType: 'expert_qa',
    linkedCourses: ['parenting'],
    entries: [
      { id: 'ent_peq_1', title: 'Child Behaviour & Astro-Parenting Desk', subtitle: 'Expert Guidance', details: 'Submit child development questions and book 1-on-1 parenting sessions.', isFeatured: true },
    ],
  },
];

router.get('/course-tools', async (req: Request, res: Response, next: NextFunction) => {
  try {
    let items = CourseToolsCollection.read().filter((t) => !t.is_deleted);
    const existingIds = new Set(items.map((t) => t.id));
    let seededAny = false;
    for (const seed of SEED_COURSE_TOOLS) {
      if (!existingIds.has(seed.id)) {
        await CourseToolsCollection.insert(seed);
        seededAny = true;
      }
    }
    if (seededAny) {
      items = CourseToolsCollection.read().filter((t) => !t.is_deleted);
    }
    const courseId = typeof req.query.courseId === 'string' ? req.query.courseId.trim() : '';
    if (courseId && courseId !== 'all') {
      items = items.filter((t) => {
        const linked = Array.isArray(t.linkedCourses) ? t.linkedCourses : [];
        return linked.includes('all') || linked.includes(courseId);
      });
    }
    return res.status(200).json({ success: true, data: items });
  } catch (error) {
    next(error);
  }
});

router.post('/course-tools', authMiddleware, requireCourseManager, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { title, emoji, description, toolType, bannerUrl, linkedCourses, entries } = req.body;
    if (!title) return res.status(400).json({ success: false, error: 'Tool title is required' });
    const created = await CourseToolsCollection.insert({
      id: `tool_${Date.now()}`,
      title: String(title).trim(),
      emoji: String(emoji || '🛠️').trim(),
      description: String(description || '').trim(),
      toolType: String(toolType || 'custom').trim(),
      ...(bannerUrl ? { bannerUrl: String(bannerUrl).trim() } : {}),
      linkedCourses: Array.isArray(linkedCourses) && linkedCourses.length > 0 ? linkedCourses : ['all'],
      entries: Array.isArray(entries) ? entries : [],
    });
    return res.status(201).json({ success: true, data: created });
  } catch (error) {
    next(error);
  }
});

router.put('/course-tools/:id', authMiddleware, requireCourseManager, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const updated = await CourseToolsCollection.update(String(req.params.id), {
      ...(req.body.title !== undefined ? { title: String(req.body.title).trim() } : {}),
      ...(req.body.emoji !== undefined ? { emoji: String(req.body.emoji).trim() } : {}),
      ...(req.body.description !== undefined ? { description: String(req.body.description).trim() } : {}),
      ...(req.body.toolType !== undefined ? { toolType: String(req.body.toolType).trim() } : {}),
      ...(req.body.bannerUrl !== undefined ? { bannerUrl: String(req.body.bannerUrl).trim() } : {}),
      ...(Array.isArray(req.body.linkedCourses) ? { linkedCourses: req.body.linkedCourses } : {}),
      ...(Array.isArray(req.body.entries) ? { entries: req.body.entries } : {}),
    });
    if (!updated) return res.status(404).json({ success: false, error: 'Course tool not found' });
    return res.status(200).json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
});

router.delete('/course-tools/:id', authMiddleware, requireCourseManager, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const deleted = await CourseToolsCollection.softDelete({ id: String(req.params.id) });
    if (!deleted) return res.status(404).json({ success: false, error: 'Course tool not found' });
    return res.status(200).json({ success: true, message: 'Course tool deleted' });
  } catch (error) {
    next(error);
  }
});

// ==================== AUDIO & STORY CATEGORIES (PER COURSE) ====================
const DEFAULT_LIBRARY_CATEGORIES = [
  { id: 'cat_raagas', courseId: 'all', name: '432Hz Raagas', slug: 'raagas', type: 'audio', description: 'Classical ragas & harmonic calming melodies', bannerUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=600&q=80' },
  { id: 'cat_mantras', courseId: 'all', name: 'Vedic Mantras', slug: 'mantras', type: 'audio', description: 'Sacred Vedic chants & shlokas', bannerUrl: 'https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?w=600&q=80' },
  { id: 'cat_lullabies', courseId: 'all', name: 'Womb Lullabies', slug: 'lullabies', type: 'audio', description: 'Gentle lullabies & soothing voice tracks', bannerUrl: 'https://images.unsplash.com/photo-1519689680058-324335c77eba?w=600&q=80' },
  { id: 'cat_krishna', courseId: 'all', name: 'Shri Krishna Leela', slug: 'krishna', type: 'story', description: 'Inspiring Krishna stories & divine wisdom', bannerUrl: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?w=600&q=80' },
  { id: 'cat_shaurya', courseId: 'all', name: 'Mahabharata & Bravery', slug: 'shaurya', type: 'story', description: 'Valor, resilience & character stories', bannerUrl: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=600&q=80' },
  { id: 'cat_shakti', courseId: 'all', name: 'Devi & Shakti', slug: 'shakti', type: 'story', description: 'Inner strength, dignity & maternal grace', bannerUrl: 'https://images.unsplash.com/photo-1544717305-2782549b5136?w=600&q=80' },
];

router.get('/library-categories', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const courseId = String(req.query.courseId || req.query.programId || 'all').trim();
    const stored = AppUiConfigCollection.read().find((c) => c.id === 'global') as any;
    let allCats: any[] = Array.isArray(stored?.libraryCategories) ? stored.libraryCategories : [];
    if (allCats.length === 0) {
      allCats = DEFAULT_LIBRARY_CATEGORIES;
    }
    const filtered =
      courseId && courseId !== 'all'
        ? allCats.filter((c) => c.courseId === courseId || c.courseId === 'all')
        : allCats;
    return res.status(200).json({ success: true, data: filtered });
  } catch (error) {
    next(error);
  }
});

router.post('/library-categories', authMiddleware, requireCourseManager, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const name = String(req.body.name || '').trim();
    if (!name) return res.status(400).json({ success: false, error: 'Category name is required' });
    const courseId = String(req.body.courseId || 'all').trim();
    const slug =
      String(req.body.slug || '')
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_|_$/g, '') || `cat_${Date.now()}`;

    const current = (AppUiConfigCollection.read().find((c) => c.id === 'global') as any) || {
      ...DEFAULT_UI_CONFIG,
      id: 'global',
    };
    const existingCats: any[] = Array.isArray(current.libraryCategories) && current.libraryCategories.length > 0
      ? current.libraryCategories
      : [...DEFAULT_LIBRARY_CATEGORIES];

    const created = {
      id: `libcat_${Date.now()}`,
      courseId,
      name,
      slug,
      type: req.body.type === 'audio' || req.body.type === 'story' ? req.body.type : 'both',
      description: String(req.body.description || '').trim(),
      bannerUrl: String(req.body.bannerUrl || '').trim(),
      createdAt: new Date().toISOString(),
    };

    const nextConfig: IAppUiConfig = {
      ...DEFAULT_UI_CONFIG,
      ...current,
      id: 'global',
      libraryCategories: [...existingCats, created],
      updatedAt: new Date().toISOString(),
    } as any;

    if (AppUiConfigCollection.read().find((c) => c.id === 'global')) {
      await AppUiConfigCollection.update('global', nextConfig);
    } else {
      await AppUiConfigCollection.insert(nextConfig);
    }
    return res.status(201).json({ success: true, data: created });
  } catch (error) {
    next(error);
  }
});

router.put('/library-categories/:id', authMiddleware, requireCourseManager, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const targetId = String(req.params.id);
    const current = (AppUiConfigCollection.read().find((c) => c.id === 'global') as any) || {
      ...DEFAULT_UI_CONFIG,
      id: 'global',
    };
    const existingCats: any[] = Array.isArray(current.libraryCategories) && current.libraryCategories.length > 0
      ? current.libraryCategories
      : [...DEFAULT_LIBRARY_CATEGORIES];

    const idx = existingCats.findIndex((c) => c.id === targetId);
    if (idx === -1) return res.status(404).json({ success: false, error: 'Category not found' });

    const updatedCat = {
      ...existingCats[idx],
      ...(req.body.name !== undefined ? { name: String(req.body.name).trim() } : {}),
      ...(req.body.description !== undefined ? { description: String(req.body.description).trim() } : {}),
      ...(req.body.bannerUrl !== undefined ? { bannerUrl: String(req.body.bannerUrl).trim() } : {}),
      ...(req.body.type !== undefined ? { type: req.body.type } : {}),
      ...(req.body.courseId !== undefined ? { courseId: String(req.body.courseId).trim() } : {}),
    };
    const nextCats = [...existingCats];
    nextCats[idx] = updatedCat;

    await AppUiConfigCollection.update('global', {
      ...DEFAULT_UI_CONFIG,
      ...current,
      id: 'global',
      libraryCategories: nextCats,
      updatedAt: new Date().toISOString(),
    } as any);
    return res.status(200).json({ success: true, data: updatedCat });
  } catch (error) {
    next(error);
  }
});

router.delete('/library-categories/:id', authMiddleware, requireCourseManager, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const targetId = String(req.params.id);
    const current = (AppUiConfigCollection.read().find((c) => c.id === 'global') as any) || {
      ...DEFAULT_UI_CONFIG,
      id: 'global',
    };
    const existingCats: any[] = Array.isArray(current.libraryCategories) && current.libraryCategories.length > 0
      ? current.libraryCategories
      : [...DEFAULT_LIBRARY_CATEGORIES];

    const nextCats = existingCats.filter((c) => c.id !== targetId);
    await AppUiConfigCollection.update('global', {
      ...DEFAULT_UI_CONFIG,
      ...current,
      id: 'global',
      libraryCategories: nextCats,
      updatedAt: new Date().toISOString(),
    } as any);
    return res.status(200).json({ success: true, message: 'Category deleted' });
  } catch (error) {
    next(error);
  }
});

export default router;
