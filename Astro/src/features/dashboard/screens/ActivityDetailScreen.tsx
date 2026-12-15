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
  Volume2,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Video, { VideoRef } from 'react-native-video';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { api } from '~/shared/api';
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
  const [playbackSec, setPlaybackSec] = useState(0);
  const [durationSec, setDurationSec] = useState(180);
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
          lower.includes('story') || lower.includes('katha') || lower.includes('values');
        return {
          id: found.id,
          title: found.title,
          type: isAudio ? 'Guided Audio & Chanting' : isStory ? 'Story Reading' : 'Guided Course Routine',
          duration: found.duration || '15 mins',
          color: found.color || '#0F766E',
          iconName: isAudio ? 'Music' : isStory ? 'BookOpen' : 'Sparkles',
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
                : `Practice "${found.title}" mindfully today to support holistic growth and daily consistency.`,
            },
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
    const fetchDetail = async () => {
      const localResolved = resolveLocalActivity(id);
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
    const todayKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const cacheKey = `@astro_daily_progress_${programId}_${todayKey}`;

    try {
      const raw = await AsyncStorage.getItem(cacheKey);
      const parsed = raw ? JSON.parse(raw) : {};
      const prevIds: string[] = Array.isArray(parsed.completedIds) ? parsed.completedIds : [];
      if (!prevIds.includes(id)) {
        await AsyncStorage.setItem(
          cacheKey,
          JSON.stringify({ ...parsed, completedIds: [...prevIds, id] })
        );
      }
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
      ty.includes('audio') ||
      ty.includes('chant')
    ) {
      return 'audio';
    }
    if (data?.storyText || t.includes('story') || t.includes('katha') || ty.includes('story')) {
      return 'story';
    }
    return 'routine';
  })();

  const renderContentBlock = (block: ContentBlock, index: number) => {
    switch (block.type) {
      case 'text':
        return (
          <Text key={index} style={styles.textContent}>
            {block.text}
          </Text>
        );
      case 'image':
        return (
          <View key={index} style={styles.imageWrapper}>
            <Image 
              source={{ uri: block.url }} 
              style={styles.contentImage} 
              resizeMode="cover"
            />
          </View>
        );
      case 'steps':
        return (
          <View key={index} style={styles.stepsContainer}>
            <Text style={styles.stepsTitle}>Interactive Practice Checklist:</Text>
            {block.steps?.map((step, stepIndex) => {
              const checked = !!checkedSteps[stepIndex];
              return (
                <TouchableOpacity
                  key={stepIndex}
                  style={[
                    styles.stepRow,
                    {
                      backgroundColor: checked ? '#F0FDFA' : '#F8FAFC',
                      padding: 10,
                      borderRadius: 12,
                      borderWidth: 1,
                      borderColor: checked ? '#99F6E4' : '#E2E8F0',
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
                      { backgroundColor: checked ? '#059669' : data?.color || '#0F766E' },
                    ]}
                  >
                    <Text style={styles.stepNumber}>{checked ? '✓' : stepIndex + 1}</Text>
                  </View>
                  <Text
                    style={[
                      styles.stepText,
                      checked && { textDecorationLine: 'line-through', color: '#64748B' },
                    ]}
                  >
                    {step}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        );
      case 'video':
        return (
          <View key={index} style={styles.videoPlaceholder}>
            <PlayCircle size={48} color="#FFFFFF" />
            <Text style={styles.videoText}>Video Player (Powered by Admin URL)</Text>
          </View>
        );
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

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top || 20, backgroundColor: data.color }]}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <ChevronLeft size={24} color="#FFF" />
        </TouchableOpacity>
        
        <View style={styles.headerIconWrapper}>
          {getIcon(data.iconName, 40, '#FFF')}
        </View>
        <Text style={styles.headerTitle}>{data.title}</Text>
        <Text style={styles.headerSubtitle}>{data.type} • {data.duration}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.contentScroll} showsVerticalScrollIndicator={false}>
        {activityMode === 'audio' && (
          <View style={[styles.audioCard, { borderColor: `${data.color}33` }]}>
            <Video
              ref={videoRef}
              source={{
                uri:
                  data.audioUrl ||
                  'https://cdn.pixabay.com/download/audio/2022/05/16/audio_c89013e896.mp3',
              }}
              paused={!isPlaying}
              repeat={true}
              onLoad={(meta) => setDurationSec(Math.round(meta.duration || 180))}
              onProgress={(p) => setPlaybackSec(Math.round(p.currentTime || 0))}
              style={{ width: 0, height: 0 }}
            />

            <View style={styles.auraStage}>
              <Animated.View
                style={[
                  styles.auraRingOuter,
                  {
                    backgroundColor: `${data.color}18`,
                    transform: [
                      {
                        scale: pulseAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [1, 1.32],
                        }),
                      },
                    ],
                    opacity: pulseAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0.85, 0.25],
                    }),
                  },
                ]}
              />
              <Animated.View
                style={[
                  styles.auraRingInner,
                  {
                    backgroundColor: `${data.color}28`,
                    transform: [
                      {
                        scale: pulseAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [1, 1.16],
                        }),
                      },
                    ],
                  },
                ]}
              />
              <View style={[styles.auraCore, { backgroundColor: data.color }]}>
                <Volume2 size={30} color="#FFFFFF" />
              </View>
            </View>

            <View style={styles.eqRow}>
              {[waveAnim1, waveAnim2, waveAnim3, waveAnim2, waveAnim1].map((anim, i) => (
                <Animated.View
                  key={i}
                  style={[
                    styles.eqBar,
                    {
                      backgroundColor: data.color,
                      transform: [{ scaleY: isPlaying ? anim : 0.25 }],
                    },
                  ]}
                />
              ))}
            </View>

            <Text style={styles.audioStatusLabel}>
              {isPlaying ? 'Playing Sacred Sound • Stay Mindful' : 'Tap Play to Begin Audio Session'}
            </Text>

            <View style={styles.audioProgressWrap}>
              <View style={styles.audioProgressTrack}>
                <View
                  style={[
                    styles.audioProgressFill,
                    {
                      width: `${Math.min(100, (playbackSec / Math.max(1, durationSec)) * 100)}%`,
                      backgroundColor: data.color,
                    },
                  ]}
                />
              </View>
              <View style={styles.audioTimeRow}>
                <Text style={styles.audioTimeText}>{formatTime(playbackSec)}</Text>
                <Text style={styles.audioTimeText}>{formatTime(durationSec)}</Text>
              </View>
            </View>

            <View style={styles.audioControlsRow}>
              <TouchableOpacity
                style={styles.seekBtn}
                onPress={() => {
                  const next = Math.max(0, playbackSec - 10);
                  setPlaybackSec(next);
                  videoRef.current?.seek(next);
                }}
              >
                <RotateCcw size={18} color="#475569" />
                <Text style={styles.seekBtnText}>-10s</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.playMainBtn, { backgroundColor: data.color }]}
                onPress={() => setIsPlaying((p) => !p)}
              >
                {isPlaying ? (
                  <PauseCircle size={32} color="#FFFFFF" />
                ) : (
                  <PlayCircle size={32} color="#FFFFFF" />
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.seekBtn}
                onPress={() => {
                  const next = Math.min(durationSec, playbackSec + 10);
                  setPlaybackSec(next);
                  videoRef.current?.seek(next);
                }}
              >
                <Text style={styles.seekBtnText}>+10s</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {activityMode === 'story' && data.storyText && (
          <View style={styles.storyCard}>
            <View style={styles.storyHeaderRow}>
              <Text style={styles.storyBadge}>📖 Story Reading</Text>
              <View style={{ flexDirection: 'row', gap: 6 }}>
                <TouchableOpacity
                  style={styles.fontBtn}
                  onPress={() => setStoryFontSize((s) => Math.max(13, s - 1))}
                >
                  <Text style={styles.fontBtnText}>A-</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.fontBtn}
                  onPress={() => setStoryFontSize((s) => Math.min(20, s + 1))}
                >
                  <Text style={styles.fontBtnText}>A+</Text>
                </TouchableOpacity>
              </View>
            </View>
            <Text style={[styles.storyBodyText, { fontSize: storyFontSize, lineHeight: storyFontSize * 1.55 }]}>
              {data.storyText}
            </Text>
            {!!data.moralText && (
              <View style={styles.moralBox}>
                <Text style={styles.moralTitle}>✨ Sanskar Moral</Text>
                <Text style={styles.moralBody}>{data.moralText}</Text>
              </View>
            )}
          </View>
        )}

        {data.contentBlocks.map(renderContentBlock)}
        
        <TouchableOpacity 
          style={[styles.completeBtn, { backgroundColor: isCompleted ? '#10B981' : data.color }]}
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
    paddingBottom: 40,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 4,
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
    fontSize: 24,
    fontWeight: '900',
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
  stepsContainer: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 20,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#FEF3C7',
    shadowColor: '#F59E0B',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.03,
    shadowRadius: 8,
    elevation: 2,
  },
  stepsTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#374151',
    marginBottom: 16,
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
