import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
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
import { useAuthStore } from '~/store/useAuthStore';
import {
  getCourseActivitiesForProgram,
  getCourseMetaForProgram,
  normalizeProgramKey,
} from '../data/courseActivities';

const DEFAULT_DAYS = [
  { day: 26, label: 'Mon', status: 'completed' },
  { day: 27, label: 'Tue', status: 'completed' },
  { day: 28, label: 'Wed', status: 'today' },
  { day: 29, label: 'Thu', status: 'locked' },
  { day: 30, label: 'Fri', status: 'locked' },
];

export const ActivityScreen = () => {
  const navigation = useNavigation<NativeStackNavigationProp<AppStackParamList>>();
  const insets = useSafeAreaInsets();
  const activeProgramId = useAuthStore((state) => state.activeProgramId);
  const isProgramSubscribed = useAuthStore((state) => state.isProgramSubscribed);
  const activeSubscriptions = useAuthStore((state) => state.activeSubscriptions);
  const daysRemaining = useAuthStore((state) => state.daysRemaining);

  const normalizedProgId = normalizeProgramKey(activeProgramId);
  const courseMeta = getCourseMetaForProgram(normalizedProgId);
  const isEnrolled = isProgramSubscribed(normalizedProgId);
  const activeSub = activeSubscriptions[normalizedProgId] || activeSubscriptions[activeProgramId];
  const planBadgeText = isEnrolled
    ? `${activeSub?.planName ? activeSub.planName : 'Active Plan'}${typeof daysRemaining === 'number' && daysRemaining > 0 ? ` • ${daysRemaining}d left` : ''}`
    : 'Preview Routine';

  const courseActivities = getCourseActivitiesForProgram(normalizedProgId);

  const [selectedDay, setSelectedDay] = useState(28);
  const [days, setDays] = useState<any[]>(DEFAULT_DAYS);
  const [activities, setActivities] = useState<any[]>(courseActivities);
  const [streak, setStreak] = useState(5);

  useEffect(() => {
    setActivities(courseActivities);
  }, [normalizedProgId]);

  useEffect(() => {
    const fetchJourney = async () => {
      try {
        const response = await api.get('/api/v1/activities/daily', {
          params: { programId: normalizedProgId },
        });
        if (response.data && response.data.success && response.data.data) {
          if (Array.isArray(response.data.data.days) && response.data.data.days.length > 0) {
            setDays(response.data.data.days);
          }
          if (typeof response.data.data.streak === 'number') {
            setStreak(response.data.data.streak);
          }
          if (typeof response.data.data.selectedDay === 'number') {
            setSelectedDay(response.data.data.selectedDay);
          }
          if (Array.isArray(response.data.data.activities) && response.data.data.activities.length > 0) {
            const backendActs = response.data.data.activities.map((a: any, idx: number) => ({
              id: a.id || `act_${idx + 1}`,
              title: a.title || 'Daily Activity',
              time: a.time || '10:00 AM',
              duration: a.duration || '15m',
              completed: Boolean(a.completed),
              icon: a.icon || '✨',
              color: a.color || courseMeta.color,
              bgColor: a.bgColor || courseMeta.bgLight,
            }));
            const customExtras = backendActs.filter(
              (a: any) =>
                String(a.id).startsWith('act_custom_') || String(a.id).startsWith('custom_')
            );
            if (customExtras.length > 0) {
              setActivities((prev) => {
                const existingIds = new Set(prev.map((p) => p.id));
                return [...prev, ...customExtras.filter((c: any) => !existingIds.has(c.id))];
              });
            }
          }
        }
      } catch (error) {
        console.error('Failed to fetch daily journey, using local fallback:', error);
      }
    };
    fetchJourney();
  }, [normalizedProgId]);

  const currentDayInfo = (days || []).find((d) => d && d.day === selectedDay);
  const isLocked = currentDayInfo?.status === 'locked';

  const completedCount = (activities || []).filter((a) => a && a.completed).length;
  const totalCount = (activities || []).length;
  const progressPercent = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

  const handleToggleComplete = (activityId: string) => {
    setActivities((prev) =>
      prev.map((a) => (a.id === activityId ? { ...a, completed: !a.completed } : a))
    );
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
                    onPress={() => setSelectedDay(item.day)}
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
          ) : (
            <View style={styles.activitiesSection}>
              <View style={styles.sectionHeaderRow}>
                <Text style={styles.sectionHeading}>Scheduled Activities</Text>
                <Text style={styles.sectionHint}>Tap icon to open • Check to complete</Text>
              </View>

              <View style={styles.activitiesGrid}>
                {activities.map((activity) => (
                  <TouchableOpacity
                    key={activity.id}
                    style={styles.circleActivityItem}
                    activeOpacity={0.82}
                    onPress={() => navigation.navigate('ActivityDetail', { id: activity.id })}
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
                        onPress={() => handleToggleComplete(activity.id)}
                      >
                        {activity.completed ? (
                          <CheckCircle2 size={18} color="#059669" fill="#FFFFFF" />
                        ) : (
                          <Circle size={18} color="#94A3B8" fill="#FFFFFF" />
                        )}
                      </TouchableOpacity>
                    </View>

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
                style={[styles.completeDayButton, { backgroundColor: courseMeta.color }]}
                activeOpacity={0.85}
                onPress={async () => {
                  try {
                    const response = await api.post('/api/v1/activities/complete', {
                      day: selectedDay,
                    });
                    if (response.data?.success) {
                      setStreak(response.data.data.newStreak);
                    }
                  } catch (e) {
                    console.error('Failed to mark complete', e);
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
