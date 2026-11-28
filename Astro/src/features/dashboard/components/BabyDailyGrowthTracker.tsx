import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  ScrollView,
  Image as RNImage,
  Platform,
} from 'react-native';
import { Sparkles, X } from 'lucide-react-native';
import { useAuthStore } from '~/store/useAuthStore';
import { useTranslation } from 'react-i18next';

interface FruitComparison {
  week: number;
  fruit: string;
  emoji: string;
  length: string;
  weight: string;
  heartbeat: string;
  trimester: {
    en: string;
    hi: string;
  };
  daysLeft: number;
  milestone: {
    en: string;
    hi: string;
  };
  babyMessage: {
    en: string;
    hi: string;
  };
}

const GROWTH_MILESTONES: Record<number, FruitComparison> = {
  8: {
    week: 8,
    fruit: 'Raspberry',
    emoji: '🍓',
    length: '1.6 cm',
    weight: '~1.0 g',
    heartbeat: '150 bpm',
    trimester: { en: '1st Trimester', hi: 'पहला ट्राइमेस्टर' },
    daysLeft: 224,
    milestone: {
      en: 'Tiny webbed fingers & taste buds are forming! Baby already feels your calm, peaceful breathing.',
      hi: 'नन्हीं उंगलियां और स्वाद ग्रंथियां आकार ले रही हैं! शिशु आपकी शांत सांसों को महसूस कर रहा है।',
    },
    babyMessage: {
      en: 'Mumma, my tiny heart is beating at 150 beats per minute! I can feel your gentle breaths and calm thoughts.',
      hi: 'माँ, मेरा नन्हा दिल प्रति मिनट 150 बार धड़क रहा है! मैं आपकी गहरी सांसों और शांत विचारों को महसूस कर रहा हूँ।',
    },
  },
  12: {
    week: 12,
    fruit: 'Plum',
    emoji: '🍑',
    length: '5.4 cm',
    weight: '~14 g',
    heartbeat: '140 bpm',
    trimester: { en: '1st Trimester', hi: 'पहला ट्राइमेस्टर' },
    daysLeft: 196,
    milestone: {
      en: 'Reflexes are developing! Baby can curl tiny toes, make soft fists, and suck thumbs.',
      hi: 'रिफ्लेक्स विकसित हो रहे हैं! शिशु अपनी नन्हीं उंगलियां मोड़ सकता है और अंगूठा चूस सकता है।',
    },
    babyMessage: {
      en: "Mumma, I'm now curling my little toes and making tiny fists. Your joy reaches me like warm sunshine!",
      hi: 'माँ, अब मैं अपनी नन्हीं उंगलियां मोड़ रहा हूँ। आपकी खुशी मुझ तक सुनहरी धूप की तरह पहुँचती है!',
    },
  },
  16: {
    week: 16,
    fruit: 'Avocado',
    emoji: '🥑',
    length: '11.6 cm',
    weight: '~100 g',
    heartbeat: '140 bpm',
    trimester: { en: '2nd Trimester', hi: 'दूसरा ट्राइमेस्टर' },
    daysLeft: 168,
    milestone: {
      en: 'Eyes perceive light filtering through the womb! Baby loves listening when you chant sacred mantras.',
      hi: 'आंखें गर्भ से छनकर आती रोशनी महसूस कर सकती हैं! शिशु को आपके पवित्र मंत्र सुनना बहुत प्रिय है।',
    },
    babyMessage: {
      en: 'Mumma, my eyes can perceive light filtering through your belly, and I love listening when you chant sacred mantras.',
      hi: 'माँ, मेरी आंखें आपके पेट से छनकर आती रोशनी महसूस कर सकती हैं, और मुझे आपके मंत्र सुनना बहुत प्रिय है।',
    },
  },
  20: {
    week: 20,
    fruit: 'Banana',
    emoji: '🍌',
    length: '25.0 cm',
    weight: '~300 g',
    heartbeat: '135 bpm',
    trimester: { en: '2nd Trimester', hi: 'दूसरा ट्राइमेस्टर' },
    daysLeft: 140,
    milestone: {
      en: 'Halfway there! Baby makes sweet flutter kicks and recognizes Mumma & Papa voices clearly.',
      hi: 'आधा सफर पूरा! शिशु अब हल्की हलचल करता है और माता-पिता की आवाज स्पष्ट पहचानता है।',
    },
    babyMessage: {
      en: 'Mumma, we are halfway there! Did you feel that flutter? That was me giving you a high-five from the womb!',
      hi: 'माँ, आधा सफर पूरा हुआ! क्या आपने वह हल्की हलचल महसूस की? मैंने आपको गर्भ से प्यार भरा इशारा किया था!',
    },
  },
  24: {
    week: 24,
    fruit: 'Corn Ear',
    emoji: '🌽',
    length: '30.0 cm',
    weight: '~600 g',
    heartbeat: '130 bpm',
    trimester: { en: '2nd Trimester', hi: 'दूसरा ट्राइमेस्टर' },
    daysLeft: 112,
    milestone: {
      en: 'Hearing is fully sharp! Classical raagas and peaceful sounds promote alpha brain waves.',
      hi: 'सुनने की शक्ति तीव्र है! शास्त्रीय संगीत व शांत ध्वनियां शिशु के मस्तिष्क में एकाग्रता लाती हैं।',
    },
    babyMessage: {
      en: 'Mumma, my hearing is fully sharp now! When Papa speaks or classical raagas play, I dance and turn around.',
      hi: 'माँ, मेरी सुनने की शक्ति तीव्र हो गई है! जब पापा बोलते हैं या शास्त्रीय संगीत बजता है, मैं खुशी से घूमता हूँ।',
    },
  },
  29: {
    week: 29,
    fruit: 'Butternut Squash',
    emoji: '🥥',
    length: '38.6 cm',
    weight: '~1.2 kg',
    heartbeat: '125 bpm',
    trimester: { en: '3rd Trimester', hi: 'तीसरा ट्राइमेस्टर' },
    daysLeft: 74,
    milestone: {
      en: 'Rapid brain synapses & REM dream cycles! White vernix keeps delicate skin baby-soft.',
      hi: 'मस्तिष्क का तीव्र विकास और मीठे सपने! वर्निक्स शिशु की त्वचा को सुरक्षित व कोमल बनाए रखता है।',
    },
    babyMessage: {
      en: "Mumma, I am coming in ~10 weeks! Do you remember the white vernix I told you about? It's keeping my skin soft as I prepare to meet you.",
      hi: 'माँ, मैं लगभग 10 हफ्तों में आ रहा हूँ! मेरी त्वचा कोमल हो रही है और मैं आपसे मिलने के लिए तैयार हो रहा हूँ।',
    },
  },
  34: {
    week: 34,
    fruit: 'Cantaloupe Melon',
    emoji: '🍈',
    length: '45.0 cm',
    weight: '~2.1 kg',
    heartbeat: '120 bpm',
    trimester: { en: '3rd Trimester', hi: 'तीसरा ट्राइमेस्टर' },
    daysLeft: 42,
    milestone: {
      en: 'Lungs mature rapidly. Baby practices breathing movements & experiences deep rest in the womb.',
      hi: 'फेफड़े परिपक्व हो रहे हैं। शिशु सांस लेने का अभ्यास करता है और शांत निद्रा में रहता है।',
    },
    babyMessage: {
      en: 'Mumma, I now have peaceful dream cycles inside your warm womb. Keep playing calm melodies for me!',
      hi: 'माँ, अब मैं आपके शांत गर्भ में मीठे सपने देखता हूँ। मेरे लिए शांतिदायक संगीत बजाते रहिएगा!',
    },
  },
  38: {
    week: 38,
    fruit: 'Sweet Watermelon',
    emoji: '🍉',
    length: '50.0 cm',
    weight: '~3.2 kg',
    heartbeat: '120 bpm',
    trimester: { en: '3rd Trimester', hi: 'तीसरा ट्राइमेस्टर' },
    daysLeft: 14,
    milestone: {
      en: 'Full term blessing! Baby is head-down, blessed with Vedic virtues and ready to meet you.',
      hi: 'शुभ आगमन का समय! शिशु सभी वैदिक संस्कारों से पोषित होकर आपकी बाहों में आने को तैयार है।',
    },
    babyMessage: {
      en: "Mumma, all my Vedic sanskars and blessings are with me. I can't wait to look into your eyes and hold your finger!",
      hi: 'माँ, मुझे आपके सभी संस्कार और आशीर्वाद मिल चुके हैं। मैं बस आपकी बाहों में आने का इंतजार कर रहा हूँ!',
    },
  },
};

