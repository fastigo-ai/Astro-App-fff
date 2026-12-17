import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert,
  Linking,
  Platform,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import ImagePicker from 'react-native-image-crop-picker';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppStackParamList } from '~/app/navigation/types';
import { api, baseURL } from '~/shared/api';
import { useAuthStore } from '~/store/useAuthStore';
import {
  ArrowLeft,
  Sparkles,
  CheckCircle2,
  Video,
  FileText,
  Star,
  Gem,
  ShieldCheck,
  MessageCircle,
  Edit3,
  Send,
  Download,
  Upload,
} from 'lucide-react-native';

type Props = NativeStackScreenProps<AppStackParamList, 'Astrology'>;

export const AstrologyScreen: React.FC<Props> = ({ navigation, route }) => {
  const isSubscribed = useAuthStore((s) => s.isProgramSubscribed('astrology'));
  const [withKundaliPdf, setWithKundaliPdf] = useState(true);
  const [partner1Name, setPartner1Name] = useState('');
  const [partner1Dob, setPartner1Dob] = useState('');
  const [partner1Tob, setPartner1Tob] = useState('');
  const [partner1Pob, setPartner1Pob] = useState('');

  const [partner2Name, setPartner2Name] = useState('');
  const [partner2Dob, setPartner2Dob] = useState('');
  const [partner2Tob, setPartner2Tob] = useState('');
  const [partner2Pob, setPartner2Pob] = useState('');

  const [questions, setQuestions] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedRecord, setSubmittedRecord] = useState<any>(null);
  const [isEditingForm, setIsEditingForm] = useState(false);
  const [chatText, setChatText] = useState('');
  const [sendingChat, setSendingChat] = useState(false);
  const [uploadingKundali, setUploadingKundali] = useState(false);
  const [activePicker, setActivePicker] = useState<
    null | 'p1Dob' | 'p1Tob' | 'p2Dob' | 'p2Tob'
  >(null);
  const [pickerDate, setPickerDate] = useState(new Date(1995, 0, 1));

  const formatDob = (d: Date) => {
    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    return `${dd}/${mm}/${d.getFullYear()}`;
  };

  const formatTime = (d: Date) => {
    return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
  };

  const handlePickerChange = (_event: any, selected?: Date) => {
    const current = activePicker;
    if (Platform.OS === 'android') setActivePicker(null);
    if (!selected || !current) return;
    setPickerDate(selected);
    if (current === 'p1Dob') setPartner1Dob(formatDob(selected));
    else if (current === 'p1Tob') setPartner1Tob(formatTime(selected));
    else if (current === 'p2Dob') setPartner2Dob(formatDob(selected));
    else if (current === 'p2Tob') setPartner2Tob(formatTime(selected));
  };

  useEffect(() => {
    api
      .get('/api/v1/krishna/kundli/status')
      .then((res) => {
        if (res.data?.success && res.data?.data) {
          const rec = res.data.data;
          if (rec._id || rec.id || rec.zoomLink) {
            setSubmittedRecord(rec);
            if (rec.motherName && rec.motherName !== 'Devi Maa') setPartner1Name(rec.motherName);
            if (rec.motherDob) setPartner1Dob(rec.motherDob);
            if (rec.motherTob) setPartner1Tob(rec.motherTob);
            if (rec.placeOfBirth) setPartner1Pob(rec.placeOfBirth);
            if (rec.fatherName && rec.fatherName !== 'Partner') setPartner2Name(rec.fatherName);
            if (rec.fatherDob) setPartner2Dob(rec.fatherDob);
            if (rec.fatherTob) setPartner2Tob(rec.fatherTob);
            if (rec.partner2Pob) setPartner2Pob(rec.partner2Pob);
            if (rec.questions) setQuestions(rec.questions);
            if (typeof rec.withKundaliPdf === 'boolean') setWithKundaliPdf(rec.withKundaliPdf);
            if (isSubscribed && !(route as any)?.params?.editForm) {
              navigation.replace('AstrologyChat');
            }
          } else if (isSubscribed && !(route as any)?.params?.editForm) {
            navigation.replace('AstrologyChat');
          }
        } else if (isSubscribed && !(route as any)?.params?.editForm) {
          navigation.replace('AstrologyChat');
        }
      })
      .catch(() => {});

    let ws: WebSocket | null = null;
    try {
      const wsUrl = baseURL.replace(/^http/, 'ws') + '/ws/astrology';
      ws = new WebSocket(wsUrl);
      ws.onmessage = (evt) => {
        try {
          const msg = JSON.parse(evt.data);
          if (msg.type === 'CONSULTATION_UPDATED' && msg.data) {
            setSubmittedRecord((prev: any) => {
              const prevId = prev?._id || prev?.id;
              const nextId = msg.data?._id || msg.data?.id;
              if (!prevId || prevId === nextId) return msg.data;
              return prev;
            });
          }
        } catch {}
      };
    } catch {}

    return () => {
      ws?.close();
    };
  }, []);

  const selectedPrice = withKundaliPdf ? 3100 : 2100;

  const handleSubmitAndPay = async () => {
    if (!partner1Name.trim() || !partner1Dob.trim() || !partner1Pob.trim()) {
      Alert.alert(
        'Partner 1 Details Required',
        'Please enter Name, Date of Birth, and Place of Birth for Partner 1.'
      );
      return;
    }
    if (!partner2Name.trim() || !partner2Dob.trim() || !partner2Pob.trim()) {
      Alert.alert(
        'Partner 2 Details Required',
        'Please enter Name, Date of Birth, and Place of Birth for Partner 2.'
      );
      return;
    }

    try {
      setIsSubmitting(true);
      const user = useAuthStore.getState().user;
      const res = await api.post('/api/v1/krishna/kundli/register', {
        phone: user?.phone || '',
        userName: user?.name || partner1Name.trim(),
        motherName: partner1Name.trim(),
        fatherName: partner2Name.trim(),
        placeOfBirth: partner1Pob.trim(),
        partner1: {
          name: partner1Name.trim(),
          dob: partner1Dob.trim(),
          tob: partner1Tob.trim(),
          pob: partner1Pob.trim(),
        },
        partner2: {
          name: partner2Name.trim(),
          dob: partner2Dob.trim(),
          tob: partner2Tob.trim(),
          pob: partner2Pob.trim(),
        },
        withKundaliPdf,
        questions: questions.trim(),
      });

      if (res.data?.success && res.data?.data) {
        setSubmittedRecord(res.data.data);
        setIsEditingForm(false);
      }

      if (isSubscribed) {
        navigation.navigate('AstrologyChat');
      } else {
        navigation.navigate('Course', { courseId: 'astrology', initialTab: 'pricing' });
      }
    } catch (err: any) {
      Alert.alert('Submission Error', err?.message || 'Unable to submit astrology form.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSendChat = async () => {
    if (!chatText.trim()) return;
    try {
      setSendingChat(true);
      const user = useAuthStore.getState().user;
      const res = await api.post('/api/v1/krishna/kundli/chat', {
        text: chatText.trim(),
        senderName: user?.name || partner1Name || 'Parent',
      });
      if (res.data?.success && res.data?.data) {
        setSubmittedRecord(res.data.data);
        setChatText('');
      }
    } catch (e: any) {
      Alert.alert('Chat Error', e?.message || 'Could not send message.');
    } finally {
      setSendingChat(false);
    }
  };

  const handleUploadUserKundali = async () => {
    try {
      const picked = await ImagePicker.openPicker({
        mediaType: 'photo',
        includeBase64: true,
        compressImageQuality: 0.8,
      });
      if (!picked || !(picked as any).data) return;
      setUploadingKundali(true);
      const user = useAuthStore.getState().user;
      const mime = picked.mime || 'image/jpeg';
      const res = await api.post('/api/v1/krishna/kundli/upload', {
        fileBase64: `data:${mime};base64,${(picked as any).data}`,
        fileName: (picked as any).filename || `My_Kundali_${Date.now()}.jpg`,
        senderName: user?.name || partner1Name || 'Parent',
      });
      if (res.data?.success && res.data?.data) {
        setSubmittedRecord(res.data.data);
      }
    } catch (e: any) {
      if (e?.message !== 'User cancelled image selection') {
        Alert.alert('Upload Error', e?.message || 'Could not upload your Kundali.');
      }
    } finally {
      setUploadingKundali(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <ArrowLeft size={22} color="#1E1B4B" />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>Astrology & Kundali</Text>
          <Text style={styles.headerSub}>All Stages • Couple Horoscope & Zoom Consult</Text>
        </View>
        <View style={styles.badgePill}>
          <Sparkles size={14} color="#7C3AED" />
          <Text style={styles.badgeText}>JYOTISH</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Pricing Options */}
        <Text style={styles.sectionTitle}>1. Choose Consultation Plan</Text>
        <View style={styles.planRow}>
          <TouchableOpacity
            style={[styles.planCard, withKundaliPdf && styles.planCardActive]}
            onPress={() => setWithKundaliPdf(true)}
            activeOpacity={0.85}
          >
            <View style={styles.planTop}>
              <Text style={styles.planName}>With Kundali PDF</Text>
              {withKundaliPdf && <CheckCircle2 size={18} color="#7C3AED" />}
            </View>
            <Text style={styles.planPrice}>₹3,100</Text>
            <Text style={styles.planDesc}>Birth chart PDF + Zoom consult + remedies</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.planCard, !withKundaliPdf && styles.planCardActive]}
            onPress={() => setWithKundaliPdf(false)}
            activeOpacity={0.85}
          >
            <View style={styles.planTop}>
              <Text style={styles.planName}>Without Kundali PDF</Text>
              {!withKundaliPdf && <CheckCircle2 size={18} color="#7C3AED" />}
            </View>
            <Text style={styles.planPrice}>₹2,100</Text>
            <Text style={styles.planDesc}>Zoom consult + horoscope & gemstone advice</Text>
          </TouchableOpacity>
        </View>

        {/* Deliverables */}
        <Text style={styles.sectionTitle}>Deliverables Included</Text>
        <View style={styles.deliverablesGrid}>
          {[
            { icon: <Star size={16} color="#7C3AED" />, label: 'Horoscope Analysis' },
            { icon: <Gem size={16} color="#DB2777" />, label: 'Gemstone Advice' },
            { icon: <ShieldCheck size={16} color="#059669" />, label: 'Vedic Remedies' },
            {
              icon: <FileText size={16} color="#2563EB" />,
              label: withKundaliPdf ? 'Kundali PDF Report' : 'Consultation Summary',
            },
          ].map((item, idx) => (
            <View key={idx} style={styles.deliverableChip}>
              {item.icon}
              <Text style={styles.deliverableText}>{item.label}</Text>
            </View>
          ))}
        </View>

        {/* Assigned Astrologer Status Card -> Opens Dedicated Full-Screen Chat */}
        <View style={styles.zoomCard}>
          <View style={styles.zoomHeader}>
            <Video size={20} color="#4F46E5" />
            <Text style={styles.zoomTitle}>
              {submittedRecord && submittedRecord.status !== 'pending'
                ? `${submittedRecord.assignedAstrologer || 'Acharya Vidyadhar Bhatt'} • Live`
                : 'Assigned Astrologer: Acharya Vidyadhar Bhatt'}
            </Text>
          </View>
          <Text style={styles.zoomBody}>
            {submittedRecord
              ? submittedRecord.status === 'pending'
                ? 'Status: Pending Astrologer acceptance. Open the chat screen to upload your Kundali or wait for live acceptance.'
                : submittedRecord.status === 'ready'
                ? 'Status: Report Ready • Open the chat screen to join Zoom and download your Kundali PDF.'
                : 'Status: Accepted • Open the chat screen to chat live, upload Kundali, and join Zoom.'
              : 'Submit both partners’ birth details below to request your consultation.'}
          </Text>
          {submittedRecord && (
            <TouchableOpacity
              style={[styles.zoomBtn, { backgroundColor: '#7C3AED', flexDirection: 'row', justifyContent: 'center', gap: 8 }]}
              onPress={() => navigation.navigate('AstrologyChat')}
            >
              <MessageCircle size={16} color="#FFFFFF" />
              <Text style={styles.zoomBtnText}>Open Live Astrologer Chat →</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Registration Form OR Submitted Summary */}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 6, marginBottom: 10 }}>
          <Text style={[styles.sectionTitle, { marginBottom: 0, marginTop: 0 }]}>
            {submittedRecord && !isEditingForm
              ? '2. Submitted Couple Details'
              : '2. Registration Form (Both Partners)'}
          </Text>
          {submittedRecord && !isEditingForm && (
            <TouchableOpacity
              style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}
              onPress={() => setIsEditingForm(true)}
            >
              <Edit3 size={14} color="#7C3AED" />
              <Text style={{ fontSize: 12, fontWeight: '700', color: '#7C3AED' }}>Edit</Text>
            </TouchableOpacity>
          )}
        </View>

        {submittedRecord && !isEditingForm ? (
          <View style={styles.formCard}>
            <Text style={styles.partnerHeading}>Partner 1</Text>
            <Text style={{ fontSize: 13, color: '#1F2937' }}>
              {submittedRecord.motherName || partner1Name} • DOB: {submittedRecord.motherDob || partner1Dob}
              {submittedRecord.motherTob || partner1Tob ? ` • ${submittedRecord.motherTob || partner1Tob}` : ''}
            </Text>
            <Text style={{ fontSize: 12, color: '#6B7280' }}>
              Place: {submittedRecord.placeOfBirth || partner1Pob}
            </Text>

            <Text style={[styles.partnerHeading, { marginTop: 8 }]}>Partner 2</Text>
            <Text style={{ fontSize: 13, color: '#1F2937' }}>
              {submittedRecord.fatherName || partner2Name} • DOB: {submittedRecord.fatherDob || partner2Dob}
              {submittedRecord.fatherTob || partner2Tob ? ` • ${submittedRecord.fatherTob || partner2Tob}` : ''}
            </Text>
            {!!(submittedRecord.partner2Pob || partner2Pob) && (
              <Text style={{ fontSize: 12, color: '#6B7280' }}>
                Place: {submittedRecord.partner2Pob || partner2Pob}
              </Text>
            )}

            {!!submittedRecord.astrologerNotes && (
              <View style={{ marginTop: 8, backgroundColor: '#F5F3FF', padding: 10, borderRadius: 10 }}>
                <Text style={{ fontSize: 12, fontWeight: '700', color: '#5B21B6' }}>
                  Astrologer Notes:
                </Text>
                <Text style={{ fontSize: 12, color: '#4C1D95', marginTop: 2 }}>
                  {submittedRecord.astrologerNotes}
                </Text>
              </View>
            )}
          </View>
        ) : (
        <View style={styles.formCard}>
          <Text style={styles.partnerHeading}>Partner 1 Details</Text>
          <TextInput
            style={styles.input}
            placeholder="Full Name"
            placeholderTextColor="#9CA3AF"
            value={partner1Name}
            onChangeText={setPartner1Name}
          />
          <View style={styles.twoCol}>
            <TouchableOpacity
              style={[styles.input, { flex: 1, justifyContent: 'center' }]}
              onPress={() => {
                setPickerDate(new Date(1995, 0, 1));
                setActivePicker('p1Dob');
              }}
            >
              <Text style={{ fontSize: 14, color: partner1Dob ? '#111827' : '#9CA3AF' }}>
                {partner1Dob || 'Select DOB'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.input, { flex: 1, justifyContent: 'center' }]}
              onPress={() => {
                setPickerDate(new Date());
                setActivePicker('p1Tob');
              }}
            >
              <Text style={{ fontSize: 14, color: partner1Tob ? '#111827' : '#9CA3AF' }}>
                {partner1Tob || 'Select Time'}
              </Text>
            </TouchableOpacity>
          </View>
          <TextInput
            style={styles.input}
            placeholder="Place of Birth (City, State)"
            placeholderTextColor="#9CA3AF"
            value={partner1Pob}
            onChangeText={setPartner1Pob}
          />

          <Text style={[styles.partnerHeading, { marginTop: 14 }]}>Partner 2 Details</Text>
          <TextInput
            style={styles.input}
            placeholder="Full Name"
            placeholderTextColor="#9CA3AF"
            value={partner2Name}
            onChangeText={setPartner2Name}
          />
          <View style={styles.twoCol}>
            <TouchableOpacity
              style={[styles.input, { flex: 1, justifyContent: 'center' }]}
              onPress={() => {
                setPickerDate(new Date(1995, 0, 1));
                setActivePicker('p2Dob');
              }}
            >
              <Text style={{ fontSize: 14, color: partner2Dob ? '#111827' : '#9CA3AF' }}>
                {partner2Dob || 'Select DOB'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.input, { flex: 1, justifyContent: 'center' }]}
              onPress={() => {
                setPickerDate(new Date());
                setActivePicker('p2Tob');
              }}
            >
              <Text style={{ fontSize: 14, color: partner2Tob ? '#111827' : '#9CA3AF' }}>
                {partner2Tob || 'Select Time'}
              </Text>
            </TouchableOpacity>
          </View>
          {activePicker && (
            <View>
              <DateTimePicker
                value={pickerDate}
                mode={activePicker === 'p1Tob' || activePicker === 'p2Tob' ? 'time' : 'date'}
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                maximumDate={
                  activePicker === 'p1Dob' || activePicker === 'p2Dob' ? new Date() : undefined
                }
                onChange={handlePickerChange}
              />
              {Platform.OS === 'ios' && (
                <TouchableOpacity
                  onPress={() => setActivePicker(null)}
                  style={{
                    alignSelf: 'flex-end',
                    backgroundColor: '#4338CA',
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
          <TextInput
            style={styles.input}
            placeholder="Place of Birth (City, State)"
            placeholderTextColor="#9CA3AF"
            value={partner2Pob}
            onChangeText={setPartner2Pob}
          />

          <TextInput
            style={[styles.input, { height: 74, textAlignVertical: 'top' }]}
            placeholder="Questions or focus area (conception, pregnancy, baby naming, remedies...)"
            placeholderTextColor="#9CA3AF"
            multiline
            value={questions}
            onChangeText={setQuestions}
          />

          <TouchableOpacity
            style={styles.submitBtn}
            onPress={handleSubmitAndPay}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.submitBtnText}>
                {isSubscribed
                  ? 'Save Details & Unlock Zoom Consultation'
                  : `Submit Details & Proceed (₹${selectedPrice.toLocaleString('en-IN')})`}
              </Text>
            )}
          </TouchableOpacity>
        </View>
        )}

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
    borderBottomWidth: 1,
    borderBottomColor: '#EDE9FE',
    backgroundColor: '#FFFFFF',
    gap: 10,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#F5F3FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { fontSize: 18, fontWeight: '800', color: '#1E1B4B' },
  headerSub: { fontSize: 12, color: '#6B7280', marginTop: 1 },
  badgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#F3E8FF',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  badgeText: { fontSize: 11, fontWeight: '800', color: '#7C3AED' },
  scrollContent: { padding: 16 },
  sectionTitle: { fontSize: 15, fontWeight: '800', color: '#1E1B4B', marginBottom: 10, marginTop: 6 },
  planRow: { flexDirection: 'row', gap: 10, marginBottom: 16 },
  planCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
  },
  planCardActive: { borderColor: '#7C3AED', backgroundColor: '#FAF5FF' },
  planTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  planName: { fontSize: 13, fontWeight: '700', color: '#1F2937', flex: 1 },
  planPrice: { fontSize: 22, fontWeight: '900', color: '#6D28D9', marginBottom: 4 },
  planDesc: { fontSize: 11, color: '#6B7280', lineHeight: 16 },
  deliverablesGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  deliverableChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
  },
  deliverableText: { fontSize: 12, fontWeight: '600', color: '#374151' },
  zoomCard: {
    backgroundColor: '#EEF2FF',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#C7D2FE',
    marginBottom: 18,
  },
  zoomHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
  zoomTitle: { fontSize: 14, fontWeight: '700', color: '#312E81' },
  zoomBody: { fontSize: 12, color: '#4338CA', lineHeight: 18 },
  zoomBtn: {
    marginTop: 10,
    backgroundColor: '#4F46E5',
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
  },
  zoomBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
  formCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 10,
  },
  partnerHeading: { fontSize: 13, fontWeight: '800', color: '#6D28D9' },
  twoCol: { flexDirection: 'row', gap: 8 },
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
  submitBtn: {
    backgroundColor: '#7C3AED',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 6,
  },
  submitBtnText: { color: '#FFFFFF', fontWeight: '800', fontSize: 15 },
});
