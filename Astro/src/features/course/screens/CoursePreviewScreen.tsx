import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image as RNImage,
  Dimensions,
  Modal,
  Platform,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import {
  ArrowLeft,
  ChevronDown,
  ChevronRight,
  Play,
  Pause,
  Calendar,
  Bell,
  Video,
  Wallet,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  X,
  Plus,
  Minus,
  Crown,
  Music,
  Heart,
  Check,
  Award,
  BookOpen,
} from 'lucide-react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useAuthStore } from '~/store/useAuthStore';
import { api } from '~/shared/api';

const COURSE_ASSET_IMAGES: Record<string, any> = {
  garbh_sanskar: require('../../../assets/programs/garbh_sanskar.jpg'),
  beej_sanskar: require('../../../assets/programs/beej_sanskar.jpg'),
  garbhdhaan_sanskar: require('../../../assets/programs/garbhdhaan_sanskar.jpg'),
  garbhadhaan: require('../../../assets/programs/garbhdhaan_sanskar.jpg'),
  bal_sanskar: require('../../../assets/programs/bal_sanskar.jpg'),
  infant_care: require('../../../assets/programs/infant_care.jpg'),
  consultations: require('../../../assets/programs/consultations.jpg'),
  bhavitavyam: require('../../../assets/programs/consultations.jpg'),
  baby_cute: require('../../../assets/images/baby_cute.png'),
  mentor_prof: require('../../../assets/images/mentor_prof.png'),
};

export interface ICourseExperience {
  title: string;
  hindiTitle?: string;
  taglinePill: string;
  themeColor?: string;
  timelineMode: 'pregnancy_months' | 'conception_phases' | 'infant_months' | 'consultations';
  timelineLabel: string;
  mentor: {
    showBanner?: boolean;
    classTitle: string;
    mentorName: string;
    subtitle: string;
    avatarKey?: string;
  };
  activityCard: {
    title: string;
    titleBig: string;
    sub: string;
    imageKey: string;
  };
  importanceCard: {
    titleSmall: string;
    titleBig: string;
    sub: string;
    imageKey: string;
  };
  featureReelTitle: string;
  reelItems: Array<{
    id: number;
    title: string;
    subtitle: string;
    duration: string;
    imageKey?: string;
  }>;
  audioLibTitle?: string;
  audioLibSubtitle?: string;
  toolsTitle?: string;
  toolPills?: string[];
  widgets: {
    showThoughtOfDay?: boolean;
    showLiveSessions?: boolean;
    showBrainupedia?: boolean;
    showAudioLibrary?: boolean;
    showTools?: boolean;
  };
  featuresSummaryList?: string[];
}

