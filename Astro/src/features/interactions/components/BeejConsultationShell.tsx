import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Linking,
  Platform,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import RazorpayCheckout from 'react-native-razorpay';
import {
  ArrowLeft,
  CheckCircle2,
  Lock,
  Sparkles,
  Video,
  Phone,
  FileText,
  ExternalLink,
  Clock,
  Calendar,
} from 'lucide-react-native';
import { api, baseURL } from '~/shared/api';
import { useAuthStore } from '~/store/useAuthStore';
import { useRealtimeChat } from '~/shared/hooks/useRealtimeChat';

export type BeejConsultCategory = 'ayurvedic' | 'lifestyle_diet' | 'live_yoga' | 'astrological';

export interface BeejConsultPlan {
  id: string;
  category: BeejConsultCategory;
  title: string;
  subtitle: string;
  price: number;
  features: string[];
  badge?: string;
}

export interface BeejConsultRequest {
  id: string;
  category: BeejConsultCategory;
  callMode: 'video' | 'call';
  preferredDate?: string;
  preferredSlot?: string;
  notes?: string;
  isFollowUp?: boolean;
  selectedFocus?: string[];
  coupleDetails?: {
    partner1: { name: string; dob: string; pob: string; tob: string };
    partner2: { name: string; dob: string; pob: string; tob: string };
  };
  status: 'pending' | 'scheduled' | 'completed';
  scheduledAt?: string;
  callLink?: string;
  expertPhone?: string;
  endedAt?: string;
  prescriptionUrl?: string;
  dietChartUrl?: string;
  dietChartNotes?: string;
  remediesNotes?: string;
  astrologyReportUrl?: string;
  adminNotes?: string;
  createdAt?: string;
}

export const PreferredDateField: React.FC<{
  value: string;
  onChange: (formatted: string) => void;
  accentColor?: string;
}> = ({ value, onChange, accentColor = '#059669' }) => {
  const [showPicker, setShowPicker] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());

  const handleDateChange = (_event: any, picked?: Date) => {
    if (Platform.OS !== 'ios') setShowPicker(false);
    if (picked) {
      setSelectedDate(picked);
      const formatted = picked.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });
      onChange(formatted);
    }
  };

  return (
    <View>
      <TouchableOpacity
        style={styles.datePickerBtn}
        activeOpacity={0.8}
        onPress={() => setShowPicker((prev) => !prev)}
      >
        <Calendar size={16} color={accentColor} />
        <Text style={[styles.datePickerTxt, !value && { color: '#9CA3AF' }]}>
          {value || 'Select preferred date'}
        </Text>
      </TouchableOpacity>
      {showPicker && (
        <DateTimePicker
          value={selectedDate}
          mode="date"
          display={Platform.OS === 'ios' ? 'inline' : 'default'}
          minimumDate={new Date()}
          onChange={handleDateChange}
        />
      )}
    </View>
  );
};

interface ShellProps {
  category: BeejConsultCategory;
  fallbackPlan: BeejConsultPlan;
  accentColor: string;
  accentBg: string;
  children: (ctx: {
    plan: BeejConsultPlan;
    requests: BeejConsultRequest[];
    refresh: () => Promise<void>;
    phone: string;
    userName: string;
  }) => React.ReactNode;
}

