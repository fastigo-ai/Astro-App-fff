import { adminRepository } from './admin.repository';
import { MedicalProfilesCollection } from '../../shared/db/dbStore';
import { SUPER_ADMIN_PHONE, UserRole } from '../../shared/config/constants';
import { normalizePhoneNumber, parseDobInfo } from '../../shared/utils/dateUtils';

export const adminService = {
  getStats() {
    const users = adminRepository.getAllUsers().filter((u: any) => !u.is_deleted);
    const subscriptions = adminRepository.getAllSubscriptions().filter((s: any) => !s.is_deleted);
    const payments = adminRepository.getAllPayments().filter((p: any) => !p.is_deleted);
    const programs = adminRepository.getAllPrograms().filter((p: any) => !p.is_deleted);
    const kicks = adminRepository.getAllKicks().filter((k: any) => !k.is_deleted);
    const moods = adminRepository.getAllMoods().filter((m: any) => !m.is_deleted);
    const coupons = adminRepository.getAllCoupons().filter((c: any) => !c.is_deleted);
    const classes = adminRepository.getAllClasses().filter((c: any) => !c.is_deleted);
    const recorded = adminRepository.getAllRecordedClasses().filter((r: any) => !r.is_deleted);
    const lessons = adminRepository.getAllCourseLessons().filter((l: any) => !l.is_deleted);
    const registrations = adminRepository.getAllClassRegistrations().filter((r: any) => !r.is_deleted);
    const dispatches = adminRepository.getAllDispatches().filter((d: any) => !d.is_deleted);
    const tickets = adminRepository.getAllSupportTickets().filter((t: any) => !t.is_deleted);

    // Deduplicate users by normalized phone (matching getUsers())
    const uniqueUserKeys = new Set(
      users.map((u: any) => normalizePhoneNumber(u.phone) || u.userId || u._id || 'unknown')
    );

    // Count unique active (phone, programId) enrollments that have not expired
    const nowMs = Date.now();
    const activeSubs = subscriptions.filter((s: any) => {
      if (s.status !== 'active') return false;
      if (s.expiresAt) {
        const expMs = new Date(s.expiresAt).getTime();
        if (!Number.isNaN(expMs) && expMs < nowMs) return false;
      }
      return true;
    });
    const uniqueActiveEnrollments = new Set(
      activeSubs.map((s: any) => {
        const phoneKey = normalizePhoneNumber(s.phone) || s.userId || s._id || 'unknown';
        const progKey = s.programId === 'garbhadhaan' ? 'garbhdhaan_sanskar' : s.programId || 'garbh_sanskar';
        return `${phoneKey}:${progKey}`;
      })
    );

    const totalRevenue = payments
      .filter((p: any) => !p.status || ['captured', 'paid', 'success'].includes(String(p.status).toLowerCase()))
      .reduce((sum: number, p: any) => sum + (Number(p.amount) || 0), 0);
    const openTickets = tickets.filter((t: any) => t.status === 'open' || t.status === 'in_progress');

    return {
      totalUsers: uniqueUserKeys.size,
      activeSubscriptions: uniqueActiveEnrollments.size,
      totalRevenue,
      totalPrograms: programs.filter((p: any) => p.status !== 'archived').length,
      totalLessons: lessons.filter((l: any) => l.status !== 'draft').length,
      totalCoupons: coupons.filter((c: any) => c.status === 'active').length,
      upcomingClasses: classes.filter(
        (c: any) => c.status === 'upcoming' || c.status === 'live' || c.status === 'live_today'
      ).length,
      totalRecordedClasses: recorded.filter((r: any) => r.status === 'published').length,
      totalClassRegistrations: registrations.filter((r: any) => r.status !== 'cancelled').length,
      activeDispatches: dispatches.filter((d: any) => d.status !== 'delivered').length,
      totalKicksLogged: kicks.reduce((sum: number, k: any) => sum + (k.totalKicks || 0), 0),
      totalMoodLogs: moods.length,
      totalSupportTickets: tickets.length,
      openSupportTickets: openTickets.length,
    };
  },

  getUsers() {
    const rawUsers = adminRepository.getAllUsers().filter((u: any) => !u.is_deleted);
    const subscriptions = adminRepository.getAllSubscriptions().filter((s: any) => !s.is_deleted);
    const payments = adminRepository.getAllPayments().filter((p: any) => !p.is_deleted);

    // Deduplicate and merge users by normalized phone number
    const userMap = new Map<string, any>();

    for (const u of rawUsers) {
      const normalizedPhone = normalizePhoneNumber(u.phone) || u.userId || u._id || 'unknown';
      if (!userMap.has(normalizedPhone)) {
        userMap.set(normalizedPhone, { ...u });
      } else {
        const existing = userMap.get(normalizedPhone);
        // Merge records, preferring populated fields
        userMap.set(normalizedPhone, {
          ...existing,
          ...u,
          name: u.name || existing.name,
          phone: u.phone || existing.phone,
          dob: u.dob || existing.dob,
          birth_month: u.birth_month || existing.birth_month,
          birth_month_name: u.birth_month_name || existing.birth_month_name,
          age: u.age || existing.age,
          city: u.city || existing.city,
          state: u.state || existing.state,
          stage: u.stage || existing.stage,
          confirmed_month: u.confirmed_month || existing.confirmed_month,
          remaining_months: u.remaining_months || existing.remaining_months,
          lmp_date: u.lmp_date || existing.lmp_date,
          edd_date: u.edd_date || existing.edd_date,
          baby_dob: u.baby_dob || existing.baby_dob,
          bloodGroup: u.bloodGroup || existing.bloodGroup,
          doctorName: u.doctorName || existing.doctorName,
          hospitalName: u.hospitalName || existing.hospitalName,
          partnerName: u.partnerName || existing.partnerName,
          avatar: u.avatar || existing.avatar,
          role: u.role || existing.role,
          mother_details: u.mother_details || existing.mother_details,
          father_details: u.father_details || existing.father_details,
          doctor_details: u.doctor_details || existing.doctor_details,
          selected_module: u.selected_module || existing.selected_module,
        });
      }
    }

    const mergedUsers = Array.from(userMap.values());
    const medicalProfiles = MedicalProfilesCollection.read().filter((m: any) => !m.is_deleted);

    return mergedUsers.map((u) => {
      const uNormPhone = normalizePhoneNumber(u.phone);
      const userMedical = medicalProfiles.find(
        (m: any) => m.phone === u.phone || (uNormPhone && normalizePhoneNumber(m.phone) === uNormPhone)
      ) as any;
      const userSubs = subscriptions.filter(
        (s) => s.phone === u.phone || (uNormPhone && normalizePhoneNumber(s.phone) === uNormPhone)
      );
      const activeSubs = userSubs.filter((s) => s.status === 'active');
      const activeSub = activeSubs[0] || null;
      const userPayments = payments.filter(
        (p) => p.phone === u.phone || (uNormPhone && normalizePhoneNumber(p.phone) === uNormPhone)
      );

      const dobInfo = parseDobInfo(u.dob);
      const birth_month = u.birth_month || dobInfo.birth_month;
      const birth_month_name = u.birth_month_name || dobInfo.birth_month_name;
      const age = u.age || dobInfo.age;

      return {
        ...u,
        bloodGroup: u.bloodGroup || userMedical?.bloodGroup || u.mother_details?.bloodGroup,
        doctorName: u.doctorName || userMedical?.doctorName || u.doctor_details?.name,
        hospitalName: u.hospitalName || userMedical?.hospitalName || u.doctor_details?.hospitalName,
        medical_profile: userMedical || null,
        birth_month,
        birth_month_name,
        age,
        hasActiveSubscription: !!activeSub,
        activeSubscription: activeSub || null,
        activeSubscriptions: activeSubs,
        subscribedPrograms: Array.from(new Set(activeSubs.map((s) => s.programId || 'garbh_sanskar'))),
        allSubscriptions: userSubs,
        totalSpent: userPayments.reduce((sum, p) => sum + (Number(p.amount) || 0), 0),
        paymentsCount: userPayments.length,
      };
    });
  },

  async grantUserSubscription(params: {
    phone: string;
    programId: string;
    tierName?: string;
    durationMonths?: number;
    amount?: number;
  }) {
    const durationMonths = Number(params.durationMonths ?? 6);
    const durationDays = durationMonths * 30;
    const canonicalPhone = normalizePhoneNumber(params.phone) || params.phone.trim();
    const programs = adminRepository.getAllPrograms();
    const program = programs.find((p) => p.id === params.programId);

    const now = new Date();
    const expires = new Date(now.getTime() + durationDays * 24 * 60 * 60 * 1000);

    const subRecord = await adminRepository.insertSubscription({
      userId: `usr_admin_${Date.now()}`,
      phone: canonicalPhone,
      programId: params.programId,
      planId: `${params.programId}-admin-grant`,
      tier: 'full',
      planName: params.tierName || `${program?.title || 'Program'} (Admin Grant)`,
      amount: Number(params.amount) || 0,
      currency: 'INR',
      durationMonths,
      durationDays,
      status: 'active',
      unlockedModules: program?.unlockedModules || [
        'kicks',
        'bump',
        'samvad',
        'mood',
        'activities',
        'diet',
        'doctor_chat',
      ],
      activatedAt: now.toISOString(),
      expiresAt: expires.toISOString(),
      grantedByAdmin: true,
    });

    await adminRepository.upsertUserJourney(canonicalPhone, {
      subscription_status: 'active',
      subscription_tier: 'full',
      last_subscribed_program: params.programId,
    });

    return subRecord;
  },

  async revokeUserSubscription(phone: string) {
    const targetNorm = normalizePhoneNumber(phone);
    const allSubs = adminRepository.getAllSubscriptions();
    let updatedCount = 0;
    allSubs.forEach((s) => {
      const sNorm = normalizePhoneNumber(s.phone);
      if ((s.phone === phone || (targetNorm && sNorm === targetNorm)) && s.status === 'active') {
        s.status = 'expired';
        updatedCount++;
      }
    });
    adminRepository.replaceAllSubscriptions(allSubs);
    await adminRepository.upsertUserJourney(targetNorm || phone, { subscription_status: 'expired' });
    return updatedCount;
  },

  getPayments() {
    return [...adminRepository.getAllPayments()].reverse();
  },

  getCoupons() {
    return adminRepository.getAllCoupons();
  },

  async createCoupon(body: Record<string, any>) {
    return adminRepository.createCoupon({
      id: `coup_${Date.now()}`,
      code: String(body.code).toUpperCase().trim(),
      discountType: body.discountType || 'percentage',
      discountValue: Number(body.discountValue),
      minOrderValue: Number(body.minOrderValue) || 0,
      maxDiscountCap: body.maxDiscountCap ? Number(body.maxDiscountCap) : undefined,
      expiresAt: body.expiresAt || new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString(),
      usageLimit: Number(body.usageLimit) || 100,
      usedCount: 0,
      status: 'active',
      description: body.description || '',
      createdAt: new Date().toISOString(),
    });
  },

  async deleteCoupon(id: string) {
    return adminRepository.deleteCoupon(id);
  },

  verifyCoupon(code: string, orderAmount: number) {
    const coupons = adminRepository.getAllCoupons();
    const coupon = coupons.find(
      (c) => c.code.toUpperCase() === String(code).toUpperCase() && c.status === 'active'
    );

    if (!coupon) return { status: 404 as const, error: 'Invalid or inactive coupon code' };
    if (new Date(coupon.expiresAt).getTime() < Date.now()) {
      return { status: 400 as const, error: 'Coupon code has expired' };
    }

    const amount = Number(orderAmount) || 0;
    if (amount < (coupon.minOrderValue || 0)) {
      return {
        status: 400 as const,
        error: `Minimum order amount of ₹${coupon.minOrderValue} required for this coupon`,
      };
    }

    let discount =
      coupon.discountType === 'percentage'
        ? (amount * coupon.discountValue) / 100
        : coupon.discountValue;

    if (coupon.discountType === 'percentage' && coupon.maxDiscountCap && discount > coupon.maxDiscountCap) {
      discount = coupon.maxDiscountCap;
    }

    discount = Math.min(discount, amount);
    const finalAmount = Math.max(0, amount - discount);

    return {
      status: 200 as const,
      data: {
        code: coupon.code,
        discountType: coupon.discountType,
        discountValue: coupon.discountValue,
        discountAmount: Math.round(discount),
        finalAmount: Math.round(finalAmount),
        description: coupon.description,
      },
    };
  },

  getDispatches() {
    return adminRepository.getAllDispatches();
  },

  async createDispatch(body: Record<string, any>) {
    return adminRepository.createDispatch({
      id: `dispatch_${Date.now()}`,
      orderId: `ord_${Date.now()}`,
      phone: body.phone,
      userName: body.userName || 'Astro Parent',
      kitName: body.kitName,
      shippingAddress: body.shippingAddress || 'Pending confirmation',
      courier: body.courier || 'BlueDart',
      trackingNumber: body.trackingNumber || `BD${Date.now().toString().slice(-8)}IN`,
      status: body.status || 'processing',
      updatedAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    });
  },

  async updateDispatch(id: string, body: Record<string, any>) {
    return adminRepository.updateDispatch(id, {
      ...body,
      updatedAt: new Date().toISOString(),
    });
  },

  getBroadcasts() {
    return [...adminRepository.getAllBroadcasts()].reverse();
  },

  async createBroadcast(title: string, message: string, targetAudience = 'all') {
    return adminRepository.createBroadcast({
      id: `notif_${Date.now()}`,
      title,
      message,
      targetAudience: targetAudience as any,
      sentAt: new Date().toISOString(),
    });
  },

  async assignRole(targetPhone: string, newRole: UserRole, assignedCourses?: string[]) {
    const validRoles: UserRole[] = ['user', 'doctor', 'astrologer', 'course_master', 'admin', 'super_admin'];
    if (!validRoles.includes(newRole)) {
      return {
        status: 400 as const,
        error: `Invalid role '${newRole}'. Allowed roles are: ${validRoles.join(', ')}`,
      };
    }

    const cleanPhone = targetPhone.trim();

    // Safety guard: Prevent demoting primary root SUPER_ADMIN_PHONE
    if (cleanPhone === SUPER_ADMIN_PHONE && newRole !== 'super_admin') {
      return {
        status: 403 as const,
        error: `The root super administrator (${SUPER_ADMIN_PHONE}) cannot be demoted`,
      };
    }

    const user = adminRepository.getUserByPhone(cleanPhone);
    if (!user) {
      return {
        status: 404 as const,
        error: `User with phone ${cleanPhone} not found`,
      };
    }

    const updated = await adminRepository.updateUserRole(cleanPhone, newRole, assignedCourses);

    return {
      status: 200 as const,
      data: {
        phone: cleanPhone,
        userId: updated.userId,
        name: updated.name,
        role: updated.role,
        assignedCourses: (updated as any).assignedCourses || [],
        message: `Role successfully updated to '${newRole}' for user ${cleanPhone}`,
      },
    };
  },

  async createOrUpdateStaff(params: {
    phone: string;
    name: string;
    role: UserRole;
    assignedCourses?: string[];
    specialty?: string;
  }) {
    const staffRoles: UserRole[] = ['doctor', 'astrologer', 'course_master'];
    if (!staffRoles.includes(params.role)) {
      return {
        status: 400 as const,
        error: `Staff role must be one of: ${staffRoles.join(', ')}`,
      };
    }
    const cleanPhone = normalizePhoneNumber(params.phone) || params.phone.trim();
    if (!cleanPhone || cleanPhone.length < 10) {
      return { status: 400 as const, error: 'Valid 10-digit phone number is required' };
    }
    if (cleanPhone === SUPER_ADMIN_PHONE) {
      return { status: 403 as const, error: 'Cannot overwrite root super administrator role' };
    }
    const courses =
      params.role === 'course_master' && Array.isArray(params.assignedCourses)
        ? params.assignedCourses
        : [];
    const saved = await adminRepository.upsertStaffMember(cleanPhone, {
      name: params.name?.trim(),
      role: params.role,
      assignedCourses: courses,
      specialty: params.specialty?.trim() || '',
    });
    return { status: 200 as const, data: saved };
  },

  listStaffMembers() {
    const staffRoles = new Set(['doctor', 'astrologer', 'course_master', 'admin', 'super_admin']);
    return adminRepository
      .getAllUsers()
      .filter((u: any) => !u.is_deleted && staffRoles.has(u.role))
      .map((u: any) => ({
        id: u.userId || u._id || u.phone,
        phone: u.phone,
        name: u.name || 'Staff Member',
        role: u.role,
        specialty: u.specialty || '',
        assignedCourses: Array.isArray(u.assignedCourses) ? u.assignedCourses : [],
        updatedAt: u.updatedAt || u.createdAt,
      }));
  },

  listPatientKicks(filter?: { phone?: string }) {
    const kicks = adminRepository.getAllKicks();
    let result = [...kicks].sort(
      (a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
    );
    if (filter?.phone) {
      result = result.filter(k => k.phone === filter.phone);
    }
    return result;
  },

  getDeliveredBabies() {
    const babies = adminRepository.getAllDeliveredBabies();
    return [...babies]
      .filter((b: any) => !b.is_deleted)
      .sort((a, b) => (a.order || 999) - (b.order || 999));
  },

  async createDeliveredBaby(data: {
    babyName: string;
    parentsName: string;
    city: string;
    imageUrl: string;
    deliveryDate?: string;
    deliveryType?: string;
    testimonial?: string;
    gender?: 'boy' | 'girl' | 'twins';
    weight?: string;
  }) {
    const id = `baby_${Date.now()}`;
    const newBaby = {
      id,
      babyName: data.babyName.trim(),
      parentsName: data.parentsName.trim(),
      city: data.city.trim(),
      imageUrl: data.imageUrl.trim(),
      deliveryDate: data.deliveryDate?.trim() || `Delivered ${new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}`,
      deliveryType: data.deliveryType || 'Normal Delivery',
      testimonial: data.testimonial?.trim() || 'Blessed with health, joy, and spiritual harmony through Garbh Sanskar.',
      gender: data.gender || 'boy',
      weight: data.weight?.trim() || '3.2 kg',
      likesCount: Math.floor(Math.random() * 500) + 800,
      order: 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    await adminRepository.createDeliveredBaby(newBaby);
    return newBaby;
  },

  async deleteDeliveredBaby(id: string) {
    return adminRepository.deleteDeliveredBaby(id);
  },
};

