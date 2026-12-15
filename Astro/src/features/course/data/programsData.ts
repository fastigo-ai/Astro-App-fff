export interface ProgramTier {
  id: string;
  name: string;
  hindiName: string;
  tagline: string;
  badge?: string;
  duration: string;
  durationDays?: number;
  durationMonths: number;
  originalPrice: number;
  calculatedPrice: number;
  discountPercent: number;
  gstPercent?: number;
  gstInclusive?: boolean;
  platformFee?: number;
  monthlyRate: string;
  highlightText: string;
  features: string[];
}

export interface ProgramModule {
  title: string;
  hindiTitle: string;
  description: string;
  items: string[];
}

export interface ProgramTool {
  id: string;
  title: string;
  icon: string;
  description: string;
  route?: string;
}

export interface ProgramConsultation {
  title: string;
  price: number;
  note?: string;
}

export interface ProgramDetail {
  id: string;
  title: string;
  hindiTitle: string;
  subtitle: string;
  hindiSubtitle: string;
  stage: string;
  badge: string;
  badgeColor: string;
  color: string;
  rating: number;
  reviewsCount: number;
  enrolledCount: string;
  image: any;
  overview: string;
  hindiOverview: string;
  whoIsItFor: string;
  duration: string;
  gstPercent?: number;
  gstInclusive?: boolean;
  platformFee?: number;
  specializedRoute?: 'Astrology' | 'PostNatal' | 'Prodigy' | 'Parenting' | 'BalSanskar';
  tiers: ProgramTier[];
  unlockedModules: string[];
  tools?: ProgramTool[];
  consultations?: ProgramConsultation[];
  ageSlabs?: string[];
  kitOptions?: string[];
  modules: ProgramModule[];
  deliverables: string[];
  faculty: { name: string; role: string; exp: string }[];
  faqs: { q: string; a: string }[];
}

