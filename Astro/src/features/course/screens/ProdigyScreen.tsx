import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppStackParamList } from '~/app/navigation/types';
import { useAuthStore } from '~/store/useAuthStore';
import { ArrowLeft, PlayCircle, FileText, Package, Sparkles } from 'lucide-react-native';

type Props = NativeStackScreenProps<AppStackParamList, 'Prodigy'>;

const AGE_SLABS = [
  '0–6 months',
  '6–12 months',
  '12–18 months',
  '18–24 months',
  '24–36 months',
];

const DEVELOPMENT_AREAS = [
  {
    id: 'sensory',
    title: 'Sensory Development',
    icon: '👀',
    color: '#EC4899',
    videoTitle: 'Visual & Tactile Stimulation Session',
    guideline: 'High-contrast cards, gentle sound tracking & natural texture touch exercises.',
  },
  {
    id: 'motor',
    title: 'Motor Development',
    icon: '🤸',
    color: '#F59E0B',
    videoTitle: 'Gross & Fine Motor Strengthening',
    guideline: 'Tummy-time progressions, grasping reflex games, crawling & balance drills.',
  },
  {
    id: 'cognitive',
    title: 'Cognitive Development',
    icon: '🧠',
    color: '#6366F1',
    videoTitle: 'Memory, Curiosity & Logic Play',
    guideline: 'Object permanence, shape sorting, cause-effect puzzles & pattern recognition.',
  },
  {
    id: 'emotional',
    title: 'Emotional Development',
    icon: '💖',
    color: '#E11D48',
    videoTitle: 'Attachment & Emotional Security',
    guideline: 'Mirror expressions, responsive soothing, calm voice bonding & trust routines.',
  },
  {
    id: 'social',
    title: 'Social Development',
    icon: '🤝',
    color: '#10B981',
    videoTitle: 'Social Smiling, Turn-Taking & Empathy',
    guideline: 'Peek-a-boo, waving, shared play with family members & gentle social cues.',
  },
  {
    id: 'language',
    title: 'Language Development',
    icon: '🗣️',
    color: '#0EA5E9',
    videoTitle: 'Phonetics, Storytelling & Vocabulary',
    guideline: 'Slow rhythmic talking, shloka sound exposure, picture naming & reading aloud.',
  },
];

