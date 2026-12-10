import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { Star, Flame, CheckCircle2, MessageCircle } from 'lucide-react-native';
import { api } from '~/shared/api';
import { useAuthStore } from '~/store/useAuthStore';

export const ParentingLiveWidget = () => {
  const navigation = useNavigation<any>();
  const userPhone = useAuthStore((s) => s.user?.phone || s.phoneNumber);

  const [stars, setStars] = useState(0);
  const [streakDays, setStreakDays] = useState(0);
  const [modulesPracticed, setModulesPracticed] = useState(0);
  const [disciplineDone, setDisciplineDone] = useState(0);
  const [disciplineTotal, setDisciplineTotal] = useState(4);

  useFocusEffect(
    useCallback(() => {
      api
        .get('/api/v1/activities/parenting/trackers', {
          params: userPhone ? { phone: userPhone } : undefined,
        })
        .then((res) => {
          const d = res.data?.data;
          if (!d) return;
          if (typeof d.stars === 'number') setStars(d.stars);
          if (typeof d.streakDays === 'number') setStreakDays(d.streakDays);
          if (Array.isArray(d.completedModuleIds)) {
            setModulesPracticed(d.completedModuleIds.length);
          }
          const customCount = Array.isArray(d.customHabits) ? d.customHabits.length : 0;
          const total = 4 + customCount;
          setDisciplineTotal(total);
          if (d.disciplineChecked && typeof d.disciplineChecked === 'object') {
            const done = Object.values(d.disciplineChecked).filter(Boolean).length;
            setDisciplineDone(Math.min(total, done));
          }
        })
        .catch(() => {});
    }, [userPhone])
  );

  const modulePct = Math.min(100, Math.round((modulesPracticed / 10) * 100));
  const disciplinePct = disciplineTotal > 0 ? Math.min(100, Math.round((disciplineDone / disciplineTotal) * 100)) : 0;

  return (
    <View style={styles.card}>
      {/* Live Stats Top Row */}
      <View style={styles.topRow}>
        <View style={styles.starPill}>
          <Star size={16} color="#F59E0B" fill="#F59E0B" />
          <Text style={styles.starText}>{stars} Stars</Text>
        </View>
        <View style={styles.streakPill}>
          <Flame size={14} color="#D97706" />
          <Text style={styles.streakText}>{streakDays}d Streak</Text>
        </View>
      </View>

      {/* Real-time 10-Module Progress */}
      <View style={styles.metricBlock}>
        <View style={styles.metricRow}>
          <Text style={styles.metricLabel}>10-Module Mastery ({modulesPracticed}/10)</Text>
          <Text style={styles.metricValue}>{modulePct}%</Text>
        </View>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${modulePct}%`, backgroundColor: '#0F766E' }]} />
        </View>
      </View>

      {/* Real-time Discipline Consistency */}
      <View style={styles.metricBlock}>
        <View style={styles.metricRow}>
          <Text style={styles.metricLabel}>Today&apos;s Discipline ({disciplineDone}/{disciplineTotal} habits)</Text>
          <Text style={[styles.metricValue, { color: '#0369A1' }]}>{disciplinePct}%</Text>
        </View>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${disciplinePct}%`, backgroundColor: '#0369A1' }]} />
        </View>
      </View>

      {/* Quick Actions */}
      <View style={styles.actionsRow}>
        <TouchableOpacity
          style={[styles.actionBtn, { backgroundColor: '#F0FDFA', borderColor: '#99F6E4' }]}
          onPress={() => navigation.navigate('Parenting', { section: 'discipline_tracker' })}
          activeOpacity={0.85}
        >
          <CheckCircle2 size={14} color="#0F766E" />
          <Text style={[styles.actionText, { color: '#0F766E' }]}>Discipline</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionBtn, { backgroundColor: '#FFFBEB', borderColor: '#FDE68A' }]}
          onPress={() => navigation.navigate('Parenting', { section: 'progress_tracker' })}
          activeOpacity={0.85}
        >
          <Star size={14} color="#B45309" />
          <Text style={[styles.actionText, { color: '#B45309' }]}>Mera Sitara</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionBtn, { backgroundColor: '#EEF2FF', borderColor: '#C7D2FE' }]}
          onPress={() => navigation.navigate('Parenting', { section: 'expert_qa' })}
          activeOpacity={0.85}
        >
          <MessageCircle size={14} color="#4338CA" />
          <Text style={[styles.actionText, { color: '#4338CA' }]}>Ask Expert</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 16,
    marginBottom: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 20,
    padding: 16,
    gap: 12,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  starPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFFBEB',
    borderWidth: 1,
    borderColor: '#FDE68A',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
  },
  starText: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#92400E',
  },
  streakPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#F0FDFA',
    borderWidth: 1,
    borderColor: '#99F6E4',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  streakText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#0F766E',
  },
  metricBlock: {
    gap: 5,
  },
  metricRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  metricLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#334155',
  },
  metricValue: {
    fontSize: 12,
    fontWeight: '800',
    color: '#0F766E',
  },
  progressTrack: {
    height: 7,
    backgroundColor: '#F1F5F9',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 2,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 9,
    borderRadius: 12,
    borderWidth: 1,
  },
  actionText: {
    fontSize: 11.5,
    fontWeight: '800',
  },
});
