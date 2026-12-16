import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Image,
  Alert,
  Animated,
  Platform,
  Linking,
  Dimensions,
} from 'react-native';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { AppStackParamList } from '~/app/navigation/types';
import {
  ChevronLeft,
  PlayCircle,
  PauseCircle,
  BookOpen,
  Music,
  CheckCircle2,
  Sparkles,
  RotateCcw,
  RotateCw,
  Shuffle,
  Repeat,
  Heart,
  PlusCircle,
  MoreHorizontal,
  Volume2,
  VolumeX,
  SkipBack,
  SkipForward,
  Play,
  Pause,
  Clock,
  Flower2,
  ThumbsUp,
  Maximize2,
  Settings,
  Cast,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Video, { VideoRef } from 'react-native-video';
import CastContext, { CastButton, useRemoteMediaClient } from 'react-native-google-cast';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { api, baseURL } from '~/shared/api';
import { ParchmentStoryReader } from '~/features/library/components/ParchmentStoryReader';
import { useAuthStore } from '~/store/useAuthStore';
import { COURSE_ACTIVITIES, normalizeProgramKey } from '../data/courseActivities';

type ActivityDetailRouteProp = RouteProp<AppStackParamList, 'ActivityDetail'>;

interface ContentBlock {
  type: 'video' | 'image' | 'text' | 'steps';
  url?: string;
  text?: string;
  steps?: string[];
}

interface ActivityDetail {
  id: string;
  title: string;
  type: string;
  contentType?: 'audio' | 'video' | 'photo' | 'reading' | 'quiz' | 'meeting';
  duration: string;
  color: string;
  iconName: string;
  bannerUrl?: string;
  thumbnailUrl?: string;
  audioUrl?: string;
  storyText?: string;
  moralText?: string;
  galleryPhotos?: Array<{ id: string; url: string; caption?: string }>;
  mediaItems?: Array<{ id?: string; type: 'video' | 'image'; url: string; caption?: string; title?: string }>;
  readingPages?: Array<{ id: string; pageNumber: number; heading: string; body: string; imageUrl?: string }>;
  quizConfig?: {
    instructions?: string;
    passingPercentage?: number;
    showAnswersAfterSubmit?: boolean;
    displayMode?: 'one_by_one' | 'all';
    questions: Array<{
      id: string;
      questionText: string;
      explanation?: string;
      options: Array<{ id: string; label: string; text: string; isCorrect: boolean }>;
    }>;
  };
  quiz?: {
    question: string;
    options: string[];
    correctIndex: number;
  };
  contentBlocks: ContentBlock[];
}

const resolveMediaUrl = (url?: string): string => {
  if (!url) return '';
  return /^https?:\/\//i.test(url)
    ? url
    : `${baseURL}${url.startsWith('/') ? '' : '/'}${url}`;
};

const getIcon = (name: string, size: number, color: string) => {
  switch (name) {
    case 'PlayCircle': return <PlayCircle size={size} color={color} />;
    case 'BookOpen': return <BookOpen size={size} color={color} />;
    case 'CheckCircle2': return <CheckCircle2 size={size} color={color} />;
    case 'Music': return <Music size={size} color={color} />;
    default: return <Sparkles size={size} color={color} />;
  }
};

const FALLBACK_DETAILS: Record<string, ActivityDetail> = {
  '1': {
    id: '1',
    title: 'Vishnu Sahasranama',
    type: 'Vedic Chanting',
    duration: '15 mins',
    color: '#831843',
    iconName: 'PlayCircle',
    contentBlocks: [
      {
        type: 'text',
        text: 'Vishnu Sahasranama (1000 names of Lord Vishnu) produces sacred sound vibrations that stimulate fetal neural pathways, calms maternal blood pressure, and creates deep spiritual protection for the baby in the womb.',
      },
      {
        type: 'image',
        url: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?q=80&w=1000&auto=format&fit=crop',
      },
      {
        type: 'steps',
        steps: [
          'Sit in a comfortable cross-legged posture with back straight.',
          'Place your hands gently over your womb (Garbha) with love.',
          'Close your eyes and chant or listen with sincere devotional focus.',
          'Feel the divine vibrations connecting your heart with your baby.',
        ],
      },
    ],
  },
  '2': {
    id: '2',
    title: 'Morning Yognidra',
    type: 'Yoga & Relaxation',
    duration: '20 mins',
    color: '#0284C7',
    iconName: 'BookOpen',
    contentBlocks: [
      {
        type: 'text',
        text: 'Gentle prenatal breathing (Anulom Vilom & Bhramari) combined with deep conscious rest (Yognidra) maximizes oxygen delivery to the placenta and eliminates pregnancy stress.',
      },
      {
        type: 'image',
        url: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?q=80&w=1000&auto=format&fit=crop',
      },
      {
        type: 'steps',
        steps: [
          'Lie comfortably on your left side with pillow support.',
          'Inhale calm, peaceful energy through both nostrils.',
          'Practice 5 rounds of gentle Bhramari (humming bee breath).',
          'Release all physical tension as you drift into restorative Yognidra.',
        ],
      },
    ],
  },
  '3': {
    id: '3',
    title: 'Garbh Samvaad',
    type: 'Bonding Talk',
    duration: '10 mins',
    color: '#D97706',
    iconName: 'CheckCircle2',
    contentBlocks: [
      {
        type: 'text',
        text: 'Your baby can clearly recognize parents voices from the second trimester. Speaking positive affirmations directly shapes babys emotional security and intelligence.',
      },
      {
        type: 'image',
        url: 'https://images.unsplash.com/photo-1516627145497-ae6968895b74?q=80&w=1000&auto=format&fit=crop',
      },
      {
        type: 'steps',
        steps: [
          'Find a calm moment together with your partner or by yourself.',
          'Gently stroke your belly in a clockwise circular motion.',
          'Speak directly to baby: You are healthy, calm, wise, and deeply loved.',
          'Pause and notice babys gentle movements or flutter kicks.',
        ],
      },
    ],
  },
  '4': {
    id: '4',
    title: 'Evening Ragas',
    type: 'Music Therapy',
    duration: '30 mins',
    color: '#7C3AED',
    iconName: 'Music',
    contentBlocks: [
      {
        type: 'text',
        text: 'Vedic classical ragas (Raag Yaman, Raag Bilawal, and Raag Bhairav) played at 432Hz promote alpha brain waves in the fetus, inducing sound sleep and emotional stability.',
      },
      {
        type: 'image',
        url: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=1000&auto=format&fit=crop',
      },
      {
        type: 'steps',
        steps: [
          'Dim the lights and set a peaceful ambience.',
          'Play the soothing raga at a comfortable, soft volume.',
          'Breathe in sync with the slow melodic rhythm.',
          'End the session with Gayatri Mantra recitation.',
        ],
      },
    ],
  },
  par_1: {
    id: 'par_1',
    title: 'Muskaan Samvad',
    type: 'Positive Parenting • Communication',
    duration: '5 mins',
    color: '#0F766E',
    iconName: 'Sparkles',
    contentBlocks: [
      {
        type: 'text',
        text: 'Daily eye-contact and warm affectionate conversation builds secure attachment, confidence, and emotional safety in early childhood.',
      },
      {
        type: 'steps',
        steps: [
          'Sit at your child’s eye level without phones or distractions.',
          'Make gentle eye contact and greet them with a warm smile.',
          'Call your child lovingly by name and affirm one thing you appreciate today.',
        ],
      },
    ],
  },
  par_2: {
    id: 'par_2',
    title: 'Screen-Free Meal',
    type: 'Health, Nutrition & Discipline',
    duration: '20 mins',
    color: '#059669',
    iconName: 'CheckCircle2',
    contentBlocks: [
      {
        type: 'text',
        text: 'Mindful, screen-free family meals improve digestion, satiety awareness, and language development.',
      },
      {
        type: 'steps',
        steps: [
          'Keep TV, tablets, and phones switched off during mealtime.',
          'Talk about the colors, taste, and gratitude for the food.',
          'Encourage self-feeding at your child’s natural pace without pressure.',
        ],
      },
    ],
  },
  par_3: {
    id: 'par_3',
    title: 'Active Listening',
    type: 'Communication & Emotional Development',
    duration: '15 mins',
    color: '#0369A1',
    iconName: 'BookOpen',
    contentBlocks: [
      {
        type: 'text',
        text: 'Validating your child’s feelings before correcting behavior teaches emotional regulation and mutual respect.',
      },
      {
        type: 'steps',
        steps: [
          'Pause what you are doing when your child shares a feeling.',
          'Name the emotion calmly: "I see you are feeling frustrated because..."',
          'Offer a calm boundary or soothing hug once they feel heard.',
        ],
      },
    ],
  },
  par_4: {
    id: 'par_4',
    title: 'Santan Values Story',
    type: 'Values for Children (Santan Values)',
    duration: '15 mins',
    color: '#B45309',
    iconName: 'BookOpen',
    storyText:
      'One evening, little Aarav found a shiny brass bell near the temple courtyard. Though he wanted to keep it as a toy, his mother reminded him gently: "True strength is returning what belongs to another with a happy heart." When Aarav handed the bell back to the priest, everyone smiled warmly. Aarav felt a bright, proud warmth inside — stronger than keeping any toy.',
    moralText:
      'Honesty, kindness, and returning what is not ours builds fearless inner confidence and Santan values.',
    contentBlocks: [
      {
        type: 'text',
        text: 'Short evening stories rooted in kindness, honesty, and courage shape lifelong moral character.',
      },
      {
        type: 'steps',
        steps: [
          'Read the story aloud in a warm, expressive voice without screens.',
          'Ask one gentle question: "What would you do to help a friend?"',
          'End with a peaceful bedtime blessing.',
        ],
      },
    ],
  },
  par_5: {
    id: 'par_5',
    title: 'Calm Bedtime',
    type: 'Child Care & Managing Behaviour',
    duration: '15 mins',
    color: '#4338CA',
    iconName: 'Music',
    audioUrl: 'https://cdn.pixabay.com/download/audio/2022/05/16/audio_c89013e896.mp3',
    contentBlocks: [
      {
        type: 'text',
        text: 'A predictable wind-down routine lowers cortisol and supports deep restorative sleep for brain growth.',
      },
      {
        type: 'steps',
        steps: [
          'Dim lights 30 minutes before sleep and put away stimulating toys.',
          'Play the calming bedtime melody below at a soft, soothing volume.',
          'Sing along gently or recite a short shloka together.',
        ],
      },
    ],
  },
  par_6: {
    id: 'par_6',
    title: 'Mera Sitara Log',
    type: 'Building Confident Children',
    duration: '5 mins',
    color: '#0F766E',
    iconName: 'Sparkles',
    contentBlocks: [
      {
        type: 'text',
        text: 'Celebrate small daily wins (+10 Stars) to reinforce positive habits without harsh punishment.',
      },
      {
        type: 'steps',
        steps: [
          'Review one good habit your child practiced today.',
          'Praise their effort specifically ("You put your toys away so nicely!").',
          'Mark complete to add stars to your Mera Sitara Progress Tracker.',
        ],
      },
    ],
  },
};

export const ActivityDetailScreen: React.FC<any> = ({ navigation: propNavigation, route: propRoute }) => {
  let hookRoute: any = null;
  let hookNavigation: any = null;
  try {
    hookRoute = useRoute<ActivityDetailRouteProp>();
  } catch {}
  try {
    hookNavigation = useNavigation();
  } catch {}

  const navigation = propNavigation || hookNavigation;
  const route = propRoute || hookRoute;
  const insets = useSafeAreaInsets();
  const activeProgramId = useAuthStore((s) => s.activeProgramId);
  const userPhone = useAuthStore((s) => s.user?.phone || s.phoneNumber);

  const id = route?.params?.id || '1';
  const routeDay = route?.params?.day;
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<ActivityDetail | null>(null);
  const [isCompleted, setIsCompleted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [checkedSteps, setCheckedSteps] = useState<Record<number, boolean>>({});
  const [quizAnswers, setQuizAnswers] = useState<Record<string, string>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [photoIdx, setPhotoIdx] = useState(0);
  const [photoTimerSec, setPhotoTimerSec] = useState(0);
  const [photoTimerRunning, setPhotoTimerRunning] = useState(false);
  const [photoMuted, setPhotoMuted] = useState(false);
  const [storyFontSize, setStoryFontSize] = useState<number>(15);

  const [isPlaying, setIsPlaying] = useState(false);
  const [videoPlaying, setVideoPlaying] = useState(false);
  const [videoPosSec, setVideoPosSec] = useState(0);
  const [videoDurSec, setVideoDurSec] = useState(0);
  const [videoError, setVideoError] = useState<string | null>(null);
  const [videoLiked, setVideoLiked] = useState(false);
  const [videoRepeat, setVideoRepeat] = useState(false);
  const [videoRate, setVideoRate] = useState<number>(1);
  const [videoCcOn, setVideoCcOn] = useState(false);
  const [videoFullscreen, setVideoFullscreen] = useState(false);
  const playerVideoRef = useRef<VideoRef>(null);
  let castClient: ReturnType<typeof useRemoteMediaClient> = null;
  try {
    castClient = useRemoteMediaClient();
  } catch {
    castClient = null;
  }
  const [playbackSec, setPlaybackSec] = useState(0);
  const [durationSec, setDurationSec] = useState(180);
  const [isShuffled, setIsShuffled] = useState(false);
  const [isRepeating, setIsRepeating] = useState(true);
  const [isFavorite, setIsFavorite] = useState(false);
  const [isSavedToQueue, setIsSavedToQueue] = useState(false);
  const videoRef = useRef<VideoRef>(null);
  const pulseAnim = useRef(new Animated.Value(0)).current;
  const waveAnim1 = useRef(new Animated.Value(0.3)).current;
  const waveAnim2 = useRef(new Animated.Value(0.6)).current;
  const waveAnim3 = useRef(new Animated.Value(0.9)).current;

  useEffect(() => {
    if (!isPlaying) {
      pulseAnim.setValue(0);
      return;
    }
    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1, duration: 1200, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 0, duration: 1200, useNativeDriver: true }),
      ])
    );
    const waveLoop = Animated.loop(
      Animated.parallel([
        Animated.sequence([
          Animated.timing(waveAnim1, { toValue: 1, duration: 360, useNativeDriver: true }),
          Animated.timing(waveAnim1, { toValue: 0.25, duration: 360, useNativeDriver: true }),
        ]),
        Animated.sequence([
          Animated.timing(waveAnim2, { toValue: 0.3, duration: 420, useNativeDriver: true }),
          Animated.timing(waveAnim2, { toValue: 1, duration: 420, useNativeDriver: true }),
        ]),
        Animated.sequence([
          Animated.timing(waveAnim3, { toValue: 0.2, duration: 310, useNativeDriver: true }),
          Animated.timing(waveAnim3, { toValue: 0.95, duration: 310, useNativeDriver: true }),
        ]),
      ])
    );
    pulseLoop.start();
    waveLoop.start();
    return () => {
      pulseLoop.stop();
      waveLoop.stop();
    };
  }, [isPlaying, pulseAnim, waveAnim1, waveAnim2, waveAnim3]);

  const resolveLocalActivity = (actId: string): ActivityDetail => {
    if (FALLBACK_DETAILS[actId]) return FALLBACK_DETAILS[actId];
    for (const list of Object.values(COURSE_ACTIVITIES)) {
      const found = list.find((a) => a.id === actId);
      if (found) {
        const lower = found.title.toLowerCase();
        const isAudio =
          lower.includes('mantra') ||
          lower.includes('lullaby') ||
          lower.includes('stotra') ||
          lower.includes('rhyme') ||
          lower.includes('dhyan') ||
          lower.includes('jaap') ||
          lower.includes('listening') ||
          lower.includes('bedtime');
        const isStory =
          lower.includes('story') ||
          lower.includes('katha') ||
          lower.includes('values') ||
          lower.includes('reading') ||
          lower.includes('hobby') ||
          lower.includes('pampering') ||
          lower.includes('brainopedia');
        const isDietVideo =
          lower.includes('diet') || lower.includes('nutrition') || lower.includes('meal');
        return {
          id: found.id,
          title: found.title,
          type: isAudio
            ? 'Guided Audio & Chanting'
            : isStory
            ? 'Story Reading'
            : isDietVideo
            ? 'Diet & Nutrition • Video'
            : 'Guided Course Routine',
          duration: found.duration || '15 mins',
          color: found.color || '#0F766E',
          iconName: isAudio ? 'Music' : isStory ? 'BookOpen' : isDietVideo ? 'PlayCircle' : 'Sparkles',
          audioUrl: isAudio
            ? 'https://cdn.pixabay.com/download/audio/2022/05/16/audio_c89013e896.mp3'
            : undefined,
          storyText: isStory
            ? `Read "${found.title}" aloud in a warm, unhurried voice. Sharing value-based stories strengthens listening, emotional bonding, and imagination.`
            : undefined,
          moralText: isStory
            ? 'Every mindful story shared together builds trust, empathy, and lifelong Sanskar values.'
            : undefined,
          contentBlocks: [
            {
              type: 'text',
              text: isAudio
                ? `Settle into a calm space and play "${found.title}" to nurture peaceful focus and emotional harmony.`
                : isDietVideo
                ? `Follow this guided nutrition & Satvik diet video for "${found.title}".`
                : `Practice "${found.title}" mindfully today to support holistic growth and daily consistency.`,
            },
            ...(isDietVideo
              ? [
                  {
                    type: 'video' as const,
                    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
                  },
                ]
              : []),
            {
              type: 'steps',
              steps: [
                'Create a calm, screen-free environment.',
                `Spend ${found.duration || '15 mins'} practicing "${found.title}" with full warmth.`,
                'Mark this activity complete when done to update your progress.',
              ],
            },
          ],
        };
      }
    }
    return {
      id: actId,
      title: 'Guided Course Activity',
      type: 'Daily Practice',
      duration: '15 mins',
      color: '#0F766E',
      iconName: 'Sparkles',
      contentBlocks: [
        {
          type: 'text',
          text: 'Follow this guided activity mindfully to nurture bonding, calm focus, and healthy daily rhythm.',
        },
        {
          type: 'steps',
          steps: [
            'Create a calm, screen-free environment.',
            'Practice together with warmth and patience.',
            'Mark complete when done to update your progress.',
          ],
        },
      ],
    };
  };

  useEffect(() => {
    const vidUrl =
      data?.contentBlocks?.find((b) => b.type === 'video')?.url ||
      data?.mediaItems?.find((m) => m.type === 'video')?.url;
    if (!castClient || !vidUrl || !data) return;
    const resolved = resolveMediaUrl(vidUrl);
    setVideoPlaying(false);
    castClient
      .loadMedia({
        mediaInfo: {
          contentUrl: resolved,
          contentType: 'video/mp4',
          metadata: {
            type: 'generic',
            title: data.title,
          },
        },
      })
      .catch(() => {});
  }, [castClient, data]);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    setVideoPlaying(false);
    setVideoPosSec(0);
    setVideoDurSec(0);
    setVideoError(null);
    setIsPlaying(false);
    setPlaybackSec(0);
    setPhotoIdx(0);
    setQuizAnswers({});
    setQuizSubmitted(false);
    setCheckedSteps({});
    setIsCompleted(false);
    audioRedirectedRef.current = false;

    const fetchDetail = async () => {
      const localResolved = resolveLocalActivity(id);
      const programId = normalizeProgramKey(activeProgramId || 'beej_sanskar');
      const now = new Date();
      const localKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
      const isoKey = now.toISOString().slice(0, 10);
      try {
        const [pRaw, aRaw] = await Promise.all([
          AsyncStorage.getItem(`@astro_daily_progress_${programId}_${localKey}`),
          AsyncStorage.getItem(`@astrobaby/activity_${programId}_day_${routeDay || 1}`),
        ]);
        const pIds: string[] = pRaw ? JSON.parse(pRaw)?.completedIds || [] : [];
        const aIds: string[] = aRaw ? JSON.parse(aRaw)?.completedIds || [] : [];
        if (isMounted && (pIds.includes(id) || aIds.includes(id))) {
          setIsCompleted(true);
        }
      } catch {}

      try {
        const response = await api.get(`/api/v1/activities/${id}`, {
          params: {
            programId,
            ...(routeDay ? { day: routeDay } : {}),
          },
        });
        if (!isMounted) return;
        const remote = response.data?.data;
        if (
          response.data?.success &&
          remote &&
          remote.title &&
          remote.title !== 'Brainopedia Session'
        ) {
          setData(remote);
          const durStr = String(remote.duration || '').trim();
          const mmSs = durStr.match(/^(\d+):(\d{1,2})$/);
          if (mmSs) {
            setVideoDurSec(Number(mmSs[1]) * 60 + Number(mmSs[2]));
          } else {
            const minsMatch = durStr.match(/(\d+)/);
            if (minsMatch) setVideoDurSec(Number(minsMatch[1]) * 60);
          }
          if (remote.completed) setIsCompleted(true);
        } else {
          setData(localResolved);
        }
      } catch {
        if (isMounted) setData(localResolved);
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    fetchDetail();
    return () => {
      isMounted = false;
    };
  }, [id, routeDay, activeProgramId]);

  useEffect(() => {
    if (!photoTimerRunning) return;
    const t = setInterval(() => setPhotoTimerSec((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [photoTimerRunning]);

  const audioRedirectedRef = useRef(false);
  useEffect(() => {
    if (!data || audioRedirectedRef.current) return;
    const t = (data?.title || '').toLowerCase();
    const ty = (data?.type || '').toLowerCase();
    const isAudioMode =
      data?.contentType === 'audio' ||
      (!data?.contentType &&
        (Boolean(data?.audioUrl) ||
          data?.iconName === 'Music' ||
          t.includes('mantra') ||
          t.includes('lullaby') ||
          t.includes('chant') ||
          t.includes('stotra') ||
          t.includes('bedtime') ||
          t.includes('listening') ||
          t.includes('rhyme') ||
          t.includes('raga') ||
          t.includes('music') ||
          ty.includes('audio') ||
          ty.includes('chant')));
    if (isAudioMode && navigation?.replace) {
      audioRedirectedRef.current = true;
      const imgUrl =
        data.bannerUrl ||
        data.thumbnailUrl ||
        data.contentBlocks?.find((b) => b.type === 'image')?.url ||
        'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=1000&auto=format&fit=crop';
      const desc = data.contentBlocks?.find((b) => b.type === 'text')?.text || `Guided audio session for ${data.title}.`;
      navigation.replace('GarbhSanskarAudio', {
        activityId: data.id,
        day: routeDay,
        initialTrack: {
          id: data.id,
          title: data.title,
          titleHi: data.title,
          category: 'mantras',
          categoryLabel: data.type || 'Audio Session',
          categoryLabelHi: data.type || 'Audio Session',
          imageUrl: /^https?:\/\//i.test(imgUrl)
            ? imgUrl
            : `${baseURL}${imgUrl.startsWith('/') ? '' : '/'}${imgUrl}`,
          audioUrl: data.audioUrl,
          duration: data.duration || '15m',
          frequency: '432Hz',
          shortDesc: desc,
          shortDescHi: desc,
          fullDesc: desc,
          fullDescHi: desc,
          fetalBenefit: desc,
          fetalBenefitHi: desc,
          instrument: 'Sacred Sound',
          instrumentHi: 'Sacred Sound',
        },
      });
    }
  }, [data, navigation, routeDay]);

  const handleMarkDone = async () => {
    if (submitting) return;
    setSubmitting(true);
    try {
    const programId = normalizeProgramKey(activeProgramId || 'beej_sanskar');
    const now = new Date();
    const localKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const isoKey = now.toISOString().slice(0, 10);
    const cacheKeys = Array.from(
      new Set([
        `@astro_daily_progress_${programId}_${localKey}`,
        `@astro_daily_progress_${programId}_${isoKey}`,
        `@astrobaby/activity_${programId}_${isoKey}`,
        `@astrobaby/activity_${programId}_day_${routeDay || 1}`,
      ])
    );

    try {
      await Promise.all(
        cacheKeys.map(async (key) => {
          const raw = await AsyncStorage.getItem(key);
          const parsed = raw ? JSON.parse(raw) : {};
          const prevIds: string[] = Array.isArray(parsed.completedIds) ? parsed.completedIds : [];
          if (!prevIds.includes(id)) {
            await AsyncStorage.setItem(
              key,
              JSON.stringify({ ...parsed, completedIds: [...prevIds, id] })
            );
          }
        })
      );
    } catch {
      // ignore cache errors
    }

    try {
      await api
        .post(`/api/v1/activities/${id}/complete`, {
          phone: userPhone,
          programId,
          completed: true,
          ...(routeDay ? { day: routeDay } : {}),
        })
        .catch(() => {});
      if (id.startsWith('par_') || activeProgramId === 'parenting') {
        const ptRes = await api
          .get('/api/v1/activities/parenting/trackers', {
            params: userPhone ? { phone: userPhone } : undefined,
          })
          .catch(() => null);
        const pt = ptRes?.data?.data;
        const prevIds: string[] = Array.isArray(pt?.completedActivityIds) ? pt.completedActivityIds : [];
        if (!prevIds.includes(id)) {
          const nextIds = [...prevIds, id];
          const nextStars = (Number(pt?.stars) || 0) + 10;
          await api
            .post('/api/v1/activities/parenting/trackers', {
              phone: userPhone,
              completedActivityIds: nextIds,
              stars: nextStars,
            })
            .catch(() => {});
        }
      }
    } catch {
      // ignore
    }
    setIsCompleted(true);
    setSubmitting(false);
    Alert.alert(
      'Activity Completed! ⭐',
      'Great job completing this activity! Your progress has been updated.',
      [{ text: 'Done', onPress: () => navigation?.goBack?.() }]
    );
    } catch {
      setSubmitting(false);
    }
  };

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const activityMode: 'audio' | 'story' | 'quiz' | 'routine' = (() => {
    if (data?.contentType === 'quiz') return 'quiz';
    if (data?.contentType === 'reading') return 'story';
    if (data?.contentType === 'audio') return 'audio';
    if (data?.contentType === 'video' || data?.contentType === 'photo') return 'routine';
    const t = (data?.title || '').toLowerCase();
    const ty = (data?.type || '').toLowerCase();
    if (
      data?.audioUrl ||
      data?.iconName === 'Music' ||
      t.includes('mantra') ||
      t.includes('lullaby') ||
      t.includes('chant') ||
      t.includes('stotra') ||
      t.includes('bedtime') ||
      t.includes('listening') ||
      t.includes('rhyme') ||
      t.includes('raga') ||
      t.includes('music') ||
      ty.includes('audio') ||
      ty.includes('chant')
    ) {
      return 'audio';
    }
    if (
      data?.storyText ||
      t.includes('story') ||
      t.includes('katha') ||
      t.includes('reading') ||
      t.includes('hobby') ||
      t.includes('pampering') ||
      t.includes('brainopedia') ||
      t.includes('book') ||
      t.includes('values') ||
      ty.includes('story') ||
      ty.includes('reading') ||
      ty.includes('learning') ||
      ty.includes('self-care')
    ) {
      return 'story';
    }
    return 'routine';
  })();

  const renderContentBlock = (block: ContentBlock, index: number) => {
    switch (block.type) {
      case 'text': {
        const isMeditation =
          String(data?.title || '').toLowerCase().includes('meditation') ||
          String(data?.type || '').toLowerCase().includes('meditation') ||
          String(data?.title || '').toLowerCase().includes('nidra');
        if (isMeditation) {
          return (
            <View key={index} style={styles.meditationDescCard}>
              <View style={styles.stepsHeaderRow}>
                <Flower2 size={18} color="#C96D49" />
                <Text style={styles.meditationDescHeading}>Guided Meditation Note</Text>
              </View>
              <Text style={styles.meditationDescText}>{block.text}</Text>
            </View>
          );
        }
        return (
          <Text
            key={index}
            style={[
              styles.textContent,
              activityMode === 'audio' && { color: '#D1D5DB', fontSize: 14, lineHeight: 21 },
            ]}
          >
            {block.text}
          </Text>
        );
      }
      case 'image': {
        const imgUri = block.url
          ? /^https?:\/\//i.test(block.url)
            ? block.url
            : `${baseURL}${block.url.startsWith('/') ? '' : '/'}${block.url}`
          : '';
        if (!imgUri) return null;
        return (
          <View key={index} style={styles.imageWrapper}>
            <Image 
              source={{ uri: imgUri }} 
              style={styles.contentImage} 
              resizeMode="cover"
            />
          </View>
        );
      }
      case 'steps': {
        const isMeditation =
          String(data?.title || '').toLowerCase().includes('meditation') ||
          String(data?.type || '').toLowerCase().includes('meditation') ||
          String(data?.title || '').toLowerCase().includes('nidra');
        if (isMeditation) return null;
        const isDark = activityMode === 'audio';
        return (
          <View key={index} style={[styles.stepsContainer, isDark && styles.darkStepsContainer]}>
            <View style={styles.stepsHeaderRow}>
              <Flower2 size={18} color={isDark ? '#1DB954' : '#4B5563'} />
              <Text style={[styles.stepsTitle, isDark && { color: '#FFFFFF' }]}>
                Interactive Practice Checklist:
              </Text>
            </View>
            {block.steps?.map((step, stepIndex) => {
              const checked = !!checkedSteps[stepIndex];
              return (
                <TouchableOpacity
                  key={stepIndex}
                  style={[
                    styles.stepRow,
                    {
                      backgroundColor: isDark
                        ? checked
                          ? '#192D21'
                          : '#262626'
                        : checked
                        ? '#FDF6F0'
                        : '#FFFFFF',
                      paddingHorizontal: 12,
                      paddingVertical: 12,
                      borderRadius: 14,
                      borderWidth: 1,
                      borderColor: isDark
                        ? checked
                          ? '#1DB954'
                          : '#333333'
                        : checked
                        ? '#E8B49A'
                        : '#ECE6DE',
                      alignItems: 'center',
                      marginBottom: 10,
                    },
                  ]}
                  activeOpacity={0.8}
                  onPress={() =>
                    setCheckedSteps((prev) => ({ ...prev, [stepIndex]: !prev[stepIndex] }))
                  }
                >
                  <View
                    style={[
                      styles.stepNumberCircle,
                      {
                        backgroundColor: isDark
                          ? '#1DB954'
                          : checked
                          ? '#059669'
                          : '#D9825B',
                        marginTop: 0,
                      },
                    ]}
                  >
                    <Text style={styles.stepNumber}>{stepIndex + 1}</Text>
                  </View>
                  <Text
                    style={[
                      styles.stepText,
                      isDark && { color: '#E5E7EB' },
                      checked && { textDecorationLine: 'line-through', color: '#64748B' },
                    ]}
                  >
                    {step}
                  </Text>
                  <View
                    style={[
                      styles.stepRadioCircle,
                      isDark && { borderColor: '#525252' },
                      checked && styles.stepRadioCircleChecked,
                    ]}
                  >
                    {checked && <Text style={styles.stepRadioCheck}>✓</Text>}
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        );
      }
      case 'video': {
        const vidUri = block.url
          ? /^https?:\/\//i.test(block.url)
            ? block.url
            : `${baseURL}${block.url.startsWith('/') ? '' : '/'}${block.url}`
          : '';
        if (!vidUri) return null;
        return (
          <View key={index} style={styles.videoCard}>
            <Video
              source={{ uri: vidUri }}
              style={styles.videoPlayer}
              resizeMode="cover"
              paused={!videoPlaying}
              repeat={false}
              onEnd={() => setVideoPlaying(false)}
            />
            <TouchableOpacity
              style={styles.videoToggleBtn}
              activeOpacity={0.85}
              onPress={() => setVideoPlaying((p) => !p)}
            >
              {videoPlaying ? <Pause size={18} color="#FFFFFF" /> : <Play size={18} color="#FFFFFF" />}
              <Text style={styles.videoToggleTxt}>{videoPlaying ? 'Pause Video' : 'Play Video'}</Text>
            </TouchableOpacity>
          </View>
        );
      }
      default:
        return null;
    }
  };

  if (loading || !data) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color="#F59E0B" />
      </View>
    );
  }

  if (activityMode === 'audio') {
    const progressPct = Math.min(100, (playbackSec / Math.max(1, durationSec)) * 100);
    return (
      <View style={styles.darkContainer}>
        <View style={styles.darkGlowTopLeft} />
        <View style={styles.darkGlowTopRight} />
        <Video
          ref={videoRef}
          source={{
            uri:
              data.audioUrl ||
              'https://cdn.pixabay.com/download/audio/2022/05/16/audio_c89013e896.mp3',
          }}
          paused={!isPlaying}
          repeat={isRepeating}
          onLoad={(meta) => setDurationSec(Math.round(meta.duration || 180))}
          onProgress={(p) => setPlaybackSec(Math.round(p.currentTime || 0))}
          onEnd={() => {
            if (!isRepeating) {
              setIsPlaying(false);
              setPlaybackSec(0);
            }
          }}
          style={{ width: 0, height: 0 }}
        />

        {/* Spotify-style Top Bar */}
        <View style={[styles.darkTopBar, { paddingTop: (insets.top || 16) + 8 }]}>
          <TouchableOpacity onPress={() => navigation?.goBack?.()} style={styles.darkIconBtn}>
            <ChevronLeft size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <View style={{ alignItems: 'center', flex: 1 }}>
            <Text style={styles.darkTopOverline}>PLAYING FROM GUIDED AUDIO</Text>
            <Text style={styles.darkTopSubtitle} numberOfLines={1}>
              {String(data.type || 'RAGAS & MELODIES').toUpperCase()}
            </Text>
          </View>
          <TouchableOpacity
            style={styles.darkIconBtn}
            onPress={() =>
              Alert.alert(data.title, 'Sacred Vedic audio session synced with your course.')
            }
          >
            <MoreHorizontal size={22} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.darkScroll} showsVerticalScrollIndicator={false}>
          {/* Square Album Artwork */}
          <View style={styles.artworkWrap}>
            <Image
              source={require('../../../assets/programs/beej_sanskar.jpg')}
              style={styles.artworkImg}
              resizeMode="cover"
            />
          </View>

          {/* Title + Heart / Save Row */}
          <View style={styles.darkTitleRow}>
            <View style={{ flex: 1, paddingRight: 12 }}>
              <Text style={styles.darkTitle}>{data.title}</Text>
              <Text style={styles.darkSubtitle}>
                {data.type} • {data.duration}
              </Text>
            </View>
            <TouchableOpacity onPress={() => setIsFavorite((p) => !p)} style={{ padding: 6 }}>
              <Heart
                size={22}
                color={isFavorite ? '#1DB954' : '#9CA3AF'}
                fill={isFavorite ? '#1DB954' : 'transparent'}
              />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setIsSavedToQueue((p) => !p)} style={{ padding: 6 }}>
              <PlusCircle size={22} color={isSavedToQueue ? '#1DB954' : '#D1D5DB'} />
            </TouchableOpacity>
          </View>

          {/* Green Progress Bar */}
          <View style={styles.darkProgressWrap}>
            <View style={styles.darkProgressTrack}>
              <View style={[styles.darkProgressFill, { width: `${progressPct}%` }]} />
              <View style={[styles.darkProgressThumb, { left: `${progressPct}%` }]} />
            </View>
            <View style={styles.audioTimeRow}>
              <Text style={styles.darkTimeText}>{formatTime(playbackSec)}</Text>
              <Text style={styles.darkTimeText}>{formatTime(durationSec)}</Text>
            </View>
          </View>

          {/* Spotify Transport Controls */}
          <View style={styles.darkControlsRow}>
            <TouchableOpacity onPress={() => setIsShuffled((p) => !p)} style={{ padding: 8 }}>
              <Shuffle size={20} color={isShuffled ? '#1DB954' : '#D1D5DB'} />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.darkSkipBtn}
              onPress={() => {
                const next = Math.max(0, playbackSec - 10);
                setPlaybackSec(next);
                videoRef.current?.seek(next);
              }}
            >
              <RotateCcw size={22} color="#FFFFFF" />
              <Text style={styles.darkSkipTxt}>-10s</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.darkPlayBtn}
              activeOpacity={0.85}
              onPress={() => setIsPlaying((p) => !p)}
            >
              {isPlaying ? (
                <Pause size={26} color="#000000" fill="#000000" />
              ) : (
                <Play size={26} color="#000000" fill="#000000" />
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.darkSkipBtn}
              onPress={() => {
                const next = Math.min(durationSec, playbackSec + 10);
                setPlaybackSec(next);
                videoRef.current?.seek(next);
              }}
            >
              <RotateCw size={22} color="#FFFFFF" />
              <Text style={styles.darkSkipTxt}>+10s</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => setIsRepeating((p) => !p)} style={{ padding: 8 }}>
              <Repeat size={20} color={isRepeating ? '#1DB954' : '#9CA3AF'} />
            </TouchableOpacity>
          </View>

          <Text style={styles.darkStatusCaption}>
            {isPlaying ? 'Playing Sacred Sound • Stay Mindful' : 'Tap Play to Begin Audio Session'}
          </Text>

          {(data.contentBlocks || []).map(renderContentBlock)}

          <TouchableOpacity
            style={[styles.completeBtn, { backgroundColor: '#1DB954' }, submitting && { opacity: 0.65 }]}
            onPress={handleMarkDone}
            disabled={submitting}
            activeOpacity={0.85}
          >
            <View style={styles.completeBtnContent}>
              {isCompleted && <CheckCircle2 size={20} color="#FFFFFF" style={{ marginRight: 8 }} />}
              <Text style={styles.completeBtnText}>
                {isCompleted ? 'Activity Completed' : 'Mark Activity as Done'}
              </Text>
            </View>
          </TouchableOpacity>
        </ScrollView>
      </View>
    );
  }

  if (activityMode === 'quiz') {
    const effectiveQuizConfig = data.quizConfig?.questions?.length
      ? data.quizConfig
      : data.quiz?.question && Array.isArray(data.quiz.options) && data.quiz.options.length > 0
      ? {
          questions: [
            {
              id: 'legacy_q1',
              questionText: data.quiz.question,
              options: data.quiz.options.map((optText, oIdx) => ({
                id: `opt_${oIdx}`,
                label: String.fromCharCode(65 + oIdx),
                text: optText,
                isCorrect: oIdx === data.quiz!.correctIndex,
              })),
            },
          ],
        }
      : { questions: [] };
    const questions = effectiveQuizConfig.questions;
    const totalQ = questions.length;
    const correctCount = questions.reduce((acc, q) => {
      const chosenId = quizAnswers[q.id];
      const correctOpt = (q.options || []).find((o) => o.isCorrect);
      return acc + (chosenId && correctOpt && chosenId === correctOpt.id ? 1 : 0);
    }, 0);
    const scorePct = totalQ > 0 ? Math.round((correctCount / totalQ) * 100) : 0;
    const passingPct = effectiveQuizConfig.passingPercentage ?? 60;
    const showAnswers = effectiveQuizConfig.showAnswersAfterSubmit !== false;

    return (
      <View style={styles.vidPageContainer}>
        <View style={[styles.vidTopBar, { paddingTop: Math.max(insets.top, 14) + 6 }]}>
          <TouchableOpacity style={styles.vidBackBtn} onPress={() => navigation?.goBack?.()}>
            <ChevronLeft size={19} color="#1F2937" />
            <Text style={styles.vidBackTxt}>Back</Text>
          </TouchableOpacity>
          <View style={styles.vidDurationPill}>
            <Sparkles size={11} color="#B45309" />
            <Text style={styles.vidDurationPillTxt}>
              QUIZ • {totalQ} Qs • PASS {passingPct}%
            </Text>
          </View>
        </View>

        <ScrollView contentContainerStyle={styles.vidScrollContent} showsVerticalScrollIndicator={false}>
          <View style={styles.vidHeroHeader}>
            <Text style={styles.vidOverline}>INTERACTIVE KNOWLEDGE QUIZ</Text>
            <Text style={styles.vidHeroTitle}>{data.title}</Text>
            {!!effectiveQuizConfig.instructions && (
              <Text style={{ fontSize: 13, color: '#6B7280', textAlign: 'center', marginTop: 6 }}>
                {effectiveQuizConfig.instructions}
              </Text>
            )}
          </View>

          {questions.length === 0 ? (
            <View
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: 16,
                padding: 18,
                marginBottom: 14,
                borderWidth: 1,
                borderColor: '#E5E7EB',
              }}
            >
              <Text style={{ fontSize: 14, color: '#4B5563', textAlign: 'center' }}>
                Quiz questions will be available soon.
              </Text>
            </View>
          ) : (
            questions.map((q, qIdx) => {
              const chosenId = quizAnswers[q.id];
              return (
                <View
                  key={q.id || `q_${qIdx}`}
                  style={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: 16,
                    padding: 16,
                    marginBottom: 14,
                    borderWidth: 1,
                    borderColor: '#E5E7EB',
                  }}
                >
                  <Text style={{ fontSize: 14.5, fontWeight: '700', color: '#111827', marginBottom: 10 }}>
                    {qIdx + 1}. {q.questionText}
                  </Text>
                  <View style={{ gap: 8 }}>
                    {(q.options || []).map((opt) => {
                      const isSelected = chosenId === opt.id;
                      const showResult = quizSubmitted && showAnswers;
                      const isRight = opt.isCorrect;
                      let bg = '#F9FAFB';
                      let border = '#E5E7EB';
                      let txtColor = '#1F2937';
                      if (showResult) {
                        if (isRight) {
                          bg = '#ECFDF5';
                          border = '#10B981';
                          txtColor = '#065F46';
                        } else if (isSelected && !isRight) {
                          bg = '#FEF2F2';
                          border = '#EF4444';
                          txtColor = '#991B1B';
                        }
                      } else if (isSelected) {
                        bg = '#FEF3C7';
                        border = '#D97706';
                        txtColor = '#92400E';
                      }
                      return (
                        <TouchableOpacity
                          key={opt.id}
                          disabled={quizSubmitted}
                          onPress={() => setQuizAnswers((prev) => ({ ...prev, [q.id]: opt.id }))}
                          style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            paddingVertical: 11,
                            paddingHorizontal: 12,
                            borderRadius: 12,
                            borderWidth: 1.5,
                            borderColor: border,
                            backgroundColor: bg,
                          }}
                        >
                          <Text style={{ fontWeight: '800', marginRight: 8, color: txtColor }}>
                            {opt.label}.
                          </Text>
                          <Text style={{ flex: 1, fontSize: 13.5, fontWeight: '600', color: txtColor }}>
                            {opt.text}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                  {quizSubmitted && showAnswers && !!q.explanation && (
                    <Text style={{ fontSize: 12.5, color: '#B45309', marginTop: 10, fontWeight: '600' }}>
                      {q.explanation}
                    </Text>
                  )}
                </View>
              );
            })
          )}

          {questions.length > 0 &&
            (!quizSubmitted ? (
              <TouchableOpacity
                style={[styles.completeBtn, { backgroundColor: '#D97706', marginBottom: 10 }]}
                onPress={() => setQuizSubmitted(true)}
                activeOpacity={0.85}
              >
                <Text style={styles.completeBtnText}>Submit Quiz</Text>
              </TouchableOpacity>
            ) : (
              <View
                style={{
                  backgroundColor: scorePct >= passingPct ? '#ECFDF5' : '#FEF3C7',
                  borderRadius: 14,
                  padding: 14,
                  marginBottom: 12,
                  borderWidth: 1,
                  borderColor: scorePct >= passingPct ? '#10B981' : '#F59E0B',
                }}
              >
                <Text style={{ fontSize: 15, fontWeight: '800', color: '#111827', textAlign: 'center' }}>
                  Score: {correctCount} / {totalQ} ({scorePct}%) •{' '}
                  {scorePct >= passingPct ? 'Passed!' : `Pass mark: ${passingPct}%`}
                </Text>
              </View>
            ))}

          <TouchableOpacity
            style={[styles.completeBtn, { backgroundColor: '#0F766E' }, submitting && { opacity: 0.65 }]}
            onPress={handleMarkDone}
            disabled={submitting}
            activeOpacity={0.85}
          >
            <View style={styles.completeBtnContent}>
              {isCompleted && <CheckCircle2 size={20} color="#FFFFFF" style={{ marginRight: 8 }} />}
              <Text style={styles.completeBtnText}>
                {isCompleted ? 'Activity Completed' : 'Mark Activity as Complete'}
              </Text>
            </View>
          </TouchableOpacity>
        </ScrollView>
      </View>
    );
  }

  if (activityMode === 'story') {
    const resolvedReadingPages =
      Array.isArray(data.readingPages) && data.readingPages.length > 0
        ? data.readingPages.map((rp) => ({
            ...rp,
            imageUrl: rp.imageUrl ? resolveMediaUrl(rp.imageUrl) : undefined,
          }))
        : undefined;
    const textBlock = data.contentBlocks?.find((b) => b.type === 'text')?.text || '';
    const imageBlock = data.bannerUrl || data.thumbnailUrl || data.contentBlocks?.find((b) => b.type === 'image')?.url;
    const stepsBlock = data.contentBlocks?.find((b) => b.type === 'steps')?.steps || [];
    const resolvedStoryImg = imageBlock ? resolveMediaUrl(imageBlock) : undefined;

    return (
      <ParchmentStoryReader
        overline="STORY READING ACTIVITY"
        title={data.title}
        themePill={`${data.type} • ${data.duration}`}
        readTimeLabel={`${String(data.duration || '15 MIN').toUpperCase()} READ`}
        imageUrl={resolvedStoryImg}
        storyHeading={data.title}
        storyBody={data.storyText || textBlock}
        readingPages={resolvedReadingPages}
        moralText={data.moralText}
        audioUrl={data.audioUrl}
        quiz={data.quiz}
        steps={stepsBlock}
        checkedSteps={checkedSteps}
        onToggleStep={(idx) =>
          setCheckedSteps((prev) => ({ ...prev, [idx]: !prev[idx] }))
        }
        completed={isCompleted}
        ctaLabel="Mark Activity as Complete"
        onComplete={handleMarkDone}
        onBack={() => navigation.goBack()}
      />
    );
  }

  const rawMediaItems = Array.isArray(data.mediaItems)
    ? data.mediaItems.filter((m) => (m.type === 'video' || m.type === 'image') && m.url)
    : [];
  const blockMedia = (data.contentBlocks || []).filter(
    (b) => (b.type === 'video' || b.type === 'image') && b.url
  );
  const seenMediaUrls = new Set<string>();
  const mediaBlocks: Array<{ type: 'video' | 'image'; url: string; caption?: string }> = [];
  for (const item of [...blockMedia, ...rawMediaItems]) {
    if (item.url && !seenMediaUrls.has(item.url)) {
      seenMediaUrls.add(item.url);
      mediaBlocks.push({
        type: item.type as 'video' | 'image',
        url: item.url,
        caption: (item as any).caption,
      });
    }
  }
  const videoBlocks = mediaBlocks.filter((b) => b.type === 'video');
  const imageBlocks = mediaBlocks.filter((b) => b.type === 'image');
  const fallbackBannerPhoto = data.bannerUrl || data.thumbnailUrl;
  const galleryList =
    Array.isArray(data.galleryPhotos) && data.galleryPhotos.length > 0
      ? data.galleryPhotos
      : imageBlocks.length > 0
      ? imageBlocks.map((ib, i) => ({
          id: `img_${i}`,
          url: ib.url,
          caption: ib.caption || '',
        }))
      : data.contentType === 'photo'
      ? [
          {
            id: 'photo_default',
            url:
              fallbackBannerPhoto ||
              'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?q=80&w=1000&auto=format&fit=crop',
            caption: '',
          },
        ]
      : [];

  const isPhotoOnlyMode =
    data.contentType === 'photo' ||
    (!data.contentType && videoBlocks.length === 0 && galleryList.length > 0);

  if (isPhotoOnlyMode && galleryList.length > 0) {
    const safeIdx = Math.min(photoIdx, galleryList.length - 1);
    const currentPhoto = galleryList[safeIdx];
    const rawPhotoUrl = currentPhoto?.url || '';
    const resolvedPhotoUrl = /^https?:\/\//i.test(rawPhotoUrl)
      ? rawPhotoUrl
      : `${baseURL}${rawPhotoUrl.startsWith('/') ? '' : '/'}${rawPhotoUrl}`;
    const descBlock = currentPhoto?.caption || data.contentBlocks?.find((b) => b.type === 'text')?.text || '';
    const heroHeight = Math.round(Dimensions.get('window').height * 0.5);

    return (
      <View style={{ flex: 1, backgroundColor: '#FFFFFF' }}>
        {/* Full-bleed Hero Photo (clean image, no video play/timer overlay) */}
        <View style={{ width: '100%', height: heroHeight, backgroundColor: '#111827' }}>
          <Image
            source={{ uri: resolvedPhotoUrl }}
            style={{ width: '100%', height: '100%' }}
            resizeMode="cover"
          />
          <View
            style={{
              position: 'absolute',
              top: Math.max(insets.top, 14) + 6,
              left: 16,
              right: 16,
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <TouchableOpacity
              onPress={() => navigation?.goBack?.()}
              style={{
                width: 40,
                height: 40,
                borderRadius: 20,
                backgroundColor: 'rgba(255,255,255,0.92)',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <ChevronLeft size={22} color="#111827" />
            </TouchableOpacity>
          </View>

          {galleryList.length > 1 && (
            <View
              style={{
                position: 'absolute',
                bottom: 36,
                left: 16,
                right: 16,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <TouchableOpacity
                onPress={() => setPhotoIdx((i) => Math.max(0, i - 1))}
                disabled={safeIdx === 0}
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 18,
                  backgroundColor: 'rgba(0,0,0,0.45)',
                  alignItems: 'center',
                  justifyContent: 'center',
                  opacity: safeIdx === 0 ? 0.35 : 1,
                }}
              >
                <ChevronLeft size={20} color="#FFFFFF" />
              </TouchableOpacity>
              <View style={{ flexDirection: 'row', gap: 6 }}>
                {galleryList.map((_, dIdx) => (
                  <View
                    key={`dot_${dIdx}`}
                    style={{
                      width: dIdx === safeIdx ? 18 : 7,
                      height: 7,
                      borderRadius: 4,
                      backgroundColor: dIdx === safeIdx ? '#FFFFFF' : 'rgba(255,255,255,0.5)',
                    }}
                  />
                ))}
              </View>
              <TouchableOpacity
                onPress={() => setPhotoIdx((i) => Math.min(galleryList.length - 1, i + 1))}
                disabled={safeIdx >= galleryList.length - 1}
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 18,
                  backgroundColor: 'rgba(0,0,0,0.45)',
                  alignItems: 'center',
                  justifyContent: 'center',
                  opacity: safeIdx >= galleryList.length - 1 ? 0.35 : 1,
                }}
              >
                <ChevronLeft size={20} color="#FFFFFF" style={{ transform: [{ rotate: '180deg' }] }} />
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Rounded Overlapping Bottom Sheet */}
        <View
          style={{
            flex: 1,
            backgroundColor: '#FFFFFF',
            borderTopLeftRadius: 28,
            borderTopRightRadius: 28,
            marginTop: -24,
            paddingHorizontal: 22,
            paddingTop: 22,
            paddingBottom: Math.max(insets.bottom, 16),
          }}
        >
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 16 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <Text style={{ flex: 1, fontSize: 22, fontWeight: '800', color: '#111827', marginRight: 12 }}>
                {data.title}
              </Text>
              <TouchableOpacity
                onPress={() => setIsFavorite((f) => !f)}
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 19,
                  backgroundColor: '#F3F4F6',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Heart
                  size={19}
                  color={isFavorite ? '#65A30D' : '#6B7280'}
                  fill={isFavorite ? '#65A30D' : 'transparent'}
                />
              </TouchableOpacity>
            </View>

            <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 6, marginBottom: 14 }}>
              <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: '#65A30D', marginRight: 6 }} />
              <Text style={{ fontSize: 13, color: '#6B7280', fontWeight: '600' }}>
                {data.duration || '15 min'}
                {galleryList.length > 1 ? `  •  Photo ${safeIdx + 1} of ${galleryList.length}` : ''}
              </Text>
            </View>

            <Text style={{ fontSize: 14, lineHeight: 22, color: '#4B5563' }}>
              {descBlock || `Practice "${data.title}" mindfully at your own comfortable pace.`}
            </Text>
          </ScrollView>

          <View style={{ paddingTop: 8 }}>
            <TouchableOpacity
              onPress={handleMarkDone}
              activeOpacity={0.85}
              style={{
                backgroundColor: isCompleted ? '#0F766E' : '#C5DF9B',
                borderRadius: 26,
                paddingVertical: 15,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Text
                style={{
                  fontSize: 15.5,
                  fontWeight: '800',
                  color: isCompleted ? '#FFFFFF' : '#1F2937',
                }}
              >
                {isCompleted ? 'Completed' : 'Mark Activity as Complete'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  }

  const isVisualOrRemedies =
    String(data.title || '').toLowerCase().includes('remedies') ||
    String(data.title || '').toLowerCase().includes('bonding') ||
    String(data.title || '').toLowerCase().includes('couple') ||
    String(data.title || '').toLowerCase().includes('yoga') ||
    String(data.title || '').toLowerCase().includes('diet') ||
    String(data.type || '').toLowerCase().includes('astrology') ||
    String(data.type || '').toLowerCase().includes('couple') ||
    String(data.type || '').toLowerCase().includes('yoga') ||
    String(data.type || '').toLowerCase().includes('diet');
  const hasVideoBlock =
    data.contentType === 'video' ||
    (!data.contentType && (videoBlocks.length > 0 || imageBlocks.length > 1 || isVisualOrRemedies));
  if (hasVideoBlock) {
    const rawVidUrl = videoBlocks[0]?.url || '';
    const resolvedVidUrl = resolveMediaUrl(rawVidUrl);
    const descBlock = data.contentBlocks?.find((b) => b.type === 'text')?.text || '';
    const stepsBlock = data.contentBlocks?.find((b) => b.type === 'steps')?.steps || [];
    const vidPct = Math.min(100, (videoPosSec / Math.max(1, videoDurSec)) * 100);

    return (
      <View style={styles.vidPageContainer}>
        {/* Top Bar */}
        <View style={[styles.vidTopBar, { paddingTop: Math.max(insets.top, 14) + 6 }]}>
          <TouchableOpacity
            style={styles.vidBackBtn}
            onPress={() => {
              setVideoPlaying(false);
              navigation.goBack();
            }}
          >
            <ChevronLeft size={19} color="#1F2937" />
            <Text style={styles.vidBackTxt}>Back</Text>
          </TouchableOpacity>

          <View style={styles.vidTopRight}>
            {videoBlocks.length > 0 && (
              <>
                <CastButton style={{ width: 1, height: 1, opacity: 0, position: 'absolute' }} />
                <TouchableOpacity
                  onPress={async () => {
                    try {
                      const shown = await CastContext.showCastDialog();
                      if (!shown) {
                        Alert.alert(
                          'No Nearby Chromecast Found',
                          'Make sure your phone and Smart TV / Chromecast are on the same Wi-Fi network, or open Android Cast Settings.',
                          [
                            { text: 'Cancel', style: 'cancel' },
                            ...(Platform.OS === 'android'
                              ? [
                                  {
                                    text: 'Open Cast Settings',
                                    onPress: () =>
                                      Linking.sendIntent('android.settings.CAST_SETTINGS').catch(() => {}),
                                  },
                                ]
                              : []),
                          ]
                        );
                      }
                    } catch {
                      Alert.alert(
                        'Cast Unavailable',
                        'Google Play Services / Cast is not available on this emulator. Test on a physical device on the same Wi-Fi as your TV.'
                      );
                    }
                  }}
                  style={{ padding: 4 }}
                >
                  <Cast size={18} color={castClient ? '#B45309' : '#374151'} />
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => setVideoCcOn((p) => !p)}
                  style={[styles.ccPill, videoCcOn && { backgroundColor: '#1F2937' }]}
                >
                  <Text style={[styles.ccPillTxt, videoCcOn && { color: '#FFFFFF' }]}>CC</Text>
                </TouchableOpacity>
              </>
            )}
            <View style={styles.vidDurationPill}>
              <Sparkles size={11} color="#B45309" />
              <Text style={styles.vidDurationPillTxt}>
                {data.contentType === 'video' || videoBlocks.length > 0 ? 'VIDEO' : 'VISUAL'} • {String(data.duration || '15 MINS').toUpperCase()}
              </Text>
            </View>
          </View>
        </View>

        <ScrollView contentContainerStyle={styles.vidScrollContent} showsVerticalScrollIndicator={false}>
          <View style={styles.vidHeroHeader}>
            <Text style={styles.vidOverline}>
              {data.contentType === 'video' || videoBlocks.length > 0 ? 'GUIDED VIDEO SESSION' : 'GUIDED VISUAL SESSION'}
            </Text>
            <Text style={styles.vidHeroTitle}>{data.title}</Text>
          </View>

          {/* Primary Interactive Video Player (when video exists) */}
          {Boolean(resolvedVidUrl) && (() => {
            const rawPoster = data.bannerUrl || data.thumbnailUrl;
            const resolvedPosterUrl = rawPoster
              ? /^https?:\/\//i.test(rawPoster)
                ? rawPoster
                : `${baseURL}${rawPoster.startsWith('/') ? '' : '/'}${rawPoster}`
              : undefined;
            return (
            <View style={styles.vidFrameCard}>
            <Video
              ref={playerVideoRef}
              source={{ uri: resolvedVidUrl }}
              style={styles.vidFramePlayer}
              resizeMode="cover"
              useTextureView={true}
              paused={!videoPlaying}
              repeat={videoRepeat}
              rate={videoRate}
              playInBackground={false}
              ignoreSilentSwitch="ignore"
              fullscreen={videoFullscreen}
              onFullscreenPlayerWillDismiss={() => setVideoFullscreen(false)}
              onError={(err) => {
                console.warn('[ActivityDetail] Video playback error:', err);
                setVideoError('Unable to play video on this device');
              }}
              onLoad={(meta) => {
                setVideoError(null);
                if (meta?.duration && meta.duration > 0) {
                  setVideoDurSec(Math.round(meta.duration));
                }
              }}
              onProgress={(p) => {
                if (typeof p?.currentTime === 'number') {
                  setVideoPosSec(Math.round(p.currentTime));
                }
              }}
              onEnd={() => {
                if (!videoRepeat) setVideoPlaying(false);
              }}
            />
            {!videoPlaying && videoPosSec === 0 && Boolean(resolvedPosterUrl) && (
              <Image
                source={{ uri: resolvedPosterUrl }}
                style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
                resizeMode="cover"
              />
            )}

            {/* Top-left HD Badge */}
            <View style={styles.vidHdBadge}>
              <Text style={styles.vidHdTxt}>HD</Text>
            </View>
            {Boolean(videoError) && (
              <View
                style={{
                  position: 'absolute',
                  top: 10,
                  right: 10,
                  backgroundColor: 'rgba(220,38,38,0.9)',
                  paddingHorizontal: 8,
                  paddingVertical: 4,
                  borderRadius: 6,
                }}
              >
                <Text style={{ color: '#FFFFFF', fontSize: 11, fontWeight: '700' }}>{videoError}</Text>
              </View>
            )}

            {/* Center Overlay Controls: -10s | Play/Pause | +10s */}
            <View style={styles.vidCenterOverlay} pointerEvents="box-none">
              <TouchableOpacity
                style={styles.vidSeekCircle}
                onPress={() => {
                  const next = Math.max(0, videoPosSec - 10);
                  setVideoPosSec(next);
                  playerVideoRef.current?.seek(next);
                }}
              >
                <RotateCcw size={18} color="#FFFFFF" />
                <Text style={styles.vidSeekTiny}>10</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.vidPlayCircle}
                activeOpacity={0.85}
                onPress={() => setVideoPlaying((p) => !p)}
              >
                {videoPlaying ? (
                  <Pause size={24} color="#FFFFFF" fill="#FFFFFF" />
                ) : (
                  <Play size={24} color="#FFFFFF" fill="#FFFFFF" />
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.vidSeekCircle}
                onPress={() => {
                  const next = Math.min(videoDurSec, videoPosSec + 10);
                  setVideoPosSec(next);
                  playerVideoRef.current?.seek(next);
                }}
              >
                <RotateCw size={18} color="#FFFFFF" />
                <Text style={styles.vidSeekTiny}>10</Text>
              </TouchableOpacity>
            </View>

            {/* Bottom Progress & Tools Bar */}
            <View style={styles.vidBottomBar}>
              <View style={styles.vidTrack}>
                <View style={[styles.vidTrackFill, { width: `${vidPct}%` }]} />
                <View style={[styles.vidTrackThumb, { left: `${vidPct}%` }]} />
              </View>
              <View style={styles.vidMetaRow}>
                <Text style={styles.vidTimeTxt}>
                  {formatTime(videoPosSec)} / {formatTime(videoDurSec)}
                </Text>
                <View style={styles.vidBottomIcons}>
                  <TouchableOpacity onPress={() => setVideoCcOn((p) => !p)}>
                    <Text style={[styles.vidMiniCc, videoCcOn && { color: '#F59E0B' }]}>CC</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => setVideoRate((r) => (r === 1 ? 1.25 : r === 1.25 ? 1.5 : 1))}
                    style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}
                  >
                    <Settings size={14} color="#FFFFFF" />
                    <Text style={styles.vidRateTxt}>{videoRate}x</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => setVideoFullscreen(true)}>
                    <Maximize2 size={14} color="#FFFFFF" />
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </View>
            );
          })()}

          {/* Additional Videos & Photos (one after another) */}
          {videoBlocks.slice(1).map((vb, vIdx) => {
            const extraVidUrl = /^https?:\/\//i.test(vb.url!)
              ? vb.url!
              : `${baseURL}${vb.url!.startsWith('/') ? '' : '/'}${vb.url}`;
            return (
              <View key={`extra_vid_${vIdx}`} style={styles.vidFrameCard}>
                <Video
                  source={{ uri: extraVidUrl }}
                  style={styles.vidFramePlayer}
                  resizeMode="cover"
                  controls={true}
                  paused={true}
                />
              </View>
            );
          })}
          {Array.isArray(data.galleryPhotos) && data.galleryPhotos.length > 0
            ? data.galleryPhotos.map((gp, iIdx) => {
                const imgUrl = /^https?:\/\//i.test(gp.url)
                  ? gp.url
                  : `${baseURL}${gp.url.startsWith('/') ? '' : '/'}${gp.url}`;
                return (
                  <View key={gp.id || `gp_${iIdx}`} style={styles.imageWrapper}>
                    <Image source={{ uri: imgUrl }} style={styles.contentImage} resizeMode="cover" />
                    {!!gp.caption && (
                      <Text style={{ fontSize: 12.5, color: '#4B5563', padding: 10, fontWeight: '600' }}>
                        {gp.caption}
                      </Text>
                    )}
                  </View>
                );
              })
            : imageBlocks.map((ib, iIdx) => {
                const imgUrl = /^https?:\/\//i.test(ib.url!)
                  ? ib.url!
                  : `${baseURL}${ib.url!.startsWith('/') ? '' : '/'}${ib.url}`;
                return (
                  <View key={`img_item_${iIdx}`} style={styles.imageWrapper}>
                    <Image source={{ uri: imgUrl }} style={styles.contentImage} resizeMode="cover" />
                  </View>
                );
              })}

          {/* Session Title & Action Pills */}
          <Text style={styles.vidSectionTitle}>{data.title}</Text>
          <Text style={styles.vidSectionSub}>
            {data.type} • {data.duration}
          </Text>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.vidActionRow}>
            <TouchableOpacity
              style={[styles.vidActionPill, videoLiked && styles.vidActionPillActive]}
              onPress={() => setVideoLiked((p) => !p)}
            >
              <ThumbsUp size={14} color={videoLiked ? '#FFFFFF' : '#374151'} />
              <Text style={[styles.vidActionTxt, videoLiked && { color: '#FFFFFF' }]}>
                {videoLiked ? 'Liked' : 'Like'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.vidActionPill, videoRepeat && styles.vidActionPillActive]}
              onPress={() => setVideoRepeat((p) => !p)}
            >
              <Repeat size={14} color={videoRepeat ? '#FFFFFF' : '#374151'} />
              <Text style={[styles.vidActionTxt, videoRepeat && { color: '#FFFFFF' }]}>Repeat</Text>
            </TouchableOpacity>
          </ScrollView>

          {!!descBlock && <Text style={styles.vidDescTxt}>{descBlock}</Text>}

          {stepsBlock.length > 0 && (
            <View style={styles.stepsContainer}>
              <View style={styles.stepsHeaderRow}>
                <PlayCircle size={17} color="#B45309" />
                <Text style={styles.stepsTitle}>Interactive Practice Checklist:</Text>
              </View>
              {stepsBlock.map((step, stepIndex) => {
                const checked = !!checkedSteps[stepIndex];
                return (
                  <TouchableOpacity
                    key={stepIndex}
                    style={[
                      styles.stepRow,
                      {
                        backgroundColor: checked ? '#FDF6F0' : '#FFFFFF',
                        paddingHorizontal: 12,
                        paddingVertical: 12,
                        borderRadius: 14,
                        borderWidth: 1,
                        borderColor: checked ? '#E8B49A' : '#ECE6DE',
                        alignItems: 'center',
                        marginBottom: 10,
                      },
                    ]}
                    activeOpacity={0.8}
                    onPress={() =>
                      setCheckedSteps((prev) => ({ ...prev, [stepIndex]: !prev[stepIndex] }))
                    }
                  >
                    <View
                      style={[
                        styles.stepNumberCircle,
                        { backgroundColor: checked ? '#059669' : '#D9825B', marginTop: 0 },
                      ]}
                    >
                      <Text style={styles.stepNumber}>{stepIndex + 1}</Text>
                    </View>
                    <Text
                      style={[
                        styles.stepText,
                        checked && { textDecorationLine: 'line-through', color: '#64748B' },
                      ]}
                    >
                      {step}
                    </Text>
                    <View
                      style={[
                        styles.stepRadioCircle,
                        checked && styles.stepRadioCircleChecked,
                      ]}
                    >
                      {checked && <Text style={styles.stepRadioCheck}>✓</Text>}
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}

          <TouchableOpacity
            style={[styles.completeBtn, { backgroundColor: isCompleted ? '#10B981' : '#D9825B', marginTop: 4 }]}
            onPress={handleMarkDone}
            activeOpacity={0.85}
          >
            <View style={styles.completeBtnContent}>
              <CheckCircle2 size={20} color="#FFFFFF" style={{ marginRight: 8 }} />
              <Text style={styles.completeBtnText}>
                {isCompleted ? 'Activity Completed' : 'Mark Activity as Complete'}
              </Text>
            </View>
          </TouchableOpacity>

          <View style={{ height: 28 }} />
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: (insets.top || 20) + 12, backgroundColor: '#223F4A' }]}>
        <View style={styles.headerWarmGlow} />
        <View style={styles.headerWarmGlowInner} />
        <TouchableOpacity style={styles.backButton} onPress={() => navigation?.goBack?.()}>
          <ChevronLeft size={22} color="#FFF" />
        </TouchableOpacity>

        <View style={styles.headerOrbRow}>
          <View style={styles.waveBars}>
            <View style={[styles.waveBar, { height: 10 }]} />
            <View style={[styles.waveBar, { height: 18 }]} />
            <View style={[styles.waveBar, { height: 24 }]} />
            <View style={[styles.waveBar, { height: 14 }]} />
          </View>
          <TouchableOpacity
            style={styles.headerOrb}
            activeOpacity={0.8}
            onPress={() => {
              const hasVideoBlock = data.contentBlocks?.some((b) => b.type === 'video');
              if (hasVideoBlock) {
                setVideoPlaying((p) => !p);
              } else {
                setIsPlaying((p) => !p);
              }
            }}
          >
            {data.contentBlocks?.some((b) => b.type === 'video') ? (
              videoPlaying ? <Pause size={24} color="#FFF" /> : <Play size={24} color="#FFF" />
            ) : (
              getIcon(data.iconName, 26, '#FFF')
            )}
          </TouchableOpacity>
          <View style={styles.waveBars}>
            <View style={[styles.waveBar, { height: 14 }]} />
            <View style={[styles.waveBar, { height: 24 }]} />
            <View style={[styles.waveBar, { height: 18 }]} />
            <View style={[styles.waveBar, { height: 10 }]} />
          </View>
        </View>

        <Text style={styles.headerTitle}>{data.title}</Text>
        <View style={styles.headerPill}>
          <Clock size={12} color="#F3E8E2" />
          <Text style={styles.headerSubtitle}>
            {String(data.type || 'YOGA').toUpperCase()} • {String(data.duration || '15 MINS').toUpperCase()}
          </Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.contentScroll} showsVerticalScrollIndicator={false}>
        {data.contentBlocks.map(renderContentBlock)}
        
        <TouchableOpacity 
          style={[styles.completeBtn, { backgroundColor: isCompleted ? '#10B981' : '#C96D49' }]}
          onPress={handleMarkDone}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel={isCompleted ? "Activity Completed" : "Mark Activity as Done"}
        >
          <View style={styles.completeBtnContent}>
            {isCompleted && <CheckCircle2 size={20} color="#FFFFFF" style={{ marginRight: 8 }} />}
            <Text style={styles.completeBtnText}>
              {isCompleted ? 'Activity Completed' : 'Mark Activity as Done'}
            </Text>
          </View>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAF9F6',
  },
  header: {
    paddingBottom: 34,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 36,
    borderBottomRightRadius: 36,
    alignItems: 'center',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
    elevation: 5,
  },
  headerWarmGlow: {
    position: 'absolute',
    right: -50,
    bottom: -70,
    width: 260,
    height: 220,
    borderRadius: 130,
    backgroundColor: 'rgba(198, 102, 65, 0.55)',
  },
  headerWarmGlowInner: {
    position: 'absolute',
    right: 20,
    bottom: -90,
    width: 190,
    height: 170,
    borderRadius: 95,
    backgroundColor: 'rgba(229, 138, 99, 0.4)',
  },
  backButton: {
    position: 'absolute',
    top: 50,
    left: 20,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerIconWrapper: {
    marginTop: 20,
    marginBottom: 16,
  },
  headerTitle: {
    fontSize: 23,
    fontWeight: '700',
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    color: '#FFFFFF',
    marginBottom: 8,
    textAlign: 'center',
  },
  headerSubtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  contentScroll: {
    padding: 24,
    paddingBottom: 60,
  },
  textContent: {
    fontSize: 16,
    color: '#4B5563',
    lineHeight: 26,
    marginBottom: 24,
  },
  imageWrapper: {
    width: '100%',
    height: 220,
    borderRadius: 20,
    overflow: 'hidden',
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  contentImage: {
    width: '100%',
    height: '100%',
  },
  videoPlaceholder: {
    width: '100%',
    height: 220,
    backgroundColor: '#1E293B',
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  videoText: {
    color: '#FFFFFF',
    marginTop: 12,
    fontWeight: '500',
  },
  videoCard: {
    borderRadius: 20,
    overflow: 'hidden',
    marginBottom: 18,
    backgroundColor: '#0F172A',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  videoPlayer: {
    width: '100%',
    height: 220,
  },
  videoToggleBtn: {
    position: 'absolute',
    bottom: 12,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(15, 23, 42, 0.82)',
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 999,
  },
  videoToggleTxt: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  darkStepsContainer: {
    backgroundColor: '#1E1E1E',
    borderColor: '#2E2E2E',
  },
  darkContainer: {
    flex: 1,
    backgroundColor: '#121212',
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
  vidPageContainer: { flex: 1, backgroundColor: '#FBF7EF' },
  vidTopBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingBottom: 8,
  },
  vidBackBtn: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  vidBackTxt: { fontSize: 15, fontWeight: '700', color: '#1F2937' },
  vidTopRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  ccPill: {
    backgroundColor: '#E5E7EB',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
  },
  ccPillTxt: { fontSize: 10.5, fontWeight: '800', color: '#1F2937' },
  vidDurationPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#F5EAD5',
    borderWidth: 1,
    borderColor: '#E8D5B5',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  vidDurationPillTxt: { fontSize: 10.5, fontWeight: '800', color: '#92400E' },
  vidScrollContent: { paddingHorizontal: 16 },
  vidHeroHeader: { alignItems: 'center', paddingVertical: 10 },
  vidOverline: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#B45309',
    letterSpacing: 0.9,
    marginBottom: 4,
  },
  vidHeroTitle: {
    fontSize: 22,
    fontWeight: '700',
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    color: '#1F2937',
    textAlign: 'center',
    lineHeight: 28,
  },
  vidFrameCard: {
    borderRadius: 18,
    overflow: 'hidden',
    backgroundColor: '#111827',
    marginTop: 8,
    marginBottom: 14,
    height: 215,
    position: 'relative',
  },
  vidFramePlayer: { width: '100%', height: '100%' },
  vidHdBadge: {
    position: 'absolute',
    top: 10,
    left: 10,
    backgroundColor: '#DC2626',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 5,
  },
  vidHdTxt: { color: '#FFFFFF', fontSize: 10, fontWeight: '800' },
  vidCenterOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 22,
  },
  vidSeekCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.52)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  vidSeekTiny: {
    position: 'absolute',
    fontSize: 8.5,
    fontWeight: '800',
    color: '#FFFFFF',
    top: 14,
  },
  vidPlayCircle: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: 'rgba(0,0,0,0.62)',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.65)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  vidBottomBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 12,
    paddingBottom: 8,
    paddingTop: 14,
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  vidTrack: {
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.35)',
    marginBottom: 7,
    justifyContent: 'center',
  },
  vidTrackFill: { height: '100%', borderRadius: 2, backgroundColor: '#F59E0B' },
  vidTrackThumb: {
    position: 'absolute',
    width: 11,
    height: 11,
    borderRadius: 6,
    backgroundColor: '#F59E0B',
    marginLeft: -5,
  },
  vidMetaRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  vidTimeTxt: { fontSize: 11, fontWeight: '700', color: '#FFFFFF' },
  vidBottomIcons: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  vidMiniCc: { fontSize: 11, fontWeight: '800', color: '#FFFFFF' },
  vidRateTxt: { fontSize: 11, fontWeight: '700', color: '#FFFFFF' },
  vidSectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    color: '#1F2937',
  },
  vidSectionSub: { fontSize: 12, fontWeight: '600', color: '#6B7280', marginTop: 2, marginBottom: 12 },
  vidActionRow: { gap: 8, paddingBottom: 12 },
  vidActionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F3EBDD',
    borderWidth: 1,
    borderColor: '#E5D5B8',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
  },
  vidActionPillActive: { backgroundColor: '#B45309', borderColor: '#B45309' },
  vidActionTxt: { fontSize: 12, fontWeight: '700', color: '#374151' },
  vidDescTxt: { fontSize: 14, color: '#374151', lineHeight: 21, marginBottom: 16 },
  meditationDescCard: {
    backgroundColor: '#FFFFFF',
    padding: 18,
    borderRadius: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#EDE6DC',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  meditationDescHeading: {
    fontSize: 15.5,
    fontWeight: '800',
    color: '#1F2937',
  },
  meditationDescText: {
    fontSize: 15,
    color: '#374151',
    lineHeight: 23,
  },
  stepsContainer: {
    backgroundColor: '#FFFFFF',
    padding: 18,
    borderRadius: 20,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#EDE6DC',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  stepsHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 14,
  },
  stepsTitle: {
    fontSize: 16.5,
    fontWeight: '800',
    color: '#1F2937',
  },
  headerOrbRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 10,
    marginBottom: 12,
  },
  waveBars: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    opacity: 0.55,
  },
  waveBar: {
    width: 2.5,
    borderRadius: 2,
    backgroundColor: '#F3E8E2',
  },
  headerOrb: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: 'rgba(255,255,255,0.22)',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
    backgroundColor: 'rgba(255,255,255,0.18)',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
  },
  stepRadioCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: '#D9825B',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 10,
  },
  stepRadioCircleChecked: {
    backgroundColor: '#059669',
    borderColor: '#059669',
  },
  stepRadioCheck: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  stepRow: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  stepNumberCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    marginTop: 2,
  },
  stepNumber: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 14,
  },
  stepText: {
    flex: 1,
    fontSize: 15,
    color: '#4B5563',
    lineHeight: 24,
  },
  completeBtn: {
    paddingVertical: 18,
    borderRadius: 24,
    alignItems: 'center',
    marginTop: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  completeBtnContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  completeBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  audioCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  auraStage: {
    width: 140,
    height: 140,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  auraRingOuter: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
  },
  auraRingInner: {
    position: 'absolute',
    width: 96,
    height: 96,
    borderRadius: 48,
  },
  auraCore: {
    width: 68,
    height: 68,
    borderRadius: 34,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 8,
    elevation: 4,
  },
  eqRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 28,
    marginBottom: 10,
  },
  eqBar: {
    width: 5,
    height: 24,
    borderRadius: 3,
  },
  audioStatusLabel: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 14,
  },
  audioProgressWrap: {
    width: '100%',
    marginBottom: 14,
  },
  audioProgressTrack: {
    height: 6,
    backgroundColor: '#E2E8F0',
    borderRadius: 4,
    overflow: 'hidden',
  },
  audioProgressFill: {
    height: '100%',
    borderRadius: 4,
  },
  audioTimeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  audioTimeText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748B',
  },
  audioControlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
  },
  seekBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: '#F1F5F9',
  },
  seekBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#475569',
  },
  playMainBtn: {
    width: 58,
    height: 58,
    borderRadius: 29,
    alignItems: 'center',
    justifyContent: 'center',
  },
  storyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 18,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  storyHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  storyBadge: {
    fontSize: 12,
    fontWeight: '800',
    color: '#92400E',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  fontBtn: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  fontBtnText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#334155',
  },
  storyBodyText: {
    color: '#1E293B',
    fontWeight: '400',
  },
  moralBox: {
    marginTop: 14,
    backgroundColor: '#FFFBEB',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  moralTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#92400E',
    marginBottom: 4,
  },
  moralBody: {
    fontSize: 12.5,
    color: '#78350F',
    lineHeight: 18,
  },
});
