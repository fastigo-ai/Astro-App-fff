import { Router, Request, Response, NextFunction } from 'express';
import {
  BroadcastNotificationsCollection,
  ContactInquiriesCollection,
  NotificationReadsCollection,
  LiveClassesCollection,
  SupportTicketsCollection,
  UserJourneysCollection,
  ReviewsCollection,
  IReviewRecord,
} from '../../shared/db/dbStore';
import { normalizePhoneNumber } from '../../shared/utils/dateUtils';
import { optionalAuthMiddleware, authMiddleware, requireAdmin } from '../../shared/middlewares/authMiddleware';

const DEFAULT_REVIEWS: IReviewRecord[] = [
  {
    id: 'rev_seed_1',
    name: 'Priya Sharma',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=200&auto=format&fit=crop',
    month: '8th Month',
    rating: 5,
    text: 'Astro Baby completely transformed my pregnancy journey. The daily Garbhsanskar routines bring me so much peace, and I feel deeply connected with my baby.',
    type: 'ongoing',
    createdAt: '2026-10-01T10:00:00.000Z',
  },
  {
    id: 'rev_seed_2',
    name: 'Anjali Verma',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?q=80&w=200&auto=format&fit=crop',
    month: 'Delivered',
    rating: 5,
    text: 'I started using this app in my second trimester. The Vedic chanting and logic puzzles kept me sharp and calm. My baby boy was born so peaceful and healthy!',
    type: 'alumni',
    createdAt: '2026-09-15T10:00:00.000Z',
  },
  {
    id: 'rev_seed_3',
    name: 'Sneha Patel',
    avatar: 'https://images.unsplash.com/photo-1489424731084-a5d8b219a5bb?q=80&w=200&auto=format&fit=crop',
    month: '4th Month',
    rating: 5,
    text: 'The daily diet charts and yoga sessions are so tailored and accurate. It feels like having a personal pregnancy coach in my pocket.',
    type: 'ongoing',
    createdAt: '2026-09-01T10:00:00.000Z',
  },
];

const DEFAULT_NOTIFICATIONS = [
  {
    id: 'notif_seed_live',
    title: 'Session Starting Soon! 🧘‍♀️',
    message: 'Your Pregnancy Yoga & Garbh Sanskar session begins soon. Join from the Classes tab!',
    time: 'Today',
    type: 'live',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'notif_seed_audio',
    title: 'New Garbh Sanskar Audio 🎵',
    message: 'Listen to today’s 432Hz Vedic Raaga and chanting audio for your baby’s calm development.',
    time: 'Recent',
    type: 'content',
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'notif_seed_tip',
    title: 'Daily Tip: Hydration & Nutrition 🍎',
    message: 'Remember to stay hydrated today! Log your water intake to keep amniotic fluid healthy.',
    time: '1 day ago',
    type: 'tip',
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'notif_seed_welcome',
    title: 'Welcome to Astro Baby! ✨',
    message: 'Thank you for joining our community. We are excited to be part of your sacred journey.',
    time: 'Welcome',
    type: 'system',
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

export const reviewsRouter = Router();

reviewsRouter.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    let items = ReviewsCollection.read().filter(r => !r.is_deleted);
    if (items.length === 0) {
      for (const seed of DEFAULT_REVIEWS) {
        await ReviewsCollection.insert(seed);
      }
      items = ReviewsCollection.read().filter(r => !r.is_deleted);
    }
    const programId = req.query.programId ? String(req.query.programId) : '';
    const filtered = programId && programId !== 'all'
      ? items.filter(r => !r.programId || r.programId === programId)
      : items;
    const sorted = [...filtered].sort(
      (a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
    );
    const totalReviews = sorted.length;
    const averageRating =
      totalReviews > 0
        ? Number((sorted.reduce((sum, r) => sum + (Number(r.rating) || 5), 0) / totalReviews).toFixed(1))
        : 5.0;
    return res.status(200).json({
      success: true,
      data: sorted,
      stats: { averageRating, totalReviews },
    });
  } catch (error) {
    next(error);
  }
});

