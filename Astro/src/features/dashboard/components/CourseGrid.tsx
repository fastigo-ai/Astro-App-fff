import React, { useRef, useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image as RNImage, Dimensions, Animated, FlatList } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { CheckCircle2, Sparkles } from 'lucide-react-native';
import { useAuthStore } from '~/store/useAuthStore';
import { pastelPalette } from '~/shared/theme';

const { width } = Dimensions.get('window');
const CARD_WIDTH = width * 0.75; 
const SPACING = (width - CARD_WIDTH) / 2; 

const COURSES = [
  {
    id: 'beej_sanskar',
    title: 'Beej Sanskar',
    subtitle: 'Before Conception • 150 Days',
    bullets: [
      '• Ayurvedic, Diet, Yoga & Astrologer Consults',
      '• Fertility Tracker, Recipes & Kumbhaka',
      '• 10-Category Daily Couple Programme',
    ],
    badge: '150 DAYS',
    badgeBg: pastelPalette.softSlateBlue,
    price: '₹31,000',
    color: pastelPalette.softSlateBlue,
    image: require('../../../assets/programs/beej_sanskar.jpg'),
  },
  {
    id: 'garbhdhaan_sanskar',
    title: 'Garbhadhan',
    subtitle: 'Conception • 90 Days',
    bullets: [
      '• Auspicious Muhurat Time Windows',
      '• Live Sankalp & Gynaecologist Session',
      '• Sahayata Sakhi Companion Support',
    ],
    badge: '90 DAYS',
    badgeBg: pastelPalette.softSlateBlue,
    price: '₹11,000',
    color: pastelPalette.softSlateBlue,
    image: require('../../../assets/programs/garbhdhaan_sanskar.jpg'),
  },
  {
    id: 'garbh_sanskar',
    title: 'Garbh Sanskar',
    subtitle: 'Pregnancy • 9 Months',
    bullets: [
      '• Garbhdivyam (Elite), Garbhprabha, Garbhankur',
      '• Vedic Rituals, Garbh Samwad & Ragas',
      '• Doctor Corner, Brainopedia & Live Classes',
    ],
    badge: 'POPULAR',
    badgeBg: pastelPalette.softCoralRose,
    price: '₹25,000 (Elite)',
    color: pastelPalette.softCoralRose,
    image: require('../../../assets/programs/garbh_sanskar.jpg'),
  },
  {
    id: 'astrology',
    title: 'Astrology & Kundali',
    subtitle: 'All Stages • Consultation',
    bullets: [
      '• Both Partners Birth Form & Zoom Consult',
      '• Horoscope Analysis, Gemstone & Remedies',
      '• With Kundali PDF (₹3,100) / Without (₹2,100)',
    ],
    badge: 'JYOTISH',
    badgeBg: pastelPalette.softPlumOrchid,
    price: '₹2,100 – ₹3,100',
    color: pastelPalette.softPlumOrchid,
    image: require('../../../assets/programs/consultations.jpg'),
  },
  {
    id: 'bal_sanskar',
    title: 'Bal Sanskar',
    subtitle: 'Child • 6 Vedic Rituals',
    bullets: [
      '• Naamkaran (Nakshatra & Numerology)',
      '• Nishkraman, Annaprashan, Vidyarambh',
      '• Story Library, Shloka Audio & IQ Tools',
    ],
    badge: 'CEREMONY',
    badgeBg: pastelPalette.softMutedTeal,
    price: '₹11,000',
    color: pastelPalette.softMutedTeal,
    image: require('../../../assets/programs/bal_sanskar.jpg'),
  },
  {
    id: 'post_natal',
    title: 'Post-Natal Care',
    subtitle: 'After Childbirth • 5 Months',
    bullets: [
      '• Normal / C-Section Registration & Recovery',
      '• 7 Trackers (Weight, Sleep, Feeding, Diary)',
      '• Loi Massage, Lactation & Meri Apni Sakhi',
    ],
    badge: '5 MONTHS',
    badgeBg: pastelPalette.softTaupeMocha,
    price: '₹11,000',
    color: pastelPalette.softTaupeMocha,
    image: require('../../../assets/programs/infant_care.jpg'),
  },
  {
    id: 'prodigy',
    title: 'Prodigy',
    subtitle: 'Child (0–6 Years) • Age Slabs',
    bullets: [
      '• 5 Age Slabs (0–6m to 24–36m) + Kit Option',
      '• Sensory, Motor, Cognitive & Language',
      '• Activity Videos, Written Guides & Experts',
    ],
    badge: 'PRODIGY',
    badgeBg: pastelPalette.softSlateBlue,
    price: '₹2,50,000',
    color: pastelPalette.softSlateBlue,
    image: require('../../../assets/programs/bal_sanskar.jpg'),
  },
  {
    id: 'parenting',
    title: 'Parenting',
    subtitle: 'Parents • 11 Modules',
    bullets: [
      '• 11 Modules + Santan Values (Astro Parenting)',
      '• Discipline & Mera Sitara Progress Tracker',
      '• Weekly Goals & Expert Q&A Support',
    ],
    badge: '11 MODULES',
    badgeBg: pastelPalette.softCoralRose,
    price: '₹30,000',
    color: pastelPalette.softCoralRose,
    image: require('../../../assets/programs/bal_sanskar.jpg'),
  },
];

