import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { Video, Phone, Send, RotateCcw } from 'lucide-react-native';
import { api } from '~/shared/api';
import { BeejConsultationShell } from '../components/BeejConsultationShell';

const FALLBACK_PLAN = {
  id: 'beej_plan_ayurvedic',
  category: 'ayurvedic' as const,
  title: 'Ayurvedic Consultation',
  subtitle: 'Personalised Vaidya call/video session, digital prescription & follow-up',
  price: 2100,
  features: ['Call / video call option', 'Prescription document', 'Follow-up'],
};

const SLOTS = ['Morning (9–12)', 'Afternoon (2–5)', 'Evening (5–8)'];

export const BeejAyurvedicConsultScreen: React.FC = () => {
  const [callMode, setCallMode] = useState<'video' | 'call'>('video');
  const [preferredDate, setPreferredDate] = useState('');
  const [preferredSlot, setPreferredSlot] = useState(SLOTS[0]);
  const [notes, setNotes] = useState('');
  const [isFollowUp, setIsFollowUp] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  return (
    <BeejConsultationShell
      category="ayurvedic"
      fallbackPlan={FALLBACK_PLAN}
      accentColor="#059669"
      accentBg="#ECFDF5"
    >
      {({ refresh, phone, userName, requests }) => {
        const handleSubmit = async () => {
          setSubmitting(true);
          try {
            const res = await api.post('/api/v1/beej-consultations/request', {
              category: 'ayurvedic',
              phone,
              userName,
              callMode,
              preferredDate: preferredDate.trim(),
              preferredSlot,
              notes: notes.trim(),
              isFollowUp,
            });
            if (res.data?.success) {
              Alert.alert(
                isFollowUp ? 'Follow-Up Requested' : 'Request Submitted',
                'Our Ayurvedic Vaidya will schedule your session and upload your prescription document.'
              );
              setNotes('');
              setPreferredDate('');
              setIsFollowUp(false);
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
            <Text style={styles.cardTitle}>Book Ayurvedic Vaidya Session</Text>
            <Text style={styles.cardSub}>
              Choose Call or Video Call, receive your Prescription Document, and request Follow-ups anytime.
            </Text>

            {requests.length > 0 && (
              <TouchableOpacity
                style={[styles.followUpChip, isFollowUp && styles.followUpChipActive]}
                onPress={() => setIsFollowUp((p) => !p)}
              >
                <RotateCcw size={14} color={isFollowUp ? '#FFFFFF' : '#059669'} />
                <Text style={[styles.followUpTxt, isFollowUp && { color: '#FFFFFF' }]}>
                  {isFollowUp ? 'Marked as Follow-Up Session ✓' : 'Request as Follow-Up Session'}
                </Text>
              </TouchableOpacity>
            )}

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
                  <Text style={[styles.slotTxt, preferredSlot === s && { color: '#059669' }]}>{s}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.label}>Health History / Symptoms / Questions</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              multiline
              placeholder="Share cycle history, Prakriti concerns, or follow-up updates..."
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
                  <Text style={styles.submitTxt}>
                    {isFollowUp ? 'Submit Follow-Up Request' : 'Request Ayurvedic Consultation'}
                  </Text>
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
  followUpChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#A7F3D0',
    backgroundColor: '#ECFDF5',
  },
  followUpChipActive: { backgroundColor: '#059669', borderColor: '#059669' },
  followUpTxt: { fontSize: 12, fontWeight: '700', color: '#059669' },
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
  modeBtnActive: { backgroundColor: '#059669', borderColor: '#059669' },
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
  slotChipActive: { backgroundColor: '#ECFDF5', borderColor: '#059669' },
  slotTxt: { fontSize: 11.5, fontWeight: '700', color: '#4B5563' },
  submitBtn: {
    marginTop: 6,
    backgroundColor: '#059669',
    borderRadius: 14,
    paddingVertical: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  submitTxt: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },
});