export const ProdigyScreen: React.FC<Props> = ({ navigation }) => {
  const isSubscribed = useAuthStore.getState().isProgramSubscribed('prodigy');
  const [selectedSlab, setSelectedSlab] = useState(AGE_SLABS[0]);
  const [kitOption, setKitOption] = useState<'with_kit' | 'without_kit'>('with_kit');

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <ArrowLeft size={22} color="#0C4A6E" />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>Prodigy Programme</Text>
          <Text style={styles.headerSub}>Child Growth (0–6 Years) • ₹2,50,000</Text>
        </View>
        <View style={styles.badge}>
          <Sparkles size={13} color="#0284C7" />
          <Text style={styles.badgeText}>PRODIGY</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Kit Option */}
        <Text style={styles.sectionTitle}>1. Select Kit Option</Text>
        <View style={styles.row}>
          <TouchableOpacity
            style={[styles.kitCard, kitOption === 'with_kit' && styles.kitCardActive]}
            onPress={() => setKitOption('with_kit')}
          >
            <Package size={18} color={kitOption === 'with_kit' ? '#0284C7' : '#6B7280'} />
            <Text style={[styles.kitText, kitOption === 'with_kit' && styles.kitTextActive]}>
              With Kit
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.kitCard, kitOption === 'without_kit' && styles.kitCardActive]}
            onPress={() => setKitOption('without_kit')}
          >
            <FileText size={18} color={kitOption === 'without_kit' ? '#0284C7' : '#6B7280'} />
            <Text style={[styles.kitText, kitOption === 'without_kit' && styles.kitTextActive]}>
              Without Kit
            </Text>
          </TouchableOpacity>
        </View>

        {/* Age Slab Selector */}
        <Text style={styles.sectionTitle}>2. Select Your Slab (Age Group)</Text>
        <View style={styles.slabsWrap}>
          {AGE_SLABS.map((slab) => {
            const active = selectedSlab === slab;
            return (
              <TouchableOpacity
                key={slab}
                style={[styles.slabChip, active && styles.slabChipActive]}
                onPress={() => setSelectedSlab(slab)}
              >
                <Text style={[styles.slabText, active && styles.slabTextActive]}>{slab}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* 6 Development Areas + Expert Support */}
        <Text style={styles.sectionTitle}>
          3. Daily Activities ({selectedSlab})
        </Text>
        {DEVELOPMENT_AREAS.map((area) => (
          <View key={area.id} style={styles.areaCard}>
            <View style={styles.areaTop}>
              <Text style={styles.areaIcon}>{area.icon}</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.areaTitle}>{area.title}</Text>
                <Text style={styles.areaGuideline}>{area.guideline}</Text>
              </View>
            </View>
            <View style={styles.areaActions}>
              <TouchableOpacity
                style={[styles.actionPill, { backgroundColor: `${area.color}15` }]}
                onPress={() =>
                  Alert.alert(
                    `${area.title} Video`,
                    `[${selectedSlab}] ${area.videoTitle} — Unlock Prodigy to stream full HD guided videos.`
                  )
                }
              >
                <PlayCircle size={15} color={area.color} />
                <Text style={[styles.actionPillText, { color: area.color }]}>Activities Video</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.guidelinePill}
                onPress={() => Alert.alert(`${area.title} Guideline`, area.guideline)}
              >
                <FileText size={14} color="#374151" />
                <Text style={styles.guidelinePillText}>Written Guideline</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}

        {/* Expert Support */}
        <View style={styles.expertCard}>
          <Text style={styles.expertTitle}>👩‍⚕️ Expert Support Included</Text>
          <Text style={styles.expertBody}>
            Direct access to child development specialists for milestone reviews across all slabs.
          </Text>
        </View>

        <TouchableOpacity
          style={styles.ctaBtn}
          onPress={async () => {
            if (isSubscribed) {
              await useAuthStore.getState().setActiveProgramId('prodigy');
              (navigation as any).navigate('MainTabs', { screen: 'Dashboard' });
            } else {
              navigation.navigate('Course', { courseId: 'prodigy' });
            }
          }}
        >
          <Text style={styles.ctaBtnText}>
            {isSubscribed
              ? `Go to Prodigy Home Dashboard (${selectedSlab}) →`
              : `Enroll in Prodigy (${kitOption === 'with_kit' ? 'With Kit' : 'Without Kit'} • ₹2,50,000)`}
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
    borderBottomColor: '#E0F2FE',
    gap: 10,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#F0F9FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { fontSize: 18, fontWeight: '800', color: '#0C4A6E' },
  headerSub: { fontSize: 12, color: '#6B7280' },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#E0F2FE',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  badgeText: { fontSize: 11, fontWeight: '800', color: '#0284C7' },
  scrollContent: { padding: 16 },
  sectionTitle: { fontSize: 15, fontWeight: '800', color: '#0F172A', marginBottom: 10, marginTop: 6 },
  row: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  kitCard: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    borderRadius: 14,
    paddingVertical: 12,
  },
  kitCardActive: { borderColor: '#0284C7', backgroundColor: '#F0F9FF' },
  kitText: { fontSize: 14, fontWeight: '700', color: '#4B5563' },
  kitTextActive: { color: '#0369A1' },
  slabsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  slabChip: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  slabChipActive: { backgroundColor: '#0284C7', borderColor: '#0284C7' },
  slabText: { fontSize: 12, fontWeight: '700', color: '#374151' },
  slabTextActive: { color: '#FFFFFF' },
  areaCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginBottom: 10,
    gap: 10,
  },
  areaTop: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  areaIcon: { fontSize: 24 },
  areaTitle: { fontSize: 15, fontWeight: '800', color: '#111827' },
  areaGuideline: { fontSize: 12, color: '#6B7280', marginTop: 2, lineHeight: 17 },
  areaActions: { flexDirection: 'row', gap: 8 },
  actionPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 8,
    borderRadius: 10,
  },
  actionPillText: { fontSize: 12, fontWeight: '700' },
  guidelinePill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: '#F3F4F6',
  },
  guidelinePillText: { fontSize: 12, fontWeight: '700', color: '#374151' },
  expertCard: {
    backgroundColor: '#ECFEFF',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#A5F3FC',
    marginTop: 6,
    marginBottom: 14,
  },
  expertTitle: { fontSize: 14, fontWeight: '800', color: '#155E75', marginBottom: 4 },
  expertBody: { fontSize: 12, color: '#0E7490', lineHeight: 18 },
  ctaBtn: {
    backgroundColor: '#0284C7',
    borderRadius: 14,
    paddingVertical: 15,
    alignItems: 'center',
  },
  ctaBtnText: { color: '#FFFFFF', fontWeight: '800', fontSize: 14 },
});
