import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppStackParamList } from '~/app/navigation/types';
import { useAuthStore } from '~/store/useAuthStore';
import { ArrowLeft, Star, CheckCircle2, MessageCircle } from 'lucide-react-native';

type Props = NativeStackScreenProps<AppStackParamList, 'Parenting'>;

const CHILD_AGE_GROUPS = [
  { id: '0_6m', label: '0–6 Months', sub: 'Early Bonding & Care' },
  { id: '6_12m', label: '6–12 Months', sub: 'Crawling, Sitting & Speech' },
  { id: '1_3y', label: '1–3 Years', sub: 'Learning, Play & Discipline' },
];

const PARENTING_MODULES = [
  { title: '1. Understanding Child Development', topic: 'Age-wise milestones and development needs' },
  { title: '2. Child Care', topic: 'Daily nurturing routines & gentle care' },
  { title: '3. Positive Parenting', topic: 'Love, bonding, attachment and responsive care' },
  { title: '4. Communication Skills', topic: 'Active listening, storytelling and talking' },
  { title: '5. Managing Child Behaviour', topic: 'Tantrums, anger, discipline and screen time' },
  { title: '6. Emotional Development', topic: 'Identifying and managing children’s emotions' },
  { title: '7. Health, Nutrition and Hygiene', topic: 'Healthy food, sleep, hygiene and safety' },
  { title: '8. Learning Through Play', topic: 'Sensory, creative and cognitive activities' },
  { title: '9. Building Confident Children', topic: 'Independence, self-esteem and parent-child bonding' },
  { title: '10. Values for Children (Santan Values)', topic: 'Daily task, moral values & astro parenting' },
  { title: '11. Expert Support', topic: 'Direct access to child development experts' },
];

const DISCIPLINE_ITEMS = [
  'Screen-Free Mealtime',
  'Calm Bedtime Routine',
  'Active Listening & Eye Contact',
  'Santan Values Story / Moral Talk',
];

type ParentingSection = 'all' | 'discipline_tracker' | 'progress_tracker' | 'expert_qa';

