import type { NavigatorScreenParams } from '@react-navigation/native';

export type AuthStackParamList = {
  PhoneEntry: undefined;
  OtpVerification: undefined;
  PrivacyPolicy: undefined;
  TermsConditions: undefined;
};

export type OnboardingStackParamList = {
  Welcome: undefined;
  LanguageSelection: undefined;
};

export type MainTabParamList = {
  Dashboard: undefined;
  Subscribed: undefined;
  Activity: undefined;
  InProgress: undefined;
  Profile: undefined;
};

export type AppStackParamList = {
  MainTabs: NavigatorScreenParams<MainTabParamList>;
  WelcomeCourseSelection: undefined;
  CoursePreview: { courseId?: string } | undefined;
  LifeStage: undefined;
  IntroVideo: undefined;
  LanguageSelect: undefined;
  ProfileSetup: undefined;
  Pricing: { selectedMonth?: number; remainingMonths?: number; couponCode?: string } | undefined;
  Course: { courseId?: string; initialTab?: 'overview' | 'syllabus' | 'pricing' | 'faqs' } | undefined;
  Garbhadhaan: undefined;
  ProfileSettings: undefined;
  Contact: undefined;
  AboutUs: undefined;
  Notifications: undefined;
  SubscriptionDetails: undefined;
  PrivacyPolicy: undefined;
  TermsConditions: undefined;
  AllPrograms: undefined;
  GiftRedeem: undefined;
  ActivityDetail: { id: string };
  Reviews: undefined;
  BabyBump: undefined;
  KickCounter: undefined;
  MoodTherapy: undefined;
  GarbhSamvad: undefined;
  Kundli: undefined;
  Astrology: undefined;
  AstrologyChat: undefined;
  BalSanskar: undefined;
  PostNatal: undefined;
  Prodigy: undefined;
  Parenting: { section?: 'all' | 'discipline_tracker' | 'progress_tracker' | 'expert_qa' | 'registration'; courseId?: string } | undefined;
  LiveSessions: undefined;
  ReferEarn: undefined;
  MedicalProfile: undefined;
  MotherProfile: undefined;
  FatherProfile: undefined;
  SupportChat: undefined;
  PregnancySafety: undefined;
  WeightTracker: undefined;
  DadiNuskha: undefined;
  DoctorSchool: undefined;
  MamaGuide: undefined;
  FertilityRecipes: undefined;
  BeejDailyProgress: undefined;
  ConceptionPoses: undefined;
  PregnancyGames: { initialGame?: 'cravings' | 'kick' | 'kicks' | 'myths' | 'memory' | 'riddle'; activityId?: string; day?: number; title?: string; instructions?: string } | undefined;
  GarbhSanskarLibrary: undefined;
  GarbhSanskarAudio: { initialTrack?: any; activityId?: string; day?: number } | undefined;
  PregnancyDetails: undefined;
  WaterIntake: undefined;
  FertilityTracker: undefined;
  BeejAyurvedicConsult: undefined;
  BeejLifestyleDiet: undefined;
  BeejLiveYoga: undefined;
  BeejAstrologyConsult: undefined;
};

export type RootStackParamList = {
  Auth: NavigatorScreenParams<AuthStackParamList>;
  Onboarding: NavigatorScreenParams<OnboardingStackParamList>;
  Main: NavigatorScreenParams<AppStackParamList>;
};

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
