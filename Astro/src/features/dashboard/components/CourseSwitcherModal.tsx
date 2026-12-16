import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { Check, X, ChevronRight, Sparkles, ShieldCheck } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import { useAuthStore } from '~/store/useAuthStore';

interface CourseOption {
  id: string;
  titleEn: string;
  titleHi: string;
  taglineEn: string;
  taglineHi: string;
  icon: string;
  color: string;
  bgLight: string;
}

const COURSES: CourseOption[] = [
  {
    id: 'garbh_sanskar',
    titleEn: 'Garbh Sanskar',
    titleHi: 'गर्भ संस्कार',
    taglineEn: 'Womb connection, fetal brain stimulation & gentle birth',
    taglineHi: 'माह-दर-माह गर्भ संवाद एवं शिशु मस्तिष्क विकास',
    icon: '🤰',
    color: '#BE123C',
    bgLight: '#FFF1F2',
  },
  {
    id: 'beej_sanskar',
    titleEn: 'Beej Sanskar',
    titleHi: 'बीज संस्कार',
    taglineEn: 'Preconception cellular detox & prime oocyte vitality',
    taglineHi: 'गर्भधारण पूर्व पंचकर्म शुद्धि एवं सात्विक तैयारी',
    icon: '🌱',
    color: '#059669',
    bgLight: '#ECFDF5',
  },
  {
    id: 'garbhdhaan_sanskar',
    titleEn: 'Garbhadhaan Sanskar',
    titleHi: 'गर्भाधान संस्कार',
    taglineEn: 'Auspicious celestial timing & couple conception yoga',
    taglineHi: 'शुभ मुहूर्त, ऋतु काल एवं प्राकृतिक गर्भाधान साधना',
    icon: '🌸',
    color: '#7C3AED',
    bgLight: '#FAF5FF',
  },
  {
    id: 'astrology',
    titleEn: 'Astrology & Kundali',
    titleHi: 'ज्योतिष एवं कुंडली',
    taglineEn: 'Couple horoscope matching, Zoom consult & Kundali PDF',
    taglineHi: 'दंपत्ति कुंडली मिलान, ज़ूम परामर्श एवं कुंडली पीडीएफ',
    icon: '🪐',
    color: '#6D28D9',
    bgLight: '#F5F3FF',
  },
  {
    id: 'bal_sanskar',
    titleEn: 'Bal Sanskar',
    titleHi: 'बाल संस्कार',
    taglineEn: 'Infant development, Suvarna Prashan & cognitive care (0-2 Yrs)',
    taglineHi: 'नवजात शिशु संस्कार, सुवर्ण प्राशन एवं मेधा विकास (०-२ वर्ष)',
    icon: '👶',
    color: '#D97706',
    bgLight: '#FFFBEB',
  },
  {
    id: 'post_natal',
    titleEn: 'Post Natal Care',
    titleHi: 'प्रसूति पश्चात देखभाल',
    taglineEn: '42-day Sutika recovery, lactation diet & healing yoga',
    taglineHi: '४२-दिवसीय सूतिका स्वास्थ्य, दुग्धवर्धक आहार एवं योग',
    icon: '🤱',
    color: '#DB2777',
    bgLight: '#FDF2F8',
  },
  {
    id: 'prodigy',
    titleEn: 'Prodigy Programme (0-6 Yrs)',
    titleHi: 'प्रॉडिजी प्रोग्राम (०-६ वर्ष)',
    taglineEn: 'Age-slab sensory, motor & cognitive brain development',
    taglineHi: 'आयु-अनुसार संवेदी, मोटर एवं मस्तिष्क विकास गतिविधियां',
    icon: '🧠',
    color: '#0284C7',
    bgLight: '#F0F9FF',
  },
  {
    id: 'parenting',
    titleEn: 'Conscious Parenting',
    titleHi: 'सचेत अभिभावकत्व',
    taglineEn: 'Values, emotional intelligence & weekly expert mentorship',
    taglineHi: 'संस्कार, भावनात्मक बुद्धिमत्ता एवं विशेषज्ञ मार्गदर्शन',
    icon: '🏡',
    color: '#0D9488',
    bgLight: '#F0FDFA',
  },
];

interface CourseSwitcherModalProps {
  visible: boolean;
  onClose: () => void;
}

