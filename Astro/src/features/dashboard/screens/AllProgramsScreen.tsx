import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image as RNImage, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { ArrowLeft, CheckCircle2, Sparkles } from 'lucide-react-native';
import { useAuthStore } from '~/store/useAuthStore';

const COURSES = [
  {
    id: 'beej_sanskar',
    title: 'Beej Sanskar',
    subtitle: 'Before Conception • 150 Days',
    description: 'Preparation programme for couples planning conception: Ayurvedic, Diet, Yoga & Astrologer consults + 10 daily categories.',
    badge: '150 DAYS',
    price: '₹31,000',
    color: '#EC4899',
    image: require('../../../assets/programs/beej_sanskar.jpg'),
  },
  {
    id: 'garbhdhaan_sanskar',
    title: 'Garbhadhan',
    subtitle: 'Conception • 90 Days',
    description: 'Auspicious Muhurat dates, Garbhadhan ceremony, live Sankalp, Gynaecologist session & Sahayata Sakhi support.',
    badge: '90 DAYS',
    price: '₹11,000',
    color: '#3B82F6',
    image: require('../../../assets/programs/garbhdhaan_sanskar.jpg'),
  },
  {
    id: 'garbh_sanskar',
    title: 'Garbh Sanskar',
    subtitle: 'Pregnancy • 9 Months (Elite)',
    description: 'Plan A Garbhdivyam (Elite ₹25,000), Garbhprabha (Premium) & Garbhankur (Essential) with Vedic rituals & weekly expert classes.',
    badge: 'POPULAR',
    price: '₹25,000 (Elite)',
    color: '#65A30D',
    image: require('../../../assets/programs/garbh_sanskar.jpg'),
  },
  {
    id: 'astrology',
    title: 'Astrology & Kundali',
    subtitle: 'All Stages • Couple Consultation',
    description: 'Both partners registration (Name, DOB, TOB, POB), Zoom consultation, Horoscope analysis, Gemstone advice, Remedies & PDF.',
    badge: 'CONSULTATION',
    price: '₹2,100 – ₹3,100',
    color: '#8B5CF6',
    image: require('../../../assets/programs/consultations.jpg'),
  },
  {
    id: 'bal_sanskar',
    title: 'Bal Sanskar',
    subtitle: 'Child • 6 Vedic Rituals',
    description: 'Naamkaran (Nakshatra & Numerology), Nishkraman, Annaprashan, Chudakarm, Karnavedha, Vidyarambh + Story & Shloka tools.',
    badge: 'CEREMONY',
    price: '₹11,000',
    color: '#06B6D4',
    image: require('../../../assets/programs/bal_sanskar.jpg'),
  },
  {
    id: 'post_natal',
    title: 'Post-Natal Care',
    subtitle: 'After Childbirth • 5 Months',
    description: 'Mother recovery & baby care with 7 trackers (weight, sleep, feeding, vaccination, diary), Loi massage & Meri Apni Sakhi.',
    badge: '5 MONTHS',
    price: '₹11,000',
    color: '#F59E0B',
    image: require('../../../assets/programs/infant_care.jpg'),
  },
  {
    id: 'prodigy',
    title: 'Prodigy',
    subtitle: 'Child (0–6 Years) • Age Slabs',
    description: 'Sensory, Motor, Cognitive, Emotional, Social & Language development videos & guides across 5 age slabs (With/Without Kit).',
    badge: 'AGE SLABS',
    price: '₹2,50,000',
    color: '#0EA5E9',
    image: require('../../../assets/programs/bal_sanskar.jpg'),
  },
  {
    id: 'parenting',
    title: 'Parenting',
    subtitle: 'Parents • 11 Modules & Trackers',
    description: '11 modules including Santan Values, Discipline Tracker, Mera Sitara weekly progress chart & Child Development Expert Q&A.',
    badge: '11 MODULES',
    price: '₹30,000',
    color: '#DB2777',
    image: require('../../../assets/programs/bal_sanskar.jpg'),
  },
];

export const AllProgramsScreen = () => { // force refresh
  const navigation = useNavigation<any>();
  const isProgramSubscribed = useAuthStore(state => state.isProgramSubscribed);
  const activeProgramId = useAuthStore(state => state.activeProgramId);
  const setActiveProgramId = useAuthStore(state => state.setActiveProgramId);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'right', 'left']}>
      <View style={styles.header}>
        <TouchableOpacity 
          onPress={() => navigation.goBack()} 
          style={styles.backButton}
        >
          <ArrowLeft size={24} color="#374151" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>All Programs</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {COURSES.map((item, index) => {
          const isSubscribed = isProgramSubscribed(item.id);
          const isActive = activeProgramId === item.id;
          return (
            <TouchableOpacity 
              key={item.id}
              style={[
                styles.card,
                isSubscribed && { borderColor: '#BBF7D0', borderWidth: 2 },
                isActive && { borderColor: '#E11D48', borderWidth: 2, backgroundColor: '#FFF5F7' }
              ]} 
              activeOpacity={0.9}
              onPress={() => {
                if (isSubscribed) {
                  setActiveProgramId(item.id);
                  navigation.goBack();
                  return;
                }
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
                  <Sparkles size={14} color={isSubscribed ? '#16A34A' : '#EC4899'} />
                </View>
                <View style={[styles.floatingTextBadge, isSubscribed && { backgroundColor: '#DCFCE7' }]}>
                  <Text style={[styles.floatingBadgeText, isSubscribed && { color: '#15803D' }]}>
                    {isActive ? '★ CURRENTLY ACTIVE' : isSubscribed ? '✓ ACTIVE MEMBER' : item.badge}
                  </Text>
                </View>
              </View>
              
              <View style={styles.cardContent}>
                <Text style={styles.courseTitle}>{item.title}</Text>
                <Text style={styles.courseSubtitle}>{item.subtitle}</Text>
                
                <Text style={styles.courseDescription}>
                  {item.description}
                </Text>

                <View style={styles.cardFooter}>
                  <View style={styles.checkRow}>
                    <CheckCircle2 size={14} color={isSubscribed ? '#16A34A' : '#EC4899'} />
                    <Text style={[styles.checkText, isSubscribed && { color: '#15803D', fontWeight: '700' }]}>
                      {isSubscribed ? 'Access Unlocked' : `Starting at ${item.price}`}
                    </Text>
                  </View>
                </View>
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FAF9F6', // Match dashboard background
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: '#FAF9F6',
  },
  backButton: {
    padding: 8,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#1F2937',
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 40,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: '#FEE2E2', 
    shadowColor: '#EC4899', 
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.12,
    shadowRadius: 24,
    elevation: 8,
    marginBottom: 24,
  },
  imageContainer: {
    position: 'relative',
    width: '100%',
    height: 180, // Slightly taller for the full list view
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    overflow: 'hidden',
  },
  cardImage: {
    width: '100%',
    height: '100%',
  },
  floatingIconBadge: {
    position: 'absolute',
    top: 16,
    left: 16,
    width: 32,
    height: 32,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  floatingTextBadge: {
    position: 'absolute',
    top: 16,
    right: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
  },
  floatingBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#EC4899',
    letterSpacing: 0.5,
  },
  cardContent: {
    padding: 20,
  },
  courseTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#1E1B4B', 
    marginBottom: 4,
  },
  courseSubtitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#EC4899',
    marginBottom: 12,
  },
  courseDescription: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 22,
    marginBottom: 20,
  },
  cardFooter: {
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    paddingTop: 16,
  },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#4B5563',
    marginLeft: 8,
  },
});