const DEFAULT_COURSE_EXPERIENCES: Record<string, ICourseExperience> = {
  garbh_sanskar: {
    title: 'Garbh Sanskar',
    hindiTitle: 'गर्भ संस्कार',
    taglinePill: 'मैं से माँ तक की आनंदमयी यात्रा',
    themeColor: '#BE123C',
    timelineMode: 'pregnancy_months',
    timelineLabel: 'Pregnancy Month',
    mentor: {
      showBanner: true,
      classTitle: 'Miraculous Pregnancy',
      mentorName: 'Prof. Vipin Joshi',
      subtitle: 'Garbh Sanskar Class',
      avatarKey: 'mentor_prof',
    },
    activityCard: {
      title: 'Garbh Sanskar',
      titleBig: 'Activities',
      sub: 'of this Month',
      imageKey: 'garbh_sanskar',
    },
    importanceCard: {
      titleSmall: 'Importance of',
      titleBig: '{month} MONTH',
      sub: 'in Pregnancy',
      imageKey: 'baby_cute',
    },
    featureReelTitle: 'Garbh Sanskar Daily Activities',
    reelItems: [
      { id: 1, title: '1. Jeevan Sutra (जीवन सूत्र)', subtitle: 'Daily morning inspiring life lessons & sacred positive thoughts for fetus development.', duration: '6:30 Mins (Vocal Guide)', imageKey: 'consultations' },
      { id: 2, title: '2. Garbh Music (432Hz Raagas)', subtitle: 'Scientifically tuned 432Hz Vedic classical soundwaves stimulating fetal brain neurons.', duration: '18:45 Mins (432Hz Audio)', imageKey: 'garbh_sanskar' },
      { id: 3, title: '3. Garbh Sutra (गर्भ सूत्र)', subtitle: 'Vedic guidelines & spiritual lifestyle discipline taught by Prof. Vipin Joshi.', duration: '10:15 Mins (Masterclass)', imageKey: 'mentor_prof' },
      { id: 4, title: '4. Garbh Samvad (गर्भ संवाद)', subtitle: 'Soul-to-soul womb conversation scripts strengthening the mother-child emotional bond.', duration: '12:00 Mins (Guided Samvad)', imageKey: 'garbhdhaan_sanskar' },
      { id: 5, title: '5. Vedic Mantra Vrushti (मंत्र वृष्टि)', subtitle: 'Potent Vedic chanting creating an aura of serenity, protection and spiritual energy.', duration: '14:20 Mins (Sacred Chants)', imageKey: 'bal_sanskar' },
    ],
    audioLibTitle: 'Vedic Audio Library',
    audioLibSubtitle: '432Hz Raagas, Garbh Samvad, Vedic Mantras & Sleep Lullabies 🎵',
    toolsTitle: 'Interactive Support Tools',
    toolPills: ['🩺 Fetal Kick Counter', '🎮 Interactive Womb Game', '💧 Water Intake Tracker'],
    widgets: {
      showThoughtOfDay: true,
      showLiveSessions: true,
      showBrainupedia: true,
      showAudioLibrary: true,
      showTools: true,
    },
    featuresSummaryList: [
      'Art to Live Happy Life',
      'Garbh Sanskar Music (432Hz)',
      'Meditation & Yognidra',
      'Vedic Mantra Vrushti',
      'Supraj Santanotpatti Hawan',
      'Personal Isht Mantra',
      'Punsavan & Simantonayana Sanskar',
    ],
  },
  beej_sanskar: {
    title: 'Beej Sanskar',
    hindiTitle: 'बीज संस्कार',
    taglinePill: 'बीज शुद्धि से श्रेष्ठ संतान का निर्माण',
    themeColor: '#BE185D',
    timelineMode: 'conception_phases',
    timelineLabel: 'Conception Phase',
    mentor: {
      showBanner: true,
      classTitle: 'Beej Shuddhi Protocol',
      mentorName: 'Dr. Radhika Sen',
      subtitle: 'Ayurvedic Fertility Masterclass',
      avatarKey: 'mentor_prof',
    },
    activityCard: {
      title: 'Beej Sanskar',
      titleBig: 'Protocols',
      sub: 'for Couples',
      imageKey: 'beej_sanskar',
    },
    importanceCard: {
      titleSmall: 'Importance of',
      titleBig: 'PRECONCEPTION DETOX',
      sub: 'in Natural Conception',
      imageKey: 'baby_cute',
    },
    featureReelTitle: 'Beej Sanskar Daily Activities',
    reelItems: [
      { id: 1, title: '1. Beej Shuddhi Vidhi', subtitle: 'Vedic body purification mantras and cellular detoxification routines for couples.', duration: '8:00 Mins (Daily Routine)', imageKey: 'beej_sanskar' },
      { id: 2, title: '2. Panchakarma Diet', subtitle: 'Ayurvedic sattvic nutritional diet plan enhancing ovum and sperm vitality.', duration: '12:15 Mins (Diet Guide)', imageKey: 'consultations' },
      { id: 3, title: '3. Swara & Prana Yoga', subtitle: 'Breath synchronization techniques balancing solar and lunar energy channels.', duration: '15:00 Mins (Yoga Session)', imageKey: 'mentor_prof' },
      { id: 4, title: '4. Beej Dhyan', subtitle: 'Conscious meditation to invite a noble, healthy, and highly elevated soul.', duration: '10:30 Mins (Meditation)', imageKey: 'garbhdhaan_sanskar' },
      { id: 5, title: '5. Vedic Mantra Jaap', subtitle: 'Vedic sacred chants to remove hereditary doshas and negative planetary impressions.', duration: '14:00 Mins (Sacred Chants)', imageKey: 'bal_sanskar' },
    ],
    audioLibTitle: 'Beej Shuddhi Audio Library',
    audioLibSubtitle: 'Fertility Mantras, 432Hz Ojas Raagas, Couple Dhyan & Sleep Chants 🎵',
    toolsTitle: 'Couple Fertility & Detox Tools',
    toolPills: ['🌱 Fertile Window Tracker', '🍵 Sattvic Detox Diet Tracker', '💧 Couple Hydration Log'],
    widgets: {
      showThoughtOfDay: true,
      showLiveSessions: true,
      showBrainupedia: false,
      showAudioLibrary: true,
      showTools: true,
    },
    featuresSummaryList: [
      'Ayurvedic Couple Detox Protocol',
      'Ovum & Sperm Health Enhancement',
      'Vedic Swara Yoga & Breathing',
      'Ancestral Karma Purification',
      'Sattvic Nutrition Plan',
      'Personalized Doctor Guidance',
    ],
  },
  garbhdhaan_sanskar: {
    title: 'Garbhadhaan Sanskar',
    hindiTitle: 'गर्भाधान संस्कार',
    taglinePill: 'शुभ मुहूर्त एवं दिव्य आत्मा का आह्वान',
    themeColor: '#3730A3',
    timelineMode: 'conception_phases',
    timelineLabel: 'Planning Window',
    mentor: {
      showBanner: true,
      classTitle: 'Auspicious Muhurat & Conception',
      mentorName: 'Acharya Shastri',
      subtitle: 'Garbhadhaan Masterclass',
      avatarKey: 'mentor_prof',
    },
    activityCard: {
      title: 'Garbhadhaan',
      titleBig: 'Conception Care',
      sub: 'Daily Guidance',
      imageKey: 'garbhdhaan_sanskar',
    },
    importanceCard: {
      titleSmall: 'Importance of',
      titleBig: 'AUSPICIOUS TIMING',
      sub: 'in Planetary Alignment',
      imageKey: 'baby_cute',
    },
    featureReelTitle: 'Garbhadhaan Key Activities',
    reelItems: [
      { id: 1, title: '1. Rutu-Kaal Shuddhi', subtitle: 'Sacred timing and astrological favorable windows for blissful conception.', duration: '7:45 Mins (Vedic Guide)', imageKey: 'garbhdhaan_sanskar' },
      { id: 2, title: '2. Couple Mind Harmonization', subtitle: 'Harmonizing heart frequencies between mother and father before conception.', duration: '11:20 Mins (Audio Guide)', imageKey: 'consultations' },
      { id: 3, title: '3. Ojas Booster Diet', subtitle: 'Ayurvedic superfoods optimizing fertility and emotional stability.', duration: '9:10 Mins (Diet Routine)', imageKey: 'mentor_prof' },
      { id: 4, title: '4. Santan Gopal Jaap', subtitle: 'Daily rhythmic recitation of Shri Santan Gopal Stotram for divine blessings.', duration: '16:00 Mins (Sacred Chants)', imageKey: 'garbh_sanskar' },
      { id: 5, title: '5. Mental Serenity Sutra', subtitle: 'Stress-busting affirmations ensuring a tranquil home atmosphere.', duration: '8:30 Mins (Affirmations)', imageKey: 'bal_sanskar' },
    ],
    audioLibTitle: 'Garbhadhaan Audio Sanctuary',
    audioLibSubtitle: 'Santan Gopal Stotram, Mind Harmonization Soundscapes & Vedic Sutras 🎵',
    toolsTitle: 'Auspicious Planning Tools',
    toolPills: ['✨ Shubh Muhurat Calendar', '🧘 Couple Harmony Timer', '🌿 Ojas Nutrition Guide'],
    widgets: {
      showThoughtOfDay: true,
      showLiveSessions: true,
      showBrainupedia: false,
      showAudioLibrary: true,
      showTools: true,
    },
    featuresSummaryList: [
      'Auspicious Muhurat Calculation',
      'Santan Gopal Mantra Chanting',
      'Couple Emotional Harmonization',
      'Fertility-Boosting Ojas Diet',
      'Mindfulness & Stress Relief',
    ],
  },
  bal_sanskar: {
    title: 'Bal Sanskar',
    hindiTitle: 'बाल संस्कार',
    taglinePill: '०-२ वर्ष शिशु संस्कार एवं मस्तिष्क विकास',
    themeColor: '#0F766E',
    timelineMode: 'infant_months',
    timelineLabel: 'Infant Milestone',
    mentor: {
      showBanner: true,
      classTitle: 'Early Brain Stimulation (0-2 Yrs)',
      mentorName: 'Dr. Ananya Roy',
      subtitle: 'Bal Sanskar Workshop',
      avatarKey: 'mentor_prof',
    },
    activityCard: {
      title: 'Bal Sanskar',
      titleBig: 'Brain Games',
      sub: '0-2 Years',
      imageKey: 'bal_sanskar',
    },
    importanceCard: {
      titleSmall: 'Importance of',
      titleBig: 'FIRST 1000 DAYS',
      sub: 'in Cognitive Growth',
      imageKey: 'baby_cute',
    },
    featureReelTitle: 'Bal Sanskar Daily Activities',
    reelItems: [
      { id: 1, title: '1. Suvarnaprashan Samskara', subtitle: 'Vedic golden drops ritual for boosting immunity, memory, and cognitive sharpness.', duration: '6:15 Mins (Health Ritual)', imageKey: 'bal_sanskar' },
      { id: 2, title: '2. Shishu Lullabies (432Hz)', subtitle: 'Soothing Vedic lullabies and 432Hz sleep melodies for calm and peaceful sleep.', duration: '20:00 Mins (Lullaby Audio)', imageKey: 'baby_cute' },
      { id: 3, title: '3. Sensory High-Contrast Cards', subtitle: 'High contrast black and white flashcards stimulating optic nerve development.', duration: '8:45 Mins (Visual Session)', imageKey: 'mentor_prof' },
      { id: 4, title: '4. Panchatantra Audio Tale', subtitle: 'Moral storytelling cultivating noble character and subconscious wisdom.', duration: '10:00 Mins (Audio Story)', imageKey: 'garbhdhaan_sanskar' },
      { id: 5, title: '5. Baby Motor Skills & Play', subtitle: 'Gentle physical exercises enhancing neck control and body coordination.', duration: '12:30 Mins (Activity Guide)', imageKey: 'consultations' },
    ],
    audioLibTitle: 'Shishu Lullabies & Sanskar Audio',
    audioLibSubtitle: 'Soothing 432Hz Lullabies, Panchatantra Tales & Sanskrit Shlokas 🎵',
    toolsTitle: '0-2 Yrs Milestone Trackers',
    toolPills: ['🚼 Motor Milestone Tracker', '🍼 Feed & Diaper Log', '🧠 High-Contrast Sensory Cards'],
    widgets: {
      showThoughtOfDay: true,
      showLiveSessions: true,
      showBrainupedia: true,
      showAudioLibrary: true,
      showTools: true,
    },
    featuresSummaryList: [
      'Daily 0-2 Years Brain Puzzles & Sensory Cards',
      'Suvarnaprashan Ayurvedic Immunity Drops',
      'Vedic Moral Stories & Shishu Geeth',
      'Physical Milestone Tracking',
      'Pediatrician Live Consultations',
    ],
  },
  infant_care: {
    title: 'Infant Care',
    hindiTitle: 'शिशु देखभाल',
    taglinePill: 'प्रसूता स्वास्थ्य एवं नवजात शिशु सुरक्षा',
    themeColor: '#B45309',
    timelineMode: 'infant_months',
    timelineLabel: 'Postpartum Week',
    mentor: {
      showBanner: true,
      classTitle: 'Postpartum Healing & Lactation',
      mentorName: 'Sister Mary & Dr. Radhika',
      subtitle: 'Infant Wellness Guide',
      avatarKey: 'mentor_prof',
    },
    activityCard: {
      title: 'Infant Care',
      titleBig: 'Daily Care',
      sub: 'for Newborn',
      imageKey: 'infant_care',
    },
    importanceCard: {
      titleSmall: 'Importance of',
      titleBig: '40 DAYS REST (JAAPA)',
      sub: 'in Mother Healing',
      imageKey: 'baby_cute',
    },
    featureReelTitle: 'Infant Care Daily Activities',
    reelItems: [
      { id: 1, title: '1. Abhyanga Massage Guide', subtitle: 'Traditional warm sesame/almond oil massage strengthening baby bones and muscles.', duration: '12:00 Mins (Video Guide)', imageKey: 'infant_care' },
      { id: 2, title: '2. Colic & Burp Relief', subtitle: 'Gentle tummy massage and upright holding methods relieving infant gas.', duration: '8:30 Mins (Doctor Tutorial)', imageKey: 'baby_cute' },
      { id: 3, title: '3. Baby Sleep Training', subtitle: 'Creating rhythmic circadian rhythms for uninterrupted infant night sleep.', duration: '14:00 Mins (Masterclass)', imageKey: 'mentor_prof' },
      { id: 4, title: '4. Postpartum Lactation Diet', subtitle: 'Nutrient-rich post-partum diet increasing milk flow and maternal strength.', duration: '10:15 Mins (Diet Routine)', imageKey: 'garbhdhaan_sanskar' },
      { id: 5, title: '5. Gentle Hygiene & Bath', subtitle: 'Natural herbal bath and diaper rash prevention tips from pediatricians.', duration: '7:50 Mins (Care Guide)', imageKey: 'garbh_sanskar' },
    ],
    audioLibTitle: 'Postpartum & Infant Healing Audio',
    audioLibSubtitle: 'Deep Maternal Recovery Chants, Calming Soundscapes & Sleep White Noise 🎵',
    toolsTitle: 'Newborn Care & Recovery Tools',
    toolPills: ['🤱 Lactation Timer', '💆 Abhyanga Massage Guide', '😴 Infant Wake Windows'],
    widgets: {
      showThoughtOfDay: true,
      showLiveSessions: false,
      showBrainupedia: false,
      showAudioLibrary: true,
      showTools: true,
    },
    featuresSummaryList: [
      'Doctor-Guided Newborn First 100 Days Care',
      'Abhyanga Baby Massage Tutorials',
      'Colic, Gas & Teething Instant Remedies',
      'Mother Lactation & Postpartum Recovery',
      'Pediatrician 24/7 Q&A Support',
    ],
  },
  consultations: {
    title: 'Bhavitavyam',
    hindiTitle: 'भवितव्यम् ज्योतिष',
    taglinePill: 'विशेषज्ञ चिकित्सकों व आचार्यों से १-ऑन-१ परामर्श',
    themeColor: '#6B21A8',
    timelineMode: 'consultations',
    timelineLabel: 'Care Session',
    mentor: {
      showBanner: true,
      classTitle: 'Personalized Kundli & Consultation',
      mentorName: 'Chief Astrologer & OB-GYN Team',
      subtitle: 'Vedic Astrology Consultation',
      avatarKey: 'mentor_prof',
    },
    activityCard: {
      title: 'Bhavitavyam',
      titleBig: 'Kundali Sessions',
      sub: 'Vedic Astrology',
      imageKey: 'consultations',
    },
    importanceCard: {
      titleSmall: 'Importance of',
      titleBig: 'JANMA KUNDLI',
      sub: 'in Planetary Harmony',
      imageKey: 'baby_cute',
    },
    featureReelTitle: 'Astrology Demo Activities',
    reelItems: [
      { id: 1, title: '1. Janma Kundali Analysis', subtitle: 'In-depth analysis of child planetary positions and auspicious yogas.', duration: '25:00 Mins (Consultation)', imageKey: 'consultations' },
      { id: 2, title: '2. Nakshatra Sanskar', subtitle: 'Identifying primary birth constellation and protective gemstones / deities.', duration: '15:30 Mins (Guidance)', imageKey: 'garbhdhaan_sanskar' },
      { id: 3, title: '3. Graha Shanti Vidhi', subtitle: 'Vedic pacification remedies to eliminate planetary afflictions.', duration: '18:00 Mins (Vedic Ritual)', imageKey: 'mentor_prof' },
      { id: 4, title: '4. Ishta Devata Puja', subtitle: 'Establishing family guardian deity worship for lifetime protection.', duration: '12:45 Mins (Spiritual Puja)', imageKey: 'garbh_sanskar' },
      { id: 5, title: '5. Auspicious Naming Sanskar', subtitle: 'Auspicious first-letter syllable selection based on Nakshatra Charana.', duration: '10:00 Mins (Naming Guide)', imageKey: 'bal_sanskar' },
    ],
    audioLibTitle: 'Navagraha & Vedic Chanting Library',
    audioLibSubtitle: 'Graha Shanti Stotras, Navagraha Beej Mantras & Spiritual Meditation 🎵',
    toolsTitle: 'Astrological Guidance Tools',
    toolPills: ['🪐 Janma Kundali Chart', '📅 Shubh Muhurat Finder', '📞 1-on-1 Acharya Video Slot'],
    widgets: {
      showThoughtOfDay: true,
      showLiveSessions: true,
      showBrainupedia: false,
      showAudioLibrary: true,
      showTools: true,
    },
    featuresSummaryList: [
      'Comprehensive Birth Chart (Janma Kundali)',
      'Nakshatra & Planetary Dosha Analysis',
      'Auspicious Vedic Naming Guidance (Namkaran)',
      '1-on-1 Acharya Video Consultations',
      'Personalized Remedies & Yantras',
    ],
  },
  astrology: {
    title: 'Astrology & Kundali',
    hindiTitle: 'ज्योतिष एवं कुंडली परामर्श',
    taglinePill: 'सभी चरणों के लिए वैदिक ज्योतिष व कुंडली विश्लेषण',
    themeColor: '#8B5CF6',
    timelineMode: 'consultations',
    timelineLabel: 'Consultation',
    mentor: {
      showBanner: true,
      classTitle: '1-on-1 Couple Horoscope & Kundali',
      mentorName: 'Acharya Vidyadhar Bhatt',
      subtitle: 'Vedic Astrologer (With/Without Kundali PDF)',
      avatarKey: 'mentor_prof',
    },
    activityCard: {
      title: 'Astrology & Kundali',
      titleBig: 'Couple Jyotish',
      sub: '₹2,100 – ₹3,100',
      imageKey: 'consultations',
    },
    importanceCard: {
      titleSmall: 'Importance of',
      titleBig: 'COUPLE KUNDALI',
      sub: 'for Remedies & Harmony',
      imageKey: 'baby_cute',
    },
    featureReelTitle: 'Astrology Consultation Deliverables',
    reelItems: [
      { id: 1, title: '1. Both Partners Registration', subtitle: 'Submit Name, Date of Birth, Time of Birth & Place of Birth of both partners.', duration: 'Registration Form', imageKey: 'consultations' },
      { id: 2, title: '2. Live Zoom Consultation', subtitle: 'Direct 1-on-1 Zoom consultation with our senior Vedic Astrologer.', duration: 'Zoom Session', imageKey: 'mentor_prof' },
      { id: 3, title: '3. Horoscope Analysis', subtitle: 'Detailed planetary alignment & 5th house Putra Bhava evaluation.', duration: 'Analysis', imageKey: 'garbhdhaan_sanskar' },
      { id: 4, title: '4. Gemstone Advice & Remedies', subtitle: 'Personalized gemstone suggestions, mantras & Vedic remedies.', duration: 'Remedies', imageKey: 'garbh_sanskar' },
      { id: 5, title: '5. Kundali PDF Report (₹3,100)', subtitle: 'Complete downloadable birth chart PDF report (or ₹2,100 without PDF).', duration: 'PDF Report', imageKey: 'bal_sanskar' },
    ],
    audioLibTitle: 'Navagraha & Vedic Remedies Audio',
    audioLibSubtitle: 'Graha Shanti Stotras, Navagraha Beej Mantras & Peace Chants 🎵',
    toolsTitle: 'Astrology Tools & Deliverables',
    toolPills: ['📝 Both Partners Birth Form', '🎥 Zoom Consultation Link', '📄 Kundali PDF (₹3,100)'],
    widgets: {
      showThoughtOfDay: true,
      showLiveSessions: true,
      showBrainupedia: false,
      showAudioLibrary: true,
      showTools: true,
    },
    featuresSummaryList: [
      'With Kundali PDF (₹3,100) or Without Kundali PDF (₹2,100)',
      'Both Partners Birth Details (Name, DOB, TOB, POB)',
      'Zoom Link Option for 1-on-1 Consultation',
      'Horoscope Analysis, Gemstone Advice & Remedies',
    ],
  },
  post_natal: {
    title: 'Post-Natal Care',
    hindiTitle: 'प्रसवोत्तर देखभाल',
    taglinePill: 'प्रसव के बाद ५ माह तक माँ और शिशु की संपूर्ण देखभाल',
    themeColor: '#D97706',
    timelineMode: 'infant_months',
    timelineLabel: 'Post-Natal Month',
    mentor: {
      showBanner: true,
      classTitle: '5-Month Postpartum & Baby Care',
      mentorName: 'Dr. Kavita Rao',
      subtitle: 'Lactation & Postpartum Specialist',
      avatarKey: 'mentor_prof',
    },
    activityCard: {
      title: 'Post-Natal Care',
      titleBig: '5 Months Plan',
      sub: 'Mother & Newborn',
      imageKey: 'infant_care',
    },
    importanceCard: {
      titleSmall: 'Importance of',
      titleBig: 'POST-NATAL CARE',
      sub: 'Strength, Lactation & Bonding',
      imageKey: 'baby_cute',
    },
    featureReelTitle: 'Post-Natal Activities & Care',
    reelItems: [
      { id: 1, title: '1. Postpartum Nutrition & Yoga', subtitle: 'Postpartum strength, lactation nutrition, gentle poses & Pranayama.', duration: '5 Months', imageKey: 'infant_care' },
      { id: 2, title: '2. Baby Care: Massage (Loi) & Feeding', subtitle: 'Infant massage, Loi, breastfeeding positions, burping & hiccups.', duration: 'Daily Care', imageKey: 'bal_sanskar' },
      { id: 3, title: '3. Diapering, Hygiene & Sleep', subtitle: 'Langot & diaper guide, bath, oral/nose care, swaddling & lullabies.', duration: 'Hygiene & Sleep', imageKey: 'garbh_sanskar' },
      { id: 4, title: '4. Mother Self-Care & Relaxing Zone', subtitle: 'Skin care, rest, Yoga Nidra, meditation, hobbies & family time.', duration: 'Self-Care', imageKey: 'mentor_prof' },
      { id: 5, title: '5. Meri Apni Sakhi & Spiritual Care', subtitle: 'Ishta Mantra, Sandhya Prarthana, expert & peer Sakhi counselling.', duration: 'Counselling', imageKey: 'consultations' },
    ],
    audioLibTitle: 'Lullabies & Postpartum Healing Audio',
    audioLibSubtitle: 'Soothing Lullabies, Yoga Nidra & Ishta Mantra Chanting 🎵',
    toolsTitle: '7 Post-Natal Tracking Tools',
    toolPills: ['⚖️ Baby Weight', '😴 Sleep Tracker', '📸 Moment Capture', '🍼 Feeding', '💉 Vaccination', '💗 Recovery', '📓 Mother Diary'],
    widgets: {
      showThoughtOfDay: true,
      showLiveSessions: true,
      showBrainupedia: false,
      showAudioLibrary: true,
      showTools: true,
    },
    featuresSummaryList: [
      'Registration by Mother Name, Delivery Date & Normal / C-Section',
      '7 Trackers: Weight, Sleep, Moment, Feeding, Vaccination, Recovery & Diary',
      'Normal Delivery Activities: Nutrition, Yoga, Loi Massage, Feeding & Hygiene',
      'Meri Apni Sakhi Peer Support & Expert Counselling (₹11,000 / 5 Months)',
    ],
  },
  prodigy: {
    title: 'Prodigy',
    hindiTitle: 'प्रॉडिजी (बाल विकास)',
    taglinePill: 'आयु स्लैब (0–36 माह) के अनुसार शिशु का सर्वांगीण विकास',
    themeColor: '#0284C7',
    timelineMode: 'infant_months',
    timelineLabel: 'Age Slab',
    mentor: {
      showBanner: true,
      classTitle: 'Early Neuro & Motor Development',
      mentorName: 'Dr. Seema Sharma',
      subtitle: 'Child Development Specialist',
      avatarKey: 'mentor_prof',
    },
    activityCard: {
      title: 'Prodigy',
      titleBig: '6 Brain Domains',
      sub: '0–6 Years (With/Without Kit)',
      imageKey: 'bal_sanskar',
    },
    importanceCard: {
      titleSmall: 'Importance of',
      titleBig: 'EARLY NEURO CARE',
      sub: 'in 0–6 Years Growth',
      imageKey: 'baby_cute',
    },
    featureReelTitle: 'Prodigy 6 Development Areas',
    reelItems: [
      { id: 1, title: '1. Sensory Development', subtitle: 'Activities video & written guideline for visual, auditory & touch stimulation.', duration: 'Video + Guide', imageKey: 'bal_sanskar' },
      { id: 2, title: '2. Motor Development', subtitle: 'Gross & fine motor strengthening exercises by age slab.', duration: 'Video + Guide', imageKey: 'infant_care' },
      { id: 3, title: '3. Cognitive Development', subtitle: 'Memory, logic, curiosity & object permanence play.', duration: 'Video + Guide', imageKey: 'garbh_sanskar' },
      { id: 4, title: '4. Emotional & Social Development', subtitle: 'Attachment, responsive bonding, smiling & turn-taking play.', duration: 'Video + Guide', imageKey: 'mentor_prof' },
      { id: 5, title: '5. Language Development & Experts', subtitle: 'Phonetics, storytelling, vocabulary + direct expert support.', duration: 'Video + Guide', imageKey: 'consultations' },
    ],
    audioLibTitle: 'Child Brain & Language Audio',
    audioLibSubtitle: 'Rhythmic Phonetics, Vedic Sounds & Cognitive Rhymes 🎵',
    toolsTitle: 'Prodigy Age Slabs & Options',
    toolPills: ['📅 0–6m to 24–36m Slabs', '🎁 With Kit / Without Kit', '🎬 Videos & Written Guides'],
    widgets: {
      showThoughtOfDay: true,
      showLiveSessions: true,
      showBrainupedia: true,
      showAudioLibrary: true,
      showTools: true,
    },
    featuresSummaryList: [
      'Select Age Slab: 0–6m, 6–12m, 12–18m, 18–24m, 24–36m',
      'Options: With Kit or Without Kit (₹2,50,000)',
      '6 Domains: Sensory, Motor, Cognitive, Emotional, Social & Language',
      'Activity Videos, Written Guidelines & Expert Support',
    ],
  },
  parenting: {
    title: 'Parenting',
    hindiTitle: 'सजग पेरेंटिंग कार्यक्रम',
    taglinePill: 'ज्योतिष • आयुर्वेद • योग • पेरेंटिंग — 11 मॉड्यूल',
    themeColor: '#DB2777',
    timelineMode: 'infant_months',
    timelineLabel: 'Parenting Week',
    mentor: {
      showBanner: true,
      classTitle: '11-Module Conscious Parenting',
      mentorName: 'Dr. Seema Sharma',
      subtitle: 'Child Development & Parenting Expert',
      avatarKey: 'mentor_prof',
    },
    activityCard: {
      title: 'Parenting',
      titleBig: '11 Modules',
      sub: 'Mera Sitara & Discipline',
      imageKey: 'bal_sanskar',
    },
    importanceCard: {
      titleSmall: 'Importance of',
      titleBig: 'SANTAN VALUES',
      sub: '& Conscious Parenting',
      imageKey: 'baby_cute',
    },
    featureReelTitle: 'Parenting Modules & Weekly Flow',
    reelItems: [
      { id: 1, title: '1. Child Development & Care', subtitle: 'Age-wise milestones, positive parenting & responsive attachment.', duration: 'Modules 1–3', imageKey: 'bal_sanskar' },
      { id: 2, title: '2. Communication & Behaviour', subtitle: 'Muskaan Samvad, active listening, tantrums, anger & screen time.', duration: 'Modules 4–5', imageKey: 'infant_care' },
      { id: 3, title: '3. Emotional & Health/Hygiene', subtitle: 'Managing emotions, healthy food, sleep, hygiene & safety.', duration: 'Modules 6–7', imageKey: 'garbh_sanskar' },
      { id: 4, title: '4. Learning Through Play & Confidence', subtitle: 'Sensory/cognitive play, independence & self-esteem building.', duration: 'Modules 8–9', imageKey: 'mentor_prof' },
      { id: 5, title: '5. Santan Values & Expert Support', subtitle: 'Daily moral tasks, astro parenting, +10 Stars & Expert Q&A.', duration: 'Modules 10–11', imageKey: 'consultations' },
    ],
    audioLibTitle: 'Parenting Stories & Santan Values Audio',
    audioLibSubtitle: 'Moral Stories, Bedtime Rhymes & Positive Parenting Reflections 🎵',
    toolsTitle: 'Parenting Tools & Trackers',
    toolPills: ['📋 Discipline Tracker', '⭐ Mera Sitara Progress Chart', '👩‍⚕️ Expert Q&A'],
    widgets: {
      showThoughtOfDay: true,
      showLiveSessions: true,
      showBrainupedia: true,
      showAudioLibrary: true,
      showTools: true,
    },
    featuresSummaryList: [
      'Child Age-Group Flow: 0–6m, 6–12m & 1–3 Years (₹30,000)',
      'All 11 Modules including Santan Values (Astro Parenting)',
      'Weekly Activities (+10 Stars) & Colourful Progress Chart',
      'Discipline Tracker & Direct Expert Q&A Support',
    ],
  },
};