export const CourseSwitcherModal: React.FC<CourseSwitcherModalProps> = ({ visible, onClose }) => {
  const { i18n } = useTranslation();
  const isHindi = i18n.language?.startsWith('hi');
  const navigation = useNavigation<any>();

  const activeProgramId = useAuthStore(state => state.activeProgramId);
  const setActiveProgramId = useAuthStore(state => state.setActiveProgramId);
  const isProgramSubscribed = useAuthStore(state => state.isProgramSubscribed);
  const subscribedPrograms = useAuthStore(state => state.subscribedPrograms);

  const sortedCourses = React.useMemo(() => {
    return [...COURSES].sort((a, b) => {
      const aSub = isProgramSubscribed(a.id) || (a.id === 'garbhdhaan_sanskar' && isProgramSubscribed('garbhadhaan')) ? 1 : 0;
      const bSub = isProgramSubscribed(b.id) || (b.id === 'garbhdhaan_sanskar' && isProgramSubscribed('garbhadhaan')) ? 1 : 0;
      return bSub - aSub;
    });
  }, [subscribedPrograms, isProgramSubscribed]);

  React.useEffect(() => {
    if (visible) {
      useAuthStore.getState().fetchSubscriptionStatus().catch(() => {});
    }
  }, [visible]);

  const handleSelectCourse = async (courseId: string) => {
    const isSubscribed = isProgramSubscribed(courseId) || (courseId === 'garbhdhaan_sanskar' && isProgramSubscribed('garbhadhaan'));
    if (!isSubscribed) {
      handleExploreCourse(courseId);
      return;
    }
    await setActiveProgramId(courseId);
    onClose();
  };

  const handleExploreCourse = (courseId: string) => {
    onClose();
    const parent = navigation.getParent();
    const nav = parent || navigation;
    nav.navigate('Course', { courseId, initialTab: 'pricing' });
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.sheetContainer}>
          {/* Header */}
          <View style={styles.headerRow}>
            <View>
              <View style={styles.titleBadgeRow}>
                <Sparkles size={14} color="#BE123C" />
                <Text style={styles.headerSubtitle}>
                  {isHindi ? 'सक्रिय कोर्स चयन' : 'ACTIVE COURSE DASHBOARD'}
                </Text>
              </View>
              <Text style={styles.headerTitle}>
                {isHindi ? 'अपनी वैदिक यात्रा बदलें' : 'Switch Active Course'}
              </Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
              <X size={20} color="#64748B" />
            </TouchableOpacity>
          </View>

          <Text style={styles.hintText}>
            {isHindi
              ? 'एक ही खाते से अपने सभी खरीदे गए कोर्सेस में तुरंत स्विच करें। डैशबोर्ड, दैनिक गतिविधियां व कक्षाएं तदनुसार अनुकूलित होंगी।'
              : 'Switch seamlessly across your enrolled courses. Your home dashboard, daily activities & classes adapt instantly.'}
          </Text>

          {/* Courses List */}
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 20 }}>
            {sortedCourses.map((course) => {
              const isActive = activeProgramId === course.id || (activeProgramId === 'garbhadhaan' && course.id === 'garbhdhaan_sanskar');
              const isSubscribed = isProgramSubscribed(course.id) || (course.id === 'garbhdhaan_sanskar' && isProgramSubscribed('garbhadhaan'));

              return (
                <TouchableOpacity
                  key={course.id}
                  style={[
                    styles.courseCard,
                    isActive && { borderColor: course.color, backgroundColor: course.bgLight, borderWidth: 2 },
                  ]}
                  onPress={() => handleSelectCourse(course.id)}
                  activeOpacity={0.88}
                >
                  <View style={[styles.iconCircle, { backgroundColor: course.bgLight }]}>
                    <Text style={styles.iconEmoji}>{course.icon}</Text>
                  </View>

                  <View style={styles.cardContent}>
                    <View style={styles.cardTopRow}>
                      <Text style={[styles.courseTitle, isActive && { color: course.color }]}>
                        {isHindi ? course.titleHi : course.titleEn}
                      </Text>
                      {isSubscribed ? (
                        <View style={styles.subscribedPill}>
                          <ShieldCheck size={11} color="#059669" />
                          <Text style={styles.subscribedPillText}>
                            {isHindi ? 'सक्रिय' : 'Enrolled'}
                          </Text>
                        </View>
                      ) : (
                        <TouchableOpacity
                          style={styles.explorePill}
                          onPress={(e) => {
                            e.stopPropagation?.();
                            handleExploreCourse(course.id);
                          }}
                        >
                          <Text style={styles.explorePillText}>
                            {isHindi ? 'विवरण देखें ↗' : 'View Course ↗'}
                          </Text>
                        </TouchableOpacity>
                      )}
                    </View>

                    <Text style={styles.courseTagline} numberOfLines={2}>
                      {isHindi ? course.taglineHi : course.taglineEn}
                    </Text>

                    {isActive && (
                      <View style={[styles.activeStatusRow, { backgroundColor: course.color }]}>
                        <Check size={12} color="#FFFFFF" />
                        <Text style={styles.activeStatusText}>
                          {isHindi ? 'वर्तमान में सक्रिय डैशबोर्ड' : 'Currently Active on Dashboard'}
                        </Text>
                      </View>
                    )}
                  </View>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  sheetContainer: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    paddingHorizontal: 20,
    paddingTop: 20,
    maxHeight: '82%',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  titleBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginBottom: 2,
  },
  headerSubtitle: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#BE123C',
    letterSpacing: 0.5,
  },
  headerTitle: {
    fontSize: 19,
    fontWeight: '900',
    color: '#0F172A',
  },
  closeBtn: {
    padding: 6,
    backgroundColor: '#F1F5F9',
    borderRadius: 16,
  },
  hintText: {
    fontSize: 12,
    color: '#64748B',
    lineHeight: 17,
    marginBottom: 16,
    fontWeight: '500',
  },
  courseCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1.5,
    borderColor: '#F1F5F9',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  iconEmoji: {
    fontSize: 22,
  },
  cardContent: {
    flex: 1,
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 3,
  },
  courseTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0F172A',
  },
  subscribedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  subscribedPillText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#059669',
  },
  explorePill: {
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  explorePillText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#0284C7',
  },
  courseTagline: {
    fontSize: 11.5,
    color: '#64748B',
    lineHeight: 16,
    marginBottom: 6,
    fontWeight: '500',
  },
  activeStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    marginTop: 2,
  },
  activeStatusText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#FFFFFF',
  },
});
