import React, { useEffect } from 'react';
import { AppState } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AppStackParamList } from './types';
import { MainTabNavigator } from './MainTabNavigator';
import { PricingScreen } from '~/features/subscription/screens/PricingScreen';
import { CourseScreen } from '~/features/course/screens/CourseScreen';
import { GarbhadhaanScreen } from '~/features/course/screens/GarbhadhaanScreen';
import { ProfileSettingsScreen } from '~/features/profile/screens/ProfileSettingsScreen';
import { ContactScreen } from '~/features/contact/screens/ContactScreen';
import { AboutScreen } from '~/features/about/screens/AboutScreen';
import { LanguageSelectScreen } from '~/features/auth/screens/LanguageSelectScreen';
import { ProfileSetupScreen } from '~/features/auth/screens/ProfileSetupScreen';
import { LifeStageScreen } from '~/features/auth/screens/LifeStageScreen';
import { WelcomeCourseSelectionScreen } from '~/features/onboarding/screens/WelcomeCourseSelectionScreen';
import { CoursePreviewScreen } from '~/features/course/screens/CoursePreviewScreen';
import { IntroVideoScreen } from '~/features/onboarding/screens/IntroVideoScreen';
import { NotificationScreen } from '~/features/dashboard/screens/NotificationScreen';
import { SubscriptionDetailsScreen } from '~/features/subscription/screens/SubscriptionDetailsScreen';
import { AllProgramsScreen } from '~/features/dashboard/screens/AllProgramsScreen';
import { PrivacyPolicyScreen } from '~/features/about/screens/PrivacyPolicyScreen';
import { TermsConditionsScreen } from '~/features/about/screens/TermsConditionsScreen';
import { GiftRedeemScreen } from '~/features/dashboard/screens/GiftRedeemScreen';
import { ActivityDetailScreen } from '~/features/dashboard/screens/ActivityDetailScreen';
import { ReviewsScreen } from '~/features/dashboard/screens/ReviewsScreen';
import { BabyBumpScreen } from '~/features/dashboard/screens/BabyBumpScreen';
import { KickCounterScreen } from '~/features/interactions/screens/KickCounterScreen';
import { MoodTherapyScreen } from '~/features/interactions/screens/MoodTherapyScreen';
import { GarbhSamvadScreen } from '~/features/interactions/screens/GarbhSamvadScreen';
import { KundliScreen } from '~/features/course/screens/KundliScreen';
import { AstrologyScreen } from '~/features/course/screens/AstrologyScreen';
import { AstrologyChatScreen } from '~/features/course/screens/AstrologyChatScreen';
import { BalSanskarScreen } from '~/features/course/screens/BalSanskarScreen';
import { PostNatalScreen } from '~/features/course/screens/PostNatalScreen';
import { ProdigyScreen } from '~/features/course/screens/ProdigyScreen';
import { ParentingScreen } from '~/features/course/screens/ParentingScreen';
import { LiveSessionsScreen } from '~/features/course/screens/LiveSessionsScreen';
import { ReferEarnScreen } from '~/features/profile/screens/ReferEarnScreen';
import { MedicalProfileScreen } from '~/features/profile/screens/MedicalProfileScreen';
import { MotherProfileScreen } from '~/features/profile/screens/MotherProfileScreen';
import { FatherProfileScreen } from '~/features/profile/screens/FatherProfileScreen';
import { SupportChatScreen } from '~/features/support/screens/SupportChatScreen';
import { PregnancySafetyScreen } from '~/features/interactions/screens/PregnancySafetyScreen';
import { WeightTrackerScreen } from '~/features/interactions/screens/WeightTrackerScreen';
import { DadiNuskhaScreen } from '~/features/interactions/screens/DadiNuskhaScreen';
import { DoctorSchoolScreen } from '~/features/interactions/screens/DoctorSchoolScreen';
import { MamaGuideScreen } from '~/features/interactions/screens/MamaGuideScreen';
import { FertilityRecipesScreen } from '~/features/interactions/screens/FertilityRecipesScreen';
import { BeejDailyProgressScreen } from '~/features/interactions/screens/BeejDailyProgressScreen';
import { ConceptionPosesScreen } from '~/features/interactions/screens/ConceptionPosesScreen';
import { PregnancyGamesScreen } from '~/features/games/screens/PregnancyGamesScreen';
import { GarbhSanskarLibraryScreen } from '~/features/library/screens/GarbhSanskarLibraryScreen';
import { GarbhSanskarAudioScreen } from '~/features/library/screens/GarbhSanskarAudioScreen';
import { PregnancyDetailsScreen } from '~/features/profile/screens/PregnancyDetailsScreen';
import { WaterIntakeScreen } from '~/features/interactions/screens/WaterIntakeScreen';
import { FertilityTrackerScreen } from '~/features/interactions/screens/FertilityTrackerScreen';
import { BeejAyurvedicConsultScreen } from '~/features/interactions/screens/BeejAyurvedicConsultScreen';
import { BeejLifestyleDietScreen } from '~/features/interactions/screens/BeejLifestyleDietScreen';
import { BeejLiveYogaScreen } from '~/features/interactions/screens/BeejLiveYogaScreen';
import { BeejAstrologyConsultScreen } from '~/features/interactions/screens/BeejAstrologyConsultScreen';

