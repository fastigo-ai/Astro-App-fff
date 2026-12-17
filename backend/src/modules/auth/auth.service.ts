import jwt from 'jsonwebtoken';
import { authRepository } from './auth.repository';
import { smsProvider } from './sms/smsProviderFactory';
import { JWT_SECRET, SUPER_ADMIN_PHONE, UserRole } from '../../shared/config/constants';
import { parseDobInfo } from '../../shared/utils/dateUtils';

export const authService = {
  async sendOtp(phone: string) {
    const cleaned = phone.trim();
    // 4-digit OTP for mobile input
    const generatedOtp = Math.floor(1000 + Math.random() * 9000).toString();
    return smsProvider.sendOtp(cleaned, generatedOtp);
  },

  async verifyOtp(phone: string, otp: string) {
    const cleaned = phone.trim();
    const verification = await smsProvider.verifyOtp(cleaned, otp.trim());

    if (!verification.valid) {
      return null;
    }

    // Determine initial role: if phone matches SUPER_ADMIN_PHONE, grant super_admin
    const defaultRole: UserRole = cleaned === SUPER_ADMIN_PHONE ? 'super_admin' : 'user';

    // Check if user already exists
    let user = await authRepository.findByPhone(cleaned);

    if (!user) {
      const generatedUserId = `usr_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      user = await authRepository.upsertUserJourney(cleaned, {
        userId: generatedUserId,
        phone: cleaned,
        role: defaultRole,
        is_deleted: false,
      });
    } else if (user.is_deleted) {
      // Reactivate returning user if previously soft-deleted (fresh onboarding flow)
      user = await authRepository.upsertUserJourney(cleaned, {
        is_deleted: false,
        deleted_at: undefined,
        deletion_reason: undefined,
        name: '', // reset name so user goes through fresh onboarding form
        dob: '',
        avatar: '',
        selected_module: undefined,
        stage: undefined,
        confirmed_month: undefined,
        remaining_months: undefined,
        subscription_status: 'none',
        role: user.role || defaultRole,
      });
      console.log(`[Reactivation] Soft-deleted user ${cleaned} reactivated upon successful OTP verification.`);
    } else if (!user.role || (cleaned === SUPER_ADMIN_PHONE && user.role !== 'super_admin')) {
      const assignedRole: UserRole = cleaned === SUPER_ADMIN_PHONE ? 'super_admin' : (user.role || 'user');
      user = await authRepository.upsertUserJourney(cleaned, { role: assignedRole });
    }

    const currentRole: UserRole = user.role || defaultRole;

    // A user is considered a returning user if their profile (name, dob, or avatar) is already set
    const hasProfile = Boolean(
      (user.name && user.name.trim().length > 0) ||
      (user.dob && user.dob.trim().length > 0) ||
      (user.avatar && user.avatar.trim().length > 0)
    );
    const hasLifeStage = Boolean(user.stage || user.selected_module);
    const isNewUser = !hasProfile;

    const payload = {
      id: user.userId || user._id || `usr_${Date.now()}`,
      phone: user.phone || cleaned,
      role: currentRole,
      assignedCourses: Array.isArray((user as any).assignedCourses) ? (user as any).assignedCourses : [],
    };

    const staffRoles: UserRole[] = ['doctor', 'astrologer', 'course_master', 'admin', 'super_admin'];
    const expiresIn = staffRoles.includes(currentRole) ? '7d' : '24h';
    const accessToken = jwt.sign(payload, JWT_SECRET, { expiresIn });
    const refreshToken = jwt.sign(payload, JWT_SECRET, { expiresIn: '30d' });

    return {
      accessToken,
      refreshToken,
      isNewUser,
      user: {
        id: user.userId || user._id,
        phone: user.phone || cleaned,
        role: currentRole,
        assignedCourses: Array.isArray((user as any).assignedCourses) ? (user as any).assignedCourses : [],
        specialty: (user as any).specialty || '',
        name: user.name || '',
        dob: user.dob || '',
        birth_month: user.birth_month,
        city: user.city || '',
        state: user.state || '',
        avatar: user.avatar || '',
        language: user.language || 'en',
        stage: user.stage,
        selected_module: user.selected_module,
        lmp_date: user.lmp_date,
        edd_date: user.edd_date,
        baby_dob: user.baby_dob,
        confirmed_month: user.confirmed_month,
        remaining_months: user.remaining_months,
        bloodGroup: user.bloodGroup,
        doctorName: user.doctorName,
        hospitalName: user.hospitalName,
        partnerName: user.partnerName,
        hasProfile,
        hasLifeStage,
        subscriptionStatus: user.subscription_status || 'none',
      },
    };
  },

  async saveJourney(params: {
    userId: string;
    phone: string;
    stage?: 'pregnant' | 'planning' | 'delivered' | 'bal_sanskar' | string;
    lmp_date?: string;
    edd_date?: string;
    baby_dob?: string;
    confirmed_month?: number;
    remaining_months?: number;
    planning_timeline?: string;
    dob?: string;
    birth_month?: string | number;
    city?: string;
    state?: string;
    name?: string;
    selected_module?: string;
  }) {
    console.log(
      `[Backend] Saving Journey to Collection for user ${params.phone}: Stage=${params.stage}, Month=${params.confirmed_month}, Remaining=${params.remaining_months}, DOB=${params.dob}`
    );

    const dobInfo = parseDobInfo(params.dob);
    const isPregnant = params.stage === 'pregnant' || params.selected_module?.includes('garbh');

    return authRepository.upsertUserJourney(params.phone, {
      userId: params.userId,
      phone: params.phone,
      stage: params.stage as any,
      lmp_date: isPregnant ? params.lmp_date : undefined,
      edd_date: isPregnant ? params.edd_date : undefined,
      baby_dob: params.stage === 'bal_sanskar' ? params.baby_dob : undefined,
      confirmed_month: isPregnant && params.confirmed_month ? Number(params.confirmed_month) : undefined,
      remaining_months: isPregnant && params.remaining_months ? Number(params.remaining_months) : undefined,
      planning_timeline: params.stage === 'planning' ? params.planning_timeline : undefined,
      selected_module: params.selected_module,
      ...(params.name ? { name: params.name } : {}),
      ...(params.city ? { city: params.city } : {}),
      ...(params.state ? { state: params.state } : {}),
      ...(params.dob ? { dob: params.dob } : {}),
      ...(dobInfo.birth_month
        ? { birth_month: dobInfo.birth_month }
        : params.birth_month
        ? { birth_month: params.birth_month }
        : {}),
      ...(dobInfo.birth_month_name ? { birth_month_name: dobInfo.birth_month_name } : {}),
      ...(dobInfo.age ? { age: dobInfo.age } : {}),
    });
  },

  refreshAccessToken(refreshToken: string): string | null {
    try {
      const decoded: any = jwt.verify(refreshToken, JWT_SECRET);
      const payload = { id: decoded.id, phone: decoded.phone, role: decoded.role || 'user' };
      return jwt.sign(payload, JWT_SECRET, { expiresIn: '15m' });
    } catch {
      return null;
    }
  },
};
