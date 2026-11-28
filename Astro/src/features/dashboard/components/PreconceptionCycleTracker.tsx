import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  ScrollView,
  Image as RNImage,
} from 'react-native';
import { Sparkles, Calendar, Heart, ShieldCheck, ChevronRight, X, Clock, Flame, Activity } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import { useAuthStore } from '~/store/useAuthStore';

export const PreconceptionCycleTracker: React.FC = () => {
  const { i18n } = useTranslation();
  const isHindi = i18n.language?.startsWith('hi');
  const navigation = useNavigation<any>();
  const [showDetailModal, setShowDetailModal] = useState(false);
  const user = useAuthStore(state => state.user);

  // Follicular Phase details (Preconception Stage)
  const currentDay = 8;
  const totalDays = 28;
  const daysToOvulation = 5;

  return (
    <View style={styles.container}>
      {/* Hero Card */}
      <View style={styles.card}>
        {/* Phase Pill Header */}
        <View style={styles.headerRow}>
          <View style={styles.phaseBadge}>
            <Text style={styles.phaseEmoji}>🌸</Text>
            <Text style={styles.phaseBadgeText}>
              {isHindi ? 'फॉलिक्युलर चरण (दिन ६–१३)' : 'FOLLICULAR PHASE (Days 6–13)'}
            </Text>
          </View>

          <TouchableOpacity
            style={styles.trackerLinkBtn}
            onPress={() => {
              const parent = navigation.getParent();
              if (parent) {
                parent.navigate('FertilityTracker');
              } else {
                navigation.navigate('FertilityTracker');
              }
            }}
            activeOpacity={0.8}
          >
            <Text style={styles.trackerLinkText}>
              {isHindi ? 'विस्तृत कैलेंडर ↗' : 'Cycle Calendar ↗'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Big Phase Heading & Biological Focus */}
        <View style={styles.mainInfoBox}>
          <Text style={styles.phaseTitle}>
            {isHindi ? 'अण्डोत्सर्ग पूर्व तैयारी एवं बीज शुद्धि' : 'Oocyte Maturation & Seed Detox'}
          </Text>
          <Text style={styles.phaseSubtitle}>
            {isHindi
              ? 'एस्ट्रोजेन हार्मोन सक्रिय • गर्भाशय की आंतरिक परत पुष्ट हो रही है एवं श्रेष्ठ बीज निर्माण जारी है।'
              : 'Estrogen surge active • Endometrial lining thickening & prime oocyte maturation underway.'}
          </Text>
        </View>

        {/* 28-Day Menstrual & Fertility Cycle Progression Bar */}
        <View style={styles.cycleProgressSection}>
          <View style={styles.cycleLabelRow}>
            <Text style={styles.cycleDayLabel}>
              {isHindi ? `मासिक चक्र दिन ${currentDay} / ${totalDays}` : `Cycle Day ${currentDay} of ${totalDays}`}
            </Text>
            <View style={styles.fertileTag}>
              <Flame size={12} color="#D97706" />
              <Text style={styles.fertileTagText}>
                {isHindi ? `${daysToOvulation} दिन में उत्तम गर्भधान समय` : `Peak Fertility in ${daysToOvulation} Days`}
              </Text>
            </View>
          </View>

          {/* Segmented Phase Bar */}
          <View style={styles.progressBarTrack}>
            <View style={[styles.progressSegment, { flex: 5, backgroundColor: '#FDA4AF' }]} />
            <View style={[styles.progressSegment, { flex: 8, backgroundColor: '#E11D48' }]} />
            <View style={[styles.progressSegment, { flex: 3, backgroundColor: '#F59E0B' }]} />
            <View style={[styles.progressSegment, { flex: 12, backgroundColor: '#E2E8F0' }]} />
          </View>

          {/* Phase Indicators */}
          <View style={styles.phaseLegendRow}>
            <Text style={styles.legendTextDim}>{isHindi ? 'मासिक धर्म' : 'Menstrual'}</Text>
            <Text style={[styles.legendTextDim, { color: '#BE123C', fontWeight: '800' }]}>
              ● {isHindi ? 'फॉलिक्युलर (वर्तमान)' : 'Follicular (Active)'}
            </Text>
            <Text style={styles.legendTextDim}>{isHindi ? 'ओव्यूलेशन' : 'Ovulation'}</Text>
            <Text style={styles.legendTextDim}>{isHindi ? 'ल्यूटियल' : 'Luteal'}</Text>
          </View>
        </View>

        {/* Beej Shuddhi & Cellular Vitality Metrics Card */}
        <View style={styles.metricsGrid}>
          <View style={styles.metricItem}>
            <Text style={styles.metricLabel}>{isHindi ? 'बीज शुद्धि सूचकांक' : 'Beej Shuddhi Score'}</Text>
            <View style={styles.metricValRow}>
              <Text style={styles.metricValue}>88%</Text>
              <Text style={styles.metricSubTag}>✨ {isHindi ? 'सात्विक' : 'Pure'}</Text>
            </View>
            <Text style={styles.metricDesc}>
              {isHindi ? 'शुक्र व आर्तव धातु पोषण सक्रिय' : 'Shukra & Oocyte cellular detox'}
            </Text>
          </View>

          <View style={[styles.metricItem, { borderLeftWidth: 1, borderLeftColor: '#FEE2E2' }]}>
            <Text style={styles.metricLabel}>{isHindi ? 'दैनिक प्राणायाम' : 'Daily Pelvic Prana'}</Text>
            <View style={styles.metricValRow}>
              <Text style={styles.metricValue}>20m</Text>
              <Text style={[styles.metricSubTag, { color: '#059669', backgroundColor: '#D1FAE5' }]}>
                ✓ {isHindi ? 'पूर्ण' : 'Done'}
              </Text>
            </View>
            <Text style={styles.metricDesc}>
              {isHindi ? 'अपान वायु व गर्भाशय प्रवाह' : 'Apana Vayu & pelvic blood flow'}
            </Text>
          </View>
        </View>

        {/* Today's Preconception Ritual Guidance */}
        <TouchableOpacity
          style={styles.ritualGuidanceBox}
          activeOpacity={0.88}
          onPress={() => setShowDetailModal(true)}
        >
          <View style={styles.ritualIconCircle}>
            <Sparkles size={18} color="#BE123C" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.ritualHeading}>
              {isHindi ? 'आज का बीज संस्कार नियम (दिन ८)' : "Today's Beej Sanskar Protocol (Day 8)"}
            </Text>
            <Text style={styles.ritualText}>
              {isHindi
                ? 'शतावरी व अश्वगंधा क्षीरपाक लें। दंपत्ति स्वर योग एवं शांत बीज ध्यान से दिव्यता आमंत्रित करें।'
                : 'Shatavari & Medha herbal infusion. Practice Swara breathwork & couple meditation.'}
            </Text>
          </View>
          <ChevronRight size={18} color="#94A3B8" />
        </TouchableOpacity>
      </View>

      {/* Modal with Full Ayurvedic Follicular Guidance */}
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
                  {isHindi ? 'फॉलिक्युलर चरण एवं श्रेष्ठ संतान तैयारी' : 'Follicular Phase & Beej Sanskar'}
                </Text>
                <Text style={styles.modalSub}>
                  {isHindi ? 'आयुर्वेदिक एवं वैज्ञानिक गर्भधान संहिता' : 'Ayurvedic & Clinical Preconception Science'}
                </Text>
              </View>
              <TouchableOpacity onPress={() => setShowDetailModal(false)} style={styles.closeBtn}>
                <X size={20} color="#64748B" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 24 }}>
              <View style={styles.modalSectionCard}>
                <Text style={styles.modalSecTitle}>🧬 {isHindi ? 'फॉलिक्युलर चरण में क्या हो रहा है?' : 'What is Happening in Follicular Phase?'}</Text>
                <Text style={styles.modalSecBody}>
                  {isHindi
                    ? 'माहवारी समाप्त होने के बाद पीयूषिका ग्रंथि (Pituitary Gland) से FSH हार्मोन निकलता है जो डिम्बग्रंथि में कई फॉलिकल्स को विकसित करता है। इनमें से एक श्रेष्ठ फॉलिकल परिपक्व डिम्ब (Egg) बनता है। इस समय लिया गया सात्विक आहार सीधे होने वाले शिशु के डीएनए और स्वास्थ्य को आकार देता है।'
                    : 'Following menstruation, your pituitary gland releases Follicle Stimulating Hormone (FSH). This stimulates ovaries to produce multiple follicles, one of which matures into the prime egg. Sattvic Ayurvedic nutrition taken during this phase directly shapes the genetic quality and ojas of your future child.'}
                </Text>
              </View>

              <View style={styles.modalSectionCard}>
                <Text style={styles.modalSecTitle}>🥗 {isHindi ? 'अनुशंसित आहार व पेय' : 'Recommended Preconception Diet'}</Text>
                <Text style={styles.modalSecBullet}>• {isHindi ? 'गाय का शुद्ध ए२ घी: शुक्राणु व डिम्ब की झिल्ली को लचीला बनाता है।' : 'Pure A2 Cow Ghee: Enhances cell membrane fluidity of oocytes.'}</Text>
                <Text style={styles.modalSecBullet}>• {isHindi ? 'शतावरी घृत / क्षीरपाक: गर्भाशय की आंतरिक परत (Endometrium) को पुष्ट करता है।' : 'Shatavari Infusion: Thickens endometrial vascular beds for implantation.'}</Text>
                <Text style={styles.modalSecBullet}>• {isHindi ? 'अंकुरित मूंग, भीगे बादाम व अखरोट: प्राकृतिक एंटीऑक्सीडेंट से डीएनए की रक्षा।' : 'Soaked Almonds & Sprouted Moong: Rich in Zinc and Vitamin E to protect DNA.'}</Text>
              </View>

              <View style={styles.modalSectionCard}>
                <Text style={styles.modalSecTitle}>🧘 {isHindi ? 'दैनिक प्राणायाम व ध्यान' : 'Yoga & Mindful Rituals'}</Text>
                <Text style={styles.modalSecBullet}>• {isHindi ? 'भ्रामरी एवं अनुलोम विलोम: कोर्टिसोल (तनाव हार्मोन) को शांत करता है।' : 'Bhramari & Nadi Shodhana: Lowers stress cortisol and stabilizes endocrine rhythm.'}</Text>
                <Text style={styles.modalSecBullet}>• {isHindi ? 'बद्ध कोणासन (Butterfly Pose): पेल्विक क्षेत्र में रक्त प्रवाह ३०% तक बढ़ाता है।' : 'Baddha Konasana: Increases pelvic and ovarian micro-circulation.'}</Text>
                <Text style={styles.modalSecBullet}>• {isHindi ? 'दंपत्ति संकल्प ध्यान: श्रेष्ठ संस्कारयुक्त आत्मा के स्वागत का संकल्प।' : 'Couple Sankalpa Dhyan: Collective intention to invite a divine, healthy soul.'}</Text>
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
    borderColor: '#FFE4E6',
    shadowColor: '#BE123C',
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
    backgroundColor: '#FFF1F2',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FDA4AF',
  },
  phaseEmoji: {
    fontSize: 13,
    marginRight: 6,
  },
  phaseBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#BE123C',
    letterSpacing: 0.4,
  },
  trackerLinkBtn: {
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  trackerLinkText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0284C7',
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
  cycleProgressSection: {
    backgroundColor: '#FFF5F7',
    padding: 12,
    borderRadius: 14,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#FFE4E6',
  },
  cycleLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  cycleDayLabel: {
    fontSize: 13,
    fontWeight: '800',
    color: '#9F1239',
  },
  fertileTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  fertileTagText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#B45309',
  },
  progressBarTrack: {
    height: 8,
    borderRadius: 4,
    flexDirection: 'row',
    overflow: 'hidden',
    marginBottom: 6,
    gap: 2,
  },
  progressSegment: {
    height: '100%',
    borderRadius: 2,
  },
  phaseLegendRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  legendTextDim: {
    fontSize: 10,
    color: '#94A3B8',
    fontWeight: '600',
  },
  metricsGrid: {
    flexDirection: 'row',
    backgroundColor: '#FAFAFA',
    borderRadius: 14,
    padding: 10,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  metricItem: {
    flex: 1,
    paddingHorizontal: 8,
  },
  metricLabel: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '600',
    marginBottom: 2,
  },
  metricValRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 2,
  },
  metricValue: {
    fontSize: 18,
    fontWeight: '900',
    color: '#0F172A',
  },
  metricSubTag: {
    fontSize: 10,
    fontWeight: '800',
    color: '#BE123C',
    backgroundColor: '#FFE4E6',
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 6,
  },
  metricDesc: {
    fontSize: 10.5,
    color: '#94A3B8',
    fontWeight: '500',
  },
  ritualGuidanceBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF1F2',
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#FECDD3',
    gap: 10,
  },
  ritualIconCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#FFE4E6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  ritualHeading: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#9F1239',
    marginBottom: 2,
  },
  ritualText: {
    fontSize: 11,
    color: '#64748B',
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
    backgroundColor: '#FFF7F8',
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#FFE4E6',
  },
  modalSecTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#9F1239',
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