import { useAuthStore } from '~/store/useAuthStore';

const Stack = createNativeStackNavigator<AppStackParamList>();

export const AppStack = () => {
  const hasLanguage = useAuthStore(state => state.hasLanguage);
  const hasProfile = useAuthStore(state => state.hasProfile);
  const hasLifeStage = useAuthStore(state => state.hasLifeStage);
  const hasSeenPricing = useAuthStore(state => state.hasSeenPricing);
  const hasSeenIntro = useAuthStore(state => state.hasSeenIntro);
  const journeyData = useAuthStore(state => state.journeyData);
  const fetchSubscriptionStatus = useAuthStore(state => state.fetchSubscriptionStatus);

  // Fast 4-second real-time sync so Admin Panel course grants activate & open Dashboard immediately
  useEffect(() => {
    fetchSubscriptionStatus().catch(() => {});
    const timer = setInterval(() => {
      fetchSubscriptionStatus().catch(() => {});
    }, 4000);
    const sub = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        fetchSubscriptionStatus().catch(() => {});
      }
    });
    return () => {
      clearInterval(timer);
      sub.remove();
    };
  }, [fetchSubscriptionStatus]);

  const initialRoute: keyof AppStackParamList = !hasLanguage
    ? 'LanguageSelect'
    : !hasProfile
    ? 'ProfileSetup'
    : !hasLifeStage
    ? 'WelcomeCourseSelection'
    : !hasSeenPricing
    ? 'CoursePreview'
    : !hasSeenIntro
    ? 'IntroVideo'
    : 'MainTabs';

  return (
    <Stack.Navigator 
      key={initialRoute}
      initialRouteName={initialRoute} 
      screenOptions={{ headerShown: false }}
    >
      <Stack.Screen name="LanguageSelect" component={LanguageSelectScreen} />
      <Stack.Screen name="ProfileSetup" component={ProfileSetupScreen} />
      <Stack.Screen name="WelcomeCourseSelection" component={WelcomeCourseSelectionScreen} />
      <Stack.Screen 
        name="CoursePreview" 
        component={CoursePreviewScreen} 
        initialParams={
          journeyData?.selected_module 
            ? { courseId: journeyData.selected_module } 
            : undefined
        }
      />
      <Stack.Screen name="LifeStage" component={LifeStageScreen} />
      <Stack.Screen 
        name="Pricing" 
        component={PricingScreen} 
        options={{ presentation: 'fullScreenModal' }}
      />
      <Stack.Screen name="IntroVideo" component={IntroVideoScreen} />
      <Stack.Screen name="MainTabs" component={MainTabNavigator} />
      <Stack.Screen name="AllPrograms" component={AllProgramsScreen} />
      <Stack.Screen 
        name="Course" 
        component={CourseScreen} 
        initialParams={
          journeyData?.selected_module 
            ? { courseId: journeyData.selected_module } 
            : undefined
        }
      />
      <Stack.Screen name="Garbhadhaan" component={GarbhadhaanScreen} />
      <Stack.Screen name="ProfileSettings" component={ProfileSettingsScreen} />
      <Stack.Screen name="Contact" component={ContactScreen} />
      <Stack.Screen name="AboutUs" component={AboutScreen} />
      <Stack.Screen name="Notifications" component={NotificationScreen} />
      <Stack.Screen name="SubscriptionDetails" component={SubscriptionDetailsScreen} />
      <Stack.Screen name="PrivacyPolicy" component={PrivacyPolicyScreen} />
      <Stack.Screen name="TermsConditions" component={TermsConditionsScreen} />
      <Stack.Screen 
        name="GiftRedeem" 
        component={GiftRedeemScreen} 
        options={{ presentation: 'modal' }}
      />
      <Stack.Screen 
        name="ActivityDetail" 
        component={ActivityDetailScreen} 
        options={{ presentation: 'fullScreenModal' }}
      />
      <Stack.Screen 
        name="Reviews" 
        component={ReviewsScreen} 
      />
      <Stack.Screen 
        name="BabyBump" 
        component={BabyBumpScreen} 
      />
      <Stack.Screen 
        name="KickCounter" 
        component={KickCounterScreen} 
      />
      <Stack.Screen 
        name="MoodTherapy" 
        component={MoodTherapyScreen} 
      />
      <Stack.Screen 
        name="GarbhSamvad" 
        component={GarbhSamvadScreen} 
      />
      <Stack.Screen 
        name="Kundli" 
        component={KundliScreen} 
      />
      <Stack.Screen 
        name="BalSanskar" 
        component={BalSanskarScreen} 
      />
      <Stack.Screen 
        name="LiveSessions" 
        component={LiveSessionsScreen} 
      />
      <Stack.Screen 
        name="ReferEarn" 
        component={ReferEarnScreen} 
      />
      <Stack.Screen 
        name="MedicalProfile" 
        component={MedicalProfileScreen} 
      />
      <Stack.Screen 
        name="MotherProfile" 
        component={MotherProfileScreen} 
      />
      <Stack.Screen 
        name="FatherProfile" 
        component={FatherProfileScreen} 
      />
      <Stack.Screen 
        name="SupportChat" 
        component={SupportChatScreen} 
      />
      <Stack.Screen 
        name="PregnancySafety" 
        component={PregnancySafetyScreen} 
      />
      <Stack.Screen 
        name="WeightTracker" 
        component={WeightTrackerScreen} 
      />
      <Stack.Screen 
        name="DadiNuskha" 
        component={DadiNuskhaScreen} 
      />
      <Stack.Screen 
        name="DoctorSchool" 
        component={DoctorSchoolScreen} 
      />
      <Stack.Screen 
        name="MamaGuide" 
        component={MamaGuideScreen} 
      />
      <Stack.Screen 
        name="FertilityRecipes" 
        component={FertilityRecipesScreen} 
      />
      <Stack.Screen 
        name="BeejDailyProgress" 
        component={BeejDailyProgressScreen} 
      />
      <Stack.Screen 
        name="BeejAyurvedicConsult" 
        component={BeejAyurvedicConsultScreen} 
      />
      <Stack.Screen 
        name="BeejLifestyleDiet" 
        component={BeejLifestyleDietScreen} 
      />
      <Stack.Screen 
        name="BeejLiveYoga" 
        component={BeejLiveYogaScreen} 
      />
      <Stack.Screen 
        name="BeejAstrologyConsult" 
        component={BeejAstrologyConsultScreen} 
      />
      <Stack.Screen 
        name="ConceptionPoses" 
        component={ConceptionPosesScreen} 
      />
      <Stack.Screen 
        name="PregnancyGames" 
        component={PregnancyGamesScreen} 
      />
      <Stack.Screen 
        name="GarbhSanskarLibrary" 
        component={GarbhSanskarLibraryScreen} 
      />
      <Stack.Screen 
        name="GarbhSanskarAudio" 
        component={GarbhSanskarAudioScreen} 
      />
      <Stack.Screen 
        name="PregnancyDetails" 
        component={PregnancyDetailsScreen} 
      />
      <Stack.Screen 
        name="WaterIntake" 
        component={WaterIntakeScreen} 
      />
      <Stack.Screen 
        name="FertilityTracker" 
        component={FertilityTrackerScreen} 
      />
      <Stack.Screen name="Astrology" component={AstrologyScreen} />
      <Stack.Screen name="AstrologyChat" component={AstrologyChatScreen} />
      <Stack.Screen name="PostNatal" component={PostNatalScreen} />
      <Stack.Screen name="Prodigy" component={ProdigyScreen} />
      <Stack.Screen name="Parenting" component={ParentingScreen} />
    </Stack.Navigator>
  );
};

