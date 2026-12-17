import React, { useEffect } from 'react';
import { StyleSheet, ScrollView, View, Text, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { theme } from '~/shared/theme';

import { DashboardHeader } from '../components/DashboardHeader';
import { HomeProfileCard } from '../components/HomeProfileCard';
import { BabyDailyGrowthTracker } from '../components/BabyDailyGrowthTracker';
import { PreconceptionCycleTracker } from '../components/PreconceptionCycleTracker';
import { GarbhadhanPreparationCard } from '../components/GarbhadhanPreparationCard';
import { InfantMilestoneTracker } from '../components/InfantMilestoneTracker';
import { ParentingLiveWidget } from '../components/ParentingLiveWidget';
import { PregnancyPowerPack } from '../components/PregnancyPowerPack';
import { KrishnaDailyVedicActivities } from '../components/KrishnaDailyVedicActivities';
import { GarbhSanskarLibraryBanners } from '../components/GarbhSanskarLibraryBanners';
import { KrishnaLiveMasterclassBanner } from '../components/KrishnaLiveMasterclassBanner';
import { BeejConsultationsSection } from '../components/BeejConsultationsSection';
import { QuickToolsSection } from '../components/QuickToolsSection';
import { UsersExperience } from '../components/UsersExperience';
import { TrustSection } from '../components/TrustSection';
import { RecentBabies } from '../components/RecentBabies';
import { VideoBanner } from '../components/VideoBanner';
import { Dignitaries } from '../components/Dignitaries';
import { WhyAstroBabyVideo } from '../components/WhyAstroBabyVideo';
import { DashboardFaqSection } from '../components/DashboardFaqSection';

import { useScrollStore } from '~/store/useScrollStore';
import { useAuthStore } from '~/store/useAuthStore';
import { getProgramById } from '~/features/course/data/programsData';

export const DashboardScreen = () => {
  const navigation = useNavigation<any>();
  const activeProgramId = useAuthStore((state) => state.activeProgramId);
  const subscriptionStatus = useAuthStore((state) => state.subscriptionStatus);
  const activeSubscriptions = useAuthStore((state) => state.activeSubscriptions);
  const isProgramSubscribed = useAuthStore((state) => state.isProgramSubscribed);
  const daysRemaining = useAuthStore((state) => state.daysRemaining);
  const isPlanExpired = useAuthStore((state) => state.isPlanExpired);
  const fetchSubscriptionStatus = useAuthStore((state) => state.fetchSubscriptionStatus);

  useEffect(() => {
    fetchSubscriptionStatus().catch(() => {});
  }, [fetchSubscriptionStatus]);

  const activeCourseMeta = getProgramById(activeProgramId);
  const courseSub =
    activeSubscriptions?.[activeProgramId] ||
    (activeProgramId === 'garbhadhaan' ? activeSubscriptions?.garbhdhaan_sanskar : undefined);
  const isCourseSubscribed = isProgramSubscribed(activeProgramId);
  const courseEndRaw = courseSub?.expiresAt || courseSub?.endDate;
  const courseEndMs = courseEndRaw ? new Date(courseEndRaw).getTime() : NaN;
  const courseStartMs = courseSub?.startDate ? new Date(courseSub.startDate).getTime() : NaN;
  const courseDaysRemaining =
    typeof courseSub?.daysRemaining === 'number'
      ? courseSub.daysRemaining
      : !Number.isNaN(courseEndMs)
      ? Math.max(0, Math.ceil((courseEndMs - Date.now()) / 86400000))
      : !Number.isNaN(courseStartMs)
      ? Math.max(
          0,
          (courseSub.durationDays || (courseSub.durationMonths || 3) * 30) -
            Math.max(0, Math.floor((Date.now() - courseStartMs) / 86400000))
        )
      : courseSub
      ? courseSub.durationDays || (courseSub.durationMonths || 3) * 30
      : daysRemaining;
  const isCourseExpired =
    isPlanExpired || (typeof courseDaysRemaining === 'number' && courseDaysRemaining <= 0 && !!courseSub);

  const isAstrology = activeProgramId === 'astrology';
  const isProdigy = activeProgramId === 'prodigy';
  const isPostNatal = activeProgramId === 'post_natal';
  const isParenting = activeProgramId === 'parenting';
  const isPreconception =
    activeProgramId === 'beej_sanskar' ||
    activeProgramId === 'garbhdhaan_sanskar' ||
    activeProgramId === 'garbhadhaan';
  const isBalSanskar =
    activeProgramId === 'bal_sanskar' ||
    activeProgramId === 'infant_care';

  return (
    <SafeAreaView style={styles.safeArea} edges={['right', 'bottom', 'left']}>
      <DashboardHeader />
      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={(e) => useScrollStore.getState().setScrollY(e.nativeEvent.contentOffset.y)}
      >
        {/* User Registration Profile Summary on Homepage */}
        <HomeProfileCard />

        {/* Course-Specific Plan Days Remaining / Expiry Halt Banner */}
        {isCourseExpired ? (
          <TouchableOpacity
            style={{
              marginHorizontal: 16,
              marginBottom: 12,
              backgroundColor: '#FEF2F2',
              borderWidth: 1,
              borderColor: '#FECACA',
              borderRadius: 14,
              padding: 12,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
            onPress={() => navigation.navigate('Course', { courseId: activeProgramId })}
          >
            <View style={{ flex: 1, marginRight: 8 }}>
              <Text style={{ fontSize: 13, fontWeight: '800', color: '#991B1B' }}>
                {activeCourseMeta.title} • Plan Ended
              </Text>
              <Text style={{ fontSize: 11, color: '#B91C1C', marginTop: 2 }}>
                Your {activeCourseMeta.title} plan days have ended. Renew to unlock tools &amp; activities.
              </Text>
            </View>
            <Text style={{ fontSize: 12, fontWeight: '800', color: '#DC2626' }}>Renew →</Text>
          </TouchableOpacity>
        ) : isCourseSubscribed && (subscriptionStatus === 'active' || !!courseSub) ? (
          <View
            style={{
              marginHorizontal: 16,
              marginBottom: 12,
              backgroundColor: '#ECFDF5',
              borderWidth: 1,
              borderColor: '#A7F3D0',
              borderRadius: 12,
              paddingHorizontal: 12,
              paddingVertical: 8,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 8,
            }}
          >
            <Text style={{ fontSize: 12, fontWeight: '700', color: '#065F46', flex: 1 }} numberOfLines={1}>
              ✓ {activeCourseMeta.title} Active
              {typeof courseDaysRemaining === 'number'
                ? ` • ${courseDaysRemaining} ${courseDaysRemaining === 1 ? 'day' : 'days'} left`
                : ''}
            </Text>
            {!!courseSub?.planName && (
              <View style={{ backgroundColor: '#D1FAE5', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 999 }}>
                <Text style={{ fontSize: 10.5, fontWeight: '800', color: '#065F46' }} numberOfLines={1}>
                  {courseSub.planName}
                </Text>
              </View>
            )}
          </View>
        ) : (
          <TouchableOpacity
            style={{
              marginHorizontal: 16,
              marginBottom: 12,
              backgroundColor: '#FFFBEB',
              borderWidth: 1,
              borderColor: '#FDE68A',
              borderRadius: 12,
              paddingHorizontal: 12,
              paddingVertical: 8,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
            onPress={() => navigation.navigate('Course', { courseId: activeProgramId })}
          >
            <Text style={{ fontSize: 12, fontWeight: '700', color: '#92400E' }}>
              {activeCourseMeta.title} • Preview Mode
            </Text>
            <Text style={{ fontSize: 11.5, fontWeight: '800', color: '#B45309' }}>Enroll →</Text>
          </TouchableOpacity>
        )}

        {/* Dynamic Hero Section based on selected course:
            Astrology vs Preconception vs Infant/Child vs Pregnant (Baby Growth in Womb) */}
        {isAstrology ? (
          <TouchableOpacity
            style={{
              marginHorizontal: 16,
              marginBottom: 16,
              backgroundColor: '#FFFFFF',
              borderWidth: 1,
              borderColor: '#E0E7FF',
              borderRadius: 20,
              padding: 18,
              gap: 8,
              shadowColor: '#1E1B4B',
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.05,
              shadowRadius: 12,
              elevation: 2,
            }}
            activeOpacity={0.9}
            onPress={() => navigation.navigate('Astrology')}
          >
            <Text style={{ fontSize: 11.5, fontWeight: '800', color: '#4338CA', letterSpacing: 0.4 }}>
              🔮 ASTROLOGY &amp; KUNDALI CONSULTATION
            </Text>
            <Text style={{ fontSize: 18, fontWeight: '800', color: '#0F172A' }}>
              Couple Horoscope, Zoom Consult &amp; Remedies
            </Text>
            <Text style={{ fontSize: 12.5, color: '#475569', lineHeight: 18 }}>
              Submit both partners&apos; Name, DOB, TOB &amp; POB, join your 1-on-1 Zoom consultation, and access Gemstone advice, Remedies &amp; Kundali PDF.
            </Text>
            <View
              style={{
                marginTop: 6,
                backgroundColor: '#4338CA',
                borderRadius: 12,
                paddingVertical: 11,
                alignItems: 'center',
              }}
            >
              <Text style={{ color: '#FFFFFF', fontWeight: '800', fontSize: 13 }}>
                Open Kundali Form &amp; Zoom Consultation →
              </Text>
            </View>
          </TouchableOpacity>
        ) : isProdigy ? (
          <TouchableOpacity
            style={{
              marginHorizontal: 16,
              marginBottom: 16,
              backgroundColor: '#FFFFFF',
              borderWidth: 1,
              borderColor: '#E0F2FE',
              borderRadius: 20,
              padding: 18,
              gap: 8,
              shadowColor: '#0C4A6E',
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.05,
              shadowRadius: 12,
              elevation: 2,
            }}
            activeOpacity={0.9}
            onPress={() => navigation.navigate('Prodigy')}
          >
            <Text style={{ fontSize: 11.5, fontWeight: '800', color: '#0369A1', letterSpacing: 0.4 }}>
              🧠 PRODIGY PROGRAMME (0–6 YEARS)
            </Text>
            <Text style={{ fontSize: 18, fontWeight: '800', color: '#0F172A' }}>
              Age-Slab Neuro &amp; Motor Development
            </Text>
            <Text style={{ fontSize: 12.5, color: '#475569', lineHeight: 18 }}>
              Explore Sensory, Motor, Cognitive, Emotional, Social &amp; Language activity videos and written guidelines across 0–36m slabs.
            </Text>
            <View
              style={{
                marginTop: 6,
                backgroundColor: '#0369A1',
                borderRadius: 12,
                paddingVertical: 11,
                alignItems: 'center',
              }}
            >
              <Text style={{ color: '#FFFFFF', fontWeight: '800', fontSize: 13 }}>
                Open Prodigy Slabs, Videos &amp; Guides →
              </Text>
            </View>
          </TouchableOpacity>
        ) : isPostNatal ? (
          <TouchableOpacity
            style={{
              marginHorizontal: 16,
              marginBottom: 16,
              backgroundColor: '#FFFFFF',
              borderWidth: 1,
              borderColor: '#FDE68A',
              borderRadius: 20,
              padding: 18,
              gap: 8,
              shadowColor: '#78350F',
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.05,
              shadowRadius: 12,
              elevation: 2,
            }}
            activeOpacity={0.9}
            onPress={() => navigation.navigate('PostNatal')}
          >
            <Text style={{ fontSize: 11.5, fontWeight: '800', color: '#B45309', letterSpacing: 0.4 }}>
              🤱 POST-NATAL CARE (5 MONTHS)
            </Text>
            <Text style={{ fontSize: 18, fontWeight: '800', color: '#0F172A' }}>
              7 Trackers, Loi Massage &amp; Sakhi Support
            </Text>
            <Text style={{ fontSize: 12.5, color: '#475569', lineHeight: 18 }}>
              Log Baby Weight, Sleep, Feeding, Vaccination &amp; Mother&apos;s Diary, plus postpartum yoga, nutrition &amp; Meri Apni Sakhi.
            </Text>
            <View
              style={{
                marginTop: 6,
                backgroundColor: '#B45309',
                borderRadius: 12,
                paddingVertical: 11,
                alignItems: 'center',
              }}
            >
              <Text style={{ color: '#FFFFFF', fontWeight: '800', fontSize: 13 }}>
                Open Post-Natal Trackers &amp; Activities →
              </Text>
            </View>
          </TouchableOpacity>
        ) : isParenting ? (
          isProgramSubscribed('parenting') ? (
            <ParentingLiveWidget />
          ) : (
            <TouchableOpacity
              style={{
                marginHorizontal: 16,
                marginBottom: 16,
                backgroundColor: '#FFFFFF',
                borderWidth: 1,
                borderColor: '#CCFBF1',
                borderRadius: 20,
                padding: 18,
                gap: 8,
                shadowColor: '#0F766E',
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.06,
                shadowRadius: 12,
                elevation: 2,
              }}
              activeOpacity={0.9}
              onPress={() => navigation.navigate('Parenting')}
            >
              <Text style={{ fontSize: 11.5, fontWeight: '800', color: '#0F766E', letterSpacing: 0.4 }}>
                🏡 CONSCIOUS PARENTING (11 MODULES)
              </Text>
              <Text style={{ fontSize: 18, fontWeight: '800', color: '#0F172A' }}>
                Mera Sitara, Discipline &amp; Santan Values
              </Text>
              <Text style={{ fontSize: 12.5, color: '#475569', lineHeight: 18 }}>
                Complete weekly bonding activities (+10 Stars), track discipline habits, and ask child development experts.
              </Text>
              <View
                style={{
                  marginTop: 6,
                  backgroundColor: '#0F766E',
                  borderRadius: 12,
                  paddingVertical: 11,
                  alignItems: 'center',
                }}
              >
                <Text style={{ color: '#FFFFFF', fontWeight: '800', fontSize: 13 }}>
                  Open Parenting Flow &amp; Trackers →
                </Text>
              </View>
            </TouchableOpacity>
          )
        ) : activeProgramId === 'garbhdhaan_sanskar' || activeProgramId === 'garbhadhaan' ? (
          <GarbhadhanPreparationCard />
        ) : isPreconception ? (
          <PreconceptionCycleTracker />
        ) : isBalSanskar ? (
          <InfantMilestoneTracker />
        ) : (
          <BabyDailyGrowthTracker />
        )}

        {/* 2. Today's Vedic Routine / Daily Sanskar Activities */}
        <KrishnaDailyVedicActivities />

        {/* 3. Garbh Sanskar Audio & Story Library Banners */}
        <GarbhSanskarLibraryBanners />

        {/* 4. Maa & Baby Daily Connect (Common Mom Support Tools: Kick Counter, Samvad, Bump, Puzzles, Mood, Kundli) */}
        <QuickToolsSection />

        {/* 4. Live Doctor Masterclass Banner */}
        <KrishnaLiveMasterclassBanner />

        {/* Beej Sanskar Consultations & Add-Ons (after Live Classes section) */}
        {activeProgramId === 'beej_sanskar' && <BeejConsultationsSection />}

        {/* 5. Pregnancy Power Pack (Only for Pregnancy / Garbh Sanskar) */}
        {!isParenting && !isPreconception && <PregnancyPowerPack />}
        
        <WhyAstroBabyVideo />

        <UsersExperience />
        <TrustSection />
        <RecentBabies />
        <VideoBanner />
        <Dignitaries />

        {/* 7. Home Screen FAQs */}
        <DashboardFaqSection />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scrollContainer: {
    backgroundColor: '#FAF9F6', // Soft, warm creamy off-white to match the ethereal image
    paddingTop: 16, 
    paddingBottom: 100,
  },

});
