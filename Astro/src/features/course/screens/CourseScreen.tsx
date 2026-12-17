import React, { useMemo, useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image as RNImage,
  TouchableOpacity,
  SafeAreaView,
  Dimensions,
  Modal,
  ActivityIndicator,
  Alert,
  Linking,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  NativeModules,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import {
  ArrowLeft,
  Sparkles,
  CheckCircle2,
  Star,
  Clock,
  Heart,
  CalendarDays,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
  CreditCard,
  Lock,
  BookOpen,
  Award,
  Users,
  Check,
  HelpCircle,
  ExternalLink,
} from 'lucide-react-native';
import { PROGRAMS_DATA, ProgramTier, ProgramDetail } from '../data/programsData';
import { useAuthStore } from '~/store/useAuthStore';
import { api, baseURL } from '~/shared/api';
import { useDynamicFaqs } from '~/shared/hooks/useDynamicFaqs';
import {
  GooglePayIcon,
  PhonePeIcon,
  PaytmIcon,
  CredIcon,
  RazorpayBadge,
} from '~/shared/components/PaymentBrandIcons';
import RazorpayCheckout from 'react-native-razorpay';

const { width } = Dimensions.get('window');

export const CourseScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const route = useRoute<any>();
  const { i18n } = useTranslation();
  const isHindi = i18n.language?.startsWith('hi') ?? false;

  const journeyData = useAuthStore((state) => state.journeyData);
  const rawCourseId = (route.params?.courseId || journeyData?.selected_module || 'garbh_sanskar').toLowerCase();
  const canonicalCourseId =
    rawCourseId.includes('beej')
      ? 'beej_sanskar'
      : rawCourseId.includes('dhaan') || rawCourseId.includes('dhan') || rawCourseId.includes('conception')
      ? 'garbhdhaan_sanskar'
      : rawCourseId.includes('bal') || rawCourseId.includes('baal')
      ? 'bal_sanskar'
      : rawCourseId.includes('infant')
      ? 'infant_care'
      : rawCourseId.includes('bhavi') || rawCourseId.includes('consult')
      ? 'consultations'
      : rawCourseId.includes('garbh')
      ? 'garbh_sanskar'
      : rawCourseId;

  const [dynamicProgram, setDynamicProgram] = useState<any>(null);
  const [dynamicTools, setDynamicTools] = useState<any[]>([]);
  const [selectedToolDetail, setSelectedToolDetail] = useState<any | null>(null);

  useEffect(() => {
    let isMounted = true;
    const fetchCourseData = async () => {
      try {
        const [courseRes, toolsRes] = await Promise.all([
          api.get(`/api/v1/courses/${canonicalCourseId}`).catch(() => null),
          api.get(`/api/v1/content/course-tools?courseId=${encodeURIComponent(canonicalCourseId)}`).catch(() => null),
        ]);
        if (courseRes?.data?.success && courseRes?.data?.data && isMounted) {
          setDynamicProgram(courseRes.data.data);
        }
        if (toolsRes?.data?.success && Array.isArray(toolsRes?.data?.data) && isMounted) {
          setDynamicTools(toolsRes.data.data);
        }
      } catch (err) {
        // Fallback gracefully to PROGRAMS_DATA
      }
    };
    fetchCourseData();
    return () => {
      isMounted = false;
    };
  }, [canonicalCourseId]);

  const program: ProgramDetail = useMemo(() => {
    const base = PROGRAMS_DATA[canonicalCourseId] || PROGRAMS_DATA[rawCourseId] || PROGRAMS_DATA['garbh_sanskar'];
    if (!dynamicProgram) return base;

    // Normalize tiers from backend if available
    const tiers: ProgramTier[] =
      Array.isArray(dynamicProgram.tiers) && dynamicProgram.tiers.length > 0
        ? dynamicProgram.tiers.map((t: any) => ({
            id: t.id || `${dynamicProgram.id}-${t.durationMonths || 1}`,
            name: t.name || 'Standard Package',
            hindiName: t.hindiName || t.name || 'मानक पैकेज',
            tagline: t.tagline || '',
            badge: t.badge || '',
            duration: t.duration || `${t.durationMonths || 1} Month Access`,
            durationMonths: Number(t.durationMonths) || 1,
            originalPrice: Number(t.originalPrice) || Number(t.calculatedPrice) || 4999,
            calculatedPrice: Number(t.calculatedPrice) || Number(t.price) || 2499,
            discountPercent:
              Number(t.discountPercent) ||
              Math.max(
                0,
                Math.round(
                  (((Number(t.originalPrice) || 4999) - (Number(t.calculatedPrice) || 2499)) /
                    (Number(t.originalPrice) || 4999)) *
                    100
                )
              ),
            monthlyRate:
              t.monthlyRate ||
              `₹${Math.round((Number(t.calculatedPrice) || 2499) / (Number(t.durationMonths) || 1))}/mo`,
            highlightText: t.highlightText || t.tagline || '',
            features: Array.isArray(t.features) ? t.features : [],
          }))
        : base.tiers;

    return {
      ...base,
      ...dynamicProgram,
      tiers,
    } as ProgramDetail;
  }, [canonicalCourseId, rawCourseId, dynamicProgram]);

  // Auth & Subscription State
  const user = useAuthStore((state) => state.user);
  const subscribedPrograms = useAuthStore((state) => state.subscribedPrograms);
  const isProgramSubscribed = useAuthStore((state) => state.isProgramSubscribed);
  const subscribeToProgram = useAuthStore((state) => state.subscribeToProgram);
  const fetchSubscriptionStatus = useAuthStore((state) => state.fetchSubscriptionStatus);

  useEffect(() => {
    fetchSubscriptionStatus().catch(() => {});
  }, [fetchSubscriptionStatus]);

  const isSubscribed = Boolean(subscribedPrograms && isProgramSubscribed(program.id));

  // Tab & Selection State
  const [activeTab, setActiveTab] = useState<'overview' | 'syllabus' | 'pricing' | 'faqs'>(
    route.params?.initialTab || 'overview'
  );
  const [selectedTier, setSelectedTier] = useState<ProgramTier>(program.tiers?.[0] || ({} as ProgramTier));
  const [expandedModule, setExpandedModule] = useState<number | null>(0);
  const [expandedFaq, setExpandedFaq] = useState<number | null>(0);
  const { faqs: dynamicCourseFaqs, trackFaqAsk } = useDynamicFaqs(
    `course_${program.id}`,
    program.faqs || [],
    isHindi
  );
  const [courseReviews, setCourseReviews] = useState<any[]>([]);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewInput, setReviewInput] = useState('');
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  useEffect(() => {
    api
      .get('/api/v1/reviews', { params: { programId: program.id } })
      .then((res) => {
        if (res?.data?.success && Array.isArray(res.data.data)) {
          setCourseReviews(res.data.data);
        }
      })
      .catch(() => {});
  }, [program.id]);

  const handlePostCourseReview = async () => {
    if (!reviewInput.trim() || isSubmittingReview) return;
    setIsSubmittingReview(true);
    try {
      const res = await api.post('/api/v1/reviews', {
        phone: user?.phone,
        programId: program.id,
        name: user?.name || 'Mother',
        avatar: user?.avatar,
        rating: reviewRating,
        text: reviewInput.trim(),
        type: 'ongoing',
      });
      if (res?.data?.success && res.data.data) {
        setCourseReviews((prev) => [res.data.data, ...prev]);
        setReviewInput('');
        Alert.alert('Thank You! 💖', 'Your course review is now visible to everyone.');
      }
    } catch {
      Alert.alert('Error', 'Unable to post review right now.');
    } finally {
      setIsSubmittingReview(false);
    }
  };

  useEffect(() => {
    if (program.tiers && program.tiers.length > 0) {
      setSelectedTier(program.tiers[0]);
    }
  }, [program]);

  useEffect(() => {
    if (route.params?.initialTab) {
      setActiveTab(route.params.initialTab);
    }
  }, [route.params?.initialTab]);

  // Modern Blinkit-Grade Razorpay Payment Checkout State
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [postNatalMotherName, setPostNatalMotherName] = useState(user?.name || '');
  const [postNatalDeliveryDate, setPostNatalDeliveryDate] = useState('');
  const [postNatalDeliveryType, setPostNatalDeliveryType] = useState<'normal' | 'c_section'>('normal');
  const [showPostNatalDatePicker, setShowPostNatalDatePicker] = useState(false);
  const [postNatalPickerDate, setPostNatalPickerDate] = useState(new Date());
  const [savingPostNatal, setSavingPostNatal] = useState(false);
  const [prodigyChildName, setProdigyChildName] = useState('');
  const [prodigyAgeSlab, setProdigyAgeSlab] = useState('0–6 months');
  const [prodigyKitOption, setProdigyKitOption] = useState<'with_kit' | 'without_kit'>('with_kit');

  useEffect(() => {
    if (program.id === 'post_natal') {
      api
        .get('/api/v1/subscription/post-natal-profile', {
          params: user?.phone ? { phone: user.phone } : undefined,
        })
        .then((res) => {
          const d = res.data?.data;
          if (!d) return;
          if (d.motherName) setPostNatalMotherName(d.motherName);
          if (d.deliveryDate) setPostNatalDeliveryDate(d.deliveryDate);
          if (d.deliveryType === 'normal' || d.deliveryType === 'c_section') {
            setPostNatalDeliveryType(d.deliveryType);
          }
        })
        .catch(() => {});
    } else if (program.id === 'prodigy') {
      api
        .get('/api/v1/subscription/prodigy-profile', {
          params: user?.phone ? { phone: user.phone } : undefined,
        })
        .then((res) => {
          const d = res.data?.data;
          if (!d) return;
          if (d.childName) setProdigyChildName(d.childName);
          if (d.selectedSlab) setProdigyAgeSlab(d.selectedSlab);
          if (d.kitOption === 'with_kit' || d.kitOption === 'without_kit') {
            setProdigyKitOption(d.kitOption);
          }
        })
        .catch(() => {});
    }
  }, [program.id, user?.phone]);
  const [paymentStep, setPaymentStep] = useState<'options' | 'authorizing' | 'success'>('options');
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<'upi' | 'card' | 'netbanking'>('upi');
  const [selectedUpiApp, setSelectedUpiApp] = useState<'gpay' | 'phonepe' | 'paytm' | 'cred' | 'vpa'>('gpay');
  const [upiId, setUpiId] = useState('');
  const [isUpiVerified, setIsUpiVerified] = useState(false);
  const [isVerifyingUpi, setIsVerifyingUpi] = useState(false);
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [cardName, setCardName] = useState('');
  const [selectedBank, setSelectedBank] = useState('HDFC');
  const [showBillDetails, setShowBillDetails] = useState(false);
  const [authCountdown, setAuthCountdown] = useState(10);
  const [authStep, setAuthStep] = useState(1);
  const [paymentReceipt, setPaymentReceipt] = useState<{
    orderId: string;
    paymentId: string;
    amount: number;
    date: string;
  } | null>(null);

  // Format Card Number (XXXX XXXX XXXX XXXX)
  const formatCardNumber = (text: string) => {
    const cleaned = text.replace(/\D/g, '').slice(0, 16);
    const parts = [];
    for (let i = 0; i < cleaned.length; i += 4) {
      parts.push(cleaned.slice(i, i + 4));
    }
    setCardNumber(parts.join(' '));
  };

  // Format Card Expiry (MM/YY)
  const formatExpiry = (text: string) => {
    const cleaned = text.replace(/\D/g, '').slice(0, 4);
    if (cleaned.length > 2) {
      setCardExpiry(`${cleaned.slice(0, 2)}/${cleaned.slice(2)}`);
    } else {
      setCardExpiry(cleaned);
    }
  };

  // Quick VPA Suffix Helpers
  const appendUpiSuffix = (suffix: string) => {
    const base = upiId.includes('@') ? upiId.split('@')[0] : upiId;
    setUpiId(`${base}${suffix}`);
    setIsUpiVerified(false);
  };

  // Verify Custom UPI ID
  const verifyCustomUpi = () => {
    if (!upiId.trim() || !upiId.includes('@')) {
      Alert.alert('Invalid UPI ID', 'Please enter a valid UPI ID (e.g. 9876543210@paytm or yourname@okhdfcbank)');
      return;
    }
    setIsVerifyingUpi(true);
    setTimeout(() => {
      setIsVerifyingUpi(false);
      setIsUpiVerified(true);
    }, 700);
  };

  // Handle Enrollment — go directly to official Razorpay Native Checkout
  const handleEnrollPress = async () => {
    if (isSubscribed) {
      await useAuthStore.getState().setActiveProgramId(program.id);
      if (program.specializedRoute) {
        (navigation as any).navigate(program.specializedRoute);
      } else {
        (navigation as any).navigate('MainTabs', { screen: 'Subscribed' });
      }
      return;
    }
    if (program.id === 'post_natal') {
      if (!postNatalMotherName.trim() || !postNatalDeliveryDate.trim()) {
        Alert.alert(
          'Post-Natal Details Required',
          "Please fill in the mother's name and delivery date before enrolling in Post-Natal Care."
        );
        return;
      }
      try {
        setSavingPostNatal(true);
        await api.post('/api/v1/subscription/post-natal-profile', {
          phone: user?.phone,
          motherName: postNatalMotherName.trim(),
          deliveryDate: postNatalDeliveryDate.trim(),
          deliveryType: postNatalDeliveryType,
        });
      } catch (err: any) {
        Alert.alert('Save Error', err?.response?.data?.message || 'Could not save post-natal details.');
        setSavingPostNatal(false);
        return;
      } finally {
        setSavingPostNatal(false);
      }
    }
    if (program.id === 'prodigy') {
      if (!prodigyChildName.trim()) {
        Alert.alert(
          'Child Details Required',
          "Please enter your child's name and select their age slab before enrolling in Prodigy."
        );
        return;
      }
      try {
        setSavingPostNatal(true);
        await api.post('/api/v1/subscription/prodigy-profile', {
          phone: user?.phone,
          childName: prodigyChildName.trim(),
          selectedSlab: prodigyAgeSlab,
          kitOption: prodigyKitOption,
        });
      } catch (err: any) {
        Alert.alert('Save Error', err?.response?.data?.message || 'Could not save child details.');
        setSavingPostNatal(false);
        return;
      } finally {
        setSavingPostNatal(false);
      }
    }
    setShowPaymentModal(true);
    processPayment();
  };

  // Open Official Razorpay Test Checkout Page
  const openRazorpayWebCheckout = async () => {
    try {
      const amount = selectedTier.calculatedPrice;
      const planName = `${program.title} - ${selectedTier.name}`;
      const phone = user?.phone || '';
      const url = `${baseURL}/checkout.html?amount=${amount}&planName=${encodeURIComponent(planName)}&phone=${phone}&autoOpen=true`;

      const supported = await Linking.canOpenURL(url).catch(() => true);
      if (supported) {
        await Linking.openURL(url);
      } else {
        Alert.alert('Checkout Link', `Please open in your browser:\n${url}`);
      }
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Unable to open checkout URL');
    }
  };

  // Dynamic per-course & per-tier GST / Platform Fee / Discount breakdown
  const tierBill = useMemo(() => {
    const basePrice = Number(selectedTier?.calculatedPrice || 0);
    const originalPrice = Number(selectedTier?.originalPrice || basePrice);
    const discount = Math.max(0, originalPrice - basePrice);
    const gstPercent = Number(selectedTier?.gstPercent ?? program?.gstPercent ?? 0);
    const gstInclusive = selectedTier?.gstInclusive ?? program?.gstInclusive ?? true;
    const platformFee = Number(selectedTier?.platformFee ?? program?.platformFee ?? 0);
    const gstAmount =
      gstPercent > 0
        ? gstInclusive
          ? Math.round(basePrice - basePrice / (1 + gstPercent / 100))
          : Math.round((basePrice * gstPercent) / 100)
        : 0;
    const totalPayable = gstInclusive
      ? basePrice + platformFee
      : basePrice + gstAmount + platformFee;
    return { basePrice, originalPrice, discount, gstPercent, gstInclusive, platformFee, gstAmount, totalPayable };
  }, [selectedTier, program]);

  // Process Razorpay Payment (Native In-App Razorpay SDK Checkout)
  const processPayment = async () => {
    try {
      setPaymentStep('authorizing');
      setAuthStep(1);
      setAuthCountdown(10);

      const phone = user?.phone || '';
      const orderAmount = tierBill.totalPayable;
      const planName = `${program.title} - ${selectedTier.name}`;

      // 1. Create real Razorpay order on backend
      const tierId = String(selectedTier?.id || '');
      const orderIdempotencyKey = `order_${program.id}_${tierId}_${phone}_${Math.floor(Date.now() / 10000)}`;
      const orderRes = await api.post('/api/v1/subscription/razorpay/create-order', {
        planId: tierId,
        tier: tierId.includes('full') || tierId.includes('complete') || tierId.includes('utkarsh') ? 'full' : 'half',
        amount: orderAmount,
        phone,
        programId: program.id,
      }, {
        headers: { 'Idempotency-Key': orderIdempotencyKey },
      });

      const orderData = orderRes.data?.data;
      const orderId = orderData?.orderId;
      const razorpayKey = orderData?.keyId;
      if (!orderId || !razorpayKey) {
        throw new Error(orderRes.data?.error || 'Payment gateway order initialization failed.');
      }

      if (selectedPaymentMethod === 'upi' && selectedUpiApp === 'vpa' && upiId.trim()) {
        if (!/^[\w.\-]+@[\w.\-]+$/.test(upiId.trim())) {
          setPaymentStep('options');
          Alert.alert('Invalid UPI ID', 'Please enter a valid UPI ID (e.g. name@okhdfcbank).');
          return;
        }
      }

      let paymentSuccessData: any = null;
      const checkoutUrl = `${baseURL}/checkout.html?amount=${orderAmount}&planName=${encodeURIComponent(planName)}&phone=${phone}&orderId=${orderId}&keyId=${encodeURIComponent(razorpayKey)}&programId=${encodeURIComponent(program.id)}&autoOpen=true`;

      // 2. Always try Native In-App Razorpay SDK first; only fall back to browser checkout if native binary is missing RNRazorpayCheckout
      try {
        const razorpayOptions = {
          description: planName,
          image: 'https://astrobaby-pj0t.onrender.com/logo.png',
          currency: orderData?.currency || 'INR',
          key: razorpayKey,
          amount: orderData?.amountInPaise || orderAmount * 100,
          name: 'AstroBaby',
          order_id: orderId,
          prefill: {
            email: user?.email || 'care@astrobaby.in',
            contact: phone,
            name: user?.name || 'Mother',
          },
          theme: { color: program.color || '#E11D48' },
          modal: {
            backdropclose: false,
            escape: false,
            handleback: true,
          },
          retry: {
            enabled: true,
            max_count: 2,
          },
        };

        paymentSuccessData = await RazorpayCheckout.open(razorpayOptions as any);
      } catch (sdkError: any) {
        const msg = String(sdkError?.description || sdkError?.message || '');
        if (sdkError?.code === 0 || msg.toLowerCase().includes('cancel')) {
          setShowPaymentModal(false);
          return;
        }
        if (msg.toLowerCase().includes('null') || msg.toLowerCase().includes('unavailable')) {
          setShowPaymentModal(false);
          await Linking.openURL(checkoutUrl);
          return;
        }
        throw new Error(msg || 'Razorpay checkout failed.');
      }

      if (!paymentSuccessData?.razorpay_payment_id || !paymentSuccessData?.razorpay_signature) {
        throw new Error('Incomplete payment response from Razorpay.');
      }

      setAuthStep(2);
      setAuthStep(3);

      const razorpayPaymentId = paymentSuccessData.razorpay_payment_id;
      const razorpaySignature = paymentSuccessData.razorpay_signature;

      // 3. Verify HMAC signature & activate subscription on backend
      const verifyRes = await api.post('/api/v1/subscription/razorpay/verify-payment', {
        razorpay_order_id: paymentSuccessData.razorpay_order_id || orderId,
        razorpay_payment_id: razorpayPaymentId,
        razorpay_signature: razorpaySignature,
        planId: selectedTier.id,
        tier: selectedTier.id.includes('full') || selectedTier.id.includes('complete') || selectedTier.id.includes('utkarsh') ? 'full' : 'half',
        amount: orderAmount,
        planName: selectedTier.name,
        durationMonths: selectedTier.durationMonths,
        phone,
        programId: program.id,
        unlockedModules: program.unlockedModules,
        method: selectedPaymentMethod === 'upi' ? `upi_${selectedUpiApp}` : selectedPaymentMethod,
      }, {
        headers: { 'Idempotency-Key': `verify_${razorpayPaymentId}` },
      });

      if (!verifyRes?.data?.success) {
        throw new Error(verifyRes?.data?.message || 'Payment verification failed');
      }

      // 4. Activate subscription in Zustand store & AsyncStorage
      await subscribeToProgram(program.id, {
        planId: selectedTier.id,
        planName: selectedTier.name,
        programId: program.id,
        amount: orderAmount,
        durationMonths: selectedTier.durationMonths,
        unlockedModules: program.unlockedModules,
      });

      // Refresh global subscription state
      await useAuthStore.getState().fetchSubscriptionStatus();

      setPaymentReceipt({
        orderId,
        paymentId: razorpayPaymentId,
        amount: orderAmount,
        date: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
      });

      setPaymentStep('success');
    } catch (error: any) {
      const rawMsg = error?.response?.data?.message || error?.message || 'Unable to complete transaction. Please try again.';
      const friendlyMsg = rawMsg.includes('ERR_NAME_NOT_RESOLVED')
        ? 'Cannot reach Razorpay checkout. Please check your internet / Wi-Fi connection on this device and try again.'
        : rawMsg;
      console.warn('Enrollment warning:', rawMsg);
      setShowPaymentModal(false);
      Alert.alert('Payment Could Not Start', friendlyMsg);
    }
  };

  // In-Course Direct Syllabus Unlock (Staying inside CourseScreen)
  const handleSuccessDone = () => {
    setShowPaymentModal(false);
    setPaymentStep('options');
    if (program?.id === 'astrology') {
      navigation.navigate('AstrologyChat');
      return;
    }
    setActiveTab('syllabus');
  };

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} bounces={false}>
        {/* Hero Section */}
        <View style={styles.heroContainer}>
          <RNImage source={program.image} style={styles.heroImage} resizeMode="cover" />
          <View style={styles.heroOverlay}>
            <View style={[styles.heroHeader, { paddingTop: Math.max(insets.top, 14) }]}>
              <TouchableOpacity
                onPress={() => {
                  if (navigation.canGoBack()) {
                    navigation.goBack();
                  } else {
                    (navigation as any).navigate('MainTabs');
                  }
                }}
                hitSlop={{ top: 14, bottom: 14, left: 14, right: 14 }}
                style={styles.iconCircleButton}
              >
                <ArrowLeft size={22} color="#1E1B4B" />
              </TouchableOpacity>
              <View style={[styles.statusPill, { backgroundColor: isSubscribed ? '#DCFCE7' : '#FEF3C7' }]}>
                <Text style={[styles.statusPillText, { color: isSubscribed ? '#16A34A' : '#D97706' }]}>
                  {isSubscribed ? '✓ SUBSCRIBED' : program.badge}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Content Body */}
        <View style={styles.contentContainer}>
          {/* Rating & Social Proof */}
          <View style={styles.metaRow}>
            <View style={styles.ratingBadge}>
              <Star size={15} color="#F59E0B" fill="#F59E0B" />
              <Text style={styles.ratingNumber}>{program.rating}</Text>
              <Text style={styles.reviewsCount}>({program.reviewsCount} reviews)</Text>
            </View>
            <View style={styles.enrolledBadge}>
              <Users size={14} color="#6B7280" />
              <Text style={styles.enrolledText}>{program.enrolledCount}</Text>
            </View>
          </View>

          {/* Titles */}
          <Text style={styles.title}>{program.title}</Text>
          <Text style={[styles.hindiTitle, { color: program.color }]}>{program.hindiTitle}</Text>
          <Text style={styles.subtitle}>{isHindi ? program.hindiSubtitle : program.subtitle}</Text>

          {/* Quick Highlight Stats */}
          <View style={styles.statsCard}>
            <View style={styles.statCol}>
              <Clock size={18} color={program.color} />
              <Text style={styles.statLabel}>Duration</Text>
              <Text style={styles.statValue}>{selectedTier.duration || program.duration}</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statCol}>
              <ShieldCheck size={18} color="#16A34A" />
              <Text style={styles.statLabel}>Vedic & Doctor</Text>
              <Text style={styles.statValue}>100% Certified</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statCol}>
              <Heart size={18} color="#EC4899" />
              <Text style={styles.statLabel}>Care Model</Text>
              <Text style={styles.statValue}>Holistic 360°</Text>
            </View>
          </View>

          {/* Navigation Tabs */}
          <View style={styles.tabsContainer}>
            {[
              { id: 'overview', label: 'Overview' },
              { id: 'syllabus', label: 'Syllabus' },
              { id: 'pricing', label: 'Packages' },
              { id: 'faqs', label: 'FAQs' },
            ].map((tab) => {
              const isTabActive = activeTab === tab.id;
              return (
                <TouchableOpacity
                  key={tab.id}
                  style={[
                    styles.tabButton,
                    isTabActive && { borderBottomColor: program.color },
                  ]}
                  onPress={() => setActiveTab(tab.id as any)}
                >
                  <Text
                    style={[
                      styles.tabText,
                      isTabActive && { color: program.color, fontWeight: '800' },
                    ]}
                  >
                    {tab.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <View style={styles.tabContent}>
              <Text style={styles.sectionHeading}>About this Program</Text>
              <Text style={styles.bodyText}>
                {isHindi ? program.hindiOverview : program.overview}
              </Text>

              <View style={styles.whoForCard}>
                <View style={styles.whoForHeader}>
                  <Sparkles size={18} color={program.color} />
                  <Text style={styles.whoForTitle}>Who is this for?</Text>
                </View>
                <Text style={styles.whoForText}>{program.whoIsItFor}</Text>
              </View>

              <Text style={styles.sectionHeading}>What You Receive</Text>
              <View style={styles.deliverablesList}>
                {(program.deliverables || []).map((item, idx) => (
                  <View key={idx} style={styles.deliverableRow}>
                    <CheckCircle2 size={18} color={program.color} />
                    <Text style={styles.deliverableText}>{item}</Text>
                  </View>
                ))}
              </View>

              <Text style={styles.sectionHeading}>Unlocked Inside Modules</Text>
              <Text style={styles.subtext}>
                Subscribing to this program grants full access to these tools inside your app:
              </Text>
              <View style={styles.unlockedModulesGrid}>
                {(program.unlockedModules || []).map((mod, idx) => (
                  <View key={idx} style={styles.unlockedModuleBadge}>
                    <Sparkles size={14} color="#16A34A" />
                    <Text style={styles.unlockedModuleName}>
                      {mod === 'kicks' ? 'Baby Kick Counter'
                        : mod === 'bump' ? 'Baby Bump Photo Diary'
                        : mod === 'samvad' ? 'Garbh Samvad Audio'
                        : mod === 'mood' ? 'Mood & Calming Therapy'
                        : mod === 'activities' ? 'Daily Vedic Activities'
                        : mod === 'diet' ? 'Personalized Diet Chart'
                        : mod === 'fertility' ? 'Fertility Tracker'
                        : mod === 'music' ? 'Raga & Music Library'
                        : mod === 'kundli' ? 'Kundali & Jyotish'
                        : mod === 'live' ? 'Live Expert Classes'
                        : 'Doctor & Astrologer Chat'}
                    </Text>
                  </View>
                ))}
              </View>

              {(() => {
                const mapToolRoute = (toolType?: string, title?: string) => {
                  const key = `${toolType || ''} ${title || ''}`.toLowerCase();
                  if (key.includes('fertility')) return 'FertilityTracker';
                  if (key.includes('recipe')) return 'FertilityRecipes';
                  if (key.includes('music') || key.includes('raga')) return 'GarbhSanskarAudio';
                  if (key.includes('daily') || key.includes('progress') || key.includes('activity')) return 'Activity';
                  if (key.includes('kick')) return 'KickCounter';
                  if (key.includes('bump')) return 'BabyBump';
                  if (key.includes('kundali') || key.includes('astro')) return 'Kundali';
                  return undefined;
                };
                const baseTools = program.tools || [];
                const mergedTools: Array<{
                  id: string;
                  icon: string;
                  title: string;
                  description: string;
                  route?: string;
                  entries?: any[];
                }> = dynamicTools.length > 0
                  ? dynamicTools.map((dt) => {
                      const staticMatch = baseTools.find(
                        (bt) =>
                          bt.title.toLowerCase() === String(dt.title || '').toLowerCase() ||
                          bt.id.toLowerCase() === String(dt.toolType || '').toLowerCase()
                      );
                      return {
                        id: dt.id,
                        icon: dt.emoji || staticMatch?.icon || '🛠️',
                        title: dt.title,
                        description: dt.description || staticMatch?.description || '',
                        route: staticMatch?.route || mapToolRoute(dt.toolType, dt.title),
                        entries: Array.isArray(dt.entries) ? dt.entries : [],
                      };
                    })
                  : baseTools.map((bt) => ({ ...bt, entries: [] }));

                // Include any static tools not yet in dynamicTools
                for (const bt of baseTools) {
                  if (!mergedTools.some((mt) => mt.title.toLowerCase() === bt.title.toLowerCase())) {
                    mergedTools.push({ ...bt, entries: [] });
                  }
                }

                if (mergedTools.length === 0) return null;
                return (
                  <>
                    <Text style={[styles.sectionHeading, { marginTop: 18 }]}>Program Tools</Text>
                    <View style={{ gap: 8 }}>
                      {mergedTools.map((tool) => (
                        <TouchableOpacity
                          key={tool.id}
                          style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            gap: 10,
                            backgroundColor: '#F9FAFB',
                            borderWidth: 1,
                            borderColor: '#E5E7EB',
                            borderRadius: 12,
                            padding: 12,
                          }}
                          activeOpacity={0.8}
                          onPress={() => {
                            if (tool.entries && tool.entries.length > 0) {
                              setSelectedToolDetail(tool);
                              return;
                            }
                            if (tool.route) {
                              if (tool.route === 'Parenting') {
                                (navigation as any).navigate('Parenting', { section: tool.id });
                              } else {
                                (navigation as any).navigate(tool.route);
                              }
                            }
                          }}
                        >
                          <Text style={{ fontSize: 20 }}>{tool.icon}</Text>
                          <View style={{ flex: 1 }}>
                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                              <Text style={{ fontSize: 13, fontWeight: '700', color: '#111827' }}>
                                {tool.title}
                              </Text>
                              {tool.entries && tool.entries.length > 0 && (
                                <View style={{ backgroundColor: '#FEF3C7', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 999 }}>
                                  <Text style={{ fontSize: 10, fontWeight: '700', color: '#B45309' }}>
                                    {tool.entries.length} items
                                  </Text>
                                </View>
                              )}
                            </View>
                            <Text style={{ fontSize: 11, color: '#6B7280' }}>{tool.description}</Text>
                          </View>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </>
                );
              })()}

              {program.consultations && program.consultations.length > 0 && (
                <>
                  <Text style={[styles.sectionHeading, { marginTop: 18 }]}>
                    Video Consultations Pricing
                  </Text>
                  <View style={{ gap: 8 }}>
                    {(program.consultations || []).map((c, idx) => (
                      <View
                        key={idx}
                        style={{
                          flexDirection: 'row',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          backgroundColor: '#FFFBEB',
                          borderWidth: 1,
                          borderColor: '#FDE68A',
                          borderRadius: 12,
                          padding: 12,
                        }}
                      >
                        <Text style={{ fontSize: 12, fontWeight: '600', color: '#78350F', flex: 1, marginRight: 8 }}>
                          {c.title}
                        </Text>
                        <Text style={{ fontSize: 14, fontWeight: '800', color: '#B45309' }}>
                          ₹{c.price.toLocaleString('en-IN')}
                        </Text>
                      </View>
                    ))}
                  </View>
                </>
              )}

              {program.specializedRoute && (
                <TouchableOpacity
                  style={{
                    marginTop: 18,
                    backgroundColor: program.color,
                    borderRadius: 14,
                    paddingVertical: 14,
                    paddingHorizontal: 16,
                    alignItems: 'center',
                  }}
                  activeOpacity={0.85}
                  onPress={() => (navigation as any).navigate(program.specializedRoute)}
                >
                  <Text style={{ color: '#FFFFFF', fontWeight: '800', fontSize: 14 }}>
                    Open {program.title} Interactive Tools &amp; Registration →
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          )}

          {/* TAB 2: SYLLABUS / MODULES */}
          {activeTab === 'syllabus' && (
            <View style={styles.tabContent}>
              <Text style={styles.sectionHeading}>Curriculum & Step-by-Step Modules</Text>
              <Text style={styles.subtext}>
                Designed meticulously by experienced gynecologists and Ayurvedic scholars:
              </Text>

              {(program.modules || []).map((mod, index) => {
                const isExpanded = expandedModule === index;
                return (
                  <TouchableOpacity
                    key={index}
                    activeOpacity={0.9}
                    style={styles.moduleCard}
                    onPress={() => setExpandedModule(isExpanded ? null : index)}
                  >
                    <View style={styles.moduleHeader}>
                      <View style={styles.moduleTitleCol}>
                        <Text style={styles.moduleTitle}>{mod.title}</Text>
                        <Text style={styles.moduleHindiTitle}>{mod.hindiTitle}</Text>
                      </View>
                      {isExpanded ? (
                        <ChevronUp size={20} color="#4B5563" />
                      ) : (
                        <ChevronDown size={20} color="#4B5563" />
                      )}
                    </View>

                    {isExpanded && (
                      <View style={styles.moduleBody}>
                        <Text style={styles.moduleDescription}>{mod.description}</Text>
                        <View style={styles.moduleItemsList}>
                          {(mod.items || []).map((item, itemIdx) => (
                            <View key={itemIdx} style={styles.moduleItemRow}>
                              <Check size={15} color={program.color} />
                              <Text style={styles.moduleItemText}>{item}</Text>
                            </View>
                          ))}
                        </View>
                      </View>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          )}

          {/* TAB 3: PACKAGES & PRICING */}
          {activeTab === 'pricing' && (
            <View style={styles.tabContent}>
              <Text style={styles.sectionHeading}>Choose Your Package Scheme</Text>
              <Text style={styles.subtext}>
                Select the duration and support tier that fits your family's needs:
              </Text>

              {(program.tiers || []).map((tier) => {
                const isSelected = selectedTier.id === tier.id;
                return (
                  <TouchableOpacity
                    key={tier.id}
                    activeOpacity={0.9}
                    style={[
                      styles.tierCard,
                      isSelected && { borderColor: program.color, borderWidth: 2, backgroundColor: '#FAF5FF' },
                    ]}
                    onPress={() => setSelectedTier(tier)}
                  >
                    {tier.badge && (
                      <View style={[styles.tierBadge, { backgroundColor: program.color }]}>
                        <Text style={styles.tierBadgeText}>{tier.badge}</Text>
                      </View>
                    )}

                    <View style={styles.tierTopRow}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.tierName}>{tier.name}</Text>
                        <Text style={styles.tierTagline}>{tier.tagline}</Text>
                      </View>
                      <View style={styles.tierPriceCol}>
                        <Text style={styles.tierCalculatedPrice}>₹{tier.calculatedPrice}</Text>
                        <Text style={styles.tierOriginalPrice}>₹{tier.originalPrice}</Text>
                        <View style={styles.discountPill}>
                          <Text style={styles.discountPillText}>{tier.discountPercent}% OFF</Text>
                        </View>
                      </View>
                    </View>

                    <View style={styles.tierHighlightRow}>
                      <Clock size={14} color="#6B7280" />
                      <Text style={styles.tierHighlightText}>{tier.highlightText} ({tier.monthlyRate})</Text>
                    </View>

                    <View style={styles.tierDivider} />

                    <View style={styles.tierFeaturesList}>
                      {(tier.features || []).map((feat, featIdx) => (
                        <View key={featIdx} style={styles.tierFeatureRow}>
                          <CheckCircle2 size={16} color={program.color} />
                          <Text style={styles.tierFeatureText}>{feat}</Text>
                        </View>
                      ))}
                    </View>
                  </TouchableOpacity>
                );
              })}

              {/* Price Breakup right where the package is selected */}
              <View style={styles.billDetailsCard}>
                <View style={styles.billDetailsHeader}>
                  <Text style={styles.billDetailsTitle}>Price Breakup ({selectedTier.name})</Text>
                  <Text style={[styles.billDetailsToggle, { color: program.color }]}>
                    {selectedTier.durationDays ? `${selectedTier.durationDays} Days` : selectedTier.duration}
                  </Text>
                </View>

                <View style={styles.billBreakdownList}>
                  <View style={styles.billRow}>
                    <Text style={styles.billLabel}>Program Package Fee</Text>
                    <Text style={styles.billValue}>₹{tierBill.originalPrice}</Text>
                  </View>
                  {tierBill.discount > 0 && (
                    <View style={styles.billRow}>
                      <Text style={[styles.billLabel, { color: '#16A34A' }]}>Special Discount</Text>
                      <Text style={[styles.billValue, { color: '#16A34A' }]}>-₹{tierBill.discount}</Text>
                    </View>
                  )}
                  <View style={styles.billRow}>
                    <Text style={styles.billLabel}>Platform & Gateway Fee</Text>
                    <Text style={[styles.billValue, tierBill.platformFee === 0 ? { color: '#16A34A' } : undefined]}>
                      {tierBill.platformFee > 0 ? `+₹${tierBill.platformFee}` : 'FREE (₹0)'}
                    </Text>
                  </View>
                  <View style={styles.billRow}>
                    <Text style={styles.billLabel}>GST ({tierBill.gstPercent}%)</Text>
                    <Text style={styles.billValue}>
                      {tierBill.gstPercent > 0
                        ? tierBill.gstInclusive
                          ? `Included (₹${tierBill.gstAmount})`
                          : `+₹${tierBill.gstAmount}`
                        : '₹0 (Exempt)'}
                    </Text>
                  </View>
                </View>

                <View style={styles.billTotalRow}>
                  <Text style={styles.billTotalLabel}>Total Amount Payable</Text>
                  <Text style={[styles.billTotalValue, { color: program.color }]}>₹{tierBill.totalPayable}</Text>
                </View>

                {tierBill.discount > 0 && (
                  <View style={styles.savingsCalloutBox}>
                    <Text style={styles.savingsCalloutText}>
                      🎉 You are saving ₹{tierBill.discount} on this package today!
                    </Text>
                  </View>
                )}
              </View>

              {/* User Registration Details Card */}
              <View
                style={{
                  marginTop: 14,
                  backgroundColor: '#F9FAFB',
                  borderRadius: 16,
                  borderWidth: 1,
                  borderColor: '#E5E7EB',
                  padding: 14,
                  gap: 6,
                }}
              >
                <Text style={{ fontSize: 14, fontWeight: '800', color: '#111827' }}>
                  Your Details for This Program
                </Text>
                <Text style={{ fontSize: 12, color: '#4B5563' }}>
                  Name: {user?.name || 'Parent'} • Phone: {user?.phone || '—'}
                </Text>
                <Text style={{ fontSize: 12, color: '#6B7280' }}>
                  Stage: {program.stage} • Duration: {program.duration}
                </Text>
                {program.specializedRoute && (
                  <TouchableOpacity
                    style={{
                      marginTop: 6,
                      backgroundColor: '#EEF2FF',
                      borderWidth: 1,
                      borderColor: '#C7D2FE',
                      borderRadius: 10,
                      paddingVertical: 10,
                      alignItems: 'center',
                    }}
                    onPress={() => {
                      if (program.specializedRoute === 'Parenting') {
                        (navigation as any).navigate('Parenting', { section: 'registration' });
                      } else {
                        (navigation as any).navigate(program.specializedRoute);
                      }
                    }}
                  >
                    <Text style={{ fontSize: 12, fontWeight: '700', color: '#4338CA' }}>
                      Fill / Update {program.title} Registration Form →
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          )}

          {/* TAB 4: FAQS & FACULTY */}
          {activeTab === 'faqs' && (
            <View style={styles.tabContent}>
              <Text style={styles.sectionHeading}>Expert Doctors & Faculty</Text>
              <View style={styles.facultyGrid}>
                {(program.faculty || []).map((doc, idx) => (
                  <View key={idx} style={styles.facultyCard}>
                    <Award size={20} color={program.color} />
                    <Text style={styles.facultyName}>{doc.name}</Text>
                    <Text style={styles.facultyRole}>{doc.role}</Text>
                    <Text style={styles.facultyExp}>{doc.exp}</Text>
                  </View>
                ))}
              </View>

              <Text style={[styles.sectionHeading, { marginTop: 24 }]}>Frequently Asked Questions</Text>
              {dynamicCourseFaqs.map((faq, index) => {
                const isExpanded = expandedFaq === index;
                return (
                  <TouchableOpacity
                    key={faq.id || index}
                    activeOpacity={0.9}
                    style={styles.faqCard}
                    onPress={() => {
                      setExpandedFaq(isExpanded ? null : index);
                      if (!isExpanded && faq.id) trackFaqAsk(faq.id);
                    }}
                  >
                    <View style={styles.faqHeader}>
                      <Text style={styles.faqQuestion}>{faq.q}</Text>
                      {isExpanded ? (
                        <ChevronUp size={18} color="#6B7280" />
                      ) : (
                        <ChevronDown size={18} color="#6B7280" />
                      )}
                    </View>
                    {isExpanded && <Text style={styles.faqAnswer}>{faq.a}</Text>}
                  </TouchableOpacity>
                );
              })}

              {/* Course Reviews Section */}
              <Text style={[styles.sectionHeading, { marginTop: 28 }]}>
                Parent Reviews ({courseReviews.length})
              </Text>
              <View style={{ backgroundColor: '#FFFFFF', borderRadius: 16, padding: 14, borderWidth: 1, borderColor: '#E5E7EB', marginBottom: 14 }}>
                <Text style={{ fontSize: 13, fontWeight: '700', color: '#111827', marginBottom: 8 }}>
                  Write a Review for {program.title}
                </Text>
                <View style={{ flexDirection: 'row', gap: 6, marginBottom: 8 }}>
                  {[1, 2, 3, 4, 5].map((s) => (
                    <TouchableOpacity key={s} onPress={() => setReviewRating(s)}>
                      <Star size={20} color="#F59E0B" fill={s <= reviewRating ? '#F59E0B' : 'transparent'} />
                    </TouchableOpacity>
                  ))}
                </View>
                <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
                  <TextInput
                    style={{ flex: 1, backgroundColor: '#F9FAFB', borderRadius: 10, borderWidth: 1, borderColor: '#E5E7EB', paddingHorizontal: 10, paddingVertical: 8, fontSize: 13, color: '#111827' }}
                    placeholder="Share your experience with this course..."
                    placeholderTextColor="#9CA3AF"
                    value={reviewInput}
                    onChangeText={setReviewInput}
                  />
                  <TouchableOpacity
                    onPress={handlePostCourseReview}
                    disabled={isSubmittingReview || !reviewInput.trim()}
                    style={{
                      backgroundColor: program.color || '#BE123C',
                      paddingHorizontal: 14,
                      paddingVertical: 10,
                      borderRadius: 10,
                      opacity: isSubmittingReview || !reviewInput.trim() ? 0.6 : 1,
                    }}
                  >
                    <Text style={{ color: '#FFFFFF', fontWeight: '700', fontSize: 12 }}>
                      {isSubmittingReview ? 'Posting...' : 'Post'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
              {courseReviews.map((rev, idx) => (
                <View key={rev.id || idx} style={{ backgroundColor: '#FFFFFF', borderRadius: 14, padding: 14, borderWidth: 1, borderColor: '#F1F5F9', marginBottom: 10 }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
                    <Text style={{ fontWeight: '700', fontSize: 13, color: '#111827' }}>{rev.name}</Text>
                    <Text style={{ fontWeight: '700', fontSize: 12, color: '#D97706' }}>⭐ {rev.rating}.0</Text>
                  </View>
                  <Text style={{ fontSize: 13, color: '#4B5563', lineHeight: 18 }}>"{rev.text}"</Text>
                </View>
              ))}
            </View>
          )}

          {program.id === 'post_natal' && !isSubscribed && (
            <View
              style={{
                backgroundColor: '#FFFBEB',
                borderRadius: 18,
                padding: 16,
                marginTop: 14,
                borderWidth: 1,
                borderColor: '#FDE68A',
              }}
            >
              <Text style={{ fontSize: 15, fontWeight: '800', color: '#78350F', marginBottom: 4 }}>
                Post-Natal Details (Before Enrollment)
              </Text>
              <Text style={{ fontSize: 12, color: '#92400E', marginBottom: 12 }}>
                Share mother&apos;s delivery details so we can personalise recovery, Loi massage &amp; lactation guidance.
              </Text>
              <TextInput
                style={{
                  backgroundColor: '#FFFFFF',
                  borderWidth: 1,
                  borderColor: '#FCD34D',
                  borderRadius: 12,
                  paddingHorizontal: 12,
                  paddingVertical: 10,
                  fontSize: 14,
                  color: '#111827',
                  marginBottom: 10,
                }}
                placeholder="Mother's Name"
                placeholderTextColor="#9CA3AF"
                value={postNatalMotherName}
                onChangeText={setPostNatalMotherName}
              />
              <TouchableOpacity
                style={{
                  backgroundColor: '#FFFFFF',
                  borderWidth: 1,
                  borderColor: '#FCD34D',
                  borderRadius: 12,
                  paddingHorizontal: 12,
                  paddingVertical: 12,
                  marginBottom: 10,
                }}
                onPress={() => setShowPostNatalDatePicker(true)}
              >
                <Text style={{ fontSize: 14, color: postNatalDeliveryDate ? '#111827' : '#9CA3AF' }}>
                  {postNatalDeliveryDate || 'Select Delivery Date'}
                </Text>
              </TouchableOpacity>
              {showPostNatalDatePicker && (
                <View>
                  <DateTimePicker
                    value={postNatalPickerDate}
                    mode="date"
                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                    maximumDate={new Date()}
                    onChange={(_e, selected) => {
                      if (Platform.OS === 'android') setShowPostNatalDatePicker(false);
                      if (selected) {
                        setPostNatalPickerDate(selected);
                        const dd = String(selected.getDate()).padStart(2, '0');
                        const mm = String(selected.getMonth() + 1).padStart(2, '0');
                        setPostNatalDeliveryDate(`${dd}/${mm}/${selected.getFullYear()}`);
                      }
                    }}
                  />
                  {Platform.OS === 'ios' && (
                    <TouchableOpacity
                      onPress={() => setShowPostNatalDatePicker(false)}
                      style={{
                        alignSelf: 'flex-end',
                        backgroundColor: '#B45309',
                        paddingHorizontal: 14,
                        paddingVertical: 6,
                        borderRadius: 8,
                        marginBottom: 8,
                      }}
                    >
                      <Text style={{ color: '#FFFFFF', fontWeight: '700', fontSize: 12 }}>Done</Text>
                    </TouchableOpacity>
                  )}
                </View>
              )}
              <View style={{ flexDirection: 'row', gap: 10 }}>
                <TouchableOpacity
                  onPress={() => setPostNatalDeliveryType('normal')}
                  style={{
                    flex: 1,
                    paddingVertical: 10,
                    borderRadius: 12,
                    borderWidth: 1.5,
                    borderColor: postNatalDeliveryType === 'normal' ? '#B45309' : '#FDE68A',
                    backgroundColor: postNatalDeliveryType === 'normal' ? '#FEF3C7' : '#FFFFFF',
                    alignItems: 'center',
                  }}
                >
                  <Text style={{ fontSize: 13, fontWeight: '700', color: '#78350F' }}>
                    Normal Delivery
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => setPostNatalDeliveryType('c_section')}
                  style={{
                    flex: 1,
                    paddingVertical: 10,
                    borderRadius: 12,
                    borderWidth: 1.5,
                    borderColor: postNatalDeliveryType === 'c_section' ? '#B45309' : '#FDE68A',
                    backgroundColor: postNatalDeliveryType === 'c_section' ? '#FEF3C7' : '#FFFFFF',
                    alignItems: 'center',
                  }}
                >
                  <Text style={{ fontSize: 13, fontWeight: '700', color: '#78350F' }}>
                    C-Section Delivery
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {program.id === 'prodigy' && !isSubscribed && (
            <View
              style={{
                backgroundColor: '#F0F9FF',
                borderRadius: 18,
                padding: 16,
                marginTop: 14,
                borderWidth: 1,
                borderColor: '#BAE6FD',
              }}
            >
              <Text style={{ fontSize: 15, fontWeight: '800', color: '#0C4A6E', marginBottom: 4 }}>
                Prodigy Child Details (Before Enrollment)
              </Text>
              <Text style={{ fontSize: 12, color: '#0369A1', marginBottom: 12 }}>
                Share your child&apos;s name, age slab &amp; kit preference for personalised 0–36m activities.
              </Text>
              <TextInput
                style={{
                  backgroundColor: '#FFFFFF',
                  borderWidth: 1,
                  borderColor: '#7DD3FC',
                  borderRadius: 12,
                  paddingHorizontal: 12,
                  paddingVertical: 10,
                  fontSize: 14,
                  color: '#111827',
                  marginBottom: 10,
                }}
                placeholder="Child's Name"
                placeholderTextColor="#9CA3AF"
                value={prodigyChildName}
                onChangeText={setProdigyChildName}
              />
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
                {['0–6 months', '6–12 months', '12–18 months', '18–24 months', '24–36 months'].map((slab) => (
                  <TouchableOpacity
                    key={slab}
                    onPress={() => setProdigyAgeSlab(slab)}
                    style={{
                      paddingHorizontal: 10,
                      paddingVertical: 7,
                      borderRadius: 10,
                      borderWidth: 1.5,
                      borderColor: prodigyAgeSlab === slab ? '#0284C7' : '#BAE6FD',
                      backgroundColor: prodigyAgeSlab === slab ? '#E0F2FE' : '#FFFFFF',
                    }}
                  >
                    <Text style={{ fontSize: 12, fontWeight: '700', color: '#0C4A6E' }}>{slab}</Text>
                  </TouchableOpacity>
                ))}
              </View>
              <View style={{ flexDirection: 'row', gap: 10 }}>
                <TouchableOpacity
                  onPress={() => setProdigyKitOption('with_kit')}
                  style={{
                    flex: 1,
                    paddingVertical: 10,
                    borderRadius: 12,
                    borderWidth: 1.5,
                    borderColor: prodigyKitOption === 'with_kit' ? '#0284C7' : '#BAE6FD',
                    backgroundColor: prodigyKitOption === 'with_kit' ? '#E0F2FE' : '#FFFFFF',
                    alignItems: 'center',
                  }}
                >
                  <Text style={{ fontSize: 12.5, fontWeight: '700', color: '#0C4A6E' }}>With Activity Kit</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => setProdigyKitOption('without_kit')}
                  style={{
                    flex: 1,
                    paddingVertical: 10,
                    borderRadius: 12,
                    borderWidth: 1.5,
                    borderColor: prodigyKitOption === 'without_kit' ? '#0284C7' : '#BAE6FD',
                    backgroundColor: prodigyKitOption === 'without_kit' ? '#E0F2FE' : '#FFFFFF',
                    alignItems: 'center',
                  }}
                >
                  <Text style={{ fontSize: 12.5, fontWeight: '700', color: '#0C4A6E' }}>Without Kit</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          <View style={{ height: 120 }} />
        </View>
      </ScrollView>

      {/* Persistent Bottom Enrollment Bar */}
      <View style={[styles.bottomBar, { paddingBottom: Math.max(insets.bottom, 14) }]}>
        <View style={styles.bottomPriceCol}>
          <Text style={styles.bottomPriceLabel}>
            {isSubscribed ? 'Active Plan' : `${selectedTier.name}`}
          </Text>
          <View style={styles.priceRow}>
            <Text style={[styles.bottomPriceValue, { color: program.color }]}>
              {isSubscribed ? 'UNLOCKED' : `₹${tierBill.totalPayable}`}
            </Text>
            {!isSubscribed && (
              <Text style={styles.bottomOriginalPrice}>₹{selectedTier.originalPrice}</Text>
            )}
          </View>
        </View>

        <TouchableOpacity
          style={[
            styles.enrollButton,
            { backgroundColor: isSubscribed ? '#16A34A' : program.color, opacity: savingPostNatal ? 0.7 : 1 },
          ]}
          disabled={savingPostNatal}
          onPress={handleEnrollPress}
        >
          <Text style={styles.enrollButtonText}>
            {isSubscribed ? 'Access Modules →' : 'Enroll Now with Razorpay'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* BLINKIT-GRADE RAZORPAY CHECKOUT & AUTHORIZATION MODAL */}
      <Modal 
        visible={showPaymentModal} 
        transparent 
        animationType="slide"
        onRequestClose={() => {
          if (paymentStep !== 'authorizing') {
            setShowPaymentModal(false);
          }
        }}
      >
        <View style={styles.modalBackdrop}>
          {paymentStep === 'options' && (
            <KeyboardAvoidingView 
              behavior={Platform.OS === 'ios' ? 'padding' : undefined}
              style={styles.modalSheetContainer}
            >
              <View style={styles.modalSheet}>
                {/* Drag Handle */}
                <View style={styles.sheetHandle} />

                {/* Header with Razorpay Trust & Security */}
                <View style={styles.modalHeader}>
                  <View style={{ flex: 1 }}>
                    <View style={styles.trustBadgeRow}>
                      <RazorpayBadge />
                      <View style={styles.sslBadge}>
                        <Lock size={11} color="#059669" />
                        <Text style={styles.sslBadgeText}>256-Bit SSL</Text>
                      </View>
                    </View>
                    <Text style={styles.modalTitle}>Checkout & Enrollment</Text>
                    <Text style={styles.modalSubtitle}>{program.title} • {selectedTier.name}</Text>
                  </View>
                  <TouchableOpacity onPress={() => setShowPaymentModal(false)} style={styles.closeModalBtn}>
                    <Text style={styles.closeModalText}>✕</Text>
                  </TouchableOpacity>
                </View>

                <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: Dimensions.get('window').height * 0.72 }}>
                  {/* Package Price Summary Card */}
                  <View style={styles.checkoutSummaryCard}>
                    <View style={styles.summaryTopRow}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.summaryPlanName}>{selectedTier.name} Package</Text>
                        <Text style={styles.summaryPlanDuration}>
                          ⏱ {selectedTier.durationDays ? `${selectedTier.durationDays} Days` : selectedTier.duration} Full Access
                        </Text>
                      </View>
                      <View style={{ alignItems: 'flex-end' }}>
                        <Text style={[styles.summaryPayablePrice, { color: program.color }]}>₹{tierBill.totalPayable}</Text>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 }}>
                          <Text style={styles.summaryOriginalPrice}>₹{selectedTier.originalPrice}</Text>
                          <View style={styles.summaryDiscountBadge}>
                            <Text style={styles.summaryDiscountText}>{selectedTier.discountPercent}% OFF</Text>
                          </View>
                        </View>
                      </View>
                    </View>
                  </View>

                  {/* Payment Method Selector Tabs */}
                  <Text style={styles.methodSelectorHeading}>Select Payment Method</Text>
                  <View style={styles.paymentMethodsRow}>
                    <TouchableOpacity
                      style={[
                        styles.paymentMethodOption,
                        selectedPaymentMethod === 'upi' && { borderColor: program.color, backgroundColor: '#FAF5FF' },
                      ]}
                      onPress={() => setSelectedPaymentMethod('upi')}
                    >
                      <Text style={styles.methodIcon}>⚡</Text>
                      <Text style={[styles.methodName, selectedPaymentMethod === 'upi' && { color: program.color }]}>UPI / Apps</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[
                        styles.paymentMethodOption,
                        selectedPaymentMethod === 'card' && { borderColor: program.color, backgroundColor: '#FAF5FF' },
                      ]}
                      onPress={() => setSelectedPaymentMethod('card')}
                    >
                      <CreditCard size={18} color={selectedPaymentMethod === 'card' ? program.color : '#4B5563'} />
                      <Text style={[styles.methodName, selectedPaymentMethod === 'card' && { color: program.color }]}>Cards</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[
                        styles.paymentMethodOption,
                        selectedPaymentMethod === 'netbanking' && { borderColor: program.color, backgroundColor: '#FAF5FF' },
                      ]}
                      onPress={() => setSelectedPaymentMethod('netbanking')}
                    >
                      <Lock size={18} color={selectedPaymentMethod === 'netbanking' ? program.color : '#4B5563'} />
                      <Text style={[styles.methodName, selectedPaymentMethod === 'netbanking' && { color: program.color }]}>NetBanking</Text>
                    </TouchableOpacity>
                  </View>

                  {/* TAB 1: UPI 1-CLICK & VPA OPTIONS */}
                  {selectedPaymentMethod === 'upi' && (
                    <View style={styles.methodContentBox}>
                      <Text style={styles.subMethodHeading}>Instant 1-Click Pay</Text>
                      <View style={styles.upiAppsGrid}>
                        {[
                          { id: 'gpay', name: 'Google Pay', sub: 'Instant', renderIcon: () => <GooglePayIcon size={34} /> },
                          { id: 'phonepe', name: 'PhonePe', sub: 'Instant', renderIcon: () => <PhonePeIcon size={34} /> },
                          { id: 'paytm', name: 'Paytm UPI', sub: 'Instant', renderIcon: () => <PaytmIcon size={34} /> },
                          { id: 'cred', name: 'CRED UPI', sub: 'Cashback', renderIcon: () => <CredIcon size={34} /> },
                        ].map((app) => {
                          const isAppActive = selectedUpiApp === app.id;
                          return (
                            <TouchableOpacity
                              key={app.id}
                              style={[styles.upiAppTile, isAppActive && styles.upiAppTileActive]}
                              onPress={() => setSelectedUpiApp(app.id as any)}
                              activeOpacity={0.85}
                            >
                              <View style={{ marginBottom: 6 }}>{app.renderIcon()}</View>
                              <Text style={styles.upiAppName}>{app.name}</Text>
                              <Text style={styles.upiAppSub}>{app.sub}</Text>
                              {isAppActive && (
                                <View style={styles.activeCheckPill}>
                                  <Check size={10} color="#FFFFFF" />
                                </View>
                              )}
                            </TouchableOpacity>
                          );
                        })}
                      </View>

                      {/* Pay via other UPI ID */}
                      <View style={styles.vpaDividerRow}>
                        <View style={styles.dividerLine} />
                        <Text style={styles.dividerText}>OR PAY VIA UPI ID</Text>
                        <View style={styles.dividerLine} />
                      </View>

                      <View style={styles.vpaInputWrap}>
                        <TextInput
                          style={styles.vpaTextInput}
                          placeholder="e.g. mobile@paytm or name@okhdfcbank"
                          placeholderTextColor="#94A3B8"
                          value={upiId}
                          onChangeText={(txt) => {
                            setUpiId(txt);
                            setIsUpiVerified(false);
                            setSelectedUpiApp('vpa');
                          }}
                          autoCapitalize="none"
                        />
                        <TouchableOpacity
                          style={[styles.vpaVerifyBtn, isUpiVerified && styles.vpaVerifyBtnSuccess]}
                          onPress={verifyCustomUpi}
                          disabled={isVerifyingUpi}
                        >
                          {isVerifyingUpi ? (
                            <ActivityIndicator size="small" color="#FFFFFF" />
                          ) : (
                            <Text style={styles.vpaVerifyBtnText}>
                              {isUpiVerified ? '✓ Verified' : 'Verify'}
                            </Text>
                          )}
                        </TouchableOpacity>
                      </View>

                      {/* Quick Suffix Chips */}
                      <View style={styles.vpaChipsRow}>
                        {['@okhdfcbank', '@okaxis', '@ybl', '@paytm', '@ibl'].map((suf) => (
                          <TouchableOpacity
                            key={suf}
                            style={styles.vpaChip}
                            onPress={() => appendUpiSuffix(suf)}
                          >
                            <Text style={styles.vpaChipText}>{suf}</Text>
                          </TouchableOpacity>
                        ))}
                      </View>
                    </View>
                  )}

                  {/* TAB 2: CREDIT / DEBIT CARDS (PCI-DSS Razorpay Native Sheet) */}
                  {selectedPaymentMethod === 'card' && (
                    <View style={styles.methodContentBox}>
                      <Text style={styles.subMethodHeading}>Credit / Debit Cards</Text>
                      <View style={{ backgroundColor: '#F8FAFC', borderRadius: 12, padding: 14, borderWidth: 1, borderColor: '#E2E8F0' }}>
                        <Text style={{ fontSize: 13, fontWeight: '700', color: '#0F172A', marginBottom: 4 }}>
                          PCI-DSS Encrypted Card Checkout
                        </Text>
                        <Text style={{ fontSize: 12, color: '#475569', lineHeight: 18 }}>
                          Tap Pay below to enter your card details securely inside Razorpay&apos;s official encrypted payment sheet.
                        </Text>
                        <Text style={[styles.acceptedCardsText, { marginTop: 10 }]}>
                          💳 Accepts Visa, MasterCard, RuPay, Amex
                        </Text>
                      </View>
                    </View>
                  )}

                  {/* TAB 3: NETBANKING */}
                  {selectedPaymentMethod === 'netbanking' && (
                    <View style={styles.methodContentBox}>
                      <Text style={styles.subMethodHeading}>Popular Banks</Text>
                      <View style={styles.banksGrid}>
                        {[
                          { id: 'HDFC', name: 'HDFC Bank' },
                          { id: 'SBI', name: 'State Bank of India' },
                          { id: 'ICICI', name: 'ICICI Bank' },
                          { id: 'AXIS', name: 'Axis Bank' },
                          { id: 'KOTAK', name: 'Kotak Mahindra' },
                          { id: 'OTHER', name: 'All Other Banks' },
                        ].map((b) => (
                          <TouchableOpacity
                            key={b.id}
                            style={[styles.bankTile, selectedBank === b.id && styles.bankTileActive]}
                            onPress={() => setSelectedBank(b.id)}
                          >
                            <Text style={[styles.bankTileText, selectedBank === b.id && styles.bankTileTextActive]}>
                              {b.name}
                            </Text>
                          </TouchableOpacity>
                        ))}
                      </View>
                    </View>
                  )}

                  {/* Blinkit-Style Transparent Bill Breakdown */}
                  <TouchableOpacity 
                    style={styles.billDetailsCard}
                    activeOpacity={0.88}
                    onPress={() => setShowBillDetails(!showBillDetails)}
                  >
                    <View style={styles.billDetailsHeader}>
                      <Text style={styles.billDetailsTitle}>Detailed Bill Summary</Text>
                      <Text style={styles.billDetailsToggle}>{showBillDetails ? '▲ Hide' : '▼ View Breakdown'}</Text>
                    </View>

                    {showBillDetails && (
                      <View style={styles.billBreakdownList}>
                        <View style={styles.billRow}>
                          <Text style={styles.billLabel}>Program Package Fee</Text>
                          <Text style={styles.billValue}>₹{tierBill.originalPrice}</Text>
                        </View>
                        {tierBill.discount > 0 && (
                          <View style={styles.billRow}>
                            <Text style={[styles.billLabel, { color: '#16A34A' }]}>Special Discount</Text>
                            <Text style={[styles.billValue, { color: '#16A34A' }]}>-₹{tierBill.discount}</Text>
                          </View>
                        )}
                        <View style={styles.billRow}>
                          <Text style={styles.billLabel}>Payment Gateway & Platform Fee</Text>
                          <Text style={[styles.billValue, tierBill.platformFee === 0 ? { color: '#16A34A' } : undefined]}>
                            {tierBill.platformFee > 0 ? `+₹${tierBill.platformFee}` : 'FREE (₹0)'}
                          </Text>
                        </View>
                        <View style={styles.billRow}>
                          <Text style={styles.billLabel}>
                            GST ({tierBill.gstPercent}%)
                          </Text>
                          <Text style={styles.billValue}>
                            {tierBill.gstPercent > 0
                              ? tierBill.gstInclusive
                                ? `Included (₹${tierBill.gstAmount})`
                                : `+₹${tierBill.gstAmount}`
                              : '₹0 (Exempt)'}
                          </Text>
                        </View>
                      </View>
                    )}

                    <View style={styles.billTotalRow}>
                      <Text style={styles.billTotalLabel}>Total Amount Payable</Text>
                      <Text style={[styles.billTotalValue, { color: program.color }]}>₹{tierBill.totalPayable}</Text>
                    </View>

                    {tierBill.discount > 0 && (
                      <View style={styles.savingsCalloutBox}>
                        <Text style={styles.savingsCalloutText}>
                          🎉 You are saving ₹{tierBill.discount} on this package today!
                        </Text>
                      </View>
                    )}
                  </TouchableOpacity>

                  <View style={styles.securityRow}>
                    <ShieldCheck size={16} color="#16A34A" />
                    <Text style={styles.securityText}>
                      Secured by Razorpay • 100% Refund Guarantee within 7 days
                    </Text>
                  </View>
                </ScrollView>

                {/* Direct Razorpay Checkout Action Button */}
                <TouchableOpacity
                  style={[styles.payNowButton, { backgroundColor: '#0C2340' }]}
                  onPress={processPayment}
                  activeOpacity={0.88}
                >
                  <Lock size={16} color="#FFFFFF" style={{ marginRight: 8 }} />
                  <Text style={styles.payNowButtonText}>
                    Pay ₹{tierBill.totalPayable} via Razorpay
                  </Text>
                </TouchableOpacity>
              </View>
            </KeyboardAvoidingView>
          )}

          {/* STEP 2: BLINKIT LIVE BANK AUTHORIZATION OVERLAY */}
          {paymentStep === 'authorizing' && (
            <View style={styles.authModalCard}>
              <View style={styles.authPulsingShield}>
                <ShieldCheck size={48} color="#059669" />
              </View>

              <Text style={styles.authTitle}>Authorizing with Bank...</Text>
              <Text style={styles.authSubtitle}>
                Connecting to Razorpay & your {selectedPaymentMethod === 'upi' ? (selectedUpiApp === 'vpa' ? 'UPI App' : selectedUpiApp.toUpperCase()) : selectedPaymentMethod.toUpperCase()} provider.
              </Text>

              {/* Live Step Progress */}
              <View style={styles.authStepsBox}>
                <View style={styles.authStepRow}>
                  <View style={[styles.stepDot, authStep >= 1 && styles.stepDotActive]}>
                    <Text style={styles.stepDotText}>✓</Text>
                  </View>
                  <Text style={[styles.stepText, authStep >= 1 && styles.stepTextActive]}>
                    Secure Order Created with Razorpay
                  </Text>
                </View>

                <View style={styles.stepConnectorLine} />

                <View style={styles.authStepRow}>
                  <View style={[styles.stepDot, authStep >= 2 && styles.stepDotActive]}>
                    {authStep === 2 ? (
                      <ActivityIndicator size="small" color="#FFFFFF" />
                    ) : authStep > 2 ? (
                      <Text style={styles.stepDotText}>✓</Text>
                    ) : (
                      <Text style={styles.stepDotText}>2</Text>
                    )}
                  </View>
                  <Text style={[styles.stepText, authStep >= 2 && styles.stepTextActive]}>
                    Waiting for Bank & UPI Gateway Authorization...
                  </Text>
                </View>

                <View style={styles.stepConnectorLine} />

                <View style={styles.authStepRow}>
                  <View style={[styles.stepDot, authStep >= 3 && styles.stepDotActive]}>
                    {authStep === 3 ? (
                      <ActivityIndicator size="small" color="#FFFFFF" />
                    ) : (
                      <Text style={styles.stepDotText}>3</Text>
                    )}
                  </View>
                  <Text style={[styles.stepText, authStep >= 3 && styles.stepTextActive]}>
                    Verifying Digital Signature & Unlocking Program
                  </Text>
                </View>
              </View>

              <View style={styles.authWarningBox}>
                <Text style={styles.authWarningText}>
                  🔒 Please do not press back or close the app while the bank transaction completes.
                </Text>
              </View>
            </View>
          )}

          {/* STEP 3: CELEBRATION SUCCESS & IN-COURSE UNLOCK */}
          {paymentStep === 'success' && (
            <View style={styles.successCard}>
              <View style={[styles.successIconBadge, { backgroundColor: '#DCFCE7' }]}>
                <CheckCircle2 size={54} color="#16A34A" />
              </View>

              <Text style={styles.successTitle}>Payment Successful! 🎉</Text>
              <Text style={styles.successDesc}>
                Welcome to <Text style={{ fontWeight: '700', color: '#1E1B4B' }}>{program.title}</Text>! All syllabus modules, pediatric sessions, and trackers have been unlocked for your account.
              </Text>

              {/* Digital Payment Receipt Card */}
              <View style={styles.receiptCard}>
                <View style={styles.receiptRow}>
                  <Text style={styles.receiptLabel}>Transaction ID</Text>
                  <Text style={styles.receiptValue}>{paymentReceipt?.paymentId || 'pay_verified'}</Text>
                </View>
                <View style={styles.receiptRow}>
                  <Text style={styles.receiptLabel}>Order ID</Text>
                  <Text style={styles.receiptValue}>{paymentReceipt?.orderId ? paymentReceipt.orderId.slice(-10).toUpperCase() : 'ASTROBABY'}</Text>
                </View>
                <View style={styles.receiptRow}>
                  <Text style={styles.receiptLabel}>Amount Paid</Text>
                  <Text style={[styles.receiptValue, { color: '#059669', fontWeight: '800' }]}>₹{paymentReceipt?.amount || selectedTier.calculatedPrice}</Text>
                </View>
                <View style={styles.receiptRow}>
                  <Text style={styles.receiptLabel}>Validity</Text>
                  <Text style={styles.receiptValue}>{selectedTier.duration}</Text>
                </View>
                <View style={[styles.receiptRow, { borderBottomWidth: 0, paddingBottom: 0 }]}>
                  <Text style={styles.receiptLabel}>Status</Text>
                  <Text style={[styles.receiptValue, { color: '#16A34A', fontWeight: '800' }]}>VERIFIED & ACTIVE ✓</Text>
                </View>
              </View>

              {/* DIRECT IN-COURSE SYLLABUS UNLOCK CTA */}
              <TouchableOpacity
                style={[styles.successContinueBtn, { backgroundColor: program.color }]}
                onPress={handleSuccessDone}
                activeOpacity={0.88}
              >
                <Text style={styles.successContinueText}>Start Course Syllabus Now →</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </Modal>

      {/* DYNAMIC TOOL DETAILS MODAL */}
      <Modal
        visible={Boolean(selectedToolDetail)}
        transparent
        animationType="slide"
        onRequestClose={() => setSelectedToolDetail(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheetContainer}>
            <View style={[styles.modalSheet, { paddingBottom: 24 }]}>
              <View style={styles.modalHeader}>
                <View style={{ flex: 1, paddingRight: 12 }}>
                  <Text style={styles.modalTitle}>
                    {selectedToolDetail?.icon} {selectedToolDetail?.title}
                  </Text>
                  <Text style={styles.modalSubtitle}>{selectedToolDetail?.description}</Text>
                </View>
                <TouchableOpacity
                  onPress={() => setSelectedToolDetail(null)}
                  style={styles.closeModalBtn}
                >
                  <Text style={styles.closeModalText}>✕</Text>
                </TouchableOpacity>
              </View>

              <ScrollView style={{ maxHeight: 360, paddingHorizontal: 16 }}>
                {(selectedToolDetail?.entries || []).map((entry: any, idx: number) => (
                  <View
                    key={entry.id || idx}
                    style={{
                      backgroundColor: '#F9FAFB',
                      borderWidth: 1,
                      borderColor: entry.isFeatured ? '#F59E0B' : '#E5E7EB',
                      borderRadius: 12,
                      padding: 12,
                      marginBottom: 10,
                    }}
                  >
                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
                      <Text style={{ fontSize: 14, fontWeight: '700', color: '#111827', flex: 1 }}>
                        {entry.title}
                      </Text>
                      {entry.isFeatured && (
                        <View style={{ backgroundColor: '#FEF3C7', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 999 }}>
                          <Text style={{ fontSize: 10, fontWeight: '700', color: '#B45309' }}>Featured</Text>
                        </View>
                      )}
                    </View>
                    {entry.subtitle ? (
                      <Text style={{ fontSize: 11, fontWeight: '600', color: '#6D28D9', marginBottom: 4 }}>
                        {entry.subtitle}
                      </Text>
                    ) : null}
                    {entry.details ? (
                      <Text style={{ fontSize: 12, color: '#4B5563', lineHeight: 18 }}>
                        {entry.details}
                      </Text>
                    ) : null}
                  </View>
                ))}
              </ScrollView>

              {selectedToolDetail?.route && (
                <View style={{ paddingHorizontal: 16, paddingTop: 8 }}>
                  <TouchableOpacity
                    style={[styles.successContinueBtn, { backgroundColor: program.color }]}
                    onPress={() => {
                      const routeName = selectedToolDetail.route;
                      const toolId = selectedToolDetail.id;
                      setSelectedToolDetail(null);
                      if (routeName === 'Parenting') {
                        (navigation as any).navigate('Parenting', { section: toolId });
                      } else {
                        (navigation as any).navigate(routeName);
                      }
                    }}
                    activeOpacity={0.88}
                  >
                    <Text style={styles.successContinueText}>Open Interactive Tool →</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  heroContainer: {
    position: 'relative',
    width: '100%',
    height: 250,
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  heroOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0, 0, 0, 0.22)',
    zIndex: 2,
  },
  heroHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    zIndex: 10,
  },
  iconCircleButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 12,
    elevation: 4,
  },
  statusPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  statusPillText: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  contentContainer: {
    position: 'relative',
    zIndex: 20,
    elevation: 10,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    marginTop: -28,
    paddingHorizontal: 20,
    paddingTop: 22,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  ratingNumber: {
    fontSize: 13,
    fontWeight: '800',
    color: '#92400E',
    marginLeft: 4,
  },
  reviewsCount: {
    fontSize: 12,
    color: '#78350F',
    marginLeft: 4,
  },
  enrolledBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  enrolledText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#4B5563',
    marginLeft: 5,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: '#1E1B4B',
    marginBottom: 2,
  },
  hindiTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
    marginBottom: 16,
  },
  statsCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#F8FAFC',
    borderRadius: 18,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 20,
  },
  statCol: {
    alignItems: 'center',
    flex: 1,
  },
  statDivider: {
    width: 1,
    height: '80%',
    backgroundColor: '#E2E8F0',
    alignSelf: 'center',
  },
  statLabel: {
    fontSize: 11,
    color: '#6B7280',
    marginTop: 4,
  },
  statValue: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1E1B4B',
    marginTop: 2,
  },
  tabsContainer: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    marginBottom: 16,
  },
  tabButton: {
    paddingVertical: 12,
    marginRight: 20,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTabButton: {
    borderBottomColor: '#EC4899',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
  },
  activeTabText: {
    color: '#EC4899',
    fontWeight: '800',
  },
  tabContent: {
    paddingTop: 8,
  },
  sectionHeading: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1E1B4B',
    marginBottom: 8,
  },
  subtext: {
    fontSize: 13,
    color: '#6B7280',
    lineHeight: 18,
    marginBottom: 16,
  },
  bodyText: {
    fontSize: 14,
    color: '#4B5563',
    lineHeight: 22,
    marginBottom: 16,
  },
  whoForCard: {
    backgroundColor: '#FAF5FF',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E9D5FF',
    marginBottom: 20,
  },
  whoForHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  whoForTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1E1B4B',
    marginLeft: 6,
  },
  whoForText: {
    fontSize: 13,
    color: '#4B5563',
    lineHeight: 19,
  },
  deliverablesList: {
    marginBottom: 20,
  },
  deliverableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  deliverableText: {
    fontSize: 13,
    color: '#374151',
    marginLeft: 10,
    flex: 1,
  },
  unlockedModulesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  unlockedModuleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0FDF4',
    borderWidth: 1,
    borderColor: '#BBF7D0',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
  },
  unlockedModuleName: {
    fontSize: 12,
    fontWeight: '600',
    color: '#15803D',
    marginLeft: 5,
  },
  moduleCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 16,
    marginBottom: 12,
  },
  moduleHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  moduleTitleCol: {
    flex: 1,
    marginRight: 10,
  },
  moduleTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1E1B4B',
  },
  moduleHindiTitle: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  moduleBody: {
    marginTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    paddingTop: 10,
  },
  moduleDescription: {
    fontSize: 13,
    color: '#4B5563',
    lineHeight: 18,
    marginBottom: 10,
  },
  moduleItemsList: {
    gap: 6,
  },
  moduleItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  moduleItemText: {
    fontSize: 12,
    color: '#374151',
    marginLeft: 8,
  },
  tierCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    padding: 18,
    marginBottom: 16,
    position: 'relative',
  },
  tierBadge: {
    position: 'absolute',
    top: -12,
    left: 16,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 10,
  },
  tierBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  tierTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginTop: 4,
  },
  tierName: {
    fontSize: 17,
    fontWeight: '800',
    color: '#1E1B4B',
  },
  tierTagline: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  tierPriceCol: {
    alignItems: 'flex-end',
  },
  tierCalculatedPrice: {
    fontSize: 22,
    fontWeight: '800',
    color: '#1E1B4B',
  },
  tierOriginalPrice: {
    fontSize: 13,
    color: '#9CA3AF',
    textDecorationLine: 'line-through',
  },
  discountPill: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    marginTop: 2,
  },
  discountPillText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#15803D',
  },
  tierHighlightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    marginTop: 10,
  },
  tierHighlightText: {
    fontSize: 12,
    color: '#4B5563',
    marginLeft: 6,
    fontWeight: '500',
  },
  tierDivider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginVertical: 12,
  },
  tierFeaturesList: {
    gap: 8,
  },
  tierFeatureRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  tierFeatureText: {
    fontSize: 12,
    color: '#374151',
    marginLeft: 8,
    flex: 1,
    lineHeight: 18,
  },
  facultyGrid: {
    gap: 10,
  },
  facultyCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  facultyName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1E1B4B',
    marginTop: 4,
  },
  facultyRole: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  facultyExp: {
    fontSize: 11,
    fontWeight: '600',
    color: '#16A34A',
    marginTop: 4,
  },
  faqCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 14,
    marginBottom: 8,
  },
  faqHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  faqQuestion: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1E1B4B',
    flex: 1,
    marginRight: 8,
  },
  faqAnswer: {
    fontSize: 13,
    color: '#4B5563',
    lineHeight: 19,
    marginTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    paddingTop: 8,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 8,
  },
  bottomPriceCol: {
    flex: 1,
  },
  bottomPriceLabel: {
    fontSize: 11,
    color: '#6B7280',
    fontWeight: '600',
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  bottomPriceValue: {
    fontSize: 22,
    fontWeight: '800',
    marginRight: 6,
  },
  bottomOriginalPrice: {
    fontSize: 13,
    color: '#9CA3AF',
    textDecorationLine: 'line-through',
  },
  enrollButton: {
    paddingHorizontal: 20,
    paddingVertical: 13,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  enrollButtonText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#1E1B4B',
  },
  modalSubtitle: {
    fontSize: 13,
    color: '#6B7280',
    marginTop: 2,
  },
  closeModalBtn: {
    padding: 6,
  },
  closeModalText: {
    fontSize: 18,
    color: '#9CA3AF',
    fontWeight: '600',
  },
  checkoutSummaryCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 16,
    gap: 8,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  summaryLabel: {
    fontSize: 13,
    color: '#6B7280',
  },
  summaryValue: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1E1B4B',
  },
  summaryTotalLabel: {
    fontSize: 15,
    fontWeight: '800',
    color: '#1E1B4B',
  },
  summaryTotalValue: {
    fontSize: 20,
    fontWeight: '800',
  },
  methodSelectorHeading: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1E1B4B',
    marginBottom: 10,
  },
  paymentMethodsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16,
  },
  paymentMethodOption: {
    flex: 1,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  methodIcon: {
    fontSize: 18,
  },
  methodName: {
    fontSize: 12,
    fontWeight: '700',
    color: '#374151',
    marginTop: 4,
  },
  securityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  securityText: {
    fontSize: 11,
    color: '#6B7280',
    marginLeft: 6,
  },
  payNowButton: {
    borderRadius: 16,
    paddingVertical: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  payNowButtonText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  modalSheetContainer: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheetHandle: {
    width: 44,
    height: 4,
    backgroundColor: '#CBD5E1',
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 12,
  },
  trustBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  razorpayLogoBadge: {
    backgroundColor: '#02042B',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  razorpayLogoText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
  },
  sslBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  sslBadgeText: {
    color: '#059669',
    fontSize: 10,
    fontWeight: '700',
  },
  summaryTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryPlanName: {
    fontSize: 15,
    fontWeight: '800',
    color: '#1E1B4B',
  },
  summaryPlanDuration: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
    fontWeight: '600',
  },
  summaryPayablePrice: {
    fontSize: 20,
    fontWeight: '900',
  },
  summaryOriginalPrice: {
    fontSize: 13,
    color: '#94A3B8',
    textDecorationLine: 'line-through',
  },
  summaryDiscountBadge: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 4,
  },
  summaryDiscountText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#16A34A',
  },
  methodContentBox: {
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    padding: 14,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  subMethodHeading: {
    fontSize: 12,
    fontWeight: '800',
    color: '#64748B',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 10,
  },
  upiAppsGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  upiAppTile: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 4,
    alignItems: 'center',
    position: 'relative',
  },
  upiAppTileActive: {
    borderColor: '#2563EB',
    backgroundColor: '#EFF6FF',
  },
  upiAppIcon: {
    fontSize: 18,
    marginBottom: 2,
  },
  upiAppName: {
    fontSize: 11,
    fontWeight: '700',
    color: '#1E1B4B',
    textAlign: 'center',
  },
  upiAppSub: {
    fontSize: 9.5,
    color: '#64748B',
    marginTop: 1,
  },
  activeCheckPill: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#2563EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  vpaDividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 12,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#E2E8F0',
  },
  dividerText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#94A3B8',
    marginHorizontal: 8,
  },
  vpaInputWrap: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  vpaTextInput: {
    flex: 1,
    height: 44,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingHorizontal: 12,
    fontSize: 13,
    color: '#1E1B4B',
  },
  vpaVerifyBtn: {
    backgroundColor: '#2563EB',
    paddingHorizontal: 14,
    height: 44,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  vpaVerifyBtnSuccess: {
    backgroundColor: '#16A34A',
  },
  vpaVerifyBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  vpaChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 10,
  },
  vpaChip: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  vpaChipText: {
    fontSize: 11,
    color: '#475569',
    fontWeight: '600',
  },
  cardInput: {
    height: 44,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingHorizontal: 12,
    fontSize: 13,
    color: '#1E1B4B',
  },
  acceptedCardsText: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 8,
    fontWeight: '500',
  },
  banksGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  bankTile: {
    width: '48%',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 8,
    alignItems: 'center',
  },
  bankTileActive: {
    borderColor: '#2563EB',
    backgroundColor: '#EFF6FF',
  },
  bankTileText: {
    fontSize: 12,
    color: '#334155',
    fontWeight: '600',
    textAlign: 'center',
  },
  bankTileTextActive: {
    color: '#1D4ED8',
    fontWeight: '800',
  },
  billDetailsCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 16,
    padding: 14,
    marginBottom: 14,
  },
  billDetailsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  billDetailsTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#1E1B4B',
  },
  billDetailsToggle: {
    fontSize: 11,
    fontWeight: '700',
    color: '#2563EB',
  },
  billBreakdownList: {
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    marginTop: 10,
    paddingTop: 10,
    gap: 8,
  },
  billRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  billLabel: {
    fontSize: 12,
    color: '#64748B',
  },
  billValue: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1E1B4B',
  },
  billTotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    marginTop: 10,
    paddingTop: 10,
  },
  billTotalLabel: {
    fontSize: 14,
    fontWeight: '800',
    color: '#1E1B4B',
  },
  billTotalValue: {
    fontSize: 18,
    fontWeight: '900',
  },
  savingsCalloutBox: {
    backgroundColor: '#DCFCE7',
    borderRadius: 8,
    padding: 8,
    marginTop: 10,
    alignItems: 'center',
  },
  savingsCalloutText: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#15803D',
  },
  authModalCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    borderRadius: 24,
    padding: 26,
    alignItems: 'center',
    marginBottom: 'auto',
    marginTop: 'auto',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
  },
  authPulsingShield: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: '#ECFDF5',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  authTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#1E1B4B',
    textAlign: 'center',
    marginBottom: 6,
  },
  authSubtitle: {
    fontSize: 13,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 20,
  },
  authStepsBox: {
    width: '100%',
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  authStepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  stepDot: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#CBD5E1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepDotActive: {
    backgroundColor: '#16A34A',
  },
  stepDotText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
  stepText: {
    fontSize: 12,
    color: '#64748B',
    flex: 1,
  },
  stepTextActive: {
    color: '#1E1B4B',
    fontWeight: '700',
  },
  stepConnectorLine: {
    width: 2,
    height: 16,
    backgroundColor: '#E2E8F0',
    marginLeft: 10,
    marginVertical: 2,
  },
  authWarningBox: {
    backgroundColor: '#FEF3C7',
    borderRadius: 10,
    padding: 10,
    width: '100%',
  },
  authWarningText: {
    fontSize: 11,
    color: '#92400E',
    textAlign: 'center',
    fontWeight: '600',
  },
  receiptCard: {
    width: '100%',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 16,
    padding: 14,
    marginBottom: 20,
  },
  receiptRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  receiptLabel: {
    fontSize: 12,
    color: '#64748B',
  },
  receiptValue: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1E1B4B',
  },
  successCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 24,
    borderRadius: 24,
    padding: 28,
    alignItems: 'center',
    marginBottom: 'auto',
    marginTop: 'auto',
  },
  successIconBadge: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  successTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#1E1B4B',
    textAlign: 'center',
    marginBottom: 8,
  },
  successDesc: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
  },
  successContinueBtn: {
    width: '100%',
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
  },
  successContinueText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  webCheckoutBtn: {
    width: '100%',
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: '#EFF6FF',
    borderWidth: 1.5,
    borderColor: '#3B82F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
    marginBottom: 4,
  },
  webCheckoutBtnText: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#1D4ED8',
  },
});
