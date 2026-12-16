import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  Dimensions,
  Modal,
  Alert,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import Video, { VideoRef } from 'react-native-video';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { api } from '~/shared/api';
import { useAuthStore } from '~/store/useAuthStore';
import { normalizeProgramKey } from '~/features/dashboard/data/courseActivities';
import {
  ArrowLeft,
  Headphones,
  Sparkles,
  Heart,
  Brain,
  Play,
  Pause,
  RotateCcw,
  RotateCw,
  Shuffle,
  Repeat,
  PlusCircle,
  MoreHorizontal,
  Volume2,
  X,
  Clock,
  CheckCircle2,
} from 'lucide-react-native';

const { width } = Dimensions.get('window');

interface AudioTrack {
  id: string;
  programIds?: string[];
  title: string;
  titleHi: string;
  category: 'raagas' | 'mantras' | 'lullabies' | 'brain' | 'sleep';
  categoryLabel: string;
  categoryLabelHi: string;
  badge?: string;
  badgeHi?: string;
  imageUrl: string;
  audioUrl?: string;
  duration: string;
  frequency: string;
  shortDesc: string;
  shortDescHi: string;
  fullDesc: string;
  fullDescHi: string;
  fetalBenefit: string;
  fetalBenefitHi: string;
  instrument: string;
  instrumentHi: string;
}

