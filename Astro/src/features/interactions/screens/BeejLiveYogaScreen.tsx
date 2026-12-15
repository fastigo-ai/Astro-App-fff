import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { Video, Phone, Send } from 'lucide-react-native';
import { api } from '~/shared/api';
import { BeejConsultationShell } from '../components/BeejConsultationShell';

const FALLBACK_PLAN = {
  id: 'beej_plan_live_yoga',
  category: 'live_yoga' as const,
  title: 'Live Yoga (Fertility)',
  subtitle: 'Fertility yoga, Pranayama, Kumbhaka, Yoga Nidra call & remedies',
  price: 2100,
  features: [
    'Fertility-based yoga asanas',
    'Pranayama',
    'Stress management',
    'Kumbhaka (breath-retention) therapy',
    'Yoga Nidra (yogic sleep) call consultation',
    'Remedies',
  ],
};

const FOCUS_OPTIONS = [
  'Fertility-based yoga asanas',
  'Pranayama',
  'Stress management',
  'Kumbhaka (breath-retention) therapy',
  'Yoga Nidra (yogic sleep) call consultation',
  'Remedies',
];

const SLOTS = ['Morning (6–9)', 'Afternoon (4–6)', 'Evening (6–8)'];

export const BeejLiveYogaScreen: React.FC = () => {
  const [callMode, setCallMode] = useState<'video' | 'call'>('video');
  const [selectedFocus, setSelectedFocus] = useState<string[]>([
    'Fertility-based yoga asanas',
    'Yoga Nidra (yogic sleep) call consultation',
  ]);
  const [preferredDate, setPreferredDate] = useState('');
  const [preferredSlot, setPreferredSlot] = useState(SLOTS[0]);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const toggleFocus = (item: string) => {
    setSelectedFocus((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  };

  return (
    <BeejConsultationShell
      category="live_yoga"
      fallbackPlan={FALLBACK_PLAN}
      accentColor="#0F766E"
      accentBg="#CCFBF1"
    >
      {({ refresh, phone, userName }) => {
        const handleSubmit = async () => {
          setSubmitting(true);
          try {
            const res = await api.post('/api/v1/beej-consultations/request', {
              category: 'live_yoga',
              phone,
              userName,
              callMode,
              selectedFocus,
              preferredDate: preferredDate.trim(),
              preferredSlot,
              notes: notes.trim(),
            });
            if (res.data?.success) {
              Alert.alert(
                'Live Yoga Request Sent',
                'Your instructor will schedule your Live Yoga / Yoga Nidra session and share personalized Remedies.'
              );
              setNotes('');
              setPreferredDate('');
              await refresh();
            }
          } catch (err: any) {
            Alert.alert('Error', err?.response?.data?.error || 'Could not submit request.');
          } finally {
            setSubmitting(false);
          }
        };

        return (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Book Live Fertility Yoga & Yoga Nidra</Text>
            <Text style={styles.cardSub}>
              Select the therapies you want to focus on, including Kumbhaka therapy, Yoga Nidra call, and remedies.
            </Text>

            <Text style={styles.label}>Select Focus Modules</Text>
            <View style={styles.chipGrid}>
              {FOCUS_OPTIONS.map((item) => {
                const active = selectedFocus.includes(item);
                return (
                  <TouchableOpacity
                    key={item}
                    style={[styles.focusChip, active && styles.focusChipActive]}
                    onPress={() => toggleFocus(item)}
                  >
                    <Text style={[styles.focusTxt, active && { color: '#FFFFFF' }]}>{item}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={styles.label}>Session Mode</Text>
            <View style={styles.row}>
              <TouchableOpacity
                style={[styles.modeBtn, callMode === 'video' && styles.modeBtnActive]}
                onPress={() => setCallMode('video')}
              >
                <Video size={16} color={callMode === 'video' ? '#FFFFFF' : '#374151'} />
                <Text style={[styles.modeTxt, callMode === 'video' && { color: '#FFFFFF' }]}>Live Video</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modeBtn, callMode === 'call' && styles.modeBtnActive]}
                onPress={() => setCallMode('call')}
              >
                <Phone size={16} color={callMode === 'call' ? '#FFFFFF' : '#374151'} />
                <Text style={[styles.modeTxt, callMode === 'call' && { color: '#FFFFFF' }]}>Yoga Nidra Call</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.label}>Preferred Date</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Tomorrow / 20 Dec"
              placeholderTextColor="#9CA3AF"
              value={preferredDate}
              onChangeText={setPreferredDate}
            />

            <Text style={styles.label}>Preferred Time Slot</Text>
            <View style={styles.slotRow}>
              {SLOTS.map((s) => (
                <TouchableOpacity
                  key={s}
                  style={[styles.slotChip, preferredSlot === s && styles.slotChipActive]}
                  onPress={() => setPreferredSlot(s)}
                >
                  <Text style={[styles.slotTxt, preferredSlot === s && { color: '#0F766E' }]}>{s}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.label}>Flexibility / Stress / Breathing Notes</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              multiline
              placeholder="Any back pain, stress triggers, or Yoga Nidra sleep goals..."
              placeholderTextColor="#9CA3AF"
              value={notes}
              onChangeText={setNotes}
            />

            <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit} disabled={submitting}>
              {submitting ? (
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                <>
                  <Send size={16} color="#FFFFFF" />
                  <Text style={styles.submitTxt}>Request Live Yoga Session</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        );
      }}
    </BeejConsultationShell>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#F3F4F6',
    gap: 10,
  },
  cardTitle: { fontSize: 16, fontWeight: '800', color: '#1F2937' },
  cardSub: { fontSize: 12.5, color: '#6B7280', lineHeight: 18 },
  label: { fontSize: 12, fontWeight: '800', color: '#374151', marginTop: 4 },
  chipGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  focusChip: {
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 10,
    backgroundColor: '#F0FDFA',
    borderWidth: 1,
    borderColor: '#99F6E4',
  },
  focusChipActive: { backgroundColor: '#0F766E', borderColor: '#0F766E' },
  focusTxt: { fontSize: 12, fontWeight: '700', color: '#0F766E' },
  row: { flexDirection: 'row', gap: 10 },
  modeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingVertical: 11,
    borderRadius: 12,
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  modeBtnActive: { backgroundColor: '#0F766E', borderColor: '#0F766E' },
  modeTxt: { fontSize: 13, fontWeight: '700', color: '#374151' },
  input: {
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13.5,
    color: '#1F2937',
  },
  textArea: { minHeight: 80, textAlignVertical: 'top' },
  slotRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  slotChip: {
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 10,
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  slotChipActive: { backgroundColor: '#CCFBF1', borderColor: '#0F766E' },
  slotTxt: { fontSize: 11.5, fontWeight: '700', color: '#4B5563' },
  submitBtn: {
    marginTop: 6,
    backgroundColor: '#0F766E',
    borderRadius: 14,
    paddingVertical: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  submitTxt: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },
});
