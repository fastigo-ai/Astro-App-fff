import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { api } from '~/shared/api';

export type AuthStatus = 'idle' | 'sending_otp' | 'otp_sent' | 'verifying' | 'authenticated' | 'error';
export type AuthErrorReason = 'network' | 'invalid_phone' | 'invalid_otp' | 'expired_otp' | 'rate_limit_exceeded' | null;
export type UserRole = 'user' | 'admin' | 'super_admin';

export interface User {
  id: string;
  name: string;
  phone: string;
  email?: string;
  role?: UserRole;
  lmp_date?: string;
  avatar?: string;
  dob?: string;
  birth_month?: string | number;
  city?: string;
  state?: string;
  bloodGroup?: string;
  doctorName?: string;
  hospitalName?: string;
  partnerName?: string;
  remaining_months?: number;
  selected_module?: string;
  confirmed_month?: number;
  baby_dob?: string;
}

export interface MotherDetails {
  name: string;
  dob?: string;
  birth_month?: string | number;
  city?: string;
  state?: string;
  bloodGroup?: string;
  doctorName?: string;
  hospitalName?: string;
  partnerName?: string;
  remaining_months?: number;
  selected_module?: string;
  confirmed_month?: number;
  baby_dob?: string;
  height?: string;
  weight?: string;
  occupation?: string;
  emergencyContact?: string;
  medicalHistory?: string;
  allergies?: string;
}

export interface FatherDetails {
  name: string;
  phone?: string;
  email?: string;
  dob?: string;
  birth_month?: string | number;
  city?: string;
  state?: string;
  bloodGroup?: string;
  doctorName?: string;
  hospitalName?: string;
  partnerName?: string;
  remaining_months?: number;
  selected_module?: string;
  confirmed_month?: number;
  baby_dob?: string;
  occupation?: string;
  notes?: string;
}

export interface DoctorDetails {
  doctorName: string;
  hospitalName?: string;
  doctorPhone?: string;
  clinicAddress?: string;
  speciality?: string;
}

export type SubscriptionStatus = 'active' | 'trial' | 'expired' | 'none';

export interface JourneyData {
  stage: 'pregnant' | 'planning' | 'bal_sanskar';
  lmp_date?: string;
  edd_date?: string;
  baby_dob?: string;
  birth_month?: string | number;
  confirmed_month?: number;
  remaining_months?: number;
  planning_timeline?: string;
  selected_module?: string;
}

interface AuthState {
  status: AuthStatus;
  errorReason: AuthErrorReason;
  user: User | null;
  phoneNumber: string | null;
  hasLanguage: boolean;
  hasProfile: boolean;
  hasLifeStage: boolean;
  hasSeenPricing: boolean;
  hasSeenIntro: boolean;
  journeyData: JourneyData | null;
  otpRequestTimestamps: number[]; // For rate limiting
  subscriptionStatus: SubscriptionStatus;
  subscribedPrograms: string[];
  activeSubscriptions: Record<string, any>;
  daysRemaining: number | null;
  totalDays: number | null;
  subscriptionExpiresAt: string | null;
  isPlanExpired: boolean;
  babyKicks: number;
  isDemoActive: boolean;
  motherDetails: MotherDetails | null;
  fatherDetails: FatherDetails | null;
  doctorDetails: DoctorDetails | null;
  activeProgramId: string;
  
  // Actions
  setActiveProgramId: (programId: string) => Promise<void>;
  fetchFamilyDetails: () => Promise<void>;
  updateMotherDetails: (details: Partial<MotherDetails>) => Promise<boolean>;
  updateFatherDetails: (details: Partial<FatherDetails>) => Promise<boolean>;
  updateDoctorDetails: (details: Partial<DoctorDetails>) => Promise<boolean>;
  activateDemo: (month?: number) => Promise<void>;
  setHasLanguage: (val: boolean) => void;
  setHasProfile: (val: boolean, data?: { name: string; dob: string; city: string; state: string }) => void;
  setHasLifeStage: (val: boolean, stageId?: string, extraData?: any) => void;
  setHasSeenPricing: (val: boolean) => void;
  setHasSeenIntro: (val: boolean) => void;
  setJourneyData: (data: JourneyData) => void;
  restoreSession: () => Promise<void>;
  sendOtp: (phone: string) => Promise<void>;
  verifyOtp: (otp: string) => Promise<void>;
  resetState: () => void;
  logout: () => Promise<void>;
  deleteAccount: (reason?: string) => Promise<boolean>;
  setSubscriptionStatus: (status: SubscriptionStatus) => void;
  fetchSubscriptionStatus: () => Promise<void>;
  incrementBabyKicks: () => void;
  isProgramSubscribed: (programId: string) => boolean;
  isModuleUnlocked: (moduleId: string) => boolean;
  subscribeToProgram: (programId: string, planDetails: any) => Promise<void>;
  setUserAvatar: (avatarUri: string) => Promise<void>;
  updateUserProfile: (data: Partial<User>) => Promise<void>;
  updateJourneyDetails: (data: Partial<JourneyData>) => Promise<void>;
}

