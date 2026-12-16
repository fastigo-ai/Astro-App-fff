import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { Video, Phone, Send } from 'lucide-react-native';
import { api } from '~/shared/api';
import { useAuthStore } from '~/store/useAuthStore';
import { BeejConsultationShell, PreferredDateField } from '../components/BeejConsultationShell';

const FALLBACK_PLAN = {
  id: 'beej_plan_astrological',
  category: 'astrological' as const,
  title: 'Astrological Consultation',
  subtitle: 'Couple birth-chart analysis & telephonic / video call consultation',
  price: 2100,
  features: [
    'Basic details form: name, date of birth (DOB), place of birth (POB)',
    'Time of birth (TOB) of both partners (couple)',
    'Telephonic / video call consultation',
  ],
};

const SLOTS = ['Morning (10–1)', 'Afternoon (2–5)', 'Evening (6–9)'];

export const BeejAstrologyConsultScreen: React.FC = () => {
  const user = useAuthStore((s) => s.user);
  const motherDetails = useAuthStore((s) => s.motherDetails) as any;
  const fatherDetails = useAuthStore((s) => s.fatherDetails) as any;
  const [p1Name, setP1Name] = useState(user?.name || motherDetails?.name || '');
  const [p1Dob, setP1Dob] = useState(user?.dob || motherDetails?.dob || '');
  const [p1Pob, setP1Pob] = useState(motherDetails?.birthPlace || '');
  const [p1Tob, setP1Tob] = useState(motherDetails?.birthTime || '');

  const [p2Name, setP2Name] = useState(fatherDetails?.name || user?.partnerName || '');
  const [p2Dob, setP2Dob] = useState(fatherDetails?.dob || '');
  const [p2Pob, setP2Pob] = useState(fatherDetails?.birthPlace || '');
  const [p2Tob, setP2Tob] = useState(fatherDetails?.birthTime || '');

  useEffect(() => {
    if ((user?.name || motherDetails?.name) && !p1Name) setP1Name(user?.name || motherDetails?.name || '');
    if ((user?.dob || motherDetails?.dob) && !p1Dob) setP1Dob(user?.dob || motherDetails?.dob || '');
    if (motherDetails?.birthPlace && !p1Pob) setP1Pob(motherDetails.birthPlace);
    if (motherDetails?.birthTime && !p1Tob) setP1Tob(motherDetails.birthTime);
    if ((fatherDetails?.name || user?.partnerName) && !p2Name) {
      setP2Name(fatherDetails?.name || user?.partnerName || '');
    }
    if (fatherDetails?.dob && !p2Dob) setP2Dob(fatherDetails.dob);
    if (fatherDetails?.birthPlace && !p2Pob) setP2Pob(fatherDetails.birthPlace);
    if (fatherDetails?.birthTime && !p2Tob) setP2Tob(fatherDetails.birthTime);
  }, [user, motherDetails, fatherDetails]);

  const [callMode, setCallMode] = useState<'video' | 'call'>('video');
  const [preferredDate, setPreferredDate] = useState('');
  const [preferredSlot, setPreferredSlot] = useState(SLOTS[0]);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  return (
    <BeejConsultationShell
      category="astrological"
      fallbackPlan={FALLBACK_PLAN}
      accentColor="#7C3AED"
      accentBg="#F3E8FF"
    >
      {({ refresh, phone, userName }) => {
        const handleSubmit = async () => {
          if (!p1Name.trim() || !p1Dob.trim() || !p1Pob.trim() || !p1Tob.trim()) {
            Alert.alert('Partner 1 Details Required', 'Please fill Name, DOB, POB and TOB for Partner 1.');
            return;
          }
          if (!p2Name.trim() || !p2Dob.trim() || !p2Pob.trim() || !p2Tob.trim()) {
            Alert.alert('Partner 2 Details Required', 'Please fill Name, DOB, POB and TOB for Partner 2.');
            return;
          }

          setSubmitting(true);
          try {
            const res = await api.post('/api/v1/beej-consultations/request', {
              category: 'astrological',
              phone,
              userName,
              callMode,
              preferredDate: preferredDate.trim(),
              preferredSlot,
              notes: notes.trim(),
              coupleDetails: {
                partner1: { name: p1Name.trim(), dob: p1Dob.trim(), pob: p1Pob.trim(), tob: p1Tob.trim() },
                partner2: { name: p2Name.trim(), dob: p2Dob.trim(), pob: p2Pob.trim(), tob: p2Tob.trim() },
              },
            });
            if (res.data?.success) {
              Alert.alert(
                'Couple Details Submitted',
                'Our Jyotish Acharya will analyze both birth charts and schedule your telephonic / video consultation.'
              );
              setNotes('');
              await refresh();
            }
          } catch (err: any) {
            Alert.alert('Error', err?.response?.data?.error || 'Could not submit couple details.');
          } finally {
            setSubmitting(false);
          }
        };

        return (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Couple Birth Details (Jyotish)</Text>
            <Text style={styles.cardSub}>
              Enter Name, Date of Birth (DOB), Place of Birth (POB) and Time of Birth (TOB) for both partners.
            </Text>

            <View style={styles.partnerBox}>
              <Text style={styles.partnerHeading}>Partner 1 (Wife / Mother)</Text>
              <TextInput
                style={styles.input}
                placeholder="Full Name"
                placeholderTextColor="#9CA3AF"
                value={p1Name}
                onChangeText={setP1Name}
              />
              <View style={styles.row}>
                <TextInput
                  style={[styles.input, { flex: 1 }]}
                  placeholder="DOB (DD/MM/YYYY)"
                  placeholderTextColor="#9CA3AF"
                  value={p1Dob}
                  onChangeText={setP1Dob}
                />
                <TextInput
                  style={[styles.input, { flex: 1 }]}
                  placeholder="TOB (e.g. 07:30 AM)"
                  placeholderTextColor="#9CA3AF"
                  value={p1Tob}
                  onChangeText={setP1Tob}
                />
              </View>
              <TextInput
                style={styles.input}
                placeholder="Place of Birth (City, State)"
                placeholderTextColor="#9CA3AF"
                value={p1Pob}
                onChangeText={setP1Pob}
              />
            </View>

            <View style={styles.partnerBox}>
              <Text style={styles.partnerHeading}>Partner 2 (Husband / Father)</Text>
              <TextInput
                style={styles.input}
                placeholder="Full Name"
                placeholderTextColor="#9CA3AF"
                value={p2Name}
                onChangeText={setP2Name}
              />
              <View style={styles.row}>
                <TextInput
                  style={[styles.input, { flex: 1 }]}
                  placeholder="DOB (DD/MM/YYYY)"
                  placeholderTextColor="#9CA3AF"
                  value={p2Dob}
                  onChangeText={setP2Dob}
                />
                <TextInput
                  style={[styles.input, { flex: 1 }]}
                  placeholder="TOB (e.g. 09:15 PM)"
                  placeholderTextColor="#9CA3AF"
                  value={p2Tob}
                  onChangeText={setP2Tob}
                />
              </View>
              <TextInput
                style={styles.input}
                placeholder="Place of Birth (City, State)"
                placeholderTextColor="#9CA3AF"
                value={p2Pob}
                onChangeText={setP2Pob}
              />
            </View>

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
                <Text style={[styles.modeTxt, callMode === 'call' && { color: '#FFFFFF' }]}>Telephonic Call</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.label}>Preferred Date</Text>
            <PreferredDateField
              value={preferredDate}
              onChange={setPreferredDate}
              accentColor="#7C3AED"
            />

            <Text style={styles.label}>Preferred Time Slot</Text>
            <View style={styles.slotRow}>
              {SLOTS.map((s) => (
                <TouchableOpacity
                  key={s}
                  style={[styles.slotChip, preferredSlot === s && styles.slotChipActive]}
                  onPress={() => setPreferredSlot(s)}
                >
                  <Text style={[styles.slotTxt, preferredSlot === s && { color: '#7C3AED' }]}>{s}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.label}>Specific Questions (Optional)</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              multiline
              placeholder="Conception muhurat, planetary remedies, or couple compatibility questions..."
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
                  <Text style={styles.submitTxt}>Submit Couple Details & Request Call</Text>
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
  partnerBox: {
    backgroundColor: '#FAF5FF',
    borderWidth: 1,
    borderColor: '#E9D5FF',
    borderRadius: 14,
    padding: 12,
    gap: 8,
  },
  partnerHeading: { fontSize: 13, fontWeight: '800', color: '#6D28D9' },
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
  modeBtnActive: { backgroundColor: '#7C3AED', borderColor: '#7C3AED' },
  modeTxt: { fontSize: 13, fontWeight: '700', color: '#374151' },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 11,
    paddingHorizontal: 11,
    paddingVertical: 9,
    fontSize: 13,
    color: '#1F2937',
  },
  textArea: { minHeight: 74, textAlignVertical: 'top', backgroundColor: '#F9FAFB' },
  slotRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  slotChip: {
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 10,
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  slotChipActive: { backgroundColor: '#F3E8FF', borderColor: '#7C3AED' },
  slotTxt: { fontSize: 11.5, fontWeight: '700', color: '#4B5563' },
  submitBtn: {
    marginTop: 6,
    backgroundColor: '#7C3AED',
    borderRadius: 14,
    paddingVertical: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  submitTxt: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },
  portalBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#F3E8FF',
    borderWidth: 1,
    borderColor: '#DDD6FE',
    borderRadius: 12,
    paddingVertical: 11,
  },
  portalBtnTxt: { fontSize: 13, fontWeight: '800', color: '#6D28D9' },
});
