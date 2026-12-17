import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch, Modal, Linking, Image as RNImage, Alert } from 'react-native';
import ImagePicker from 'react-native-image-crop-picker';
import { useTranslation } from 'react-i18next';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuthStore } from '~/store/useAuthStore';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PROGRAMS_DATA } from '~/features/course/data/programsData';
import { CircularAvatarProgress } from '../components/CircularAvatarProgress';
import { getProfileCompletion } from '../utils/profileCompletion';
import { 
  User, 
  Calendar, 
  Settings, 
  HelpCircle, 
  ChevronRight, 
  LogOut, 
  Crown,
  Heart,
  Globe,
  MessageCircle,
  Mail,
  Phone,
  Camera,
  X,
  Shield,
  ShieldAlert,
  ShieldCheck,
  FileText,
  Trash2
} from 'lucide-react-native';

interface SettingItemProps {
  icon: React.ReactNode;
  title: string;
  subtitle?: string;
  onPress?: () => void;
  rightElement?: React.ReactNode;
  isLast?: boolean;
}

const SettingItem: React.FC<SettingItemProps> = ({ icon, title, subtitle, onPress, rightElement, isLast }) => (
  <TouchableOpacity 
    style={[styles.settingItem, !isLast && styles.settingItemBorder]} 
    onPress={onPress}
    disabled={!onPress}
    activeOpacity={0.7}
  >
    <View style={styles.settingIconWrapper}>{icon}</View>
    <View style={styles.settingTextContainer}>
      <Text style={styles.settingTitle}>{title}</Text>
      {subtitle && <Text style={styles.settingSubtitle}>{subtitle}</Text>}
    </View>
    <View style={styles.settingRightElement}>
      {rightElement || <ChevronRight size={20} color="#D1D5DB" />}
    </View>
  </TouchableOpacity>
);

