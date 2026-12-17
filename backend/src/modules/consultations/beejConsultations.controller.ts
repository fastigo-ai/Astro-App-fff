import { Request, Response, NextFunction } from 'express';
import {
  BeejConsultationCategory,
  BeejConsultationPlansCollection,
  BeejConsultationPurchasesCollection,
  BeejConsultationRequestsCollection,
  IBeejConsultationPlan,
  PaymentsCollection,
} from '../../shared/db/dbStore';
import { paymentService } from '../payment/payment.service';
import { emitToInbox, emitToRoom } from '../../shared/services/realtimeWs.service';

function mapBeejCategoryToDoctorCategory(cat: string): string {
  switch (cat) {
    case 'ayurvedic':
      return 'ayurveda';
    case 'lifestyle_diet':
      return 'dietician';
    case 'live_yoga':
      return 'yoga';
    case 'astrological':
      return 'astrologer';
    default:
      return 'general';
  }
}

const DEFAULT_BEEJ_PLANS: IBeejConsultationPlan[] = [
  {
    id: 'beej_plan_ayurvedic',
    category: 'ayurvedic',
    title: 'Ayurvedic Consultation',
    subtitle: 'Personalised Vaidya call/video session, digital prescription & follow-up',
    price: 2100,
    badge: 'Vaidya Care',
    features: [
      'Call / video call option',
      'Prescription document',
      'Follow-up',
    ],
    active: true,
  },
  {
    id: 'beej_plan_lifestyle_diet',
    category: 'lifestyle_diet',
    title: 'Lifestyle and Diet',
    subtitle: '1-on-1 Dietician session & custom fertility-based diet chart',
    price: 2100,
    badge: 'Nutrition',
    features: [
      'Dietician consultation',
      'Fertility-based diet chart (submitted to the user)',
    ],
    active: true,
  },
  {
    id: 'beej_plan_live_yoga',
    category: 'live_yoga',
    title: 'Live Yoga (Fertility)',
    subtitle: 'Fertility yoga, Pranayama, Kumbhaka, Yoga Nidra call & remedies',
    price: 2100,
    badge: 'Live Therapy',
    features: [
      'Fertility-based yoga asanas',
      'Pranayama',
      'Stress management',
      'Kumbhaka (breath-retention) therapy',
      'Yoga Nidra (yogic sleep) call consultation',
      'Remedies',
    ],
    active: true,
  },
  {
    id: 'beej_plan_astrological',
    category: 'astrological',
    title: 'Astrological Consultation',
    subtitle: 'Couple birth-chart analysis & telephonic / video call consultation',
    price: 2100,
    badge: 'Couple Jyotish',
    features: [
      'Basic details form: name, date of birth (DOB), place of birth (POB)',
      'Time of birth (TOB) of both partners (couple)',
      'Telephonic / video call consultation',
    ],
    active: true,
  },
];

export function ensureBeejPlansSeeded(): IBeejConsultationPlan[] {
  const existing = BeejConsultationPlansCollection.read();
  if (existing.length === 0) {
    const seeded = DEFAULT_BEEJ_PLANS.map((p) => ({
      ...p,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }));
    BeejConsultationPlansCollection.write(seeded);
    return seeded;
  }
  const legacyPrices = new Set([999, 799, 1199, 1499]);
  const hasLegacy = existing.some((p) => legacyPrices.has(Number(p.price)));
  if (hasLegacy) {
    const migrated = existing.map((p) =>
      legacyPrices.has(Number(p.price))
        ? { ...p, price: 2100, updatedAt: new Date().toISOString() }
        : p
    );
    BeejConsultationPlansCollection.write(migrated);
    return migrated;
  }
  return existing;
}

function normalizePhone(phone: string | undefined): string {
  return String(phone || '').replace(/\D/g, '').slice(-10);
}

