import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, Dimensions } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { Headphones, BookOpen, ChevronRight } from 'lucide-react-native';
import { useAuthStore } from '~/store/useAuthStore';
import { api } from '~/shared/api';

const { width } = Dimensions.get('window');

const PROGRAM_BANNER_IMAGES: Record<string, { audio: any; library: any }> = {
  beej_sanskar: {
    audio: require('../../../assets/programs/beej_sanskar.jpg'),
    library: require('../../../assets/programs/garbhdhaan_sanskar.jpg'),
  },
  garbhdhaan_sanskar: {
    audio: require('../../../assets/programs/garbhdhaan_sanskar.jpg'),
    library: require('../../../assets/programs/beej_sanskar.jpg'),
  },
  garbhadhaan: {
    audio: require('../../../assets/programs/garbhdhaan_sanskar.jpg'),
    library: require('../../../assets/programs/beej_sanskar.jpg'),
  },
  bal_sanskar: {
    audio: require('../../../assets/programs/bal_sanskar.jpg'),
    library: require('../../../assets/programs/infant_care.jpg'),
  },
  parenting: {
    audio: require('../../../assets/programs/infant_care.jpg'),
    library: require('../../../assets/programs/bal_sanskar.jpg'),
  },
  prodigy: {
    audio: require('../../../assets/programs/bal_sanskar.jpg'),
    library: require('../../../assets/programs/consultations.jpg'),
  },
  post_natal: {
    audio: require('../../../assets/programs/infant_care.jpg'),
    library: require('../../../assets/programs/garbh_sanskar.jpg'),
  },
  astrology: {
    audio: require('../../../assets/programs/consultations.jpg'),
    library: require('../../../assets/programs/garbhdhaan_sanskar.jpg'),
  },
};

const DEFAULT_AUDIO_IMAGE = require('../../../assets/programs/garbh_sanskar.jpg');
const DEFAULT_LIBRARY_IMAGE = require('../../../assets/programs/consultations.jpg');

export interface GarbhSanskarLibraryBannersProps {
  audioImage?: any;
  libraryImage?: any;
}