export const ProfileScreen: React.FC<any> = ({ navigation: propNavigation }) => {
  const { t, i18n } = useTranslation();
  const hookNavigation = useNavigation();
  const navigation = propNavigation || hookNavigation;
  const user = useAuthStore((state) => state.user);
  const motherDetails = useAuthStore((state) => state.motherDetails);
  const fatherDetails = useAuthStore((state) => state.fatherDetails);
  const doctorDetails = useAuthStore((state) => state.doctorDetails);
  const journeyData = useAuthStore((state) => state.journeyData);
  const fetchFamilyDetails = useAuthStore((state) => state.fetchFamilyDetails);
  const completion = getProfileCompletion(user, motherDetails, fatherDetails, journeyData, doctorDetails);

  useFocusEffect(
    React.useCallback(() => {
      if (user?.phone) {
        fetchFamilyDetails().catch(() => {});
      }
    }, [user?.phone, fetchFamilyDetails])
  );
  const logout = useAuthStore((state) => state.logout);
  const subscriptionStatus = useAuthStore((state) => state.subscriptionStatus);
  const activeSubscriptions = useAuthStore((state) => state.activeSubscriptions);
  const activeProgramId = useAuthStore((state) => state.activeProgramId);

  const isSubscribed =
    subscriptionStatus === 'active' ||
    (user as any)?.subscriptionStatus === 'active' ||
    (activeSubscriptions && Object.keys(activeSubscriptions).length > 0);

  const activeKeys = Object.keys(activeSubscriptions || {});
  const subscribedPrograms = useAuthStore((state) => state.subscribedPrograms);
  const primarySub = activeKeys.length > 0 ? activeSubscriptions[activeKeys[0]!] : null;
  const primaryProg = activeKeys.length > 0 && PROGRAMS_DATA[activeKeys[0]!]
    ? PROGRAMS_DATA[activeKeys[0]!]
    : PROGRAMS_DATA['garbh_sanskar'];

  const isHindi = i18n.language?.startsWith('hi');

  const computeIstCourseDay = (startIso?: string | null) => {
    if (!startIso) return 1;
    const startMs = new Date(startIso).getTime();
    if (isNaN(startMs)) return 1;
    const IST_MS = 5.5 * 60 * 60 * 1000;
    const startIst = new Date(startMs + IST_MS);
    const nowIst = new Date(Date.now() + IST_MS);
    const startDayUtc = Date.UTC(startIst.getUTCFullYear(), startIst.getUTCMonth(), startIst.getUTCDate());
    const nowDayUtc = Date.UTC(nowIst.getUTCFullYear(), nowIst.getUTCMonth(), nowIst.getUTCDate());
    return Math.max(1, Math.floor((nowDayUtc - startDayUtc) / 86400000) + 1);
  };

  const purchasedCoursesList = React.useMemo(() => {
    const ids = Array.from(new Set([...(activeKeys || []), ...(subscribedPrograms || [])])).filter(Boolean);
    return ids.map((id) => {
      const sub = activeSubscriptions?.[id] || {};
      const prog = PROGRAMS_DATA[id];
      const purchaseDateIso = sub.startDate || sub.activatedAt || sub.createdAt || null;
      const expiresAtIso = sub.expiresAt || null;
      const isExpired = expiresAtIso ? new Date(expiresAtIso).getTime() < Date.now() : false;
      return {
        id,
        title: prog?.title || id.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
        planName: sub.planName || (isHindi ? 'सक्रिय योजना' : 'Active Plan'),
        purchaseDateIso,
        expiresAtIso,
        isExpired,
        courseDay: sub.currentDay ? Number(sub.currentDay) : computeIstCourseDay(purchaseDateIso),
        color: prog?.color || '#EC4899',
      };
    });
  }, [activeKeys, subscribedPrograms, activeSubscriptions, isHindi]);

  const planName = primarySub?.planName || primaryProg?.title || (isHindi ? 'वैदिक गर्भ संस्कार योजना' : 'Vedic Garbh Sanskar Plan');
  const expiryDate = (() => {
    if (!primarySub?.expiresAt) return null;
    const d = new Date(primarySub.expiresAt);
    return isNaN(d.getTime())
      ? null
      : d.toLocaleDateString(isHindi ? 'hi-IN' : 'en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  })();

  const formatDisplayDate = (d?: string | null) => {
    if (!d) return isHindi ? 'अनिर्दिष्ट' : 'Not Set';
    try {
      const parsed = new Date(d);
      if (!isNaN(parsed.getTime())) {
        return parsed.toLocaleDateString(isHindi ? 'hi-IN' : 'en-IN', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        });
      }
    } catch (e) {}
    return d;
  };

  const isBalSanskar = journeyData?.stage === 'bal_sanskar' || journeyData?.selected_module?.includes('bal');
  const isPlanning = journeyData?.stage === 'planning' || journeyData?.selected_module?.includes('beej') || journeyData?.selected_module?.includes('garbhdhaan');
  const isPregnant = (journeyData?.stage === 'pregnant' || journeyData?.selected_module?.includes('garbh')) && !!(journeyData?.confirmed_month || journeyData?.lmp_date || journeyData?.edd_date);

  const profileStatus = React.useMemo(() => {
    if (isBalSanskar) {
      return isHindi ? 'बाल संस्कार • ०-२ वर्ष 👶' : 'Bal Sanskar • 0-2 Years 👶';
    }
    if (isPlanning) {
      return isHindi ? 'गर्भधारण पूर्व तैयारी 🌱' : 'Preconception Planning 🌱';
    }
    if (journeyData?.selected_module === 'infant_care') {
      return isHindi ? 'शिशु देखभाल एवं स्वास्थ्य 🌸' : 'Infant Care & Healing 🌸';
    }
    if (isPregnant) {
      if (journeyData?.confirmed_month) {
        const m = journeyData.confirmed_month;
        const trim = m <= 3 ? (isHindi ? 'प्रथम' : '1st') : m <= 6 ? (isHindi ? 'द्वितीय' : '2nd') : (isHindi ? 'तृतीय' : '3rd');
        return isHindi ? `गर्भावस्था माह ${m} • ${trim} तिमाही ✨` : `Pregnancy Month ${m} • ${trim} Trimester ✨`;
      }
      return isHindi ? 'गर्भ संस्कार यात्रा ✨' : 'Garbh Sanskar Journey ✨';
    }
    return t('profile.status');
  }, [journeyData, isBalSanskar, isPlanning, isPregnant, isHindi, t]);

  const insets = useSafeAreaInsets();
  const [notifications, setNotifications] = React.useState(true);
  const [isContactModalVisible, setContactModalVisible] = React.useState(false);
  const [isDisclaimerModalVisible, setDisclaimerModalVisible] = React.useState(false);

  const toggleLanguage = async () => {
    const nextLang = i18n.language?.startsWith('hi') ? 'en' : 'hi';
    await i18n.changeLanguage(nextLang);
    await AsyncStorage.setItem('@garbhcompanion/language', nextLang);
    try {
      const { api } = require('~/shared/api');
      await api.post('/api/v1/profile/language', { language: nextLang });
    } catch (e) {
      console.warn('Backend language sync optional error:', e);
    }
  };

  const name = user?.name || t('profile.newMom') || 'Mother';
  const initials =
    String(name)
      .trim()
      .split(/\s+/)
      .map((n) => n[0] || '')
      .join('')
      .substring(0, 2)
      .toUpperCase() || 'M';

  const navigateToScreen = (screenName: string, params?: any) => {
    const parent = navigation.getParent();
    if (parent) {
      (parent as any).navigate(screenName, params);
    } else {
      (navigation as any).navigate(screenName, params);
    }
  };

  const handlePartnerProfile = () => {
    navigateToScreen('FatherProfile');
  };

  const handleHelpCenter = () => {
    navigateToScreen('Contact');
  };

  const handlePrivacyPolicy = () => {
    navigateToScreen('PrivacyPolicy');
  };

  const handleTermsConditions = () => {
    navigateToScreen('TermsConditions');
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      isHindi ? 'खाता हटाएं' : 'Delete Account',
      isHindi
        ? 'क्या आप निश्चित रूप से अपना AstroBaby खाता हटाना चाहते हैं?\n\n• आपकी सक्रिय सदस्यता रद्द कर दी जाएगी।\n• Google Play और डेटा गोपनीयता नियमों के अनुसार आपका खाता निष्क्रिय कर दिया जाएगा।\n• आपको तुरंत लॉग आउट कर दिया जाएगा।'
        : 'Are you sure you want to delete your AstroBaby account?\n\n• Your active plans and subscriptions will be cancelled.\n• In accordance with Google Play and privacy regulations, your account will be deactivated and removed.\n• You will be logged out immediately.',
      [
        { text: isHindi ? 'रद्द करें' : 'Cancel', style: 'cancel' },
        {
          text: isHindi ? 'खाता हटाएं' : 'Delete Account',
          style: 'destructive',
          onPress: async () => {
            try {
              await useAuthStore.getState().deleteAccount('User requested deletion in profile screen');
            } catch (e) {
              console.warn('Error during account deletion:', e);
            }
          },
        },
      ]
    );
  };

  const handlePickAvatar = async () => {
    try {
      const image = await ImagePicker.openPicker({
        width: 400,
        height: 400,
        cropping: true,
        cropperCircleOverlay: true,
        includeBase64: true,
        compressImageQuality: 0.8,
      });

      if (image && (image.path || (image as any).data)) {
        const uri = (image as any).data ? `data:${image.mime};base64,${(image as any).data}` : image.path;
        await useAuthStore.getState().setUserAvatar(uri);
        Alert.alert(
          isHindi ? 'फ़ोटो अपडेट हुई! 🌸' : 'Profile Photo Saved! 🌸',
          isHindi ? 'आपकी प्रोफ़ाइल फ़ोटो सफलतापूर्वक सुरक्षित कर दी गई है।' : 'Your beautiful profile picture has been updated.'
        );
      }
    } catch (err: any) {
      if (err?.message !== 'User cancelled image selection') {
        console.warn('Avatar pick error:', err);
      }
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        {/* Header Section (Dreamy Aesthetic) */}
        <View style={[styles.headerCanvas, { paddingTop: insets.top + 20 }]}>
          <TouchableOpacity 
            style={styles.headerSettingsBtn} 
            onPress={() => navigateToScreen('ProfileSettings')}
            accessibilityRole="button"
            accessibilityLabel="Profile Settings"
            activeOpacity={0.8}
          >
            <Settings size={22} color="#6B7280" />
          </TouchableOpacity>

          <View style={styles.avatarContainer}>
            <CircularAvatarProgress
              size={106}
              strokeWidth={4.5}
              percent={completion.percent}
              progressColor={completion.ringColor}
              trackColor="#E5E7EB"
            >
              {user?.avatar ? (
                <RNImage source={{ uri: user.avatar }} style={styles.avatarImage} />
              ) : (
                <View style={styles.avatarFallback}>
                  <Text style={styles.avatarText}>{initials}</Text>
                </View>
              )}
            </CircularAvatarProgress>
            {/* Edit avatar button */}
            <TouchableOpacity 
              style={styles.editAvatarBadge}
              onPress={handlePickAvatar}
              activeOpacity={0.8}
            >
              <Camera size={11} color="#FFFFFF" style={{ marginRight: 3 }} />
              <Text style={styles.editAvatarText}>
                {user?.avatar
                  ? (isHindi ? 'DP बदलें' : 'Change DP')
                  : (isHindi ? 'नयी DP लगाएं' : 'Add DP')}
              </Text>
            </TouchableOpacity>
          </View>
          
          <Text style={styles.profileName}>{name}</Text>
          <View style={styles.statusPill}>
            <Text style={styles.statusText}>{profileStatus}</Text>
          </View>
        </View>

        <View style={styles.contentSection}>
          {/* Profile Completion Card */}
          <View style={styles.completionCard}>
            <View style={styles.completionHeaderRow}>
              <Text style={styles.completionTitle}>
                {isHindi ? 'प्रोफ़ाइल पूर्णता' : 'Profile Completion'}
              </Text>
              <Text style={[styles.completionPercent, { color: completion.ringColor }]}>
                {completion.percent}%
              </Text>
            </View>
            <View style={styles.completionTrack}>
              <View
                style={[
                  styles.completionFill,
                  { width: `${completion.percent}%`, backgroundColor: completion.ringColor },
                ]}
              />
            </View>
            <Text style={styles.completionSub}>
              {completion.percent >= 100
                ? isHindi
                  ? 'आपकी सभी जानकारी (माँ, पार्टनर व मेडिकल) पूर्ण रूप से सुरक्षित है।'
                  : 'All Mother, Partner & Medical details are complete for personalized care.'
                : isHindi
                  ? 'सटीक सलाह व विशेषज्ञ रिपोर्ट के लिए नीचे दिए गए विवरण अपडेट करें:'
                  : 'Suggested updates so our team & trackers have your exact details:'}
            </Text>
            {completion.missingSections.length > 0 && (
              <View style={styles.missingList}>
                {completion.missingSections.map((sec) => (
                  <TouchableOpacity
                    key={sec.key}
                    style={styles.missingSuggestionRow}
                    onPress={() =>
                      sec.route === 'PICK_AVATAR'
                        ? handlePickAvatar()
                        : navigateToScreen(sec.route)
                    }
                    activeOpacity={0.75}
                  >
                    <View style={{ flex: 1 }}>
                      <Text style={styles.missingSuggestionTitle}>
                        {isHindi ? sec.labelHi : sec.label}
                      </Text>
                      <Text style={styles.missingSuggestionSub}>
                        {isHindi ? sec.suggestionHi : sec.suggestion}
                      </Text>
                    </View>
                    <Text style={styles.missingSuggestionAction}>
                      {isHindi ? 'अपडेट करें →' : 'Update →'}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>
          
          {/* Subscribed Plan Badge vs Upgrade Banner */}
          {isSubscribed ? (
            <TouchableOpacity 
              style={styles.subscribedBanner} 
              activeOpacity={0.85}
              onPress={() => navigateToScreen('SubscriptionDetails')}
              accessibilityRole="button"
              accessibilityLabel="View Active Subscription Details"
            >
              <View style={styles.subscribedIconBox}>
                <ShieldCheck size={24} color="#059669" />
              </View>
              <View style={styles.subscribedTextBox}>
                <View style={styles.subscribedTitleRow}>
                  <Text style={styles.subscribedTitle}>
                    {isHindi ? 'AstroBaby प्रीमियम' : 'AstroBaby Premium'}
                  </Text>
                  <View style={styles.activePill}>
                    <Text style={styles.activePillText}>
                      {isHindi ? 'सक्रिय' : 'SUBSCRIBED'}
                    </Text>
                  </View>
                </View>
                <Text style={styles.subscribedSubtitle} numberOfLines={1}>
                  {expiryDate
                    ? (isHindi ? `${planName} • ${expiryDate} तक वैध` : `${planName} • Valid till ${expiryDate}`)
                    : (isHindi ? `${planName} • सभी सुविधाएं सक्रिय` : `${planName} • Full Access Active`)}
                </Text>
              </View>
              <ChevronRight size={20} color="#059669" />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity 
              style={styles.premiumBanner} 
              activeOpacity={0.8}
              onPress={() => {
                const parent = navigation.getParent();
                const nav = (parent || navigation) as any;
                const targetCourse = activeProgramId || 'garbh_sanskar';
                if (targetCourse === 'garbh_sanskar') {
                  nav.navigate('Pricing');
                } else {
                  nav.navigate('Course', { courseId: targetCourse, initialTab: 'pricing' });
                }
              }}
              accessibilityRole="button"
              accessibilityLabel="Unlock AstroBaby Premium"
            >
              <View style={styles.premiumIconBox}>
                <Crown size={24} color="#D97706" />
              </View>
              <View style={styles.premiumTextBox}>
                <Text style={styles.premiumTitle}>{t('profile.unlockPremium')}</Text>
                <Text style={styles.premiumSubtitle}>{t('profile.unlockPremiumSub')}</Text>
              </View>
              <ChevronRight size={20} color="#D97706" />
            </TouchableOpacity>
          )}

          {/* Section: My Journey */}
          <View style={styles.sectionContainer}>
            <View style={styles.sectionHeaderRow}>
              <Text style={styles.sectionHeader}>{t('profile.myJourney')}</Text>
              <TouchableOpacity
                onPress={() => navigateToScreen('PregnancyDetails')}
                activeOpacity={0.7}
              >
                <Text style={styles.editSectionLink}>
                  {isHindi ? 'विवरण देखें / बदलें ✏️' : 'View & Update ✏️'}
                </Text>
              </TouchableOpacity>
            </View>

            {/* Collected Details Summary Card */}
            <TouchableOpacity
              style={styles.pregnancyDetailsSummaryCard}
              onPress={() => navigateToScreen('PregnancyDetails')}
              activeOpacity={0.88}
            >
              <View style={styles.pregnancySummaryHeader}>
                <View style={styles.pregnancyIconBadge}>
                  <Calendar size={18} color="#BE123C" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.pregnancyStageTitle}>
                    {isBalSanskar
                      ? (isHindi ? 'बाल संस्कार (०-२ वर्ष)' : 'Bal Sanskar (0-2 Years)')
                      : isPlanning
                      ? (isHindi ? 'गर्भधान योजना चरण' : 'Conception Planning Stage')
                      : isPregnant
                      ? (isHindi 
                          ? (journeyData?.confirmed_month ? `गर्भावस्था माह ${journeyData.confirmed_month} (${journeyData.confirmed_month <= 3 ? 'प्रथम' : journeyData.confirmed_month <= 6 ? 'द्वितीय' : 'तृतीय'} तिमाही)` : 'गर्भ संस्कार यात्रा')
                          : (journeyData?.confirmed_month ? `Pregnancy Month ${journeyData.confirmed_month} • ${journeyData.confirmed_month <= 3 ? '1st' : journeyData.confirmed_month <= 6 ? '2nd' : '3rd'} Trimester` : 'Pregnancy Journey'))
                      : (isHindi ? 'एस्ट्रोबेबी समग्र यात्रा' : 'AstroBaby Holistic Journey')}
                  </Text>
                  <Text style={styles.pregnancyMilestoneSubtitle}>
                    {isBalSanskar
                      ? (isHindi ? 'नवजात शिशु संस्कार एवं मस्तिष्क विकास' : 'Infant Vedic Sanskar & Milestone Tracking')
                      : isPlanning
                      ? (isHindi ? 'बीज शुद्धि एवं सात्विक तैयारी' : 'Preconception Vedic Detox & Wellness')
                      : isPregnant
                      ? (isHindi ? 'मस्तिष्क व संवेदी तंत्रिकाओं का तीव्र विकास' : 'Auditory sensory nerves & brain wiring active')
                      : (isHindi ? 'वैदिक मातृत्व एवं शिशु कल्याण' : 'Vedic Motherhood & Child Care')}
                  </Text>
                </View>
                <ChevronRight size={18} color="#94A3B8" />
              </View>

              {/* Quick Details Chips */}
              <View style={styles.collectedChipsGrid}>
                {isBalSanskar ? (
                  <>
                    <View style={styles.collectedChip}>
                      <Text style={styles.chipLabel}>{isHindi ? 'शिशु आयु' : 'Baby Age'}</Text>
                      <Text style={styles.chipValue}>{user?.baby_dob || (isHindi ? '०-२ वर्ष' : '0-2 Yrs')}</Text>
                    </View>
                    <View style={styles.collectedChip}>
                      <Text style={styles.chipLabel}>{isHindi ? 'कार्यक्रम' : 'Program'}</Text>
                      <Text style={styles.chipValue}>{isHindi ? 'बाल संस्कार' : 'Bal Sanskar'}</Text>
                    </View>
                    <View style={styles.collectedChip}>
                      <Text style={styles.chipLabel}>{isHindi ? 'स्थान' : 'City'}</Text>
                      <Text style={styles.chipValue}>{user?.city || (isHindi ? 'अनिर्दिष्ट' : 'Not Set')}</Text>
                    </View>
                  </>
                ) : isPlanning ? (
                  <>
                    <View style={styles.collectedChip}>
                      <Text style={styles.chipLabel}>{isHindi ? 'चरण' : 'Stage'}</Text>
                      <Text style={styles.chipValue}>{isHindi ? 'गर्भधारण पूर्व' : 'Preconception'}</Text>
                    </View>
                    <View style={styles.collectedChip}>
                      <Text style={styles.chipLabel}>{isHindi ? 'फोकस' : 'Focus'}</Text>
                      <Text style={styles.chipValue}>{isHindi ? 'बीज शुद्धि' : 'Beej Shuddhi'}</Text>
                    </View>
                    <View style={styles.collectedChip}>
                      <Text style={styles.chipLabel}>{isHindi ? 'स्थान' : 'City'}</Text>
                      <Text style={styles.chipValue}>{user?.city || (isHindi ? 'अनिर्दिष्ट' : 'Not Set')}</Text>
                    </View>
                  </>
                ) : isPregnant ? (
                  <>
                    <View style={styles.collectedChip}>
                      <Text style={styles.chipLabel}>{isHindi ? 'प्रसव तिथि (EDD)' : 'Due Date (EDD)'}</Text>
                      <Text style={styles.chipValue}>{formatDisplayDate(journeyData?.edd_date)}</Text>
                    </View>
                    <View style={styles.collectedChip}>
                      <Text style={styles.chipLabel}>{isHindi ? 'अंतिम माहवारी (LMP)' : 'LMP Date'}</Text>
                      <Text style={styles.chipValue}>{formatDisplayDate(journeyData?.lmp_date || user?.lmp_date)}</Text>
                    </View>
                    <View style={styles.collectedChip}>
                      <Text style={styles.chipLabel}>{isHindi ? 'स्थान' : 'City'}</Text>
                      <Text style={styles.chipValue}>{user?.city || (isHindi ? 'अनिर्दिष्ट' : 'Not Set')}</Text>
                    </View>
                  </>
                ) : (
                  <>
                    <View style={styles.collectedChip}>
                      <Text style={styles.chipLabel}>{isHindi ? 'योजना' : 'Program'}</Text>
                      <Text style={styles.chipValue}>{isHindi ? 'एस्ट्रोबेबी' : 'AstroBaby'}</Text>
                    </View>
                    <View style={styles.collectedChip}>
                      <Text style={styles.chipLabel}>{isHindi ? 'स्थिति' : 'Status'}</Text>
                      <Text style={styles.chipValue}>{isHindi ? 'सक्रिय सदस्य' : 'Member'}</Text>
                    </View>
                    <View style={styles.collectedChip}>
                      <Text style={styles.chipLabel}>{isHindi ? 'स्थान' : 'City'}</Text>
                      <Text style={styles.chipValue}>{user?.city || (isHindi ? 'अनिर्दिष्ट' : 'Not Set')}</Text>
                    </View>
                  </>
                )}
              </View>
            </TouchableOpacity>

            {/* Purchased Courses, Purchase Date & Current Day */}
            <View style={styles.purchasedCoursesCard}>
              <View style={styles.purchasedHeaderRow}>
                <Text style={styles.purchasedHeaderTitle}>
                  {isHindi ? 'खरीदे गए कोर्स और वर्तमान दिन' : 'Purchased Courses & Current Day'}
                </Text>
                <TouchableOpacity onPress={() => navigateToScreen('SubscriptionDetails')}>
                  <Text style={styles.purchasedManageLink}>
                    {isHindi ? 'इनवॉइस / विवरण →' : 'Invoices & Details →'}
                  </Text>
                </TouchableOpacity>
              </View>

              {purchasedCoursesList.length === 0 ? (
                <TouchableOpacity
                  style={styles.emptyPurchasedBox}
                  onPress={() => navigateToScreen('AllPrograms')}
                >
                  <Text style={styles.emptyPurchasedText}>
                    {isHindi
                      ? 'अभी तक कोई कोर्स नहीं खरीदा गया है। कोर्स देखने के लिए टैप करें →'
                      : 'No courses purchased yet. Tap to explore courses →'}
                  </Text>
                </TouchableOpacity>
              ) : (
                purchasedCoursesList.map((course) => (
                  <TouchableOpacity
                    key={course.id}
                    style={styles.purchasedRow}
                    onPress={() => (navigation as any).navigate('Course', { courseId: course.id })}
                    activeOpacity={0.8}
                  >
                    <View style={[styles.purchasedDot, { backgroundColor: course.color }]} />
                    <View style={{ flex: 1 }}>
                      <Text style={styles.purchasedTitle}>{course.title}</Text>
                      <Text style={styles.purchasedMeta}>
                        {course.planName}
                        {course.purchaseDateIso
                          ? ` • ${isHindi ? 'खरीदा गया' : 'Purchased'}: ${formatDisplayDate(course.purchaseDateIso)}`
                          : ''}
                        {course.expiresAtIso
                          ? ` • ${course.isExpired ? (isHindi ? 'समाप्त' : 'Expired') : (isHindi ? 'समाप्ति' : 'Expires')}: ${formatDisplayDate(course.expiresAtIso)}`
                          : ''}
                      </Text>
                    </View>
                    <View
                      style={[
                        styles.courseDayBadge,
                        course.isExpired && { backgroundColor: '#FEF2F2', borderColor: '#FECACA' },
                      ]}
                    >
                      <Text
                        style={[
                          styles.courseDayBadgeText,
                          course.isExpired && { color: '#DC2626' },
                        ]}
                      >
                        {course.isExpired
                          ? isHindi ? 'समाप्त' : 'Expired'
                          : isHindi ? `दिन ${course.courseDay}` : `Day ${course.courseDay}`}
                      </Text>
                    </View>
                  </TouchableOpacity>
                ))
              )}
            </View>

            <View style={styles.cardGroup}>
              <SettingItem 
                icon={<Calendar size={22} color="#EC4899" />} 
                title={
                  journeyData?.stage === 'bal_sanskar' || journeyData?.selected_module?.includes('bal')
                    ? (isHindi ? 'शिशु व संस्कार विवरण' : 'Baby & Program Details')
                    : journeyData?.stage === 'planning' || journeyData?.selected_module?.includes('beej')
                    ? (isHindi ? 'गर्भधारण पूर्व विवरण' : 'Conception Profile Details')
                    : t('profile.pregnancyDetails')
                } 
                subtitle={isHindi ? 'सभी विवरण देखें व फोटो (DP) अपडेट करें' : 'View all collected details & update DP'} 
                onPress={() => navigateToScreen('PregnancyDetails')}
              />
              <SettingItem 
                icon={<Heart size={22} color="#EC4899" />} 
                title={t('profile.partnerProfile')} 
                subtitle={t('profile.partnerProfileSub')} 
                onPress={handlePartnerProfile}
                isLast
              />
            </View>
          </View>

          {/* Section: Preferences */}
          <View style={styles.sectionContainer}>
            <Text style={styles.sectionHeader}>{t('profile.preferences')}</Text>
            {/* Purchased Courses, Purchase Date & Current Day */}
            <View style={styles.purchasedCoursesCard}>
              <View style={styles.purchasedHeaderRow}>
                <Text style={styles.purchasedHeaderTitle}>
                  {isHindi ? 'खरीदे गए कोर्स और वर्तमान दिन' : 'Purchased Courses & Current Day'}
                </Text>
                <TouchableOpacity onPress={() => navigateToScreen('SubscriptionDetails')}>
                  <Text style={styles.purchasedManageLink}>
                    {isHindi ? 'इनवॉइस / विवरण →' : 'Invoices & Details →'}
                  </Text>
                </TouchableOpacity>
              </View>

              {purchasedCoursesList.length === 0 ? (
                <TouchableOpacity
                  style={styles.emptyPurchasedBox}
                  onPress={() => navigateToScreen('AllPrograms')}
                >
                  <Text style={styles.emptyPurchasedText}>
                    {isHindi
                      ? 'अभी तक कोई कोर्स नहीं खरीदा गया है। कोर्स देखने के लिए टैप करें →'
                      : 'No courses purchased yet. Tap to explore courses →'}
                  </Text>
                </TouchableOpacity>
              ) : (
                purchasedCoursesList.map((course) => (
                  <TouchableOpacity
                    key={course.id}
                    style={styles.purchasedRow}
                    onPress={() => (navigation as any).navigate('Course', { courseId: course.id })}
                    activeOpacity={0.8}
                  >
                    <View style={[styles.purchasedDot, { backgroundColor: course.color }]} />
                    <View style={{ flex: 1 }}>
                      <Text style={styles.purchasedTitle}>{course.title}</Text>
                      <Text style={styles.purchasedMeta}>
                        {course.planName}
                        {course.purchaseDateIso
                          ? ` • ${isHindi ? 'खरीदा गया' : 'Purchased'}: ${formatDisplayDate(course.purchaseDateIso)}`
                          : ''}
                        {course.expiresAtIso
                          ? ` • ${course.isExpired ? (isHindi ? 'समाप्त' : 'Expired') : (isHindi ? 'समाप्ति' : 'Expires')}: ${formatDisplayDate(course.expiresAtIso)}`
                          : ''}
                      </Text>
                    </View>
                    <View
                      style={[
                        styles.courseDayBadge,
                        course.isExpired && { backgroundColor: '#FEF2F2', borderColor: '#FECACA' },
                      ]}
                    >
                      <Text
                        style={[
                          styles.courseDayBadgeText,
                          course.isExpired && { color: '#DC2626' },
                        ]}
                      >
                        {course.isExpired
                          ? isHindi ? 'समाप्त' : 'Expired'
                          : isHindi ? `दिन ${course.courseDay}` : `Day ${course.courseDay}`}
                      </Text>
                    </View>
                  </TouchableOpacity>
                ))
              )}
            </View>

            <View style={styles.cardGroup}>
              <SettingItem 
                icon={<Settings size={22} color="#6366F1" />} 
                title={isHindi ? 'खाता और ऐप सेटिंग्स' : 'Account & App Settings'} 
                subtitle={isHindi ? 'सदस्यता, डॉक्टर और प्रोफ़ाइल विवरण' : 'Subscription, doctor & profile details'} 
                onPress={() => navigateToScreen('ProfileSettings')} 
              />
              <SettingItem 
                icon={<Globe size={22} color="#4B5563" />} 
                title={t('profile.language')} 
                onPress={toggleLanguage}
                rightElement={
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Text style={[styles.languageValue, { color: '#4F46E5', fontWeight: '700' }]}>
                      {isHindi ? 'हिन्दी' : 'English'}
                    </Text>
                    <ChevronRight size={18} color="#9CA3AF" />
                  </View>
                }
              />
              <SettingItem 
                icon={<Settings size={22} color="#4B5563" />} 
                title={t('profile.pushNotifications')} 
                rightElement={
                  <Switch 
                    value={notifications} 
                    onValueChange={setNotifications}
                    trackColor={{ false: "#E5E7EB", true: "#FDE68A" }}
                    thumbColor={notifications ? "#D97706" : "#f4f3f4"}
                  />
                }
                isLast
              />
            </View>
          </View>

          {/* Section: Support & Legal */}
          <View style={styles.sectionContainer}>
            <Text style={styles.sectionHeader}>{isHindi ? 'सहायता, गोपनीयता एवं नीतियां' : 'Support, Privacy & Legal'}</Text>
            {/* Purchased Courses, Purchase Date & Current Day */}
            <View style={styles.purchasedCoursesCard}>
              <View style={styles.purchasedHeaderRow}>
                <Text style={styles.purchasedHeaderTitle}>
                  {isHindi ? 'खरीदे गए कोर्स और वर्तमान दिन' : 'Purchased Courses & Current Day'}
                </Text>
                <TouchableOpacity onPress={() => navigateToScreen('SubscriptionDetails')}>
                  <Text style={styles.purchasedManageLink}>
                    {isHindi ? 'इनवॉइस / विवरण →' : 'Invoices & Details →'}
                  </Text>
                </TouchableOpacity>
              </View>

              {purchasedCoursesList.length === 0 ? (
                <TouchableOpacity
                  style={styles.emptyPurchasedBox}
                  onPress={() => navigateToScreen('AllPrograms')}
                >
                  <Text style={styles.emptyPurchasedText}>
                    {isHindi
                      ? 'अभी तक कोई कोर्स नहीं खरीदा गया है। कोर्स देखने के लिए टैप करें →'
                      : 'No courses purchased yet. Tap to explore courses →'}
                  </Text>
                </TouchableOpacity>
              ) : (
                purchasedCoursesList.map((course) => (
                  <TouchableOpacity
                    key={course.id}
                    style={styles.purchasedRow}
                    onPress={() => (navigation as any).navigate('Course', { courseId: course.id })}
                    activeOpacity={0.8}
                  >
                    <View style={[styles.purchasedDot, { backgroundColor: course.color }]} />
                    <View style={{ flex: 1 }}>
                      <Text style={styles.purchasedTitle}>{course.title}</Text>
                      <Text style={styles.purchasedMeta}>
                        {course.planName}
                        {course.purchaseDateIso
                          ? ` • ${isHindi ? 'खरीदा गया' : 'Purchased'}: ${formatDisplayDate(course.purchaseDateIso)}`
                          : ''}
                        {course.expiresAtIso
                          ? ` • ${course.isExpired ? (isHindi ? 'समाप्त' : 'Expired') : (isHindi ? 'समाप्ति' : 'Expires')}: ${formatDisplayDate(course.expiresAtIso)}`
                          : ''}
                      </Text>
                    </View>
                    <View
                      style={[
                        styles.courseDayBadge,
                        course.isExpired && { backgroundColor: '#FEF2F2', borderColor: '#FECACA' },
                      ]}
                    >
                      <Text
                        style={[
                          styles.courseDayBadgeText,
                          course.isExpired && { color: '#DC2626' },
                        ]}
                      >
                        {course.isExpired
                          ? isHindi ? 'समाप्त' : 'Expired'
                          : isHindi ? `दिन ${course.courseDay}` : `Day ${course.courseDay}`}
                      </Text>
                    </View>
                  </TouchableOpacity>
                ))
              )}
            </View>

            <View style={styles.cardGroup}>
              <SettingItem 
                icon={<MessageCircle size={22} color="#10B981" />} 
                title={t('profile.chatWithUs')} 
                subtitle={t('profile.chatWithUsSub')} 
                onPress={() => {
                  const parent = navigation.getParent();
                  if (parent) {
                    (parent as any).navigate('SupportChat');
                  } else {
                    (navigation as any).navigate('SupportChat');
                  }
                }}
              />
              <SettingItem 
                icon={<HelpCircle size={22} color="#6366F1" />} 
                title={t('profile.helpCenter')} 
                subtitle={isHindi ? 'संपर्क और सहायता केंद्र' : 'Contact & customer care'}
                onPress={handleHelpCenter}
              />
              <SettingItem 
                icon={<Shield size={22} color="#059669" />} 
                title={isHindi ? 'गोपनीयता नीति' : 'Privacy Policy'} 
                subtitle={isHindi ? 'Google Play अनुपालक डेटा सुरक्षा' : 'Data protection & safety policy'}
                onPress={handlePrivacyPolicy}
              />
              <SettingItem 
                icon={<FileText size={22} color="#D97706" />} 
                title={isHindi ? 'नियम और शर्तें' : 'Terms & Conditions'} 
                subtitle={isHindi ? 'उपयोग की शर्तें एवं सदस्यता नियम' : 'Terms of use & program rules'}
                onPress={handleTermsConditions}
              />
              <SettingItem 
                icon={<ShieldAlert size={22} color="#DC2626" />} 
                title={isHindi ? 'चिकित्सा अस्वीकरण' : 'Medical Disclaimer'} 
                subtitle={isHindi ? 'स्वास्थ्य एवं नैदानिक मार्गदर्शन सूचना' : 'Clinical & maternal health guidance notice'}
                onPress={() => setDisclaimerModalVisible(true)}
              />
              <SettingItem 
                icon={<Trash2 size={22} color="#EF4444" />} 
                title={isHindi ? 'खाता हटाएं' : 'Delete Account'} 
                subtitle={isHindi ? 'खाता व डेटा स्थायी रूप से हटाएं' : 'Permanent account & data deletion'}
                onPress={handleDeleteAccount}
                isLast
              />
            </View>
          </View>

          {/* Logout Button */}
          <TouchableOpacity style={styles.logoutButton} onPress={() => logout()}>
            <LogOut size={20} color="#DC2626" />
            <Text style={styles.logoutText}>{t('profile.logout')}</Text>
          </TouchableOpacity>
          
          <Text style={styles.appVersion}>{t('profile.version')}</Text>

        </View>
      </ScrollView>

      {/* Contact Us Modal */}
      <Modal
        visible={isContactModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setContactModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{t('profile.contactModalTitle')}</Text>
              <TouchableOpacity onPress={() => setContactModalVisible(false)} style={styles.closeButton}>
                <X size={24} color="#6B7280" />
              </TouchableOpacity>
            </View>
            
            <Text style={styles.modalDescription}>
              {t('profile.contactModalSub')}
            </Text>

            <TouchableOpacity 
              style={[styles.contactCard, { borderColor: '#FDF2F8', backgroundColor: '#FDF2F8' }]}
              onPress={() => Linking.openURL('mailto:support@astrobaby.com')}
              activeOpacity={0.7}
            >
              <View style={[styles.contactIconBox, { backgroundColor: '#FBCFE8' }]}>
                <Mail size={24} color="#EC4899" />
              </View>
              <View style={styles.contactTextBox}>
                <Text style={styles.contactType}>{t('profile.sendEmail')}</Text>
                <Text style={styles.contactValue}>support@astrobaby.com</Text>
              </View>
              <ChevronRight size={20} color="#EC4899" />
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.contactCard, { borderColor: '#F0FDF4', backgroundColor: '#F0FDF4' }]}
              onPress={() => Linking.openURL('tel:+18002787622')}
              activeOpacity={0.7}
            >
              <View style={[styles.contactIconBox, { backgroundColor: '#BBF7D0' }]}>
                <Phone size={24} color="#10B981" />
              </View>
              <View style={styles.contactTextBox}>
                <Text style={styles.contactType}>{t('profile.callNow')}</Text>
                <Text style={styles.contactValue}>+1 800-ASTRO-BABY</Text>
              </View>
              <ChevronRight size={20} color="#10B981" />
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Medical & Clinical Disclaimer Modal */}
      <Modal
        visible={isDisclaimerModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setDisclaimerModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { maxHeight: '80%' }]}>
            <View style={styles.modalHeader}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <ShieldAlert size={22} color="#DC2626" style={{ marginRight: 8 }} />
                <Text style={[styles.modalTitle, { color: '#991B1B' }]}>
                  {isHindi ? 'चिकित्सा अस्वीकरण' : 'Medical Disclaimer'}
                </Text>
              </View>
              <TouchableOpacity onPress={() => setDisclaimerModalVisible(false)} style={styles.closeButton}>
                <X size={24} color="#6B7280" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} style={{ marginVertical: 12 }}>
              <View style={styles.disclaimerBox}>
                <Text style={styles.disclaimerHeader}>
                  {isHindi ? 'महत्वपूर्ण स्वास्थ्य सूचना:' : 'Important Health & Safety Notice:'}
                </Text>
                <Text style={styles.disclaimerText}>
                  {isHindi
                    ? 'AstroBaby एक आध्यात्मिक, वैदिक एवं सांस्कृतिक जीवनशैली (गर्भ संस्कार) एप्प है। यह कोई चिकित्सा उपकरण या नैदानिक सेवा नहीं है।'
                    : 'AstroBaby is an educational, cultural, and spiritual lifestyle companion focused on Vedic Garbh Sanskar traditions. It is not a clinical medical device or diagnostic service.'}
                </Text>

                <Text style={[styles.disclaimerHeader, { marginTop: 12 }]}>
                  {isHindi ? 'डॉक्टर का विकल्प नहीं:' : 'No Substitute for Professional Care:'}
                </Text>
                <Text style={styles.disclaimerText}>
                  {isHindi
                    ? 'ऐप में दी गई गतिविधियां, शिशु किक काउंटर, वैदिक आहार एवं सुझाव आपके डॉक्टर या स्त्री रोग विशेषज्ञ (OB-GYN) के पेशेवर परामर्श, निदान या उपचार का विकल्प नहीं हैं।'
                    : 'The guidance, fetal kick counter, daily Vedic routines, and nutrition suggestions provided in AstroBaby are for general awareness and relaxation. They do not replace regular prenatal checkups or clinical obstetrical advice.'}
                </Text>

                <Text style={[styles.disclaimerHeader, { marginTop: 12 }]}>
                  {isHindi ? 'आपातकालीन स्थिति में:' : 'In Case of Emergency:'}
                </Text>
                <Text style={styles.disclaimerText}>
                  {isHindi
                    ? 'यदि आपको अत्यधिक दर्द, रक्तस्राव, भ्रूण की हलचल में असामान्य कमी या कोई अन्य गंभीर लक्षण महसूस हों, तो तुरंत अपने नजदीकी अस्पताल या डॉक्टर से संपर्क करें।'
                    : 'If you experience severe abdominal pain, vaginal bleeding, noticeable reduction in baby movements, or acute medical symptoms, please contact your obstetrician or nearest maternity hospital immediately.'}
                </Text>
              </View>
            </ScrollView>

            <TouchableOpacity
              style={styles.disclaimerCloseBtn}
              onPress={() => setDisclaimerModalVisible(false)}
            >
              <Text style={styles.disclaimerCloseBtnText}>
                {isHindi ? 'समझ लिया एवं सहमत हैं' : 'I Understand & Acknowledge'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAF9F6', // Soft creamy background matches Dashboard
  },
  scrollContent: {
    paddingBottom: 120, // Extra padding for bottom tab bar
  },
  headerCanvas: {
    backgroundColor: '#FFFDF9', // Very soft ethereal cream
    paddingBottom: 40,
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
    alignItems: 'center',
    shadowColor: '#F59E0B',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.03,
    shadowRadius: 20,
    elevation: 3,
    zIndex: 10,
    borderWidth: 1,
    borderColor: '#FEF3C7',
    position: 'relative',
  },
  headerSettingsBtn: {
    position: 'absolute',
    top: 50,
    right: 20,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#F3F4F6',
    zIndex: 20,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 16,
  },
  avatarFallback: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: '#FDFBF7',
    borderWidth: 2,
    borderColor: '#FEF08A', // Soft gold border
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  avatarText: {
    fontSize: 32,
    color: '#92400E',
    fontWeight: '700',
  },
  avatarImage: {
    width: 90,
    height: 90,
    borderRadius: 45,
    borderWidth: 2,
    borderColor: '#FCE7F3',
  },
  editAvatarBadge: {
    position: 'absolute',
    bottom: -2,
    right: -8,
    backgroundColor: '#EC4899',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
    shadowColor: '#EC4899',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 3,
  },
  editAvatarText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  profileName: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 8,
  },
  statusPill: {
    backgroundColor: '#FDFBF7',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#FEF08A',
  },
  statusText: {
    fontSize: 13,
    color: '#92400E',
    fontWeight: '600',
  },
  contentSection: {
    paddingHorizontal: 16,
    paddingTop: 24,
  },
  premiumBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFBEB', // Very soft yellow/gold tint
    padding: 16,
    borderRadius: 20,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#FEF3C7',
    shadowColor: '#D97706',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  premiumIconBox: {
    width: 44,
    height: 44,
    backgroundColor: '#FEF3C7',
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  premiumTextBox: {
    flex: 1,
  },
  premiumTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#92400E',
    marginBottom: 4,
  },
  premiumSubtitle: {
    fontSize: 12,
    color: '#B45309',
  },
  subscribedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0FDF4',
    padding: 16,
    borderRadius: 20,
    marginBottom: 24,
    borderWidth: 1.5,
    borderColor: '#DCFCE7',
    shadowColor: '#059669',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  subscribedIconBox: {
    width: 44,
    height: 44,
    backgroundColor: '#DCFCE7',
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  subscribedTextBox: {
    flex: 1,
  },
  subscribedTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 3,
  },
  subscribedTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#065F46',
  },
  activePill: {
    backgroundColor: '#059669',
    paddingHorizontal: 8,
    paddingVertical: 2.5,
    borderRadius: 10,
  },
  activePillText: {
    color: '#FFFFFF',
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  subscribedSubtitle: {
    fontSize: 12,
    color: '#047857',
    fontWeight: '500',
  },
  sectionContainer: {
    marginBottom: 24,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
    paddingHorizontal: 8,
  },
  sectionHeader: {
    fontSize: 13,
    fontWeight: '800',
    color: '#6B7280',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  editSectionLink: {
    fontSize: 12,
    fontWeight: '700',
    color: '#BE123C',
  },
  pregnancyDetailsSummaryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#FCE7F3',
    shadowColor: '#BE123C',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  pregnancySummaryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  pregnancyIconBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFF1F2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pregnancyStageTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#1E1B4B',
  },
  pregnancyMilestoneSubtitle: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '500',
    marginTop: 2,
  },
  collectedChipsGrid: {
    flexDirection: 'row',
    gap: 8,
    backgroundColor: '#FAF9F6',
    borderRadius: 12,
    padding: 10,
  },
  collectedChip: {
    flex: 1,
  },
  chipLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: '#94A3B8',
    marginBottom: 2,
  },
  chipValue: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#1E1B4B',
  },
  cardGroup: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 8,
    elevation: 1,
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  settingItemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  settingIconWrapper: {
    width: 36,
    height: 36,
    backgroundColor: '#F9FAFB',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  settingTextContainer: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1F2937',
  },
  settingSubtitle: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 2,
  },
  settingRightElement: {
    marginLeft: 16,
  },
  languageValue: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6B7280',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FEF2F2', // Soft red tint
    paddingVertical: 16,
    borderRadius: 20,
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#FEE2E2',
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#DC2626',
    marginLeft: 8,
  },
  appVersion: {
    textAlign: 'center',
    fontSize: 11,
    color: '#D1D5DB',
    marginTop: 24,
    marginBottom: 40,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 24,
    width: '100%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 10,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1F2937',
  },
  closeButton: {
    padding: 4,
  },
  modalDescription: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 24,
    lineHeight: 20,
  },
  contactCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 20,
    marginBottom: 12,
    borderWidth: 1,
  },
  contactIconBox: {
    width: 48,
    height: 48,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  contactTextBox: {
    flex: 1,
  },
  contactType: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 2,
  },
  contactValue: {
    fontSize: 13,
    color: '#6B7280',
  },
  disclaimerBox: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FCA5A5',
    borderRadius: 16,
    padding: 16,
  },
  disclaimerHeader: {
    fontSize: 13,
    fontWeight: '700',
    color: '#991B1B',
    marginBottom: 4,
  },
  disclaimerText: {
    fontSize: 12,
    color: '#7F1D1D',
    lineHeight: 18,
  },
  disclaimerCloseBtn: {
    backgroundColor: '#DC2626',
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  disclaimerCloseBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
  completionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 15,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  completionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  completionTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#1F2937',
  },
  completionPercent: {
    fontSize: 14,
    fontWeight: '900',
  },
  completionTrack: {
    height: 8,
    borderRadius: 4,
    backgroundColor: '#F3F4F6',
    overflow: 'hidden',
    marginBottom: 8,
  },
  completionFill: {
    height: '100%',
    borderRadius: 4,
  },
  completionSub: {
    fontSize: 12,
    color: '#6B7280',
    lineHeight: 17,
  },
  missingList: {
    marginTop: 10,
    gap: 8,
  },
  missingSuggestionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFBEB',
    borderWidth: 1,
    borderColor: '#FDE68A',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 9,
    gap: 10,
  },
  missingSuggestionTitle: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#92400E',
  },
  missingSuggestionSub: {
    fontSize: 11.5,
    color: '#78350F',
    marginTop: 1,
  },
  missingSuggestionAction: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#D97706',
  },
  purchasedCoursesCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 14,
  },
  purchasedHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  purchasedHeaderTitle: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#0F172A',
  },
  purchasedManageLink: {
    fontSize: 12,
    fontWeight: '700',
    color: '#EC4899',
  },
  emptyPurchasedBox: {
    backgroundColor: '#FFF1F2',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#FECDD3',
  },
  emptyPurchasedText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#BE123C',
    textAlign: 'center',
  },
  purchasedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  purchasedDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  purchasedTitle: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#1E293B',
  },
  purchasedMeta: {
    fontSize: 11.5,
    color: '#64748B',
    marginTop: 2,
  },
  courseDayBadge: {
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  courseDayBadgeText: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#047857',
  },
});