const resolveExperience = (
  courseId: string,
  serverCourse?: any,
  isHindi?: boolean
): ICourseExperience => {
  const normId = (courseId || 'garbh_sanskar').toLowerCase();
  const matchedKey =
    normId.includes('beej')
      ? 'beej_sanskar'
      : normId.includes('dhaan') || normId.includes('dhan') || normId.includes('conception')
        ? 'garbhdhaan_sanskar'
        : normId.includes('astro') || normId.includes('kundli')
          ? 'astrology'
          : normId.includes('post_natal') || normId.includes('postnatal')
            ? 'post_natal'
            : normId.includes('prodigy')
              ? 'prodigy'
              : normId.includes('parenting')
                ? 'parenting'
                : normId.includes('bal') || normId.includes('baal')
                  ? 'bal_sanskar'
                  : normId.includes('infant')
                    ? 'infant_care'
                    : normId.includes('bhavi') || normId.includes('consult')
                      ? 'consultations'
                      : 'garbh_sanskar';

  const base = DEFAULT_COURSE_EXPERIENCES[matchedKey] || DEFAULT_COURSE_EXPERIENCES.garbh_sanskar;
  const cfg = serverCourse?.experienceConfig || {};

  return {
    ...base,
    title: serverCourse?.title || base.title,
    hindiTitle: serverCourse?.hindiTitle || base.hindiTitle,
    themeColor: cfg.themeColor || base.themeColor || '#BE123C',
    taglinePill: cfg.taglinePill || (isHindi && base.hindiTitle ? base.hindiTitle : base.taglinePill),
    timelineMode: cfg.timelineMode || base.timelineMode,
    timelineLabel: cfg.timelineLabel || base.timelineLabel,
    mentor: {
      showBanner: cfg.mentor?.showBanner !== undefined ? cfg.mentor.showBanner : (base.mentor?.showBanner ?? true),
      mentorName: cfg.mentor?.mentorName || cfg.mentor?.name || base.mentor.mentorName,
      classTitle: cfg.mentor?.classTitle || base.mentor.classTitle,
      subtitle: cfg.mentor?.subtitle || cfg.mentor?.classSubtitle || cfg.mentor?.role || base.mentor.subtitle,
      avatarKey: cfg.mentor?.avatarKey || base.mentor.avatarKey,
    },
    activityCard: {
      ...base.activityCard,
      title: cfg.activityCard?.title || base.activityCard.title,
      titleBig: cfg.activityCard?.titleBig || base.activityCard.titleBig,
      sub: cfg.activityCard?.sub || cfg.activityCard?.subtitle || base.activityCard.sub,
      imageKey: cfg.activityCard?.imageKey || base.activityCard.imageKey,
    },
    importanceCard: {
      ...base.importanceCard,
      ...(cfg.importanceCard || {}),
    },
    featureReelTitle: cfg.featureReelTitle || base.featureReelTitle,
    reelItems: (cfg.reelItems && Array.isArray(cfg.reelItems) && cfg.reelItems.length > 0) ? cfg.reelItems : base.reelItems,
    audioLibTitle: cfg.audioLibTitle || base.audioLibTitle,
    audioLibSubtitle: cfg.audioLibSubtitle || base.audioLibSubtitle,
    toolsTitle: cfg.toolsTitle || base.toolsTitle,
    toolPills: (cfg.toolPills && Array.isArray(cfg.toolPills) && cfg.toolPills.length > 0) ? cfg.toolPills : base.toolPills,
    widgets: {
      showThoughtOfDay: cfg.widgets?.showThoughtOfDay !== undefined ? cfg.widgets.showThoughtOfDay : (base.widgets?.showThoughtOfDay ?? true),
      showLiveSessions: cfg.widgets?.showLiveSessions !== undefined ? cfg.widgets.showLiveSessions : (base.widgets?.showLiveSessions ?? true),
      showBrainupedia: cfg.widgets?.showBrainupedia !== undefined ? cfg.widgets.showBrainupedia : (base.widgets?.showBrainupedia ?? true),
      showAudioLibrary: cfg.widgets?.showAudioLibrary !== undefined ? cfg.widgets.showAudioLibrary : (base.widgets?.showAudioLibrary ?? true),
      showTools: cfg.widgets?.showTools !== undefined ? cfg.widgets.showTools : (base.widgets?.showTools ?? true),
    },
    featuresSummaryList: (cfg.featuresSummaryList && cfg.featuresSummaryList.length > 0) ? cfg.featuresSummaryList : base.featuresSummaryList,
  };
};

const MONTH_WORD_MAP: Record<number, string> = {
  1: 'FIRST',
  2: 'SECOND',
  3: 'THIRD',
  4: 'FOURTH',
  5: 'FIFTH',
  6: 'SIXTH',
  7: 'SEVENTH',
  8: 'EIGHTH',
  9: 'NINTH',
};

export interface IImportanceDetail {
  stageTitle: string;
  milestoneBadge: string;
  overview: string;
  developmentPoints: {
    title: string;
    description: string;
  }[];
  motherChanges: string[];
  vedicGuidance: {
    mantraOrRaag: string;
    dietTip: string;
    lifestyleTip: string;
  };
}

const GARBH_SANSKAR_MONTH_DETAILS: Record<number, IImportanceDetail> = {
  1: {
    stageTitle: '1st Month: Sacred Implantation & Genesis',
    milestoneBadge: 'Month 1 • Sacred Genesis',
    overview: 'The fertilized blastocyst implants deep into the nourishing uterine wall. The neural tube, spinal column, and primitive cardiovascular heartbeat begin taking shape.',
    developmentPoints: [
      { title: 'Neural Tube Closure', description: 'The foundation of baby’s central nervous system, brain, and spinal column begins closing around day 28.' },
      { title: 'Microscopic Heartbeat', description: 'The primitive heart tube begins faint rhythmic pulsations by the 3rd to 4th week.' },
      { title: 'Amniotic Shield', description: 'A protective fluid cushioning sac envelopes the embryo for gentle thermal safety and security.' },
    ],
    motherChanges: [
      'Missed menstrual cycle and subtle pelvic warmth',
      'Heightened sense of smell and mild tender sensations',
      'Elevated natural progesterone maintaining restorative rest',
    ],
    vedicGuidance: {
      mantraOrRaag: 'Gayatri Mantra & Punsavan Sankalpa',
      dietTip: 'Warm A2 cow milk with cardamom, soaked almonds, and fresh sweet seasonal fruits',
      lifestyleTip: 'Maintain mental tranquility, avoid strenuous physical strain, and nurture calm, loving thoughts',
    },
  },
  2: {
    stageTitle: '2nd Month: Vital Organogenesis & Heartbeat (Free Demo)',
    milestoneBadge: 'Month 2 • Free Demo Month',
    overview: 'Vital organs (4-chambered heart, brain hemispheres, liver, and kidneys) rapidly develop. Tiny limb paddles sprout fingers and toes with a strong heartbeat around 150 bpm.',
    developmentPoints: [
      { title: 'Limb Buds & Facial Contours', description: 'Arm and leg paddles blossom into tiny hands, feet, visible ears, and tip of the nose.' },
      { title: 'Vigorous Heartbeat (150-160 BPM)', description: 'The 4-chambered heart pumps embryonic blood rhythmically throughout the tiny body.' },
      { title: 'Brain Synapse Explosion', description: 'Cerebral hemispheres divide; thousands of neural pathways form every minute.' },
    ],
    motherChanges: [
      'Morning nausea and shifts in digestive appetite',
      'Increased blood volume causing mild fatigue and natural desire to rest',
      'Heightened emotional sensitivity and motherly nesting feelings',
    ],
    vedicGuidance: {
      mantraOrRaag: 'Raag Bhairav & Garbh Samvad (Soulful Mother-Baby Heart Dialogue)',
      dietTip: 'Cooling tender coconut water, desi cow ghee in warm milk, and sweet pomegranate',
      lifestyleTip: 'Practice 15 minutes of calm deep breathing and listen to soothing 432Hz strings',
    },
  },
  3: {
    stageTitle: '3rd Month: Reflexes, Movement & Sensory Genesis',
    milestoneBadge: 'Month 3 • Completing 1st Trimester',
    overview: 'The embryo officially transitions into a fetus. Vocal cords, fingernails, and tiny reflexive muscles allow baby to curl toes and make subtle movements.',
    developmentPoints: [
      { title: 'Reflexive Motions & Swallowing', description: 'Baby can curl tiny toes, clench fists, and practice subtle amniotic swallowing motions.' },
      { title: 'Facial Contours Defined', description: 'Eyes move into front position, eyelids form, and tiny ear canals take structural shape.' },
      { title: 'Endocrine System Maturation', description: 'Thyroid, pancreas, and liver begin producing embryonic enzymes and blood cells.' },
    ],
    motherChanges: [
      'Early pregnancy nausea begins to ease and appetite stabilizes',
      'Uterus expands to the size of a grapefruit, softening pelvic joints',
      'Skin glows with increased microcirculation and hormonal balance',
    ],
    vedicGuidance: {
      mantraOrRaag: 'Raag Yaman & Shri Vishnu Sahasranama Stotram',
      dietTip: 'Iron-rich organic raisins, pomegranate juice, and wholesome seasonal pulses',
      lifestyleTip: 'Introduce gentle morning sun exposure and affirmative gratitude meditations',
    },
  },
  4: {
    stageTitle: '4th Month: Senses Awaken (Douhrida Phase)',
    milestoneBadge: 'Month 4 • Golden 2nd Trimester',
    overview: 'Ayurveda calls Month 4 the Douhrida (two-hearted) stage. Mother feels baby’s subconscious desires. Baby’s taste buds, fingerprints, and hearing reflexes awaken.',
    developmentPoints: [
      { title: 'Douhrida (Two-Hearted Consciousness)', description: 'Mother and child share psychic impulses; fulfilling sattvic desires instills virtue.' },
      { title: 'Sensory Taste Buds & Fingerprints', description: 'Baby tastes subtle flavors in amniotic fluid; permanent unique fingerprints form.' },
      { title: 'Auditory Structure Hardening', description: 'Cochlear bones begin solidifying to transmit mother’s resonant heartbeat and voice.' },
    ],
    motherChanges: [
      'Energy surge returns with second trimester vibrancy',
      'Cute, round baby bump begins showing gracefully',
      'Wholesome cravings for distinct nourishing flavors and colors',
    ],
    vedicGuidance: {
      mantraOrRaag: 'Santan Gopal Stotram & Raag Kafi',
      dietTip: 'Cooked red rice, fresh homemade butter, sweet figs, and seasonal fruits',
      lifestyleTip: 'Read inspiring biographies of noble leaders and recite shlokas aloud to baby',
    },
  },
  5: {
    stageTitle: '5th Month: Mind (Manas) Awakens & The First Kicks',
    milestoneBadge: 'Month 5 • Mind Activation',
    overview: 'Ancient Ayurvedic texts declare that in Month 5, the Mind (Manas) of the baby awakens. Mother feels magical first flutter kicks (Quickening) as baby moves actively.',
    developmentPoints: [
      { title: 'Manas (Conscious Mind) Activation', description: 'The subtle mental plane begins absorbing maternal feelings, moods, and musical tones.' },
      { title: 'First Flutter Kicks (Quickening)', description: 'Distinct turns, kicks, and playful acrobatics are felt against the mother’s belly.' },
      { title: 'Vernix Caseosa Shield', description: 'A nourishing white natural barrier protects baby’s skin within the amniotic fluid.' },
    ],
    motherChanges: [
      'Joyous sensation of baby fluttering and moving',
      'Abdominal muscles stretch; mild lower back relaxation needed',
      'Calm, happy maternal glow as pregnancy reaches midway mark',
    ],
    vedicGuidance: {
      mantraOrRaag: 'Gayatri Mantra & Raag Todi',
      dietTip: 'Pure cow milk with saffron, soaked walnuts, and ghee-infused whole grains',
      lifestyleTip: 'Father-mother interactive belly touch talks (Samvad) and solving creative puzzles',
    },
  },
  6: {
    stageTitle: '6th Month: Intellect (Buddhi) & Auditory Sharpness',
    milestoneBadge: 'Month 6 • Intellect Activation',
    overview: 'Ayurveda notes that Intellect (Buddhi) sharpens in Month 6. Baby hears distinct external speech, recognizes mother’s voice, and opens delicate eyelids.',
    developmentPoints: [
      { title: 'Buddhi (Intellect) Neural Networks', description: 'Cognitive brain cells proliferate rapidly; baby forms auditory memory circuits.' },
      { title: 'Auditory Sensitivity & Response', description: 'Baby startles at sudden loud noises and relaxes noticeably to peaceful Vedic music.' },
      { title: 'Eyelashes & Grasping Power', description: 'Eyelashes and eyebrows form; baby grasps the umbilical cord with strong grip strength.' },
    ],
    motherChanges: [
      'Baby movement develops regular daily waking and sleeping cycles',
      'Increased nutritional and hydration requirements',
      'Belly expands comfortably upward toward lower ribs',
    ],
    vedicGuidance: {
      mantraOrRaag: 'Saraswati Stotram & Raag Malkauns',
      dietTip: 'Plentiful hydration, tender gourds, green vegetables, and protein-packed dal',
      lifestyleTip: 'Engage in classical 432Hz listening sessions and read timeless moral stories',
    },
  },
  7: {
    stageTitle: '7th Month: Senses Complete & Simantonayana Sanskar',
    milestoneBadge: 'Month 7 • 3rd Trimester',
    overview: 'All physical organs and sensory faculties are fully differentiated. Celebrated with Simantonayana Sanskar to provide serene mental bliss to both mother and child.',
    developmentPoints: [
      { title: 'Visual Light Sensitivity', description: 'Baby turns eyes towards warm light shining across mother’s abdomen.' },
      { title: 'Dream & REM Sleep Cycles', description: 'Brainwave recordings show REM sleep patterns indicating active dream states.' },
      { title: 'Cerebral Cortex Convolution', description: 'Smooth brain surface develops its characteristic grooves for advanced memory.' },
    ],
    motherChanges: [
      'Baby grows significantly, taking up more abdominal space',
      'Mild shortness of breath when walking up stairs as diaphragm elevates',
      'Nesting instincts and desire for emotional reassurance and family warmth',
    ],
    vedicGuidance: {
      mantraOrRaag: 'Simantonayana Mantras & Raag Bageshri',
      dietTip: 'Desi ghee with sweet dates, nutrient-rich kheer, and fresh leafy greens',
      lifestyleTip: 'Adorn living space with soothing scents, flowers, and gentle Yognidra meditation',
    },
  },
  8: {
    stageTitle: '8th Month: Ojas Stability & Antibody Transfer',
    milestoneBadge: 'Month 8 • Ojas Stability',
    overview: 'Vedic science explains that Ojas (vital cosmic immunity) oscillates between mother and baby in Month 8. Massive maternal antibody transfer gives baby lifelong resistance.',
    developmentPoints: [
      { title: 'Ojas Circulation & Vitality', description: 'Cosmic vitality stabilizes between maternal aura and fetal biofield.' },
      { title: 'Subcutaneous Fat Layer', description: 'Baby gains 200-250 grams per week, rounding out cheeks and smoothing skin.' },
      { title: 'Maternal Antibody Transfer', description: 'Protective immunoglobulins cross the placenta to build infant immune armor.' },
    ],
    motherChanges: [
      'Practice Braxton Hicks tightenings conditioning the uterine muscles',
      'Baby rests lower on pelvis leading to frequent light trips to restroom',
      'Need for frequent restful pauses and supportive body pillows',
    ],
    vedicGuidance: {
      mantraOrRaag: 'Maha Mrityunjaya & Raag Bhupali',
      dietTip: 'Warm vegetable soups, easily digestible khichdi with cow ghee, and fennel tea',
      lifestyleTip: 'Prioritize restorative afternoon naps, slow walking, and complete stress avoidance',
    },
  },
  9: {
    stageTitle: '9th Month: Full Term Maturity & Fearless Birth',
    milestoneBadge: 'Month 9 • Divine Arrival',
    overview: 'Baby is fully developed, rotates head downward into the birth pelvis, and lungs mature with surfactant. The sacred journey culminates in a joyous, confident natural birth.',
    developmentPoints: [
      { title: 'Head-Down Pelvic Engagement', description: 'Baby settles into the pelvis, relieving rib pressure and easing maternal breathing.' },
      { title: 'Lung Surfactant Maturity', description: 'Respiratory sacs are fully primed for baby’s first independent cry and breath.' },
      { title: 'Full Consciousness & Readiness', description: 'Baby is mentally and physically ready to step into the world as a healthy, noble child.' },
    ],
    motherChanges: [
      'Belly drops downward (Lightening effect) easing lung breathing',
      'Deep maternal bonding and anticipation of holding baby in arms',
      'Pelvic ligaments supple and ready for smooth, natural labor',
    ],
    vedicGuidance: {
      mantraOrRaag: 'Sukha Prasava Mantra & Raag Darbari',
      dietTip: 'Warm organic milk with A2 cow ghee, soft dates, and continuous warm hydration',
      lifestyleTip: 'Fearless birth affirmations, perineal oil compress, and loving family blessing circles',
    },
  },
};