export const ParentingScreen: React.FC<Props> = ({ navigation, route }) => {
  const isSubscribed = useAuthStore.getState().isProgramSubscribed('parenting');
  const initialSection: ParentingSection = (route.params?.section as ParentingSection) || 'all';
  const [activeTab, setActiveTab] = useState<ParentingSection>(initialSection);
  const [selectedAge, setSelectedAge] = useState(CHILD_AGE_GROUPS[2].id);
  const [stars, setStars] = useState(45);
  const [completedActivity, setCompletedActivity] = useState(false);
  const [disciplineChecked, setDisciplineChecked] = useState<Record<string, boolean>>({
    'Screen-Free Mealtime': true,
    'Active Listening & Eye Contact': true,
  });
  const [question, setQuestion] = useState('');
  const [qaList, setQaList] = useState([
    {
      q: 'My child often wakes up at night. What should I do?',
      a: 'Dr. Seema Sharma (Child Development Specialist): Increase daytime physical play and offer a light, soothing dinner before bedtime.',
    },
  ]);

  const handleCompleteActivity = () => {
    if (!completedActivity) {
      setCompletedActivity(true);
      setStars((s) => s + 10);
      Alert.alert('Great Job! +10 Stars ⭐', 'You completed today’s Muskaan Samvad activity!');
    }
  };

  const handleAskExpert = () => {
    if (!question.trim()) return;
    setQaList((prev) => [
      {
        q: question.trim(),
        a: 'Submitted to Dr. Seema Sharma — you will receive a personalized response shortly.',
      },
      ...prev,
    ]);
    setQuestion('');
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <ArrowLeft size={22} color="#0F766E" />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>Parenting Programme</Text>
          <Text style={styles.headerSub}>Jyotish • Ayurveda • Yoga • Parenting • ₹30,000</Text>
        </View>
        <TouchableOpacity
          style={styles.enrollPill}
          onPress={() => navigation.navigate('Course', { courseId: 'parenting' })}
        >
          <Text style={styles.enrollPillText}>₹30,000</Text>
        </TouchableOpacity>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabBar} contentContainerStyle={styles.tabBarContent}>
        {[
          { id: 'all', label: 'All Overview' },
          { id: 'discipline_tracker', label: '📋 Discipline Tracker' },
          { id: 'progress_tracker', label: '⭐ Mera Sitara' },
          { id: 'expert_qa', label: '👩‍⚕️ Expert Q&A' },
        ].map((tab) => {
          const active = activeTab === tab.id;
          return (
            <TouchableOpacity
              key={tab.id}
              style={[styles.tabPill, active && styles.tabPillActive]}
              onPress={() => setActiveTab(tab.id as ParentingSection)}
            >
              <Text style={[styles.tabPillText, active && styles.tabPillTextActive]}>{tab.label}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Step 2: Child Age Group Selector */}
        {activeTab === 'all' && (
          <>
            <Text style={styles.sectionTitle}>1. Select Child Age Group</Text>
            <View style={styles.ageRow}>
              {CHILD_AGE_GROUPS.map((g) => {
                const active = selectedAge === g.id;
                return (
                  <TouchableOpacity
                    key={g.id}
                    style={[styles.ageCard, active && styles.ageCardActive]}
                    onPress={() => setSelectedAge(g.id)}
                  >
                    <Text style={[styles.ageLabel, active && styles.ageLabelActive]}>{g.label}</Text>
                    <Text style={styles.ageSub}>{g.sub}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </>
        )}

        {/* Step 4-6: Weekly Plan & Interactive Activity (+10 Stars) */}
        {(activeTab === 'all' || activeTab === 'progress_tracker') && (
          <>
            <Text style={styles.sectionTitle}>
              {activeTab === 'progress_tracker' ? 'Weekly Activity (+10 Stars)' : '2. Week 1 Activity • Muskaan Samvad (5 Mins)'}
            </Text>
            <View style={styles.card}>
              <Text style={styles.goalText}>Weekly Goals: More bonding • Eye contact • Smile &amp; affection</Text>
              <Text style={styles.stepsText}>
                1. Look into your child&apos;s eyes{'\n'}
                2. Speak warmly with a smile{'\n'}
                3. Call your child lovingly by name
              </Text>
              <TouchableOpacity
                style={[styles.completeBtn, completedActivity && styles.completeBtnDone]}
                onPress={handleCompleteActivity}
              >
                <CheckCircle2 size={18} color="#FFFFFF" />
                <Text style={styles.completeBtnText}>
                  {completedActivity ? 'Completed (+10 Stars Earned ⭐)' : 'Complete Activity (+10 Stars)'}
                </Text>
              </TouchableOpacity>
            </View>

            {/* Step 7: Mera Sitara & Colourful Progress Tracker */}
            <Text style={styles.sectionTitle}>
              {activeTab === 'progress_tracker' ? 'Mera Sitara & Progress Tracker' : '3. Mera Sitara & Progress Tracker'}
            </Text>
            <View style={styles.trackerCard}>
              <View style={styles.starHeader}>
                <Star size={24} color="#F59E0B" fill="#F59E0B" />
                <Text style={styles.starCount}>{stars} Stars</Text>
              </View>
              <View style={styles.barsRow}>
                {[
                  { label: 'W1', height: 42, color: '#0D9488' },
                  { label: 'W2', height: 58, color: '#0284C7' },
                  { label: 'W3', height: 74, color: '#10B981' },
                  { label: 'W4', height: completedActivity ? 92 : 80, color: '#F59E0B' },
                ].map((bar) => (
                  <View key={bar.label} style={styles.barCol}>
                    <View style={[styles.barFill, { height: bar.height, backgroundColor: bar.color }]} />
                    <Text style={styles.barLabel}>{bar.label}</Text>
                  </View>
                ))}
              </View>
            </View>
          </>
        )}

        {/* Discipline Tracker */}
        {(activeTab === 'all' || activeTab === 'discipline_tracker') && (
          <>
            <Text style={styles.sectionTitle}>
              {activeTab === 'discipline_tracker' ? 'Discipline & Daily Habit Tracker' : '4. Discipline Tracker'}
            </Text>
            <View style={styles.card}>
              {DISCIPLINE_ITEMS.map((item) => {
                const checked = !!disciplineChecked[item];
                return (
                  <TouchableOpacity
                    key={item}
                    style={styles.checkRow}
                    onPress={() =>
                      setDisciplineChecked((prev) => ({ ...prev, [item]: !prev[item] }))
                    }
                  >
                    <CheckCircle2 size={18} color={checked ? '#059669' : '#D1D5DB'} />
                    <Text style={[styles.checkText, checked && styles.checkTextDone]}>{item}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </>
        )}

        {/* All 11 Modules */}
        {activeTab === 'all' && (
          <>
            <Text style={styles.sectionTitle}>5. All 11 Parenting Modules</Text>
            {PARENTING_MODULES.map((m, idx) => (
              <View key={idx} style={styles.moduleRow}>
                <Text style={styles.moduleTitle}>{m.title}</Text>
                <Text style={styles.moduleTopic}>{m.topic}</Text>
              </View>
            ))}
          </>
        )}

        {/* Step 8: Expert Support Q&A */}
        {(activeTab === 'all' || activeTab === 'expert_qa') && (
          <>
            <Text style={styles.sectionTitle}>
              {activeTab === 'expert_qa' ? 'Expert Support Q&A' : '6. Connect With Child Development Expert'}
            </Text>
            <View style={styles.card}>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <TextInput
                  style={[styles.input, { flex: 1 }]}
                  placeholder="Ask your parenting question..."
                  placeholderTextColor="#9CA3AF"
                  value={question}
                  onChangeText={setQuestion}
                />
                <TouchableOpacity style={styles.askBtn} onPress={handleAskExpert}>
                  <MessageCircle size={18} color="#FFFFFF" />
                </TouchableOpacity>
              </View>
              {qaList.map((item, idx) => (
                <View key={idx} style={styles.qaItem}>
                  <Text style={styles.qaQ}>Q: {item.q}</Text>
                  <Text style={styles.qaA}>{item.a}</Text>
                </View>
              ))}
            </View>
          </>
        )}

        <TouchableOpacity
          style={styles.ctaBtn}
          onPress={async () => {
            if (isSubscribed) {
              await useAuthStore.getState().setActiveProgramId('parenting');
              (navigation as any).navigate('MainTabs', { screen: 'Dashboard' });
            } else {
              navigation.navigate('Course', { courseId: 'parenting' });
            }
          }}
        >
          <Text style={styles.ctaBtnText}>
            {isSubscribed
              ? 'Go to Parenting Home Dashboard →'
              : 'Enroll in Parenting Programme (₹30,000)'}
          </Text>
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#FAF9F6' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    gap: 10,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#F0FDFA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { fontSize: 18, fontWeight: '800', color: '#0F172A' },
  headerSub: { fontSize: 11, color: '#64748B' },
  enrollPill: {
    backgroundColor: '#0F766E',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  enrollPillText: { color: '#FFFFFF', fontWeight: '800', fontSize: 12 },
  tabBar: {
    flexGrow: 0,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  tabBarContent: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 8,
  },
  tabPill: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  tabPillActive: {
    backgroundColor: '#0F766E',
    borderColor: '#0F766E',
  },
  tabPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#475569',
  },
  tabPillTextActive: {
    color: '#FFFFFF',
  },
  scrollContent: { padding: 16 },
  sectionTitle: { fontSize: 15, fontWeight: '800', color: '#0F172A', marginBottom: 10, marginTop: 8 },
  ageRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  ageCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    borderRadius: 14,
    padding: 10,
  },
  ageCardActive: { borderColor: '#0F766E', backgroundColor: '#F0FDFA' },
  ageLabel: { fontSize: 13, fontWeight: '800', color: '#1E293B' },
  ageLabelActive: { color: '#0F766E' },
  ageSub: { fontSize: 10, color: '#64748B', marginTop: 2 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 10,
    marginBottom: 12,
  },
  goalText: { fontSize: 12, fontWeight: '700', color: '#0F766E' },
  stepsText: { fontSize: 13, color: '#374151', lineHeight: 20 },
  completeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#0F766E',
    borderRadius: 12,
    paddingVertical: 12,
  },
  completeBtnDone: { backgroundColor: '#059669' },
  completeBtnText: { color: '#FFFFFF', fontWeight: '800', fontSize: 13 },
  trackerCard: {
    backgroundColor: '#FFFBEB',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#FDE68A',
    marginBottom: 12,
  },
  starHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  starCount: { fontSize: 20, fontWeight: '900', color: '#92400E' },
  barsRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-around',
    height: 105,
    paddingTop: 10,
  },
  barCol: { alignItems: 'center', gap: 6 },
  barFill: { width: 30, borderRadius: 8 },
  barLabel: { fontSize: 11, fontWeight: '700', color: '#78350F' },
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 4 },
  checkText: { fontSize: 13, color: '#374151', fontWeight: '600' },
  checkTextDone: { color: '#065F46', fontWeight: '700' },
  moduleRow: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginBottom: 8,
  },
  moduleTitle: { fontSize: 13, fontWeight: '800', color: '#111827' },
  moduleTopic: { fontSize: 12, color: '#6B7280', marginTop: 2 },
  input: {
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    color: '#111827',
  },
  askBtn: {
    backgroundColor: '#7C3AED',
    borderRadius: 12,
    paddingHorizontal: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  qaItem: { backgroundColor: '#F9FAFB', borderRadius: 10, padding: 10, gap: 4 },
  qaQ: { fontSize: 12, fontWeight: '700', color: '#1F2937' },
  qaA: { fontSize: 12, color: '#059669', lineHeight: 17 },
  ctaBtn: {
    backgroundColor: '#0F766E',
    borderRadius: 14,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 6,
  },
  ctaBtnText: { color: '#FFFFFF', fontWeight: '800', fontSize: 15 },
});
