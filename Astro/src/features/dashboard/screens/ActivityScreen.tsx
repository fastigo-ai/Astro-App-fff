
import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AppStackParamList } from '~/app/navigation/types';
import {
  Lock,
  CheckCircle2,
  Circle,
  Sparkles,
  ChevronLeft,
  ShieldCheck,
} from 'lucide-react-native';

import { api } from '~/shared/api';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuthStore } from '~/store/useAuthStore';
import {
  getCourseActivitiesForProgram,
  getCourseMetaForProgram,
  normalizeProgramKey,
} from '../data/courseActivities';

const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;
const getIstDateKey = (date: Date = new Date()): string => {
  const ist = new Date(date.getTime() + IST_OFFSET_MS);
  const y = ist.getUTCFullYear();
  const m = String(ist.getUTCMonth() + 1).padStart(2, '0');
  const d = String(ist.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const buildDynamicDays = (
  currentCourseDay = 1,
  completedCourseDays: number[] = []
) => {
  const safeCurrent = Math.max(1, Number(currentCourseDay) || 1);
  const startDay = Math.max(1, safeCurrent - 2);
  return Array.from({ length: 6 }, (_, idx) => {
    const planDay = startDay + idx;
    const isCompleted = completedCourseDays.includes(planDay);
    const status = isCompleted
      ? 'completed'
      : planDay === safeCurrent
      ? 'today'
      : planDay > safeCurrent
      ? 'locked'
      : 'past';
    const label = planDay === safeCurrent ? 'Today' : planDay < safeCurrent ? 'Day' : 'Day';
    return {
      day: planDay,
      planDay,
      label,
      status,
    };
  });
};

export const ActivityScreen = () => {
  const navigation = useNavigation<NativeStackNavigationProp<AppStackParamList>>();
  const insets = useSafeAreaInsets();
  const activeProgramId = useAuthStore((state) => state.activeProgramId);
  const userPhone = useAuthStore((state) => state.user?.phone || state.phoneNumber);
  const isProgramSubscribed = useAuthStore((state) => state.isProgramSubscribed);
  const activeSubscriptions = useAuthStore((state) => state.activeSubscriptions);
  const daysRemaining = useAuthStore((state) => state.daysRemaining);

  const normalizedProgId = normalizeProgramKey(activeProgramId);
  const courseMeta = getCourseMetaForProgram(normalizedProgId);
  const isEnrolled = isProgramSubscribed(normalizedProgId);
  const activeSub = activeSubscriptions[normalizedProgId] || activeSubscriptions[activeProgramId];
  const subStartDate = activeSub?.startDate || activeSub?.activatedAt;
  const courseEndRaw = activeSub?.expiresAt || activeSub?.endDate;
  const courseEndMs = courseEndRaw ? new Date(courseEndRaw).getTime() : NaN;
  const courseDaysLeft =
    typeof activeSub?.daysRemaining === 'number'
      ? activeSub.daysRemaining
      : !Number.isNaN(courseEndMs)
      ? Math.max(0, Math.ceil((courseEndMs - Date.now()) / 86400000))
      : activeSub
      ? activeSub.durationDays || (activeSub.durationMonths || 3) * 30
      : daysRemaining;

  const courseActivities = getCourseActivitiesForProgram(normalizedProgId);

  const todayKey = getIstDateKey();
  const [selectedDay, setSelectedDay] = useState(1);
  const [hasUserSelectedDay, setHasUserSelectedDay] = useState(false);
  const [serverCourseDay, setServerCourseDay] = useState<number>(1);
  const [days, setDays] = useState<any[]>(() => buildDynamicDays(1));
  const selectedPlanDay = Math.max(
    1,
    hasUserSelectedDay ? selectedDay : serverCourseDay
  );
  const storageKey = `@astrobaby/activity_${normalizedProgId}_day_${selectedPlanDay}`;
  const planBadgeText = isEnrolled
    ? `Day ${selectedPlanDay} • ${activeSub?.planName ? activeSub.planName : 'Active Plan'}${typeof courseDaysLeft === 'number' && courseDaysLeft > 0 ? ` • ${courseDaysLeft}d left` : ''}`
    : 'Preview Routine';
  const [activities, setActivities] = useState<any[]>([]);
  const [streak, setStreak] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [completingDay, setCompletingDay] = useState(false);

  const fetchJourney = useCallback(async () => {
    setError(null);
    try {
      // Hydrate instantly from AsyncStorage so reloads never wipe UI state
      let cachedIds: string[] = [];
      let cachedStreak = 0;
      try {
        const raw = await AsyncStorage.getItem(storageKey);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed.completedIds)) cachedIds = parsed.completedIds;
          if (typeof parsed.streak === 'number') cachedStreak = parsed.streak;
        }
      } catch {}

      let mergedActs: any[] = [];
      let nextStreak = cachedStreak;

      const response = await api.get('/api/v1/activities/daily', {
        params: {
          programId: normalizedProgId,
          ...(hasUserSelectedDay ? { day: selectedPlanDay } : {}),
          ...(userPhone ? { phone: userPhone } : {}),
        },
      });
      let resolvedCourseDay = serverCourseDay;
      let serverCompletedDates: string[] = [];
      let serverCompletedCourseDays: number[] = [];
      if (response.data && response.data.success && response.data.data) {
        const d = response.data.data;
        if (typeof d.currentCourseDay === 'number' && d.currentCourseDay >= 1) {
          resolvedCourseDay = d.currentCourseDay;
          setServerCourseDay(d.currentCourseDay);
          if (!hasUserSelectedDay) {
            setSelectedDay(d.currentCourseDay);
          }
        }
        if (typeof d.streak === 'number' && d.streak >= nextStreak) {
          nextStreak = d.streak;
        }
        if (Array.isArray(d.completedDates)) {
          serverCompletedDates = d.completedDates;
        }
        if (Array.isArray(d.completedCourseDays)) {
          serverCompletedCourseDays = d.completedCourseDays;
        }
        const isTodayServerCompleted =
          serverCompletedCourseDays.includes(selectedPlanDay) ||
          (selectedPlanDay === resolvedCourseDay && serverCompletedDates.includes(todayKey));
        const serverDoneIds: string[] = Array.isArray(d.completedActivityIds) ? d.completedActivityIds : [];
        if (serverDoneIds.length > 0 || isTodayServerCompleted) {
          mergedActs = mergedActs.map((item) => ({
            ...item,
            completed: isTodayServerCompleted || serverDoneIds.includes(item.id) || item.completed,
          }));
        }
        if (Array.isArray(d.activities)) {
          mergedActs = d.activities.map((a: any, idx: number) => ({
            id: a.id || `act_${idx + 1}`,
            category: a.moduleName || a.category || '',
            title: a.title || 'Course Activity',
            time: a.time || '10:00 AM',
            duration: a.duration || '15m',
            completed: isTodayServerCompleted || serverDoneIds.includes(a.id) || cachedIds.includes(a.id) || Boolean(a.completed),
            icon: a.icon || '✨',
            color: a.color || courseMeta.color,
            bgColor: a.bgColor || courseMeta.bgLight,
            contentType: a.contentType,
            bannerUrl: a.bannerUrl || a.thumbnailUrl,
            thumbnailUrl: a.thumbnailUrl || a.bannerUrl,
            mediaUrl: a.mediaUrl,
            mediaUrls: a.mediaUrls,
            audioUrl: a.audioUrl,
            galleryPhotos: a.galleryPhotos,
            readingPages: a.readingPages,
            quizConfig: a.quizConfig,
            gameConfig: a.gameConfig,
            mediaItems: a.mediaItems,
            description: a.description,
            steps: a.steps,
            quiz: a.quiz,
          }));
        }
      }

      if (normalizedProgId === 'parenting') {
        try {
          const ptRes = await api.get('/api/v1/activities/parenting/trackers', {
            params: userPhone ? { phone: userPhone } : undefined,
          });
          const pt = ptRes.data?.data;
          if (pt) {
            if (typeof pt.streakDays === 'number' && pt.streakDays > nextStreak) nextStreak = pt.streakDays;
            if (Array.isArray(pt.completedActivityIds)) {
              mergedActs = mergedActs.map((a) => ({
                ...a,
                completed: pt.completedActivityIds.includes(a.id) || a.completed,
              }));
            }
          }
        } catch {
          // ignore
        }
      }

      setActivities(mergedActs);
      setStreak(nextStreak);
      const allDoneToday = mergedActs.length > 0 && mergedActs.every((a) => a.completed);
      setDays(
        buildDynamicDays(
          resolvedCourseDay,
          allDoneToday
            ? Array.from(new Set([...serverCompletedCourseDays, selectedPlanDay]))
            : serverCompletedCourseDays
        )
      );
      AsyncStorage.setItem(
        storageKey,
        JSON.stringify({
          completedIds: mergedActs.filter((a) => a.completed).map((a) => a.id),
          streak: nextStreak,
        })
      ).catch(() => {});
    } catch {
      setError('Could not load today’s activities. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [normalizedProgId, hasUserSelectedDay, selectedPlanDay, serverCourseDay, userPhone, todayKey, storageKey, courseMeta.color, courseMeta.bgLight]);

  useFocusEffect(
    useCallback(() => {
      fetchJourney();
    }, [fetchJourney])
  );

  const currentDayInfo = (days || []).find((d) => d && d.day === selectedDay);
  const isLocked = currentDayInfo?.status === 'locked';

  const completedCount = (activities || []).filter((a) => a && a.completed).length;
  const totalCount = (activities || []).length;
  const progressPercent = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

  const handleToggleComplete = async (activityId: string) => {
    const target = activities.find((a) => a.id === activityId);
    const nextCompleted = !target?.completed;
    const nextList = activities.map((a) =>
      a.id === activityId ? { ...a, completed: nextCompleted } : a
    );
    setActivities(nextList);

    const completedActivityIds = nextList.filter((a) => a.completed).map((a) => a.id);
    AsyncStorage.setItem(
      storageKey,
      JSON.stringify({ completedIds: completedActivityIds, streak })
    ).catch(() => {});

    api
      .post(`/api/v1/activities/${activityId}/complete`, {
        programId: normalizedProgId,
        completed: nextCompleted,
        day: selectedPlanDay,
        ...(userPhone ? { phone: userPhone } : {}),
      })
      .catch(() => {});

    const allNowDone = nextList.length > 0 && nextList.every((a) => a.completed);
    if (allNowDone) {
      setDays((prev) =>
        prev.map((d) => (d.day === selectedPlanDay ? { ...d, status: 'completed' } : d))
      );
      api
        .post('/api/v1/activities/complete', {
          day: selectedPlanDay,
          programId: normalizedProgId,
          ...(userPhone ? { phone: userPhone } : {}),
        })
        .then((res) => {
          if (res.data?.success && typeof res.data.data?.newStreak === 'number') {
            const ns = res.data.data.newStreak;
            setStreak(ns);
            AsyncStorage.setItem(
              storageKey,
              JSON.stringify({ completedIds: completedActivityIds, streak: ns })
            ).catch(() => {});
          }
        })
        .catch(() => {});
    }

    if (normalizedProgId === 'parenting') {
      api
        .post('/api/v1/activities/parenting/trackers', {
          phone: userPhone,
          completedActivityIds,
        })
        .catch(() => {});
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} bounces={false}>
        {/* Compact Course-Aware Header */}
        <View
          style={[
            styles.spiritualHeader,
            {
              paddingTop: Math.max(insets.top, 12) + 4,
              backgroundColor: courseMeta.bgLight,
              borderBottomColor: courseMeta.borderLight,
            },
          ]}
        >
          <View style={styles.topNavRow}>
            <TouchableOpacity
              style={styles.backBtn}
              onPress={() => {
                if (navigation.canGoBack()) {
                  navigation.goBack();
                } else {
                  (navigation as any).navigate('Dashboard');
                }
              }}
              activeOpacity={0.7}
            >
              <ChevronLeft size={20} color={courseMeta.color} />
              <Text style={[styles.backBtnText, { color: courseMeta.color }]}>Back</Text>
            </TouchableOpacity>

            <View style={styles.streakBadge}>
              <Sparkles size={13} color="#B45309" />
              <Text style={styles.streakBadgeText}>{streak} Day Streak!</Text>
            </View>
          </View>

          <View style={styles.headerCenterBlock}>
            <Text style={[styles.routineOverline, { color: courseMeta.color }]}>
              {courseMeta.label.toUpperCase()} ROUTINE
            </Text>
            <Text style={styles.headerMainTitle}>Daily Vedic Calendar</Text>
            <View
              style={[
                styles.planStatusBadge,
                { borderColor: courseMeta.borderLight, backgroundColor: '#FFFFFF' },
              ]}
            >
              <ShieldCheck size={13} color={isEnrolled ? '#059669' : courseMeta.color} />
              <Text
                style={[
                  styles.planStatusText,
                  { color: isEnrolled ? '#065F46' : courseMeta.color },
                ]}
              >
                {planBadgeText}
              </Text>
            </View>
          </View>
        </View>

        {/* Content Container */}
        <View style={styles.contentContainer}>
          {/* Shifted Up: Today's Progress Card */}
          <View style={styles.floatingProgressCard}>
            <View style={styles.progressHeader}>
              <Text style={styles.progressTitle}>Today&apos;s Progress</Text>
              <Text style={[styles.progressPercent, { color: courseMeta.color }]}>
                {Math.round(progressPercent)}%
              </Text>
            </View>
            <View style={styles.progressBarBg}>
              <View
                style={[
                  styles.progressBarFill,
                  { width: `${progressPercent}%`, backgroundColor: courseMeta.color },
                ]}
              />
            </View>
            <Text style={styles.progressSubtext}>
              {completedCount} of {totalCount} scheduled activities completed
            </Text>
          </View>

          {/* Day Selector */}
          <View style={styles.daySelectorContainer}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.dayScrollContent}
            >
              {days.map((item) => {
                const isSelected = selectedDay === item.day;
                const isCompleted = item.status === 'completed';
                const isToday = item.status === 'today';
                const isItemLocked = item.status === 'locked';

                let bgColor = '#FFFFFF';
                let textColor = '#6B7280';
                let borderColor = '#E2E8F0';

                if (isSelected) {
                  bgColor = '#0F172A';
                  textColor = '#FFFFFF';
                  borderColor = '#0F172A';
                } else if (isToday) {
                  borderColor = courseMeta.color;
                  textColor = '#0F172A';
                } else if (isItemLocked) {
                  bgColor = '#F8FAFC';
                }

                return (
                  <TouchableOpacity
                    key={item.day}
                    style={[styles.dayBox, { backgroundColor: bgColor, borderColor }]}
                    onPress={() => {
                      setHasUserSelectedDay(true);
                      setSelectedDay(item.day);
                    }}
                    activeOpacity={0.8}
                  >
                    <Text
                      style={[
                        styles.dayLabel,
                        { color: isSelected ? '#CBD5E1' : '#94A3B8' },
                      ]}
                    >
                      {item.label}
                    </Text>
                    <Text style={[styles.dayNumber, { color: textColor }]}>
                      {item.day}
                    </Text>

                    <View style={styles.statusIconContainer}>
                      {isCompleted && <CheckCircle2 size={15} color="#10B981" />}
                      {isItemLocked && <Lock size={13} color="#CBD5E1" />}
                      {isToday && !isCompleted && (
                        <Circle size={13} color={isSelected ? '#FFFFFF' : courseMeta.color} />
                      )}
                    </View>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>

          {/* Activities Compact Grid (2-3 per row with round circle icons) */}
          {isLocked ? (
            <View style={styles.lockedContainer}>
              <View style={styles.lockedIconCircle}>
                <Lock size={32} color="#9CA3AF" />
              </View>
              <Text style={styles.lockedTitle}>Day {selectedDay} is Locked</Text>
              <Text style={styles.lockedSubtitle}>
                Complete today&apos;s activities to unlock the next day&apos;s journey.
              </Text>
            </View>
          ) : loading && activities.length === 0 ? (
            <View style={{ paddingVertical: 48, alignItems: 'center' }}>
              <ActivityIndicator size="large" color={courseMeta.color} />
              <Text style={{ marginTop: 10, fontSize: 13, color: '#64748B', fontWeight: '600' }}>
                Loading Day {selectedPlanDay} activities...
              </Text>
            </View>
          ) : error && activities.length === 0 ? (
            <View style={{ paddingVertical: 36, paddingHorizontal: 24, alignItems: 'center' }}>
              <Text style={{ fontSize: 14, color: '#B91C1C', fontWeight: '700', textAlign: 'center', marginBottom: 12 }}>
                {error}
              </Text>
              <TouchableOpacity
                style={{ paddingHorizontal: 18, paddingVertical: 10, borderRadius: 20, backgroundColor: courseMeta.color }}
                onPress={() => {
                  setLoading(true);
                  fetchJourney();
                }}
              >
                <Text style={{ color: '#FFFFFF', fontSize: 13, fontWeight: '700' }}>Retry</Text>
              </TouchableOpacity>
            </View>
          ) : activities.length === 0 ? (
            <View
              style={{
                marginHorizontal: 16,
                marginTop: 18,
                paddingVertical: 36,
                paddingHorizontal: 24,
                borderRadius: 22,
                backgroundColor: '#FFFFFF',
                borderWidth: 1,
                borderColor: courseMeta.borderLight,
                alignItems: 'center',
              }}
            >
              <View
                style={{
                  width: 68,
                  height: 68,
                  borderRadius: 34,
                  backgroundColor: courseMeta.bgLight,
                  borderWidth: 1.5,
                  borderColor: courseMeta.borderLight,
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: 14,
                }}
              >
                <Sparkles size={28} color={courseMeta.color} />
              </View>
              <Text style={{ fontSize: 17, fontWeight: '800', color: '#0F172A', textAlign: 'center' }}>
                No Content for Day {selectedPlanDay}
              </Text>
              <Text
                style={{
                  fontSize: 13,
                  color: '#64748B',
                  textAlign: 'center',
                  lineHeight: 19,
                  marginTop: 6,
                }}
              >
                No activities are uploaded for Day {selectedPlanDay} yet. Check back soon or switch to another unlocked day.
              </Text>
              {selectedPlanDay !== serverCourseDay && (
                <TouchableOpacity
                  style={{
                    marginTop: 16,
                    paddingHorizontal: 18,
                    paddingVertical: 10,
                    borderRadius: 20,
                    backgroundColor: courseMeta.color,
                  }}
                  onPress={() => {
                    setHasUserSelectedDay(false);
                    setSelectedDay(serverCourseDay);
                  }}
                >
                  <Text style={{ color: '#FFFFFF', fontSize: 13, fontWeight: '700' }}>
                    Go to Today (Day {serverCourseDay})
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          ) : (
            <View style={styles.activitiesSection}>
              <View style={styles.sectionHeaderRow}>
                <Text style={styles.sectionHeading}>Scheduled Activities</Text>
                <Text style={styles.sectionHint}>Tap icon to open &amp; complete</Text>
              </View>

              <View style={styles.activitiesGrid}>
                {activities.map((activity) => (
                  <TouchableOpacity
                    key={activity.id}
                    style={styles.circleActivityItem}
                    activeOpacity={0.82}
                    onPress={() => {
                      if (activity.contentType === 'game' || activity.gameConfig?.gameType) {
                        navigation.navigate('PregnancyGames', {
                          initialGame: activity.gameConfig?.gameType || 'memory',
                          activityId: activity.id,
                          day: selectedPlanDay,
                          title: activity.title,
                          instructions: activity.gameConfig?.instructions || activity.description,
                        });
                        return;
                      }
                      const catLower = String(activity.category || activity.moduleName || '').toLowerCase();
                      const titleLower = String(activity.title || '').toLowerCase();
                      const isDirectAudio =
                        activity.contentType === 'audio' ||
                        Boolean(activity.audioUrl) ||
                        catLower.includes('music') ||
                        catLower.includes('hymn') ||
                        titleLower.includes('raga') ||
                        titleLower.includes('stotra') ||
                        titleLower.includes('mantra');
                      if (isDirectAudio) {
                        const imgUrl =
                          activity.bannerUrl ||
                          activity.thumbnailUrl ||
                          'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=1000&auto=format&fit=crop';
                        const desc =
                          activity.description || `Guided audio session for ${activity.title}.`;
                        navigation.navigate('GarbhSanskarAudio', {
                          activityId: activity.id,
                          day: selectedPlanDay,
                          initialTrack: {
                            id: activity.id,
                            title: activity.title,
                            titleHi: activity.title,
                            category: 'mantras',
                            categoryLabel: activity.category || 'Audio Session',
                            categoryLabelHi: activity.category || 'Audio Session',
                            imageUrl: imgUrl,
                            audioUrl: activity.audioUrl,
                            duration: activity.duration || '15m',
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
                      navigation.navigate('ActivityDetail', { id: activity.id, day: selectedPlanDay } as any);
                    }}
                  >
                    {/* Pure Round Circle Icon (no outer box) */}
                    <View style={styles.circleWrapper}>
                      <View
                        style={[
                          styles.roundIconCircle,
                          {
                            backgroundColor: activity.completed
                              ? '#ECFDF5'
                              : activity.bgColor || courseMeta.bgLight,
                            borderColor: activity.completed
                              ? '#10B981'
                              : courseMeta.borderLight,
                          },
                        ]}
                      >
                        <Text style={styles.roundIconEmoji}>{activity.icon || '✨'}</Text>
                      </View>

                      {/* Quick Complete Check Badge on Circle Rim */}
                      <TouchableOpacity
                        style={styles.gridCheckBtn}
                        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                        onPress={(e) => {
                          e.stopPropagation?.();
                          handleToggleComplete(activity.id);
                        }}
                      >
                        {activity.completed ? (
                          <CheckCircle2 size={20} color="#FFFFFF" fill="#059669" />
                        ) : (
                          <Circle size={18} color="#94A3B8" fill="#FFFFFF" />
                        )}
                      </TouchableOpacity>
                    </View>

                    {/* Category Badge (when present) */}
                    {!!(activity.category || activity.moduleName) && (
                      <Text style={styles.compactCategory} numberOfLines={1}>
                        {activity.category || activity.moduleName}
                      </Text>
                    )}

                    {/* Activity Name */}
                    <Text style={styles.compactTitle} numberOfLines={2}>
                      {activity.title}
                    </Text>

                    {/* Time & Duration */}
                    <Text style={styles.compactMeta} numberOfLines={1}>
                      {activity.time || '10:00 AM'} • {activity.duration || '15m'}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Mark Day Complete Button */}
              <TouchableOpacity
                style={[styles.completeDayButton, { backgroundColor: courseMeta.color }, completingDay && { opacity: 0.65 }]}
                activeOpacity={0.85}
                disabled={completingDay}
                onPress={async () => {
                  if (completingDay) return;
                  setCompletingDay(true);
                  const completedList = activities.map((a) => ({ ...a, completed: true }));
                  setActivities(completedList);
                  setDays((prev) =>
                    prev.map((d) => (d.day === selectedPlanDay ? { ...d, status: 'completed' } : d))
                  );
                  try {
                    const response = await api.post('/api/v1/activities/complete', {
                      day: selectedPlanDay,
                      programId: normalizedProgId,
                      ...(userPhone ? { phone: userPhone } : {}),
                    });
                    const updatedStreak =
                      response.data?.success && typeof response.data.data?.newStreak === 'number'
                        ? response.data.data.newStreak
                        : Math.max(1, streak);
                    setStreak(updatedStreak);
                    AsyncStorage.setItem(
                      storageKey,
                      JSON.stringify({
                        completedIds: completedList.map((a) => a.id),
                        streak: updatedStreak,
                      })
                    ).catch(() => {});
                    if (normalizedProgId === 'parenting') {
                      await api.post('/api/v1/activities/parenting/trackers', {
                        phone: userPhone,
                        completedActivityIds: completedList.map((a) => a.id),
                        streakDays: updatedStreak,
                      });
                    }
                    Alert.alert('Day Completed! ✨', `Great job completing Day ${currentDayInfo?.planDay || selectedPlanDay} of your ${courseMeta.label} routine!`);
                  } catch (e) {
                    Alert.alert('Sync Error', 'Could not save day completion. Please try again.');
                  } finally {
                    setCompletingDay(false);
                  }
                }}
              >
                <Sparkles size={18} color="#FFFFFF" style={{ marginRight: 8 }} />
                <Text style={styles.completeDayButtonText}>Mark Day as Complete</Text>
              </TouchableOpacity>
            </View>
          )}

          <View style={{ height: 110 }} />
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAF9F6',
  },
  spiritualHeader: {
    paddingHorizontal: 16,
    paddingBottom: 14,
    borderBottomWidth: 1,
  },
  topNavRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
    paddingHorizontal: 4,
  },
  backBtnText: {
    fontSize: 15,
    fontWeight: '700',
    marginLeft: 2,
  },
  streakBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  streakBadgeText: {
    color: '#B45309',
    fontWeight: '800',
    fontSize: 11.5,
    marginLeft: 5,
  },
  headerCenterBlock: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 2,
  },
  routineOverline: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.7,
    textAlign: 'center',
  },
  headerMainTitle: {
    fontSize: 21,
    fontWeight: '900',
    color: '#0F172A',
    marginTop: 2,
    textAlign: 'center',
  },
  planStatusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
    marginTop: 8,
  },
  planStatusText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  contentContainer: {
    flex: 1,
    paddingTop: 14,
  },
  floatingProgressCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 1,
    marginBottom: 14,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  progressTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0F172A',
  },
  progressPercent: {
    fontSize: 15,
    fontWeight: '900',
  },
  progressBarBg: {
    height: 7,
    backgroundColor: '#F1F5F9',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 6,
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  progressSubtext: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '500',
  },
  daySelectorContainer: {
    marginBottom: 16,
  },
  dayScrollContent: {
    paddingHorizontal: 16,
    gap: 10,
  },
  dayBox: {
    width: 62,
    height: 74,
    borderRadius: 16,
    borderWidth: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dayLabel: {
    fontSize: 11,
    fontWeight: '700',
    marginBottom: 2,
  },
  dayNumber: {
    fontSize: 18,
    fontWeight: '900',
  },
  statusIconContainer: {
    marginTop: 3,
  },
  lockedContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
    marginHorizontal: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    borderStyle: 'dashed',
  },
  lockedIconCircle: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  lockedTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#334155',
    marginBottom: 4,
  },
  lockedSubtitle: {
    fontSize: 13,
    color: '#94A3B8',
    textAlign: 'center',
    paddingHorizontal: 24,
    lineHeight: 18,
  },
  activitiesSection: {
    paddingHorizontal: 16,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionHeading: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0F172A',
  },
  sectionHint: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '500',
  },
  activitiesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
    rowGap: 18,
    marginBottom: 20,
  },
  circleActivityItem: {
    width: '33.33%',
    alignItems: 'center',
    paddingHorizontal: 6,
  },
  circleWrapper: {
    position: 'relative',
    marginBottom: 8,
  },
  gridCheckBtn: {
    position: 'absolute',
    top: -2,
    right: -4,
    zIndex: 2,
    borderRadius: 10,
  },
  roundIconCircle: {
    width: 66,
    height: 66,
    borderRadius: 33,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  roundIconEmoji: {
    fontSize: 26,
  },
  compactTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0F172A',
    textAlign: 'center',
    lineHeight: 16,
  },
  compactCategory: {
    fontSize: 10,
    fontWeight: '800',
    color: '#0F766E',
    textAlign: 'center',
    marginBottom: 2,
  },
  compactMeta: {
    fontSize: 10,
    fontWeight: '600',
    color: '#64748B',
    marginTop: 2,
    textAlign: 'center',
  },
  completeDayButton: {
    flexDirection: 'row',
    paddingVertical: 15,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.14,
    shadowRadius: 8,
    elevation: 3,
  },
  completeDayButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
});