reviewsRouter.post('/', optionalAuthMiddleware, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name, avatar, month, rating, text, type, programId } = req.body;
    if (!text || !String(text).trim()) {
      return res.status(400).json({ success: false, error: 'Review text is required' });
    }
    const record = await ReviewsCollection.insert({
      id: `rev_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      phone: req.user?.phone || req.body.phone,
      programId: programId || undefined,
      name: String(name || 'New Mumma').trim(),
      avatar:
        avatar ||
        'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?q=80&w=200&auto=format&fit=crop',
      month: String(month || '1st Month'),
      rating: Math.min(5, Math.max(1, Number(rating) || 5)),
      text: String(text).trim().slice(0, 500),
      type: type === 'alumni' ? 'alumni' : 'ongoing',
    });
    return res.status(201).json({ success: true, data: record });
  } catch (error) {
    next(error);
  }
});

reviewsRouter.delete('/:id', authMiddleware, requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const deleted = await ReviewsCollection.softDelete({ id: String(req.params.id) });
    if (!deleted) return res.status(404).json({ success: false, error: 'Review not found' });
    return res.status(200).json({ success: true, message: 'Review removed' });
  } catch (error) {
    next(error);
  }
});

export const notificationsRouter = Router();

async function getMergedNotificationsForPhone(phone: string, programId?: string) {
  const norm = normalizePhoneNumber(phone) || phone;
  const activeProg = programId || 'garbh_sanskar';

  const broadcasts = BroadcastNotificationsCollection.read()
    .filter((b: any) => !b.programId || b.programId === activeProg || b.programId === 'all')
    .map((b: any) => ({
      id: b.id || b._id,
      title: b.title || 'AstroBaby Update',
      message: b.message || '',
      time: b.createdAt ? new Date(b.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : 'Recent',
      type: b.type || 'system',
      createdAt: b.createdAt || new Date().toISOString(),
    }));

  // Real-time upcoming live classes for active course
  const liveNotifs = LiveClassesCollection.read()
    .filter((c: any) => !c.is_deleted && (!c.programId || c.programId === activeProg))
    .slice(0, 3)
    .map((c: any) => ({
      id: `live_notif_${c.id || c._id}`,
      title: `Live Class: ${c.title}`,
      message: `Scheduled with ${c.doctorName || c.instructor || 'AstroBaby Expert'} • Tap Classes to join.`,
      time: c.dateTime
        ? new Date(c.dateTime).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
        : 'Upcoming',
      type: 'live',
      createdAt: c.updatedAt || c.createdAt || new Date().toISOString(),
    }));

  // Real-time support ticket updates for this user
  const ticketNotifs = SupportTicketsCollection.read()
    .filter((t: any) => t.userPhone === phone || (norm && normalizePhoneNumber(t.userPhone) === norm))
    .slice(0, 3)
    .map((t: any) => ({
      id: `ticket_notif_${t._id}_${t.status}`,
      title:
        t.status === 'in_progress'
          ? 'Support Ticket Accepted ✅'
          : t.status === 'resolved'
          ? 'Support Ticket Resolved'
          : 'Support Ticket Raised 🎫',
      message:
        t.status === 'in_progress'
          ? `${t.assignedAdmin || 'AstroBaby Support'} accepted your ticket. Expert No: ${t.expertPhone || '+91 98100 00108'}`
          : t.messages?.[t.messages.length - 1]?.text || t.subject,
      time: t.updatedAt
        ? new Date(t.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        : 'Today',
      type: t.status === 'in_progress' ? 'live' : 'system',
      createdAt: t.updatedAt || t.createdAt || new Date().toISOString(),
    }));

  // Real-time journey / parenting milestones
  const journey = UserJourneysCollection.read().find(
    (j: any) => j.phone === phone || (norm && normalizePhoneNumber(j.phone) === norm)
  ) as any;
  const journeyNotifs: any[] = [];
  if (activeProg === 'parenting' && journey?.parentingTrackers) {
    const pt = journey.parentingTrackers;
    if (pt.parentingProfile?.childName) {
      journeyNotifs.push({
        id: `pt_reg_${pt.parentingProfile.childName}`,
        title: `Personalized Plan Active for ${pt.parentingProfile.childName} 🌟`,
        message: 'Your Parenting modules, Mera Sitara & Discipline Tracker are synced in real time.',
        time: 'Active',
        type: 'tip',
        createdAt: pt.parentingProfile.updatedAt || pt.updatedAt || new Date().toISOString(),
      });
    }
    if (typeof pt.stars === 'number' && pt.stars > 0) {
      journeyNotifs.push({
        id: `pt_stars_${pt.stars}`,
        title: `Mera Sitara: ${pt.stars} Sitara Points ⭐`,
        message: 'Keep completing daily habits & modules to unlock your next milestone!',
        time: 'Live',
        type: 'content',
        createdAt: pt.updatedAt || new Date().toISOString(),
      });
    }
  }

  const combined = [...ticketNotifs, ...liveNotifs, ...journeyNotifs, ...broadcasts];
  if (combined.length === 0) {
    combined.push({
      id: `welcome_${activeProg}`,
      title: 'Welcome to Astro Baby! ✨',
      message: 'Your course workspace, daily activities, and expert support updates will appear here in real time.',
      time: 'Today',
      type: 'system',
      createdAt: new Date().toISOString(),
    });
  }

  const readRecords = await NotificationReadsCollection.find({ phone });
  const readSet = new Set(readRecords.map(r => r.notificationId));

  return combined
    .map(n => ({
      ...n,
      read: readSet.has(n.id),
    }))
    .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
}

notificationsRouter.get('/', optionalAuthMiddleware, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const phone = req.user?.phone || (req.query.phone as string) || '9366128220';
    const programId = (req.query.programId as string) || undefined;
    const data = await getMergedNotificationsForPhone(phone, programId);
    return res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
});

notificationsRouter.put('/read-all', optionalAuthMiddleware, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const phone = req.user?.phone || req.body?.phone || (req.query.phone as string) || '9366128220';
    const programId = (req.body?.programId as string) || (req.query.programId as string) || undefined;
    const all = await getMergedNotificationsForPhone(phone, programId);
    const now = new Date().toISOString();
    for (const item of all) {
      if (!item.read) {
        await NotificationReadsCollection.upsert(
          { phone, notificationId: item.id } as any,
          { phone, notificationId: item.id, readAt: now } as any
        );
      }
    }
    return res.status(200).json({ success: true, message: 'All notifications marked as read' });
  } catch (error) {
    next(error);
  }
});

notificationsRouter.put('/:id/read', optionalAuthMiddleware, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const phone = req.user?.phone || req.body?.phone || (req.query.phone as string) || '9366128220';
    const notificationId = String(req.params.id);
    await NotificationReadsCollection.upsert(
      { phone, notificationId } as any,
      { phone, notificationId, readAt: new Date().toISOString() } as any
    );
    return res.status(200).json({ success: true, message: 'Notification marked as read' });
  } catch (error) {
    next(error);
  }
});

export const contactRouter = Router();

contactRouter.post('/', optionalAuthMiddleware, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const phone = req.user?.phone || req.body.phone;
    const { name, topic, message } = req.body;
    if (!phone || !message || !String(message).trim()) {
      return res.status(400).json({ success: false, error: 'Phone number and message are required' });
    }
    const record = await ContactInquiriesCollection.insert({
      id: `inq_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      phone: String(phone).trim(),
      name: name ? String(name).trim() : undefined,
      topic: topic ? String(topic).trim() : 'General Inquiry',
      message: String(message).trim().slice(0, 1000),
      status: 'pending',
    });
    return res.status(201).json({
      success: true,
      message: 'Your callback request has been received! Our care team will reach out shortly.',
      data: record,
    });
  } catch (error) {
    next(error);
  }
});

contactRouter.get('/', authMiddleware, requireAdmin, async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const items = ContactInquiriesCollection.read();
    const sorted = [...items].sort(
      (a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
    );
    return res.status(200).json({ success: true, data: sorted });
  } catch (error) {
    next(error);
  }
});

contactRouter.put('/:id/status', authMiddleware, requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const status = req.body.status;
    if (!['pending', 'contacted', 'resolved'].includes(status)) {
      return res.status(400).json({ success: false, error: 'Invalid status' });
    }
    const updated = await ContactInquiriesCollection.update(String(req.params.id), { status });
    if (!updated) return res.status(404).json({ success: false, error: 'Inquiry not found' });
    return res.status(200).json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
});
