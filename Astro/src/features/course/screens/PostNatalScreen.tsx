import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
  Platform,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import DateTimePicker from '@react-native-community/datetimepicker';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppStackParamList } from '~/app/navigation/types';
import { api } from '~/shared/api';
import { useAuthStore } from '~/store/useAuthStore';
import { ArrowLeft, CheckCircle2, HeartHandshake } from 'lucide-react-native';

type Props = NativeStackScreenProps<AppStackParamList, 'PostNatal'>;

const POST_NATAL_TOOLS = [
  { id: 'baby_weight', title: 'Baby Weight Tracker', icon: '⚖️', unit: 'kg', placeholder: 'e.g. 3.6 kg' },
  { id: 'baby_sleep', title: 'Baby Sleep-Time Tracker', icon: '😴', unit: 'hrs', placeholder: 'e.g. 14 hrs today' },
  { id: 'moment_capture', title: 'Moment Capture', icon: '📸', unit: 'note', placeholder: 'e.g. First smile today!' },
  { id: 'feeding', title: 'Feeding Tracker', icon: '🍼', unit: 'feeds', placeholder: 'e.g. 8 feeds (15m each)' },
  { id: 'vaccination', title: 'Vaccination Tracker', icon: '💉', unit: 'vaccine', placeholder: 'e.g. BCG & OPV-0 Done' },
  { id: 'recovery', title: 'Recovery Tracker', icon: '💗', unit: 'score', placeholder: 'e.g. Energy 8/10, Pain low' },
  { id: 'diary', title: "Mother's Diary", icon: '📓', unit: 'entry', placeholder: 'Write your thoughts today...' },
];

const NORMAL_DELIVERY_CATEGORIES = [
  {
    title: 'Nutrition & Yoga',
    items: [
      'Postpartum strength & Lactation nutrition',
      'Postpartum Yoga poses & Pranayama',
    ],
  },
  {
    title: 'Baby Care (Massage, Feeding & Diapering)',
    items: [
      'Massage: Infant massage, Loi (traditional baby-care practice) & Exercise',
      'Feeding: How to breastfeed / feeding positions, Burping & Hiccups',
      'Diapering: Langot (cloth nappy), When & how to put on a diaper, Dry sheet',
    ],
  },
  {
    title: 'Baby Hygiene, Sleep & Health Care',
    items: [
      'Baby Hygiene: Bath, Nose cleaning, Oral care, Potty/anal cleaning, Dressing, Swaddling',
      'Sleep Management: Lullabies, Lay-down position / pillow, Cuddling & Stories',
      'Health Care: Gas problems & Constipation relief',
    ],
  },
  {
    title: "Mother's Self-Care, Relaxing Zone & Family Time",
    items: [
      'Self-Care: Personal hygiene, skin care, rest, self-love, check-ups, breast care & massage',
      'Relaxing Zone: Music, Yoga Nidra, Meditation, Reading, Sitting hobbies, Games, Calling loved ones',
      'Family Time: Spend time with partner, Speak out about needs, Take support from family',
    ],
  },
  {
    title: 'Spiritual Support, Counselling & Live Sessions',
    items: [
      'Spiritual Support: Ishta Mantra chanting, Festival-specific sessions, Sandhya Prarthana',
      'Counselling: Expert counselling & "My Own Friend" (Meri Apni Sakhi) peer support',
      'Live Expert Sessions: Weekly Q&A with lactation & postpartum mentors',
    ],
  },
];

