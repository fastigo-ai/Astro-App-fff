import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  ScrollView,
} from 'react-native';
import { Sparkles, Calendar, Heart, ShieldCheck, ChevronRight, X, Award, Sun, Moon } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import { useAuthStore } from '~/store/useAuthStore';

export const InfantMilestoneTracker: React.FC = () => {
  const { i18n } = useTranslation();
  const isHindi = i18n.language?.startsWith('hi');
  const navigation = useNavigation<any>();
  const [showDetailModal, setShowDetailModal] = useState(false);
  const user = useAuthStore(state => state.user);
  const journeyData = useAuthStore(state => state.journeyData);

  // Auto-calculate baby age in months/weeks from baby_dob
  const computeBabyAgeLabel = () => {
    const dobRaw = user?.baby_dob || (journeyData as any)?.baby_dob;
    if (!dobRaw) return isHindi ? 'आयु अपडेट करें' : 'Set Baby DOB';
    const dob = new Date(dobRaw);
    if (isNaN(dob.getTime())) return String(dobRaw);
    const diffDays = Math.max(0, Math.floor((Date.now() - dob.getTime()) / 86400000));
    const months = Math.floor(diffDays / 30);
    const weeks = Math.floor(diffDays / 7);
    if (months >= 1) return isHindi ? `${months} माह` : `${months} ${months === 1 ? 'Month' : 'Months'}`;
    return isHindi ? `${weeks} सप्ताह` : `${weeks} ${weeks === 1 ? 'Week' : 'Weeks'}`;
  };

  const babyAge = computeBabyAgeLabel();

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        {/* Header Badge */}
        <View style={styles.headerRow}>
          <View style={styles.phaseBadge}>
            <Text style={styles.phaseEmoji}>👶</Text>
            <Text style={styles.phaseBadgeText}>
              {isHindi ? 'बाल संस्कार • ०-२ वर्ष' : 'BAL SANSKAR • 0-2 YEARS'}
            </Text>
          </View>

          <View style={styles.ageBadge}>
            <Text style={styles.ageBadgeText}>🍼 {babyAge}</Text>
          </View>
        </View>

        {/* Milestone Title */}
        <View style={styles.mainInfoBox}>
          <Text style={styles.phaseTitle}>
            {isHindi ? 'संवेदी विकास एवं श्रवण समन्वय' : 'Sensory Leaps & Audio Localization'}
          </Text>
          <Text style={styles.phaseSubtitle}>
            {isHindi
              ? 'शिशु अब ध्वनि की दिशा पहचान रहा है, हाथों की पकड़ मजबूत हो रही है एवं पहली मुस्कान से संवाद कर रहा है।'
              : 'Baby recognizes sound directions, demonstrates firm palmar grasp & responds with social babbles.'}
          </Text>
        </View>

        {/* 3 Pillars of Daily Infant Sanskar */}
        <View style={styles.milestonesGrid}>
          <View style={styles.milestoneItem}>
            <Text style={styles.milestoneIcon}>🌿</Text>
            <Text style={styles.milestoneHeading}>{isHindi ? 'सुवर्ण प्राशन' : 'Suvarna Prashan'}</Text>
            <Text style={styles.milestoneSub}>{isHindi ? 'प्रतिरक्षा व मेधा' : 'Immunity & IQ'}</Text>
          </View>
          <View style={[styles.milestoneItem, { borderLeftWidth: 1, borderRightWidth: 1, borderColor: '#FEF3C7' }]}>
            <Text style={styles.milestoneIcon}>💆</Text>
            <Text style={styles.milestoneHeading}>{isHindi ? 'शिशु अभ्यंग' : 'Shishu Abhyanga'}</Text>
            <Text style={styles.milestoneSub}>{isHindi ? 'अस्थि व मांसपेशी' : 'Muscle & Bones'}</Text>
          </View>
          <View style={styles.milestoneItem}>
            <Text style={styles.milestoneIcon}>🎶</Text>
            <Text style={styles.milestoneHeading}>{isHindi ? 'लोरी चिकित्सा' : 'Vedic Lullaby'}</Text>
            <Text style={styles.milestoneSub}>{isHindi ? 'गहरी सुखद निद्रा' : 'Deep Sleep'}</Text>
          </View>
        </View>

        {/* Daily Routine Guide CTA */}
        <TouchableOpacity
          style={styles.ritualGuidanceBox}
          activeOpacity={0.88}
          onPress={() => setShowDetailModal(true)}
        >
          <View style={styles.ritualIconCircle}>
            <Sparkles size={18} color="#D97706" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.ritualHeading}>
              {isHindi ? 'आज का शिशु संस्कार नियम' : "Today's Infant Sanskar Routine"}
            </Text>
            <Text style={styles.ritualText}>
              {isHindi
                ? 'कल्याण राग आधारित लोरी सुनाएं। गुनगुने बादाम तेल से १० मिनट हल्की मालिश करें।'
                : 'Play 432Hz Kalyani raaga lullaby. 10m gentle massage with warm organic almond oil.'}
            </Text>
          </View>
          <ChevronRight size={18} color="#94A3B8" />
        </TouchableOpacity>
      </View>

      {/* Modal with Full Bal Sanskar Guidance */}
      <Modal
        visible={showDetailModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowDetailModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>
                  {isHindi ? 'बाल संस्कार एवं शिशु संवेदी विकास' : 'Bal Sanskar & Infant Neuroscience'}
                </Text>
                <Text style={styles.modalSub}>
                  {isHindi ? '०-२ वर्ष में ९०% मस्तिष्क का विकास' : '90% Brain Architecture Forms in 0-2 Years'}
                </Text>
              </View>
              <TouchableOpacity onPress={() => setShowDetailModal(false)} style={styles.closeBtn}>
                <X size={20} color="#64748B" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 24 }}>
              <View style={styles.modalSectionCard}>
                <Text style={styles.modalSecTitle}>🧠 {isHindi ? 'आयुर्वेदिक व वैज्ञानिक महत्व' : 'Clinical & Vedic Foundations'}</Text>
                <Text style={styles.modalSecBody}>
                  {isHindi
                    ? 'जन्म के पहले दो वर्षों में प्रति सेकंड १० लाख नए न्यूरल कनेक्शन बनते हैं। प्यार भरा स्पर्श (अभ्यंग), सात्विक लोरी और सुवर्ण प्राशन शिशु की स्मृति, एकाग्रता और रोग प्रतिरोधक क्षमता को जीवनभर के लिए सुदृढ़ करते हैं।'
                    : 'Over 1 million new neural connections form every second in the first 2 years of life. Loving skin-to-skin touch, classical rhythmic lullabies, and herbal Suvarna Prashan build robust lifelong cognitive sharpness and cellular immunity.'}
                </Text>
              </View>

              <View style={styles.modalSectionCard}>
                <Text style={styles.modalSecTitle}>👶 {isHindi ? 'दैनिक आवश्यक संस्कार' : 'Daily Essential Sanskars'}</Text>
                <Text style={styles.modalSecBullet}>• {isHindi ? 'सुवर्ण प्राशन: पुष्य नक्षत्र व दैनिक बूंदें मेधा शक्ति तीव्र करती हैं।' : 'Suvarna Prashan: Gold nano-particles + Medhya herbs promote neuro-protection.'}</Text>
                <Text style={styles.modalSecBullet}>• {isHindi ? 'अभ्यंग (शिशु मालिश): रक्त संचार व मोटर स्किल्स के लिए अनिवार्य।' : 'Abhyanga: Gentle pressure stimulation stimulates motor coordination.'}</Text>
                <Text style={styles.modalSecBullet}>• {isHindi ? 'दृश्य व श्रवण कार्ड्स: रंग व आकृतियों से दृश्य तंत्रिकाओं का विकास।' : 'Sensory High-Contrast Cards: Stimulates optic nerve and visual tracking.'}</Text>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 16,
    marginBottom: 16,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 18,
    borderWidth: 1.5,
    borderColor: '#FEF3C7',
    shadowColor: '#D97706',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 3,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  phaseBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFBEB',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  phaseEmoji: {
    fontSize: 13,
    marginRight: 6,
  },
  phaseBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#B45309',
    letterSpacing: 0.4,
  },
  ageBadge: {
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  ageBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#334155',
  },
  mainInfoBox: {
    marginBottom: 14,
  },
  phaseTitle: {
    fontSize: 17,
    fontWeight: '900',
    color: '#0F172A',
    marginBottom: 4,
  },
  phaseSubtitle: {
    fontSize: 12.5,
    lineHeight: 18,
    color: '#64748B',
    fontWeight: '500',
  },
  milestonesGrid: {
    flexDirection: 'row',
    backgroundColor: '#FFFDF5',
    borderRadius: 14,
    padding: 10,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#FEF3C7',
  },
  milestoneItem: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  milestoneIcon: {
    fontSize: 18,
    marginBottom: 4,
  },
  milestoneHeading: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#92400E',
    marginBottom: 2,
    textAlign: 'center',
  },
  milestoneSub: {
    fontSize: 10,
    color: '#A16207',
    fontWeight: '500',
    textAlign: 'center',
  },
  ritualGuidanceBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFBEB',
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#FDE68A',
    gap: 10,
  },
  ritualIconCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#FEF3C7',
    justifyContent: 'center',
    alignItems: 'center',
  },
  ritualHeading: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#92400E',
    marginBottom: 2,
  },
  ritualText: {
    fontSize: 11,
    color: '#78350F',
    lineHeight: 16,
    fontWeight: '500',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    paddingBottom: 12,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '900',
    color: '#0F172A',
  },
  modalSub: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
    fontWeight: '500',
  },
  closeBtn: {
    padding: 4,
  },
  modalSectionCard: {
    backgroundColor: '#FFFDF5',
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#FEF3C7',
  },
  modalSecTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#92400E',
    marginBottom: 6,
  },
  modalSecBody: {
    fontSize: 12.5,
    color: '#334155',
    lineHeight: 19,
    fontWeight: '500',
  },
  modalSecBullet: {
    fontSize: 12,
    color: '#334155',
    lineHeight: 18,
    marginBottom: 4,
    fontWeight: '500',
  },
});