const COURSE_SPECIFIC_IMPORTANCE_DETAILS: Record<string, IImportanceDetail> = {
  beej_sanskar: {
    stageTitle: 'Preconception Cellular Detox (Beej Shuddhi)',
    milestoneBadge: 'Preconception • Fertility Vitality',
    overview: 'Ancient Ayurvedic wisdom emphasizes purifying both maternal ovum (Beej) and paternal sperm (Beej) 90 days prior to conception for superior genetic expression.',
    developmentPoints: [
      { title: '90-Day Cellular Maturation', description: 'Human egg and sperm follicles take 90 days to develop. Cellular detox clears environmental toxins and oxidative stress.' },
      { title: 'Balancing Tridosha & Agni', description: 'Balanced Vata, Pitta, and Kapha ensures healthy reproductive tissue (Shukra & Artava Dhatu).' },
      { title: 'Epigenetic Sanctification', description: 'Calm mental state and positive lifestyle silence stress genes and foster vitality.' },
    ],
    motherChanges: [
      'Harmonious menstrual cycles & clear ovulation',
      'Heightened daily energy and mental clarity',
      'Strong digestive metabolic fire (Agni)',
    ],
    vedicGuidance: {
      mantraOrRaag: 'Beej Mantra Jaap & 432Hz Ojas Raagas',
      dietTip: 'Sattvic organic food, soaked almonds, figs, pumpkin seeds, and pure A2 cow ghee',
      lifestyleTip: 'Daily synchronous couple breathing (Swara Yoga) and gratitude journaling',
    },
  },
  garbhdhaan_sanskar: {
    stageTitle: 'Sacred Conception Timing & Shubh Muhurat',
    milestoneBadge: 'Garbhadhaan • Auspicious Timing',
    overview: 'Garbhadhaan is the sacred invocation of a divine, righteous soul at an astrologically harmonious and emotionally tranquil moment.',
    developmentPoints: [
      { title: 'Planetary Alignment (Muhurat)', description: 'Selecting auspicious Nakshatras and lunar tithis aligns positive cosmic vibrations.' },
      { title: 'Heart Frequencies Synchronization', description: 'A couple bonded in unconditional love and mutual respect invokes an elevated consciousness.' },
      { title: 'Purity of Intent (Sankalpa)', description: 'Invoking the soul with a selfless prayer for wisdom, health, and virtuous character.' },
    ],
    motherChanges: [
      'Emotional peace & mutual couple intimacy',
      'Stress-free hormonal balance',
      'Deep spiritual connection between partners',
    ],
    vedicGuidance: {
      mantraOrRaag: 'Shri Santan Gopal Stotram',
      dietTip: 'Ojas-building milk decoction with saffron, cardamom, and lotus seeds (makhana)',
      lifestyleTip: 'Create a sanctuary of pleasant aromas, soft music, and harmonious thoughts',
    },
  },
  bal_sanskar: {
    stageTitle: 'First 1000 Days & Infant Brain Stimulation',
    milestoneBadge: '0-2 Years • Brain Architecture',
    overview: 'Over 85% of core brain architecture develops during the first 1000 days. Early sanskar rituals stimulate sensory pathways and subconscious memory.',
    developmentPoints: [
      { title: '1 Million Synapses Per Second', description: 'Neural connections form faster than any other time in life through love, touch, and sound.' },
      { title: 'Suvarnaprashan Samskara', description: 'Ayurvedic 24k gold bhasma with Medhya herbs boosts intellect (Medha), immunity, and speech clarity.' },
      { title: 'Sensory & Motor Pathway Awakening', description: 'High-contrast visuals and rhythmic lullabies refine auditory and visual cortexes.' },
    ],
    motherChanges: [
      'Bonding through responsive motherly intuition',
      'Post-delivery emotional stabilization',
      'Joy of witnessing developmental leaps',
    ],
    vedicGuidance: {
      mantraOrRaag: 'Shishu Lullabies & Saraswati Vandana',
      dietTip: 'Mother’s nutrient-rich diet supporting breastmilk quality, or age-appropriate Annaprashan',
      lifestyleTip: 'Daily warm oil Abhyanga massage followed by gentle lullabies',
    },
  },
  infant_care: {
    stageTitle: '40 Days Sacred Postpartum Rest (Jaapa)',
    milestoneBadge: 'Postpartum • 40 Days Healing',
    overview: 'The 40 days after delivery (Sutika Kaal) are crucial to restore maternal bone density, uterine involution, hormonal equilibrium, and uninterrupted bonding.',
    developmentPoints: [
      { title: 'Uterine Involution & Healing', description: 'Uterus returns to pre-pregnancy size; pelvic organs and abdominal tissues rejuvenate.' },
      { title: 'Lactation Establishment', description: 'Prolactin and oxytocin surge to create steady, nourishing breastmilk supply.' },
      { title: 'Infant Circadian Rhythm & Digestion', description: 'Gentle tummy care, burping techniques, and circadian rhythm soothing.' },
    ],
    motherChanges: [
      'Gradual pelvic floor recovery',
      'Lactation transition from colostrum to mature milk',
      'Emotional sensitivity requiring family support',
    ],
    vedicGuidance: {
      mantraOrRaag: '432Hz Deep Healing Soundscapes & Shanti Mantras',
      dietTip: 'Warm Harira, gond ladoos with dried fruits, carom/fennel warm water',
      lifestyleTip: 'Strict warm baths, gentle abdominal wrap, and complete resting support',
    },
  },
  consultations: {
    stageTitle: 'Astrological Alignment & Vedic Horoscope Guidance',
    milestoneBadge: 'Vedic Horoscope • Soul Blueprint',
    overview: 'Aligning parental and child astrological charts reveals nakshatra influences, karmic tendencies, and customized planetary remedies for lifelong peace.',
    developmentPoints: [
      { title: 'Janma Nakshatra Influence', description: 'Reveals dominant elemental nature, temperament, and auspicious name initials.' },
      { title: 'Planetary Dosha Harmonization', description: 'Specific mantras and charitable acts alleviate prenatal stress and ancestral doshas.' },
      { title: 'Isht Devta Meditation', description: 'Connects the family to their personal divine guardian deity for protection and blessings.' },
    ],
    motherChanges: [
      'Clarity and freedom from superstitious anxiety',
      'Deep inner tranquility and grounded trust',
      'Confidence in parenting path',
    ],
    vedicGuidance: {
      mantraOrRaag: 'Personalized Isht Mantra & Navagraha Shanti',
      dietTip: 'Sattvic wholesome meals offered with gratitude before eating',
      lifestyleTip: 'Regular family prayers and fostering peace and harmony at home',
    },
  },
};

const resolveImportanceData = (courseId: string, month: number, timelineMode: string): IImportanceDetail => {
  const normId = (courseId || '').toLowerCase();
  if (timelineMode === 'pregnancy_months' || normId.includes('garbh_sanskar') || normId === 'garbh') {
    return GARBH_SANSKAR_MONTH_DETAILS[month] || GARBH_SANSKAR_MONTH_DETAILS[2];
  }
  if (normId.includes('beej')) return COURSE_SPECIFIC_IMPORTANCE_DETAILS.beej_sanskar;
  if (normId.includes('dhaan') || normId.includes('dhan')) return COURSE_SPECIFIC_IMPORTANCE_DETAILS.garbhdhaan_sanskar;
  if (normId.includes('bal')) return COURSE_SPECIFIC_IMPORTANCE_DETAILS.bal_sanskar;
  if (normId.includes('infant')) return COURSE_SPECIFIC_IMPORTANCE_DETAILS.infant_care;
  if (normId.includes('bhavi') || normId.includes('consult')) return COURSE_SPECIFIC_IMPORTANCE_DETAILS.consultations;
  return GARBH_SANSKAR_MONTH_DETAILS[month] || GARBH_SANSKAR_MONTH_DETAILS[2];
};

const { width } = Dimensions.get('window');

