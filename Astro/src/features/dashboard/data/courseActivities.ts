export interface CourseMetaConfig {
  label: string;
  sectionBadgeEn: string;
  sectionBadgeHi: string;
  sectionTitleEn: string;
  sectionTitleHi: string;
  color: string;
  bgLight: string;
  borderLight: string;
}

export interface CourseActivityItem {
  id: string;
  category?: string;
  title: string;
  titleHi?: string;
  time: string;
  duration: string;
  completed: boolean;
  icon: string;
  color: string;
  bgColor: string;
  image: any;
}

export const COURSE_META: Record<string, CourseMetaConfig> = {
  garbh_sanskar: {
    label: 'Garbh Sanskar',
    sectionBadgeEn: "TODAY'S VEDIC ROUTINE",
    sectionBadgeHi: 'दैनिक संस्कार दिनचर्या',
    sectionTitleEn: 'Daily Garbh Sanskar Activities',
    sectionTitleHi: 'दैनिक गर्भ संस्कार क्रियाएं',
    color: '#9F1239',
    bgLight: '#FFF5F5',
    borderLight: '#FECACA',
  },
  beej_sanskar: {
    label: 'Beej Sanskar',
    sectionBadgeEn: "TODAY'S DETOX ROUTINE",
    sectionBadgeHi: 'दैनिक बीज शुद्धि दिनचर्या',
    sectionTitleEn: 'Daily Beej Sanskar Activities',
    sectionTitleHi: 'दैनिक बीज संस्कार क्रियाएं',
    color: '#059669',
    bgLight: '#ECFDF5',
    borderLight: '#A7F3D0',
  },
  garbhdhaan_sanskar: {
    label: 'Garbhadhaan',
    sectionBadgeEn: "TODAY'S CONCEPTION ROUTINE",
    sectionBadgeHi: 'दैनिक गर्भाधान साधना',
    sectionTitleEn: 'Daily Garbhadhaan Activities',
    sectionTitleHi: 'दैनिक गर्भाधान क्रियाएं',
    color: '#6D28D9',
    bgLight: '#F5F3FF',
    borderLight: '#DDD6FE',
  },
  astrology: {
    label: 'Astrology & Kundali',
    sectionBadgeEn: "TODAY'S JYOTISH ROUTINE",
    sectionBadgeHi: 'दैनिक ज्योतिष साधना',
    sectionTitleEn: 'Daily Astrology Practices',
    sectionTitleHi: 'दैनिक ज्योतिष एवं मंत्र क्रियाएं',
    color: '#4338CA',
    bgLight: '#EEF2FF',
    borderLight: '#C7D2FE',
  },
  bal_sanskar: {
    label: 'Bal Sanskar',
    sectionBadgeEn: "TODAY'S INFANT SANSKAR",
    sectionBadgeHi: 'दैनिक शिशु संस्कार दिनचर्या',
    sectionTitleEn: 'Daily Bal Sanskar Activities',
    sectionTitleHi: 'दैनिक बाल संस्कार क्रियाएं',
    color: '#B45309',
    bgLight: '#FFFBEB',
    borderLight: '#FDE68A',
  },
  post_natal: {
    label: 'Post-Natal Care',
    sectionBadgeEn: "TODAY'S SUTIKA ROUTINE",
    sectionBadgeHi: 'दैनिक प्रसूति पश्चात दिनचर्या',
    sectionTitleEn: 'Daily Post-Natal Activities',
    sectionTitleHi: 'दैनिक सूतिका देखभाल क्रियाएं',
    color: '#B45309',
    bgLight: '#FFFBEB',
    borderLight: '#FDE68A',
  },
  prodigy: {
    label: 'Prodigy (0–6 Yrs)',
    sectionBadgeEn: "TODAY'S PRODIGY ROUTINE",
    sectionBadgeHi: 'दैनिक प्रॉडिजी अभ्यास',
    sectionTitleEn: 'Daily Prodigy Activities',
    sectionTitleHi: 'दैनिक प्रॉडिजी गतिविधियां',
    color: '#0369A1',
    bgLight: '#F0F9FF',
    borderLight: '#BAE6FD',
  },
  parenting: {
    label: 'Conscious Parenting',
    sectionBadgeEn: "TODAY'S PARENTING ROUTINE",
    sectionBadgeHi: 'दैनिक पेरेंटिंग दिनचर्या',
    sectionTitleEn: 'Daily Parenting Activities',
    sectionTitleHi: 'दैनिक पेरेंटिंग गतिविधियां',
    color: '#0F766E',
    bgLight: '#F0FDFA',
    borderLight: '#99F6E4',
  },
};