export const BeejConsultationShell: React.FC<ShellProps> = ({
  category,
  fallbackPlan,
  accentColor,
  accentBg,
  children,
}) => {
  const navigation = useNavigation<any>();
  const user = useAuthStore((s) => s.user);
  const phoneNumber = useAuthStore((s) => s.phoneNumber);
  const phone = user?.phone || phoneNumber || '';
  const userName = user?.name || 'Member';

  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const [plan, setPlan] = useState<BeejConsultPlan>(fallbackPlan);
  const [unlocked, setUnlocked] = useState(false);
  const [requests, setRequests] = useState<BeejConsultRequest[]>([]);

  useRealtimeChat(
    requests.map((r) => `consultation:${r.id}`),
    (evt) => {
      if (evt.type === 'CONSULTATION_UPDATED' || evt.type === 'THREAD_CLAIMED') {
        loadCatalog();
      }
    }
  );

  const loadCatalog = useCallback(async () => {
    try {
      const res = await api.get('/api/v1/beej-consultations/catalog', {
        params: phone ? { phone } : undefined,
      });
      const data = res.data?.data;
      if (data) {
        const foundPlan = (data.plans || []).find((p: any) => p.category === category);
        if (foundPlan) setPlan(foundPlan);
        const unlockedList: string[] = Array.isArray(data.unlockedCategories)
          ? data.unlockedCategories
          : [];
        setUnlocked(unlockedList.includes(category));
        const myReqs = (data.requests || []).filter((r: any) => r.category === category);
        setRequests(myReqs);
      }
    } catch {
      // keep fallback
    } finally {
      setLoading(false);
    }
  }, [category, phone]);

  useFocusEffect(
    useCallback(() => {
      loadCatalog();
    }, [loadCatalog])
  );

  const handleUnlockWithRazorpay = async () => {
    if (!phone) {
      Alert.alert('Login Required', 'Please sign in with your phone number to unlock this consultation.');
      return;
    }
    setPaying(true);
    try {
      let orderData: any = null;
      try {
        const orderRes = await api.post('/api/v1/beej-consultations/create-order', {
          category,
          phone,
        });
        orderData = orderRes.data?.data || orderRes.data;
      } catch {
        // Fallback to /api/create-order if local backend hasn't been restarted yet
        const fallbackRes = await api.post('/api/create-order', {
          amount: Math.max(100, Math.round(Number(plan.price) * 100)),
          currency: 'INR',
          receipt: `beej_${category}_${Date.now()}`,
          notes: { category, phone },
        });
        orderData = fallbackRes.data?.data || fallbackRes.data;
      }

      const resolvedOrderId = orderData?.orderId || orderData?.order_id || orderData?.id;
      const resolvedKeyId = orderData?.keyId || orderData?.key_id;
      if (!resolvedOrderId || !resolvedKeyId) {
        throw new Error('Could not initialize payment order');
      }

      const razorpayOptions = {
        description: `${plan.title} (Beej Sanskar Add-On)`,
        image: 'https://astrobaby-pj0t.onrender.com/logo.png',
        currency: orderData.currency || 'INR',
        key: resolvedKeyId,
        amount: orderData.amountInPaise || orderData.amount || Number(plan.price) * 100,
        name: 'AstroBaby',
        order_id: resolvedOrderId,
        prefill: {
          email: user?.email || 'care@astrobaby.in',
          contact: phone,
          name: userName,
        },
        theme: { color: accentColor },
        modal: { backdropclose: false, escape: false, handleback: true },
      };

      let paymentSuccessData: any = null;
      try {
        paymentSuccessData = await RazorpayCheckout.open(razorpayOptions as any);
      } catch (sdkErr: any) {
        const msg = String(sdkErr?.description || sdkErr?.message || '');
        if (sdkErr?.code === 0 || msg.toLowerCase().includes('cancel')) {
          setPaying(false);
          return;
        }
        if (msg.toLowerCase().includes('null') || msg.toLowerCase().includes('unavailable')) {
          const checkoutUrl = `${baseURL}/checkout.html?amount=${plan.price}&planName=${encodeURIComponent(
            plan.title
          )}&phone=${phone}&orderId=${resolvedOrderId}&keyId=${encodeURIComponent(
            resolvedKeyId
          )}&autoOpen=true`;
          await Linking.openURL(checkoutUrl);
          setPaying(false);
          return;
        }
        throw new Error(msg || 'Payment failed');
      }

      const verifyRes = await api.post('/api/v1/beej-consultations/verify-purchase', {
        category,
        phone,
        userName,
        razorpay_order_id: paymentSuccessData.razorpay_order_id || resolvedOrderId,
        razorpay_payment_id: paymentSuccessData.razorpay_payment_id,
        razorpay_signature: paymentSuccessData.razorpay_signature,
      });

      if (verifyRes.data?.success) {
        Alert.alert('Unlocked!', `${plan.title} is now active. You can submit your personal request below.`);
        await loadCatalog();
      } else {
        throw new Error(verifyRes.data?.error || 'Verification failed');
      }
    } catch (err: any) {
      Alert.alert('Payment Notice', err?.message || 'Unable to complete purchase. Please try again.');
    } finally {
      setPaying(false);
    }
  };

  const openUrl = (rawUrl: string) => {
    if (!rawUrl) return;
    const trimmed = rawUrl.trim();
    const resolved = /^https?:\/\//i.test(trimmed) || /^tel:/i.test(trimmed)
      ? trimmed
      : trimmed.startsWith('/')
      ? `${baseURL}${trimmed}`
      : `https://${trimmed}`;
    Linking.openURL(resolved).catch(() => {
      Alert.alert('Unable to open link', resolved);
    });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <TouchableOpacity
          style={[styles.backBtn, { backgroundColor: accentBg }]}
          onPress={() => navigation.goBack()}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <ArrowLeft size={20} color="#1F2937" />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {plan.title}
          </Text>
          <Text style={[styles.headerSub, { color: accentColor }]}>Beej Sanskar Personal Add-On</Text>
        </View>
        <View style={[styles.statusBadge, unlocked ? styles.badgeUnlocked : styles.badgeLocked]}>
          <Text style={[styles.statusBadgeTxt, unlocked ? { color: '#059669' } : { color: '#B45309' }]}>
            {unlocked ? 'Unlocked' : `₹${plan.price}`}
          </Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {loading ? (
          <View style={styles.centerBox}>
            <ActivityIndicator size="large" color={accentColor} />
          </View>
        ) : !unlocked ? (
          <View style={styles.paywallCard}>
            <View style={[styles.lockCircle, { backgroundColor: accentBg }]}>
              <Lock size={24} color={accentColor} />
            </View>
            <Text style={styles.paywallTitle}>{plan.title}</Text>
            <Text style={styles.paywallSub}>{plan.subtitle}</Text>

            <View style={styles.priceBox}>
              <Text style={styles.priceLabel}>One-Time Add-On Price</Text>
              <Text style={[styles.priceValue, { color: accentColor }]}>₹{plan.price}</Text>
            </View>

            <View style={styles.featureList}>
              {(plan.features || []).map((feat, idx) => (
                <View key={idx} style={styles.featureRow}>
                  <CheckCircle2 size={16} color="#059669" />
                  <Text style={styles.featureTxt}>{feat}</Text>
                </View>
              ))}
            </View>

            <TouchableOpacity
              style={[styles.unlockBtn, { backgroundColor: accentColor }]}
              onPress={handleUnlockWithRazorpay}
              disabled={paying}
              activeOpacity={0.85}
            >
              {paying ? (
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                <>
                  <Sparkles size={17} color="#FFFFFF" />
                  <Text style={styles.unlockBtnTxt}>Unlock Now • ₹{plan.price}</Text>
                </>
              )}
            </TouchableOpacity>
            <Text style={styles.razorpayNote}>Secured by Razorpay • Instant in-app access</Text>
          </View>
        ) : (
          <>
            {children({ plan, requests, refresh: loadCatalog, phone, userName })}

            {/* Personal Request History & Admin Fulfillment */}
            <View style={styles.historySection}>
              <Text style={styles.historyHeading}>Your Requests & Practitioner Updates</Text>
              {requests.length === 0 ? (
                <View style={styles.emptyCard}>
                  <Text style={styles.emptyTxt}>
                    No requests submitted yet. Use the form above to request your personal session.
                  </Text>
                </View>
              ) : (
                requests.map((req) => (
                  <View key={req.id} style={styles.reqCard}>
                    <View style={styles.reqTopRow}>
                      <View style={styles.reqModeRow}>
                        {req.callMode === 'video' ? (
                          <Video size={15} color={accentColor} />
                        ) : (
                          <Phone size={15} color={accentColor} />
                        )}
                        <Text style={styles.reqModeTxt}>
                          {req.callMode === 'video' ? 'Video Call' : 'Phone Call'}
                          {req.isFollowUp ? ' • Follow-up' : ''}
                        </Text>
                      </View>
                      <View
                        style={[
                          styles.reqStatusPill,
                          req.status === 'completed'
                            ? { backgroundColor: '#ECFDF5' }
                            : req.status === 'scheduled'
                            ? { backgroundColor: '#FEF3C7' }
                            : { backgroundColor: '#F3F4F6' },
                        ]}
                      >
                        <Text
                          style={[
                            styles.reqStatusTxt,
                            req.status === 'completed'
                              ? { color: '#059669' }
                              : req.status === 'scheduled'
                              ? { color: '#B45309' }
                              : { color: '#6B7280' },
                          ]}
                        >
                          {req.status.toUpperCase()}
                        </Text>
                      </View>
                    </View>

                    {(req.preferredDate || req.preferredSlot) && (
                      <Text style={styles.reqMeta}>
                        Preferred: {req.preferredDate || 'Flexible'} {req.preferredSlot ? `• ${req.preferredSlot}` : ''}
                      </Text>
                    )}

                    {req.scheduledAt ? (
                      <View style={styles.infoBanner}>
                        <Clock size={14} color="#B45309" />
                        <Text style={styles.infoBannerTxt}>Scheduled: {req.scheduledAt}</Text>
                      </View>
                    ) : null}

                    {req.callLink && req.status !== 'completed' ? (
                      <TouchableOpacity
                        style={[styles.actionLinkBtn, { backgroundColor: accentColor }]}
                        onPress={() => openUrl(req.callLink!)}
                      >
                        <Video size={15} color="#FFFFFF" />
                        <Text style={styles.actionLinkTxt}>Join / Open Call Link</Text>
                        <ExternalLink size={14} color="#FFFFFF" />
                      </TouchableOpacity>
                    ) : null}

                    {req.expertPhone && req.status !== 'completed' ? (
                      <TouchableOpacity
                        style={[styles.actionLinkBtn, { backgroundColor: '#059669' }]}
                        onPress={() => Linking.openURL(`tel:${req.expertPhone}`)}
                      >
                        <Phone size={15} color="#FFFFFF" />
                        <Text style={styles.actionLinkTxt}>Call Practitioner: {req.expertPhone}</Text>
                        <ExternalLink size={14} color="#FFFFFF" />
                      </TouchableOpacity>
                    ) : null}

                    {req.status === 'completed' && (
                      <View style={[styles.infoBanner, { backgroundColor: '#ECFDF5', borderColor: '#A7F3D0' }]}>
                        <CheckCircle2 size={14} color="#059669" />
                        <Text style={[styles.infoBannerTxt, { color: '#065F46' }]}>
                          Session Completed{req.endedAt ? ` • ${new Date(req.endedAt).toLocaleDateString('en-IN')}` : ''}
                        </Text>
                      </View>
                    )}

                    {req.prescriptionUrl ? (
                      <TouchableOpacity
                        style={styles.docBtn}
                        onPress={() => openUrl(req.prescriptionUrl!)}
                      >
                        <FileText size={16} color="#059669" />
                        <Text style={styles.docBtnTxt}>View / Download Prescription Document</Text>
                        <ExternalLink size={14} color="#059669" />
                      </TouchableOpacity>
                    ) : null}

                    {req.dietChartUrl ? (
                      <TouchableOpacity
                        style={styles.docBtn}
                        onPress={() => openUrl(req.dietChartUrl!)}
                      >
                        <FileText size={16} color="#D97706" />
                        <Text style={styles.docBtnTxt}>View / Download Fertility Diet Chart</Text>
                        <ExternalLink size={14} color="#D97706" />
                      </TouchableOpacity>
                    ) : null}

                    {req.astrologyReportUrl ? (
                      <TouchableOpacity
                        style={styles.docBtn}
                        onPress={() => openUrl(req.astrologyReportUrl!)}
                      >
                        <FileText size={16} color="#7C3AED" />
                        <Text style={styles.docBtnTxt}>View / Download Astrology Report</Text>
                        <ExternalLink size={14} color="#7C3AED" />
                      </TouchableOpacity>
                    ) : null}

                    {req.dietChartNotes ? (
                      <View style={styles.noteBox}>
                        <Text style={styles.noteLabel}>Diet Chart Notes</Text>
                        <Text style={styles.noteBody}>{req.dietChartNotes}</Text>
                      </View>
                    ) : null}

                    {req.remediesNotes ? (
                      <View style={styles.noteBox}>
                        <Text style={styles.noteLabel}>Yoga, Pranayama & Remedies</Text>
                        <Text style={styles.noteBody}>{req.remediesNotes}</Text>
                      </View>
                    ) : null}

                    {req.adminNotes ? (
                      <View style={styles.noteBox}>
                        <Text style={styles.noteLabel}>Practitioner Note</Text>
                        <Text style={styles.noteBody}>{req.adminNotes}</Text>
                      </View>
                    ) : null}
                  </View>
                ))
              )}
            </View>
          </>
        )}
        <View style={{ height: 28 }} />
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
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCenter: { flex: 1, alignItems: 'center', paddingHorizontal: 8 },
  headerTitle: { fontSize: 16, fontWeight: '800', color: '#1F2937' },
  headerSub: { fontSize: 11, fontWeight: '700', marginTop: 1 },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  badgeUnlocked: { backgroundColor: '#ECFDF5' },
  badgeLocked: { backgroundColor: '#FEF3C7' },
  statusBadgeTxt: { fontSize: 11.5, fontWeight: '800' },
  scrollContent: { padding: 16 },
  centerBox: { paddingVertical: 60, alignItems: 'center' },
  paywallCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 20,
    borderWidth: 1,
    borderColor: '#F3F4F6',
    alignItems: 'center',
  },
  lockCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  paywallTitle: { fontSize: 19, fontWeight: '900', color: '#1F2937', textAlign: 'center' },
  paywallSub: { fontSize: 13, color: '#6B7280', textAlign: 'center', marginTop: 6, lineHeight: 19 },
  priceBox: {
    marginTop: 16,
    backgroundColor: '#FFFBEB',
    borderWidth: 1,
    borderColor: '#FDE68A',
    borderRadius: 14,
    paddingHorizontal: 20,
    paddingVertical: 10,
    alignItems: 'center',
    width: '100%',
  },
  priceLabel: { fontSize: 11, fontWeight: '700', color: '#92400E', textTransform: 'uppercase' },
  priceValue: { fontSize: 26, fontWeight: '900', marginTop: 2 },
  featureList: { width: '100%', marginTop: 16, gap: 10 },
  featureRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  featureTxt: { fontSize: 13.5, fontWeight: '600', color: '#374151', flex: 1 },
  unlockBtn: {
    marginTop: 20,
    width: '100%',
    paddingVertical: 14,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  unlockBtnTxt: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
  razorpayNote: { fontSize: 11, color: '#9CA3AF', marginTop: 10, fontWeight: '600' },
  historySection: { marginTop: 18, gap: 10 },
  historyHeading: { fontSize: 15, fontWeight: '800', color: '#1F2937' },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  emptyTxt: { fontSize: 13, color: '#6B7280', lineHeight: 19 },
  reqCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 15,
    borderWidth: 1,
    borderColor: '#F3F4F6',
    gap: 10,
  },
  reqTopRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  reqModeRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  reqModeTxt: { fontSize: 13.5, fontWeight: '800', color: '#1F2937' },
  reqStatusPill: { paddingHorizontal: 9, paddingVertical: 3, borderRadius: 999 },
  reqStatusTxt: { fontSize: 10.5, fontWeight: '800' },
  reqMeta: { fontSize: 12, color: '#6B7280', fontWeight: '600' },
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFFBEB',
    padding: 10,
    borderRadius: 10,
  },
  infoBannerTxt: { fontSize: 12.5, fontWeight: '700', color: '#92400E' },
  actionLinkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 11,
    borderRadius: 12,
  },
  actionLinkTxt: { color: '#FFFFFF', fontSize: 13, fontWeight: '800' },
  docBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    padding: 11,
  },
  docBtnTxt: { flex: 1, fontSize: 12.5, fontWeight: '700', color: '#1F2937' },
  noteBox: { backgroundColor: '#F9FAFB', borderRadius: 10, padding: 10 },
  noteLabel: { fontSize: 11, fontWeight: '800', color: '#6B7280', marginBottom: 2 },
  noteBody: { fontSize: 13, color: '#374151', lineHeight: 18 },
  datePickerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 11,
  },
  datePickerTxt: {
    fontSize: 13.5,
    fontWeight: '600',
    color: '#1F2937',
  },
});
