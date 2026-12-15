import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import {
  ArrowLeft,
  BarChart3,
  CheckCircle2,
  Circle,
  Flame,
  Calendar,
  Sparkles,
} from 'lucide-react-native';
import { api } from '~/shared/api';
import { useAuthStore } from '~/store/useAuthStore';

export const BeejDailyProgressScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const { i18n } = useTranslation();
  const user = useAuthStore((s) => s.user);
  const activeProgramId = useAuthStore((s) => s.activeProgramId);
  const [useHindi, setUseHindi] = useState(i18n.language === 'hi');
  const [loading, setLoading] = useState(true);
  const [todayActivities, setTodayActivities] = useState<any[]>([]);
  const [streakDays, setStreakDays] = useState(0);
  const [cycleDay, setCycleDay] = useState(1);
  const [cycleLength, setCycleLength] = useState(28);
  const [historyDays, setHistoryDays] = useState<any[]>([]);

  const programId = activeProgramId || 'beej_sanskar';

  useEffect(() => {
    let active = true;
    const phone = user?.phone;
    if (!phone) {
      setLoading(false);
      return;
    }
    setLoading(true);
    Promise.all([
      api.get('/api/v1/activities/daily', { params: { phone, programId } }).catch(() => null),
      api.get('/api/v1/mom/fertility', { params: { phone } }).catch(() => null),
    ])
      .then(([todayRes, fertRes]) => {
        if (!active) return;
        const data = todayRes?.data?.data || {};
        const list = Array.isArray(data.activities) ? data.activities : [];
        const completedIds: string[] = Array.isArray(data.completedActivityIds) ? data.completedActivityIds : [];
        const todayKey = new Date().toISOString().slice(0, 10);
        const dayDone = Array.isArray(data.completedDates) && data.completedDates.includes(todayKey);
        setTodayActivities(
          list.map((a: any) => ({
            ...a,
            completed: dayDone || Boolean(a.completed) || completedIds.includes(a.id),
          }))
        );
        if (data.streak !== undefined) setStreakDays(Number(data.streak) || 0);
        if (Array.isArray(data.completedDates)) {
          setHistoryDays(data.completedDates.map((d: string) => ({ date: d, completionPercentage: 100 })));
        }

        if (fertRes?.data?.data) {
          const len = Number(fertRes.data.data.cycleLength) || 28;
          setCycleLength(len);
          if (fertRes.data.data.lmpDate) {
            const lmp = new Date(fertRes.data.data.lmpDate);
            if (!isNaN(lmp.getTime())) {
              const diff = Math.max(0, Math.floor((Date.now() - lmp.getTime()) / 86400000));
              setCycleDay((diff % len) + 1);
            }
          }
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user?.phone, programId]);

  const completedCount = todayActivities.filter((a) => a.completed).length;
  const totalCount = todayActivities.length;
  const completionPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation.goBack()}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <ArrowLeft size={22} color="#1F2937" />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>
            {useHindi ? 'दैनिक प्रगति रिपोर्ट' : 'Daily Progress Report'}
          </Text>
          <Text style={styles.headerSub}>
            {useHindi ? 'बीज संस्कार • 150-दिवसीय दिनचर्या विश्लेषण' : 'Beej Sanskar • Daily Preparation Tracker'}
          </Text>
        </View>
        <TouchableOpacity style={styles.langBtn} onPress={() => setUseHindi((p) => !p)}>
          <Text style={styles.langBtnText}>{useHindi ? 'ENG' : 'हिंदी'}</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {loading ? (
          <View style={styles.centerBox}>
            <ActivityIndicator size="large" color="#D97706" />
          </View>
        ) : (
          <>
            {/* Summary Metrics */}
            <View style={styles.statsRow}>
              <View style={styles.statCard}>
                <BarChart3 size={20} color="#D97706" />
                <Text style={styles.statValue}>{completionPct}%</Text>
                <Text style={styles.statLabel}>
                  {useHindi ? 'आज की पूर्णता' : 'Today Done'}
                </Text>
              </View>
              <View style={styles.statCard}>
                <Flame size={20} color="#059669" />
                <Text style={styles.statValue}>{streakDays}</Text>
                <Text style={styles.statLabel}>
                  {useHindi ? 'दैनिक स्ट्रीक' : 'Day Streak'}
                </Text>
              </View>
              <View style={styles.statCard}>
                <Calendar size={20} color="#B45309" />
                <Text style={styles.statValue}>
                  {cycleDay}/{cycleLength}
                </Text>
                <Text style={styles.statLabel}>
                  {useHindi ? 'चक्र दिवस' : 'Cycle Day'}
                </Text>
              </View>
            </View>

            {/* Progress Bar Card */}
            <View style={styles.card}>
              <View style={styles.cardHeaderRow}>
                <Sparkles size={16} color="#B45309" />
                <Text style={styles.cardTitle}>
                  {useHindi ? 'आज का बीज शुद्धि स्कोर' : 'Today’s Beej Shuddhi Progress'}
                </Text>
              </View>
              <View style={styles.progressTrack}>
                <View style={[styles.progressFill, { width: `${completionPct}%` }]} />
              </View>
              <Text style={styles.progressCaption}>
                {useHindi
                  ? `${totalCount} में से ${completedCount} दैनिक अभ्यास पूरे हुए`
                  : `${completedCount} of ${totalCount} daily practices completed today`}
              </Text>
            </View>

            {/* Today's Checklist Breakdown */}
            <View style={styles.card}>
              <Text style={styles.sectionTitle}>
                {useHindi ? 'आज की गतिविधियाँ' : 'Today’s Routine Breakdown'}
              </Text>
              {todayActivities.length === 0 ? (
                <Text style={styles.emptyText}>
                  {useHindi
                    ? 'आज की गतिविधियाँ एडमिन पैनल से सिंक होते ही यहाँ दिखेंगी।'
                    : 'Your daily activities will appear here once synced.'}
                </Text>
              ) : (
                todayActivities.map((act, idx) => (
                  <View key={act.id || idx} style={styles.actRow}>
                    {act.completed ? (
                      <CheckCircle2 size={18} color="#059669" />
                    ) : (
                      <Circle size={18} color="#D1D5DB" />
                    )}
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.actTitle, act.completed && styles.actTitleDone]}>
                        {useHindi && act.titleHi ? act.titleHi : act.title}
                      </Text>
                      <Text style={styles.actMeta}>
                        {act.time || ''} {act.duration ? `• ${act.duration}` : ''}
                      </Text>
                    </View>
                  </View>
                ))
              )}
            </View>

            {/* Recent Days History */}
            {historyDays.length > 0 && (
              <View style={styles.card}>
                <Text style={styles.sectionTitle}>
                  {useHindi ? 'पिछले दिनों का रिकॉर्ड' : 'Recent Daily Logs'}
                </Text>
                {historyDays.slice(0, 7).map((h, i) => (
                  <View key={i} style={styles.histRow}>
                    <Text style={styles.histDate}>{h.date || `Day ${i + 1}`}</Text>
                    <Text style={styles.histPct}>{h.completionPercentage ?? 0}%</Text>
                  </View>
                ))}
              </View>
            )}
          </>
        )}
        <View style={{ height: 32 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#FFFDF9' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FEF3C7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCenter: { flex: 1, alignItems: 'center', paddingHorizontal: 8 },
  headerTitle: { fontSize: 17, fontWeight: '800', color: '#1F2937' },
  headerSub: { fontSize: 11, fontWeight: '600', color: '#B45309', marginTop: 2 },
  langBtn: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  langBtnText: { fontSize: 12, fontWeight: '800', color: '#B45309' },
  scrollContent: { padding: 16 },
  centerBox: { paddingVertical: 48, alignItems: 'center' },
  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  statCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#FDE68A',
    gap: 4,
  },
  statValue: { fontSize: 20, fontWeight: '900', color: '#1F2937' },
  statLabel: { fontSize: 11, fontWeight: '700', color: '#6B7280' },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  cardHeaderRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 10 },
  cardTitle: { fontSize: 14, fontWeight: '800', color: '#1F2937' },
  progressTrack: {
    height: 10,
    borderRadius: 6,
    backgroundColor: '#FEF3C7',
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressFill: { height: '100%', backgroundColor: '#D97706', borderRadius: 6 },
  progressCaption: { fontSize: 12, color: '#6B7280', fontWeight: '600' },
  sectionTitle: { fontSize: 15, fontWeight: '800', color: '#1F2937', marginBottom: 10 },
  emptyText: { fontSize: 13, color: '#6B7280' },
  actRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderBottomColor: '#F9FAFB',
  },
  actTitle: { fontSize: 13.5, fontWeight: '700', color: '#1F2937' },
  actTitleDone: { color: '#059669' },
  actMeta: { fontSize: 11, color: '#6B7280', marginTop: 2 },
  histRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F9FAFB',
  },
  histDate: { fontSize: 13, fontWeight: '600', color: '#374151' },
  histPct: { fontSize: 13, fontWeight: '800', color: '#B45309' },
});