export const PROGRAMS_DATA: Record<string, ProgramDetail> = {
  beej_sanskar: {
    id: 'beej_sanskar',
    title: 'Beej Sanskar',
    hindiTitle: 'बीज संस्कार',
    subtitle: 'Before Conception Couple Preparation',
    hindiSubtitle: 'सफल एवं दिव्य गर्भधारण हेतु दंपत्ति तैयारी',
    stage: 'Before conception',
    badge: '150 DAYS',
    badgeColor: '#EC4899',
    color: '#EC4899',
    rating: 4.9,
    reviewsCount: 1680,
    enrolledCount: '4,200+ Couples',
    image: require('../../../assets/programs/beej_sanskar.jpg'),
    overview:
      'A 150-day holistic preparation programme for couples planning conception, uniting Ayurvedic detox, fertility yoga, Kumbhaka therapy, Vedic remedies, and astrological guidance.',
    hindiOverview:
      'गर्भधारण से पूर्व दंपत्ति के शारीरिक, मानसिक व आध्यात्मिक शुद्धिकरण का १५० दिवसीय संपूर्ण कार्यक्रम।',
    whoIsItFor: 'Couples preparing for healthy, conscious conception (150 days).',
    duration: '150 Days',
    unlockedModules: ['fertility', 'activities', 'diet', 'music', 'doctor_chat', 'kundli'],
    tools: [
      { id: 'fertility_tracker', title: 'Fertility Tracker', icon: '🌸', description: 'Track ovulation & fertile window', route: 'FertilityTracker' },
      { id: 'recipes', title: 'Recipes', icon: '🥗', description: 'Satvik & Ayurvedic conception recipes', route: 'FertilityRecipes' },
      { id: 'daily_progress', title: 'Daily Progress Report', icon: '📊', description: '150-day daily routine completion log', route: 'BeejDailyProgress' },
      { id: 'conception_poses', title: 'Conception-Helping Poses', icon: '🧘‍♀️', description: 'Fertility yoga, Pranayama & Kumbhaka', route: 'ConceptionPoses' },
      { id: 'water_intake', title: 'Water Intake', icon: '💧', description: 'Daily hydration & warm water tracker', route: 'WaterIntake' },
      { id: 'mood_therapy', title: 'Mood & Calm', icon: '🧘', description: 'Mood check-in, breathing & shlokas', route: 'MoodTherapy' },
    ],
    consultations: [
      { title: 'Ayurvedic Doctor (Call / Video + Prescription + Follow-up)', price: 2100 },
      { title: 'Diet and Nutrition (Fertility Diet Chart)', price: 2100 },
      { title: 'Lifestyle and Yoga (Kumbhaka & Yoga Nidra Call)', price: 2100 },
      { title: 'Astrologer (Couple DOB / POB / TOB Telephonic & Video)', price: 2100 },
    ],
    tiers: [
      {
        id: 'beej-sanskar-150',
        name: 'Beej Sanskar Complete (150 Days)',
        hindiName: 'बीज संस्कार पूर्ण कार्यक्रम (१५० दिन)',
        tagline: 'Full 150-Day Couple Conception Preparation',
        badge: 'COMPLETE PROGRAMME',
        duration: '150 Days (5 Months)',
        durationMonths: 5,
        originalPrice: 35000,
        calculatedPrice: 31000,
        discountPercent: 11,
        monthlyRate: '₹6,200/mo',
        highlightText: 'Includes Ayurvedic, Diet, Yoga & Astrologer consultations + 10 daily categories',
        features: [
          'Ayurvedic Consultation (Call/Video + Prescription + Follow-up)',
          'Dietician Consultation & Personalized Fertility Diet Chart',
          'Live Fertility Yoga, Pranayama, Kumbhaka Therapy & Yoga Nidra',
          'Astrological Consultation with both partners’ DOB, POB & TOB',
          'Tools: Fertility Tracker, Recipes, Daily Progress, Poses & Music',
          '150-Day Daily Programme across 10 holistic categories',
        ],
      },
    ],
    modules: [
      {
        title: 'Consultations (Ayurveda, Diet, Yoga & Astrology)',
        hindiTitle: 'विशेषज्ञ परामर्श (₹2,100 प्रति सत्र)',
        description: 'Call & video consultations with prescription documents, fertility diet chart, Yoga Nidra & couple Kundali.',
        items: [
          'Ayurvedic Doctor: Call/Video + Prescription + Follow-up (₹2,100)',
          'Diet & Nutrition: Dietician consult + Fertility diet chart (₹2,100)',
          'Lifestyle & Yoga: Fertility asanas, Pranayama, Kumbhaka, Yoga Nidra (₹2,100)',
          'Astrologer: Couple Name, DOB, POB, TOB Telephonic/Video consult + Remedies (₹2,100)',
        ],
      },
      {
        title: 'Daily Programme (150 Days — Part 1)',
        hindiTitle: 'दैनिक कार्यक्रम (योग, आहार, ध्यान, संगीत व स्तोत्र)',
        description: 'Structured daily practice for mind-body fertility readiness.',
        items: [
          'Yoga: Daily group yoga & monthly 1-on-1 session',
          'Diet and Nutrition: Personalized fertility diet plan',
          'Meditation: Guided meditation & Yoga Nidra (yogic sleep)',
          'Music: Classical Ragas & instrumental soothing music',
          'Hymn Recitation: Sacred Stotra recitation',
        ],
      },
      {
        title: 'Daily Programme (150 Days — Part 2)',
        hindiTitle: 'ब्रेनोपीडिया, ज्योतिष, आध्यात्म व दंपत्ति अभ्यास',
        description: 'Emotional bonding, remedies, and couple lifestyle practices.',
        items: [
          'Brainopedia: Preconception knowledge & fertility science',
          'Astrology-Based Guidance: Remedies & positive affirmations',
          'Spiritual Corner: Mantra chanting & Sandhya Prarthana',
          'Pampering: Self-care, hobby & uplifting reading',
          'Couple as a Team: Bonding & couple exercises',
        ],
      },
    ],
    deliverables: [
      '150-Day Personalized Fertility & Detox Roadmap',
      'Prescription Document & Follow-up Consultations',
      'Submitted Fertility-Based Diet Chart',
      'Couple Astrological Remedies & Affirmations',
    ],
    faculty: [
      { name: 'Dr. Harish Vyas (BAMS)', role: 'Ayurvedic Fertility Specialist', exp: '15+ Years Exp' },
      { name: 'Acharya Vidyadhar Bhatt', role: 'Vedic Astrologer', exp: '28+ Years Exp' },
    ],
    faqs: [
      {
        q: 'Are individual video consultations available separately?',
        a: 'Yes, Ayurvedic Doctor, Diet & Nutrition, Lifestyle & Yoga, and Astrologer video consultations are available at ₹2,100 each or included inside the 150-day Beej Sanskar programme.',
      },
    ],
  },

  garbhdhaan_sanskar: {
    id: 'garbhdhaan_sanskar',
    title: 'Garbhadhan',
    hindiTitle: 'गर्भाधान संस्कार',
    subtitle: 'Conception & Muhurat Planning (90 Days)',
    hindiSubtitle: 'शुभ मुहूर्त एवं वैदिक गर्भाधान साधना',
    stage: 'Conception',
    badge: '90 DAYS',
    badgeColor: '#3B82F6',
    color: '#3B82F6',
    rating: 4.9,
    reviewsCount: 1420,
    enrolledCount: '3,800+ Couples',
    image: require('../../../assets/programs/garbhdhaan_sanskar.jpg'),
    overview:
      'A 90-day sacred conception programme combining auspicious Muhurat dates, Vedic Garbhadhan ceremonies, live Sankalp rituals, Gynaecologist sessions, and Sahayata Sakhi support.',
    hindiOverview:
      'शुभ मुहूर्त, संकल्प पूजा, वैदिक मंत्र, योग, ध्यान व स्त्रीरोग विशेषज्ञ मार्गदर्शन के साथ ९० दिवसीय गर्भाधान कार्यक्रम।',
    whoIsItFor: 'Couples actively planning conception with Vedic Muhurat & medical support.',
    duration: '90 Days',
    unlockedModules: ['fertility', 'activities', 'diet', 'music', 'doctor_chat', 'live'],
    tools: [
      { id: 'fertility_tracker', title: 'Fertility Tracker', icon: '🌸', description: 'Cycle & Muhurat window alignment', route: 'FertilityTracker' },
      { id: 'recipes', title: 'Recipes', icon: '🥣', description: 'Ayurvedic satvik conception foods', route: 'FertilityRecipes' },
      { id: 'daily_progress', title: 'Daily Progress Report', icon: '📊', description: '90-day daily routine completion log', route: 'BeejDailyProgress' },
      { id: 'conception_poses', title: 'Conception-Helping Poses', icon: '🧘‍♀️', description: 'Fertility yoga & Kumbhaka breathwork', route: 'ConceptionPoses' },
      { id: 'water_intake', title: 'Water Intake', icon: '💧', description: 'Daily hydration & warm water tracker', route: 'WaterIntake' },
      { id: 'mood_therapy', title: 'Mood & Calm', icon: '🧘', description: 'Mood check-in, breathing & shlokas', route: 'MoodTherapy' },
    ],
    tiers: [
      {
        id: 'garbhadhan-90',
        name: 'Garbhadhan Complete (90 Days)',
        hindiName: 'गर्भाधान पूर्ण पैकेज (९० दिन)',
        tagline: '90-Day Sacred Conception & Muhurat Plan',
        badge: 'OFFICIAL PLAN',
        duration: '90 Days (3 Months)',
        durationMonths: 3,
        originalPrice: 13500,
        calculatedPrice: 11000,
        discountPercent: 19,
        monthlyRate: '₹3,667/mo',
        highlightText: 'Muhurat Tithis + Live Sankalp + Gynaecologist + Sahayata Sakhi',
        features: [
          'Auspicious time windows & dates based on Muhurat',
          'Garbhadhan Ceremony, Meditation & Live Sankalp Ritual',
          'Vedic Mantras, Daily Evening Prayer & Special Garbhadhan Music',
          'Yoga, Meditation, Satsang & Diet Expert guidance',
          'Live Gynaecologist Session & Astro Support',
          'Dedicated Support Companion (Sahayata Sakhi) & Special Sessions',
        ],
      },
    ],
    modules: [
      {
        title: 'Sacred Rituals & Muhurat Activities',
        hindiTitle: 'मुहूर्त, संकल्प व गर्भाधान विधि',
        description: 'Authentic Vedic ceremonies and spiritual preparation for noble conception.',
        items: [
          'Auspicious time windows and dates based on Muhurat',
          'Garbhadhan (conception) ceremony & Resolution ritual – Sankalp (live)',
          'Vedic mantras, Garbhadhan meditation session & Daily evening prayer',
          'Special Garbhadhan music & Satsang (spiritual gathering)',
        ],
      },
      {
        title: 'Health, Expert & Companion Support',
        hindiTitle: 'योग, आहार, चिकित्सक व सहायता सखी',
        description: 'Holistic physical and emotional support throughout the 90-day cycle.',
        items: [
          'Yoga, Meditation & Diet expert guidance',
          'Gynaecologist session (live)',
          'Support companion (Sahayata Sakhi)',
          'Astro support & Special sessions',
        ],
      },
    ],
    deliverables: [
      'Personalized Muhurat Conception Calendar',
      'Live Sankalp & Garbhadhan Ceremony Guidance',
      '90-Day Sahayata Sakhi Companion Support',
    ],
    faculty: [
      { name: 'Dr. Meenakshi Sharma', role: 'Gynaecologist & Fertility Mentor', exp: '16+ Years Exp' },
      { name: 'Pandit Raghav Shastri', role: 'Muhurat & Vedic Ritual Acharya', exp: '22+ Years Exp' },
    ],
    faqs: [
      {
        q: 'How do I receive auspicious Muhurat dates?',
        a: 'Based on both partners’ birth details and cycle dates, our Vedic astrologers provide personalized Muhurat windows inside the app.',
      },
    ],
  },

  garbh_sanskar: {
    id: 'garbh_sanskar',
    title: 'Garbh Sanskar',
    hindiTitle: 'गर्भ संस्कार',
    subtitle: 'Holistic Pregnancy Journey (9 Months)',
    hindiSubtitle: 'सकारात्मक गर्भावस्था एवं दिव्य संतान निर्माण',
    stage: 'Pregnancy',
    badge: 'MOST POPULAR',
    badgeColor: '#16A34A',
    color: '#65A30D',
    rating: 4.9,
    reviewsCount: 3840,
    enrolledCount: '12,500+ Moms',
    image: require('../../../assets/programs/garbh_sanskar.jpg'),
    overview:
      'Garbh Sanskar nurtures the physical, mental, and emotional well-being of mother and baby during pregnancy through yoga, Ayurveda, meditation, nutrition, music, Vedic rituals, and weekly expert classes.',
    hindiOverview:
      'योग, आयुर्वेद, ध्यान, पोषण, गर्भ संगीत, वैदिक संस्कार व साप्ताहिक विशेषज्ञ कक्षाओं के साथ गर्भावस्था की संपूर्ण देखभाल।',
    whoIsItFor: 'Pregnant mothers across all trimesters (Months 1–9).',
    duration: '9 Months (Elite Plan)',
    unlockedModules: ['kicks', 'bump', 'samvad', 'mood', 'activities', 'diet', 'doctor_chat', 'live'],
    tools: [
      { id: 'kicks', title: 'Baby Kick Counter', icon: '👣', description: 'Track daily fetal movements', route: 'KickCounter' },
      { id: 'bump', title: 'Baby Bump Journal', icon: '🤰', description: 'Weekly bump photo milestones', route: 'BabyBump' },
      { id: 'samvad', title: 'Garbh Samvad', icon: '💛', description: 'Womb conversations & audio diary', route: 'GarbhSamvad' },
      { id: 'mood', title: 'Mood & Raga Therapy', icon: '🎵', description: 'Ragas & stress relief meditation', route: 'MoodTherapy' },
      { id: 'safety', title: 'Pregnancy Safety & Diet', icon: '🥗', description: 'Nutrition, water & safety checks', route: 'PregnancySafety' },
    ],
    tiers: [
      {
        id: 'garbhdivyam-elite',
        name: 'Plan A – GARBHDIVYAM (Divine Pregnancy)',
        hindiName: 'गर्भदिव्यम् (एलीट पैकेज)',
        tagline: 'Elite Package • Complete 9 Months Holistic Care',
        badge: 'ELITE • RECOMMENDED',
        duration: '9 Months',
        durationMonths: 9,
        originalPrice: 30000,
        calculatedPrice: 25000,
        discountPercent: 17,
        monthlyRate: '₹2,778/mo',
        highlightText: 'All 18 daily activities + Vedic rituals + Doctor Corner + Brainopedia',
        features: [
          'Vedic Rituals: Sankalp Pujan, Pumsavan Sanskar & Simanton Sanskar',
          'Garbh Samwad, Prayer, Garbh Sangeet (Ragas) & Garbh Kalyan Prarthana',
          'Yoga & Pranayama, Diet & Nutrition, Stories, Puzzles & Riddles',
          'Garbh Satsang, Vedic Mantras & Astro Routine',
          'Doctor Corner, Library, Brainopedia & Weekly Expert Classes',
        ],
      },
      {
        id: 'garbhprabha-premium',
        name: 'GARBHPRABHA (Radiance of Pregnancy)',
        hindiName: 'गर्भप्रभा (प्रीमियम पैकेज)',
        tagline: 'Premium Package • Rituals, Havan, Yoga & Q&A',
        badge: 'PREMIUM',
        duration: '6 Months',
        durationMonths: 6,
        originalPrice: 18000,
        calculatedPrice: 15000,
        discountPercent: 17,
        monthlyRate: '₹2,500/mo',
        highlightText: 'Includes Suprajaa Santanotpatti Havan + Ishta Mantra + Yoga',
        features: [
          'Vedic Rituals: Sankalp Pujan, Pumsavan & Simanton Sanskar',
          'Suprajaa Santanotpatti Havan (Fire ritual for healthy childbirth)',
          'Guided Meditation & Personal Deity Mantra (Ishta Mantra)',
          'Live Question-and-Answer Session & Yoga Session',
        ],
      },
      {
        id: 'garbhankur-essential',
        name: 'GARBHANKUR (Sprout of Pregnancy)',
        hindiName: 'गर्भांकुर (एसेंशियल पैकेज)',
        tagline: 'Essential Package • Core Vedic Sanskars',
        badge: 'ESSENTIAL',
        duration: '3 Months',
        durationMonths: 3,
        originalPrice: 10000,
        calculatedPrice: 8000,
        discountPercent: 20,
        monthlyRate: '₹2,667/mo',
        highlightText: 'Essential Vedic ceremonies & Ishta Mantra guidance',
        features: [
          'Resolution worship (Sankalp Puja)',
          'Pumsavana ceremony (Pumsavan Sanskar)',
          'Simantonnayana ceremony (Simanton Sanskar)',
          'Personal deity mantra (Ishta Mantra) & Special Session',
        ],
      },
    ],
    modules: [
      {
        title: 'Plan A: GARBHDIVYAM Daily Activities',
        hindiTitle: 'गर्भदिव्यम् दैनिक गतिविधियाँ',
        description: 'Complete 9-month daily curriculum across mind, body, spirit, and intellect.',
        items: [
          'Vedic Rituals: Sankalp Pujan, Pumsavan Sanskar, Simanton Sanskar',
          'Garbh Samwad, Prayer & Garbh Kalyan Prarthana',
          'Garbh Sangeet (Raga-based pregnancy music), Stories, Puzzles & Riddles',
          'Yoga & Pranayama, Diet & Nutrition, Garbh Satsang, Vedic Mantras',
          'Doctor Corner, Astro Routine, Library, Brainopedia & Weekly Expert Classes',
        ],
      },
      {
        title: 'GARBHPRABHA & GARBHANKUR Ceremonies',
        hindiTitle: 'वैदिक संस्कार एवं हवन',
        description: 'Sacred pregnancy samskaras and mantra sadhana.',
        items: [
          'Suprajaa Santanotpatti Havan (Fire ritual for healthy childbirth)',
          'Personal Deity Mantra (Ishta Mantra)',
          'Meditation, Q&A Session, Yoga & Special Sessions',
        ],
      },
    ],
    deliverables: [
      '9-Month Daily Garbh Sanskar Activity Calendar',
      'Vedic Samskara Guidance (Sankalp, Pumsavan, Simanton)',
      'Doctor Corner & Weekly Live Expert Classes',
    ],
    faculty: [
      { name: 'Prof. Vipin Joshi', role: 'Vedic Garbh Sanskar Guru', exp: '25+ Years Exp' },
      { name: 'Dr. Anita Joshi', role: 'MD Ayurveda Gynaecology', exp: '18+ Years Exp' },
    ],
    faqs: [
      {
        q: 'What is the difference between Garbhdivyam, Garbhprabha, and Garbhankur?',
        a: 'Garbhdivyam (Elite, ₹25,000, 9 months) includes all 18 daily activities, Doctor Corner, Brainopedia, Library, and weekly expert classes. Garbhprabha (Premium) adds Suprajaa Santanotpatti Havan, Meditation, Yoga, and Q&A. Garbhankur (Essential) covers the core Vedic ceremonies and Ishta Mantra.',
      },
    ],
  },

  astrology: {
    id: 'astrology',
    title: 'Astrology & Kundali',
    hindiTitle: 'ज्योतिष एवं कुंडली परामर्श',
    subtitle: 'All Stages • Couple Horoscope & Zoom Consultation',
    hindiSubtitle: 'दंपत्ति कुंडली विश्लेषण, रत्न व वैदिक उपाय',
    stage: 'All stages',
    badge: 'CONSULTATION',
    badgeColor: '#8B5CF6',
    color: '#8B5CF6',
    rating: 4.9,
    reviewsCount: 2150,
    enrolledCount: '8,400+ Families',
    image: require('../../../assets/programs/consultations.jpg'),
    specializedRoute: 'Astrology',
    overview:
      'Personalized Vedic astrology consultation for both partners across any stage — fertility, pregnancy, or parenting — with optional Kundali PDF report, Zoom session, gemstone advice, and remedies.',
    hindiOverview:
      'दोनों जीवनसाथी के जन्म विवरण के आधार पर कुंडली विश्लेषण, ज़ूम परामर्श, रत्न सलाह, उपाय एवं पीडीएफ रिपोर्ट।',
    whoIsItFor: 'Couples & parents at any stage seeking Jyotish & Kundali guidance.',
    duration: '1-on-1 Consultation + Report',
    unlockedModules: ['kundli', 'live'],
    tools: [
      { id: 'kundli_form', title: 'Both Partners Birth Form', icon: '📝', description: 'Name, DOB, TOB & POB for couple', route: 'Astrology' },
      { id: 'zoom_consult', title: 'Zoom Consultation', icon: '🎥', description: 'Live video consultation link', route: 'Astrology' },
      { id: 'kundli_pdf', title: 'Kundali PDF Report', icon: '📄', description: 'Downloadable birth chart & remedies', route: 'Astrology' },
    ],
    tiers: [
      {
        id: 'astrology-with-kundali',
        name: 'With Kundali (Birth Chart) PDF',
        hindiName: 'कुंडली PDF सहित परामर्श',
        tagline: 'Horoscope Analysis + Zoom Consult + Remedies + Kundali PDF',
        badge: 'POPULAR',
        duration: 'Consultation + PDF',
        durationMonths: 1,
        originalPrice: 3600,
        calculatedPrice: 3100,
        discountPercent: 14,
        monthlyRate: 'One-time',
        highlightText: 'Includes detailed Kundali PDF report + Zoom consultation',
        features: [
          'Both Partners Registration (Name, DOB, TOB, POB)',
          'Live Zoom Video Consultation with Vedic Astrologer',
          'Comprehensive Horoscope Analysis & Gemstone Advice',
          'Personalized Vedic Remedies & Printable Kundali PDF Report',
        ],
      },
      {
        id: 'astrology-without-kundali',
        name: 'Without Kundali PDF',
        hindiName: 'केवल ज्योतिष परामर्श (बिना PDF)',
        tagline: 'Zoom Horoscope Consultation, Gemstone Advice & Remedies',
        badge: 'STANDARD',
        duration: 'Consultation',
        durationMonths: 1,
        originalPrice: 2500,
        calculatedPrice: 2100,
        discountPercent: 16,
        monthlyRate: 'One-time',
        highlightText: 'Live Zoom consultation + horoscope analysis + remedies',
        features: [
          'Both Partners Registration (Name, DOB, TOB, POB)',
          'Live Zoom Video Consultation with Vedic Astrologer',
          'Horoscope Analysis, Gemstone Advice & Remedies',
        ],
      },
    ],
    modules: [
      {
        title: 'Consultation & Deliverables',
        hindiTitle: 'परामर्श एवं रिपोर्ट',
        description: 'Submit both partners’ birth details and receive complete Jyotish guidance.',
        items: [
          'Registration Form: Name, Date of Birth, Time of Birth & Place of Birth (Both Partners)',
          'Zoom Link Option for 1-on-1 Consultation',
          'Deliverables: Horoscope Analysis, Gemstone Advice, Remedies & PDF Report',
        ],
      },
    ],
    deliverables: [
      'Horoscope Analysis',
      'Gemstone Advice',
      'Personalized Remedies',
      'Kundali PDF Report (₹3,100 Plan)',
    ],
    faculty: [
      { name: 'Acharya Vidyadhar Bhatt', role: 'Senior Vedic Astrologer', exp: '28+ Years Exp' },
    ],
    faqs: [
      {
        q: 'What details are needed for the Astrology consultation?',
        a: 'Name, Date of Birth (DOB), Time of Birth (TOB), and Place of Birth (POB) of both partners.',
      },
    ],
  },

  bal_sanskar: {
    id: 'bal_sanskar',
    title: 'Bal Sanskar',
    hindiTitle: 'बाल संस्कार',
    subtitle: 'Child Samskaras, Shlokas & IQ Activities',
    hindiSubtitle: 'शिशु के षोडश संस्कार, श्लोक एवं बौद्धिक विकास',
    stage: 'Child',
    badge: '6 RITUALS',
    badgeColor: '#06B6D4',
    color: '#06B6D4',
    rating: 4.9,
    reviewsCount: 1850,
    enrolledCount: '6,200+ Families',
    image: require('../../../assets/programs/bal_sanskar.jpg'),
    specializedRoute: 'BalSanskar',
    overview:
      'Preserves sacred childhood Vedic rituals from Naamkaran (based on Vedic Nakshatra and numerology) to Vidyarambh, paired with story libraries, shloka audio, Vedic knowledge, and IQ activities.',
    hindiOverview:
      'नामकरण से विद्यारंभ तक के पावन वैदिक संस्कार, कथा संग्रह, श्लोक ऑडियो एवं बौद्धिक गतिविधियाँ।',
    whoIsItFor: 'Parents of newborns and growing children.',
    duration: '1 Year Access',
    unlockedModules: ['activities', 'music', 'doctor_chat'],
    tools: [
      { id: 'story_library', title: 'Story Library', icon: '📖', description: 'Moral & Puranic stories for kids', route: 'GarbhSanskarLibrary' },
      { id: 'shloka_audio', title: 'Shloka Audio', icon: '🕉️', description: 'Chanting & memory audio tracks', route: 'GarbhSanskarAudio' },
      { id: 'vedic_knowledge', title: 'Vedic Knowledge', icon: '🪔', description: 'Samskara vidhi & cultural wisdom', route: 'BalSanskar' },
      { id: 'iq_activities', title: 'IQ Activities', icon: '🧠', description: 'Brain-boosting puzzles & games', route: 'BalSanskar' },
      { id: 'audio', title: 'Child Audio Library', icon: '🎧', description: 'Lullabies & soothing rhymes', route: 'GarbhSanskarAudio' },
    ],
    tiers: [
      {
        id: 'bal-sanskar-full',
        name: 'Bal Sanskar Complete Programme',
        hindiName: 'बाल संस्कार संपूर्ण पैकेज',
        tagline: '6 Vedic Rituals + Story Library + Shloka Audio + IQ Activities',
        badge: 'OFFICIAL PLAN',
        duration: '12 Months Access',
        durationMonths: 12,
        originalPrice: 14000,
        calculatedPrice: 11000,
        discountPercent: 21,
        monthlyRate: '₹917/mo',
        highlightText: 'Naamkaran (Nakshatra & Numerology) + 5 Ceremonies + 5 Tools',
        features: [
          'Naamkaran Sanskar (Based on Vedic Nakshatra & Numerology)',
          'Nishkraman, Annaprashan, Chudakarm, Karnavedha & Vidyarambh Sanskar',
          'Tools: Story Library, Shloka Audio, Vedic Knowledge, IQ Activities & Audio',
        ],
      },
    ],
    modules: [
      {
        title: 'Vedic Rituals (Bal Sanskar Ceremonies)',
        hindiTitle: 'बाल संस्कार वैदिक विधि',
        description: 'Complete guided ceremonies with Nakshatra, Muhurat & Vidhi.',
        items: [
          'Naming ceremony (Naamkaran Sanskar) — based on Vedic Nakshatra & Numerology',
          'First outing ceremony (Nishkraman Sanskar)',
          'First rice-feeding ceremony (Annaprashan Sanskar)',
          'First haircut ceremony (Chudakarm Sanskar)',
          'Ear-piercing ceremony (Karnavedha Sanskar)',
          'Beginning-of-education ceremony (Vidyarambh Sanskar)',
        ],
      },
    ],
    deliverables: [
      'Nakshatra & Numerology Baby Naming Guide',
      'Step-by-Step Vidhi for All 6 Childhood Samskaras',
      'Story Library, Shloka Audio & IQ Activity Pack',
    ],
    faculty: [
      { name: 'Acharya Raghav Shastri', role: 'Vedic Samskara & Nakshatra Expert', exp: '20+ Years Exp' },
    ],
    faqs: [
      {
        q: 'Does Naamkaran include both Nakshatra and Numerology?',
        a: 'Yes, Naamkaran Sanskar guidance is provided using both the baby’s Vedic birth Nakshatra and numerology.',
      },
    ],
  },

  post_natal: {
    id: 'post_natal',
    title: 'Post-Natal Care',
    hindiTitle: 'प्रसवोत्तर देखभाल (Post-Natal)',
    subtitle: 'After Childbirth • 5 Months Holistic Recovery & Baby Care',
    hindiSubtitle: 'प्रसव के बाद माँ का स्वास्थ्य, स्तनपान एवं शिशु देखभाल',
    stage: 'After childbirth',
    badge: '5 MONTHS',
    badgeColor: '#F59E0B',
    color: '#F59E0B',
    rating: 4.9,
    reviewsCount: 1940,
    enrolledCount: '5,100+ Mothers',
    image: require('../../../assets/programs/infant_care.jpg'),
    specializedRoute: 'PostNatal',
    overview:
      'Post-natal care supports new mothers through holistic recovery — nutrition, lactation, postpartum yoga, traditional baby massage (Loi), sleep & hygiene, self-care, Meri Apni Sakhi peer support, and 7 daily tracking tools.',
    hindiOverview:
      'प्रसव के बाद ५ माह तक माँ की शारीरिक रिकवरी, स्तनपान, शिशु मालिश (लोई), पोषण, योग और ७ ट्रैकर टूल्स।',
    whoIsItFor: 'New mothers immediately after childbirth (Normal or C-Section delivery).',
    duration: '5 Months',
    unlockedModules: ['activities', 'diet', 'doctor_chat', 'mood'],
    tools: [
      { id: 'baby_weight', title: 'Baby Weight Tracker', icon: '⚖️', description: 'Track weekly infant weight growth' },
      { id: 'baby_sleep', title: 'Baby Sleep-Time Tracker', icon: '😴', description: 'Log naps & night sleep patterns' },
      { id: 'moment_capture', title: 'Moment Capture', icon: '📸', description: 'Save baby’s precious firsts' },
      { id: 'feeding_tracker', title: 'Feeding Tracker', icon: '🍼', description: 'Breastfeeding side & timer log' },
      { id: 'vaccination', title: 'Vaccination Tracker', icon: '💉', description: 'Immunization schedule reminders' },
      { id: 'recovery_tracker', title: 'Recovery Tracker', icon: '💗', description: 'Postpartum healing & energy log' },
      { id: 'mothers_diary', title: "Mother's Diary", icon: '📓', description: 'Private notes pad for mom' },
    ],
    tiers: [
      {
        id: 'post-natal-5m',
        name: 'Post-Natal Care (5 Months)',
        hindiName: 'प्रसवोत्तर संपूर्ण देखभाल (५ माह)',
        tagline: 'Mother Recovery + Baby Care + 7 Trackers + Sakhi Support',
        badge: '5 MONTHS PLAN',
        duration: '5 Months',
        durationMonths: 5,
        originalPrice: 14000,
        calculatedPrice: 11000,
        discountPercent: 21,
        monthlyRate: '₹2,200/mo',
        highlightText: 'Includes 7 Post-Natal Tools + Normal Delivery Care + Expert Counselling',
        features: [
          'Registration by Delivery Date & Delivery Type (Normal / C-Section)',
          '7 Tools: Weight, Sleep, Moment Capture, Feeding, Vaccination, Recovery & Diary',
          'Postpartum Nutrition, Lactation, Yoga & Pranayama',
          'Baby Care: Massage (Loi), Feeding, Diapering (Langot), Hygiene & Sleep',
          'Mother’s Self-Care, Relaxing Zone, Family Time & Spiritual Support',
          'Expert Counselling & "My Own Friend" (Meri Apni Sakhi) Peer Support',
        ],
      },
    ],
    modules: [
      {
        title: 'Nutrition, Yoga & Baby Care',
        hindiTitle: 'पोषण, योग व शिशु देखभाल',
        description: 'Complete postpartum recovery and newborn care routine.',
        items: [
          'Nutrition: Postpartum strength & lactation diet',
          'Yoga & Exercise: Postpartum poses & Pranayama',
          'Baby Care: Infant massage, Loi, exercise, breastfeeding positions, burping & hiccups',
          'Diapering & Hygiene: Langot, dry sheet, bath, nose/oral/potty care, dressing & swaddling',
          'Sleep & Health: Lullabies, lay-down position, cuddling, stories, gas & constipation relief',
        ],
      },
      {
        title: 'Mother Self-Care, Spiritual & Counselling',
        hindiTitle: 'माँ की देखभाल, विश्राम व सखी सहयोग',
        description: 'Emotional well-being and family support for the new mother.',
        items: [
          'Mother Self-Care: Skin care, rest, self-love, check-ups, breast care & massage',
          'Relaxing Zone: Music, Yoga Nidra, meditation, reading, hobbies & games',
          'Family Time & Spiritual: Partner time, Ishta Mantra, Sandhya Prarthana',
          'Counselling: Expert counselling & "Meri Apni Sakhi" peer support',
        ],
      },
    ],
    deliverables: [
      '5-Month Postpartum & Newborn Care Plan',
      '7 Interactive Post-Natal Trackers',
      'Meri Apni Sakhi Peer & Expert Counselling',
    ],
    faculty: [
      { name: 'Dr. Kavita Rao', role: 'Lactation & Postpartum Recovery Specialist', exp: '15+ Years Exp' },
    ],
    faqs: [
      {
        q: 'Can I select Normal vs C-Section delivery?',
        a: 'Yes, the Post-Natal registration form captures Mother’s Name, Delivery Date, and Delivery Type (Normal or C-Section). Normal delivery activities are fully available, and gentle C-section adaptations are noted.',
      },
    ],
  },

  prodigy: {
    id: 'prodigy',
    title: 'Prodigy',
    hindiTitle: 'प्रॉडिजी (अद्भुत बाल विकास)',
    subtitle: 'Child (0–6 Years) • Age-Slab Neuro Development',
    hindiSubtitle: 'संवेदी, शारीरिक, बौद्धिक, भावनात्मक व भाषा विकास',
    stage: 'Child (0–6 years)',
    badge: 'AGE SLABS',
    badgeColor: '#0EA5E9',
    color: '#0EA5E9',
    rating: 4.9,
    reviewsCount: 920,
    enrolledCount: '1,400+ Parents',
    image: require('../../../assets/programs/bal_sanskar.jpg'),
    specializedRoute: 'Prodigy',
    ageSlabs: ['0–6 months', '6–12 months', '12–18 months', '18–24 months', '24–36 months'],
    kitOptions: ['With Kit', 'Without Kit'],
    overview:
      'Designed for early childhood (0–6 years) across structured age slabs, nurturing Sensory, Motor, Cognitive, Emotional, Social, and Language development with activity videos, written guidelines, and expert support.',
    hindiOverview:
      'आयु वर्ग के अनुसार बच्चे के संवेदी, गत्यात्मक, संज्ञानात्मक, भावनात्मक, सामाजिक व भाषा विकास हेतु वीडियो और गाइडलाइन।',
    whoIsItFor: 'Parents of babies and young children (0–6 years / 0–36 months slabs).',
    duration: 'Multi-Slab Programme',
    unlockedModules: ['activities', 'doctor_chat', 'live'],
    tools: [
      { id: 'slab_selector', title: 'Age Slab Selector', icon: '📅', description: '0–6m, 6–12m, 12–18m, 18–24m, 24–36m', route: 'Prodigy' },
      { id: 'kit_option', title: 'Prodigy Kit Option', icon: '🎁', description: 'Choose With Kit or Without Kit', route: 'Prodigy' },
      { id: 'dev_videos', title: 'Development Videos & Guides', icon: '🎬', description: '6 core brain & motor domains', route: 'Prodigy' },
    ],
    tiers: [
      {
        id: 'prodigy-with-kit',
        name: 'Prodigy Programme (With Kit)',
        hindiName: 'प्रॉडिजी कार्यक्रम (किट सहित)',
        tagline: 'All 6 Development Areas + Physical Kit + Expert Support',
        badge: 'WITH KIT',
        duration: 'Full Age-Slab Access',
        durationMonths: 12,
        originalPrice: 250000,
        calculatedPrice: 250000,
        discountPercent: 0,
        monthlyRate: 'Complete Plan',
        highlightText: 'Includes curated Prodigy sensory/motor physical kit + expert access',
        features: [
          'Age Slabs: 0–6m, 6–12m, 12–18m, 18–24m, 24–36m',
          'Sensory, Motor, Cognitive, Emotional, Social & Language Videos + Written Guidelines',
          'Physical Prodigy Development Kit included',
          'Dedicated Access to Child Development Experts',
        ],
      },
      {
        id: 'prodigy-without-kit',
        name: 'Prodigy Programme (Without Kit)',
        hindiName: 'प्रॉडिजी कार्यक्रम (बिना किट)',
        tagline: 'Digital Videos, Written Guidelines & Expert Support',
        badge: 'DIGITAL',
        duration: 'Full Age-Slab Access',
        durationMonths: 12,
        originalPrice: 250000,
        calculatedPrice: 250000,
        discountPercent: 0,
        monthlyRate: 'Digital Plan',
        highlightText: 'All 6 development areas (Video + Written Guidelines) + Expert access',
        features: [
          'Age Slabs: 0–6m, 6–12m, 12–18m, 18–24m, 24–36m',
          'Sensory, Motor, Cognitive, Emotional, Social & Language Videos + Written Guidelines',
          'Access to Child Development Experts',
        ],
      },
    ],
    modules: [
      {
        title: '7 Core Development Areas',
        hindiTitle: '७ प्रमुख विकास क्षेत्र',
        description: 'Each development area includes an activities video and a written guideline.',
        items: [
          'Sensory development (Activities video + Written guideline)',
          'Motor development (Activities video + Written guideline)',
          'Cognitive development (Activities video + Written guideline)',
          'Emotional development (Activities video + Written guideline)',
          'Social development (Activities video + Written guideline)',
          'Language development (Activities video + Written guideline)',
          'Expert support (Direct access to child development experts)',
        ],
      },
    ],
    deliverables: [
      'Age-Slab Daily Video & Written Activity Library',
      '6-Domain Developmental Progress Guidance',
      'Direct Expert Support Access',
    ],
    faculty: [
      { name: 'Dr. Seema Sharma', role: 'Child Development Specialist', exp: '17+ Years Exp' },
    ],
    faqs: [
      {
        q: 'Which age slabs are available in Prodigy?',
        a: 'You can select 0–6 months, 6–12 months, 12–18 months, 18–24 months, or 24–36 months, with With Kit or Without Kit options.',
      },
    ],
  },

  parenting: {
    id: 'parenting',
    title: 'Parenting',
    hindiTitle: 'सजग पेरेंटिंग कार्यक्रम (0–3 वर्ष)',
    subtitle: 'Parents • 11 Modules, Mera Sitara & Discipline Tracker',
    hindiSubtitle: 'माँ और बच्चे का सर्वांगीण विकास — ज्‍योतिष, आयुर्वेद, योग व पेरेंटिंग',
    stage: 'Parents',
    badge: '11 MODULES',
    badgeColor: '#0F766E',
    color: '#0F766E',
    rating: 4.9,
    reviewsCount: 2310,
    enrolledCount: '7,600+ Parents',
    image: require('../../../assets/programs/bal_sanskar.jpg'),
    specializedRoute: 'Parenting',
    ageSlabs: ['0–6 months', '6–12 months', '1–3 years'],
    overview:
      'Empowers parents with scientific knowledge, practical skills, Santan Values (astro parenting), weekly goals, Mera Sitara star milestones, Discipline Tracker, and Expert Q&A.',
    hindiOverview:
      'आयु अनुसार साप्ताहिक लक्ष्य, मुस्कान संवाद जैसी गतिविधियाँ, मेरा सितारा ट्रैकर, अनुशासन ट्रैकर एवं विशेषज्ञ प्रश्नोत्तर।',
    whoIsItFor: 'Parents of infants and toddlers (0–3 years & growing kids).',
    duration: '12-Week Guided Flow',
    unlockedModules: ['activities', 'doctor_chat', 'live'],
    tools: [
      { id: 'discipline_tracker', title: 'Discipline Tracker', icon: '📋', description: 'Track daily routines & screen-time habits', route: 'Parenting' },
      { id: 'progress_tracker', title: 'Mera Sitara & Progress Tracker', icon: '⭐', description: 'Earn +10 stars, milestones & weekly chart', route: 'Parenting' },
      { id: 'expert_qa', title: 'Expert Support Q&A', icon: '👩‍⚕️', description: 'Ask child development specialists', route: 'Parenting' },
    ],
    tiers: [
      {
        id: 'parenting-full',
        name: 'Parenting Complete Programme',
        hindiName: 'संपूर्ण पेरेंटिंग कार्यक्रम',
        tagline: '11 Modules + Weekly Plan + Discipline & Mera Sitara Trackers',
        badge: 'OFFICIAL PLAN',
        duration: '12 Weeks + Ongoing Access',
        durationMonths: 12,
        originalPrice: 36000,
        calculatedPrice: 30000,
        discountPercent: 17,
        monthlyRate: '₹2,500/mo',
        highlightText: 'Includes all 11 modules + Discipline Tracker + Colourful Progress Chart',
        features: [
          'Child Age-Group Flow: 0–6m, 6–12m, 1–3 yrs (Jyotish • Ayurveda • Yoga • Parenting)',
          'All 11 Modules from Child Development to Santan Values (Astro Parenting)',
          'Tools: Discipline Tracker & Colourful Progress Tracker (Mera Sitara Stars)',
          'Direct Expert Q&A Support with Child Development Specialists',
        ],
      },
    ],
    modules: [
      {
        title: 'Foundations & Emotional Connection (Modules 1–6)',
        hindiTitle: 'बाल विकास, संवाद, व्यवहार व भावनात्मक समझ',
        description: 'Build strong attachment, calm behaviour, and emotional intelligence.',
        items: [
          '1. Understanding Child Development: Age-wise milestones and development needs',
          '2. Child Care: Daily nurturing care routines',
          '3. Positive Parenting: Love, bonding, attachment & responsive care',
          '4. Communication Skills: Active listening, storytelling & talking (Muskaan Samvad)',
          '5. Managing Child Behaviour: Tantrums, anger, discipline & screen time',
          '6. Emotional Development: Identifying and managing children’s emotions',
        ],
      },
      {
        title: 'Growth, Values & Expert Support (Modules 7–11)',
        hindiTitle: 'स्वास्थ्य, खेल से सीख, आत्मविश्वास व संतान संस्कार',
        description: 'Holistic habits, moral values, astro parenting, and specialist guidance.',
        items: [
          '7. Health, Nutrition and Hygiene: Healthy food, sleep, hygiene & safety',
          '8. Learning Through Play: Sensory, creative & cognitive activities',
          '9. Building Confident Children: Independence, self-esteem & bonding',
          '10. Values for Children (Santan Values): Daily task, moral values & astro parenting',
          '11. Expert Support: Direct Q&A access to child development experts',
        ],
      },
    ],
    deliverables: [
      '11-Module Parenting & Santan Values Curriculum',
      'Weekly Activity Plan with +10 Star Milestones',
      'Discipline & Colourful Weekly Progress Tracker',
    ],
    faculty: [
      { name: 'Dr. Seema Sharma', role: 'Child Development & Parenting Expert', exp: '17+ Years Exp' },
    ],
    faqs: [
      {
        q: 'How does the Parenting progress tracker work?',
        a: 'Select your child’s age group (0–6m, 6–12m, or 1–3 yrs), complete weekly activities like Muskaan Samvad to earn +10 stars, and track milestones in the Mera Sitara & Discipline Trackers.',
      },
    ],
  },
};