export const CoursePreviewScreen = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { i18n } = useTranslation();
  const isHindi = i18n.language?.startsWith('hi') ?? false;

  const journeyData = useAuthStore(state => state.journeyData);
  const currentCourseId = (route.params?.courseId || journeyData?.selected_module || 'garbh_sanskar').toLowerCase();
  const [courseData, setCourseData] = useState<any>(null);

  useEffect(() => {
    let isMounted = true;
    api
      .get(`/api/v1/courses/${currentCourseId}`)
      .then(res => {
        if (isMounted && res.data?.data) {
          setCourseData(res.data.data);
        }
      })
      .catch(() => {
        // Silently fall back to built-in presets
      });
    return () => {
      isMounted = false;
    };
  }, [currentCourseId]);

  const experience = resolveExperience(currentCourseId, courseData, isHindi);

  const canonicalCourseId =
    currentCourseId.includes('beej')
      ? 'beej_sanskar'
      : currentCourseId.includes('dhaan') || currentCourseId.includes('dhan') || currentCourseId.includes('conception')
        ? 'garbhdhaan_sanskar'
        : currentCourseId.includes('astro') || currentCourseId.includes('kundli')
          ? 'astrology'
          : currentCourseId.includes('post_natal') || currentCourseId.includes('postnatal')
            ? 'post_natal'
            : currentCourseId.includes('prodigy')
              ? 'prodigy'
              : currentCourseId.includes('parenting')
                ? 'parenting'
                : currentCourseId.includes('bal') || currentCourseId.includes('baal')
                  ? 'bal_sanskar'
                  : currentCourseId.includes('infant')
                    ? 'infant_care'
                    : currentCourseId.includes('bhavi') || currentCourseId.includes('consult')
                      ? 'consultations'
                      : 'garbh_sanskar';

  const isGarbhSanskar =
    canonicalCourseId === 'garbh_sanskar' ||
    currentCourseId.includes('garbh') ||
    experience.timelineMode === 'pregnancy_months';

  const brainupediaSubText = canonicalCourseId === 'bal_sanskar'
    ? (isHindi
      ? 'एस्ट्रो बेबी शिशु के संज्ञानात्मक विकास और संवेदी उत्तेजना हेतु ब्रेन गेम्स और पहेलियाँ प्रस्तुत करता है। 🧠'
      : 'Astro Baby brings you exciting Brain Games, Sensory Quizzes & Cognitive Sessions for Infants & Toddlers. 🧠')
    : canonicalCourseId === 'infant_care'
      ? (isHindi
        ? 'शिशु देखभाल, स्तनपान मार्गदर्शन और प्रसूता स्वास्थ्य हेतु विशेष सेशन्स व क्विज़। 🧠'
        : 'Astro Baby brings you expert baby care guidance, postpartum healing & pediatric wellness sessions. 🧠')
      : canonicalCourseId === 'beej_sanskar' || canonicalCourseId === 'garbhdhaan_sanskar'
        ? (isHindi
          ? 'गर्भधारण पूर्व डिटॉक्स, आहार व वैदिक दिनचर्या के लिए उपयोगी क्विज़ और सेशन्स। 🧠'
          : 'Astro Baby brings you mindful pre-conception quizzes, wellness tips & fertile vitality exercises. 🧠')
        : (isHindi
          ? 'एस्ट्रो बेबी गर्भवती माताओं और शिशु के मस्तिष्क विकास के लिए ब्रेन गेम्स और पहेलियाँ प्रस्तुत करता है। 🧠'
          : 'Astro Baby brings you exciting Brain Games, Quizzes & Puzzle Sessions for Pregnant Mothers. 🧠');

  const brainupediaPopupSubText = canonicalCourseId === 'bal_sanskar'
    ? 'Astro Baby brings you curated sensory cards, motor skill milestones, lullaby therapies & early cognitive puzzles to stimulate your child\'s physical and mental development from 0-2 years.'
    : canonicalCourseId === 'infant_care'
      ? 'Astro Baby brings you curated newborn feeding guidance, lactation coaching, soothing lullabies & postpartum healing routines for mother and child.'
      : canonicalCourseId === 'beej_sanskar' || canonicalCourseId === 'garbhdhaan_sanskar'
        ? 'Astro Baby brings you couple wellness rituals, cellular detox guidance, auspicious timing and holistic vitality routines.'
        : 'Astro Baby brings you curated Brain Games, Logic Quizzes, Music Therapy & Puzzle Sessions for Pregnant Mothers to activate baby\'s left and right brain lobes.';

  const activateDemo = useAuthStore(state => state.activateDemo);
  const setJourneyData = useAuthStore(state => state.setJourneyData);
  const subscribedPrograms = useAuthStore(state => state.subscribedPrograms);
  const isProgramSubscribed = useAuthStore(state => state.isProgramSubscribed);
  const fetchSubscriptionStatus = useAuthStore(state => state.fetchSubscriptionStatus);
  const setActiveProgramId = useAuthStore(state => state.setActiveProgramId);

  useEffect(() => {
    fetchSubscriptionStatus().catch(() => {});
  }, [fetchSubscriptionStatus]);

  const isCourseGranted = Boolean(subscribedPrograms && isProgramSubscribed(canonicalCourseId));

  const handleAccessGrantedModules = () => {
    setActiveProgramId(canonicalCourseId);
    if (canonicalCourseId === 'parenting') {
      (navigation as any).navigate('Parenting', { courseId: 'parenting' });
    } else if (canonicalCourseId === 'prodigy') {
      (navigation as any).navigate('Prodigy');
    } else if (canonicalCourseId === 'post_natal') {
      (navigation as any).navigate('PostNatal');
    } else if (canonicalCourseId === 'astrology') {
      (navigation as any).navigate('Astrology');
    } else {
      (navigation as any).navigate('MainTabs', { screen: 'Dashboard' });
    }
  };
  const insets = useSafeAreaInsets();

  // Selected Month State (from user journeyData / LMP, fallback 1)
  const initialUserLmp = useAuthStore.getState().journeyData?.lmp_date || useAuthStore.getState().user?.lmp_date;
  const initialConfirmedMonth = useAuthStore.getState().journeyData?.confirmed_month;
  const computedInitialWeeks = initialUserLmp && !isNaN(new Date(initialUserLmp).getTime())
    ? Math.max(1, Math.floor((Date.now() - new Date(initialUserLmp).getTime()) / (7 * 86400000)))
    : (initialConfirmedMonth ? initialConfirmedMonth * 4 : 4);
  const computedInitialMonth = initialConfirmedMonth || Math.min(9, Math.max(1, Math.ceil(computedInitialWeeks / 4.33)));

  const [selectedMonth, setSelectedMonth] = useState<number>(computedInitialMonth);
  const [showMonthModal, setShowMonthModal] = useState<boolean>(false);
  const [modalStep, setModalStep] = useState<'select_month' | 'pregnancy_details'>('select_month');
  const [showUpgradeModal, setShowUpgradeModal] = useState<boolean>(false);

  // Feature Preview Player Modal
  const [showPreviewModal, setShowPreviewModal] = useState<boolean>(false);
  const [previewContent, setPreviewContent] = useState<{
    id: string | number;
    title: string;
    subtitle: string;
    duration: string;
  } | null>(null);

  // Thought & Brainupedia Modals
  const [showThoughtModal, setShowThoughtModal] = useState<boolean>(false);
  const [showBrainupediaModal, setShowBrainupediaModal] = useState<boolean>(false);
  const [showImportanceModal, setShowImportanceModal] = useState<boolean>(false);

  // Active Interactive Audio Playback on Course Detail Screen
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [playbackPosition, setPlaybackPosition] = useState<number>(0);
  const [playbackDuration, setPlaybackDuration] = useState<number>(390); // default 6:30
  const [activeTrack, setActiveTrack] = useState<{
    id: number | string;
    title: string;
    subtitle: string;
    duration: string;
  } | null>(null);

  // Helper to parse duration string (e.g. '6:30 Mins', '18:45 Mins') into seconds
  const parseDurationToSeconds = (durStr?: string): number => {
    if (!durStr) return 390;
    const match = durStr.match(/(\d+):(\d+)/);
    if (match) {
      return parseInt(match[1], 10) * 60 + parseInt(match[2], 10);
    }
    const minsMatch = durStr.match(/(\d+)\s*(?:min|mins|m)/i);
    if (minsMatch) {
      return parseInt(minsMatch[1], 10) * 60;
    }
    return 390;
  };

  const formatSeconds = (sec: number): string => {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  // Live audio simulation timer
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isPlaying) {
      interval = setInterval(() => {
        setPlaybackPosition(prev => {
          if (prev >= playbackDuration) {
            setIsPlaying(false);
            return 0;
          }
          return prev + 1;
        });
      }, 1000);
    } else if (interval) {
      clearInterval(interval);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isPlaying, playbackDuration]);

  // Plays a specific track directly inside this Course Detail Plan screen
  const handlePlayTrack = (track: {
    id: number | string;
    title: string;
    subtitle: string;
    duration: string;
  }) => {
    const totalSecs = parseDurationToSeconds(track.duration);
    setActiveTrack(track);
    setPreviewContent(track);
    setPlaybackDuration(totalSecs);
    setPlaybackPosition(0);
    setIsPlaying(true);
    activateDemo(selectedMonth || 2);
    setShowPreviewModal(true);
  };

  const handleTogglePlayPause = () => {
    setIsPlaying(prev => !prev);
    activateDemo(selectedMonth || 2);
  };

  // Month & LMP Details inside modal
  const [date, setDate] = useState(() =>
    initialUserLmp && !isNaN(new Date(initialUserLmp).getTime()) ? new Date(initialUserLmp) : new Date()
  );
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [tempMonth, setTempMonth] = useState<number>(computedInitialMonth);
  const [calculatedWeeks, setCalculatedWeeks] = useState<number>(computedInitialWeeks);

  const calculatePregnancyMonth = (selectedDate: Date) => {
    const diffTime = Date.now() - selectedDate.getTime();
    const diffDays = Math.max(0, Math.floor(diffTime / (1000 * 60 * 60 * 24)));
    const w = Math.max(1, Math.floor(diffDays / 7));
    setCalculatedWeeks(w);
    const m = Math.min(9, Math.max(1, Math.ceil(w / 4.33)));
    setTempMonth(m);
  };

  const handleDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker(Platform.OS === 'ios');
    if (selectedDate) {
      setDate(selectedDate);
      calculatePregnancyMonth(selectedDate);
    }
  };

  const remainingMonths = Math.max(1, 10 - tempMonth);
  const currentTrimester = tempMonth <= 3 ? '1st' : tempMonth <= 6 ? '2nd' : '3rd';

  const handleMonthPillPress = () => {
    setTempMonth(selectedMonth);
    setModalStep('select_month');
    setShowMonthModal(true);
  };

  const handleSelectMonthFromModal = (m: number) => {
    setTempMonth(m);
    if (m === 2) {
      // Month 2 is the free demo -> activate demo directly
      handleActivateDemo(2);
    } else {
      // Other month -> show detailed Step 2 Pregnancy Details sheet
      setModalStep('pregnancy_details');
    }
  };

  const handleConfirmMonthSettings = () => {
    if (tempMonth === 2) {
      handleActivateDemo(2);
    } else {
      setModalStep('pregnancy_details');
    }
  };

  // Demo Activation: activates demo in auth store and plays directly on Course Detail screen without navigating away
  const handleActivateDemo = async (m = 2) => {
    setShowMonthModal(false);
    setShowUpgradeModal(false);
    setSelectedMonth(m);
    await activateDemo(m);
    setIsPlaying(true);
  };

  // Navigates to course pricing: Garbh Sanskar Pregnancy Plans or specific Course packages
  const handleOpenPricing = (monthToOpen?: number) => {
    setShowMonthModal(false);
    setShowUpgradeModal(false);
    setShowPreviewModal(false);

    if (isGarbhSanskar) {
      const targetMonth = monthToOpen || tempMonth || selectedMonth;
      const remaining = Math.max(1, 10 - targetMonth);

      setJourneyData({
        stage: 'pregnant',
        lmp_date: date.toISOString(),
        confirmed_month: targetMonth,
        remaining_months: remaining,
        selected_module: 'garbh_sanskar',
      });

      navigation.navigate('Pricing', {
        selectedMonth: targetMonth,
        remainingMonths: remaining,
      });
    } else {
      // Non-Garbh courses (Bal Sanskar, Beej Sanskar, Garbhadhaan Sanskar, Infant Care, Consultations)
      const nonGarbhStage = canonicalCourseId.includes('bal') ? 'bal_sanskar' : 'planning';
      setJourneyData({
        stage: nonGarbhStage as any,
        selected_module: canonicalCourseId,
      });
      navigation.navigate('Course', {
        courseId: canonicalCourseId,
        initialTab: 'pricing',
      });
    }
  };

  const formatDate = (d: Date) => {
    return d.toLocaleDateString(isHindi ? 'hi-IN' : 'en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const importanceData = resolveImportanceData(currentCourseId, selectedMonth, experience.timelineMode);

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Top Header Bar */}
      <View style={styles.topHeader}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => {
            if (navigation.canGoBack()) {
              navigation.goBack();
            } else {
              navigation.navigate('WelcomeCourseSelection');
            }
          }}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
        >
          <ArrowLeft size={22} color="#1F2937" />
        </TouchableOpacity>

        <View style={styles.titleCenter}>
          <Text style={styles.headerTitle}>{experience.title}</Text>
        </View>

        {/* Header Pricing Button */}
        <TouchableOpacity
          style={styles.headerPlansBtn}
          onPress={() => handleOpenPricing(selectedMonth)}
          activeOpacity={0.8}
        >
          <Wallet size={13} color="#78350F" style={{ marginRight: 4 }} />
          <Text style={styles.headerPlansBtnText}>Plans</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Refined Bilingual Age-Slab / Course Context Strip */}
        {!!experience.taglinePill && (
          <View style={styles.guidanceStripCard}>
            <View style={{ flex: 1, gap: 4 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <View style={styles.guidanceStagePill}>
                  <Text style={styles.guidanceStagePillText}>{experience.title}</Text>
                </View>
                <Text style={styles.guidanceOverline}>Curriculum</Text>
              </View>
              <Text style={styles.guidanceBodyText}>{experience.taglinePill}</Text>
            </View>
            <Sparkles size={18} color="#8B1538" />
          </View>
        )}

        {/* Mentor / Guide Free Class Banner */}
        {experience.mentor?.showBanner !== false && (
          <View style={styles.mentorBannerCard}>
            <View style={styles.mentorRow}>
              <View style={styles.mentorTextCol}>
                <View style={styles.mentorTopBadgeRow}>
                  <View style={styles.mentorFreeBadge}>
                    <Text style={styles.mentorFreeBadgeText}>FREE</Text>
                  </View>
                  <Text style={styles.classSub} numberOfLines={1}>
                    {(experience.mentor?.subtitle && !experience.mentor?.subtitle.startsWith('—'))
                      ? experience.mentor.subtitle
                      : `${experience.title} Masterclass`}
                  </Text>
                </View>
                <Text style={styles.classMain}>{experience.mentor?.classTitle || experience.title}</Text>
                <Text style={styles.classBy}>By {experience.mentor?.mentorName || 'Senior Faculty'}</Text>

                <View style={styles.mentorActionRow}>
                  <TouchableOpacity
                    style={styles.viewDetailsBtn}
                    onPress={() => setShowUpgradeModal(true)}
                    activeOpacity={0.85}
                  >
                    <Text style={styles.viewDetailsText}>View Details</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.mentorPlansBtn, { borderColor: '#00629E' }]}
                    onPress={() => handleOpenPricing(selectedMonth)}
                    activeOpacity={0.85}
                  >
                    <Text style={[styles.mentorPlansBtnText, { color: '#00629E' }]}>
                      {isHindi ? 'प्लान्स ↗' : 'Pricing Plans ↗'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.mentorAvatarWrapper}>
                <RNImage
                  source={COURSE_ASSET_IMAGES[experience.mentor?.avatarKey || 'mentor_prof'] || COURSE_ASSET_IMAGES.mentor_prof}
                  style={styles.mentorAvatar}
                  resizeMode="cover"
                />
              </View>
            </View>
          </View>
        )}

        {/* Dynamic Running Month Selector Pill - ONLY for Garbh Sanskar */}
        {experience.timelineMode === 'pregnancy_months' && (
          <View style={styles.monthPillWrapper}>
            <TouchableOpacity
              style={styles.monthSelectorPill}
              onPress={handleMonthPillPress}
              activeOpacity={0.85}
            >
              <Text style={styles.monthSelectorPillText}>
                {selectedMonth === 2
                  ? `${experience.timelineLabel} 2 (Free Demo)`
                  : `${experience.timelineLabel} ${selectedMonth}`}
              </Text>
              <View style={styles.monthArrowBox}>
                <ChevronDown size={18} color="#FFFFFF" />
              </View>
            </TouchableOpacity>
          </View>
        )}

        {/* 2 Quick Action Cards (Side-by-side: Month Activities & Importance of Month) */}
        <View style={styles.twoActionCardsRow}>
          {/* Pink Card: Activities */}
          <TouchableOpacity
            style={[styles.quickCard, styles.quickCardPink]}
            activeOpacity={0.88}
            onPress={() => {
              setPreviewContent({
                id: 1,
                title: isHindi ? `${experience.title} दैनिक क्रियाएं` : `${experience.timelineLabel} ${selectedMonth} ${experience.title} Activities`,
                subtitle: isHindi
                  ? `${experience.timelineLabel} ${selectedMonth} की विशेष क्रियाएं एवं सकारात्मक ध्यान`
                  : `${experience.timelineLabel} ${selectedMonth} Daily Positive Mindset, Sensory Stimulation & Samvad`,
                duration: '15 Mins / Day',
              });
              setShowPreviewModal(true);
            }}
          >
            <View style={styles.quickCardTextCol}>
              <Text style={styles.quickCardTitle}>{experience.activityCard?.title || experience.title}</Text>
              <Text style={styles.quickCardTitleBig}>{experience.activityCard?.titleBig || 'Activities'}</Text>
              <Text style={styles.quickCardSub}>{experience.activityCard?.sub || 'of this Month'}</Text>
            </View>
            <RNImage
              source={COURSE_ASSET_IMAGES[experience.activityCard?.imageKey || 'garbh_sanskar'] || COURSE_ASSET_IMAGES.garbh_sanskar}
              style={styles.quickCardImg}
              resizeMode="cover"
            />
          </TouchableOpacity>

          {/* Sky Blue Card: Fetus Development / Dynamic Importance Visual */}
          <TouchableOpacity
            style={[styles.quickCard, styles.quickCardBlue]}
            activeOpacity={0.88}
            onPress={() => {
              setShowImportanceModal(true);
            }}
          >
            <View style={styles.quickCardTextCol}>
              <Text style={styles.quickCardTitleSmall}>{experience.importanceCard?.titleSmall || 'Importance of'}</Text>
              <Text style={styles.quickCardTitleBig}>
                {(experience.importanceCard?.titleBig || 'MONTH {month}').replace(
                  '{month}',
                  MONTH_WORD_MAP[selectedMonth] || (selectedMonth === 2 ? 'SECOND' : String(selectedMonth))
                )}
              </Text>
              <Text style={styles.quickCardSub}>{experience.importanceCard?.sub || 'in Pregnancy'}</Text>
            </View>
            <RNImage
              source={COURSE_ASSET_IMAGES[experience.importanceCard?.imageKey || 'baby_cute'] || COURSE_ASSET_IMAGES.baby_cute}
              style={styles.quickCardImgBaby}
              resizeMode="contain"
            />
          </TouchableOpacity>
        </View>

        {/* ======================================================== */}
        {/* COURSE ACTIVITIES BOX (ALL ACTIVITIES IN CIRCLE VIEW)     */}
        {/* ======================================================== */}
        <View style={styles.activitiesBoxContainer}>
          <View style={styles.activitiesBoxHeaderRow}>
            <View style={styles.activitiesBoxIconBadge}>
              <Sparkles size={15} color="#00629E" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.activitiesBoxHeaderText}>{experience.featureReelTitle}</Text>
              <Text style={styles.activitiesBoxSubHint}>
                {isHindi
                  ? 'दैनिक क्रियाएं — किसी भी क्रिया पर टैप करके ऑडियो व विवरण देखें'
                  : 'Key Course Activities — Tap any activity to preview guided audio & steps'}
              </Text>
            </View>
          </View>

          {/* Grid of Circular Activities */}
          <View style={styles.activitiesCircleGrid}>
            {experience.reelItems.map((item, idx) => {
              const cleanTitle = item.title.replace(/^\d+\.\s*/, '');
              const imageSource = COURSE_ASSET_IMAGES[item.imageKey || 'garbh_sanskar'] || COURSE_ASSET_IMAGES.garbh_sanskar;
              const isThisTrackPlaying = (activeTrack?.title === item.title) && isPlaying;
              return (
                <TouchableOpacity
                  key={item.id || idx}
                  style={styles.activityCircleItem}
                  activeOpacity={0.82}
                  accessibilityRole="button"
                  accessibilityLabel={cleanTitle}
                  onPress={() => {
                    handlePlayTrack({
                      id: item.id || (idx + 1),
                      title: item.title,
                      subtitle: item.subtitle,
                      duration: item.duration,
                    });
                  }}
                >
                  {/* Outer circle with glow & border */}
                  <View style={[
                    styles.activityCircleWrapper,
                    isThisTrackPlaying && styles.activityCircleWrapperPlaying,
                  ]}>
                    <RNImage
                      source={imageSource}
                      style={styles.activityCircleImage}
                      resizeMode="cover"
                    />

                    {/* Number Badge at Top Left of Circle */}
                    <View style={[styles.activityNumberBadge, { backgroundColor: experience.themeColor || '#E11D48' }]}>
                      <Text style={styles.activityNumberBadgeText}>{idx + 1}</Text>
                    </View>

                    {/* Small Play/Pause Badge at Bottom Right of Circle */}
                    <View style={[
                      styles.activityPlayBadge,
                      isThisTrackPlaying && { backgroundColor: '#10B981' }
                    ]}>
                      {isThisTrackPlaying ? (
                        <Pause size={8} color="#FFFFFF" fill="#FFFFFF" />
                      ) : (
                        <Play size={8} color="#FFFFFF" fill="#FFFFFF" />
                      )}
                    </View>
                  </View>

                  {/* Activity Name / Title */}
                  <Text style={[
                    styles.activityCircleName,
                    isThisTrackPlaying && { color: '#FD5580', fontWeight: '800' }
                  ]} numberOfLines={2}>
                    {cleanTitle}
                  </Text>

                  {/* Duration Tag */}
                  {item.duration ? (
                    <View style={[
                      styles.activityDurationPill,
                      isThisTrackPlaying && { backgroundColor: '#FFF1F2' }
                    ]}>
                      <Text style={[
                        styles.activityDurationText,
                        isThisTrackPlaying && { color: '#E11D48', fontWeight: '800' }
                      ]} numberOfLines={1}>
                        {isThisTrackPlaying ? 'Playing' : item.duration.split(' ')[0]}
                      </Text>
                    </View>
                  ) : null}
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Upgraded Thought of the Day Editorial Card */}
        {experience.widgets?.showThoughtOfDay !== false && (
          <TouchableOpacity
            style={styles.thoughtCard}
            activeOpacity={0.9}
            onPress={() => setShowThoughtModal(true)}
          >
            <View style={styles.thoughtTopRow}>
              <View style={styles.thoughtHeaderPill}>
                <Sparkles size={13} color="#92400E" style={{ marginRight: 5 }} />
                <Text style={styles.thoughtHeaderPillText}>Thought of the day</Text>
              </View>
              <Text style={styles.thoughtDateText}>
                {new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: '2-digit' })}
              </Text>
            </View>
            <Text style={styles.thoughtBodyText}>
              भाई-बहन का रिश्ता बचपन की यादों, निस्वार्थ स्नेह और जीवनभर साथ निभाने वाले विश्वास से संवरता है।
            </Text>
            <View style={styles.thoughtFooterRow}>
              <Text style={styles.thoughtFooterLabel}>Tap for meaning</Text>
              <ChevronDown size={15} color="#92400E" />
            </View>
          </TouchableOpacity>
        )}

        {/* Live Sessions Banner (Conditional) */}
        {experience.widgets?.showLiveSessions !== false && (
          <TouchableOpacity
            style={styles.liveSessionCard}
            activeOpacity={0.9}
            onPress={() => navigation.navigate('LiveSessions')}
          >
            <View style={styles.livePill}>
              <Text style={styles.livePillText}>Live Sessions</Text>
            </View>
            <View style={styles.liveInnerRow}>
              <View>
                <Text style={styles.liveTitle}>प्रबोधन (कहानी सत्र)</Text>
                <Text style={styles.liveSub}>Watch in the live section of Astro Baby App</Text>
              </View>
              <View style={styles.liveRedTag}>
                <View style={styles.liveDot} />
                <Text style={styles.liveRedText}>LIVE</Text>
              </View>
            </View>
          </TouchableOpacity>
        )}

        {/* Vedic Audio Library Section (Conditional) */}
        {experience.widgets?.showAudioLibrary !== false && (
          <TouchableOpacity
            style={styles.audioLibraryCard}
            activeOpacity={0.9}
            onPress={() => {
              handlePlayTrack({
                id: 99,
                title: isHindi ? `${experience.title} ऑडियो लाइब्रेरी` : (experience.audioLibTitle || 'Vedic Audio Library'),
                subtitle: experience.audioLibSubtitle || (isHindi
                  ? 'दैनिक श्लोक, गर्भ संवाद, 432Hz ध्यान संगीत एवं शांत निद्रा राग'
                  : 'Daily Shlokas, Soulful Garbh Samvad, 432Hz Vedic Soundwaves & Peaceful Sleep Lullabies'),
                duration: '15:00 Mins',
              });
            }}
          >
            <View style={styles.audioLibInnerRow}>
              <View style={styles.audioIconBox}>
                <Music size={22} color="#D97706" />
              </View>
              <View style={styles.audioTextCol}>
                <View style={styles.audioTitleRow}>
                  <Text style={styles.audioLibraryTitle}>{experience.audioLibTitle || 'Vedic Audio Library'}</Text>
                  <View style={styles.audioBadge}>
                    <Text style={styles.audioBadgeText}>INCLUDED</Text>
                  </View>
                </View>
                <Text style={styles.audioLibrarySub}>
                  {experience.audioLibSubtitle || '432Hz Raagas, Garbh Samvad, Vedic Mantras & Sleep Lullabies 🎵'}
                </Text>
              </View>
            </View>
          </TouchableOpacity>
        )}

        {/* Brainupedia & IQ Stimulation Section (Conditional) */}
        {experience.widgets?.showBrainupedia !== false && (
          <TouchableOpacity
            style={styles.brainupediaCard}
            activeOpacity={0.9}
            onPress={() => setShowBrainupediaModal(true)}
          >
            <Text style={styles.brainupediaTitle}>Brainupedia & Brain Games</Text>
            <Text style={styles.brainupediaSub}>{brainupediaSubText}</Text>
          </TouchableOpacity>
        )}

        {/* Interactive Support Tools (Contextual to Course) */}
        {experience.widgets?.showTools !== false && (
          <View style={styles.toolsSupportCard}>
            <View style={styles.toolsHeaderRow}>
              <View style={styles.toolsIconBox}>
                <Sparkles size={18} color="#059669" />
              </View>
              <View>
                <Text style={styles.toolsTitle}>{experience.toolsTitle || 'Interactive Support Tools'}</Text>
                <Text style={styles.toolsSub}>Included with your program</Text>
              </View>
            </View>
            <View style={styles.toolsPillRow}>
              {(experience.toolPills && experience.toolPills.length > 0 ? experience.toolPills : [
                '🩺 Fetal Kick Counter',
                '🎮 Interactive Womb Game',
                '💧 Water Intake Tracker',
              ]).map((pill, pIdx) => (
                <View key={pIdx} style={styles.toolPill}>
                  <Text style={styles.toolPillText}>{pill}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Features Summary Card with Read More */}
        <View style={styles.featuresListCard}>
          <Text style={styles.featuresListTitle}>Features</Text>
          <View style={styles.featuresListGrid}>
            {(experience.featuresSummaryList || [
              'Art to Live Happy Life',
              'Garbh Sanskar Music (432Hz)',
              'Meditation & Yognidra',
              'Vedic Mantra Vrushti',
              'Supraj Santanotpatti Hawan',
              'Personal Isht Mantra',
              'Punsavan & Simantonayana Sanskar',
            ]).map((f, i) => (
              <View key={i} style={styles.featureBulletRow}>
                <CheckCircle2 size={16} color="#8B1538" style={{ marginTop: 2 }} />
                <Text style={styles.featureBulletText}>{f}</Text>
              </View>
            ))}
          </View>
          <TouchableOpacity
            style={styles.readMoreBtn}
            onPress={() => handleOpenPricing(selectedMonth)}
            activeOpacity={0.8}
          >
            <Text style={styles.readMoreText}>Read More</Text>
          </TouchableOpacity>
        </View>

        {/* Dedicated Course Pricing Plans Card */}
        <View style={styles.coursePricingBannerCard}>
          <View style={styles.coursePricingHeader}>
            <View style={styles.coursePricingBadge}>
              <Sparkles size={12} color="#BE123C" />
              <Text style={styles.coursePricingBadgeText}>MEMBERSHIP & PRICING</Text>
            </View>
            <Text style={styles.coursePricingTitle}>
              {experience.title} Packages & Tiers
            </Text>
            <Text style={styles.coursePricingSubtitle}>
              {isHindi
                ? 'मासिक, अर्धवार्षिक एवं वार्षिक योजनाओं में से चुनें। सभी दैनिक क्रियाएं, डॉक्टर परामर्श और वैदिक ट्रैकर शामिल हैं।'
                : 'Select from flexible monthly, 6-month & annual packages with complete access to all modules.'}
            </Text>
          </View>
          <TouchableOpacity
            style={[styles.coursePricingCTA, { backgroundColor: experience.themeColor || '#BE123C' }]}
            onPress={() => handleOpenPricing(selectedMonth)}
            activeOpacity={0.88}
          >
            <Text style={styles.coursePricingCTAText}>
              {isHindi ? 'योजनाएं और मूल्य देखें →' : 'View Pricing Plans & Packages →'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Happy Families Wall Collage */}
        <View style={styles.wallCollageCard}>
          <RNImage
            source={require('../../../assets/images/family_collage.png')}
            style={styles.wallCollageImg}
            resizeMode="cover"
          />
        </View>

        {/* Clean bottom padding without tab bar */}
        <View style={{ height: 80 }} />
      </ScrollView>

      {/* Floating "JUST JOINED" Social Proof Badge (left side) */}
      <View style={styles.floatingJustJoined}>
        <Text style={styles.justJoinedVertical}>JUST JOINED</Text>
      </View>

      {/* ======================================================== */}
      {/* MODAL 1: MONTH & PERIOD CONFIGURATION SHEET              */}
      {/* (Step 1: Month Selector, Step 2: Pregnancy Details)      */}
      {/* ======================================================== */}
      <Modal
        visible={showMonthModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowMonthModal(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.monthSheetCard}>
            {modalStep === 'select_month' ? (
              <>
                <View style={styles.sheetHeaderRow}>
                  <Text style={styles.sheetTitle}>Select Pregnancy Month</Text>
                  <TouchableOpacity onPress={() => setShowMonthModal(false)}>
                    <X size={22} color="#6B7280" />
                  </TouchableOpacity>
                </View>

                <Text style={styles.sheetSub}>
                  Month 2 is completely free in demo mode. Choose your current running month:
                </Text>

                {/* 9 Month Selector Grid */}
                <View style={styles.monthSheetGrid}>
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((m) => {
                    const isSelected = tempMonth === m;
                    const isFree = m === 2;
                    return (
                      <TouchableOpacity
                        key={m}
                        style={[
                          styles.sheetMonthBox,
                          isSelected && styles.sheetMonthBoxSelected,
                        ]}
                        onPress={() => handleSelectMonthFromModal(m)}
                      >
                        <Text
                          style={[
                            styles.sheetMonthNum,
                            isSelected && styles.sheetMonthNumSelected,
                          ]}
                        >
                          {m}
                        </Text>
                        <Text
                          style={[
                            styles.sheetMonthTag,
                            isSelected && styles.sheetMonthTagSelected,
                          ]}
                        >
                          {isFree ? 'FREE DEMO' : `Month ${m}`}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                <TouchableOpacity
                  style={styles.saveMonthSettingsBtn}
                  onPress={handleConfirmMonthSettings}
                >
                  <Text style={styles.saveMonthSettingsText}>
                    {tempMonth === 2 ? 'Continue with 2nd Month Demo →' : 'Confirm & View Details →'}
                  </Text>
                </TouchableOpacity>
              </>
            ) : (
              /* Step 2 Pregnancy Details Sheet */
              <>
                <View style={styles.sheetHeaderRow}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <TouchableOpacity onPress={() => setModalStep('select_month')}>
                      <ArrowLeft size={20} color="#1F2937" />
                    </TouchableOpacity>
                    <Text style={styles.sheetTitle}>
                      {isHindi ? 'अंतिम माहवारी एवं गर्भकाल' : 'Step 2: Pregnancy Details'}
                    </Text>
                  </View>
                  <TouchableOpacity onPress={() => setShowMonthModal(false)}>
                    <X size={22} color="#6B7280" />
                  </TouchableOpacity>
                </View>

                <Text style={styles.sheetSub}>
                  {isHindi
                    ? 'अपने अंतिम माहवारी (LMP) की तिथि बताएं और वर्तमान माह की पुष्टि करें:'
                    : 'Enter the first day of your last period to personalize your daily Garbhsanskar plan:'}
                </Text>

                {/* LMP Date Selector Box */}
                <TouchableOpacity
                  style={styles.dateSelectorBox}
                  onPress={() => setShowDatePicker(true)}
                  activeOpacity={0.8}
                >
                  <View style={styles.dateSelectorLeft}>
                    <View style={styles.calendarIconCircle}>
                      <Calendar size={18} color="#FD5580" />
                    </View>
                    <View>
                      <Text style={styles.dateLabelSmall}>
                        {isHindi ? 'अंतिम माहवारी (LMP)' : 'First Day of Last Period (LMP)'}
                      </Text>
                      <Text style={styles.dateValueText}>
                        {formatDate(date)}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.changeDateText}>
                    {isHindi ? 'बदलें ▾' : 'Change ▾'}
                  </Text>
                </TouchableOpacity>

                {showDatePicker && (
                  <DateTimePicker
                    value={date}
                    mode="date"
                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                    onChange={handleDateChange}
                    maximumDate={new Date()}
                  />
                )}

                {/* Gestational & Month Stepper Card */}
                <View style={styles.confirmationCard}>
                  <View style={styles.calcHeaderRow}>
                    <View style={styles.trimesterBadge}>
                      <Sparkles size={12} color="#D97706" />
                      <Text style={styles.calcBadgeText}>
                        Week {calculatedWeeks} • {currentTrimester} Trimester
                      </Text>
                    </View>
                    <View style={styles.remainingPillBox}>
                      <Text style={styles.remainingPillText}>
                        ~{remainingMonths} {isHindi ? 'महीने शेष' : 'Months Left'}
                      </Text>
                    </View>
                  </View>

                  <Text style={styles.confirmPromptText}>
                    {isHindi ? 'वर्तमान गर्भावस्था माह:' : 'Select Your Running Pregnancy Month:'}
                  </Text>

                  {/* Stepper with Month Badge */}
                  <View style={styles.monthStepperRow}>
                    <TouchableOpacity
                      style={[styles.stepBtn, tempMonth <= 1 && styles.stepBtnDisabled]}
                      onPress={() => setTempMonth(prev => Math.max(1, prev - 1))}
                      disabled={tempMonth <= 1}
                      activeOpacity={0.7}
                    >
                      <Minus size={18} color={tempMonth <= 1 ? '#CBD5E1' : '#FD5580'} />
                    </TouchableOpacity>

                    <View style={styles.monthDisplayBox}>
                      <Text style={styles.monthBigNumber}>
                        {isHindi ? `माह ${tempMonth}` : `Month ${tempMonth}`}
                      </Text>
                      <Text style={styles.monthSubNote}>
                        {tempMonth === 2 ? 'Free Demo Available' : `Weeks ${(tempMonth - 1) * 4 + 1} - ${tempMonth * 4}`}
                      </Text>
                    </View>

                    <TouchableOpacity
                      style={[styles.stepBtn, tempMonth >= 9 && styles.stepBtnDisabled]}
                      onPress={() => setTempMonth(prev => Math.min(9, prev + 1))}
                      disabled={tempMonth >= 9}
                      activeOpacity={0.7}
                    >
                      <Plus size={18} color={tempMonth >= 9 ? '#CBD5E1' : '#FD5580'} />
                    </TouchableOpacity>
                  </View>

                  {/* Dynamic Pricing Callout */}
                  <View style={styles.dynamicPricingMiniBox}>
                    <Award size={16} color="#D97706" />
                    <View style={{ flex: 1 }}>
                      <Text style={styles.dynamicPricingTitle}>
                        Utkarsh & Aadhar Garbhsanskar Plans
                      </Text>
                      <Text style={styles.dynamicPricingSub}>
                        Customized for remaining {remainingMonths} months till delivery
                      </Text>
                    </View>
                  </View>
                </View>

                {/* Main CTA: View Garbhsanskar Plans (Utkarsh & Aadhar) */}
                <TouchableOpacity
                  style={styles.saveMonthSettingsBtn}
                  onPress={() => handleOpenPricing(tempMonth)}
                  activeOpacity={0.88}
                >
                  <Text style={styles.saveMonthSettingsText}>
                    {isGarbhSanskar
                      ? '🌸 View Garbhsanskar Plans (Utkarsh & Aadhar) →'
                      : `🌸 View ${experience.title} Plans & Packages →`}
                  </Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </Modal>

      {/* ======================================================== */}
      {/* MODAL 2: FULL MEMBERSHIP UPGRADE SHEET                   */}
      {/* ======================================================== */}
      <Modal
        visible={showUpgradeModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowUpgradeModal(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.upgradeCard}>
            <View style={styles.sheetHandle} />

            <View style={styles.previewHeaderRow}>
              <View style={styles.previewBadge}>
                <Sparkles size={12} color="#92400E" />
                <Text style={styles.previewBadgeText}>PROGRAM MEMBERSHIP</Text>
              </View>
              <TouchableOpacity
                style={styles.previewCloseBtn}
                onPress={() => setShowUpgradeModal(false)}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <X size={16} color="#64748B" />
              </TouchableOpacity>
            </View>

            {/* Title */}
            <Text style={styles.upgradeMainTitle}>Unlock Complete Experience</Text>
            <Text style={styles.upgradeNoticeSub}>
              Astro Baby Free Demo includes full access to Month 2. Subscribe to unlock daily routines, 432Hz audio therapies, live interactive sessions, and mentor guidance for your full journey.
            </Text>

            <View style={styles.previewActionsCol}>
              {/* Button 1: Continue with 2nd Month Demo */}
              <TouchableOpacity
                style={styles.previewDemoBtn}
                onPress={() => handleActivateDemo(2)}
                activeOpacity={0.88}
              >
                <Play size={15} color="#FFFFFF" fill="#FFFFFF" style={{ marginRight: 8 }} />
                <Text style={styles.previewDemoBtnText}>Continue with Free Demo</Text>
              </TouchableOpacity>

              {/* Button 2: Explore Plans */}
              <TouchableOpacity
                style={styles.previewUpgradeBtn}
                onPress={() => handleOpenPricing(tempMonth || selectedMonth)}
                activeOpacity={0.88}
              >
                <Text style={styles.previewUpgradeBtnText}>
                  Explore Subscription Plans
                </Text>
                <ChevronRight size={16} color="#0F172A" />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ======================================================== */}
      {/* MODAL 3: DEMO FEATURE PREVIEW PLAYER MODAL               */}
      {/* ======================================================== */}
      <Modal
        visible={showPreviewModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowPreviewModal(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.previewCard}>
            {/* Top Sheet Pill Handle */}
            <View style={styles.sheetHandle} />

            <View style={styles.previewHeaderRow}>
              <View style={styles.previewBadge}>
                <Sparkles size={12} color="#92400E" />
                <Text style={styles.previewBadgeText}>GUIDED DEMO SESSION</Text>
              </View>
              <TouchableOpacity
                style={styles.previewCloseBtn}
                onPress={() => setShowPreviewModal(false)}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <X size={16} color="#64748B" />
              </TouchableOpacity>
            </View>

            <Text style={styles.previewTitle}>{previewContent?.title}</Text>
            <Text style={styles.previewSub}>{previewContent?.subtitle}</Text>

            {/* Modern High-End Audio / Session Player Box */}
            <View style={styles.previewPlayerBox}>
              <View style={styles.playerTopRow}>
                <TouchableOpacity
                  style={styles.playCircleBig}
                  onPress={handleTogglePlayPause}
                  activeOpacity={0.85}
                >
                  {isPlaying ? (
                    <Pause size={18} color="#FFFFFF" fill="#FFFFFF" />
                  ) : (
                    <Play size={18} color="#FFFFFF" fill="#FFFFFF" style={{ marginLeft: 2 }} />
                  )}
                </TouchableOpacity>
                <View style={{ flex: 1 }}>
                  <Text style={styles.playerTrackName} numberOfLines={1}>
                    {previewContent?.title || 'Sample Demo Session'}
                  </Text>
                  <View style={styles.playerMetaRow}>
                    <Music size={11} color={isPlaying ? '#FD5580' : '#64748B'} />
                    <Text style={[styles.playerTrackDuration, isPlaying && { color: '#FD5580', fontWeight: '700' }]}>
                      {isPlaying ? 'Now Playing • 432Hz Sound' : '432Hz Vedic Soundwave'}
                    </Text>
                  </View>
                </View>
              </View>

              {/* Sleek Scrub Bar with Dynamic Live Progress & Timestamps */}
              <View style={styles.scrubberContainer}>
                <View style={styles.scrubberTrack}>
                  <View style={[
                    styles.scrubberProgress,
                    { width: `${Math.min(100, Math.max(3, (playbackPosition / playbackDuration) * 100))}%` }
                  ]} />
                  <View style={[
                    styles.scrubberThumb,
                    { left: `${Math.min(96, Math.max(0, ((playbackPosition / playbackDuration) * 100) - 2))}%` }
                  ]} />
                </View>
                <View style={styles.scrubberTimeRow}>
                  <Text style={styles.scrubberTimeText}>{formatSeconds(playbackPosition)}</Text>
                  <Text style={styles.scrubberTimeText}>{formatSeconds(playbackDuration)}</Text>
                </View>
              </View>
            </View>

            {/* Actions: Clean modern design, plays directly on screen without leaving */}
            <View style={styles.previewActionsCol}>
              <TouchableOpacity
                style={styles.previewDemoBtn}
                onPress={handleTogglePlayPause}
                activeOpacity={0.88}
              >
                {isPlaying ? (
                  <>
                    <Pause size={15} color="#FFFFFF" fill="#FFFFFF" style={{ marginRight: 8 }} />
                    <Text style={styles.previewDemoBtnText}>
                      Pause Demo Session
                    </Text>
                  </>
                ) : (
                  <>
                    <Play size={15} color="#FFFFFF" fill="#FFFFFF" style={{ marginRight: 8 }} />
                    <Text style={styles.previewDemoBtnText}>
                      Play Free Demo Session
                    </Text>
                  </>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.previewUpgradeBtn}
                onPress={() => handleOpenPricing(selectedMonth)}
                activeOpacity={0.88}
              >
                <Text style={styles.previewUpgradeBtnText}>
                  Unlock Full Course Access
                </Text>
                <ChevronRight size={16} color="#0F172A" />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ======================================================== */}
      {/* MODAL 4: THOUGHT OF THE DAY POPUP (Warm Vedic Theme)      */}
      {/* ======================================================== */}
      <Modal
        visible={showThoughtModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowThoughtModal(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.thoughtPopupCard}>
            <View style={styles.thoughtPopupHeader}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Sparkles size={16} color="#92400E" />
                <Text style={styles.thoughtPopupTitle}>Thought of the Day</Text>
              </View>
              <TouchableOpacity onPress={() => setShowThoughtModal(false)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                <X size={20} color="#78350F" />
              </TouchableOpacity>
            </View>
            <Text style={styles.thoughtPopupBody}>
              भाई-बहन का रिश्ता बचपन की यादों, निस्वार्थ स्नेह और जीवनभर साथ निभाने वाले विश्वास से संवरता है।
            </Text>
            <View style={styles.thoughtPopupMeaning}>
              <Text style={styles.thoughtPopupMeaningTitle}>Vedic Insight & Meaning:</Text>
              <Text style={styles.thoughtPopupMeaningText}>
                Sibling bonds are nurtured by pure affection, shared memories, and lifelong trust. Cultivating harmonious thoughts and warm familial love in pregnancy creates profound emotional tranquility and security in your baby.
              </Text>
            </View>
            <TouchableOpacity
              style={styles.thoughtCloseBtn}
              onPress={() => setShowThoughtModal(false)}
            >
              <Text style={styles.thoughtCloseBtnText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* ======================================================== */}
      {/* MODAL 5: BRAINUPEDIA PREVIEW POPUP                       */}
      {/* ======================================================== */}
      <Modal
        visible={showBrainupediaModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowBrainupediaModal(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.brainupediaPopupCard}>
            <View style={styles.sheetHeaderRow}>
              <Text style={styles.brainupediaPopupTitle}>🧠 Brainupedia & IQ Stimulation</Text>
              <TouchableOpacity onPress={() => setShowBrainupediaModal(false)}>
                <X size={20} color="#6B7280" />
              </TouchableOpacity>
            </View>
            <Text style={styles.brainupediaPopupSub}>
              {brainupediaPopupSubText}
            </Text>

            <View style={styles.previewActionsCol}>
              <TouchableOpacity
                style={styles.previewDemoBtn}
                onPress={() => handleActivateDemo(2)}
                activeOpacity={0.88}
              >
                <Play size={15} color="#FFFFFF" fill="#FFFFFF" style={{ marginRight: 8 }} />
                <Text style={styles.previewDemoBtnText}>Try Month 2 Demo Activities</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.previewUpgradeBtn}
                onPress={() => handleOpenPricing(selectedMonth)}
                activeOpacity={0.88}
              >
                <Text style={styles.previewUpgradeBtnText}>
                  Unlock All Brainupedia Sessions
                </Text>
                <ChevronRight size={16} color="#0F172A" />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ======================================================== */}
      {/* MODAL 6: DYNAMIC MONTH / STAGE IMPORTANCE DETAILS MODAL  */}
      {/* ======================================================== */}
      <Modal
        visible={showImportanceModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowImportanceModal(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.importanceSheetCard}>
            {/* Header with Badge & Close */}
            <View style={styles.sheetHeaderRow}>
              <View style={styles.importanceBadgePill}>
                <Sparkles size={13} color="#0284C7" />
                <Text style={styles.importanceBadgePillText}>
                  {importanceData.milestoneBadge}
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => setShowImportanceModal(false)}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <X size={22} color="#6B7280" />
              </TouchableOpacity>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.importanceScrollContent}
            >
              <Text style={styles.importanceSheetTitle}>
                {importanceData.stageTitle}
              </Text>
              <Text style={styles.importanceSheetOverview}>
                {importanceData.overview}
              </Text>

              {/* Section 1: Development Highlights */}
              <View style={styles.importanceSection}>
                <Text style={styles.importanceSectionTitle}>
                  {experience.timelineMode === 'pregnancy_months'
                    ? '🌱 Fetus Growth & Key Milestones'
                    : '🌱 Core Phase Milestones'}
                </Text>
                {importanceData.developmentPoints.map((pt, idx) => (
                  <View key={idx} style={styles.milestonePointCard}>
                    <View style={styles.milestoneBulletDot} />
                    <View style={{ flex: 1 }}>
                      <Text style={styles.milestonePointTitle}>{pt.title}</Text>
                      <Text style={styles.milestonePointDesc}>{pt.description}</Text>
                    </View>
                  </View>
                ))}
              </View>

              {/* Section 2: Mother's Physical & Emotional State */}
              <View style={styles.importanceSection}>
                <Text style={styles.importanceSectionTitle}>
                  {experience.timelineMode === 'pregnancy_months'
                    ? "🌸 Mother's Body & Mind Changes"
                    : "🌸 Body & Emotional Focus"}
                </Text>
                <View style={styles.motherChangesCard}>
                  {importanceData.motherChanges.map((change, idx) => (
                    <View key={idx} style={styles.motherChangeRow}>
                      <CheckCircle2 size={16} color="#059669" style={{ marginTop: 2, marginRight: 8 }} />
                      <Text style={styles.motherChangeText}>{change}</Text>
                    </View>
                  ))}
                </View>
              </View>

              {/* Section 3: Vedic Sanskar Guidance */}
              <View style={styles.importanceSection}>
                <Text style={styles.importanceSectionTitle}>
                  {isGarbhSanskar
                    ? '✨ Vedic Garbh Sanskar Care & Nutrition'
                    : `✨ Vedic ${experience.title} Care & Nutrition`}
                </Text>
                <View style={styles.vedicGuidanceCard}>
                  <View style={styles.vedicGuideRow}>
                    <Text style={styles.vedicGuideLabel}>🎵 Mantra & Raag:</Text>
                    <Text style={styles.vedicGuideVal}>{importanceData.vedicGuidance.mantraOrRaag}</Text>
                  </View>
                  <View style={styles.vedicGuideRow}>
                    <Text style={styles.vedicGuideLabel}>🥗 Sattvic Diet:</Text>
                    <Text style={styles.vedicGuideVal}>{importanceData.vedicGuidance.dietTip}</Text>
                  </View>
                  <View style={styles.vedicGuideRow}>
                    <Text style={styles.vedicGuideLabel}>🧘 Lifestyle Tip:</Text>
                    <Text style={styles.vedicGuideVal}>{importanceData.vedicGuidance.lifestyleTip}</Text>
                  </View>
                </View>
              </View>

              {/* Action Buttons */}
              <TouchableOpacity
                style={styles.exploreActivitiesBtn}
                onPress={() => {
                  setShowImportanceModal(false);
                  if (experience.timelineMode === 'pregnancy_months' && selectedMonth === 2) {
                    handleActivateDemo(2);
                  } else {
                    handleOpenPricing(selectedMonth);
                  }
                }}
                activeOpacity={0.88}
              >
                <Text style={styles.exploreActivitiesBtnText}>
                  {experience.timelineMode === 'pregnancy_months' && selectedMonth === 2
                    ? '▶ Start Month 2 Free Demo Activities'
                    : `Explore Full ${experience.title} Plan →`}
                </Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Floating Bottom Audio Player Bar on Course Detail Screen */}
      {activeTrack && (
        <View style={styles.floatingAudioBar}>
          {/* Top hairline progress bar */}
          <View style={styles.miniProgressBar}>
            <View
              style={[
                styles.miniProgressFill,
                { width: `${Math.min(100, Math.max(2, (playbackPosition / playbackDuration) * 100))}%` }
              ]}
            />
          </View>

          <TouchableOpacity
            style={styles.floatingAudioBarInner}
            activeOpacity={0.9}
            onPress={() => setShowPreviewModal(true)}
          >
            {/* Play / Pause circular button */}
            <TouchableOpacity
              style={styles.miniPlayBtn}
              onPress={handleTogglePlayPause}
              activeOpacity={0.85}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              {isPlaying ? (
                <Pause size={16} color="#FFFFFF" fill="#FFFFFF" />
              ) : (
                <Play size={16} color="#FFFFFF" fill="#FFFFFF" style={{ marginLeft: 2 }} />
              )}
            </TouchableOpacity>

            <View style={styles.miniTrackTextCol}>
              <Text style={styles.miniTrackTitle} numberOfLines={1}>
                {activeTrack.title}
              </Text>
              <Text style={styles.miniTrackSub} numberOfLines={1}>
                {isPlaying ? 'Playing • ' : 'Paused • '}
                {formatSeconds(playbackPosition)} / {formatSeconds(playbackDuration)}
              </Text>
            </View>

            {/* Open / Maximize Pill */}
            <View style={styles.miniNowPlayingBadge}>
              <Music size={12} color="#FD5580" />
              <Text style={styles.miniNowPlayingText}>
                {isPlaying ? '432Hz' : 'Demo'}
              </Text>
            </View>

            {/* Dismiss X */}
            <TouchableOpacity
              style={styles.miniCloseBtn}
              onPress={() => {
                setIsPlaying(false);
                setActiveTrack(null);
                setPlaybackPosition(0);
              }}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <X size={16} color="#64748B" />
            </TouchableOpacity>
          </TouchableOpacity>
        </View>
      )}

      {/* Sticky Bottom Bar to View Pricing Plans */}
      <View
        style={[
          styles.stickyBottomBar,
          { paddingBottom: Math.max(insets.bottom, 12) },
          activeTrack && { bottom: 74 + insets.bottom },
        ]}
      >
        <View style={styles.stickyBottomCol}>
          <Text style={styles.stickyBottomProgramTitle}>{experience.title}</Text>
          <Text style={styles.stickyBottomSub}>
            {isCourseGranted
              ? isHindi
                ? 'कोर्स अनलॉक • मॉड्यूल खोलें'
                : 'Course Granted • Unlocked'
              : isHindi
              ? 'वैदिक पैकेज व प्लान्स चुनें'
              : 'Choose Package & Plans'}
          </Text>
        </View>
        <TouchableOpacity
          style={[
            styles.stickyBottomActionBtn,
            { backgroundColor: isCourseGranted ? '#059669' : experience.themeColor || '#BE123C' },
          ]}
          onPress={isCourseGranted ? handleAccessGrantedModules : () => handleOpenPricing(selectedMonth)}
          activeOpacity={0.88}
        >
          <Text style={styles.stickyBottomActionBtnText}>
            {isCourseGranted
              ? isHindi
                ? 'मॉड्यूल खोलें →'
                : 'Access Modules →'
              : isHindi
              ? 'प्लान्स व मूल्य ↗'
              : 'View Plans ↗'}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 8,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  backBtn: {
    padding: 6,
  },
  titleCenter: {
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: '#2A0845',
    letterSpacing: -0.3,
  },
  subPill: {
    backgroundColor: '#FFF1F2',
    borderWidth: 1,
    borderColor: '#FCE7F3',
    paddingHorizontal: 10,
    paddingVertical: 2,
    borderRadius: 10,
    marginTop: 2,
  },
  subPillText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#BE123C',
  },
  headerPlansBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  headerPlansBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#78350F',
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 14,
  },
  guidanceStripCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2DADD',
    paddingHorizontal: 14,
    paddingVertical: 11,
    marginBottom: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  guidanceStagePill: {
    backgroundColor: '#FDF2F4',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
  },
  guidanceStagePillText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#8B1538',
  },
  guidanceOverline: {
    fontSize: 11,
    fontWeight: '600',
    color: '#574B4E',
  },
  guidanceBodyText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#1E1B1C',
  },
  // Mentor Free Class Banner
  mentorBannerCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E2DADD',
    padding: 16,
    marginBottom: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 1,
  },
  mentorTopBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  mentorFreeBadge: {
    backgroundColor: '#ECFCCB',
    paddingHorizontal: 9,
    paddingVertical: 2.5,
    borderRadius: 999,
  },
  mentorFreeBadgeText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#365314',
    letterSpacing: 0.4,
  },
  mentorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  mentorTextCol: {
    flex: 1,
  },
  classSub: {
    fontSize: 11.5,
    color: '#574B4E',
    fontWeight: '600',
    flexShrink: 1,
  },
  classMain: {
    fontSize: 19,
    fontWeight: '800',
    color: '#8B1538',
    marginTop: 2,
    lineHeight: 24,
  },
  classBy: {
    fontSize: 13,
    color: '#574B4E',
    fontWeight: '500',
    marginTop: 2,
    marginBottom: 12,
  },
  viewDetailsBtn: {
    backgroundColor: '#8B1538',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 999,
  },
  viewDetailsText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  mentorAvatarWrapper: {
    width: 78,
    height: 78,
    borderRadius: 39,
    borderWidth: 2,
    borderColor: '#FEF3C7',
    overflow: 'hidden',
  },
  mentorAvatar: {
    width: '100%',
    height: '100%',
  },
  // Month Selector Pill
  monthPillWrapper: {
    alignItems: 'center',
    marginBottom: 14,
  },
  monthSelectorPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    borderRadius: 20,
    paddingLeft: 16,
    paddingRight: 4,
    paddingVertical: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 5,
    elevation: 2,
  },
  monthSelectorPillText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#374151',
    marginRight: 10,
  },
  monthArrowBox: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#F43F5E',
    alignItems: 'center',
    justifyContent: 'center',
  },
  // 2 Quick Action Cards
  twoActionCardsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 16,
  },
  quickCard: {
    flex: 1,
    height: 115,
    borderRadius: 16,
    padding: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    overflow: 'hidden',
  },
  quickCardPink: {
    backgroundColor: '#FFF0F2',
    borderWidth: 1,
    borderColor: '#FECDD3',
  },
  quickCardBlue: {
    backgroundColor: '#F0F9FF',
    borderWidth: 1,
    borderColor: '#BAE6FD',
  },
  quickCardTextCol: {
    flex: 1,
    paddingRight: 4,
  },
  quickCardTitle: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#BE123C',
  },
  quickCardTitleSmall: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#0284C7',
  },
  quickCardTitleBig: {
    fontSize: 13,
    fontWeight: '900',
    color: '#1E1B4B',
    marginTop: 2,
  },
  quickCardSub: {
    fontSize: 10.5,
    color: '#4B5563',
    marginTop: 2,
  },
  quickCardImg: {
    width: 55,
    height: 80,
    borderRadius: 8,
  },
  quickCardImgBaby: {
    width: 60,
    height: 70,
  },
  // Course Activities Box (Enclosed container with all activities in circle view)
  activitiesBoxContainer: {
    marginBottom: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E2DADD',
    paddingTop: 16,
    paddingBottom: 14,
    paddingHorizontal: 12,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  activitiesBoxHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginBottom: 14,
  },
  activitiesBoxIconBadge: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#E8F1FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  activitiesBoxHeaderText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#1E1B1C',
  },
  activitiesBoxSubHint: {
    fontSize: 11.5,
    color: '#574B4E',
    marginTop: 2,
    fontWeight: '400',
  },
  activitiesCircleGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'flex-start',
    gap: 10,
  },
  activityCircleItem: {
    width: 96,
    alignItems: 'center',
    marginBottom: 8,
  },
  activityCircleWrapper: {
    width: 66,
    height: 66,
    borderRadius: 33,
    position: 'relative',
    backgroundColor: '#F8FAFC',
    borderWidth: 2.5,
    borderColor: '#FFFFFF',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.16,
    shadowRadius: 5,
    elevation: 4,
  },
  activityCircleImage: {
    width: '100%',
    height: '100%',
    borderRadius: 33,
  },
  activityNumberBadge: {
    position: 'absolute',
    top: -4,
    left: -4,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#BE123C',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  activityNumberBadgeText: {
    fontSize: 10,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  activityPlayBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#0F172A',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  activityCircleName: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#1E293B',
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 14,
    height: 28,
  },
  activityDurationPill: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
    marginTop: 3,
  },
  activityDurationText: {
    fontSize: 9.5,
    fontWeight: '700',
    color: '#64748B',
  },
  // Thought of the day - Warm, peaceful Vedic aesthetic
  thoughtCard: {
    backgroundColor: '#FEF9EE',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#FDE68A',
    padding: 16,
    marginBottom: 14,
  },
  thoughtTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  thoughtHeaderPill: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  thoughtHeaderPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#92400E',
  },
  thoughtBodyText: {
    fontSize: 14.5,
    color: '#92400E',
    fontWeight: '600',
    lineHeight: 22,
    marginBottom: 12,
  },
  thoughtDateText: {
    fontSize: 11,
    color: '#92400E',
    fontWeight: '600',
  },
  thoughtFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#FDE68A',
  },
  thoughtFooterLabel: {
    fontSize: 11.5,
    fontWeight: '600',
    color: '#92400E',
  },
  // Live session banner
  liveSessionCard: {
    backgroundColor: '#F0F9FF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#BAE6FD',
    padding: 12,
    marginBottom: 14,
  },
  livePill: {
    alignSelf: 'flex-start',
    backgroundColor: '#DC2626',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    marginBottom: 6,
  },
  livePillText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  liveInnerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  liveTitle: {
    fontSize: 14,
    fontWeight: '900',
    color: '#1E1B4B',
  },
  liveSub: {
    fontSize: 10.5,
    color: '#6B7280',
    marginTop: 2,
  },
  liveRedTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#DC2626',
  },
  liveRedText: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#DC2626',
  },
  // Audio Library
  audioLibraryCard: {
    backgroundColor: '#FFFBEB',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#FDE68A',
    padding: 14,
    marginBottom: 14,
  },
  audioLibInnerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  audioIconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#FEF3C7',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  audioTextCol: {
    flex: 1,
  },
  audioTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 3,
  },
  audioLibraryTitle: {
    fontSize: 15,
    fontWeight: '900',
    color: '#92400E',
  },
  audioBadge: {
    backgroundColor: '#FDE68A',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  audioBadgeText: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#92400E',
  },
  audioLibrarySub: {
    fontSize: 11.5,
    color: '#78350F',
    lineHeight: 16,
  },
  // Brainupedia
  brainupediaCard: {
    backgroundColor: '#FDF4FF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#F0ABFC',
    padding: 14,
    marginBottom: 14,
  },
  brainupediaTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: '#86198F',
    marginBottom: 4,
  },
  brainupediaSub: {
    fontSize: 11.5,
    color: '#701A75',
    lineHeight: 16,
  },
  // Tools Support
  toolsSupportCard: {
    backgroundColor: '#ECFDF5',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#A7F3D0',
    padding: 14,
    marginBottom: 14,
  },
  toolsHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  toolsIconBox: {
    width: 32,
    height: 32,
    borderRadius: 9,
    backgroundColor: '#D1FAE5',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  toolsTitle: {
    fontSize: 14,
    fontWeight: '900',
    color: '#065F46',
  },
  toolsSub: {
    fontSize: 11,
    color: '#047857',
  },
  toolsPillRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  toolPill: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D1FAE5',
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 8,
  },
  toolPillText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: '#047857',
  },
  // Features list
  featuresListCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E2DADD',
    padding: 16,
    marginBottom: 14,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 1,
  },
  featuresListTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#8B1538',
    marginBottom: 12,
  },
  featuresListGrid: {
    gap: 10,
    marginBottom: 16,
  },
  featureBulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  featureBulletDot: {
    fontSize: 14,
    color: '#8B1538',
  },
  featureBulletText: {
    flex: 1,
    fontSize: 13,
    color: '#1E1B1C',
    fontWeight: '500',
    lineHeight: 19,
  },
  readMoreBtn: {
    alignSelf: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1.2,
    borderColor: '#00629E',
    paddingHorizontal: 22,
    paddingVertical: 8,
    borderRadius: 999,
  },
  readMoreText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#00629E',
  },
  wallCollageCard: {
    width: '100%',
    height: 180,
    borderRadius: 18,
    overflow: 'hidden',
  },
  wallCollageImg: {
    width: '100%',
    height: '100%',
  },
  // Floating Social Proof Badge
  floatingJustJoined: {
    position: 'absolute',
    left: 0,
    bottom: 24,
    backgroundColor: '#22C55E',
    borderTopRightRadius: 10,
    borderBottomRightRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 4,
    zIndex: 99,
  },
  justJoinedVertical: {
    fontSize: 9,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 1,
  },
  // Modal Backdrop
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  monthSheetCard: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 18,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
  },
  sheetHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  sheetTitle: {
    fontSize: 17,
    fontWeight: '900',
    color: '#1F2937',
  },
  sheetSub: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 16,
    lineHeight: 16,
  },
  monthSheetGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 18,
  },
  sheetMonthBox: {
    width: '31%',
    height: 60,
    borderRadius: 14,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetMonthBoxSelected: {
    backgroundColor: '#FD5580',
    borderColor: '#FD5580',
  },
  sheetMonthNum: {
    fontSize: 18,
    fontWeight: '900',
    color: '#374151',
  },
  sheetMonthNumSelected: {
    color: '#FFFFFF',
  },
  sheetMonthTag: {
    fontSize: 8.5,
    fontWeight: '700',
    color: '#6B7280',
  },
  sheetMonthTagSelected: {
    color: 'rgba(255, 255, 255, 0.9)',
  },
  saveMonthSettingsBtn: {
    backgroundColor: '#FD5580',
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
  },
  saveMonthSettingsText: {
    fontSize: 14,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  // Step 2 Pregnancy Details Styles
  dateSelectorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFF1F2',
    borderWidth: 1.5,
    borderColor: '#FECDD3',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 14,
  },
  dateSelectorLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  calendarIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#FECDD3',
  },
  dateLabelSmall: {
    fontSize: 11,
    color: '#BE123C',
    fontWeight: '600',
  },
  dateValueText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#1F2937',
    marginTop: 2,
  },
  changeDateText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#E11D48',
  },
  confirmationCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 14,
    marginBottom: 16,
  },
  calcHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  trimesterBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  calcBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#B45309',
  },
  remainingPillBox: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#BBF7D0',
  },
  remainingPillText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#15803D',
  },
  confirmPromptText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#475569',
    textAlign: 'center',
    marginBottom: 8,
  },
  monthStepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 18,
    marginBottom: 12,
  },
  stepBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#FD5580',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBtnDisabled: {
    borderColor: '#CBD5E1',
    backgroundColor: '#F1F5F9',
  },
  monthDisplayBox: {
    alignItems: 'center',
    minWidth: 100,
  },
  monthBigNumber: {
    fontSize: 20,
    fontWeight: '900',
    color: '#1F2937',
  },
  monthSubNote: {
    fontSize: 10.5,
    color: '#64748B',
    fontWeight: '600',
    marginTop: 2,
  },
  dynamicPricingMiniBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FFFBEB',
    borderWidth: 1,
    borderColor: '#FDE68A',
    borderRadius: 12,
    padding: 10,
  },
  dynamicPricingTitle: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#92400E',
  },
  dynamicPricingSub: {
    fontSize: 10.5,
    color: '#78350F',
    marginTop: 1,
  },
  // Modal 2: "Upgrade to Unlock" (Modern Sheet Design)
  upgradeCard: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 26,
    padding: 20,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.16,
    shadowRadius: 20,
    elevation: 8,
  },
  upgradeMainTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#0F172A',
    marginBottom: 6,
    letterSpacing: -0.2,
  },
  upgradeNoticeSub: {
    fontSize: 12.5,
    color: '#475569',
    lineHeight: 18,
    marginBottom: 18,
  },
  continueDemoBtn: {
    width: '100%',
    backgroundColor: '#60A5FA',
    paddingVertical: 12,
    borderRadius: 14,
    alignItems: 'center',
  },
  continueDemoText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },
  subscriptionGoldBtn: {
    width: '100%',
    backgroundColor: '#FDE047',
    paddingVertical: 14,
    borderRadius: 18,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 5,
    elevation: 3,
  },
  subscriptionGoldText: {
    fontSize: 15,
    fontWeight: '900',
    color: '#1E1B4B',
  },
  // Modal 3: Modern Feature Preview Player Sheet
  previewCard: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 26,
    padding: 20,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.16,
    shadowRadius: 20,
    elevation: 8,
  },
  sheetHandle: {
    width: 38,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#E2E8F0',
    alignSelf: 'center',
    marginBottom: 12,
  },
  previewHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  previewBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  previewBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#92400E',
    letterSpacing: 0.5,
  },
  previewCloseBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#0F172A',
    marginBottom: 4,
    letterSpacing: -0.2,
  },
  previewSub: {
    fontSize: 12.5,
    color: '#475569',
    lineHeight: 18,
    marginBottom: 16,
  },
  previewPlayerBox: {
    backgroundColor: '#F8FAFC',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 14,
    marginBottom: 18,
  },
  playerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  playCircleBig: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FD5580',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#FD5580',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 3,
  },
  playerTrackName: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#0F172A',
  },
  playerMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 3,
  },
  playerTrackDuration: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '500',
  },
  scrubberContainer: {
    marginTop: 14,
  },
  scrubberTrack: {
    height: 4,
    borderRadius: 2,
    backgroundColor: '#E2E8F0',
    position: 'relative',
    justifyContent: 'center',
  },
  scrubberProgress: {
    width: '32%',
    height: '100%',
    borderRadius: 2,
    backgroundColor: '#FD5580',
  },
  scrubberThumb: {
    position: 'absolute',
    left: '30%',
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#FD5580',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    shadowColor: '#FD5580',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.4,
    shadowRadius: 2,
    elevation: 2,
  },
  scrubberTimeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  scrubberTimeText: {
    fontSize: 10,
    color: '#94A3B8',
    fontWeight: '600',
  },
  previewActionsCol: {
    gap: 10,
  },
  previewDemoBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FD5580',
    borderRadius: 16,
    paddingVertical: 14,
    shadowColor: '#FD5580',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 3,
  },
  previewDemoBtnText: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.2,
  },
  previewUpgradeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    borderRadius: 16,
    paddingVertical: 13,
    paddingHorizontal: 16,
  },
  previewUpgradeBtnText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0F172A',
    marginRight: 4,
  },
  // Modal 4: Thought of the Day Popup (Warm Vedic Aesthetic)
  thoughtPopupCard: {
    width: '100%',
    backgroundColor: '#FFFBEB',
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: '#FDE68A',
    padding: 20,
    shadowColor: '#D97706',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 6,
  },
  thoughtPopupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#FEF3C7',
    paddingBottom: 10,
  },
  thoughtPopupTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#92400E',
  },
  thoughtPopupBody: {
    fontSize: 15,
    fontWeight: '800',
    color: '#78350F',
    lineHeight: 22,
    marginBottom: 14,
  },
  thoughtPopupMeaning: {
    backgroundColor: '#FEF3C7',
    borderWidth: 1,
    borderColor: '#FDE68A',
    borderRadius: 14,
    padding: 12,
    marginBottom: 18,
  },
  thoughtPopupMeaningTitle: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#92400E',
    marginBottom: 4,
  },
  thoughtPopupMeaningText: {
    fontSize: 12.5,
    color: '#B45309',
    lineHeight: 18,
    fontWeight: '500',
  },
  thoughtCloseBtn: {
    backgroundColor: '#D97706',
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
  },
  thoughtCloseBtnText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  brainupediaPopupCard: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 26,
    padding: 20,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.16,
    shadowRadius: 16,
    elevation: 8,
  },
  brainupediaPopupTitle: {
    fontSize: 17,
    fontWeight: '900',
    color: '#86198F',
  },
  brainupediaPopupSub: {
    fontSize: 12.5,
    color: '#475569',
    lineHeight: 18,
    marginTop: 8,
    marginBottom: 18,
  },
  // Modal 6: Dynamic Importance Sheet Styles
  importanceSheetCard: {
    width: '100%',
    maxHeight: '88%',
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 24,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  importanceBadgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#E0F2FE',
    borderWidth: 1,
    borderColor: '#BAE6FD',
    paddingHorizontal: 12,
    paddingVertical: 4.5,
    borderRadius: 12,
  },
  importanceBadgePillText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#0369A1',
    letterSpacing: 0.3,
  },
  importanceScrollContent: {
    paddingTop: 10,
    paddingBottom: 20,
  },
  importanceSheetTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#0F172A',
    marginBottom: 6,
    letterSpacing: -0.2,
  },
  importanceSheetOverview: {
    fontSize: 12.5,
    color: '#475569',
    lineHeight: 19,
    marginBottom: 16,
    fontWeight: '500',
  },
  importanceSection: {
    marginBottom: 16,
  },
  importanceSectionTitle: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#1E293B',
    marginBottom: 8,
    letterSpacing: 0.2,
  },
  milestonePointCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 14,
    padding: 10,
    marginBottom: 8,
  },
  milestoneBulletDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#0284C7',
    marginTop: 5,
    marginRight: 10,
  },
  milestonePointTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 2,
  },
  milestonePointDesc: {
    fontSize: 11.5,
    color: '#64748B',
    lineHeight: 16,
  },
  motherChangesCard: {
    backgroundColor: '#F0FDF4',
    borderWidth: 1,
    borderColor: '#BBF7D0',
    borderRadius: 14,
    padding: 12,
    gap: 8,
  },
  motherChangeRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  motherChangeText: {
    flex: 1,
    fontSize: 11.5,
    color: '#166534',
    fontWeight: '600',
    lineHeight: 17,
  },
  vedicGuidanceCard: {
    backgroundColor: '#FFFBEB',
    borderWidth: 1,
    borderColor: '#FDE68A',
    borderRadius: 14,
    padding: 12,
    gap: 6,
  },
  vedicGuideRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  vedicGuideLabel: {
    width: 110,
    fontSize: 11.5,
    fontWeight: '800',
    color: '#92400E',
  },
  vedicGuideVal: {
    flex: 1,
    fontSize: 11.5,
    color: '#78350F',
    fontWeight: '600',
    lineHeight: 16,
  },
  exploreActivitiesBtn: {
    backgroundColor: '#FD5580',
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 8,
    shadowColor: '#FD5580',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  exploreActivitiesBtnText: {
    fontSize: 13.5,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },
  // Floating Bottom Audio Player Bar
  floatingAudioBar: {
    position: 'absolute',
    bottom: 12,
    left: 14,
    right: 14,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: '#F1F5F9',
    overflow: 'hidden',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.18,
    shadowRadius: 14,
    elevation: 8,
  },
  miniProgressBar: {
    height: 3,
    backgroundColor: '#F1F5F9',
    width: '100%',
  },
  miniProgressFill: {
    height: '100%',
    backgroundColor: '#FD5580',
  },
  floatingAudioBarInner: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 10,
  },
  miniPlayBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FD5580',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#FD5580',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  miniTrackTextCol: {
    flex: 1,
  },
  miniTrackTitle: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#0F172A',
  },
  miniTrackSub: {
    fontSize: 10.5,
    color: '#64748B',
    marginTop: 1,
  },
  miniNowPlayingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FFF1F2',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  miniNowPlayingText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#E11D48',
  },
  miniCloseBtn: {
    padding: 4,
  },
  activityCircleWrapperPlaying: {
    borderColor: '#FD5580',
    borderWidth: 2.5,
    shadowColor: '#FD5580',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 6,
  },
  // Pricing Action Elements
  mentorActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  mentorPlansBtn: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 14,
    borderWidth: 1.5,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  mentorPlansBtnText: {
    fontSize: 11.5,
    fontWeight: '800',
  },
  coursePricingBannerCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: '#FCE7F3',
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  coursePricingHeader: {
    marginBottom: 12,
  },
  coursePricingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FDF2F8',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    alignSelf: 'flex-start',
    marginBottom: 6,
  },
  coursePricingBadgeText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#BE123C',
    letterSpacing: 0.5,
  },
  coursePricingTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: '#1E1B4B',
  },
  coursePricingSubtitle: {
    fontSize: 12,
    color: '#64748B',
    lineHeight: 17,
    marginTop: 4,
  },
  coursePricingCTA: {
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 2,
  },
  coursePricingCTAText: {
    color: '#FFFFFF',
    fontSize: 13.5,
    fontWeight: '800',
  },
  stickyBottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1.5,
    borderTopColor: '#F1F5F9',
    paddingHorizontal: 16,
    paddingTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 12,
    zIndex: 999,
  },
  stickyBottomCol: {
    flex: 1,
    paddingRight: 10,
  },
  stickyBottomProgramTitle: {
    fontSize: 14,
    fontWeight: '900',
    color: '#0F172A',
  },
  stickyBottomSub: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 1,
    fontWeight: '500',
  },
  stickyBottomActionBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stickyBottomActionBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
});
