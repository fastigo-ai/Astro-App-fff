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
  duration: string;
  color: string;
  iconName: string;
  audioUrl?: string;
  storyText?: string;
  moralText?: string;
  quiz?: {
    question: string;
    options: string[];
    correctIndex: number;
  };
  contentBlocks: ContentBlock[];
}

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
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<ActivityDetail | null>(null);
  const [isCompleted, setIsCompleted] = useState(false);
  const [checkedSteps, setCheckedSteps] = useState<Record<number, boolean>>({});
  const [storyFontSize, setStoryFontSize] = useState<number>(15);

  const [isPlaying, setIsPlaying] = useState(false);
  const [videoPlaying, setVideoPlaying] = useState(false);
  const [videoPosSec, setVideoPosSec] = useState(0);
  const [videoDurSec, setVideoDurSec] = useState(1500);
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
    const vidUrl = data?.contentBlocks?.find((b) => b.type === 'video')?.url;
    if (!castClient || !vidUrl || !data) return;
    const resolved = /^https?:\/\//i.test(vidUrl)
      ? vidUrl
      : `${baseURL}${vidUrl.startsWith('/') ? '' : '/'}${vidUrl}`;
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
    const fetchDetail = async () => {
      const localResolved = resolveLocalActivity(id);
      const programId = normalizeProgramKey(activeProgramId || 'beej_sanskar');
      const now = new Date();
      const localKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
      const isoKey = now.toISOString().slice(0, 10);
      try {
        const [pRaw, aRaw] = await Promise.all([
          AsyncStorage.getItem(`@astro_daily_progress_${programId}_${localKey}`),
          AsyncStorage.getItem(`@astrobaby/activity_${programId}_${isoKey}`),
        ]);
        const pIds: string[] = pRaw ? JSON.parse(pRaw)?.completedIds || [] : [];
        const aIds: string[] = aRaw ? JSON.parse(aRaw)?.completedIds || [] : [];
        if (pIds.includes(id) || aIds.includes(id)) {
          setIsCompleted(true);
        }
      } catch {}

      try {
        const response = await api.get(`/api/v1/activities/${id}`);
        const remote = response.data?.data;
        if (
          response.data?.success &&
          remote &&
          remote.title &&
          remote.title !== 'Brainopedia Session'
        ) {
          setData({ ...localResolved, ...remote });
          if (remote.completed) setIsCompleted(true);
        } else {
          setData(localResolved);
        }
      } catch {
        setData(localResolved);
      } finally {
        setLoading(false);
      }
    };
    fetchDetail();
  }, [id]);

  const handleMarkDone = async () => {
    const programId = normalizeProgramKey(activeProgramId || 'beej_sanskar');
    const now = new Date();
    const localKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const isoKey = now.toISOString().slice(0, 10);
    const cacheKeys = Array.from(
      new Set([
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
    Alert.alert(
      'Activity Completed! ⭐',
      'Great job completing this activity! Your progress has been updated.',
      [{ text: 'Done', onPress: () => navigation?.goBack?.() }]
    );
  };

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const activityMode: 'audio' | 'story' | 'routine' = (() => {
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
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.darkIconBtn}>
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

          {data.contentBlocks.map(renderContentBlock)}

          <TouchableOpacity
            style={[styles.completeBtn, { backgroundColor: '#1DB954' }]}
            onPress={handleMarkDone}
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

  if (activityMode === 'story') {
    const textBlock = data.contentBlocks?.find((b) => b.type === 'text')?.text || '';
    const imageBlock = data.contentBlocks?.find((b) => b.type === 'image')?.url;
    const stepsBlock = data.contentBlocks?.find((b) => b.type === 'steps')?.steps || [];
    const resolvedStoryImg = imageBlock
      ? /^https?:\/\//i.test(imageBlock)
        ? imageBlock
        : `${baseURL}${imageBlock.startsWith('/') ? '' : '/'}${imageBlock}`
      : undefined;

    return (
      <ParchmentStoryReader
        overline="STORY READING ACTIVITY"
        title={data.title}
        themePill={`${data.type} • ${data.duration}`}
        readTimeLabel={`${String(data.duration || '15 MIN').toUpperCase()} READ`}
        imageUrl={resolvedStoryImg}
        storyHeading={data.title}
        storyBody={data.storyText || textBlock}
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

  const mediaBlocks = (data.contentBlocks || []).filter(
    (b) => (b.type === 'video' || b.type === 'image') && b.url
  );
  const videoBlocks = mediaBlocks.filter((b) => b.type === 'video');
  const imageBlocks = mediaBlocks.filter((b) => b.type === 'image');
  const isVisualOrRemedies =
    String(data.title || '').toLowerCase().includes('remedies') ||
    String(data.title || '').toLowerCase().includes('bonding') ||
    String(data.title || '').toLowerCase().includes('couple') ||
    String(data.type || '').toLowerCase().includes('astrology') ||
    String(data.type || '').toLowerCase().includes('couple');
  const hasVideoBlock = videoBlocks.length > 0 || imageBlocks.length > 1 || isVisualOrRemedies;
  if (hasVideoBlock) {
    const rawVidUrl = videoBlocks[0]?.url || '';
    const resolvedVidUrl = rawVidUrl
      ? /^https?:\/\//i.test(rawVidUrl)
        ? rawVidUrl
        : `${baseURL}${rawVidUrl.startsWith('/') ? '' : '/'}${rawVidUrl}`
      : '';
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
                {videoBlocks.length > 0 ? 'VIDEO' : 'VISUAL'} • {String(data.duration || '15 MINS').toUpperCase()}
              </Text>
            </View>
          </View>
        </View>

        <ScrollView contentContainerStyle={styles.vidScrollContent} showsVerticalScrollIndicator={false}>
          <View style={styles.vidHeroHeader}>
            <Text style={styles.vidOverline}>
              {videoBlocks.length > 0 ? 'GUIDED VIDEO SESSION' : 'GUIDED VISUAL SESSION'}
            </Text>
            <Text style={styles.vidHeroTitle}>{data.title}</Text>
          </View>

          {/* Primary Interactive Video Player (when video exists) */}
          {Boolean(resolvedVidUrl) && (
            <View style={styles.vidFrameCard}>
            <Video
              ref={playerVideoRef}
              source={{ uri: resolvedVidUrl }}
              style={styles.vidFramePlayer}
              resizeMode="cover"
              paused={!videoPlaying}
              repeat={videoRepeat}
              rate={videoRate}
              fullscreen={videoFullscreen}
              onFullscreenPlayerWillDismiss={() => setVideoFullscreen(false)}
              onLoad={(meta) => {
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

            {/* Top-left HD Badge */}
            <View style={styles.vidHdBadge}>
              <Text style={styles.vidHdTxt}>HD</Text>
            </View>

            {/* Center Overlay Controls: -10s | Play/Pause | +10s */}
            <View style={styles.vidCenterOverlay}>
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
          )}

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
          {imageBlocks.map((ib, iIdx) => {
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
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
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