export const PostNatalScreen: React.FC<Props> = ({ navigation }) => {
  const user = useAuthStore((s) => s.user);
  const isSubscribed = useAuthStore((s) => s.isProgramSubscribed('post_natal'));
  const [motherName, setMotherName] = useState(user?.name || '');
  const [deliveryDate, setDeliveryDate] = useState('');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [pickerDate, setPickerDate] = useState(new Date());
  const [deliveryType, setDeliveryType] = useState<'normal' | 'c_section'>('normal');
  const [savingProfile, setSavingProfile] = useState(false);

  const [activeTool, setActiveTool] = useState(POST_NATAL_TOOLS[0]);
  const [toolInput, setToolInput] = useState('');
  const [toolLogs, setToolLogs] = useState<Record<string, string[]>>({});
  const LOGS_STORAGE_KEY = `@astrobaby_postnatal_logs_${user?.phone || 'guest'}`;

  useEffect(() => {
    AsyncStorage.getItem(LOGS_STORAGE_KEY)
      .then((val) => {
        if (val) setToolLogs(JSON.parse(val));
      })
      .catch(() => {});

    api
      .get('/api/v1/subscription/post-natal-profile', {
        params: user?.phone ? { phone: user.phone } : undefined,
      })
      .then((res) => {
        const d = res.data?.data;
        if (!d) return;
        if (d.motherName) setMotherName(d.motherName);
        if (d.deliveryDate) setDeliveryDate(d.deliveryDate);
        if (d.deliveryType === 'normal' || d.deliveryType === 'c_section') {
          setDeliveryType(d.deliveryType);
        }
      })
      .catch(() => {});

    api
      .get('/api/v1/activities/post-natal/trackers', {
        params: user?.phone ? { phone: user.phone } : undefined,
      })
      .then((res) => {
        const d = res.data?.data;
        if (!d) return;
        if (d.motherName) setMotherName(d.motherName);
        if (d.deliveryDate) setDeliveryDate(d.deliveryDate);
        if (d.deliveryType === 'normal' || d.deliveryType === 'c_section') {
          setDeliveryType(d.deliveryType);
        }
        if (d.toolLogs && typeof d.toolLogs === 'object') {
          setToolLogs(d.toolLogs);
          AsyncStorage.setItem(LOGS_STORAGE_KEY, JSON.stringify(d.toolLogs)).catch(() => {});
        }
      })
      .catch(() => {});
  }, [LOGS_STORAGE_KEY, user?.phone]);

  const handleSaveProfile = async () => {
    if (!motherName.trim() || !deliveryDate.trim()) {
      Alert.alert('Required', "Please enter the mother's name and delivery date.");
      return;
    }
    try {
      setSavingProfile(true);
      const payload = {
        phone: user?.phone,
        motherName: motherName.trim(),
        deliveryDate: deliveryDate.trim(),
        deliveryType,
      };
      await api.post('/api/v1/subscription/post-natal-profile', payload);
      api.post('/api/v1/activities/post-natal/trackers', payload).catch(() => {});
      Alert.alert('Saved', 'Post-natal care profile saved successfully.');
    } catch (err: any) {
      Alert.alert('Error', err?.message || 'Could not save profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleLogTool = () => {
    if (!toolInput.trim()) return;
    const timestamp = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
    const entry = `${timestamp}: ${toolInput.trim()}`;
    setToolLogs((prev) => {
      const next = {
        ...prev,
        [activeTool.id]: [entry, ...(prev[activeTool.id] || [])].slice(0, 15),
      };
      AsyncStorage.setItem(LOGS_STORAGE_KEY, JSON.stringify(next)).catch(() => {});
      api
        .post('/api/v1/activities/post-natal/trackers', {
          phone: user?.phone,
          toolLogs: next,
        })
        .catch(() => {});
      return next;
    });
    setToolInput('');
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <ArrowLeft size={22} color="#78350F" />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>Post-Natal Care</Text>
          <Text style={styles.headerSub}>After Childbirth • 5 Months • ₹11,000</Text>
        </View>
        <TouchableOpacity
          style={styles.enrollPill}
          onPress={() => navigation.navigate('Course', { courseId: 'post_natal' })}
        >
          <Text style={styles.enrollPillText}>₹11,000 Plan</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Registration Form */}
        <Text style={styles.sectionTitle}>1. Post-Natal Registration</Text>
        <View style={styles.card}>
          <TextInput
            style={styles.input}
            placeholder="Post-natal mother's name"
            placeholderTextColor="#9CA3AF"
            value={motherName}
            onChangeText={setMotherName}
          />
          <TouchableOpacity
            style={[styles.input, { justifyContent: 'center' }]}
            onPress={() => setShowDatePicker(true)}
          >
            <Text style={{ fontSize: 14, color: deliveryDate ? '#111827' : '#9CA3AF' }}>
              {deliveryDate || 'Select Delivery Date'}
            </Text>
          </TouchableOpacity>
          {showDatePicker && (
            <View>
              <DateTimePicker
                value={pickerDate}
                mode="date"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                maximumDate={new Date()}
                onChange={(_e, selected) => {
                  if (Platform.OS === 'android') setShowDatePicker(false);
                  if (selected) {
                    setPickerDate(selected);
                    const dd = String(selected.getDate()).padStart(2, '0');
                    const mm = String(selected.getMonth() + 1).padStart(2, '0');
                    setDeliveryDate(`${dd}/${mm}/${selected.getFullYear()}`);
                  }
                }}
              />
              {Platform.OS === 'ios' && (
                <TouchableOpacity
                  onPress={() => setShowDatePicker(false)}
                  style={{
                    alignSelf: 'flex-end',
                    backgroundColor: '#B45309',
                    paddingHorizontal: 14,
                    paddingVertical: 7,
                    borderRadius: 10,
                    marginBottom: 8,
                  }}
                >
                  <Text style={{ color: '#FFFFFF', fontWeight: '700', fontSize: 12 }}>Done</Text>
                </TouchableOpacity>
              )}
            </View>
          )}
          <Text style={styles.fieldLabel}>Delivery Type</Text>
          <View style={styles.row}>
            <TouchableOpacity
              style={[styles.typeBtn, deliveryType === 'normal' && styles.typeBtnActive]}
              onPress={() => setDeliveryType('normal')}
            >
              <Text style={[styles.typeText, deliveryType === 'normal' && styles.typeTextActive]}>
                Normal Delivery
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.typeBtn, deliveryType === 'c_section' && styles.typeBtnActive]}
              onPress={() => setDeliveryType('c_section')}
            >
              <Text style={[styles.typeText, deliveryType === 'c_section' && styles.typeTextActive]}>
                C-Section Delivery
              </Text>
            </TouchableOpacity>
          </View>
          <TouchableOpacity style={styles.saveBtn} onPress={handleSaveProfile} disabled={savingProfile}>
            {savingProfile ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.saveBtnText}>Save Post-Natal Details</Text>
            )}
          </TouchableOpacity>
        </View>

        {/* 7 Tools */}
        <Text style={styles.sectionTitle}>2. Post-Natal Tools (7 Trackers)</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {POST_NATAL_TOOLS.map((tool) => {
              const selected = activeTool.id === tool.id;
              return (
                <TouchableOpacity
                  key={tool.id}
                  style={[styles.toolChip, selected && styles.toolChipActive]}
                  onPress={() => setActiveTool(tool)}
                >
                  <Text style={{ fontSize: 16 }}>{tool.icon}</Text>
                  <Text style={[styles.toolChipText, selected && styles.toolChipTextActive]}>
                    {tool.title}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </ScrollView>

        <View style={styles.card}>
          <Text style={styles.toolTitle}>
            {activeTool.icon} {activeTool.title}
          </Text>
          <View style={styles.row}>
            <TextInput
              style={[styles.input, { flex: 1 }]}
              placeholder={activeTool.placeholder}
              placeholderTextColor="#9CA3AF"
              value={toolInput}
              onChangeText={setToolInput}
            />
            <TouchableOpacity style={styles.logBtn} onPress={handleLogTool}>
              <Text style={styles.logBtnText}>Log</Text>
            </TouchableOpacity>
          </View>
          {(toolLogs[activeTool.id] || []).map((entry, idx) => (
            <View key={idx} style={styles.logEntry}>
              <CheckCircle2 size={14} color="#059669" />
              <Text style={styles.logEntryText}>{entry}</Text>
            </View>
          ))}
        </View>

        {/* Activities */}
        <Text style={styles.sectionTitle}>
          3. {deliveryType === 'normal' ? 'Normal Delivery Activities' : 'C-Section Recovery Note & Activities'}
        </Text>
        {deliveryType === 'c_section' && (
          <View style={styles.cSectionNotice}>
            <HeartHandshake size={18} color="#B45309" />
            <Text style={styles.cSectionText}>
              C-section specific exercise modifications are being finalized by our OB-GYN team. Please consult your doctor before starting physical poses; Baby Care, Feeding, Hygiene, Sleep & Spiritual practices apply immediately.
            </Text>
          </View>
        )}

        {NORMAL_DELIVERY_CATEGORIES.map((cat, idx) => (
          <View key={idx} style={styles.activityCard}>
            <Text style={styles.activityTitle}>{cat.title}</Text>
            {cat.items.map((item, i) => (
              <Text key={i} style={styles.activityItem}>
                • {item}
              </Text>
            ))}
          </View>
        ))}

        {/* Quick Connect: Meri Apni Sakhi & Live Expert Sessions */}
        <View style={styles.row}>
          <TouchableOpacity
            style={[styles.typeBtn, { borderColor: '#F59E0B', backgroundColor: '#FFFBEB' }]}
            onPress={() => navigation.navigate('SupportChat')}
          >
            <Text style={[styles.typeText, { color: '#B45309' }]}>💛 Meri Apni Sakhi</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.typeBtn, { borderColor: '#0284C7', backgroundColor: '#F0F9FF' }]}
            onPress={() => navigation.navigate('LiveSessions')}
          >
            <Text style={[styles.typeText, { color: '#0369A1' }]}>🎥 Live Expert Sessions</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.ctaBtn}
          onPress={async () => {
            if (isSubscribed) {
              await useAuthStore.getState().setActiveProgramId('post_natal');
              (navigation as any).navigate('MainTabs', { screen: 'Dashboard' });
            } else {
              navigation.navigate('Course', { courseId: 'post_natal' });
            }
          }}
        >
          <Text style={styles.ctaBtnText}>
            {isSubscribed
              ? 'Go to Post-Natal Home Dashboard →'
              : 'Enroll in 5-Month Post-Natal Care (₹11,000)'}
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
    borderBottomColor: '#FEF3C7',
    gap: 10,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#FFFBEB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { fontSize: 18, fontWeight: '800', color: '#78350F' },
  headerSub: { fontSize: 12, color: '#6B7280' },
  enrollPill: {
    backgroundColor: '#F59E0B',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  enrollPillText: { color: '#FFFFFF', fontWeight: '800', fontSize: 12 },
  scrollContent: { padding: 16 },
  sectionTitle: { fontSize: 15, fontWeight: '800', color: '#1F2937', marginBottom: 10, marginTop: 8 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 10,
    marginBottom: 14,
  },
  input: {
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#111827',
  },
  fieldLabel: { fontSize: 12, fontWeight: '700', color: '#4B5563' },
  row: { flexDirection: 'row', gap: 8 },
  typeBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
  },
  typeBtnActive: { backgroundColor: '#FEF3C7', borderColor: '#F59E0B' },
  typeText: { fontSize: 13, fontWeight: '600', color: '#4B5563' },
  typeTextActive: { color: '#92400E', fontWeight: '800' },
  saveBtn: {
    backgroundColor: '#D97706',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  saveBtnText: { color: '#FFFFFF', fontWeight: '800', fontSize: 14 },
  toolChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 999,
  },
  toolChipActive: { backgroundColor: '#FEF3C7', borderColor: '#F59E0B' },
  toolChipText: { fontSize: 12, fontWeight: '600', color: '#374151' },
  toolChipTextActive: { color: '#92400E', fontWeight: '800' },
  toolTitle: { fontSize: 14, fontWeight: '800', color: '#1F2937' },
  logBtn: {
    backgroundColor: '#059669',
    borderRadius: 12,
    paddingHorizontal: 18,
    justifyContent: 'center',
  },
  logBtnText: { color: '#FFFFFF', fontWeight: '800', fontSize: 13 },
  logEntry: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingTop: 2 },
  logEntryText: { fontSize: 13, color: '#374151' },
  cSectionNotice: {
    flexDirection: 'row',
    gap: 10,
    backgroundColor: '#FFFBEB',
    borderWidth: 1,
    borderColor: '#FDE68A',
    borderRadius: 14,
    padding: 12,
    marginBottom: 12,
  },
  cSectionText: { flex: 1, fontSize: 12, color: '#92400E', lineHeight: 18 },
  activityCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginBottom: 10,
    gap: 4,
  },
  activityTitle: { fontSize: 14, fontWeight: '800', color: '#92400E', marginBottom: 4 },
  activityItem: { fontSize: 13, color: '#374151', lineHeight: 19 },
  ctaBtn: {
    backgroundColor: '#D97706',
    borderRadius: 14,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 8,
  },
  ctaBtnText: { color: '#FFFFFF', fontWeight: '800', fontSize: 15 },
});