const AUDIO_TRACKS: AudioTrack[] = [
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
  {
    id: 'a3',
    title: 'Kanha Sweet Womb Lullaby',
    titleHi: 'कान्हा की मीठी गर्भ लोरी',
    category: 'lullabies',
    categoryLabel: 'Womb Lullabies',
    categoryLabelHi: 'गर्भ लोरी',
    badge: 'NEW',
    badgeHi: 'नया',
    imageUrl: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=500&auto=format&fit=crop&q=80',
    duration: '10 mins',
    frequency: 'Theta Wave Soothing',
    shortDesc: 'Gentle maternal hum and flute melody that lulls your baby into sweet womb slumber.',
    shortDescHi: 'माँ की कोमल गुनगुनाहट और बांसुरी की धुन जो शिशु को गर्भ में मीठी नींद की ओर ले जाती है।',
    fullDesc:
      'A mother’s voice and melodic humming are the very first sounds a fetus learns to love. This lullaby mimics the natural rhythm of the maternal pulse, making the womb feel safe, warm, and cocooned in unconditional love.',
    fullDescHi:
      'माँ की मधुर आवाज और ममतामयी लोरी वह प्रथम ध्वनि है जिसे शिशु गर्भ में पहचानता है। यह लोरी शिशु को गर्भ में पूर्ण सुरक्षा और मातृत्व के अगाध प्रेम का अनुभव कराती है।',
    fetalBenefit: 'Calms nighttime fetal kicks and supports healthy rapid eye movement (REM) sleep.',
    fetalBenefitHi: 'रात में शिशु की अत्यधिक हलचल को शांत कर गहरी और सुखद निद्रा में सहायक है।',
    instrument: 'Soft Acoustic Guitar & Bansuri',
    instrumentHi: 'बांसुरी व कोमल गिटार',
  },
  {
    id: 'a4',
    title: 'Saraswati Medha Suktam: Fetal Brain Power',
    titleHi: 'सरस्वती मेधा सूक्त व मस्तिष्क तरंगें',
    category: 'brain',
    categoryLabel: 'Brain Stimulation',
    categoryLabelHi: 'मस्तिष्क विकास',
    badge: 'IQ BOOSTER',
    badgeHi: 'आई-क्यू बूस्टर',
    imageUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=500&auto=format&fit=crop&q=80',
    duration: '18 mins',
    frequency: 'Gamma Resonance',
    shortDesc: 'Ancient Vedic hymn for neuro-cognitive synapse formation and prenatal memory retention.',
    shortDescHi: 'शिशु के मस्तिष्क की तंत्रिकाओं और स्मरण शक्ति को विकसित करने वाला प्राचीन वैदिक सूक्त।',
    fullDesc:
      'Medha Suktam invokes the divine faculty of memory, wisdom, and cognitive sharpness. Neuroscience confirms that complex acoustic rhythms played during the second and third trimesters enhance fetal dendritic branching and synaptic density.',
    fullDescHi:
      'मेधा सूक्त स्मरण शक्ति, बुद्धिमत्ता और एकाग्रता का आह्वान करता है। न्यूरोसाइंस प्रमाणित करता है कि गर्भावस्था में शास्त्रीय नाद सुनने से शिशु के मस्तिष्क की तंत्रिकाएं तेजी से जुड़ती हैं।',
    fetalBenefit: 'Stimulates auditory cortex and enhances future post-birth language comprehension.',
    fetalBenefitHi: 'शिशु के मस्तिष्क के श्रवण और भाषा केंद्रों को जन्म से पूर्व ही सशक्त बनाता है।',
    instrument: 'Veena, Sitar & Chanting',
    instrumentHi: 'वीणा, सितार व पावन मंत्र',
  },
  {
    id: 'a5',
    title: 'Raag Bhairavi Night Sleep Meditation',
    titleHi: 'शास्त्रीय भैरवी व गहन विश्राम',
    category: 'sleep',
    categoryLabel: 'Sleep & Calm',
    categoryLabelHi: 'निद्रा व शांति',
    imageUrl: 'https://images.unsplash.com/photo-1544717305-2782549b5136?w=500&auto=format&fit=crop&q=80',
    duration: '20 mins',
    frequency: '432Hz Deep Rest',
    shortDesc: 'Gentle sitar and tanpura frequencies that relieve maternal insomnia and soothe baby.',
    shortDescHi: 'सितार और तानपुरे की शांत तरंगें जो अनिद्रा दूर कर माँ और शिशु को गहरी शांति देती हैं।',
    fullDesc:
      'Designed for evening wind-down and bedtime, Raag Bhairavi dissolves pregnancy anxiety and helps the mother sink into deep restorative sleep. When the mother sleeps deeply, optimal blood and nutrient flow reach the placenta.',
    fullDescHi:
      'शाम और रात्रि के समय सुनने हेतु राग भैरवी गर्भावस्था के तनाव को मिटाकर गहरी नींद लाता है। जब माँ गहरी नींद में होती है, तो प्लेसेंटा तक रक्त और पोषण का प्रवाह सर्वोत्तम होता है।',
    fetalBenefit: 'Induces delta waves for deep cell regeneration and healthy fetal weight growth.',
    fetalBenefitHi: 'गहन विश्राम में शिशु का शारीरिक और कोशिकीय विकास तीव्र गति से होता है।',
    instrument: 'Sitar, Santoor & Water Stream',
    instrumentHi: 'सितार, संतूर व जल प्रवाह',
  },
  {
    id: 'a_par_1',
    programIds: ['parenting'],
    title: 'Santan Values Morning Shloka & Calm',
    titleHi: 'संतान वैल्यूज प्रातः श्लोक व शांति',
    category: 'mantras',
    categoryLabel: 'Vedic Mantras',
    categoryLabelHi: 'वैदिक मंत्र',
    badge: 'PARENTING',
    badgeHi: 'पेरेंटिंग',
    imageUrl: 'https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?w=500&auto=format&fit=crop&q=80',
    duration: '10 mins',
    frequency: '432Hz Morning Calm',
    shortDesc: 'Gentle Sanskrit values chanting to start your child’s morning with focus and gratitude.',
    shortDescHi: 'बच्चे के दिन की शांत और संस्कारयुक्त शुरुआत के लिए मधुर वैदिक श्लोक।',
    fullDesc:
      'Playing soft Sanskrit affirmations and shlokas during morning breakfast or play creates a peaceful household rhythm and builds early memory and listening skills.',
    fullDescHi:
      'सुबह के समय मधुर श्लोक सुनने से घर में शांत वातावरण बनता है और बच्चे की एकाग्रता व श्रवण शक्ति बढ़ती है।',
    fetalBenefit: 'Builds calm morning discipline and emotional grounding for children.',
    fetalBenefitHi: 'बच्चों में शांत दिनचर्या और सकारात्मक भावों का विकास करता है।',
    instrument: 'Flute & Soft Vocal Chanting',
    instrumentHi: 'बांसुरी व कोमल स्वर',
  },
  {
    id: 'a_par_2',
    programIds: ['parenting'],
    title: 'Bedtime Story & Calm Sleep Melody',
    titleHi: 'शुभ रात्रि कहानी व शांत लोरी',
    category: 'sleep',
    categoryLabel: 'Sleep & Calm',
    categoryLabelHi: 'निद्रा व शांति',
    badge: 'BEDTIME',
    badgeHi: 'रात्रि विश्राम',
    imageUrl: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=500&auto=format&fit=crop&q=80',
    duration: '14 mins',
    frequency: 'Theta Wind-Down',
    shortDesc: 'Screen-free bedtime audio to help toddlers and kids settle into deep, calm sleep.',
    shortDescHi: 'स्क्रीन-मुक्त रात्रि विश्राम संगीत जो बच्चों को गहरी और शांत नींद में ले जाता है।',
    fullDesc:
      'Designed for the Calm Bedtime Routine in the Parenting Programme, this soothing melody lowers evening hyperactivity and prepares children for restful sleep.',
    fullDescHi:
      'पेरेंटिंग कार्यक्रम की शांत रात्रि दिनचर्या के लिए निर्मित यह संगीत बच्चों की चंचलता कम कर सुखद नींद में मदद करता है।',
    fetalBenefit: 'Supports consistent 8:30 PM screen-free bedtime habits.',
    fetalBenefitHi: 'नियमित स्क्रीन-मुक्त शयन दिनचर्या बनाने में सहायक।',
    instrument: 'Santoor & Bansuri',
    instrumentHi: 'संतूर व बांसुरी',
  },
  {
    id: 'a_pro_1',
    programIds: ['prodigy'],
    title: '0–36m Rhythmic Phonetics & Brain Beats',
    titleHi: '0–36 माह ध्वनि व मस्तिष्क लय',
    category: 'brain',
    categoryLabel: 'Brain Stimulation',
    categoryLabelHi: 'मस्तिष्क विकास',
    badge: 'PRODIGY',
    badgeHi: 'प्रॉडिजी',
    imageUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=500&auto=format&fit=crop&q=80',
    duration: '12 mins',
    frequency: 'Cognitive Rhythm',
    shortDesc: 'Structured acoustic patterns that stimulate early auditory & language pathways (0–36m).',
    shortDescHi: 'शिशु के प्रारंभिक श्रवण और भाषा केंद्रों को सक्रिय करने वाली लयबद्ध ध्वनियाँ।',
    fullDesc:
      'Curated for the Prodigy Early Neuro & Motor Development programme to support sensory, language, and cognitive neural connections.',
    fullDescHi:
      'प्रॉडिजी अर्ली न्यूरो और मोटर डेवलपमेंट कार्यक्रम के अंतर्गत संवेदी और संज्ञानात्मक विकास हेतु विशेष ऑडियो।',
    fetalBenefit: 'Enhances early auditory discrimination and speech readiness.',
    fetalBenefitHi: 'प्रारंभिक भाषा और ध्वनि पहचान क्षमता को बढ़ाता है।',
    instrument: 'Acoustic Chimes & Veena',
    instrumentHi: 'स्वर तरंग व वीणा',
  },
  {
    id: 'a_pn_1',
    programIds: ['post_natal', 'bal_sanskar'],
    title: 'Sutika Healing & Newborn Lullaby',
    titleHi: 'सूतिका विश्राम व नवजात लोरी',
    category: 'lullabies',
    categoryLabel: 'Womb Lullabies',
    categoryLabelHi: 'शिशु लोरी',
    badge: 'POST-NATAL',
    badgeHi: 'प्रसवोत्तर',
    imageUrl: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=500&auto=format&fit=crop&q=80',
    duration: '15 mins',
    frequency: '432Hz Bonding',
    shortDesc: 'Gentle lullaby for Loi massage, breastfeeding calm, and mother-baby recovery.',
    shortDescHi: 'लोई मालिश, स्तनपान और माँ-शिशु के शांत विश्राम के लिए कोमल लोरी।',
    fullDesc:
      'Supports post-delivery maternal relaxation and comforts newborns during evening care routines.',
    fullDescHi:
      'प्रसवोत्तर माँ के विश्राम और नवजात शिशु की शांत देखभाल के लिए उपयुक्त।',
    fetalBenefit: 'Deepens mother-infant bonding and lowers evening fussiness.',
    fetalBenefitHi: 'माँ और शिशु के भावनात्मक जुड़ाव को गहरा करता है।',
    instrument: 'Bansuri & Tanpura',
    instrumentHi: 'बांसुरी व तानपुरा',
  },
  {
    id: 'a_beej_1',
    programIds: ['beej_sanskar', 'garbhdhaan_sanskar', 'garbhadhaan', 'astrology'],
    title: 'Beej Shuddhi & Santan Gopal Stotra',
    titleHi: 'बीज शुद्धि व संतान गोपाल स्तोत्र',
    category: 'mantras',
    categoryLabel: 'Vedic Mantras',
    categoryLabelHi: 'वैदिक मंत्र',
    badge: 'SACRED',
    badgeHi: 'पावन',
    imageUrl: 'https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?w=500&auto=format&fit=crop&q=80',
    duration: '16 mins',
    frequency: '528Hz Resonance',
    shortDesc: 'Sacred Vedic chanting for holistic purification, fertility calm, and positive sankalpa.',
    shortDescHi: 'संपूर्ण शुद्धि, मानसिक शांति और सकारात्मक संकल्प के लिए पावन वैदिक स्तोत्र।',
    fullDesc:
      'Traditional Vedic recitation tuned for couples preparing for conscious conception and planetary harmony.',
    fullDescHi:
      'सचेत गर्भधारण की तैयारी और ग्रह शांति के लिए पारंपरिक वैदिक स्तोत्र।',
    fetalBenefit: 'Calms nervous system and aligns daily meditation practice.',
    fetalBenefitHi: 'मन को शांत कर दैनिक साधना को सशक्त बनाता है।',
    instrument: 'Vedic Chanting & Tanpura',
    instrumentHi: 'वैदिक स्वर व तानपुरा',
  },
];

