import React, { useState } from 'react';
import { StyleSheet, ScrollView, View, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { theme } from '~/shared/theme';

import { DashboardHeader } from '../components/DashboardHeader';
import { BabyDailyGrowthTracker } from '../components/BabyDailyGrowthTracker';
import { PreconceptionCycleTracker } from '../components/PreconceptionCycleTracker';
import { InfantMilestoneTracker } from '../components/InfantMilestoneTracker';
import { PregnancyPowerPack } from '../components/PregnancyPowerPack';
import { KrishnaDailyVedicActivities } from '../components/KrishnaDailyVedicActivities';
import { GarbhSanskarLibraryBanners } from '../components/GarbhSanskarLibraryBanners';
import { KrishnaLiveMasterclassBanner } from '../components/KrishnaLiveMasterclassBanner';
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

export const DashboardScreen = () => {
  const activeProgramId = useAuthStore((state) => state.activeProgramId);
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
        {/* Dynamic Hero Section based on selected course:
            Preconception (Follicular Phase) vs Infant (Bal Sanskar) vs Pregnant (Baby Growth in Womb) */}
        {isPreconception ? (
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

        {/* 5. Pregnancy Power Pack (Course-Unlocked Premium Tools: Food Safety, Weight, Dadi Nuskha, Doctor School, Music, Guide) */}
        <PregnancyPowerPack />
        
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
