import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { Video, Phone, Send } from 'lucide-react-native';
import { api } from '~/shared/api';
import { BeejConsultationShell } from '../components/BeejConsultationShell';

const FALLBACK_PLAN = {
  id: 'beej_plan_lifestyle_diet',
  category: 'lifestyle_diet' as const,
  title: 'Lifestyle and Diet',
  subtitle: '1-on-1 Dietician session & custom fertility-based diet chart',
  price: 2100,
  features: [
    'Dietician consultation',
    'Fertility-based diet chart (submitted to the user)',
  ],
};

const SLOTS = ['Morning (9–12)', 'Afternoon (2–5)', 'Evening (5–8)'];

export const BeejLifestyleDietScreen: React.FC = () => {
  const [callMode, setCallMode] = useState<'video' | 'call'>('video');
  const [preferredDate, setPreferredDate] = useState('');
  const [preferredSlot, setPreferredSlot] = useState(SLOTS[0]);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  return (
    <BeejConsultationShell
      category="lifestyle_diet"
      fallbackPlan={FALLBACK_PLAN}
      accentColor="#D97706"
      accentBg="#FEF3C7"
    >
      {({ refresh, phone, userName }) => {
        const handleSubmit = async () => {
          setSubmitting(true);
          try {
            const res = await api.post('/api/v1/beej-consultations/request', {
              category: 'lifestyle_diet',
              phone,
              userName,
              callMode,
              preferredDate: preferredDate.trim(),
              preferredSlot,
              notes: notes.trim(),
            });
            if (res.data?.success) {
              Alert.alert(
                'Dietician Request Sent',
                'Your Fertility Dietician session is requested. Once ready, your personalised Fertility-Based Diet Chart will appear below.'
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
            <Text style={styles.cardTitle}>Request Dietician Consultation</Text>
            <Text style={styles.cardSub}>
              Get 1-on-1 lifestyle guidance and a custom Fertility-Based Diet Chart submitted directly to your account.
            </Text>

            <Text style={styles.label}>Consultation Mode</Text>
            <View style={styles.row}>
              <TouchableOpacity
                style={[styles.modeBtn, callMode === 'video' && styles.modeBtnActive]}
                onPress={() => setCallMode('video')}
              >
                <Video size={16} color={callMode === 'video' ? '#FFFFFF' : '#374151'} />
                <Text style={[styles.modeTxt, callMode === 'video' && { color: '#FFFFFF' }]}>Video Call</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modeBtn, callMode === 'call' && styles.modeBtnActive]}
                onPress={() => setCallMode('call')}
              >
                <Phone size={16} color={callMode === 'call' ? '#FFFFFF' : '#374151'} />
                <Text style={[styles.modeTxt, callMode === 'call' && { color: '#FFFFFF' }]}>Phone Call</Text>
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
                  <Text style={[styles.slotTxt, preferredSlot === s && { color: '#B45309' }]}>{s}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.label}>Food Preferences / Allergies / Routine</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              multiline
              placeholder="Veg / Satvik preference, PCOS/thyroid notes, wake-up & meal timings..."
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
                  <Text style={styles.submitTxt}>Request Dietician Consultation</Text>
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
  modeBtnActive: { backgroundColor: '#D97706', borderColor: '#D97706' },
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
  textArea: { minHeight: 82, textAlignVertical: 'top' },
  slotRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  slotChip: {
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 10,
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  slotChipActive: { backgroundColor: '#FEF3C7', borderColor: '#D97706' },
  slotTxt: { fontSize: 11.5, fontWeight: '700', color: '#4B5563' },
  submitBtn: {
    marginTop: 6,
    backgroundColor: '#D97706',
    borderRadius: 14,
    paddingVertical: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  submitTxt: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },
});