export const GarbhSanskarAudioScreen: React.FC = () => {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const { i18n } = useTranslation();
  const isHindi = i18n.language === 'hi';
  const activeProgramId = useAuthStore((s) => s.activeProgramId);
  const subscribedPrograms = useAuthStore((s) => s.subscribedPrograms);
  const userPhone = useAuthStore((s) => s.user?.phone || s.phoneNumber);

  const courseAudioDefaults = AUDIO_TRACKS.filter((t) => {
    if (!t.programIds || t.programIds.length === 0) {
      return activeProgramId === 'garbh_sanskar' || (subscribedPrograms || []).includes('garbh_sanskar');
    }
    return (
      t.programIds?.includes(activeProgramId) ||
      (subscribedPrograms || []).some((pid) => t.programIds?.includes(pid))
    );
  });
  const initialTracks = courseAudioDefaults.length > 0 ? courseAudioDefaults : AUDIO_TRACKS;

  const route = useRoute<any>();
  const initialTrackParam = route?.params?.initialTrack as AudioTrack | undefined;
  const activityId = route?.params?.activityId as string | undefined;
  const routeDay = route?.params?.day as number | undefined;
  const targetActivityId = activityId || initialTrackParam?.id;

  const [tracks, setTracks] = useState<AudioTrack[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [activeTrack, setActiveTrack] = useState<AudioTrack | null>(initialTrackParam || null);
  const [isPlaying, setIsPlaying] = useState<boolean>(Boolean(initialTrackParam));
  const [isActivityCompleted, setIsActivityCompleted] = useState<boolean>(false);
  const [isShuffled, setIsShuffled] = useState<boolean>(false);
  const [isRepeating, setIsRepeating] = useState<boolean>(true);
  const [isFavTrack, setIsFavTrack] = useState<boolean>(false);
  const [isSavedTrack, setIsSavedTrack] = useState<boolean>(false);
  const [playbackSeconds, setPlaybackSeconds] = useState<number>(0);
  const [durationSeconds, setDurationSeconds] = useState<number>(300);
  const [streamError, setStreamError] = useState<boolean>(false);
  const videoRef = useRef<VideoRef>(null);

  useEffect(() => {
    let mounted = true;
    api
      .get('/api/v1/content/audios', { params: { programId: activeProgramId } })
      .then((res) => {
        if (!mounted) return;
        if (res?.data?.success && Array.isArray(res.data.data)) {
          const remote: AudioTrack[] = res.data.data
            .filter((a: any) => {
              const linked: string[] = Array.isArray(a.linkedCourses) ? a.linkedCourses : [];
              const progIds: string[] = Array.isArray(a.programIds) ? a.programIds : [];
              const allTargets = [a.programId, ...linked, ...progIds].filter(Boolean);
              if (allTargets.length === 0 || allTargets.includes('all')) return true;
              return allTargets.includes(activeProgramId);
            })
            .sort((a: any, b: any) => (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0));
          setTracks(remote);
        } else {
          setTracks(initialTracks);
        }
      })
      .catch(() => {
        if (mounted) setTracks(initialTracks);
      });
    return () => {
      mounted = false;
    };
  }, [activeProgramId]);

  const audioHeaderSubtitle =
    activeProgramId === 'parenting'
      ? isHindi
        ? 'संतान वैल्यूज, शांत संगीत व शयन लोरी'
        : 'Santan Values, Calm & Bedtime Audio'
      : activeProgramId === 'prodigy'
        ? isHindi
          ? '0–36 माह ध्वनि, राग व संज्ञानात्मक नाद'
          : '0–36m Phonetics, Ragas & Brain Beats'
        : activeProgramId === 'post_natal'
          ? isHindi
            ? 'सूतिका विश्राम व नवजात लोरी'
            : 'Post-Natal Healing & Newborn Lullabies'
          : isHindi
            ? '432Hz पवित्र राग, श्लोक व गर्भ लोरी'
            : '432Hz Healing Raagas, Shlokas & Lullabies';

  const categories = React.useMemo(() => {
    const base = [{ id: 'all', label: isHindi ? 'सभी नाद' : 'All Audio' }];
    const seen = new Set<string>(['all']);
    tracks.forEach((t: any) => {
      const catId = String(t.category || '').trim();
      if (!catId || seen.has(catId)) return;
      seen.add(catId);
      const label = (isHindi ? t.categoryLabelHi || t.categoryLabel : t.categoryLabel) || catId;
      base.push({ id: catId, label });
    });
    return base;
  }, [tracks, isHindi]);

  useEffect(() => {
    if (selectedCategory !== 'all' && !categories.some((c) => c.id === selectedCategory)) {
      setSelectedCategory('all');
    }
  }, [categories, selectedCategory]);

  const filteredTracks =
    selectedCategory === 'all'
      ? tracks
      : tracks.filter((t) => t.category === selectedCategory);

  // Fallback timer simulation only when track has no live audioUrl or stream failed
  useEffect(() => {
    let interval: NodeJS.Timeout;
    const hasLiveStream = Boolean(activeTrack?.audioUrl && !streamError);
    if (isPlaying && activeTrack && !hasLiveStream) {
      interval = setInterval(() => {
        setPlaybackSeconds((sec) => sec + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isPlaying, activeTrack, streamError]);

  const handleOpenPlayer = (track: AudioTrack) => {
    setActiveTrack({
      ...track,
      audioUrl:
        track.audioUrl ||
        'https://cdn.pixabay.com/download/audio/2022/05/16/audio_c89013e896.mp3',
    });
    setIsPlaying(true);
    setPlaybackSeconds(0);
    setDurationSeconds(300);
    setStreamError(false);
  };

  const handleSeekBy = (delta: number) => {
    const nextSec = Math.max(0, Math.min(durationSeconds, playbackSeconds + delta));
    setPlaybackSeconds(nextSec);
    if (activeTrack?.audioUrl && !streamError) {
      videoRef.current?.seek(nextSec);
    }
  };

  const formatSeconds = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const remaining = sec % 60;
    return `${mins}:${remaining < 10 ? '0' : ''}${remaining}`;
  };

  useEffect(() => {
    if (!targetActivityId) return;
    const programId = normalizeProgramKey(activeProgramId || 'beej_sanskar');
    AsyncStorage.getItem(`@astrobaby/activity_${programId}_day_${routeDay || 1}`)
      .then((raw) => {
        const ids: string[] = raw ? JSON.parse(raw)?.completedIds || [] : [];
        if (ids.includes(targetActivityId)) {
          setIsActivityCompleted(true);
        }
      })
      .catch(() => {});
  }, [targetActivityId, activeProgramId, routeDay]);

  const handleMarkActivityDone = async () => {
    if (!targetActivityId) return;
    const programId = normalizeProgramKey(activeProgramId || 'beej_sanskar');
    const dayNum = routeDay || 1;
    const now = new Date();
    const localKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const isoKey = now.toISOString().slice(0, 10);
    const cacheKeys = Array.from(
      new Set([
        `@astrobaby/activity_${programId}_day_${dayNum}`,
        `@astro_daily_progress_${programId}_${localKey}`,
        `@astro_daily_progress_${programId}_${isoKey}`,
        `@astrobaby/activity_${programId}_${isoKey}`,
      ])
    );

    try {
      await Promise.all(
        cacheKeys.map(async (key) => {
          const raw = await AsyncStorage.getItem(key);
          const parsed = raw ? JSON.parse(raw) : {};
          const prevIds: string[] = Array.isArray(parsed.completedIds) ? parsed.completedIds : [];
          if (!prevIds.includes(targetActivityId)) {
            await AsyncStorage.setItem(
              key,
              JSON.stringify({ ...parsed, completedIds: [...prevIds, targetActivityId] })
            );
          }
        })
      );
    } catch {}

    try {
      await api
        .post(`/api/v1/activities/${targetActivityId}/complete`, {
          phone: userPhone,
          programId,
          completed: true,
          day: dayNum,
        })
        .catch(() => {});
    } catch {}

    setIsActivityCompleted(true);
    Alert.alert(
      'Activity Completed! ⭐',
      'Great job completing this activity! Your progress has been updated.',
      [
        {
          text: 'Done',
          onPress: () => {
            setIsPlaying(false);
            setActiveTrack(null);
            navigation.goBack();
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={[styles.safeArea, initialTrackParam && { backgroundColor: '#0E0B1A' }]}>
      {!initialTrackParam && (
        <>
      {/* Royal Purple Curved Header (Matching Audio Banner Aesthetic) */}
      <View style={styles.bannerHeader}>
        <View style={styles.topNavRow}>
          <TouchableOpacity
            style={styles.backBtn}
            activeOpacity={0.8}
            onPress={() => navigation.goBack()}
          >
            <ArrowLeft size={22} color="#FFFFFF" />
            <Text style={styles.backBtnText}>{isHindi ? 'वापस' : 'Back'}</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.headerContentRow}>
          <View style={styles.headerTitleWrap}>
            <Text style={styles.screenTitle}>{isHindi ? 'ऑडियो संगीत' : 'Audio'}</Text>
            <Text style={styles.screenSubtitle}>{audioHeaderSubtitle}</Text>
          </View>

          {/* Headphone circle badge */}
          <View style={styles.headerIllustrationCircle}>
            <Headphones size={28} color="#7C3AED" />
          </View>
        </View>
      </View>

      {/* Category Pills Bar */}
      <View style={styles.categoriesBar}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryScroll}
        >
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat.id;
            return (
              <TouchableOpacity
                key={cat.id}
                style={[
                  styles.categoryPill,
                  isSelected && styles.categoryPillActive,
                ]}
                activeOpacity={0.8}
                onPress={() => setSelectedCategory(cat.id)}
              >
                <Text
                  style={[
                    styles.categoryText,
                    isSelected && styles.categoryTextActive,
                  ]}
                >
                  {cat.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Audio Tracks List */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {filteredTracks.length === 0 ? (
          <View style={{ paddingVertical: 40, alignItems: 'center' }}>
            <Text style={{ fontSize: 15, fontWeight: '700', color: '#4B5563' }}>
              {isHindi ? 'इस कोर्स के लिए अभी कोई ऑडियो उपलब्ध नहीं है।' : 'No audio tracks uploaded for this course yet.'}
            </Text>
          </View>
        ) : (
        filteredTracks.map((track) => {
          const isCurrentActive = activeTrack?.id === track.id && isPlaying;

          return (
            <View key={track.id} style={styles.audioCard}>
              {/* Badge if present */}
              {track.badge && (
                <View
                  style={[
                    styles.ribbonBadge,
                    track.badge === 'POPULAR'
                      ? styles.ribbonPopular
                      : styles.ribbonMustListen,
                  ]}
                >
                  <Text style={styles.ribbonText}>
                    {isHindi ? track.badgeHi || track.badge : track.badge}
                  </Text>
                </View>
              )}

              <View style={styles.cardMainRow}>
                {/* Left Album / Soundscape Artwork */}
                <View style={styles.imageDecorWrap}>
                  <Image
                    source={{ uri: track.imageUrl }}
                    style={styles.trackImage}
                    resizeMode="cover"
                  />
                  <View style={styles.imageBackingShape} />
                  <View style={styles.durationChip}>
                    <Text style={styles.durationChipText}>{track.duration}</Text>
                  </View>
                </View>

                {/* Right Content */}
                <View style={styles.contentCol}>
                  <Text style={styles.trackTitle} numberOfLines={2}>
                    {isHindi ? track.titleHi : track.title}
                  </Text>

                  <Text style={styles.shortSynopsis} numberOfLines={2}>
                    {isHindi ? track.shortDescHi : track.shortDesc}
                  </Text>

                  <View style={styles.actionRow}>
                    <TouchableOpacity
                      style={[
                        styles.tapToListenBtn,
                        isCurrentActive && styles.tapToListenBtnActive,
                      ]}
                      activeOpacity={0.85}
                      onPress={() => handleOpenPlayer(track)}
                    >
                      {isCurrentActive ? (
                        <>
                          <Pause size={14} color="#FFFFFF" />
                          <Text style={styles.tapToListenText}>
                            {isHindi ? 'चल रहा है...' : 'Playing...'}
                          </Text>
                        </>
                      ) : (
                        <>
                          <Play size={14} color="#FFFFFF" fill="#FFFFFF" />
                          <Text style={styles.tapToListenText}>
                            {isHindi ? 'सुनने के लिए टैप करें' : 'Tap to Listen'}
                          </Text>
                        </>
                      )}
                    </TouchableOpacity>

                    <Text style={styles.frequencyTag}>{(track.frequency || '432Hz').split(' ')[0]}</Text>
                  </View>
                </View>
              </View>
            </View>
          );
        })
        )}

        {/* Bottom Science / Vedic Sound Card */}
        <View style={styles.soundBenefitCard}>
          <Sparkles size={20} color="#7C3AED" />
          <Text style={styles.soundBenefitTitle}>
            {isHindi
              ? '432Hz नाद से शिशु को क्या लाभ होता है?'
              : 'Why 432Hz Frequencies Matter for Baby?'}
          </Text>
          <Text style={styles.soundBenefitText}>
            {isHindi
              ? '432Hz प्राकृतिक ब्रह्मांडीय आवृत्ति है जो माँ के दिल की धड़कन और सांसों को संतुलित करती है। यह संगीत गर्भ जल में सूक्ष्म शांतिदायक तरंगे उत्पन्न कर शिशु के मस्तिष्क को तनावमुक्त बनाता है।'
              : '432Hz is the natural harmonic frequency that aligns with maternal resting heartbeat. It transmits gentle acoustic micro-vibrations through the amniotic fluid, nurturing calm neural networks.'}
          </Text>
        </View>
      </ScrollView>
        </>
      )}

      {/* Complete Interactive Audio Player Modal */}
      <Modal
        visible={activeTrack !== null}
        animationType={initialTrackParam ? 'none' : 'slide'}
        transparent={true}
        onRequestClose={() => {
          setIsPlaying(false);
          setActiveTrack(null);
          if (initialTrackParam) navigation.goBack();
        }}
      >
        <View style={[styles.darkModalContainer, { paddingTop: Math.max(insets.top, 36) }]}>
          <View style={styles.darkGlowTopLeft} pointerEvents="none" />
          <View style={styles.darkGlowTopRight} pointerEvents="none" />
          <View style={styles.darkTopBar}>
            <TouchableOpacity
              style={[styles.darkIconBtn, { zIndex: 20 }]}
              hitSlop={{ top: 14, bottom: 14, left: 14, right: 14 }}
              onPress={() => {
                setIsPlaying(false);
                setActiveTrack(null);
                if (initialTrackParam) navigation.goBack();
              }}
            >
              <X size={24} color="#FFFFFF" />
            </TouchableOpacity>
            <View style={{ alignItems: 'center', flex: 1 }}>
              <Text style={styles.darkTopOverline}>PLAYING FROM GUIDED AUDIO</Text>
              <Text style={styles.darkTopSubtitle} numberOfLines={1}>
                {activeTrack
                  ? String(
                      (isHindi ? activeTrack.categoryLabelHi : activeTrack.categoryLabel) ||
                        activeTrack.categoryLabel ||
                        'RAGAS & MELODIES'
                    ).toUpperCase()
                  : 'RAGAS & MELODIES'}
              </Text>
            </View>
            <View style={styles.darkIconBtn}>
              <MoreHorizontal size={20} color="#FFFFFF" />
            </View>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.darkScroll}
          >
            {activeTrack && (
              <>
                <View style={styles.artworkWrap}>
                  <Image
                    source={{ uri: activeTrack.imageUrl }}
                    style={styles.artworkImg}
                    resizeMode="cover"
                  />
                </View>

                <View style={styles.darkTitleRow}>
                  <View style={{ flex: 1, paddingRight: 12 }}>
                    <Text style={styles.darkTitle}>
                      {isHindi ? (activeTrack.titleHi || activeTrack.title) : activeTrack.title}
                    </Text>
                    <Text style={styles.darkSubtitle}>
                      {isHindi ? (activeTrack.instrumentHi || activeTrack.instrument || 'Sacred Sound') : (activeTrack.instrument || 'Sacred Sound')} • {activeTrack.duration || '15m'}
                    </Text>
                  </View>
                  <TouchableOpacity onPress={() => setIsFavTrack((p) => !p)} style={{ padding: 6 }}>
                    <Heart
                      size={22}
                      color={isFavTrack ? '#1DB954' : '#9CA3AF'}
                      fill={isFavTrack ? '#1DB954' : 'transparent'}
                    />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => setIsSavedTrack((p) => !p)} style={{ padding: 6 }}>
                    <PlusCircle size={22} color={isSavedTrack ? '#1DB954' : '#D1D5DB'} />
                  </TouchableOpacity>
                </View>

                <View style={styles.darkProgressWrap}>
                  <View style={styles.darkProgressTrack}>
                    <View
                      style={[
                        styles.darkProgressFill,
                        { width: `${Math.min(100, (playbackSeconds / Math.max(1, durationSeconds)) * 100)}%` },
                      ]}
                    />
                    <View
                      style={[
                        styles.darkProgressThumb,
                        { left: `${Math.min(100, (playbackSeconds / Math.max(1, durationSeconds)) * 100)}%` },
                      ]}
                    />
                  </View>
                  <View style={styles.darkTimeRow}>
                    <Text style={styles.darkTimeText}>{formatSeconds(playbackSeconds)}</Text>
                    <Text style={styles.darkTimeText}>{activeTrack.duration}</Text>
                  </View>
                </View>

                {activeTrack.audioUrl && !streamError && (
                  <Video
                    ref={videoRef}
                    source={{ uri: activeTrack.audioUrl }}
                    paused={!isPlaying}
                    repeat={isRepeating}
                    playInBackground={false}
                    ignoreSilentSwitch="ignore"
                    onLoad={(meta) => {
                      if (meta?.duration && meta.duration > 0) {
                        setDurationSeconds(Math.round(meta.duration));
                      }
                    }}
                    onProgress={(prog) => {
                      if (typeof prog?.currentTime === 'number') {
                        setPlaybackSeconds(Math.floor(prog.currentTime));
                      }
                    }}
                    onEnd={() => {
                      if (!isRepeating) {
                        setIsPlaying(false);
                        setPlaybackSeconds(0);
                      }
                    }}
                    onError={() => {
                      setStreamError(true);
                    }}
                    style={{ width: 0, height: 0, opacity: 0 }}
                  />
                )}

                <View style={styles.darkControlsRow}>
                  <TouchableOpacity onPress={() => setIsShuffled((p) => !p)} style={{ padding: 8 }}>
                    <Shuffle size={20} color={isShuffled ? '#1DB954' : '#D1D5DB'} />
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.darkSkipBtn}
                    onPress={() => handleSeekBy(-10)}
                  >
                    <RotateCcw size={22} color="#FFFFFF" />
                    <Text style={styles.darkSkipTxt}>-10s</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.darkPlayBtn}
                    activeOpacity={0.85}
                    onPress={() => setIsPlaying(!isPlaying)}
                  >
                    {isPlaying ? (
                      <Pause size={26} color="#000000" fill="#000000" />
                    ) : (
                      <Play size={26} color="#000000" fill="#000000" />
                    )}
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.darkSkipBtn}
                    onPress={() => handleSeekBy(10)}
                  >
                    <RotateCw size={22} color="#FFFFFF" />
                    <Text style={styles.darkSkipTxt}>+10s</Text>
                  </TouchableOpacity>

                  <TouchableOpacity onPress={() => setIsRepeating((p) => !p)} style={{ padding: 8 }}>
                    <Repeat size={20} color={isRepeating ? '#1DB954' : '#9CA3AF'} />
                  </TouchableOpacity>
                </View>

                <Text style={styles.darkStatusCaption}>
                  {isPlaying
                    ? isHindi
                      ? 'पवित्र नाद चल रहा है • शांत रहें'
                      : 'Playing Sacred Sound • Stay Mindful'
                    : isHindi
                      ? 'सुनने के लिए प्ले दबाएं'
                      : 'Tap Play to Begin Audio Session'}
                </Text>

                {/* Dark Benefit & Sacred Description */}
                <View style={styles.darkBenefitBox}>
                  <View style={styles.benefitHeader}>
                    <Brain size={18} color="#1DB954" />
                    <Text style={styles.darkBenefitTitle}>
                      {isHindi ? 'शिशु के मस्तिष्क को लाभ' : 'Fetal Auditory & Cognitive Benefit'}
                    </Text>
                  </View>
                  <Text style={styles.darkBenefitText}>
                    {isHindi ? activeTrack.fetalBenefitHi : activeTrack.fetalBenefit}
                  </Text>
                </View>

                <Text style={styles.darkDescText}>
                  {isHindi ? activeTrack.fullDescHi : activeTrack.fullDesc}
                </Text>

                {(activityId || initialTrackParam) && (
                  <TouchableOpacity
                    style={[
                      styles.completeActivityBtn,
                      isActivityCompleted && { backgroundColor: '#16A34A' },
                    ]}
                    onPress={handleMarkActivityDone}
                    activeOpacity={0.85}
                  >
                    <View style={styles.completeActivityBtnContent}>
                      {isActivityCompleted && (
                        <CheckCircle2 size={20} color="#FFFFFF" style={{ marginRight: 8 }} />
                      )}
                      <Text style={styles.completeActivityBtnText}>
                        {isActivityCompleted
                          ? isHindi
                            ? 'गतिविधि पूर्ण हुई'
                            : 'Activity Completed'
                          : isHindi
                          ? 'गतिविधि पूर्ण चिह्नित करें'
                          : 'Mark Activity as Done'}
                      </Text>
                    </View>
                  </TouchableOpacity>
                )}
              </>
            )}
          </ScrollView>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  bannerHeader: {
    backgroundColor: '#7C3AED', // Deep Royal Violet matching Audio Banner
    paddingTop: 12,
    paddingBottom: 22,
    paddingHorizontal: 16,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  topNavRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 4,
  },
  backBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  headerContentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  headerTitleWrap: {
    flex: 1,
  },
  screenTitle: {
    fontSize: 26,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: -0.5,
  },
  screenSubtitle: {
    fontSize: 13,
    color: '#EDE9FE',
    marginTop: 4,
    fontWeight: '600',
  },
  headerIllustrationCircle: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 3,
  },
  categoriesBar: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  categoryScroll: {
    paddingHorizontal: 16,
    gap: 8,
  },
  categoryPill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: '#F1F5F9',
  },
  categoryPillActive: {
    backgroundColor: '#1E1B4B',
  },
  categoryText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#64748B',
  },
  categoryTextActive: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
    gap: 16,
  },
  audioCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
    position: 'relative',
    overflow: 'hidden',
  },
  ribbonBadge: {
    position: 'absolute',
    top: 0,
    left: 0,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderBottomRightRadius: 10,
    zIndex: 10,
  },
  ribbonPopular: {
    backgroundColor: '#7C3AED',
  },
  ribbonMustListen: {
    backgroundColor: '#DB2777',
  },
  ribbonText: {
    color: '#FFFFFF',
    fontSize: 9.5,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  cardMainRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  imageDecorWrap: {
    width: 100,
    height: 100,
    borderRadius: 16,
    position: 'relative',
    overflow: 'hidden',
  },
  trackImage: {
    width: '100%',
    height: '100%',
    borderRadius: 16,
  },
  imageBackingShape: {
    position: 'absolute',
    bottom: -15,
    left: -15,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(124, 58, 237, 0.2)',
  },
  durationChip: {
    position: 'absolute',
    bottom: 6,
    right: 6,
    backgroundColor: 'rgba(15, 23, 42, 0.75)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  durationChipText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
  },
  contentCol: {
    flex: 1,
    justifyContent: 'space-between',
  },
  trackTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0F172A',
    lineHeight: 20,
  },
  shortSynopsis: {
    fontSize: 12,
    color: '#64748B',
    lineHeight: 16,
    marginTop: 4,
    marginBottom: 10,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tapToListenBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#7C3AED',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 16,
    shadowColor: '#7C3AED',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 2,
  },
  tapToListenBtnActive: {
    backgroundColor: '#059669',
    shadowColor: '#059669',
  },
  tapToListenText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  frequencyTag: {
    fontSize: 11,
    fontWeight: '700',
    color: '#94A3B8',
  },
  soundBenefitCard: {
    backgroundColor: '#FAF5FF',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E9D5FF',
    marginTop: 8,
  },
  soundBenefitTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#5B21B6',
    marginTop: 6,
    textAlign: 'center',
  },
  soundBenefitText: {
    fontSize: 12,
    color: '#6B21A8',
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 18,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
    justifyContent: 'flex-end',
  },
  playerModalCard: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    maxHeight: '90%',
    paddingTop: 20,
    paddingHorizontal: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    paddingBottom: 14,
    marginBottom: 12,
  },
  modalCategory: {
    fontSize: 12,
    fontWeight: '700',
    color: '#7C3AED',
    textTransform: 'uppercase',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#0F172A',
    marginTop: 2,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 10,
  },
  modalHeroImage: {
    width: '100%',
    height: 180,
    borderRadius: 16,
    marginBottom: 16,
  },
  playerControlsCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 16,
  },
  playerProgressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 14,
  },
  timerText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#64748B',
  },
  progressTrack: {
    flex: 1,
    height: 6,
    backgroundColor: '#E2E8F0',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#7C3AED',
    borderRadius: 3,
  },
  mainControlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  secondaryControlBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 8,
  },
  skipText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#64748B',
    marginTop: 2,
  },
  mainPlayBtn: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#7C3AED',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#7C3AED',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 3,
  },
  instrumentBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FAF5FF',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
  },
  instrumentText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#6B21A8',
  },
  benefitCard: {
    backgroundColor: '#FAF5FF',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E9D5FF',
    marginBottom: 16,
  },
  benefitHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  benefitTitle: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#5B21B6',
  },
  benefitText: {
    fontSize: 12.5,
    color: '#6B21A8',
    lineHeight: 18,
    fontWeight: '500',
  },
  fullDescText: {
    fontSize: 14,
    lineHeight: 22,
    color: '#334155',
    marginBottom: 16,
  },
  darkModalContainer: {
    flex: 1,
    backgroundColor: '#121212',
    paddingTop: 18,
  },
  darkGlowTopLeft: {
    position: 'absolute',
    top: -40,
    left: -60,
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: 'rgba(20, 74, 82, 0.55)',
  },
  darkGlowTopRight: {
    position: 'absolute',
    top: -20,
    right: -60,
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: 'rgba(130, 68, 28, 0.45)',
  },
  darkTopBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingBottom: 10,
  },
  darkIconBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  darkTopOverline: {
    fontSize: 10,
    fontWeight: '700',
    color: '#9CA3AF',
    letterSpacing: 1,
  },
  darkTopSubtitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#FFFFFF',
    marginTop: 2,
  },
  darkScroll: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  artworkWrap: {
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 22,
  },
  artworkImg: {
    width: 210,
    height: 210,
    borderRadius: 16,
  },
  darkTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  darkTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#FFFFFF',
    lineHeight: 26,
  },
  darkSubtitle: {
    fontSize: 12.5,
    color: '#9CA3AF',
    marginTop: 3,
    fontWeight: '600',
  },
  darkProgressWrap: {
    marginBottom: 14,
  },
  darkProgressTrack: {
    height: 4,
    borderRadius: 2,
    backgroundColor: '#3E3E3E',
    marginBottom: 8,
    position: 'relative',
    justifyContent: 'center',
  },
  darkProgressFill: {
    height: '100%',
    borderRadius: 2,
    backgroundColor: '#1DB954',
  },
  darkProgressThumb: {
    position: 'absolute',
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#1DB954',
    marginLeft: -6,
  },
  darkTimeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  darkTimeText: {
    fontSize: 11.5,
    fontWeight: '600',
    color: '#9CA3AF',
  },
  darkControlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginVertical: 8,
  },
  darkSkipBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  darkSkipTxt: {
    fontSize: 10,
    fontWeight: '700',
    color: '#D1D5DB',
  },
  darkPlayBtn: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#1DB954',
    alignItems: 'center',
    justifyContent: 'center',
  },
  darkStatusCaption: {
    textAlign: 'center',
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 6,
    marginBottom: 18,
    fontWeight: '600',
  },
  darkBenefitBox: {
    backgroundColor: '#1E1E1E',
    borderRadius: 16,
    padding: 15,
    borderWidth: 1,
    borderColor: '#2E2E2E',
    marginBottom: 14,
  },
  darkBenefitTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  darkBenefitText: {
    fontSize: 13.5,
    color: '#D1D5DB',
    lineHeight: 20,
    marginTop: 6,
  },
  darkDescText: {
    fontSize: 14,
    color: '#9CA3AF',
    lineHeight: 22,
  },
  completeActivityBtn: {
    backgroundColor: '#1DB954',
    paddingVertical: 16,
    borderRadius: 24,
    alignItems: 'center',
    marginTop: 22,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  completeActivityBtnContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  completeActivityBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
});