export const CourseGrid = () => {
  const navigation = useNavigation<any>();
  const scrollX = useRef(new Animated.Value(0)).current;
  const flatListRef = useRef<any>(null);
  const [currentIndex, setCurrentIndex] = useState(0);

  // Auto-swipe logic
  useEffect(() => {
    const timer = setInterval(() => {
      let nextIndex = currentIndex + 1;
      if (nextIndex >= COURSES.length) {
        nextIndex = 0;
      }
      if (flatListRef.current) {
        flatListRef.current.scrollToIndex({ index: nextIndex, animated: true });
      }
      setCurrentIndex(nextIndex);
    }, 4000); // Swipes every 4 seconds

    return () => clearInterval(timer);
  }, [currentIndex]);

  const onViewableItemsChanged = useRef(({ viewableItems }: any) => {
    if (viewableItems.length > 0) {
      setCurrentIndex(viewableItems[0].index);
    }
  }).current;

  const viewabilityConfig = useRef({ itemVisiblePercentThreshold: 50 }).current;

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.sectionTitle}>Explore Programs</Text>
        <TouchableOpacity onPress={() => navigation.navigate('AllPrograms')}>
          <Text style={styles.seeAllText}>See all</Text>
        </TouchableOpacity>
      </View>

      <Animated.FlatList 
        ref={flatListRef}
        data={COURSES}
        keyExtractor={(item) => item.id}
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={CARD_WIDTH}
        snapToAlignment="center"
        decelerationRate="fast"
        disableIntervalMomentum={true}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
        contentContainerStyle={{ paddingHorizontal: SPACING }}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { x: scrollX } } }],
          { useNativeDriver: false } // Kept false to support dot width/color animation
        )}
        scrollEventThrottle={16}
        renderItem={({ item, index }) => {
          const inputRange = [
            (index - 1) * CARD_WIDTH,
            index * CARD_WIDTH,
            (index + 1) * CARD_WIDTH,
          ];

          const scale = scrollX.interpolate({
            inputRange,
            outputRange: [0.85, 1, 0.85],
            extrapolate: 'clamp',
          });

          const opacity = scrollX.interpolate({
            inputRange,
            outputRange: [0.5, 1, 0.5],
            extrapolate: 'clamp',
          });

          const isSubscribed = useAuthStore.getState().isProgramSubscribed(item.id);
          return (
            <View style={{ width: CARD_WIDTH }}>
              <Animated.View style={[styles.cardWrapper, { transform: [{ scale }], opacity }]}>
                <TouchableOpacity 
                  style={[styles.card, isSubscribed && { borderColor: '#BBF7D0', borderWidth: 2 }]} 
                  activeOpacity={0.9}
                  onPress={() => {
                    navigation.navigate('Course', { courseId: item.id });
                  }}
                >
                  <View style={styles.imageContainer}>
                    <RNImage 
                      source={item.image} 
                      style={styles.cardImage} 
                      resizeMode="cover"
                    />
                    <View style={styles.floatingIconBadge}>
                      <Sparkles size={14} color={isSubscribed ? '#16A34A' : item.badgeBg} />
                    </View>
                    <View style={[styles.floatingTextBadge, { backgroundColor: isSubscribed ? '#DCFCE7' : item.badgeBg }]}>
                      <Text style={[styles.floatingBadgeText, { color: isSubscribed ? '#15803D' : '#FFFFFF' }]}>
                        {isSubscribed ? '✓ ACTIVE MEMBER' : item.badge}
                      </Text>
                    </View>
                  </View>
                  
                  <View style={styles.cardContent}>
                    <Text style={styles.courseTitle}>{item.title}</Text>
                    <Text style={[styles.courseSubtitle, { color: item.badgeBg }]}>{item.subtitle}</Text>
                    
                    {/* Concise 2-3 Bullet Points */}
                    <View style={styles.bulletsContainer}>
                      {item.bullets.map((bullet, bIdx) => (
                        <Text key={bIdx} style={styles.bulletItem} numberOfLines={1}>
                          {bullet}
                        </Text>
                      ))}
                    </View>

                    <View style={styles.cardFooter}>
                      <View style={styles.checkRow}>
                        <CheckCircle2 size={14} color={isSubscribed ? '#16A34A' : item.badgeBg} />
                        <Text style={[styles.checkText, isSubscribed && { color: '#15803D', fontWeight: '700' }]}>
                          {isSubscribed ? 'Access Unlocked' : `Enroll from ${item.price}`}
                        </Text>
                      </View>
                    </View>
                  </View>
                </TouchableOpacity>
              </Animated.View>
            </View>
          );
        }}
      />

      {/* Pagination Dots */}
      <View style={styles.paginationContainer}>
        {COURSES.map((_, index) => {
          const inputRange = [
            (index - 1) * CARD_WIDTH,
            index * CARD_WIDTH,
            (index + 1) * CARD_WIDTH,
          ];

          const dotWidth = scrollX.interpolate({
            inputRange,
            outputRange: [8, 24, 8],
            extrapolate: 'clamp',
          });

          const dotColor = scrollX.interpolate({
            inputRange,
            outputRange: ['#F3E8FF', pastelPalette.softCoralRose, '#F3E8FF'], 
            extrapolate: 'clamp',
          });

          return (
            <Animated.View
              key={index}
              style={[
                styles.dot,
                { width: dotWidth, backgroundColor: dotColor as any }
              ]}
            />
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'transparent',
    paddingBottom: 24,
    paddingTop: 0,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#1F2937',
  },
  seeAllText: {
    fontSize: 14,
    fontWeight: '600',
    color: pastelPalette.softCoralRose,
  },
  cardWrapper: {
    flex: 1,
    paddingVertical: 10,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E5E7EB', 
    shadowColor: '#000', 
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
    flex: 1,
  },
  imageContainer: {
    position: 'relative',
    width: '100%',
    height: 160,
    borderTopLeftRadius: 19,
    borderTopRightRadius: 19,
    overflow: 'hidden',
  },
  cardImage: {
    width: '100%',
    height: '100%',
  },
  floatingIconBadge: {
    position: 'absolute',
    top: 12,
    left: 12,
    width: 28,
    height: 28,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  floatingTextBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  floatingBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  cardContent: {
    padding: 16,
    flex: 1,
  },
  courseTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1E1B4B', 
    marginBottom: 2,
    letterSpacing: -0.2,
  },
  courseSubtitle: {
    fontSize: 12.5,
    fontWeight: '600',
    marginBottom: 8,
  },
  bulletsContainer: {
    marginVertical: 4,
    gap: 3,
  },
  bulletItem: {
    fontSize: 11.5,
    color: '#4B5563',
    lineHeight: 17,
    fontWeight: '500',
  },
  cardFooter: {
    marginTop: 'auto',
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    paddingTop: 12,
  },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#4B5563',
    marginLeft: 8,
  },
  paginationContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 16,
  },
  dot: {
    height: 8,
    borderRadius: 4,
    marginHorizontal: 4,
  },
});