const RATE_LIMIT_COUNT = 3;
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes

export const useAuthStore = create<AuthState>((set, get) => ({
  status: 'idle',
  errorReason: null,
  user: null,
  phoneNumber: null,
  hasLanguage: false,
  hasProfile: false,
  hasLifeStage: false,
  hasSeenPricing: false,
  hasSeenIntro: false,
  journeyData: null,
  otpRequestTimestamps: [],
  subscriptionStatus: 'none',
  subscribedPrograms: [],
  activeSubscriptions: {},
  daysRemaining: null,
  totalDays: null,
  subscriptionExpiresAt: null,
  isPlanExpired: false,
  babyKicks: 0,
  isDemoActive: false,
  motherDetails: null,
  fatherDetails: null,
  doctorDetails: null,
  activeProgramId: 'garbh_sanskar',

  setActiveProgramId: async (programId: string) => {
    await AsyncStorage.setItem('@garbhcompanion/active_program_id', programId).catch(() => {});
    set({ activeProgramId: programId });
  },

  activateDemo: async (month = 2) => {
    await AsyncStorage.setItem('@garbhcompanion/has_seen_pricing', 'true');
    await AsyncStorage.setItem('@garbhcompanion/has_seen_intro', 'true');
    await AsyncStorage.setItem('@garbhcompanion/is_demo_active', 'true');
    await AsyncStorage.setItem('@garbhcompanion/subscription_status', 'trial');

    const confirmedMonth = month;
    const remainingMonths = Math.max(1, 10 - confirmedMonth);
    const existing = get().journeyData || { stage: 'pregnant' as const };
    const jData: JourneyData = {
      ...existing,
      stage: 'pregnant',
      confirmed_month: confirmedMonth,
      remaining_months: remainingMonths,
    };

    await AsyncStorage.setItem('@garbhcompanion/life_stage_extra', JSON.stringify(jData));

    // Sync demo activation to backend
    const phone = get().phoneNumber || get().user?.phone;
    if (phone) {
      api.post('/api/v1/auth/journey', {
        phone,
        stage: 'pregnant',
        confirmed_month: confirmedMonth,
        remaining_months: remainingMonths,
      }).catch(() => {});
    }

    set({
      hasSeenPricing: true,
      hasSeenIntro: true,
      isDemoActive: true,
      subscriptionStatus: 'trial',
      journeyData: jData,
    });
  },

  setHasLanguage: async (val: boolean) => {
    if (val) {
      await AsyncStorage.setItem('@garbhcompanion/has_language', 'true');
    }
    set({ hasLanguage: val });
  },

  setHasProfile: async (val: boolean, data?: { name: string; dob: string; city: string; state: string }) => {
    if (val) {
      await AsyncStorage.setItem('@garbhcompanion/has_profile', 'true');
      if (data) {
        await AsyncStorage.setItem('@garbhcompanion/profile_data', JSON.stringify(data));
        
        // Update user name, dob, city, state in state
        set((state) => ({
          user: state.user
            ? { ...state.user, name: data.name, dob: data.dob, city: data.city, state: data.state }
            : { id: '1', phone: state.phoneNumber || '', name: data.name, dob: data.dob, city: data.city, state: data.state },
        }));

        // Automatically sync to backend profile endpoint
        const phone = get().phoneNumber || get().user?.phone;
        if (phone) {
          api.post('/api/v1/profile/details', {
            phone,
            name: data.name,
            dob: data.dob,
            city: data.city,
            state: data.state,
          }).catch(() => {});
        }
      }
    }
    set({ hasProfile: val });
  },

  setHasLifeStage: async (val: boolean, stageId?: string, extraData?: any) => {
    const isGarbhStage = stageId === 'pregnant';
    const cleanExtraData = isGarbhStage
      ? extraData
      : {
          ...extraData,
          lmp_date: undefined,
          edd_date: undefined,
          confirmed_month: undefined,
          remaining_months: undefined,
        };

    if (val) {
      await AsyncStorage.setItem('@garbhcompanion/has_life_stage', 'true');
      if (stageId) {
        await AsyncStorage.setItem('@garbhcompanion/life_stage_data', stageId);
      }
      if (cleanExtraData) {
        await AsyncStorage.setItem('@garbhcompanion/life_stage_extra', JSON.stringify(cleanExtraData));
      }

      // Automatically sync life stage to backend
      const phone = get().phoneNumber || get().user?.phone;
      if (phone) {
        api.post('/api/v1/auth/journey', {
          phone,
          stage: stageId || (isGarbhStage ? 'pregnant' : 'planning'),
          ...cleanExtraData,
        }).catch(() => {});
      }
    }
    
    // Also save to state so it's instantly available without reloading
    const jData = cleanExtraData ? { stage: (stageId as any) || (isGarbhStage ? 'pregnant' : 'planning'), ...cleanExtraData } : null;
    const initialProgForStage = stageId === 'planning' ? 'beej_sanskar' : stageId === 'bal_sanskar' ? 'bal_sanskar' : 'garbh_sanskar';
    AsyncStorage.setItem('@garbhcompanion/active_program_id', initialProgForStage).catch(() => {});
    set((state) => ({ 
      hasLifeStage: val,
      journeyData: jData || state.journeyData,
      activeProgramId: initialProgForStage,
      user: state.user ? { ...state.user, lmp_date: isGarbhStage ? extraData?.lmp_date : undefined } : null
    }));
  },

  setHasSeenPricing: async (val: boolean) => {
    if (val) {
      await AsyncStorage.setItem('@garbhcompanion/has_seen_pricing', 'true');
    } else {
      await AsyncStorage.removeItem('@garbhcompanion/has_seen_pricing');
    }
    set({ hasSeenPricing: val });
  },

  setHasSeenIntro: async (val: boolean) => {
    if (val) {
      await AsyncStorage.setItem('@garbhcompanion/has_seen_intro', 'true');
    }
    set({ hasSeenIntro: val });
  },

  setJourneyData: (data: JourneyData) => {
    set({ journeyData: data });
    AsyncStorage.setItem('@garbhcompanion/life_stage_extra', JSON.stringify(data)).catch(() => {});
    if (data.stage) {
      AsyncStorage.setItem('@garbhcompanion/life_stage_data', data.stage).catch(() => {});
    }

    const phone = get().phoneNumber || get().user?.phone;
    if (phone) {
      api.post('/api/v1/auth/journey', {
        phone,
        ...data,
      }).catch(() => {});
    }
  },

  restoreSession: async () => {
    const hasLang = await AsyncStorage.getItem('@garbhcompanion/has_language');
    const hasProf = await AsyncStorage.getItem('@garbhcompanion/has_profile');
    const hasLife = await AsyncStorage.getItem('@garbhcompanion/has_life_stage');
    const hasPricing = await AsyncStorage.getItem('@garbhcompanion/has_seen_pricing');
    const hasIntro = await AsyncStorage.getItem('@garbhcompanion/has_seen_intro');
    const isDemo = await AsyncStorage.getItem('@garbhcompanion/is_demo_active');
    const storedSub = await AsyncStorage.getItem('@garbhcompanion/subscription_status');
    const hasSession = await AsyncStorage.getItem('@mock_session');
    const token = await AsyncStorage.getItem('@jwt_token');
    
    // Attempt to read saved profile data
    let profileData = null;
    if (hasProf) {
      const storedData = await AsyncStorage.getItem('@garbhcompanion/profile_data');
      if (storedData) profileData = JSON.parse(storedData);
    }
    
    let extraData = null;
    const stageId = await AsyncStorage.getItem('@garbhcompanion/life_stage_data');
    if (hasLife) {
      const storedExtra = await AsyncStorage.getItem('@garbhcompanion/life_stage_extra');
      if (storedExtra) extraData = JSON.parse(storedExtra);
    }

    const isPregnantStage = stageId === 'pregnant' || extraData?.stage === 'pregnant';
    const jData: JourneyData | null = extraData ? { 
      stage: (stageId as any) || (isPregnantStage ? 'pregnant' : 'planning'), 
      ...extraData,
      lmp_date: isPregnantStage ? extraData.lmp_date : undefined,
      edd_date: isPregnantStage ? extraData.edd_date : undefined,
      confirmed_month: isPregnantStage ? extraData.confirmed_month : undefined,
      remaining_months: isPregnantStage ? extraData.remaining_months : undefined,
    } : null;
    
    const storedAvatar = await AsyncStorage.getItem('@garbhcompanion/user_avatar');
    const storedPhone = await AsyncStorage.getItem('@garbhcompanion/auth_phone');
    const storedPrograms = await AsyncStorage.getItem('@garbhcompanion/subscribed_programs');
    const storedActiveSubs = await AsyncStorage.getItem('@garbhcompanion/active_subscriptions');
    const storedActiveProg = await AsyncStorage.getItem('@garbhcompanion/active_program_id');
    let parsedPrograms: string[] = [];
    let parsedActiveSubs: Record<string, any> = {};
    if (storedPrograms) {
      try { parsedPrograms = JSON.parse(storedPrograms); } catch (e) {}
    }
    if (storedActiveSubs) {
      try { parsedActiveSubs = JSON.parse(storedActiveSubs); } catch (e) {}
    }

    const effectiveActiveProg =
      storedActiveProg ||
      (parsedPrograms.length > 0 ? parsedPrograms[0] : null) ||
      (extraData?.selected_module ? extraData.selected_module : null) ||
      (stageId === 'planning' ? 'beej_sanskar' : stageId === 'bal_sanskar' ? 'bal_sanskar' : 'garbh_sanskar');

    if (hasSession === 'true' && token) {
      // Restore API token for subsequent requests
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;

      set({ 
        status: 'authenticated', 
        phoneNumber: profileData?.phone || storedPhone || null,
        activeProgramId: effectiveActiveProg || 'garbh_sanskar',
        user: { 
          id: '1', 
          name: profileData?.name || 'New Mom', 
          phone: profileData?.phone || storedPhone || '',
          lmp_date: extraData?.lmp_date,
          avatar: storedAvatar || undefined,
          dob: profileData?.dob,
          city: profileData?.city,
          state: profileData?.state,
          bloodGroup: profileData?.bloodGroup,
          doctorName: profileData?.doctorName,
          hospitalName: profileData?.hospitalName,
          partnerName: profileData?.partnerName,
        },
        hasLanguage: !!hasLang,
        hasProfile: !!hasProf,
        hasLifeStage: !!hasLife,
        hasSeenPricing: !!hasPricing,
        hasSeenIntro: !!hasIntro,
        isDemoActive: isDemo === 'true',
        journeyData: jData,
        subscriptionStatus: (storedSub as any) || 'none',
        subscribedPrograms: parsedPrograms,
        activeSubscriptions: parsedActiveSubs,
      });

      // Synchronize latest live subscription from backend
      get().fetchSubscriptionStatus().catch(() => {});
    } else {
      set({ 
        status: 'idle', 
        activeProgramId: effectiveActiveProg || 'garbh_sanskar',
        user: storedAvatar ? { 
          id: '1', 
          name: profileData?.name || 'New Mom', 
          phone: profileData?.phone || '', 
          avatar: storedAvatar,
          dob: profileData?.dob,
          city: profileData?.city,
          state: profileData?.state,
          bloodGroup: profileData?.bloodGroup,
          doctorName: profileData?.doctorName,
          hospitalName: profileData?.hospitalName,
          partnerName: profileData?.partnerName,
        } : null, 
        isDemoActive: isDemo === 'true',
        subscribedPrograms: parsedPrograms,
        activeSubscriptions: parsedActiveSubs,
        subscriptionStatus: (storedSub as any) || 'none' 
      });
    }
  },

  updateUserProfile: async (data: Partial<User>) => {
    const currentUser = get().user || { id: '1', name: 'New Mom', phone: '' };
    const updatedUser = { ...currentUser, ...data };
    
    // Save to profile_data in AsyncStorage
    const existingRaw = await AsyncStorage.getItem('@garbhcompanion/profile_data');
    let existingProfile: any = {};
    if (existingRaw) {
      try { existingProfile = JSON.parse(existingRaw); } catch (e) {}
    }
    const mergedProfile = { ...existingProfile, ...data };
    await AsyncStorage.setItem('@garbhcompanion/profile_data', JSON.stringify(mergedProfile));
    
    if (data.avatar) {
      await AsyncStorage.setItem('@garbhcompanion/user_avatar', data.avatar);
    }
    
    set({ user: updatedUser });
    
    try {
      await api.post('/api/v1/profile/details', mergedProfile).catch(() => {});
    } catch (e) {}
  },

  updateJourneyDetails: async (data: Partial<JourneyData>) => {
    const current = get().journeyData || ({ stage: 'pregnant' as const } as JourneyData);
    const merged: JourneyData = { ...current, ...data };
    await AsyncStorage.setItem('@garbhcompanion/life_stage_extra', JSON.stringify(merged));
    if (merged.stage) {
      await AsyncStorage.setItem('@garbhcompanion/life_stage_data', merged.stage);
    }
    set((state) => ({
      journeyData: merged,
      user: state.user ? { ...state.user, lmp_date: merged.lmp_date } : null,
    }));

    try {
      await api.post('/api/v1/profile/details', {
        name: get().user?.name || '',
        ...merged,
      }).catch(() => {});
    } catch (e) {}
  },

  fetchFamilyDetails: async () => {
    try {
      const res = await api.get('/api/v1/profile/family');
      if (res.data?.success && res.data?.data) {
        set({
          motherDetails: res.data.data.mother,
          fatherDetails: res.data.data.father,
          doctorDetails: res.data.data.doctor,
        });
      }
    } catch (e) {
      console.warn('Fetch family details optional error:', e);
    }
  },

  updateMotherDetails: async (details: Partial<MotherDetails>) => {
    try {
      const current = get().motherDetails || { name: get().user?.name || '' };
      const updated = { ...current, ...details } as MotherDetails;
      set({ motherDetails: updated });
      if (details.name) {
        set(state => ({ user: state.user ? { ...state.user, name: details.name! } : state.user }));
      }
      await api.put('/api/v1/profile/mother', updated);
      return true;
    } catch (e) {
      console.warn('Update mother details error:', e);
      return false;
    }
  },

  updateFatherDetails: async (details: Partial<FatherDetails>) => {
    try {
      const current = get().fatherDetails || { name: '' };
      const updated = { ...current, ...details } as FatherDetails;
      set({ fatherDetails: updated });
      await api.put('/api/v1/profile/father', updated);
      return true;
    } catch (e) {
      console.warn('Update father details error:', e);
      return false;
    }
  },

  updateDoctorDetails: async (details: Partial<DoctorDetails>) => {
    try {
      const current = get().doctorDetails || { doctorName: '' };
      const updated = { ...current, ...details } as DoctorDetails;
      set({ doctorDetails: updated });
      await api.put('/api/v1/profile/doctor', updated);
      return true;
    } catch (e) {
      console.warn('Update doctor details error:', e);
      return false;
    }
  },

  setUserAvatar: async (avatarUri: string) => {
    await AsyncStorage.setItem('@garbhcompanion/user_avatar', avatarUri);
    set((state) => ({
      user: state.user
        ? { ...state.user, avatar: avatarUri }
        : { id: '1', name: 'New Mom', phone: '', avatar: avatarUri }
    }));
    try {
      await api.put('/api/v1/profile/avatar', { avatar: avatarUri }).catch(() => {});
    } catch (e) {}
  },

  sendOtp: async (phone: string) => {
    const now = Date.now();
    const { otpRequestTimestamps } = get();
    
    // Filter timestamps to only those within the window
    const recentRequests = otpRequestTimestamps.filter(t => now - t < RATE_LIMIT_WINDOW_MS);
    
    if (recentRequests.length >= RATE_LIMIT_COUNT) {
      set({ 
        status: 'error', 
        errorReason: 'rate_limit_exceeded',
        otpRequestTimestamps: recentRequests 
      });
      return;
    }

    set({ status: 'sending_otp', errorReason: null, phoneNumber: phone });
    
    try {
      const response = await api.post('/api/v1/auth/send-otp', { phone });
      
      if (response.data.success) {
        set({ 
          status: 'otp_sent', 
          otpRequestTimestamps: [...recentRequests, now] 
        });
      } else {
        set({ status: 'error', errorReason: 'network' });
      }
    } catch (error: any) {
      if (error?.response?.status === 429) {
        set({ status: 'error', errorReason: 'rate_limit_exceeded' });
      } else {
        set({ status: 'error', errorReason: 'network' });
      }
    }
  },

  verifyOtp: async (otp: string) => {
    set({ status: 'verifying', errorReason: null });
    
    try {
      const { phoneNumber } = get();
      const response = await api.post('/api/v1/auth/verify-otp', { 
        phone: phoneNumber, 
        otp 
      });

      if (response.data.success) {
        const { accessToken, refreshToken, isNewUser, user } = response.data.data;
        
        // Setup API token for subsequent requests globally
        api.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
        
        // Save session locally
        await AsyncStorage.setItem('@mock_session', 'true');
        await AsyncStorage.setItem('@jwt_token', accessToken);
        await AsyncStorage.setItem('@garbhcompanion/auth_phone', phoneNumber || user?.phone || '');
        if (refreshToken) {
          await AsyncStorage.setItem('@refresh_token', refreshToken);
        }

        const hasLang = await AsyncStorage.getItem('@garbhcompanion/has_language');

        if (isNewUser) {
          // New User: Clear previous profile & stage data so user completes onboarding form
          await AsyncStorage.removeItem('@garbhcompanion/has_profile');
          await AsyncStorage.removeItem('@garbhcompanion/profile_data');
          await AsyncStorage.removeItem('@garbhcompanion/has_life_stage');
          await AsyncStorage.removeItem('@garbhcompanion/life_stage_data');
          await AsyncStorage.removeItem('@garbhcompanion/life_stage_extra');
          await AsyncStorage.removeItem('@garbhcompanion/has_seen_pricing');
          await AsyncStorage.removeItem('@garbhcompanion/has_seen_intro');

          set({ 
            status: 'authenticated', 
            phoneNumber: phoneNumber || user?.phone || '',
            user: { id: user?.id || '1', name: '', phone: phoneNumber || '' },
            otpRequestTimestamps: [],
            hasLanguage: !!hasLang,
            hasProfile: false, // Will navigate to ProfileSetup form
            hasLifeStage: false,
            hasSeenPricing: false,
            hasSeenIntro: false,
            journeyData: null,
          });
        } else {
          // Returning User: Profile already exists on server
          await AsyncStorage.setItem('@garbhcompanion/has_profile', 'true');
          await AsyncStorage.setItem(
            '@garbhcompanion/profile_data',
            JSON.stringify({
              name: user?.name || '',
              dob: user?.dob || '',
              city: user?.city || '',
              state: user?.state || '',
              phone: phoneNumber || user?.phone || '',
              bloodGroup: user?.bloodGroup,
              doctorName: user?.doctorName,
              hospitalName: user?.hospitalName,
              partnerName: user?.partnerName,
            })
          );
          if (user?.avatar) {
            await AsyncStorage.setItem('@garbhcompanion/user_avatar', user.avatar);
          }

          const hasStageOrSub = Boolean(
            user?.stage ||
            user?.selected_module ||
            user?.subscriptionStatus === 'active'
          );
          const effectiveStage =
            user?.stage ||
            (user?.selected_module?.includes('beej') || user?.selected_module?.includes('garbhadhaan')
              ? 'planning'
              : user?.selected_module?.includes('bal')
              ? 'bal_sanskar'
              : 'pregnant');

          if (hasStageOrSub) {
            await AsyncStorage.setItem('@garbhcompanion/has_life_stage', 'true');
            await AsyncStorage.setItem('@garbhcompanion/life_stage_data', effectiveStage);
          }
          await AsyncStorage.setItem('@garbhcompanion/has_seen_pricing', 'true');
          await AsyncStorage.setItem('@garbhcompanion/has_seen_intro', 'true');
          await AsyncStorage.setItem('@garbhcompanion/has_language', 'true');

          const isGarbhUser = effectiveStage === 'pregnant' || user?.selected_module?.includes('garbh');
          const jData: JourneyData | null = hasStageOrSub
            ? {
                stage: effectiveStage,
                selected_module: user?.selected_module,
                baby_dob: user?.baby_dob,
                birth_month: user?.birth_month,
                lmp_date: isGarbhUser ? user?.lmp_date : undefined,
                edd_date: isGarbhUser ? user?.edd_date : undefined,
                confirmed_month: isGarbhUser ? (user?.confirmed_month || 2) : undefined,
                remaining_months: isGarbhUser ? (user?.remaining_months || 8) : undefined,
              }
            : null;

          if (jData) {
            await AsyncStorage.setItem('@garbhcompanion/life_stage_extra', JSON.stringify(jData));
          }

          const resolvedProgramId =
            user?.selected_module ||
            (effectiveStage === 'planning'
              ? 'beej_sanskar'
              : effectiveStage === 'bal_sanskar'
              ? 'bal_sanskar'
              : 'garbh_sanskar');

          await AsyncStorage.setItem('@garbhcompanion/active_program_id', resolvedProgramId);

          set({ 
            status: 'authenticated', 
            phoneNumber: phoneNumber || user?.phone || '',
            activeProgramId: resolvedProgramId,
            user: { 
              id: user?.id || '1', 
              name: user?.name || 'Mom', 
              phone: phoneNumber || user?.phone || '',
              dob: user?.dob || '',
              birth_month: user?.birth_month,
              city: user?.city || '',
              state: user?.state || '',
              lmp_date: user?.lmp_date,
              baby_dob: user?.baby_dob,
              selected_module: user?.selected_module,
              avatar: user?.avatar || undefined,
              bloodGroup: user?.bloodGroup,
              doctorName: user?.doctorName,
              hospitalName: user?.hospitalName,
              partnerName: user?.partnerName,
            },
            otpRequestTimestamps: [],
            hasLanguage: true,
            hasProfile: true, // Bypasses ProfileSetup form straight to MainTabs
            hasLifeStage: hasStageOrSub,
            hasSeenPricing: true,
            hasSeenIntro: true,
            journeyData: jData,
            subscriptionStatus: user?.subscriptionStatus || 'none',
          });

          // Immediately sync active subscriptions from backend
          get().fetchSubscriptionStatus().catch(() => {});
        }
      } else {
        set({ status: 'error', errorReason: 'invalid_otp' });
      }
    } catch (error: any) {
      if (error?.response?.status === 429) {
        set({ status: 'error', errorReason: 'rate_limit_exceeded' });
      } else if (error?.response?.status === 401) {
        set({ status: 'error', errorReason: 'invalid_otp' });
      } else {
        set({ status: 'error', errorReason: 'network' });
      }
    }
  },

  resetState: () => {
    AsyncStorage.removeItem('@astrobaby_navigation_state').catch(() => {});
    set({ status: 'idle', errorReason: null });
  },

  logout: async () => {
    await AsyncStorage.removeItem('@astrobaby_navigation_state');
    await AsyncStorage.removeItem('@mock_session');
    await AsyncStorage.removeItem('@jwt_token');
    await AsyncStorage.removeItem('@refresh_token');
    await AsyncStorage.removeItem('@garbhcompanion/has_language');
    await AsyncStorage.removeItem('@garbhcompanion/has_profile');
    await AsyncStorage.removeItem('@garbhcompanion/profile_data');
    await AsyncStorage.removeItem('@garbhcompanion/has_life_stage');
    await AsyncStorage.removeItem('@garbhcompanion/life_stage_data');
    await AsyncStorage.removeItem('@garbhcompanion/life_stage_extra');
    await AsyncStorage.removeItem('@garbhcompanion/has_seen_pricing');
    await AsyncStorage.removeItem('@garbhcompanion/has_seen_intro');
    await AsyncStorage.removeItem('@garbhcompanion/is_demo_active');
    await AsyncStorage.removeItem('@garbhcompanion/subscription_status');
    set({ 
      status: 'idle', 
      user: null, 
      phoneNumber: null, 
      subscriptionStatus: 'none', 
      hasLanguage: false, 
      hasProfile: false, 
      hasLifeStage: false, 
      hasSeenPricing: false, 
      hasSeenIntro: false,
      isDemoActive: false,
      journeyData: null 
    });
  },

  deleteAccount: async (reason?: string) => {
    try {
      await api.delete('/api/v1/profile', { data: { reason } });
    } catch (error) {
      console.warn('[AuthStore] Soft-delete API call failed or offline:', error);
    } finally {
      await get().logout();
    }
    return true;
  },

  setSubscriptionStatus: (status: SubscriptionStatus) => set({ subscriptionStatus: status }),

  fetchSubscriptionStatus: async () => {
    try {
      const userPhone = get().user?.phone || get().phoneNumber || undefined;
      const res = await api.get('/api/v1/subscription/status', {
        params: userPhone ? { phone: userPhone } : undefined,
      });
      if (res.data?.success && res.data.data) {
        const subData = res.data.data;
        const isExpired = !!(subData.isExpired || subData.status === 'expired');
        const status: SubscriptionStatus =
          subData.hasActiveSubscription || subData.status === 'active'
            ? 'active'
            : subData.isTrial || subData.status === 'trial' || get().isDemoActive
            ? 'trial'
            : 'none';

        const programs: string[] = isExpired
          ? []
          : subData.subscribedPrograms ||
            (subData.subscription?.programId ? [subData.subscription.programId] : []);
        const activeSubs: Record<string, any> = isExpired
          ? {}
          : subData.activeSubscriptions ||
            (subData.subscription
              ? { [subData.subscription.programId || 'garbh_sanskar']: subData.subscription }
              : {});

        await AsyncStorage.setItem('@garbhcompanion/subscription_status', status);
        if (isExpired) {
          await AsyncStorage.setItem('@garbhcompanion/subscribed_programs', JSON.stringify([]));
          await AsyncStorage.setItem('@garbhcompanion/active_subscriptions', JSON.stringify({}));
        } else {
          if (programs.length > 0) {
            await AsyncStorage.setItem('@garbhcompanion/subscribed_programs', JSON.stringify(programs));
          }
          if (Object.keys(activeSubs).length > 0) {
            await AsyncStorage.setItem('@garbhcompanion/active_subscriptions', JSON.stringify(activeSubs));
          }
        }

        const prevPrograms = get().subscribedPrograms || [];
        const currentActive = get().activeProgramId;
        const newlyGranted = programs.find((p) => !prevPrograms.includes(p));
        const effectiveActive = newlyGranted
          ? newlyGranted
          : programs.length > 0 && !programs.includes(currentActive)
          ? programs[0]
          : currentActive;

        const hasActiveGrant = status === 'active' && programs.length > 0;
        if (hasActiveGrant) {
          await AsyncStorage.setItem('@garbhcompanion/active_program_id', effectiveActive);
          await AsyncStorage.setItem('@garbhcompanion/has_life_stage', 'true');
          await AsyncStorage.setItem('@garbhcompanion/has_seen_pricing', 'true');
          await AsyncStorage.setItem('@garbhcompanion/has_seen_intro', 'true');
        }

        set({
          subscriptionStatus: status,
          isPlanExpired: isExpired,
          daysRemaining: typeof subData.daysRemaining === 'number' ? subData.daysRemaining : null,
          totalDays: typeof subData.totalDays === 'number' ? subData.totalDays : null,
          subscriptionExpiresAt: subData.expiresAt || null,
          subscribedPrograms: isExpired ? [] : programs,
          activeSubscriptions: isExpired ? {} : activeSubs,
          activeProgramId: effectiveActive,
          ...(hasActiveGrant
            ? {
                hasLifeStage: true,
                hasSeenPricing: true,
                hasSeenIntro: true,
              }
            : {}),
        });
      }
    } catch (e) {
      console.warn('Failed to fetch subscription status from server:', e);
    }
  },

  incrementBabyKicks: () => {
    set((state) => ({ babyKicks: state.babyKicks + 1 }));
  },

  isProgramSubscribed: (programId: string) => {
    const { subscriptionStatus, subscribedPrograms, activeSubscriptions, isDemoActive } = get();
    const canon = (id: string) => (id === 'garbhadhaan' ? 'garbhdhaan_sanskar' : id);
    const target = canon(programId);

    const subRecord = activeSubscriptions?.[target] || activeSubscriptions?.[programId];
    if (subRecord?.expiresAt) {
      const expMs = new Date(subRecord.expiresAt).getTime();
      if (!isNaN(expMs) && expMs < Date.now()) {
        return false;
      }
    }

    const hasExplicit = subscribedPrograms.some((p) => canon(p) === target);
    if (hasExplicit) return true;

    if (target === 'garbh_sanskar') {
      if (subscribedPrograms.length === 0 && (subscriptionStatus === 'active' || subscriptionStatus === 'trial' || isDemoActive)) {
        return true;
      }
      return subscribedPrograms.includes('garbh_sanskar') || isDemoActive;
    }
    return false;
  },

  isModuleUnlocked: (moduleId: string) => {
    const { subscriptionStatus, subscribedPrograms, activeSubscriptions, isDemoActive } = get();
    // If full Garbhsanskar subscription is active or demo is active, default modules are unlocked
    if (subscriptionStatus === 'active' || subscriptionStatus === 'trial' || isDemoActive) return true;

    // Check specific module against all active program subscriptions
    for (const progId of subscribedPrograms) {
      const sub = activeSubscriptions[progId];
      if (sub && Array.isArray(sub.unlockedModules) && sub.unlockedModules.includes(moduleId)) {
        return true;
      }
    }
    return false;
  },

  subscribeToProgram: async (programId: string, planDetails: any) => {
    const { subscribedPrograms, activeSubscriptions } = get();
    const updatedPrograms = Array.from(new Set([...subscribedPrograms, programId]));
    const updatedActiveSubs = {
      ...activeSubscriptions,
      [programId]: {
        ...planDetails,
        activatedAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + (planDetails?.durationMonths || 3) * 30 * 24 * 60 * 60 * 1000).toISOString(),
      },
    };

    await AsyncStorage.setItem('@garbhcompanion/subscribed_programs', JSON.stringify(updatedPrograms));
    await AsyncStorage.setItem('@garbhcompanion/active_subscriptions', JSON.stringify(updatedActiveSubs));
    await AsyncStorage.setItem('@garbhcompanion/subscription_status', 'active');
    await AsyncStorage.setItem('@garbhcompanion/active_program_id', programId);

    set({
      subscribedPrograms: updatedPrograms,
      activeSubscriptions: updatedActiveSubs,
      subscriptionStatus: 'active',
      activeProgramId: programId,
    });
  },
}));