export const COURSE_ACTIVITIES: Record<string, CourseActivityItem[]> = {
  garbh_sanskar: [
    { id: '1', title: 'Vishnu Sahasranama', titleHi: 'विष्णु सहस्रनाम', time: '12:00 PM', duration: '15m', completed: false, icon: '🕉️', color: '#9F1239', bgColor: '#FFF5F5', image: require('../../../assets/programs/garbh_sanskar.jpg') },
    { id: '2', title: 'Morning Yognidra', titleHi: 'प्रातः योगनिद्रा', time: '07:30 AM', duration: '20m', completed: false, icon: '🧘‍♀️', color: '#0369A1', bgColor: '#F0F9FF', image: require('../../../assets/programs/beej_sanskar.jpg') },
    { id: '3', title: 'Garbh Samvaad', titleHi: 'गर्भ संवाद', time: '04:30 PM', duration: '10m', completed: false, icon: '💛', color: '#B45309', bgColor: '#FFFBEB', image: require('../../../assets/programs/infant_care.jpg') },
    { id: '4', title: 'Evening Ragas', titleHi: 'संध्या राग संगीत', time: '07:00 PM', duration: '30m', completed: false, icon: '🎵', color: '#4338CA', bgColor: '#EEF2FF', image: require('../../../assets/programs/bal_sanskar.jpg') },
    { id: '5', title: 'Sattvic Diet Check', titleHi: 'सात्विक आहार', time: '01:00 PM', duration: '10m', completed: false, icon: '🥗', color: '#059669', bgColor: '#ECFDF5', image: require('../../../assets/programs/garbh_sanskar.jpg') },
    { id: '6', title: 'Gratitude Journal', titleHi: 'कृतज्ञता डायरी', time: '09:00 PM', duration: '10m', completed: false, icon: '📖', color: '#0F766E', bgColor: '#F0FDFA', image: require('../../../assets/programs/garbhdhaan_sanskar.jpg') },
  ],
  beej_sanskar: [
    { id: 'beej_1', category: 'Yoga', title: 'Daily group yoga; monthly one-to-one session', titleHi: 'दैनिक समूह योग; मासिक वन-टू-वन सत्र', time: '06:30 AM', duration: '25m', completed: false, icon: '🧘‍♀️', color: '#059669', bgColor: '#ECFDF5', image: require('../../../assets/programs/beej_sanskar.jpg') },
    { id: 'beej_2', category: 'Diet and Nutrition', title: 'Diet plan', titleHi: 'आहार योजना (डाइट प्लान)', time: '08:00 AM', duration: '10m', completed: false, icon: '🥗', color: '#B45309', bgColor: '#FFFBEB', image: require('../../../assets/programs/beej_sanskar.jpg') },
    { id: 'beej_3', category: 'Meditation', title: 'Meditation; Yoga Nidra (yogic sleep)', titleHi: 'ध्यान; योग निद्रा', time: '09:00 AM', duration: '15m', completed: false, icon: '🕊️', color: '#0369A1', bgColor: '#F0F9FF', image: require('../../../assets/programs/beej_sanskar.jpg') },
    { id: 'beej_4', category: 'Music', title: 'Ragas (classical melodies); instrumental soothing music', titleHi: 'शास्त्रीय राग एवं शांत वाद्य संगीत', time: '11:00 AM', duration: '15m', completed: false, icon: '🎵', color: '#6D28D9', bgColor: '#F5F3FF', image: require('../../../assets/programs/beej_sanskar.jpg') },
    { id: 'beej_5', category: 'Hymn Recitation', title: 'Stotra recitation', titleHi: 'स्तोत्र पाठ', time: '12:30 PM', duration: '10m', completed: false, icon: '📿', color: '#B45309', bgColor: '#FFFBEB', image: require('../../../assets/programs/consultations.jpg') },
    { id: 'beej_6', category: 'Brainopedia', title: 'Brainopedia content', titleHi: 'ब्रेनोपीडिया सामग्री', time: '03:00 PM', duration: '15m', completed: false, icon: '🧠', color: '#0F766E', bgColor: '#F0FDFA', image: require('../../../assets/programs/beej_sanskar.jpg') },
    { id: 'beej_7', category: 'Astrology-Based Guidance', title: 'Remedies; affirmations', titleHi: 'ज्योतिषीय उपाय व सकारात्मक संकल्प', time: '05:00 PM', duration: '10m', completed: false, icon: '🪐', color: '#4338CA', bgColor: '#EEF2FF', image: require('../../../assets/programs/consultations.jpg') },
    { id: 'beej_8', category: 'Spiritual Corner', title: 'Mantra chanting; evening prayer (Sandhya Prarthana)', titleHi: 'मंत्र जाप; संध्या प्रार्थना', time: '06:30 PM', duration: '15m', completed: false, icon: '🕉️', color: '#9F1239', bgColor: '#FFF5F5', image: require('../../../assets/programs/consultations.jpg') },
    { id: 'beej_9', category: 'Pampering', title: 'Self-care; hobby; reading', titleHi: 'स्व-देखभाल; रुचि; पठन', time: '07:30 PM', duration: '20m', completed: false, icon: '📖', color: '#059669', bgColor: '#ECFDF5', image: require('../../../assets/programs/garbhdhaan_sanskar.jpg') },
    { id: 'beej_10', category: 'Couple as a Team', title: 'Bonding; couple exercises', titleHi: 'दंपति जुड़ाव एवं युगल अभ्यास', time: '08:30 PM', duration: '20m', completed: false, icon: '💑', color: '#0F766E', bgColor: '#F0FDFA', image: require('../../../assets/programs/garbhdhaan_sanskar.jpg') },
  ],
  garbhdhaan_sanskar: [
    { id: 'gd_1', category: 'Muhurat & Auspicious Windows', title: 'Auspicious time windows & dates based on Muhurat', titleHi: 'मुहूर्त आधारित शुभ समय व तिथियां', time: '06:30 AM', duration: '10m', completed: false, icon: '🗓️', color: '#6D28D9', bgColor: '#F5F3FF', image: require('../../../assets/programs/garbhdhaan_sanskar.jpg') },
    { id: 'gd_2', category: 'Vedic Mantras & Prayer', title: 'Vedic mantras', titleHi: 'वैदिक मंत्र जाप', time: '07:00 AM', duration: '15m', completed: false, icon: '🕉️', color: '#B45309', bgColor: '#FFFBEB', image: require('../../../assets/programs/consultations.jpg') },
    { id: 'gd_3', category: 'Garbhadhan Ceremony', title: 'Garbhadhan (conception) ceremony', titleHi: 'गर्भाधान संस्कार विधि', time: '07:30 AM', duration: '20m', completed: false, icon: '🪷', color: '#BE123C', bgColor: '#FFF1F2', image: require('../../../assets/programs/garbhdhaan_sanskar.jpg') },
    { id: 'gd_4', category: 'Meditation & Yoga', title: 'Garbhadhan meditation session', titleHi: 'गर्भाधान ध्यान सत्र', time: '08:00 AM', duration: '15m', completed: false, icon: '🧘', color: '#0F766E', bgColor: '#F0FDFA', image: require('../../../assets/programs/garbhdhaan_sanskar.jpg') },
    { id: 'gd_5', category: 'Vedic Mantras & Prayer', title: 'Daily evening prayer', titleHi: 'दैनिक संध्या प्रार्थना', time: '06:30 PM', duration: '10m', completed: false, icon: '🪔', color: '#9F1239', bgColor: '#FFF5F5', image: require('../../../assets/programs/consultations.jpg') },
    { id: 'gd_6', category: 'Garbhadhan Music', title: 'Special Garbhadhan music', titleHi: 'विशेष गर्भाधान संगीत', time: '08:30 PM', duration: '20m', completed: false, icon: '🎵', color: '#4338CA', bgColor: '#EEF2FF', image: require('../../../assets/programs/garbhdhaan_sanskar.jpg') },
    { id: 'gd_7', category: 'Garbhadhan Ceremony', title: 'Resolution ritual – Sankalp (live)', titleHi: 'संकल्प अनुष्ठान (लाइव)', time: '09:00 AM', duration: '30m', completed: false, icon: '🔥', color: '#D97706', bgColor: '#FFFBEB', image: require('../../../assets/programs/garbhdhaan_sanskar.jpg') },
    { id: 'gd_8', category: 'Meditation & Yoga', title: 'Yoga', titleHi: 'गर्भाधान योग अभ्यास', time: '07:15 AM', duration: '25m', completed: false, icon: '🧘‍♀️', color: '#059669', bgColor: '#ECFDF5', image: require('../../../assets/programs/garbhdhaan_sanskar.jpg') },
    { id: 'gd_9', category: 'Meditation & Yoga', title: 'Meditation', titleHi: 'सचेतन ध्यान', time: '08:15 AM', duration: '15m', completed: false, icon: '✨', color: '#0F766E', bgColor: '#F0FDFA', image: require('../../../assets/programs/garbhdhaan_sanskar.jpg') },
    { id: 'gd_10', category: 'Satsang & Support', title: 'Satsang (spiritual gathering)', titleHi: 'सत्संग एवं आध्यात्मिक चर्चा', time: '05:30 PM', duration: '30m', completed: false, icon: '🙏', color: '#7C3AED', bgColor: '#F5F3FF', image: require('../../../assets/programs/consultations.jpg') },
    { id: 'gd_11', category: 'Expert Sessions', title: 'Diet expert', titleHi: 'आहार विशेषज्ञ मार्गदर्शन', time: '11:00 AM', duration: '20m', completed: false, icon: '🥗', color: '#059669', bgColor: '#ECFDF5', image: require('../../../assets/programs/beej_sanskar.jpg') },
    { id: 'gd_12', category: 'Expert Sessions', title: 'Gynaecologist session (live)', titleHi: 'स्त्री रोग विशेषज्ञ सत्र (लाइव)', time: '04:00 PM', duration: '30m', completed: false, icon: '🩺', color: '#0369A1', bgColor: '#F0F9FF', image: require('../../../assets/programs/consultations.jpg') },
    { id: 'gd_13', category: 'Satsang & Support', title: 'Support companion (Sahayata Sakhi)', titleHi: 'सहायता सखी मार्गदर्शन', time: '03:00 PM', duration: '15m', completed: false, icon: '🤝', color: '#EC4899', bgColor: '#FDF2F8', image: require('../../../assets/programs/garbhdhaan_sanskar.jpg') },
    { id: 'gd_14', category: 'Expert Sessions', title: 'Astro support', titleHi: 'ज्योतिषीय परामर्श एवं सहायता', time: '05:00 PM', duration: '15m', completed: false, icon: '🪐', color: '#4338CA', bgColor: '#EEF2FF', image: require('../../../assets/programs/consultations.jpg') },
    { id: 'gd_15', category: 'Expert Sessions', title: 'Special sessions', titleHi: 'विशेष विशेषज्ञ सत्र', time: '07:00 PM', duration: '25m', completed: false, icon: '🌟', color: '#B45309', bgColor: '#FFFBEB', image: require('../../../assets/programs/garbhdhaan_sanskar.jpg') },
  ],
  astrology: [
    { id: 'ast_1', title: 'Couple Chart Review', titleHi: 'दम्पति कुंडली समीक्षा', time: '08:00 AM', duration: '15m', completed: false, icon: '🪐', color: '#4338CA', bgColor: '#EEF2FF', image: require('../../../assets/programs/consultations.jpg') },
    { id: 'ast_2', title: 'Santan Gopal Mantra', titleHi: 'संतान गोपाल मंत्र', time: '06:30 AM', duration: '12m', completed: false, icon: '🕉️', color: '#B45309', bgColor: '#FFFBEB', image: require('../../../assets/programs/consultations.jpg') },
    { id: 'ast_3', title: 'Vedic Remedies Log', titleHi: 'वैदिक उपाय सूची', time: '05:00 PM', duration: '10m', completed: false, icon: '💎', color: '#0F766E', bgColor: '#F0FDFA', image: require('../../../assets/programs/garbhdhaan_sanskar.jpg') },
    { id: 'ast_4', title: 'Zoom Prep & Notes', titleHi: 'जूम परामर्श नोट्स', time: '07:00 PM', duration: '15m', completed: false, icon: '📹', color: '#0369A1', bgColor: '#F0F9FF', image: require('../../../assets/programs/consultations.jpg') },
  ],
  bal_sanskar: [
    { id: 'bal_1', title: 'Suvarna Prashan', titleHi: 'सुवर्ण प्राशन', time: '07:00 AM', duration: '5m', completed: false, icon: '✨', color: '#B45309', bgColor: '#FFFBEB', image: require('../../../assets/programs/bal_sanskar.jpg') },
    { id: 'bal_2', title: 'Shishu Abhyanga', titleHi: 'शिशु अभ्यंग (मालिश)', time: '08:30 AM', duration: '20m', completed: false, icon: '👶', color: '#059669', bgColor: '#ECFDF5', image: require('../../../assets/programs/infant_care.jpg') },
    { id: 'bal_3', title: 'Visual & Motor Play', titleHi: 'इंद्रिय व मोटर खेल', time: '03:00 PM', duration: '15m', completed: false, icon: '🎨', color: '#0369A1', bgColor: '#F0F9FF', image: require('../../../assets/programs/bal_sanskar.jpg') },
    { id: 'bal_4', title: 'Vedic Lullaby', titleHi: 'वैदिक लोरी', time: '08:00 PM', duration: '25m', completed: false, icon: '🎵', color: '#4338CA', bgColor: '#EEF2FF', image: require('../../../assets/programs/infant_care.jpg') },
  ],
  post_natal: [
    { id: 'pn_1', title: 'Sutika Oil Massage', titleHi: 'सूतिका लोई मालिश', time: '08:00 AM', duration: '20m', completed: false, icon: '🤱', color: '#B45309', bgColor: '#FFFBEB', image: require('../../../assets/programs/garbh_sanskar.jpg') },
    { id: 'pn_2', title: 'Lactation Hydration', titleHi: 'दुग्धवर्धक पेय', time: '11:00 AM', duration: '10m', completed: false, icon: '🥛', color: '#059669', bgColor: '#ECFDF5', image: require('../../../assets/programs/infant_care.jpg') },
    { id: 'pn_3', title: 'Pelvic Breathwork', titleHi: 'प्राणायाम व रिकवरी', time: '04:00 PM', duration: '12m', completed: false, icon: '🧘‍♀️', color: '#0F766E', bgColor: '#F0FDFA', image: require('../../../assets/programs/beej_sanskar.jpg') },
    { id: 'pn_4', title: 'Baby Sleep & Feed', titleHi: 'शिशु नींद व आहार', time: '07:30 PM', duration: '10m', completed: false, icon: '🌙', color: '#4338CA', bgColor: '#EEF2FF', image: require('../../../assets/programs/bal_sanskar.jpg') },
    { id: 'pn_5', title: 'Mother Diary Log', titleHi: 'मातृ स्वास्थ्य डायरी', time: '09:00 PM', duration: '5m', completed: false, icon: '📝', color: '#0369A1', bgColor: '#F0F9FF', image: require('../../../assets/programs/garbh_sanskar.jpg') },
  ],
  prodigy: [
    { id: 'pr_1', title: 'Sensory Focus Cards', titleHi: 'संवेदी फोकस कार्ड्स', time: '09:00 AM', duration: '15m', completed: false, icon: '👁️', color: '#0369A1', bgColor: '#F0F9FF', image: require('../../../assets/programs/infant_care.jpg') },
    { id: 'pr_2', title: 'Cross-Crawl Motor', titleHi: 'क्रॉस-क्रॉल मोटर अभ्यास', time: '11:00 AM', duration: '20m', completed: false, icon: '🧠', color: '#0F766E', bgColor: '#F0FDFA', image: require('../../../assets/programs/bal_sanskar.jpg') },
    { id: 'pr_3', title: 'Rhythmic Rhymes', titleHi: 'लयबद्ध बालगीत व भाषा', time: '04:30 PM', duration: '10m', completed: false, icon: '🎶', color: '#4338CA', bgColor: '#EEF2FF', image: require('../../../assets/programs/infant_care.jpg') },
    { id: 'pr_4', title: 'Tactile Grip Play', titleHi: 'स्पर्श व ग्रिप खेल', time: '06:00 PM', duration: '15m', completed: false, icon: '🧩', color: '#B45309', bgColor: '#FFFBEB', image: require('../../../assets/programs/bal_sanskar.jpg') },
    { id: 'pr_5', title: 'Parent Observation', titleHi: 'अभिभावक अवलोकन', time: '08:00 PM', duration: '5m', completed: false, icon: '📋', color: '#059669', bgColor: '#ECFDF5', image: require('../../../assets/programs/infant_care.jpg') },
  ],
  parenting: [
    { id: 'par_1', title: 'Muskaan Samvad', titleHi: 'मुस्कान संवाद', time: '08:30 AM', duration: '5m', completed: false, icon: '😊', color: '#0F766E', bgColor: '#F0FDFA', image: require('../../../assets/programs/bal_sanskar.jpg') },
    { id: 'par_2', title: 'Screen-Free Meal', titleHi: 'स्क्रीन-मुक्त भोजन', time: '01:00 PM', duration: '20m', completed: false, icon: '🍽️', color: '#059669', bgColor: '#ECFDF5', image: require('../../../assets/programs/infant_care.jpg') },
    { id: 'par_3', title: 'Active Listening', titleHi: 'सक्रिय श्रवण एवं संवाद', time: '05:00 PM', duration: '15m', completed: false, icon: '👂', color: '#0369A1', bgColor: '#F0F9FF', image: require('../../../assets/programs/bal_sanskar.jpg') },
    { id: 'par_4', title: 'Santan Values Story', titleHi: 'संतान संस्कार कथा', time: '08:00 PM', duration: '15m', completed: false, icon: '📖', color: '#B45309', bgColor: '#FFFBEB', image: require('../../../assets/programs/garbh_sanskar.jpg') },
    { id: 'par_5', title: 'Calm Bedtime', titleHi: 'शांत निद्रा दिनचर्या', time: '09:00 PM', duration: '15m', completed: false, icon: '🌙', color: '#4338CA', bgColor: '#EEF2FF', image: require('../../../assets/programs/infant_care.jpg') },
    { id: 'par_6', title: 'Mera Sitara Log', titleHi: 'मेरा सितारा प्रगति', time: '09:15 PM', duration: '5m', completed: false, icon: '⭐', color: '#0F766E', bgColor: '#F0FDFA', image: require('../../../assets/programs/bal_sanskar.jpg') },
  ],
};

export function normalizeProgramKey(programId?: string): string {
  if (!programId) return 'garbh_sanskar';
  if (programId === 'garbhadhaan') return 'garbhdhaan_sanskar';
  return programId;
}

export function getCourseMetaForProgram(programId?: string): CourseMetaConfig {
  const key = normalizeProgramKey(programId);
  return COURSE_META[key] || COURSE_META.garbh_sanskar;
}

export function getCourseActivitiesForProgram(programId?: string): CourseActivityItem[] {
  const key = normalizeProgramKey(programId);
  if (COURSE_ACTIVITIES[key]) return COURSE_ACTIVITIES[key];
  if (key.includes('beej') || key.includes('garbhdhaan')) return COURSE_ACTIVITIES.beej_sanskar;
  if (key.includes('bal')) return COURSE_ACTIVITIES.bal_sanskar;
  return COURSE_ACTIVITIES.garbh_sanskar;
}