export const GarbhSanskarLibraryBanners: React.FC<GarbhSanskarLibraryBannersProps> = ({
  audioImage,
  libraryImage,
}) => {
  const navigation = useNavigation<any>();
  const { i18n } = useTranslation();
  const isHindi = i18n.language === 'hi';
  const activeProgramId = useAuthStore((state) => state.activeProgramId);
  const [courseBannersMap, setCourseBannersMap] = useState<Record<string, any>>({});

  useEffect(() => {
    let mounted = true;
    api
      .get('/api/v1/content/ui-config')
      .then((res) => {
        if (!mounted) return;
        const cb = res?.data?.data?.courseBanners;
        if (cb && typeof cb === 'object') {
          setCourseBannersMap(cb);
        }
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, [activeProgramId]);

  const getBannersConfig = () => {
    switch (activeProgramId) {
      case 'beej_sanskar':
        return {
          audioSub: isHindi ? 'बीज संस्कार' : 'Beej Sanskar',
          audioTitle: isHindi ? 'ध्यान एवं मंत्र' : 'Dhyan & Audio',
          audioTap: isHindi ? 'बीज शुद्धि मंत्र सुनने के लिए टैप करें...' : 'Tap to listen to Beej mantras...',
          libTitle: isHindi ? 'बीज आहार एवं विधि' : 'Detox Protocols',
          libTap: isHindi ? 'पंचकर्म आहार व शुद्धि नियम पढ़ें...' : 'Tap to read Ayurvedic detox guides...',
        };
      case 'bal_sanskar':
        return {
          audioSub: isHindi ? 'बाल संस्कार' : 'Bal Sanskar',
          audioTitle: isHindi ? 'वैदिक लोरी व मंत्र' : 'Lullabies & Audio',
          audioTap: isHindi ? 'शिशु लोरी सुनने के लिए टैप करें...' : 'Tap to listen to soothing lullabies...',
          libTitle: isHindi ? 'शिशु संस्कार ज्ञान' : 'Infant Milestones',
          libTap: isHindi ? 'सुवर्ण प्राशन व संस्कार विधियां पढ़ें...' : 'Tap to read child milestone guides...',
        };
      case 'garbhdhaan_sanskar':
      case 'garbhadhaan':
        return {
          audioSub: isHindi ? 'गर्भाधान संस्कार' : 'Garbhadhaan Sanskar',
          audioTitle: isHindi ? 'संतान गोपाल स्तोत्र' : 'Sacred Chants & Audio',
          audioTap: isHindi ? 'पवित्र स्तोत्र सुनने के लिए टैप करें...' : 'Tap to listen to sacred mantras...',
          libTitle: isHindi ? 'मुहूर्त एवं विधि' : 'Muhurat & Asanas',
          libTap: isHindi ? 'गर्भाधान साधना व मुहूर्त पढ़ें...' : 'Tap to read auspicious muhurat guides...',
        };
      case 'parenting':
        return {
          audioSub: isHindi ? 'पेरेंटिंग' : 'Parenting',
          audioTitle: isHindi ? 'संस्कार व लोरी ऑडियो' : 'Values & Audio',
          audioTap: isHindi ? 'संतान वैल्यूज व शांत ध्वनियाँ सुनें...' : 'Tap for Santan values & calm audio...',
          libTitle: isHindi ? 'पेरेंटिंग लाइब्रेरी' : 'Parenting Stories',
          libTap: isHindi ? 'नैतिक कथाएं व पेरेंटिंग गाइड पढ़ें...' : 'Tap for moral stories & guides...',
        };
      case 'prodigy':
        return {
          audioSub: isHindi ? 'प्रॉडिजी' : 'Prodigy',
          audioTitle: isHindi ? 'ब्रेन व ध्वनि ऑडियो' : 'Brain & Phonetics',
          audioTap: isHindi ? '0–36 माह ध्वनि व राग सुनने के लिए टैप करें...' : 'Tap for cognitive & raga audio...',
          libTitle: isHindi ? 'न्यूरो गाइड्स' : 'Neuro Guides',
          libTap: isHindi ? '6 ब्रेन डोमेन व खेल गाइड पढ़ें...' : 'Tap for brain domain & play guides...',
        };
      case 'post_natal':
        return {
          audioSub: isHindi ? 'प्रसवोत्तर' : 'Post-Natal',
          audioTitle: isHindi ? 'रिकवरी व लोरी' : 'Healing & Lullabies',
          audioTap: isHindi ? 'सूतिका शांति व शिशु लोरी सुनें...' : 'Tap for recovery chants & lullabies...',
          libTitle: isHindi ? 'सूतिका लाइब्रेरी' : 'Recovery Library',
          libTap: isHindi ? 'लोई मालिश व पोषण गाइड पढ़ें...' : 'Tap for Loi massage & nutrition guides...',
        };
      case 'astrology':
        return {
          audioSub: isHindi ? 'ज्योतिष' : 'Astrology',
          audioTitle: isHindi ? 'ग्रह शांति मंत्र' : 'Grah Shanti Audio',
          audioTap: isHindi ? 'नक्षत्र व ग्रह शांति मंत्र सुनें...' : 'Tap for planetary & Nakshatra chants...',
          libTitle: isHindi ? 'ज्योतिष ग्रंथ' : 'Jyotish Library',
          libTap: isHindi ? 'वैदिक कुंडली व संस्कार ज्ञान पढ़ें...' : 'Tap for Vedic Kundali & Sanskar texts...',
        };
      default:
        return {
          audioSub: isHindi ? 'गर्भ संस्कार' : 'Garbh Sanskar',
          audioTitle: isHindi ? 'ऑडियो संगीत' : 'Audio',
          audioTap: isHindi ? 'सुनने के लिए टैप करें...' : 'Tap here to listen...',
          libTitle: isHindi ? 'लाइब्रेरी' : 'Library',
          libTap: isHindi ? 'कथाएं पढ़ने के लिए टैप करें...' : 'Tap to read sacred stories...',
        };
    }
  };

  const baseConfig = getBannersConfig();
  const normalizedKey = activeProgramId === 'garbhadhaan' ? 'garbhdhaan_sanskar' : activeProgramId;
  const remoteBanner =
    (activeProgramId && courseBannersMap[activeProgramId]) ||
    (normalizedKey && courseBannersMap[normalizedKey]) ||
    {};
  const config = {
    audioSub: remoteBanner.audioSub || baseConfig.audioSub,
    audioTitle: remoteBanner.audioTitle || baseConfig.audioTitle,
    audioTap: remoteBanner.audioTap || baseConfig.audioTap,
    libTitle: remoteBanner.libTitle || baseConfig.libTitle,
    libTap: remoteBanner.libTap || baseConfig.libTap,
  };
  const courseImgs = activeProgramId ? PROGRAM_BANNER_IMAGES[activeProgramId] : undefined;
  const resolvedAudioImg =
    (remoteBanner.audioImageUrl ? { uri: remoteBanner.audioImageUrl } : null) ||
    audioImage ||
    courseImgs?.audio ||
    DEFAULT_AUDIO_IMAGE;
  const resolvedLibraryImg =
    (remoteBanner.libraryImageUrl ? { uri: remoteBanner.libraryImageUrl } : null) ||
    libraryImage ||
    courseImgs?.library ||
    DEFAULT_LIBRARY_IMAGE;

  const handleAudioPress = () => {
    navigation.navigate('GarbhSanskarAudio');
  };

  const handleLibraryPress = () => {
    navigation.navigate('GarbhSanskarLibrary');
  };

  return (
    <View style={styles.container}>
      {/* ============================================================== */}
      {/* Box 1: Dynamic Audio Banner (Half Diagonal Image Ready) */}
      {/* ============================================================== */}
      <TouchableOpacity
        testID="banner-garbh-audio"
        style={[styles.bannerBox, styles.audioBanner]}
        activeOpacity={0.9}
        onPress={handleAudioPress}
      >
        {/* Left Half: Diagonal Image Container */}
        <View style={styles.imageHalfContainer}>
          <Image
            source={resolvedAudioImg}
            style={styles.bannerImage}
            resizeMode="cover"
          />
          {/* Diagonal Angle Divider Slice */}
          <View style={[styles.diagonalDivider, { backgroundColor: '#7C3AED' }]} />
        </View>

        {/* Right Half: Text & Action Content */}
        <View style={styles.rightContentArea}>
          <Text style={styles.audioSubheading}>
            {config.audioSub}
          </Text>
          <Text style={styles.audioScriptTitle}>
            {config.audioTitle}
          </Text>
          <View style={styles.tapPromptRow}>
            <Text style={styles.audioTapText}>
              {config.audioTap}
            </Text>
            <ChevronRight size={13} color="#E9D5FF" />
          </View>
        </View>

        {/* Small floating audio icon pill */}
        <View style={styles.floatingAudioIcon}>
          <Headphones size={18} color="#7C3AED" />
        </View>
      </TouchableOpacity>

      {/* ================================================================ */}
      {/* Box 2: Dynamic Library Banner (Half Diagonal Image Ready) */}
      {/* ================================================================ */}
      <TouchableOpacity
        testID="banner-garbh-library"
        style={[styles.bannerBox, styles.libraryBanner]}
        activeOpacity={0.9}
        onPress={handleLibraryPress}
      >
        {/* Left Half: Diagonal Image Container */}
        <View style={styles.imageHalfContainer}>
          <Image
            source={resolvedLibraryImg}
            style={styles.bannerImage}
            resizeMode="cover"
          />
          {/* Diagonal Angle Divider Slice */}
          <View style={[styles.diagonalDivider, { backgroundColor: '#FEF08A' }]} />
        </View>

        {/* Right Half: Hanging Sign & Content */}
        <View style={styles.rightContentArea}>
          {/* Chains for hanging sign effect */}
          <View style={styles.chainsRow}>
            <View style={styles.chainLink} />
            <View style={styles.chainLink} />
          </View>

          {/* Hanging Red Library Board */}
          <View style={styles.hangingSignBoard}>
            <Text style={styles.hangingSignText}>
              {config.libTitle}
            </Text>
          </View>

          <View style={styles.tapPromptRow}>
            <Text style={styles.libraryTapText}>
              {config.libTap}
            </Text>
            <ChevronRight size={13} color="#C2410C" />
          </View>
        </View>

        {/* Small floating book icon pill */}
        <View style={styles.floatingBookIcon}>
          <BookOpen size={18} color="#EA580C" />
        </View>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    marginVertical: 12,
    gap: 12,
  },
  bannerBox: {
    height: 114,
    borderRadius: 22,
    flexDirection: 'row',
    alignItems: 'center',
    position: 'relative',
    overflow: 'hidden',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 3,
  },
  audioBanner: {
    backgroundColor: '#7C3AED', // Deep Royal Violet matching top reference
  },
  libraryBanner: {
    backgroundColor: '#FEF08A', // Warm golden yellow matching bottom reference
    borderWidth: 1.5,
    borderColor: '#FDE047',
  },
  imageHalfContainer: {
    width: '44%',
    height: '100%',
    position: 'relative',
    overflow: 'hidden',
  },
  bannerImage: {
    width: '100%',
    height: '100%',
  },
  diagonalDivider: {
    position: 'absolute',
    top: -15,
    bottom: -15,
    right: -16,
    width: 34,
    transform: [{ skewX: '-14deg' }],
    zIndex: 2,
  },
  rightContentArea: {
    flex: 1,
    paddingLeft: 12,
    paddingRight: 40,
    justifyContent: 'center',
    zIndex: 3,
  },
  audioSubheading: {
    fontSize: 12.5,
    color: '#EDE9FE',
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  audioScriptTitle: {
    fontSize: 28,
    fontFamily: 'serif',
    fontWeight: '800',
    color: '#FFFFFF',
    fontStyle: 'italic',
    marginVertical: 1,
    letterSpacing: -0.5,
  },
  chainsRow: {
    flexDirection: 'row',
    gap: 46,
    paddingLeft: 12,
    marginBottom: -2,
  },
  chainLink: {
    width: 4,
    height: 8,
    backgroundColor: '#94A3B8',
    borderRadius: 2,
    borderWidth: 1,
    borderColor: '#64748B',
  },
  hangingSignBoard: {
    backgroundColor: '#DC2626', // Vibrant red hanging board
    paddingHorizontal: 16,
    paddingVertical: 5,
    borderRadius: 9,
    alignSelf: 'flex-start',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 3,
    borderWidth: 1.5,
    borderColor: '#B91C1C',
    marginBottom: 4,
  },
  hangingSignText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  tapPromptRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  audioTapText: {
    fontSize: 12,
    color: '#E9D5FF',
    fontWeight: '600',
  },
  libraryTapText: {
    fontSize: 11.5,
    color: '#9A3412',
    fontWeight: '700',
  },
  floatingAudioIcon: {
    position: 'absolute',
    top: 10,
    right: 12,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
    elevation: 2,
    zIndex: 4,
  },
  floatingBookIcon: {
    position: 'absolute',
    top: 10,
    right: 12,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#FED7AA',
    zIndex: 4,
  },
});
