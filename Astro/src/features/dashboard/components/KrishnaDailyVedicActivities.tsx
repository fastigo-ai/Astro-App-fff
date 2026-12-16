import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  Image as RNImage,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AppStackParamList } from '~/app/navigation/types';
import { Calendar, CheckCircle2 } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { api, baseURL } from '~/shared/api';
import { useAuthStore } from '~/store/useAuthStore';
import {
  getCourseActivitiesForProgram,
  getCourseMetaForProgram,
  normalizeProgramKey,
} from '../data/courseActivities';

type NavigationProp = NativeStackNavigationProp<AppStackParamList>;
const { width } = Dimensions.get('window');
const CARD_WIDTH = Math.min(210, Math.round(width * 0.54));

const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;
const getIstDateKey = (date: Date = new Date()): string => {
  const ist = new Date(date.getTime() + IST_OFFSET_MS);
  const y = ist.getUTCFullYear();
  const m = String(ist.getUTCMonth() + 1).padStart(2, '0');
  const d = String(ist.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

export const KrishnaDailyVedicActivities = () => {
  const navigation = useNavigation<NavigationProp>();
  const { i18n } = useTranslation();
  const isHindi = i18n.language === 'hi';
  const activeProgramId = useAuthStore((state) => state.activeProgramId);
  const normalizedProgId = normalizeProgramKey(activeProgramId);
  const [remoteActivities, setRemoteActivities] = useState<any[] | null>(null);
  const [serverCourseDay, setServerCourseDay] = useState<number>(1);

  useFocusEffect(
    useCallback(() => {
      let mounted = true;
      const authState = useAuthStore.getState();
      const userPhone = authState.user?.phone || authState.phoneNumber;
      api
        .get('/api/v1/activities/daily', {
          params: {
            programId: normalizedProgId,
            ...(userPhone ? { phone: userPhone } : {}),
          },
        })
        .then((res) => {
          if (!mounted) return;
          const d = res.data?.data;
          if (!d) return;
          const resolvedDay =
            typeof d.currentCourseDay === 'number' && d.currentCourseDay >= 1
              ? d.currentCourseDay
              : 1;
          setServerCourseDay(resolvedDay);
          if (Array.isArray(d.activities)) {
            const todayKey = getIstDateKey();
            const doneIds: string[] = Array.isArray(d.completedActivityIds)
              ? d.completedActivityIds
              : [];
            const doneDates: string[] = Array.isArray(d.completedDates) ? d.completedDates : [];
            const doneCourseDays: number[] = Array.isArray(d.completedCourseDays)
              ? d.completedCourseDays
              : [];
            const dayDone = doneDates.includes(todayKey) || doneCourseDays.includes(resolvedDay);
            setRemoteActivities(
              d.activities.map((a: any) => ({
                ...a,
                completed: dayDone || Boolean(a.completed) || doneIds.includes(a.id),
              }))
            );
          }
        })
        .catch(() => {});
      return () => {
        mounted = false;
      };
    }, [normalizedProgId])
  );

  const courseMeta = getCourseMetaForProgram(activeProgramId);
  const featureActivities = (
    remoteActivities !== null
      ? remoteActivities
      : getCourseActivitiesForProgram(activeProgramId)
  ).map((act: any) => {
    const resolvedBanner =
      act.bannerUrl ||
      act.thumbnailUrl ||
      (Array.isArray(act.galleryPhotos) && act.galleryPhotos[0]?.url) ||
      (Array.isArray(act.mediaUrls) ? act.mediaUrls[0] : undefined) ||
      (act.mediaUrl && !/\.(mp4|mov|m4v|webm|m3u8|mp3|wav|m4a)/i.test(act.mediaUrl)
        ? act.mediaUrl
        : undefined) ||
      '';
    return {
      ...act,
      detailId: act.id,
      displayTitle: isHindi && act.titleHi ? act.titleHi : act.title,
      bannerUrl: resolvedBanner,
    };
  });

  const headerInfo = {
    badge: isHindi ? courseMeta.sectionBadgeHi : courseMeta.sectionBadgeEn,
    title: isHindi ? courseMeta.sectionTitleHi : courseMeta.sectionTitleEn,
  };

  const navigateToActivitiesScreen = () => {
    try {
      const parent = navigation.getParent();
      if (parent) {
        (parent as any).navigate('Activity');
      } else {
        (navigation as any).navigate('Activity');
      }
    } catch {
      (navigation as any).navigate('Activity');
    }
  };

  const handleOpenActivity = (act: any) => {
    if (act.contentType === 'game' || act.gameConfig?.gameType) {
      navigation.navigate('PregnancyGames', {
        initialGame: act.gameConfig?.gameType || 'memory',
        activityId: act.id,
        day: serverCourseDay,
        title: act.title,
        instructions: act.gameConfig?.instructions || act.description,
      });
      return;
    }
    const catLower = String(act.moduleName || act.category || '').toLowerCase();
    const titleLower = String(act.title || '').toLowerCase();
    const isDirectAudio =
      act.contentType === 'audio' ||
      Boolean(act.audioUrl) ||
      catLower.includes('music') ||
      catLower.includes('hymn') ||
      titleLower.includes('raga') ||
      titleLower.includes('stotra') ||
      titleLower.includes('mantra');
    if (isDirectAudio) {
      const desc = act.description || `Guided audio session for ${act.title}.`;
      navigation.navigate('GarbhSanskarAudio', {
        activityId: act.id,
        day: serverCourseDay,
        initialTrack: {
          id: act.id,
          title: act.title,
          titleHi: act.title,
          category: 'mantras',
          categoryLabel: act.moduleName || act.type || 'Audio Session',
          categoryLabelHi: act.moduleName || act.type || 'Audio Session',
          imageUrl:
            act.bannerUrl ||
            'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=1000&auto=format&fit=crop',
          audioUrl: act.audioUrl,
          duration: act.duration || '15m',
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
      return;
    }
    if (act.detailId) {
      navigation.navigate('ActivityDetail', { id: act.detailId, day: serverCourseDay } as any);
    } else {
      navigateToActivitiesScreen();
    }
  };

  return (
    <View style={styles.container}>
      {/* Header Row */}
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.headerBadge}>
            {headerInfo.badge}
          </Text>
          <Text style={styles.headerTitle}>
            {headerInfo.title}
          </Text>
        </View>

        {/* Clickable "See All" pill leading to full Activity screen */}
        <TouchableOpacity
          style={styles.seeAllPill}
          activeOpacity={0.7}
          onPress={navigateToActivitiesScreen}
        >
          <Text style={styles.seeAllText}>
            {isHindi ? `सभी देखें (${featureActivities.length}) >` : `See All (${featureActivities.length}) →`}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Swipeable Horizontal Cards (Single Activity Name + Photo Only) */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.cardsScrollContent}
        snapToInterval={CARD_WIDTH + 14}
        decelerationRate="fast"
      >
        {featureActivities.map((act) => {
          const isDone = act.completed;

          return (
            <TouchableOpacity
              key={act.id}
              style={styles.activitySwipeCard}
              activeOpacity={0.88}
              onPress={() => handleOpenActivity(act)}
            >
              {/* Photo of the activity */}
              <View style={styles.imageBox}>
                <RNImage
                  source={
                    act.bannerUrl
                      ? {
                          uri: /^https?:\/\//i.test(act.bannerUrl)
                            ? act.bannerUrl
                            : `${baseURL}${act.bannerUrl.startsWith('/') ? '' : '/'}${act.bannerUrl}`,
                        }
                      : act.image
                  }
                  style={styles.cardImage}
                  resizeMode="cover"
                />
                {isDone && (
                  <View style={styles.checkBadge}>
                    <CheckCircle2 size={14} color="#FFFFFF" />
                  </View>
                )}
              </View>

              {/* Single text of the activity name */}
              <View style={styles.titleContainer}>
                <Text style={styles.activityTitleText} numberOfLines={2}>
                  {act.displayTitle}
                </Text>
              </View>
            </TouchableOpacity>
          );
        })}

        {/* Final "View All" Card Box */}
        <TouchableOpacity
          style={styles.viewAllCard}
          activeOpacity={0.85}
          onPress={navigateToActivitiesScreen}
        >
          <View style={styles.viewAllIconRing}>
            <Calendar size={28} color="#831843" />
          </View>
          <Text style={styles.viewAllTitle}>
            {isHindi ? 'सभी क्रियाएं देखें' : 'View All Activities'}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 12,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  headerBadge: {
    fontSize: 11,
    fontWeight: '800',
    color: '#D97706',
    letterSpacing: 0.6,
    marginBottom: 2,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1E1B4B',
  },
  seeAllPill: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  seeAllText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#B45309',
  },
  cardsScrollContent: {
    paddingHorizontal: 16,
    gap: 14,
    paddingBottom: 6,
  },
  activitySwipeCard: {
    width: CARD_WIDTH,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 3,
  },
  imageBox: {
    width: '100%',
    height: 140,
    backgroundColor: '#F1F5F9',
    position: 'relative',
  },
  cardImage: {
    width: '100%',
    height: '100%',
  },
  checkBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: '#16A34A',
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
    elevation: 2,
  },
  titleContainer: {
    paddingVertical: 12,
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  activityTitleText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#1E1B4B',
    textAlign: 'center',
    lineHeight: 18,
  },
  viewAllCard: {
    width: CARD_WIDTH - 20,
    backgroundColor: '#FDF2F8',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1.5,
    borderColor: '#FCE7F3',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#831843',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    minHeight: 180,
  },
  viewAllIconRing: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  viewAllTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#831843',
    textAlign: 'center',
    lineHeight: 18,
  },
});