export const beejConsultationsController = {
  getCatalog: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const plans = ensureBeejPlansSeeded().filter((p) => p.active !== false);
      const rawPhone = (req.query.phone as string) || req.user?.phone || '';
      const phone = normalizePhone(rawPhone);

      const allPurchases = BeejConsultationPurchasesCollection.read();
      const userPurchases = phone
        ? allPurchases.filter((p) => normalizePhone(p.phone) === phone && p.status === 'active')
        : [];
      const unlockedCategories = Array.from(new Set(userPurchases.map((p) => p.category)));

      const allRequests = BeejConsultationRequestsCollection.read();
      const userRequests = phone
        ? allRequests
            .filter((r) => normalizePhone(r.phone) === phone)
            .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')))
        : [];

      return res.status(200).json({
        success: true,
        data: {
          plans,
          unlockedCategories,
          purchases: userPurchases,
          requests: userRequests,
        },
      });
    } catch (error) {
      next(error);
    }
  },

  createOrder: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const category = req.body.category as BeejConsultationCategory;
      const phone = normalizePhone(req.body.phone || req.user?.phone);
      if (!category) {
        return res.status(400).json({ success: false, error: 'category is required' });
      }
      const plans = ensureBeejPlansSeeded();
      const plan = plans.find((p) => p.category === category);
      if (!plan) {
        return res.status(404).json({ success: false, error: 'Consultation plan not found' });
      }
      const amountInPaise = Math.max(100, Math.round(Number(plan.price) * 100));
      const order = await paymentService.createCheckoutOrder({
        amount: amountInPaise,
        currency: 'INR',
        receipt: `beej_${category}_${Date.now()}`,
        notes: {
          type: 'beej_consultation_addon',
          category,
          phone: phone || 'guest',
          planTitle: plan.title,
        },
      });

      return res.status(200).json({
        success: true,
        data: {
          ...order,
          orderId: (order as any).orderId || (order as any).order_id || (order as any).id,
          keyId: (order as any).keyId || (order as any).key_id,
          amountInPaise,
          plan,
        },
      });
    } catch (error) {
      next(error);
    }
  },

  verifyPurchase: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const {
        category,
        phone: rawPhone,
        userName,
        razorpay_order_id,
        razorpay_payment_id,
        razorpay_signature,
      } = req.body;

      const phone = normalizePhone(rawPhone || req.user?.phone);
      if (!phone || !category) {
        return res.status(400).json({ success: false, error: 'phone and category are required' });
      }
      if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
        return res.status(400).json({
          success: false,
          error: 'razorpay_order_id, razorpay_payment_id and razorpay_signature are required',
        });
      }

      const verify = paymentService.verifyCheckoutSignature(
        razorpay_order_id,
        razorpay_payment_id,
        razorpay_signature
      );
      if (!verify.configured || !verify.valid) {
        return res.status(400).json({
          success: false,
          error: verify.configured ? 'Invalid payment signature' : 'Razorpay secret not configured',
        });
      }

      const plans = ensureBeejPlansSeeded();
      const plan = plans.find((p) => p.category === category);
      const amount = Number(plan?.price || 2100);

      await PaymentsCollection.insert({
        userId: phone,
        orderId: razorpay_order_id,
        paymentId: razorpay_payment_id,
        signature: razorpay_signature,
        amount,
        currency: 'INR',
        planId: plan?.id || `beej_plan_${category}`,
        phone,
        status: 'captured',
      });

      const purchase = await BeejConsultationPurchasesCollection.insert({
        id: `bcp_${Date.now()}`,
        phone,
        userName: userName || 'Beej Sanskar Member',
        category,
        planTitle: plan?.title || category,
        amount,
        paymentId: razorpay_payment_id,
        orderId: razorpay_order_id,
        status: 'active',
        purchasedAt: new Date().toISOString(),
      });

      return res.status(200).json({
        success: true,
        message: 'Consultation add-on unlocked successfully',
        data: { unlocked: true, purchase },
      });
    } catch (error) {
      next(error);
    }
  },

  submitRequest: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const {
        category,
        phone: rawPhone,
        userName,
        callMode = 'video',
        preferredDate,
        preferredSlot,
        notes,
        isFollowUp = false,
        selectedFocus,
        coupleDetails,
      } = req.body;

      const phone = normalizePhone(rawPhone || req.user?.phone);
      if (!phone || !category) {
        return res.status(400).json({ success: false, error: 'phone and category are required' });
      }

      const purchases = BeejConsultationPurchasesCollection.read();
      const hasAccess = purchases.some(
        (p) => normalizePhone(p.phone) === phone && p.category === category && p.status === 'active'
      );
      if (!hasAccess) {
        return res.status(403).json({
          success: false,
          error: 'Please unlock this consultation add-on before submitting a personal request.',
        });
      }

      const created = await BeejConsultationRequestsCollection.insert({
        id: `bcr_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        phone,
        userName: userName || 'Beej Sanskar Member',
        category,
        doctorCategory: mapBeejCategoryToDoctorCategory(category),
        callMode: callMode === 'call' ? 'call' : 'video',
        preferredDate: preferredDate || '',
        preferredSlot: preferredSlot || '',
        notes: notes || '',
        isFollowUp: Boolean(isFollowUp),
        selectedFocus: Array.isArray(selectedFocus) ? selectedFocus : [],
        coupleDetails: coupleDetails || undefined,
        status: 'pending',
      } as any);

      const docCat = mapBeejCategoryToDoctorCategory(category);
      emitToInbox(`inbox:doctor:${docCat}`, 'NEW_CONSULTATION', created);
      emitToInbox('inbox:doctor:all', 'NEW_CONSULTATION', created);

      return res.status(201).json({
        success: true,
        message: 'Consultation request submitted successfully',
        data: created,
      });
    } catch (error) {
      next(error);
    }
  },

  // Admin handlers
  adminGetAll: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const plans = ensureBeejPlansSeeded();
      const purchases = BeejConsultationPurchasesCollection.read().sort((a, b) =>
        String(b.purchasedAt || '').localeCompare(String(a.purchasedAt || ''))
      );
      let requests = BeejConsultationRequestsCollection.read().sort((a, b) =>
        String(b.createdAt || '').localeCompare(String(a.createdAt || ''))
      );

      if (req.user?.role === 'doctor') {
        const docSpec = (req.user.specialty || 'general').trim().toLowerCase();
        requests = requests.filter((r: any) => {
          if (r.assignedDoctorPhone && r.assignedDoctorPhone === req.user?.phone) return true;
          if (!r.assignedDoctorPhone) {
            const reqDocCat = (r.doctorCategory || mapBeejCategoryToDoctorCategory(r.category)).toLowerCase();
            return docSpec === 'general' || reqDocCat === docSpec;
          }
          return false;
        });
      }

      return res.status(200).json({
        success: true,
        data: { plans, purchases, requests },
      });
    } catch (error) {
      next(error);
    }
  },

  adminUpdatePlan: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const category = req.params.category as BeejConsultationCategory;
      ensureBeejPlansSeeded();
      const { title, subtitle, price, features, badge, active } = req.body;
      const plans = BeejConsultationPlansCollection.read();
      const existing = plans.find((p) => p.category === category);
      if (!existing) {
        return res.status(404).json({ success: false, error: 'Plan not found' });
      }

      const updated = await BeejConsultationPlansCollection.upsert(
        { category },
        {
          ...(title !== undefined ? { title } : {}),
          ...(subtitle !== undefined ? { subtitle } : {}),
          ...(price !== undefined ? { price: Number(price) } : {}),
          ...(Array.isArray(features) ? { features } : {}),
          ...(badge !== undefined ? { badge } : {}),
          ...(active !== undefined ? { active: Boolean(active) } : {}),
        }
      );

      return res.status(200).json({
        success: true,
        message: 'Consultation plan updated',
        data: updated,
      });
    } catch (error) {
      next(error);
    }
  },

  adminGrantAccess: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { phone: rawPhone, userName, category } = req.body;
      const phone = normalizePhone(rawPhone);
      if (!phone || !category) {
        return res.status(400).json({ success: false, error: 'phone and category are required' });
      }
      const plans = ensureBeejPlansSeeded();
      const plan = plans.find((p) => p.category === category);

      const existing = BeejConsultationPurchasesCollection.read().find(
        (p) => normalizePhone(p.phone) === phone && p.category === category && p.status === 'active'
      );
      if (existing) {
        return res.status(200).json({ success: true, message: 'Already unlocked', data: existing });
      }

      const granted = await BeejConsultationPurchasesCollection.insert({
        id: `bcp_admin_${Date.now()}`,
        phone,
        userName: userName || 'Admin Granted Member',
        category,
        planTitle: plan?.title || category,
        amount: 0,
        paymentId: `admin_grant_${Date.now()}`,
        orderId: `admin_order_${Date.now()}`,
        status: 'active',
        purchasedAt: new Date().toISOString(),
      });

      return res.status(201).json({
        success: true,
        message: 'Consultation access granted',
        data: granted,
      });
    } catch (error) {
      next(error);
    }
  },

  adminUpdateRequest: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = String(req.params.id);
      const {
        status,
        scheduledAt,
        callLink,
        expertPhone,
        endedAt,
        prescriptionUrl,
        dietChartUrl,
        dietChartNotes,
        remediesNotes,
        astrologyReportUrl,
        adminNotes,
      } = req.body;

      const resolvedEndedAt =
        endedAt !== undefined
          ? endedAt
          : status === 'completed'
          ? new Date().toISOString()
          : undefined;

      const updated = await BeejConsultationRequestsCollection.upsert(
        { id },
        {
          ...(status !== undefined ? { status } : {}),
          ...(scheduledAt !== undefined ? { scheduledAt } : {}),
          ...(callLink !== undefined ? { callLink } : {}),
          ...(expertPhone !== undefined ? { expertPhone } : {}),
          ...(resolvedEndedAt !== undefined ? { endedAt: resolvedEndedAt } : {}),
          ...(prescriptionUrl !== undefined ? { prescriptionUrl } : {}),
          ...(dietChartUrl !== undefined ? { dietChartUrl } : {}),
          ...(dietChartNotes !== undefined ? { dietChartNotes } : {}),
          ...(remediesNotes !== undefined ? { remediesNotes } : {}),
          ...(astrologyReportUrl !== undefined ? { astrologyReportUrl } : {}),
          ...(adminNotes !== undefined ? { adminNotes } : {}),
          ...(req.user?.role === 'doctor'
            ? {
                assignedDoctorPhone: req.user.phone,
                assignedDoctorName: req.user.name || req.user.phone,
              }
            : {}),
        } as any
      );

      emitToRoom(`consultation:${id}`, 'CONSULTATION_UPDATED', updated);
      emitToInbox('inbox:doctor:all', 'CONSULTATION_UPDATED', updated);

      return res.status(200).json({
        success: true,
        message: 'Consultation request updated',
        data: updated,
      });
    } catch (error) {
      next(error);
    }
  },

  adminClaimRequest: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = String(req.params.id);
      const staffPhone = String(req.body?.staffPhone || req.user?.phone || '');
      const staffName = String(req.body?.staffName || req.user?.name || staffPhone || 'Doctor');
      const updated = await BeejConsultationRequestsCollection.upsert(
        { id },
        {
          assignedDoctorPhone: staffPhone,
          assignedDoctorName: staffName,
        } as any
      );
      emitToRoom(`consultation:${id}`, 'THREAD_CLAIMED', updated);
      emitToInbox('inbox:doctor:all', 'CONSULTATION_UPDATED', updated);
      return res.status(200).json({ success: true, data: updated });
    } catch (error) {
      next(error);
    }
  },
};