// Compatibility aliases for any legacy references
PROGRAMS_DATA.garbhadhaan = PROGRAMS_DATA.garbhdhaan_sanskar;
PROGRAMS_DATA.infant_care = PROGRAMS_DATA.post_natal;
PROGRAMS_DATA.garbh_kundli = PROGRAMS_DATA.astrology;
PROGRAMS_DATA.consultations = PROGRAMS_DATA.astrology;

// Dynamic cache of programs synchronized with backend
let dynamicProgramsCache: Record<string, ProgramDetail> = { ...PROGRAMS_DATA };

export const fetchDynamicPrograms = async (): Promise<Record<string, ProgramDetail>> => {
  try {
    const { api } = await import('~/shared/api');
    const res = await api.get('/api/v1/subscription/programs');
    if (res.data?.success && Array.isArray(res.data.data)) {
      const serverPrograms: any[] = res.data.data;
      serverPrograms.forEach((p) => {
        const local = PROGRAMS_DATA[p.id];
        if (local) {
          const remoteTools = Array.isArray(p.tools) ? p.tools : [];
          const remoteIds = new Set(remoteTools.map((t: any) => t.id));
          const missingLocalTools = (local.tools || []).filter((t) => !remoteIds.has(t.id));
          dynamicProgramsCache[p.id] = {
            ...local,
            ...p,
            tools: [...remoteTools, ...missingLocalTools],
            image: local.image,
            stage: p.stage || p.category || local.stage,
          };
        } else {
          dynamicProgramsCache[p.id] = {
            ...p,
            stage: p.stage || p.category || 'All stages',
            image: require('../../../assets/programs/garbh_sanskar.jpg'),
          };
        }
      });
    }
  } catch (error) {
    console.warn('[ProgramsData] Backend fetch skipped, using local data:', error);
  }
  return dynamicProgramsCache;
};

export const getProgramById = (id: string): ProgramDetail => {
  return dynamicProgramsCache[id] || PROGRAMS_DATA[id] || PROGRAMS_DATA['garbh_sanskar'];
};