export const BabyDailyGrowthTracker: React.FC = () => {
  const { i18n } = useTranslation();
  const isHindi = i18n.language?.startsWith('hi') ?? false;

  const journeyData = useAuthStore((state) => state.journeyData);
  const user = useAuthStore((state) => state.user);

  // Compute current pregnancy week (default to week 8 or calculated)
  const calculateCurrentWeek = () => {
    if (journeyData?.confirmed_month) {
      return Math.min(39, Math.max(8, (journeyData.confirmed_month - 1) * 4 + 3));
    }
    if (user?.lmp_date) {
      const lmp = new Date(user.lmp_date);
      const diffMs = Date.now() - lmp.getTime();
      const weeks = Math.floor(diffMs / (7 * 24 * 60 * 60 * 1000));
      if (weeks >= 4 && weeks <= 42) return weeks;
    }
    return 8; // Default week 8
  };

  const currentWeek = calculateCurrentWeek();
  const currentDay = 4; // Day 4 of the running week

  // Find nearest milestone
  const milestoneKeys = [8, 12, 16, 20, 24, 29, 34, 38];
  const closestWeekKey = milestoneKeys.reduce((prev, curr) =>
    Math.abs(curr - currentWeek) < Math.abs(prev - currentWeek) ? curr : prev
  );

  const data = GROWTH_MILESTONES[closestWeekKey] || GROWTH_MILESTONES[8];
  const [showLetterModal, setShowLetterModal] = useState(false);

  // Calculate pregnancy progress percentage
  const journeyPercent = Math.min(100, Math.max(5, Math.round((currentWeek / 40) * 100)));

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        {/* Top Centered Week & Trimester Badge */}
        <View style={styles.topHeader}>
          <View style={styles.weekTrimesterPill}>
            <Text style={styles.weekTrimesterText}>
              Week {currentWeek} · {isHindi ? data.trimester.hi : data.trimester.en}
            </Text>
          </View>
          <Text style={styles.trackerSubtitle}>
            {isHindi ? 'शिशु का दैनिक विकास' : 'Baby Daily Growth Tracker'}
          </Text>
        </View>

        {/* Hero Visual Row: Fetus <---> Fruit Comparison Dishes */}
        <View style={styles.visualCirclesRow}>
          {/* Baby Fetus Frosted Dish */}
          <View style={styles.avatarDish}>
            <RNImage
              source={require('../../../assets/images/baby_cute.png')}
              style={styles.avatarDishImg}
              resizeMode="contain"
            />
          </View>

          {/* Curved Dashed Connector Arrow */}
          <View style={styles.dashedArrowBox}>
            <Text style={styles.dashedArrowText}>- - - - ›</Text>
          </View>

          {/* Fruit Frosted Dish */}
          <View style={styles.avatarDish}>
            <Text style={styles.fruitEmoji}>{data.emoji}</Text>
          </View>
        </View>

        {/* Size Metaphor Headline - Clean & Elegant Typography */}
        <Text style={styles.sizeHeadline}>
          {isHindi ? `आकार: ${data.fruit}` : `Size of a ${data.fruit}`}
        </Text>

        {/* Bento Vital Stats Pills (Green, Peach, Soft Pink) */}
        <View style={styles.bentoPillsRow}>
          {/* Length */}
          <View style={[styles.bentoPill, styles.pillGreen]}>
            <View style={styles.pillStatHeader}>
              <Text style={styles.pillIcon}>📏</Text>
              <Text style={styles.pillValue}>{data.length}</Text>
            </View>
            <Text style={styles.pillLabel}>{isHindi ? 'लंबाई' : 'LENGTH'}</Text>
          </View>

          {/* Weight */}
          <View style={[styles.bentoPill, styles.pillPeach]}>
            <View style={styles.pillStatHeader}>
              <Text style={styles.pillIcon}>⚖️</Text>
              <Text style={styles.pillValue}>{data.weight}</Text>
            </View>
            <Text style={styles.pillLabel}>{isHindi ? 'वजन' : 'WEIGHT'}</Text>
          </View>

          {/* Fetal Heartbeat */}
          <View style={[styles.bentoPill, styles.pillPink]}>
            <View style={styles.pillStatHeader}>
              <Text style={styles.pillIcon}>❤️</Text>
              <Text style={styles.pillValue}>{data.heartbeat}</Text>
            </View>
            <Text style={styles.pillLabel}>{isHindi ? 'धड़कन' : 'HEARTBEAT'}</Text>
          </View>
        </View>

        {/* Today's Miracle Milestone Card - Airy, Soft Cream Background */}
        <View style={styles.milestoneCard}>
          <View style={styles.milestoneHeaderRow}>
            <Sparkles size={14} color="#B45309" />
            <Text style={styles.milestoneHeaderTitle}>
              {isHindi ? 'आज का दिव्य विकास' : "Today's Miracle Milestone"}
            </Text>
          </View>
          <Text style={styles.milestoneText}>
            {isHindi ? data.milestone.hi : data.milestone.en}
          </Text>
        </View>

        {/* Journey Progress Bar & Letter CTA */}
        <View style={styles.bottomSection}>
          <View style={styles.bottomRow}>
            <Text style={styles.daysLeftText}>
              ⏳ {data.daysLeft} {isHindi ? 'दिन शेष' : 'days left till birth'}
            </Text>
            <TouchableOpacity
              onPress={() => setShowLetterModal(true)}
              activeOpacity={0.7}
              style={styles.letterTrigger}
              accessibilityRole="button"
              accessibilityLabel="Read Full Letter from Womb"
            >
              <Text style={styles.letterTriggerText}>
                {isHindi ? 'गर्भ से पूरा पत्र पढ़ें >' : 'Read Full Letter from Womb >'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Visual Progress Bar (Warm Terracotta Fill) */}
          <View style={styles.progressBarTrack}>
            <View style={[styles.progressBarFill, { width: `${journeyPercent}%` }]} />
          </View>

          <Text style={styles.progressPercentSubtext}>
            {journeyPercent}% {isHindi ? 'सफर पूर्ण' : 'Journey Completed'}
          </Text>
        </View>
      </View>

      {/* Full Letter from Womb Modal */}
      <Modal
        visible={showLetterModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowLetterModal(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.letterModalCard}>
            <View style={styles.letterModalHeader}>
              <View style={styles.letterHeaderTitleCol}>
                <Text style={styles.letterHeaderHeart}>💖</Text>
                <Text style={styles.letterHeaderTitle}>
                  {isHindi ? 'गर्भ से माँ के नाम पावन पत्र' : 'A Letter from the Womb to Mumma'}
                </Text>
              </View>
              <TouchableOpacity onPress={() => setShowLetterModal(false)} style={styles.closeBtn}>
                <X size={20} color="#4B5563" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.letterModalScroll} showsVerticalScrollIndicator={false}>
              <View style={styles.letterContentCard}>
                <Text style={styles.letterSalutation}>
                  {isHindi ? 'मेरी प्यारी माँ,' : 'Dearest Mumma,'}
                </Text>
                <Text style={styles.letterBodyParagraph}>
                  {isHindi ? data.babyMessage.hi : data.babyMessage.en}
                </Text>
                <Text style={styles.letterBodyParagraph}>
                  {isHindi
                    ? 'जब आप शांत मन से ध्यान करती हैं और शास्त्रीय राग सुनती हैं, तो मेरी चेतना को अद्भुत ऊर्जा मिलती है। आपका हर विचार मेरे मन और संस्कारों को संवार रहा है।'
                    : 'Whenever you breathe calmly, practice Garbhsanskar, and listen to sacred raagas, a wave of warmth envelops me in the womb. Every peaceful thought of yours is shaping my future intelligence and virtues.'}
                </Text>
                <Text style={styles.letterSignOff}>
                  {isHindi ? 'सदा आपका नन्हा फरिश्ता 🌸' : 'Forever your blessed little angel 🌸'}
                </Text>
              </View>

              <TouchableOpacity
                style={styles.closeLetterModalBtn}
                onPress={() => setShowLetterModal(false)}
                activeOpacity={0.85}
              >
                <Text style={styles.closeLetterModalBtnText}>
                  {isHindi ? 'सप्रेम आशीर्वाद सहित बंद करें' : 'Send Love to Baby & Close'}
                </Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    marginVertical: 8,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    padding: 20,
    borderWidth: 1,
    borderColor: '#F0ECE4',
    shadowColor: '#382B22',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 2,
  },
  topHeader: {
    alignItems: 'center',
    marginBottom: 12,
  },
  weekTrimesterPill: {
    backgroundColor: '#F5EBE1',
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 16,
    marginBottom: 6,
  },
  weekTrimesterText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#7C583F',
  },
  trackerSubtitle: {
    fontSize: 12,
    fontWeight: '500',
    color: '#8C827A',
    textAlign: 'center',
  },
  visualCirclesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    marginVertical: 6,
  },
  avatarDish: {
    width: 74,
    height: 74,
    borderRadius: 37,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#F1EBE4',
    shadowColor: '#5C4436',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  avatarDishImg: {
    width: 50,
    height: 50,
  },
  fruitEmoji: {
    fontSize: 36,
  },
  dashedArrowBox: {
    paddingHorizontal: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dashedArrowText: {
    fontSize: 15,
    color: '#B5A89E',
    letterSpacing: 2,
    fontWeight: '600',
  },
  sizeHeadline: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1E1915',
    textAlign: 'center',
    marginTop: 10,
    marginBottom: 14,
    letterSpacing: -0.3,
    fontFamily: Platform.select({ ios: 'Georgia', android: 'serif', default: 'serif' }),
  },
  bentoPillsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  bentoPill: {
    flex: 1,
    borderRadius: 22,
    paddingVertical: 10,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#382B22',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 1,
  },
  pillGreen: {
    backgroundColor: '#CDE2D4',
  },
  pillPeach: {
    backgroundColor: '#F8D9BF',
  },
  pillPink: {
    backgroundColor: '#FBD2D7',
  },
  pillStatHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 3,
  },
  pillIcon: {
    fontSize: 13,
  },
  pillValue: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#26201B',
  },
  pillLabel: {
    fontSize: 9.5,
    fontWeight: '700',
    color: '#635347',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  milestoneCard: {
    backgroundColor: '#FAF4EC',
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: '#EFE5D5',
    marginBottom: 12,
  },
  milestoneHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  milestoneHeaderTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#7C4A21',
  },
  milestoneText: {
    fontSize: 12.5,
    lineHeight: 18.5,
    color: '#423328',
    fontWeight: '400',
  },
  bottomSection: {
    paddingTop: 2,
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  daysLeftText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#4A3B32',
  },
  letterTrigger: {
    paddingVertical: 2,
  },
  letterTriggerText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#241D17',
  },
  progressBarTrack: {
    height: 6,
    backgroundColor: '#EDE5DB',
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 6,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#E07A5F',
    borderRadius: 3,
  },
  progressPercentSubtext: {
    fontSize: 11,
    color: '#7D7065',
    fontWeight: '500',
    textAlign: 'center',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 20,
  },
  letterModalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 20,
    maxHeight: '80%',
  },
  letterModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  letterHeaderTitleCol: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  letterHeaderHeart: {
    fontSize: 20,
  },
  letterHeaderTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#1F2937',
    flex: 1,
  },
  closeBtn: {
    padding: 4,
  },
  letterModalScroll: {
    marginTop: 4,
  },
  letterContentCard: {
    backgroundColor: '#FFF9FA',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#FCE7F3',
  },
  letterSalutation: {
    fontSize: 15,
    fontWeight: '800',
    color: '#9F1239',
    marginBottom: 8,
  },
  letterBodyParagraph: {
    fontSize: 13,
    lineHeight: 20,
    color: '#374151',
    marginBottom: 10,
  },
  letterSignOff: {
    fontSize: 13,
    fontWeight: '700',
    color: '#BE185D',
    marginTop: 6,
    fontStyle: 'italic',
  },
  closeLetterModalBtn: {
    backgroundColor: '#1E1B4B',
    paddingVertical: 12,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 16,
  },
  closeLetterModalBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
});
