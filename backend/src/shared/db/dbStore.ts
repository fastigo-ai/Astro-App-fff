import fs from 'fs';
import path from 'path';
import { getMongoDb, isMongoConnected } from './mongo.service';

const DATA_DIR = path.join(__dirname, '../../../data');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const registeredCollections: JsonCollection<any>[] = [];
const pendingMongoSyncs = new Map<string, Promise<void>>();

export class JsonCollection<T extends { id?: string; _id?: string }> {
  public filePath: string;
  public name: string;

  constructor(collectionName: string) {
    this.name = collectionName;
    this.filePath = path.join(DATA_DIR, `${collectionName}.json`);
    if (!fs.existsSync(this.filePath)) {
      fs.writeFileSync(this.filePath, JSON.stringify([]), 'utf-8');
    }
    registeredCollections.push(this);
  }

  public read(): T[] {
    try {
      if (!fs.existsSync(this.filePath)) return [];
      const content = fs.readFileSync(this.filePath, 'utf-8');
      return JSON.parse(content || '[]');
    } catch (e) {
      console.error(`Error reading collection ${this.filePath}:`, e);
      return [];
    }
  }

  public writeLocalOnly(data: T[]): void {
    try {
      fs.writeFileSync(this.filePath, JSON.stringify(data, null, 2), 'utf-8');
    } catch (e) {
      console.error(`Error writing collection ${this.filePath}:`, e);
    }
  }

  private queueMongoSync(data: T[]): void {
    if (!isMongoConnected()) return;
    const prev = pendingMongoSyncs.get(this.name) || Promise.resolve();
    const snapshot = data.map((doc: any) => ({ ...doc }));

    const next = prev
      .then(async () => {
        const db = getMongoDb();
        if (!db) return;
        const col = db.collection(this.name);
        await col.deleteMany({});
        if (snapshot.length > 0) {
          const docs = snapshot.map((item: any, idx: number) => ({
            ...item,
            _id: item._id || item.id || `${this.name}_${Date.now()}_${idx}`,
          }));
          await col.insertMany(docs as any[]);
        }
      })
      .catch((err) => {
        console.error(`[MongoDB] Sync error for collection "${this.name}":`, err?.message || err);
      });

    pendingMongoSyncs.set(this.name, next);
  }

  public write(data: T[]): void {
    this.writeLocalOnly(data);
    this.queueMongoSync(data);
  }

  async insert(item: T): Promise<T> {
    const items = this.read();
    const record = {
      is_deleted: (item as any).is_deleted ?? false,
      ...item,
      _id: item._id || item.id || `rec_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    items.push(record as any);
    this.write(items);
    return record as T;
  }

  async upsert(query: Partial<T>, update: Partial<T>): Promise<T> {
    const items = this.read();
    const index = items.findIndex((item: any) => {
      return Object.keys(query).every(key => item[key] === (query as any)[key]);
    });

    if (index >= 0) {
      items[index] = {
        ...items[index],
        ...update,
        updatedAt: new Date().toISOString(),
      };
      this.write(items);
      return items[index];
    } else {
      return this.insert({ is_deleted: false, ...query, ...update } as any);
    }
  }

  async find(query: Partial<T> = {}): Promise<T[]> {
    const items = this.read();
    if (Object.keys(query).length === 0) return items;
    return items.filter((item: any) => {
      return Object.keys(query).every(key => item[key] === (query as any)[key]);
    });
  }

  async findOne(query: Partial<T>): Promise<T | null> {
    const items = await this.find(query);
    return items[0] || null;
  }

  async update(id: string, update: Partial<T>): Promise<T | null> {
    const items = this.read();
    const index = items.findIndex((item: any) => item._id === id || item.id === id);
    if (index >= 0) {
      items[index] = {
        ...items[index],
        ...update,
        updatedAt: new Date().toISOString(),
      };
      this.write(items);
      return items[index];
    }
    return null;
  }

  /**
   * Soft delete an item by id or query: sets is_deleted = true, deleted_at = ISOString.
   * Ensures zero hard data loss and preserves audit compliance.
   */
  async softDelete(query: Partial<T>, reason?: string): Promise<boolean> {
    const items = this.read();
    let modified = false;
    for (const item of items as any[]) {
      const match = Object.keys(query).every(key => {
        if (key === 'id' || key === '_id') {
          return item.id === (query as any)[key] || item._id === (query as any)[key];
        }
        return item[key] === (query as any)[key];
      });
      if (match) {
        item.is_deleted = true;
        item.deleted_at = new Date().toISOString();
        if (reason) item.deletion_reason = reason;
        item.updatedAt = new Date().toISOString();
        modified = true;
      }
    }
    if (modified) {
      this.write(items);
    }
    return modified;
  }

  /**
   * Default delete performs a compliant soft delete (is_deleted = true)
   */
  async delete(id: string, reason?: string): Promise<boolean> {
    return this.softDelete({ id } as any, reason);
  }

  async deleteById(id: string, reason?: string): Promise<boolean> {
    return this.softDelete({ id } as any, reason);
  }

  /**
   * Hard delete completely purges a record. Only for test cleanup or explicit admin purge.
   */
  async hardDelete(id: string): Promise<boolean> {
    const items = this.read();
    const filtered = items.filter((item: any) => item._id !== id && item.id !== id);
    if (filtered.length !== items.length) {
      this.write(filtered);
      return true;
    }
    return false;
  }
}

export interface IAvatarHistoryItem {
  url: string;
  publicId?: string;
  count: number;
  updatedAt: string;
  ip?: string;
  userAgent?: string;
}

export interface IMotherDetails {
  name?: string;
  dob?: string;
  bloodGroup?: string;
  height?: string;
  weight?: string;
  occupation?: string;
  emergencyContact?: string;
  medicalHistory?: string;
  allergies?: string;
  updatedAt?: string;
}

export interface IFatherDetails {
  name?: string;
  phone?: string;
  email?: string;
  dob?: string;
  bloodGroup?: string;
  occupation?: string;
  notes?: string;
  updatedAt?: string;
}

export interface IDoctorDetails {
  doctorName?: string;
  hospitalName?: string;
  doctorPhone?: string;
  clinicAddress?: string;
  speciality?: string;
  updatedAt?: string;
}

export interface IUserJourney {
  _id?: string;
  userId?: string;
  phone?: string;
  role?: 'user' | 'astrologer' | 'admin' | 'super_admin';
  name?: string;
  dob?: string;
  birth_month?: string | number;
  birth_month_name?: string;
  age?: number;
  city?: string;
  state?: string;
  language?: string;
  stage?: 'pregnant' | 'planning' | 'delivered' | 'bal_sanskar' | string;
  lmp_date?: string;
  edd_date?: string;
  baby_dob?: string;
  confirmed_month?: number;
  remaining_months?: number;
  planning_timeline?: string;
  selected_module?: string;
  avatar?: string;
  avatarPublicId?: string;
  avatarUpdateCount?: number;
  avatarUpdatedAt?: string;
  avatarHistory?: IAvatarHistoryItem[];
  mother_details?: IMotherDetails;
  father_details?: IFatherDetails;
  doctor_details?: IDoctorDetails;
  bloodGroup?: string;
  doctorName?: string;
  hospitalName?: string;
  partnerName?: string;
  is_deleted?: boolean;
  deleted_at?: string;
  deletion_reason?: string;
  subscription_tier?: 'full' | 'half' | 'trial';
  subscription_status?: 'active' | 'trial' | 'none' | 'expired';
  last_subscribed_program?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ISubscriptionRecord {
  _id?: string;
  userId?: string;
  phone?: string;
  planId: string;
  programId?: string;
  tier: 'full' | 'half'; // Utkarsh vs Aadhar
  planName: string;
  amount: number;
  currency: string;
  durationMonths: number;
  durationDays?: number;
  calculatedForMonth?: number;
  paymentMode?: 'full' | 'emi';
  totalInstallments?: number;
  paidInstallments?: number;
  nextInstallmentDue?: string;
  unlockedModules?: string[];
  status: 'active' | 'expired' | 'cancelled';
  is_deleted?: boolean;
  deleted_at?: string;
  deletion_reason?: string;
  paymentId?: string;
  orderId?: string;
  activatedAt: string;
  expiresAt: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface IPaymentRecord {
  _id?: string;
  orderId: string;
  paymentId: string;
  signature?: string;
  userId: string;
  phone: string;
  planId: string;
  amount: number;
  currency: string;
  status: 'created' | 'captured' | 'failed' | 'refunded';
  method?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface IKickSession {
  _id?: string;
  userId?: string;
  phone?: string;
  babyId?: string;
  totalKicks: number;
  durationSeconds: number;
  targetKicks: number;
  completed: boolean;
  notes?: string;
  kickTimestamps?: string[];
  vigourLevel?: string;
  gameScore?: number;
  streakDays?: number;
  stimulusResponses?: Array<{
    stimulus: string;
    latencySeconds: number;
    zone?: number;
  }>;
  createdAt?: string;
  updatedAt?: string;
}

export interface IMoodLog {
  _id?: string;
  userId?: string;
  phone?: string;
  moodId: string;
  moodLabel: string;
  moodEmoji: string;
  calmingTherapyUsed?: string;
  breathingSeconds?: number;
  note?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ISamvadNote {
  _id?: string;
  userId?: string;
  phone?: string;
  category: string;
  title: string;
  promptSnippet: string;
  momNote?: string;
  hasAudioRecording?: boolean;
  durationSeconds?: number;
  audioUrl?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ICourseExperienceConfig {
  taglinePill?: string;
  themeColor?: string;
  themeBg?: string;
  timelineMode?: 'pregnancy_months' | 'phases' | 'infant_months' | 'sessions' | 'direct';
  timelineLabel?: string;
  totalTimelineUnits?: number;
  defaultUnit?: number;
  mentor?: {
    name: string;
    role: string;
    avatarUrl?: string;
    classTitle: string;
    classSubtitle?: string;
    badgeText?: string;
    showBanner?: boolean;
  };
  activityCard?: {
    title: string;
    titleBig?: string;
    subtitle: string;
    imageUrl?: string;
    actionLabel?: string;
  };
  importanceCard?: {
    titleSmall?: string;
    titleBig?: string;
    subtitle: string;
    imageUrl?: string;
  };
  featureReelTitle?: string;
  reelItems?: Array<{
    id: number;
    title: string;
    subtitle: string;
    duration: string;
    imageKey?: string;
  }>;
  widgets?: {
    showLiveSessions?: boolean;
    showBrainupedia?: boolean;
    showThoughtOfDay?: boolean;
    showDietPlan?: boolean;
    showAudioLibrary?: boolean;
    showTools?: boolean;
  };
}

export interface IProgramSchemeRecord {
  id: string;
  title: string;
  hindiTitle?: string;
  subtitle: string;
  category: string;
  badge?: string;
  color?: string;
  rating?: number;
  reviewsCount?: number;
  enrolledCount?: string;
  overview: string;
  whoIsItFor: string;
  duration: string;
  durationDays?: number;
  durationMonths?: number;
  gstPercent?: number;
  gstInclusive?: boolean;
  platformFee?: number;
  tools?: {
    id: string;
    title: string;
    icon: string;
    description: string;
    route?: string;
  }[];
  consultations?: {
    title: string;
    price: number;
  }[];
  pricing?: {
    currentPrice: number;
    originalPrice: number;
    discountPercent?: number;
  };
  imageUrl?: string;
  stage?: 'planning' | 'conception' | 'pregnant' | 'post_natal' | 'child' | 'child_0_6' | 'parents' | 'all_stages' | 'parenting' | string;
  cardHighlights?: string[];
  experienceConfig?: ICourseExperienceConfig;
  unlockedModules: string[];
  tiers: {
    id: string;
    name: string;
    tagline: string;
    badge?: string;
    duration: string;
    durationMonths: number;
    originalPrice: number;
    calculatedPrice: number;
    discountPercent: number;
    monthlyRate: string;
    highlightText: string;
    features: string[];
  }[];
  modules?: {
    title: string;
    description: string;
    items: string[];
  }[];
  deliverables?: string[];
  faculty?: { name: string; role: string; exp: string }[];
  faqs?: { q: string; a: string }[];
  status: 'active' | 'draft' | 'archived';
  createdAt?: string;
  updatedAt?: string;
}

export interface ICoupon {
  id: string;
  code: string;
  discountType: 'percentage' | 'flat';
  discountValue: number;
  minOrderValue: number;
  maxDiscountCap?: number;
  expiresAt: string;
  usageLimit: number;
  usedCount: number;
  status: 'active' | 'inactive';
  description: string;
  createdAt?: string;
}

export interface ILiveClass {
  id: string;
  programId: string;
  title: string;
  hindiTitle?: string;
  instructor: string;
  doctorName?: string;
  credentials?: string;
  institution?: string;
  dateTime: string;
  scheduledAt?: string;
  durationMinutes: number;
  joinUrl: string;
  zoomLink?: string;
  status: 'upcoming' | 'live' | 'live_today' | 'completed' | 'cancelled';
  trimester?: string;
  category?: string;
  categoryLabel?: string;
  overview?: string;
  learningPoints?: string[];
  attendeesCount: number;
  registeredCount?: number;
  maxCapacity?: number;
  isFreePreview?: boolean;
  thumbnail?: string;
  recordingUrl?: string;
  notesUrl?: string;
  recordedClassId?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface IRecordedClass {
  id: string;
  programId: string;
  sourceLiveClassId?: string;
  title: string;
  hindiTitle?: string;
  doctorName: string;
  instructor?: string;
  duration: string;
  durationSeconds?: number;
  category: string;
  categoryLabel: string;
  trimester: string;
  viewsCount: string;
  viewsNumeric?: number;
  notesAvailable: boolean;
  notesUrl?: string;
  thumbnail: string;
  videoUrl: string;
  summary: string;
  takeaways: string[];
  isFreePreview?: boolean;
  status: 'published' | 'draft' | 'archived';
  createdAt?: string;
  updatedAt?: string;
}

export interface ICourseLesson {
  id: string;
  programId: string;
  moduleTitle: string;
  moduleOrder?: number;
  lessonTitle: string;
  order?: number;
  description?: string;
  contentType: 'video' | 'audio' | 'pdf' | 'activity';
  duration: string;
  durationSeconds?: number;
  contentUrl: string;
  thumbnail?: string;
  notesUrl?: string;
  trimester?: string;
  isFreePreview: boolean;
  status?: 'published' | 'draft';
  createdAt?: string;
  updatedAt?: string;
}

export interface ILiveClassRegistration {
  id?: string;
  classId: string;
  userId: string;
  phone: string;
  userName?: string;
  status: 'registered' | 'attended' | 'cancelled';
  registeredAt: string;
  joinedAt?: string;
}

export interface ILessonProgress {
  id?: string;
  userId: string;
  phone: string;
  programId: string;
  itemId: string;
  itemType: 'lesson' | 'recorded_class';
  watchedSeconds: number;
  durationSeconds: number;
  completed: boolean;
  lastWatchedAt: string;
}

export interface IKitDispatch {
  id: string;
  orderId: string;
  phone: string;
  userName: string;
  kitName: string;
  shippingAddress: string;
  courier: string;
  trackingNumber: string;
  status: 'processing' | 'shipped' | 'out_for_delivery' | 'delivered';
  updatedAt: string;
  createdAt?: string;
}

export interface IBroadcastNotification {
  id: string;
  title: string;
  message: string;
  targetAudience: 'all' | 'pregnant' | 'planning' | 'subscribed';
  sentAt: string;
}

export interface IKundliChatMessage {
  id: string;
  sender: 'user' | 'astrologer';
  senderName: string;
  text: string;
  pdfUrl?: string;
  pdfName?: string;
  zoomLink?: string;
  timestamp: string;
}

export interface IKundliRecord {
  _id?: string;
  id?: string;
  userId: string;
  phone?: string;
  programId?: string;
  userName?: string;
  motherName: string;
  fatherName: string;
  motherDob: string;
  fatherDob: string;
  motherTob?: string;
  fatherTob?: string;
  placeOfBirth: string;
  partner2Pob?: string;
  withKundaliPdf?: boolean;
  planPrice?: number;
  zoomLink?: string;
  deliverables?: string[];
  assignedAstrologer?: string;
  acceptedAt?: string;
  messages?: IKundliChatMessage[];
  conceptionDate?: string;
  expectedDeliveryDate?: string;
  gotra?: string;
  questions?: string;
  status: 'pending' | 'accepted' | 'declined' | 'in_review' | 'ready';
  kundliPdfUrl?: string;
  userKundaliUrl?: string;
  userKundaliName?: string;
  declinedBy?: string[];
  astrologerNotes?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface IBalSanskarRecord {
  _id?: string;
  id?: string;
  userId: string;
  babyName: string;
  gender: 'boy' | 'girl' | 'prefer_not_to_say';
  dateOfBirth: string;
  currentAgeMonths: number;
  completedActivities: string[];
  createdAt?: string;
  updatedAt?: string;
}

export interface IPreconceiveRecord {
  _id?: string;
  id?: string;
  userId: string;
  planningTimeline: string;
  cycleLengthDays?: number;
  lastPeriodDate?: string;
  ovulationWindowStart?: string;
  ovulationWindowEnd?: string;
  counsellingSlot?: string;
  dietPlan?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface IReferralRecord {
  _id?: string;
  id?: string;
  userId: string;
  referralCode: string;
  referredUsers: {
    userId: string;
    phone: string;
    joinedAt: string;
    subscribed: boolean;
    rewardEarned: number;
  }[];
  totalCoinsEarned: number;
  freeMonthsUnlocked: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface IMedicalProfileRecord {
  _id?: string;
  id?: string;
  userId: string;
  doctorName?: string;
  hospitalName?: string;
  doctorPhone?: string;
  bloodGroup?: string;
  medicalConditions?: string[];
  allergies?: string[];
  reports?: { title: string; url: string; date: string }[];
  createdAt?: string;
  updatedAt?: string;
}

export interface IActivityTrackingRecord {
  _id?: string;
  id?: string;
  userId: string;
  activityId: string;
  type: 'video' | 'audio' | 'mantra' | 'exercise';
  title: string;
  durationSeconds: number;
  watchedSeconds: number;
  completed: boolean;
  score?: number;
  date: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface IFaqRecord {
  id: string;
  _id?: string;
  category: string;
  screen?: string;
  question: string;
  answer: string;
  questionHi?: string;
  answerHi?: string;
  language?: string;
  askCount?: number;
  order?: number;
  status?: 'published' | 'pending';
  askedBy?: string;
  is_deleted?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface IDoctorRecord {
  id: string;
  name: string;
  qualification: string;
  specialization: string;
  experienceYears: number;
  imageUrl: string;
  bio: string;
  availableDays: string[];
}

export interface ISupportTicketMessage {
  id: string;
  sender: 'user' | 'admin';
  senderName: string;
  text: string;
  createdAt: string;
}

export interface ISupportTicket {
  _id: string;
  userId: string;
  userPhone: string;
  userName: string;
  category: 'payment' | 'medical' | 'classes' | 'general' | 'parenting';
  subject: string;
  status: 'open' | 'in_progress' | 'resolved';
  priority: 'normal' | 'high' | 'urgent';
  messages: Array<{ id: string; sender: 'user' | 'admin'; senderName: string; text: string; createdAt: string }>;
  assignedAdmin?: string | null;
  expertPhone?: string | null;
  createdAt: string;
  updatedAt: string;
}

export const UserJourneysCollection = new JsonCollection<IUserJourney>('user_journeys');
export const SubscriptionsCollection = new JsonCollection<ISubscriptionRecord>('subscriptions');
export const PaymentsCollection = new JsonCollection<IPaymentRecord>('payments');
export const KickSessionsCollection = new JsonCollection<IKickSession>('kick_sessions');
export const MoodLogsCollection = new JsonCollection<IMoodLog>('mood_logs');
export const SamvadNotesCollection = new JsonCollection<ISamvadNote>('samvad_notes');
export const ProgramSchemesCollection = new JsonCollection<IProgramSchemeRecord>('program_schemes');
export const CouponsCollection = new JsonCollection<ICoupon>('coupons');
export const LiveClassesCollection = new JsonCollection<ILiveClass>('live_classes');
export const RecordedClassesCollection = new JsonCollection<IRecordedClass>('recorded_classes');
export const LiveClassRegistrationsCollection = new JsonCollection<ILiveClassRegistration>('live_class_registrations');
export const CourseLessonsCollection = new JsonCollection<ICourseLesson>('course_lessons');
export const LessonProgressCollection = new JsonCollection<ILessonProgress>('lesson_progress');
export const KitDispatchesCollection = new JsonCollection<IKitDispatch>('kit_dispatches');
export const BroadcastNotificationsCollection = new JsonCollection<IBroadcastNotification>('broadcast_notifications');
export const KundliCollection = new JsonCollection<IKundliRecord>('kundli');
export const BalSanskarCollection = new JsonCollection<IBalSanskarRecord>('bal_sanskar');
export const PreconceiveCollection = new JsonCollection<IPreconceiveRecord>('preconceive');
export const ReferralsCollection = new JsonCollection<IReferralRecord>('referrals');
export const MedicalProfilesCollection = new JsonCollection<IMedicalProfileRecord>('medical_profiles');
export const ActivityTrackingCollection = new JsonCollection<IActivityTrackingRecord>('activity_tracking');
export const FaqsCollection = new JsonCollection<IFaqRecord>('faqs');
export const DoctorsCollection = new JsonCollection<IDoctorRecord>('doctors');
export const SupportTicketsCollection = new JsonCollection<ISupportTicket>('support_tickets');

export interface IDeliveredBabyRecord {
  _id?: string;
  id: string;
  babyName: string;
  parentsName: string;
  city: string;
  imageUrl: string;
  deliveryDate?: string;
  deliveryType?: string;
  testimonial?: string;
  gender?: 'boy' | 'girl' | 'twins' | 'other';
  weight?: string;
  likesCount?: number;
  order?: number;
  createdAt: string;
  updatedAt?: string;
}

export const DeliveredBabiesCollection = new JsonCollection<IDeliveredBabyRecord>('delivered_babies');

export interface IDailyActivityRecord {
  _id?: string;
  id: string;
  programId?: string;
  month: number;
  day: number;
  mantraTitle: string;
  mantraText: string;
  mantraAudioUrl?: string;
  samvadTopic: string;
  samvadAudioUrl?: string;
  gameType: string;
  gameTitle: string;
  yogaPose: string;
  yogaVideoUrl?: string;
  dietTip: string;
  bedtimeRaaga?: string;
  customActivities?: Array<{
    id: string;
    programId?: string;
    moduleName?: string;
    title: string;
    type: string;
    duration: string;
    time?: string;
    icon?: string;
    description?: string;
    steps?: string[];
    bannerUrl?: string;
    mediaUrl?: string;
    mediaUrls?: string[];
    audioUrl?: string;
    quiz?: {
      question: string;
      options: string[];
      correctIndex: number;
    };
  }>;
  updatedAt?: string;
}

export interface IDailyCareNoteRecord {
  _id?: string;
  id: string;
  programId?: string;
  month: number;
  day: number;
  scheduledDate?: string;
  status?: 'published' | 'scheduled';
  dos: string;
  donts: string;
  fatherDuties: string;
  medicalAdvice: string;
  hydrationLiters: number;
  affirmation?: string;
  superfoodTip?: string;
  warningSigns?: string;
  updatedAt?: string;
}

export const DailyActivitiesCollection = new JsonCollection<IDailyActivityRecord>('daily_activities');
export const DailyCareNotesCollection = new JsonCollection<IDailyCareNoteRecord>('daily_care_notes');

export interface IWaterLog {
  _id?: string;
  id?: string;
  userId: string;
  phone: string;
  date: string; // YYYY-MM-DD
  intakeMl: number;
  targetMl: number;
  history: string[];
  createdAt?: string;
  updatedAt?: string;
}

export interface IWeightLog {
  _id?: string;
  id?: string;
  userId: string;
  phone: string;
  date: string;
  week: number;
  weightKg: number;
  prePregnancyWeightKg?: number;
  diffKg: number;
  notes?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface IReviewRecord {
  _id?: string;
  id: string;
  phone?: string;
  programId?: string;
  name: string;
  avatar: string;
  month: string;
  rating: number;
  text: string;
  type: 'ongoing' | 'alumni';
  is_deleted?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface INotificationReadRecord {
  _id?: string;
  id?: string;
  phone: string;
  notificationId: string;
  readAt: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface IContactInquiryRecord {
  _id?: string;
  id: string;
  phone: string;
  name?: string;
  topic?: string;
  message: string;
  status: 'pending' | 'contacted' | 'resolved';
  createdAt?: string;
  updatedAt?: string;
}

export const WaterLogsCollection = new JsonCollection<IWaterLog>('water_logs');
export const WeightLogsCollection = new JsonCollection<IWeightLog>('weight_logs');
export const ReviewsCollection = new JsonCollection<IReviewRecord>('reviews');
export const NotificationReadsCollection = new JsonCollection<INotificationReadRecord>('notification_reads');
export const ContactInquiriesCollection = new JsonCollection<IContactInquiryRecord>('contact_inquiries');

export interface IStoryRecord {
  _id?: string;
  id: string;
  title: string;
  titleHi: string;
  category: 'krishna' | 'shaurya' | 'shakti' | 'garbh';
  categoryLabel: string;
  categoryLabelHi: string;
  badge?: string;
  badgeHi?: string;
  imageUrl: string;
  readTime: string;
  shortDesc: string;
  shortDescHi: string;
  fullStory: string;
  fullStoryHi: string;
  sanskarMoral: string;
  sanskarMoralHi: string;
  babyBrainBenefit: string;
  babyBrainBenefitHi: string;
  is_deleted?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface IAudioTrackRecord {
  _id?: string;
  id: string;
  programId?: string;
  programIds?: string[];
  linkedCourses?: string[];
  isFeatured?: boolean;
  title: string;
  titleHi: string;
  category: 'raagas' | 'mantras' | 'lullabies' | 'brain' | 'sleep';
  categoryLabel: string;
  categoryLabelHi: string;
  badge?: string;
  badgeHi?: string;
  imageUrl: string;
  audioUrl?: string;
  duration: string;
  frequency: string;
  shortDesc: string;
  shortDescHi: string;
  fullDesc: string;
  fullDescHi: string;
  fetalBenefit: string;
  fetalBenefitHi: string;
  instrument: string;
  instrumentHi: string;
  is_deleted?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface ISafetyItemRecord {
  _id?: string;
  id: string;
  name: string;
  hindiName?: string;
  category: 'food' | 'medicine' | 'herbs' | 'activity' | 'skincare';
  status: 'safe' | 'caution' | 'avoid';
  trimesterNote: string;
  explanation: string;
  ayurvedicView?: string;
  is_deleted?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface IRemedyRecord {
  _id?: string;
  id: string;
  category: 'nausea' | 'acidity' | 'cramps' | 'stretch' | 'digestion' | 'sleep';
  title: string;
  hindiTitle: string;
  symptom: string;
  ingredients: string[];
  preparation: string[];
  dosage: string;
  precautions: string;
  is_deleted?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface IGameScoreRecord {
  _id?: string;
  id?: string;
  phone: string;
  totalPoints: number;
  lastMode?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface IBumpFrameRecord {
  _id?: string;
  id: string;
  name: string;
  week?: number;
  emoji?: string;
  sizeLabel?: string;
  accentColor?: string;
  bgTint?: string;
  borderColor?: string;
  borderRadius?: number;
  bgImageUrl?: string;
  is_deleted?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export const StoriesCollection = new JsonCollection<IStoryRecord>('stories');
export const AudioTracksCollection = new JsonCollection<IAudioTrackRecord>('audio_tracks');
export const SafetyItemsCollection = new JsonCollection<ISafetyItemRecord>('safety_items');
export const RemediesCollection = new JsonCollection<IRemedyRecord>('remedies');
export const GameScoresCollection = new JsonCollection<IGameScoreRecord>('game_scores');
export const BumpFramesCollection = new JsonCollection<IBumpFrameRecord>('bump_frames');

export type BeejConsultationCategory = 'ayurvedic' | 'lifestyle_diet' | 'live_yoga' | 'astrological';

export interface IBeejConsultationPlan {
  id: string;
  _id?: string;
  category: BeejConsultationCategory;
  title: string;
  subtitle: string;
  price: number;
  features: string[];
  badge?: string;
  active: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface IBeejConsultationPurchase {
  id: string;
  _id?: string;
  phone: string;
  userName?: string;
  category: BeejConsultationCategory;
  planTitle: string;
  amount: number;
  paymentId: string;
  orderId: string;
  status: 'active';
  purchasedAt: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface IBeejConsultationRequest {
  id: string;
  _id?: string;
  phone: string;
  userName?: string;
  category: BeejConsultationCategory;
  callMode: 'video' | 'call';
  preferredDate?: string;
  preferredSlot?: string;
  notes?: string;
  isFollowUp?: boolean;
  selectedFocus?: string[];
  coupleDetails?: {
    partner1: { name: string; dob: string; pob: string; tob: string };
    partner2: { name: string; dob: string; pob: string; tob: string };
  };
  status: 'pending' | 'scheduled' | 'completed';
  scheduledAt?: string;
  callLink?: string;
  expertPhone?: string;
  endedAt?: string;
  prescriptionUrl?: string;
  dietChartUrl?: string;
  dietChartNotes?: string;
  remediesNotes?: string;
  astrologyReportUrl?: string;
  adminNotes?: string;
  createdAt?: string;
  updatedAt?: string;
}

export const BeejConsultationPlansCollection = new JsonCollection<IBeejConsultationPlan>('beej_consultation_plans');
export const BeejConsultationPurchasesCollection = new JsonCollection<IBeejConsultationPurchase>('beej_consultation_purchases');
export const BeejConsultationRequestsCollection = new JsonCollection<IBeejConsultationRequest>('beej_consultation_requests');

// Auto-seed default 6 programs if empty
export const seedDefaultPrograms = () => {
  const existing = ProgramSchemesCollection.read();
  if (existing.length === 0) {
    const defaultPrograms: IProgramSchemeRecord[] = [
      {
        id: 'garbh_sanskar',
        title: 'Garbh Sanskar',
        hindiTitle: 'गर्भ संस्कार',
        subtitle: 'Positive Pregnancy & Womb Bonding',
        category: 'Pregnancy',
        cardHighlights: ['Positive Pregnancy', 'Safe Delivery', 'Great Child'],
        badge: 'MOST POPULAR',
        color: '#65A30D',
        rating: 4.9,
        reviewsCount: 3840,
        enrolledCount: '12,500+ Moms',
        overview: 'An authentic Vedic and modern scientific Garbh Sanskar program designed to stimulate baby IQ, EQ, and spiritual intelligence.',
        whoIsItFor: 'Pregnant mothers in any trimester (Month 1 to 9).',
        duration: 'Full Pregnancy (~3 to 9 Months till Delivery)',
        unlockedModules: ['kicks', 'bump', 'samvad', 'mood', 'activities', 'diet', 'doctor_chat'],
        status: 'active',
        tiers: [
          {
            id: 'garbhsanskar-utkarsh',
            name: 'Utkarsh (Complete Journey)',
            tagline: 'Till Delivery Complete Holistic Care',
            badge: 'RECOMMENDED • BEST VALUE',
            duration: 'Till Delivery (~6-9 Months)',
            durationMonths: 6,
            originalPrice: 4499,
            calculatedPrice: 2499,
            discountPercent: 44,
            monthlyRate: '₹416/mo',
            highlightText: 'Full coverage for all remaining pregnancy months',
            features: [
              'Full coverage till your delivery date',
              'Daily Vedic Garbh Sanskar routine & Shlokas',
              'Live pregnancy yoga & guided meditation',
              'Trimester Ayurvedic diet chart & consultations',
            ],
          },
          {
            id: 'garbhsanskar-aadhar',
            name: 'Aadhar (3 Months Starter)',
            tagline: 'Core Trimester Foundation Plan',
            badge: 'STARTER',
            duration: '3 Months Active Access',
            durationMonths: 3,
            originalPrice: 2499,
            calculatedPrice: 1499,
            discountPercent: 40,
            monthlyRate: '₹499/mo',
            highlightText: '3 Months core Garbh Sanskar foundation',
            features: [
              '3 Months active daily Vedic activities',
              'Recorded pregnancy yoga & relaxation audio',
            ],
          },
        ],
      },
      {
        id: 'beej_sanskar',
        title: 'Beej Sanskar',
        hindiTitle: 'बीज संस्कार',
        subtitle: 'Fertility Detox & Egg/Sperm Vitality',
        category: 'Conception',
        cardHighlights: ['Fertility Detox', 'Egg & Sperm Vitality'],
        badge: 'FERTILITY CARE',
        color: '#EC4899',
        rating: 4.95,
        reviewsCount: 1920,
        enrolledCount: '5,800+ Couples',
        overview: 'A specialized 90-day couple program blending classical Ayurvedic Panchakarma principles, hormonal diets, and reproductive yoga.',
        whoIsItFor: 'Couples trying to conceive naturally or preparing for parenthood.',
        duration: '90 Days Comprehensive Program',
        unlockedModules: ['activities', 'diet', 'doctor_chat', 'mood'],
        status: 'active',
        tiers: [
          {
            id: 'beej-complete',
            name: 'Beej Shuddhi Complete (Couple)',
            tagline: '90-Day Full Holistic Couple Journey',
            badge: 'MOST EFFECTIVE',
            duration: '90 Days Complete Protocol',
            durationMonths: 3,
            originalPrice: 25000,
            calculatedPrice: 7999,
            discountPercent: 68,
            monthlyRate: '₹2,666/mo',
            highlightText: 'Full 90-day couple fertility transformation protocol',
            features: [
              'Dual partner Ayurvedic health evaluation',
              'Beej Shuddhi herbal detox guidance',
              'Fertile window hormonal tracker',
            ],
          },
        ],
      },
      {
        id: 'garbhdhaan_sanskar',
        title: 'Garbhdhaan Sanskar',
        hindiTitle: 'गर्भाधान संस्कार',
        subtitle: 'Auspicious Pre-Pregnancy Planning & Muhurat',
        category: 'Planning',
        cardHighlights: ['Baby Planning', 'Natural Conception'],
        badge: 'PLANNING',
        color: '#3B82F6',
        rating: 4.9,
        reviewsCount: 1420,
        enrolledCount: '4,200+ Couples',
        overview: 'Combines astrological Muhurat Aadharit Tithis, pre-pregnancy medical checklists, and auspicious spiritual rituals.',
        whoIsItFor: 'Couples planning pregnancy within the next 3 to 12 months.',
        duration: '6 Months Preconception Auspicious Window',
        unlockedModules: ['activities', 'diet', 'doctor_chat'],
        status: 'active',
        tiers: [
          {
            id: 'garbhdhaan-full',
            name: 'Garbhdhaan Complete Muhurat & Health',
            tagline: 'Complete Auspicious Conception Program',
            badge: 'POPULAR',
            duration: '6 Months Full Validity',
            durationMonths: 6,
            originalPrice: 11000,
            calculatedPrice: 3999,
            discountPercent: 64,
            monthlyRate: '₹666/mo',
            highlightText: 'Customized Muhurat calculations & doctor clearance',
            features: [
              'Personalized Shubh Muhurat calendar for 6 months',
              'Horoscope planetary matching for conception',
            ],
          },
        ],
      },
      {
        id: 'bal_sanskar',
        title: 'Bal Sanskar',
        hindiTitle: 'बाल संस्कार',
        subtitle: 'Newborn Nurturing & Sacred Ceremonies',
        category: 'Newborn',
        cardHighlights: ['Sanskar for Newborn', '0-2 Yrs Brain Care'],
        badge: 'NEWBORN 0-2 YRS',
        color: '#06B6D4',
        rating: 4.92,
        reviewsCount: 1680,
        enrolledCount: '6,400+ Babies',
        overview: 'Complete Vedic ceremonies (Namkaran, Annaprashan, Mundan) alongside modern pediatric development tracking.',
        whoIsItFor: 'Parents with newborns, infants, and toddlers (0 to 24 months).',
        duration: '1 Year Full Infant Care & Ceremony Access',
        unlockedModules: ['activities', 'diet', 'doctor_chat', 'mood'],
        status: 'active',
        tiers: [
          {
            id: 'bal-complete',
            name: 'Bal Sanskar 1-Year Comprehensive',
            tagline: 'All Vedic Ceremonies & Milestone Care',
            badge: 'RECOMMENDED',
            duration: '12 Months Active Access',
            durationMonths: 12,
            originalPrice: 12000,
            calculatedPrice: 3499,
            discountPercent: 70,
            monthlyRate: '₹291/mo',
            highlightText: 'Full coverage for infant year 1 & all 4 major ceremonies',
            features: [
              'Vedic Namkaran & Annaprashan ceremony guides',
              'Ayurvedic baby massage (Abhyanga) video routines',
            ],
          },
        ],
      },
      {
        id: 'infant_care',
        title: 'Infant Care',
        hindiTitle: 'शिशु एवं प्रसूता देखभाल',
        subtitle: 'Postpartum Mother Care & Infant Parenting Coach',
        category: 'Postpartum',
        cardHighlights: ['Lactation Coaching', 'Postpartum Recovery'],
        badge: 'POSTPARTUM COACHING',
        color: '#F59E0B',
        rating: 4.88,
        reviewsCount: 1250,
        enrolledCount: '4,900+ Mothers',
        overview: 'Dedicated support for new mothers during the crucial first 6 months post-delivery with lactation and recovery.',
        whoIsItFor: 'New mothers in their 4th trimester (0 to 6 months post-delivery).',
        duration: '6 Months Comprehensive Postpartum Care',
        unlockedModules: ['activities', 'diet', 'doctor_chat', 'mood'],
        status: 'active',
        tiers: [
          {
            id: 'infant-complete',
            name: 'Infant & Postpartum Care Complete',
            tagline: 'Lactation, Recovery Diet & Parenting Coach',
            badge: 'ALL-IN-ONE',
            duration: '6 Months Complete Coaching',
            durationMonths: 6,
            originalPrice: 8999,
            calculatedPrice: 2999,
            discountPercent: 66,
            monthlyRate: '₹499/mo',
            highlightText: 'Full postpartum mother and newborn support',
            features: [
              '1-on-1 Certified Lactation consultant video session',
              'Customized postpartum healing diet & recovery exercises',
            ],
          },
        ],
      },
      {
        id: 'consultations',
        title: 'A La Carte Consults',
        hindiTitle: 'विशेषज्ञ परामर्श (१-ऑन-१)',
        subtitle: 'Direct 1-on-1 Video Consultations',
        category: 'Consultations',
        cardHighlights: ['Astrological Guidance', 'Unparalleled Peace'],
        badge: '1-ON-1 SESSIONS',
        color: '#854D0E',
        rating: 4.96,
        reviewsCount: 2210,
        enrolledCount: '8,900+ Consults',
        overview: 'Book direct, confidential 1-on-1 video consultations with top Gynecologists, Vedic Astrologers, and Nutritionists.',
        whoIsItFor: 'Any parent or expecting couple needing customized expert answers.',
        duration: 'Single Session or 3-Pack Bundle',
        unlockedModules: ['doctor_chat'],
        status: 'active',
        tiers: [
          {
            id: 'consult-bundle',
            name: '3-Specialist Care Pack',
            tagline: 'Gynecologist + Astrologer + Dietitian',
            badge: 'BEST VALUE',
            duration: '3 Sessions (Valid 90 Days)',
            durationMonths: 3,
            originalPrice: 6300,
            calculatedPrice: 3499,
            discountPercent: 44,
            monthlyRate: '₹1,166/session',
            highlightText: 'Complete mind, body, and celestial guidance trio',
            features: [
              '1 Consultation with Senior Gynecologist (30 mins)',
              '1 Comprehensive Horoscope reading with Vedic Astrologer (30 mins)',
              '1 Personalized Diet & Nutrition consultation (30 mins)',
            ],
          },
        ],
      },
    ];
    ProgramSchemesCollection.write(defaultPrograms);
  }

  // Ensure all 8 official programs from the App Program Plan exist in ProgramSchemesCollection (for Admin Panel & Mobile API)
  const officialPrograms: IProgramSchemeRecord[] = [
    {
      id: 'beej_sanskar',
      title: 'Beej Sanskar',
      hindiTitle: 'बीज संस्कार',
      subtitle: 'Before Conception Couple Preparation (150 Days)',
      category: 'Before conception',
      cardHighlights: ['150 Days • ₹31,000', 'Fertility Tracker & Recipes', 'Ayurveda, Diet, Yoga & Astro'],
      badge: '150 DAYS',
      color: '#EC4899',
      rating: 4.9,
      reviewsCount: 1680,
      enrolledCount: '4,200+ Couples',
      overview: 'Preparation programme for couples planning conception: Ayurvedic, Diet, Yoga & Astrologer consultations (₹2,100 each) + 150-day daily programme.',
      whoIsItFor: 'Couples planning conception (150 days).',
      stage: 'planning',
      duration: '150 Days',
      durationDays: 150,
      durationMonths: 5,
      tools: [
        { id: 'fertility_tracker', title: 'Fertility Tracker', icon: '🌸', description: 'Track ovulation & fertile window', route: 'FertilityTracker' },
        { id: 'recipes', title: 'Fertility Recipes', icon: '🥗', description: 'Satvik & Ayurvedic conception recipes', route: 'FertilityRecipes' },
        { id: 'daily_progress', title: 'Daily Progress Report', icon: '📊', description: '150-day daily routine completion log', route: 'BeejDailyProgress' },
        { id: 'conception_poses', title: 'Conception-Helping Poses', icon: '🧘‍♀️', description: 'Fertility yoga, Pranayama & Kumbhaka', route: 'ConceptionPoses' },
        { id: 'water_intake', title: 'Water Intake', icon: '💧', description: 'Daily hydration & warm water tracker', route: 'WaterIntake' },
        { id: 'mood_therapy', title: 'Mood & Calm', icon: '🧘', description: 'Mood check-in, breathing & shlokas', route: 'MoodTherapy' },
        { id: 'music', title: 'Raga & Soothing Music', icon: '🎵', description: 'Classical ragas & instrumental melodies', route: 'GarbhSanskarAudio' },
      ],
      consultations: [
        { title: 'Ayurvedic Doctor (Call/Video + Prescription + Follow-up)', price: 2100 },
        { title: 'Diet and Nutrition (Fertility Diet Chart)', price: 2100 },
        { title: 'Lifestyle and Yoga (Kumbhaka & Yoga Nidra Call)', price: 2100 },
        { title: 'Astrologer (Couple DOB/POB/TOB Telephonic/Video)', price: 2100 },
      ],
      unlockedModules: ['fertility', 'activities', 'diet', 'music', 'doctor_chat', 'kundli'],
      status: 'active',
      tiers: [
        {
          id: 'beej-sanskar-150',
          name: 'Beej Sanskar Complete (150 Days)',
          tagline: 'Full 150-Day Couple Conception Preparation',
          badge: 'COMPLETE PROGRAMME',
          duration: '150 Days',
          durationMonths: 5,
          originalPrice: 35000,
          calculatedPrice: 31000,
          discountPercent: 11,
          monthlyRate: '₹6,200/mo',
          highlightText: 'Tools + 4 Video Consultations + 10 Daily Programme Categories',
          features: [
            'Tools: Fertility tracker, Recipes, Daily progress report, Conception-helping poses, Music',
            'Consultations: Ayurvedic Doctor (₹2,100), Diet & Nutrition (₹2,100), Lifestyle & Yoga (₹2,100), Astrologer (₹2,100)',
            'Daily Programme: Yoga, Diet, Meditation, Music, Hymn Recitation, Brainopedia, Astrology, Spiritual, Pampering, Couple',
          ],
        },
      ],
      modules: [
        {
          title: 'Consultations & Daily Programme (150 Days)',
          description: 'Ayurvedic, Diet, Lifestyle/Yoga & Couple Astrology consultations + 10 daily categories.',
          items: [
            'Ayurvedic, Diet, Yoga & Astrologer Video Consultations (₹2,100 each)',
            'Yoga, Diet, Meditation, Music, Stotra, Brainopedia, Astrology, Spiritual, Pampering, Couple',
          ],
        },
      ],
      deliverables: ['150-Day Fertility Roadmap', 'Prescription & Diet Chart', 'Couple Remedies'],
      faculty: [{ name: 'Dr. Harish Vyas (BAMS)', role: 'Ayurvedic Fertility Specialist', exp: '15+ Yrs' }],
      faqs: [],
    },
    {
      id: 'garbhdhaan_sanskar',
      title: 'Garbhadhan',
      hindiTitle: 'गर्भाधान संस्कार',
      subtitle: 'Conception & Muhurat Planning (90 Days)',
      category: 'Conception',
      cardHighlights: ['90 Days • ₹11,000', 'Muhurat & Live Sankalp', 'Sahayata Sakhi & Gynaec'],
      badge: '90 DAYS',
      color: '#3B82F6',
      rating: 4.9,
      reviewsCount: 1420,
      enrolledCount: '3,800+ Couples',
      overview: '90-day sacred conception programme with auspicious Muhurat windows, Vedic mantras, Garbhadhan ceremony, live Sankalp, Gynaecologist live session & Sahayata Sakhi.',
      whoIsItFor: 'Couples actively planning conception.',
      stage: 'conception',
      duration: '90 Days',
      durationDays: 90,
      durationMonths: 3,
      tools: [
        { id: 'fertility_tracker', title: 'Fertility Tracker', icon: '🌸', description: 'Cycle & Muhurat window alignment', route: 'FertilityTracker' },
        { id: 'recipes', title: 'Conception Recipes', icon: '🥣', description: 'Ayurvedic satvik conception foods', route: 'FertilityRecipes' },
        { id: 'daily_progress', title: 'Daily Progress Report', icon: '📊', description: '90-day daily routine completion log', route: 'BeejDailyProgress' },
        { id: 'conception_poses', title: 'Conception-Helping Poses', icon: '🧘‍♀️', description: 'Fertility yoga & Kumbhaka breathwork', route: 'ConceptionPoses' },
        { id: 'water_intake', title: 'Water Intake', icon: '💧', description: 'Daily hydration & warm water tracker', route: 'WaterIntake' },
        { id: 'mood_therapy', title: 'Mood & Calm', icon: '🧘', description: 'Mood check-in, breathing & shlokas', route: 'MoodTherapy' },
        { id: 'music', title: 'Special Garbhadhan Music', icon: '🎵', description: 'Sacred ragas & evening prayer audio', route: 'GarbhSanskarAudio' },
      ],
      unlockedModules: ['fertility', 'activities', 'diet', 'music', 'doctor_chat', 'live'],
      status: 'active',
      tiers: [
        {
          id: 'garbhadhan-90',
          name: 'Garbhadhan Complete (90 Days)',
          tagline: '90-Day Sacred Conception & Muhurat Plan',
          badge: 'OFFICIAL PLAN',
          duration: '90 Days',
          durationMonths: 3,
          originalPrice: 13500,
          calculatedPrice: 11000,
          discountPercent: 19,
          monthlyRate: '₹3,667/mo',
          highlightText: 'Muhurat Tithis + Live Sankalp + Gynaecologist + Sahayata Sakhi',
          features: [
            'Tools: Fertility tracker, Recipes, Music',
            'Activities: Muhurat windows, Vedic mantras, Garbhadhan ceremony, Meditation, Evening prayer',
            'Live Sankalp, Yoga, Satsang, Diet expert, Gynaecologist (live), Sahayata Sakhi, Astro support',
          ],
        },
      ],
      modules: [
        {
          title: 'Muhurat, Rituals & Expert Support',
          description: 'All 15 Garbhadhan activities across 90 days.',
          items: [
            'Muhurat dates, Garbhadhan ceremony, Live Sankalp, Vedic mantras, Special music',
            'Yoga, Meditation, Satsang, Diet expert, Gynaecologist live, Sahayata Sakhi, Astro support',
          ],
        },
      ],
      deliverables: ['Muhurat Calendar', 'Live Sankalp Guidance', 'Sahayata Sakhi Support'],
      faculty: [{ name: 'Dr. Meenakshi Sharma', role: 'Gynaecologist & Fertility Mentor', exp: '16+ Yrs' }],
      faqs: [],
    },
    {
      id: 'garbh_sanskar',
      title: 'Garbh Sanskar',
      hindiTitle: 'गर्भ संस्कार',
      subtitle: 'Holistic Pregnancy Journey (9 Months)',
      category: 'Pregnancy',
      cardHighlights: ['9 Months • ₹25,000 Elite', 'Garbhdivyam / Prabha / Ankur', 'Vedic Rituals & Doctor Corner'],
      badge: 'MOST POPULAR',
      color: '#65A30D',
      rating: 4.9,
      reviewsCount: 3840,
      enrolledCount: '12,500+ Moms',
      overview: 'Holistic pregnancy programme with Plan A Garbhdivyam (Elite, 9m, ₹25,000), Garbhprabha (Premium), and Garbhankur (Essential).',
      whoIsItFor: 'Pregnant mothers across all trimesters (Months 1–9).',
      stage: 'pregnant',
      duration: '9 Months',
      durationDays: 270,
      durationMonths: 9,
      tools: [
        { id: 'kicks', title: 'Baby Kick Counter', icon: '👣', description: 'Track daily fetal movements', route: 'KickCounter' },
        { id: 'bump', title: 'Baby Bump Journal', icon: '🤰', description: 'Weekly bump photo milestones', route: 'BabyBump' },
        { id: 'samvad', title: 'Garbh Samvad', icon: '💛', description: 'Womb conversations & audio diary', route: 'GarbhSamvad' },
        { id: 'mood', title: 'Mood & Raga Therapy', icon: '🎵', description: 'Ragas & stress relief meditation', route: 'MoodTherapy' },
        { id: 'safety', title: 'Pregnancy Safety & Diet', icon: '🥗', description: 'Nutrition, water & safety checks', route: 'PregnancySafety' },
      ],
      unlockedModules: ['kicks', 'bump', 'samvad', 'mood', 'activities', 'diet', 'doctor_chat', 'live'],
      status: 'active',
      tiers: [
        {
          id: 'garbhdivyam-elite',
          name: 'Plan A – GARBHDIVYAM (Divine Pregnancy)',
          tagline: 'Elite Package • 9 Months Complete Care',
          badge: 'ELITE • RECOMMENDED',
          duration: '9 Months',
          durationMonths: 9,
          originalPrice: 30000,
          calculatedPrice: 25000,
          discountPercent: 17,
          monthlyRate: '₹2,778/mo',
          highlightText: 'All 18 daily activities + Vedic rituals + Doctor Corner + Brainopedia',
          features: [
            'Vedic Rituals: Sankalp Pujan, Pumsavan Sanskar, Simanton Sanskar',
            'Garbh Samwad, Prayer, Garbh Sangeet (Ragas), Yoga & Pranayama, Stories, Puzzles',
            'Diet & nutrition, Garbh Satsang, Vedic mantras, Garbh Kalyan Prarthana',
            'Doctor Corner, Astro routine, Library, Brainopedia & Weekly expert classes',
          ],
        },
        {
          id: 'garbhprabha-premium',
          name: 'GARBHPRABHA (Radiance of Pregnancy)',
          tagline: 'Premium Package • Rituals, Havan & Yoga',
          badge: 'PREMIUM',
          duration: '6 Months',
          durationMonths: 6,
          originalPrice: 18000,
          calculatedPrice: 15000,
          discountPercent: 17,
          monthlyRate: '₹2,500/mo',
          highlightText: 'Suprajaa Santanotpatti Havan + Ishta Mantra + Yoga & Q&A',
          features: [
            'Sankalp Pujan, Pumsavan Sanskar, Simanton Sanskar & Suprajaa Santanotpatti Havan',
            'Meditation, Personal deity mantra (Ishta Mantra), Q&A session & Yoga session',
          ],
        },
        {
          id: 'garbhankur-essential',
          name: 'GARBHANKUR (Sprout of Pregnancy)',
          tagline: 'Essential Package • Core Vedic Sanskars',
          badge: 'ESSENTIAL',
          duration: '3 Months',
          durationMonths: 3,
          originalPrice: 10000,
          calculatedPrice: 8000,
          discountPercent: 20,
          monthlyRate: '₹2,667/mo',
          highlightText: 'Sankalp, Pumsavan, Simanton, Ishta Mantra & Special Session',
          features: [
            'Sankalp Puja, Pumsavan Sanskar, Simanton Sanskar',
            'Personal deity mantra (Ishta Mantra) & Special session',
          ],
        },
      ],
      modules: [
        {
          title: 'Plan A: GARBHDIVYAM Daily Activities',
          description: 'Complete 9-month pregnancy curriculum.',
          items: [
            'Sankalp, Pumsavan & Simanton Sanskar, Garbh Samwad, Garbh Sangeet, Yoga & Pranayama',
            'Doctor Corner, Astro routine, Library, Brainopedia & Weekly expert classes',
          ],
        },
      ],
      deliverables: ['9-Month Daily Calendar', 'Vedic Samskaras', 'Weekly Expert Classes'],
      faculty: [{ name: 'Prof. Vipin Joshi', role: 'Vedic Garbh Sanskar Guru', exp: '25+ Yrs' }],
      faqs: [],
    },
    {
      id: 'astrology',
      title: 'Astrology & Kundali',
      hindiTitle: 'ज्योतिष एवं कुंडली परामर्श',
      subtitle: 'All Stages • Couple Horoscope & Zoom Consultation',
      category: 'All stages',
      cardHighlights: ['₹2,100 – ₹3,100', 'Both Partners Birth Form', 'Zoom + Kundali PDF'],
      badge: 'CONSULTATION',
      color: '#8B5CF6',
      rating: 4.9,
      reviewsCount: 2150,
      enrolledCount: '8,400+ Families',
      overview: 'Astrology consultation for both partners (Name, TOB, DOB, POB) with Zoom consultation, Horoscope analysis, Gemstone advice, Remedies, and optional Kundali PDF.',
      whoIsItFor: 'Couples and parents across all stages.',
      stage: 'all_stages',
      duration: 'Consultation',
      durationDays: 30,
      durationMonths: 1,
      tools: [
        { id: 'kundli_form', title: 'Both Partners Birth Form', icon: '📝', description: 'Name, DOB, TOB & POB for couple', route: 'Astrology' },
        { id: 'zoom_consult', title: 'Zoom Consultation', icon: '🎥', description: 'Live video consultation link', route: 'Astrology' },
        { id: 'kundli_pdf', title: 'Kundali PDF Report', icon: '📄', description: 'Downloadable birth chart & remedies', route: 'Astrology' },
      ],
      unlockedModules: ['kundli', 'live'],
      status: 'active',
      tiers: [
        {
          id: 'astrology-with-kundali',
          name: 'With Kundali (Birth Chart) PDF',
          tagline: 'Horoscope Analysis + Zoom Consult + Remedies + PDF',
          badge: 'POPULAR',
          duration: 'Consultation + PDF',
          durationMonths: 1,
          originalPrice: 3600,
          calculatedPrice: 3100,
          discountPercent: 14,
          monthlyRate: 'One-time',
          highlightText: 'Both partners registration + Zoom + Kundali PDF',
          features: ['Horoscope analysis', 'Gemstone advice', 'Remedies', 'Kundali PDF report', 'Zoom link'],
        },
        {
          id: 'astrology-without-kundali',
          name: 'Without Kundali PDF',
          tagline: 'Zoom Consultation + Horoscope & Remedies',
          badge: 'STANDARD',
          duration: 'Consultation',
          durationMonths: 1,
          originalPrice: 2500,
          calculatedPrice: 2100,
          discountPercent: 16,
          monthlyRate: 'One-time',
          highlightText: 'Both partners registration + Zoom consultation',
          features: ['Horoscope analysis', 'Gemstone advice', 'Remedies', 'Zoom link'],
        },
      ],
      modules: [
        {
          title: 'Registration & Deliverables',
          description: 'Both partners DOB/TOB/POB + Zoom consultation.',
          items: ['Both partners Name, TOB, DOB, POB', 'Zoom link consultation', 'Horoscope, Gemstone, Remedies, PDF'],
        },
      ],
      deliverables: ['Horoscope analysis', 'Gemstone advice', 'Remedies', 'PDF report'],
      faculty: [{ name: 'Acharya Vidyadhar Bhatt', role: 'Senior Vedic Astrologer', exp: '28+ Yrs' }],
      faqs: [],
    },
    {
      id: 'bal_sanskar',
      title: 'Bal Sanskar',
      hindiTitle: 'बाल संस्कार',
      subtitle: 'Child • 6 Vedic Rituals, Stories & IQ Activities',
      category: 'Child',
      cardHighlights: ['₹11,000 • 6 Rituals', 'Naamkaran (Nakshatra)', 'Story, Shloka & IQ Tools'],
      badge: 'CEREMONY',
      color: '#06B6D4',
      rating: 4.9,
      reviewsCount: 1850,
      enrolledCount: '6,200+ Families',
      overview: 'Childhood Vedic rituals (Naamkaran by Nakshatra & Numerology, Nishkraman, Annaprashan, Chudakarm, Karnavedha, Vidyarambh) + Story library, Shloka audio, Vedic knowledge, IQ activities & Audio.',
      whoIsItFor: 'Parents of newborns and growing children.',
      stage: 'child',
      duration: '12 Months',
      durationDays: 365,
      durationMonths: 12,
      tools: [
        { id: 'story_library', title: 'Story Library', icon: '📖', description: 'Moral & Puranic stories for kids', route: 'GarbhSanskarLibrary' },
        { id: 'shloka_audio', title: 'Shloka Audio', icon: '🕉️', description: 'Chanting & memory audio tracks', route: 'GarbhSanskarAudio' },
        { id: 'vedic_knowledge', title: 'Vedic Knowledge', icon: '🪔', description: 'Samskara vidhi & cultural wisdom', route: 'BalSanskar' },
        { id: 'iq_activities', title: 'IQ Activities', icon: '🧠', description: 'Brain-boosting puzzles & games', route: 'BalSanskar' },
        { id: 'audio', title: 'Child Audio Library', icon: '🎧', description: 'Lullabies & soothing rhymes', route: 'GarbhSanskarAudio' },
      ],
      unlockedModules: ['activities', 'music', 'doctor_chat'],
      status: 'active',
      tiers: [
        {
          id: 'bal-sanskar-full',
          name: 'Bal Sanskar Complete Programme',
          tagline: '6 Vedic Rituals + 5 Learning Tools',
          badge: 'OFFICIAL PLAN',
          duration: '12 Months',
          durationMonths: 12,
          originalPrice: 14000,
          calculatedPrice: 11000,
          discountPercent: 21,
          monthlyRate: '₹917/mo',
          highlightText: 'Naamkaran (Nakshatra & Numerology) + 5 Ceremonies + 5 Tools',
          features: [
            'Tools: Story library, Shloka audio, Vedic knowledge, IQ activities, Audio',
            'Rituals: Naamkaran, Nishkraman, Annaprashan, Chudakarm, Karnavedha, Vidyarambh',
          ],
        },
      ],
      modules: [
        {
          title: 'Vedic Rituals & Tools',
          description: '6 sacred childhood ceremonies + 5 tools.',
          items: ['Naamkaran (Nakshatra & Numerology)', 'Nishkraman, Annaprashan, Chudakarm, Karnavedha, Vidyarambh'],
        },
      ],
      deliverables: ['Nakshatra Naming Guide', 'All 6 Ritual Vidhis', 'Story & Shloka Audio'],
      faculty: [{ name: 'Acharya Raghav Shastri', role: 'Vedic Samskara Expert', exp: '20+ Yrs' }],
      faqs: [],
    },
    {
      id: 'post_natal',
      title: 'Post-Natal Care',
      hindiTitle: 'प्रसवोत्तर देखभाल',
      subtitle: 'After Childbirth • 5 Months Recovery & Baby Care',
      category: 'After childbirth',
      cardHighlights: ['5 Months • ₹11,000', '7 Baby & Mom Trackers', 'Loi Massage & Sakhi Support'],
      badge: '5 MONTHS',
      color: '#F59E0B',
      rating: 4.9,
      reviewsCount: 1940,
      enrolledCount: '5,100+ Mothers',
      overview: '5-month post-natal recovery & baby care programme with registration (Mother name, Delivery date, Normal/C-section), 7 trackers, Loi massage, lactation, hygiene, self-care & Meri Apni Sakhi.',
      whoIsItFor: 'New mothers after childbirth.',
      stage: 'post_natal',
      duration: '5 Months',
      durationDays: 150,
      durationMonths: 5,
      tools: [
        { id: 'baby_weight', title: 'Baby Weight Tracker', icon: '⚖️', description: 'Track weekly infant weight growth', route: 'PostNatal' },
        { id: 'baby_sleep', title: 'Baby Sleep-Time Tracker', icon: '😴', description: 'Log naps & night sleep patterns', route: 'PostNatal' },
        { id: 'moment_capture', title: 'Moment Capture', icon: '📸', description: 'Save baby’s precious firsts', route: 'PostNatal' },
        { id: 'feeding_tracker', title: 'Feeding Tracker', icon: '🍼', description: 'Breastfeeding side & timer log', route: 'PostNatal' },
        { id: 'vaccination', title: 'Vaccination Tracker', icon: '💉', description: 'Immunization schedule reminders', route: 'PostNatal' },
        { id: 'recovery_tracker', title: 'Recovery Tracker', icon: '💗', description: 'Postpartum healing & energy log', route: 'PostNatal' },
        { id: 'mothers_diary', title: "Mother's Diary", icon: '📓', description: 'Private notes pad for mom', route: 'PostNatal' },
      ],
      unlockedModules: ['activities', 'diet', 'doctor_chat', 'mood'],
      status: 'active',
      tiers: [
        {
          id: 'post-natal-5m',
          name: 'Post-Natal Care (5 Months)',
          tagline: 'Mother Recovery + Baby Care + 7 Trackers',
          badge: '5 MONTHS PLAN',
          duration: '5 Months',
          durationMonths: 5,
          originalPrice: 14000,
          calculatedPrice: 11000,
          discountPercent: 21,
          monthlyRate: '₹2,200/mo',
          highlightText: '7 Tools + Normal Delivery Care + Meri Apni Sakhi',
          features: [
            'Tools: Baby weight, Sleep-time, Moment capture, Feeding, Vaccination, Recovery & Mother diary',
            'Activities: Nutrition, Yoga, Baby Care (Massage/Loi, Feeding, Diapering, Hygiene, Sleep), Self-Care & Sakhi',
          ],
        },
      ],
      modules: [
        {
          title: '7 Trackers & Post-Natal Activities',
          description: 'Holistic mother & newborn recovery.',
          items: [
            'Nutrition, Yoga, Massage (Loi), Feeding, Diapering (Langot), Baby Hygiene, Sleep & Health Care',
            'Mother Self-Care, Relaxing Zone, Family Time, Spiritual Support & Meri Apni Sakhi',
          ],
        },
      ],
      deliverables: ['5-Month Recovery Plan', '7 Post-Natal Trackers', 'Meri Apni Sakhi Counselling'],
      faculty: [{ name: 'Dr. Kavita Rao', role: 'Postpartum & Lactation Specialist', exp: '15+ Yrs' }],
      faqs: [],
    },
    {
      id: 'prodigy',
      title: 'Prodigy',
      hindiTitle: 'प्रॉडिजी',
      subtitle: 'Child (0–6 Years) • Age Slabs & Development Videos',
      category: 'Child (0-6 years)',
      cardHighlights: ['₹2,50,000 • With/Without Kit', '5 Age Slabs (0–36m)', '6 Brain & Motor Domains'],
      badge: 'AGE SLABS',
      color: '#0EA5E9',
      rating: 4.9,
      reviewsCount: 920,
      enrolledCount: '1,400+ Parents',
      overview: 'Early child development across 5 age slabs (0–6m, 6–12m, 12–18m, 18–24m, 24–36m) with With Kit / Without Kit options covering Sensory, Motor, Cognitive, Emotional, Social & Language development.',
      whoIsItFor: 'Parents of children aged 0–6 years.',
      stage: 'child_0_6',
      duration: '0–6 Years (Age Slabs)',
      durationDays: 365,
      durationMonths: 12,
      tools: [
        { id: 'slab_selector', title: 'Age Slab Selector', icon: '📅', description: '0–6m, 6–12m, 12–18m, 18–24m, 24–36m', route: 'Prodigy' },
        { id: 'kit_option', title: 'Prodigy Kit Option', icon: '🎁', description: 'Choose With Kit or Without Kit', route: 'Prodigy' },
        { id: 'dev_videos', title: 'Development Videos & Guides', icon: '🎬', description: '6 core brain & motor domains', route: 'Prodigy' },
      ],
      unlockedModules: ['activities', 'doctor_chat', 'live'],
      status: 'active',
      tiers: [
        {
          id: 'prodigy-with-kit',
          name: 'Prodigy Programme (With Kit)',
          tagline: 'All 6 Development Areas + Physical Kit + Experts',
          badge: 'WITH KIT',
          duration: 'Full Age Slabs',
          durationMonths: 12,
          originalPrice: 250000,
          calculatedPrice: 250000,
          discountPercent: 0,
          monthlyRate: 'Complete Plan',
          highlightText: '5 Age Slabs + Activity Videos + Written Guidelines + Kit',
          features: ['Sensory, Motor, Cognitive, Emotional, Social & Language videos + written guidelines', 'Physical Kit + Expert access'],
        },
        {
          id: 'prodigy-without-kit',
          name: 'Prodigy Programme (Without Kit)',
          tagline: 'Digital Videos + Written Guidelines + Experts',
          badge: 'WITHOUT KIT',
          duration: 'Full Age Slabs',
          durationMonths: 12,
          originalPrice: 250000,
          calculatedPrice: 250000,
          discountPercent: 0,
          monthlyRate: 'Digital Plan',
          highlightText: '5 Age Slabs + Activity Videos + Written Guidelines',
          features: ['Sensory, Motor, Cognitive, Emotional, Social & Language videos + written guidelines', 'Expert access'],
        },
      ],
      modules: [
        {
          title: '6 Development Domains + Expert Support',
          description: 'Activities video & written guideline per domain across 5 age slabs.',
          items: ['Sensory, Motor, Cognitive, Emotional, Social & Language development', 'Expert support'],
        },
      ],
      deliverables: ['Age-Slab Video Library', 'Written Guidelines', 'Expert Support'],
      faculty: [{ name: 'Dr. Seema Sharma', role: 'Child Development Specialist', exp: '17+ Yrs' }],
      faqs: [],
    },
    {
      id: 'parenting',
      title: 'Parenting',
      hindiTitle: 'पेरेंटिंग कार्यक्रम',
      subtitle: 'Parents • 11 Modules, Discipline & Mera Sitara Tracker',
      category: 'Parents',
      cardHighlights: ['₹30,000 • 11 Modules', 'Discipline & Progress Chart', 'Santan Values & Expert Q&A'],
      badge: '11 MODULES',
      color: '#0F766E',
      rating: 4.9,
      reviewsCount: 2310,
      enrolledCount: '7,600+ Parents',
      overview: '11-module Parenting programme (0–3 yrs & growing kids) with Child Development, Positive Parenting, Behaviour Management, Santan Values (Astro Parenting), Discipline Tracker & Mera Sitara Progress Tracker.',
      whoIsItFor: 'Parents nurturing happy, confident, value-rooted children.',
      stage: 'parents',
      duration: '12 Weeks',
      durationDays: 84,
      durationMonths: 3,
      tools: [
        { id: 'discipline_tracker', title: 'Discipline Tracker', icon: '📋', description: 'Track daily routines & screen-time habits', route: 'Parenting' },
        { id: 'progress_tracker', title: 'Mera Sitara & Progress Tracker', icon: '⭐', description: 'Earn +10 stars, milestones & weekly chart', route: 'Parenting' },
        { id: 'expert_qa', title: 'Expert Support Q&A', icon: '👩‍⚕️', description: 'Ask child development specialists', route: 'Parenting' },
      ],
      unlockedModules: ['activities', 'doctor_chat', 'live'],
      status: 'active',
      tiers: [
        {
          id: 'parenting-full',
          name: 'Parenting Complete Programme',
          tagline: '11 Modules + Discipline & Mera Sitara Trackers',
          badge: 'OFFICIAL PLAN',
          duration: '12 Weeks + Ongoing',
          durationMonths: 12,
          originalPrice: 36000,
          calculatedPrice: 30000,
          discountPercent: 17,
          monthlyRate: '₹2,500/mo',
          highlightText: 'All 11 Modules + Santan Values + Discipline & Progress Trackers',
          features: [
            '11 Modules: Child Development, Child Care, Positive Parenting, Communication, Behaviour, Emotional, Health, Play, Confidence, Santan Values, Expert Support',
            'Tools: Discipline tracker & Colourful Progress tracker (Mera Sitara Stars)',
          ],
        },
      ],
      modules: [
        {
          title: '1. Understanding Child Development',
          description: 'Age-wise milestones and developmental needs (0–6 yrs).',
          items: ['Cognitive, physical & social stages', 'Age-appropriate expectations'],
        },
        {
          title: '2. Child Care',
          description: 'Daily nurturing routines, sleep hygiene & gentle care.',
          items: ['Morning & bedtime care rituals', 'Comfort & bonding habits'],
        },
        {
          title: '3. Positive Parenting',
          description: 'Love, attachment, warmth and responsive caregiving.',
          items: ['Muskaan Samvad (5-min daily bonding)', 'Connection before correction'],
        },
        {
          title: '4. Communication Skills',
          description: 'Active listening, storytelling and respectful talking.',
          items: ['Listening without interrupting', 'Encouraging expression'],
        },
        {
          title: '5. Managing Child Behaviour',
          description: 'Handling tantrums, anger, boundaries & screen time.',
          items: ['Calm boundary setting', 'Screen-free mealtime & routines'],
        },
        {
          title: '6. Emotional Development',
          description: 'Identifying, naming and regulating big emotions.',
          items: ['Emotion coaching', 'Calming breathing & reassurance'],
        },
        {
          title: '7. Health, Nutrition and Hygiene',
          description: 'Wholesome sattvic meals, sleep, hygiene and safety.',
          items: ['Balanced toddler & child nutrition', 'Daily hygiene habits'],
        },
        {
          title: '8. Learning Through Play',
          description: 'Sensory, creative and cognitive play activities.',
          items: ['Screen-free creative play', 'Curiosity & motor games'],
        },
        {
          title: '9. Building Confident Children',
          description: 'Independence, self-esteem and encouragement.',
          items: ['Mera Sitara positive reinforcement', 'Age-appropriate responsibility'],
        },
        {
          title: '10. Values for Children (Santan Values)',
          description: 'Daily gratitude, sanskars, kindness & astro parenting.',
          items: ['Evening moral stories', 'Gratitude & empathy rituals'],
        },
        {
          title: '11. Expert Support',
          description: 'Direct Q&A access to child development specialists.',
          items: ['Ask child psychologists & mentors', 'Personalized parenting guidance'],
        },
      ],
      deliverables: ['11 Parenting Modules', 'Discipline Tracker', 'Mera Sitara Progress Chart'],
      faculty: [{ name: 'Dr. Seema Sharma', role: 'Child Development Specialist', exp: '17+ Yrs' }],
      faqs: [],
    },
  ];

  const legacyDuplicateIds = new Set(['infant_care', 'consultations']);
  const currentPrograms = ProgramSchemesCollection.read().filter(
    (p) => !legacyDuplicateIds.has(p.id)
  );
  let syncedOfficial =
    currentPrograms.length !== ProgramSchemesCollection.read().length;
  for (const official of officialPrograms) {
    const idx = currentPrograms.findIndex((p) => p.id === official.id);
    if (idx === -1) {
      currentPrograms.push(official);
      syncedOfficial = true;
    } else if (
      !currentPrograms[idx].stage ||
      currentPrograms[idx].stage !== official.stage ||
      !currentPrograms[idx].tools ||
      currentPrograms[idx].tools.length === 0 ||
      !currentPrograms[idx].tiers ||
      currentPrograms[idx].tiers[0]?.id !== official.tiers[0]?.id ||
      (official.id === 'parenting' &&
        ((currentPrograms[idx].modules?.length || 0) < 11 || currentPrograms[idx].color === '#DB2777'))
    ) {
      currentPrograms[idx] = {
        ...currentPrograms[idx],
        ...official,
        experienceConfig: currentPrograms[idx].experienceConfig,
      };
      syncedOfficial = true;
    }
  }
  if (syncedOfficial) {
    ProgramSchemesCollection.write(currentPrograms);
  }

  // Ensure experienceConfig is populated for all existing programs
  const existingPrograms = ProgramSchemesCollection.read();
  let updatedAnyConfig = false;
  const defaultConfigsMap: Record<string, ICourseExperienceConfig> = {
    garbh_sanskar: {
      taglinePill: 'मैं से माँ तक की आनंदमयी यात्रा',
      themeColor: '#BE123C',
      themeBg: '#FFE4E6',
      timelineMode: 'pregnancy_months',
      timelineLabel: 'Pregnancy Month',
      totalTimelineUnits: 9,
      defaultUnit: 2,
      mentor: {
        name: 'Prof. Vipin Joshi',
        role: 'Vedic Garbh Sanskar Guru',
        classTitle: 'Miraculous Pregnancy',
        classSubtitle: '— By Prof. Vipin Joshi. —',
        badgeText: 'FREE',
        showBanner: true,
      },
      activityCard: {
        title: 'Garbh Sanskar',
        titleBig: 'Activities',
        subtitle: 'of this Month',
        actionLabel: 'Explore Daily Activities',
      },
      importanceCard: {
        titleSmall: 'Importance of',
        titleBig: 'SECOND MONTH',
        subtitle: 'in Pregnancy',
      },
      featureReelTitle: 'Garbh Sanskar Demo Features',
      reelItems: [
        { id: 1, title: '1. Jeevan Sutra (जीवन सूत्र)', subtitle: 'Daily morning inspiring life lessons & sacred positive thoughts for fetus development.', duration: '6:30 Mins (Vocal Guide)', imageKey: 'consultations' },
        { id: 2, title: '2. Garbh Music (432Hz Raagas)', subtitle: 'Scientifically tuned 432Hz Vedic classical soundwaves stimulating fetal brain neurons.', duration: '18:45 Mins (432Hz Audio)', imageKey: 'garbh_sanskar' },
        { id: 3, title: '3. Garbh Sutra (गर्भ सूत्र)', subtitle: 'Vedic guidelines & spiritual lifestyle discipline taught by Prof. Vipin Joshi.', duration: '10:15 Mins (Masterclass)', imageKey: 'mentor_prof' },
        { id: 4, title: '4. Garbh Samvad (गर्भ संवाद)', subtitle: 'Soul-to-soul womb conversation scripts strengthening the mother-child emotional bond.', duration: '12:00 Mins (Guided Samvad)', imageKey: 'garbhdhaan_sanskar' },
        { id: 5, title: '5. Vedic Mantra Vrushti (मंत्र वृष्टि)', subtitle: 'Potent Vedic chanting creating an aura of serenity, protection and spiritual energy.', duration: '14:20 Mins (Sacred Chants)', imageKey: 'bal_sanskar' },
      ],
      widgets: {
        showLiveSessions: true,
        showBrainupedia: true,
        showThoughtOfDay: true,
        showDietPlan: true,
        showAudioLibrary: true,
        showTools: true,
      },
    },
    beej_sanskar: {
      taglinePill: 'बीज शुद्धि से श्रेष्ठ संतान का निर्माण',
      themeColor: '#BE185D',
      themeBg: '#FCE7F3',
      timelineMode: 'phases',
      timelineLabel: 'Conception Phase',
      totalTimelineUnits: 3,
      defaultUnit: 1,
      mentor: {
        name: 'Dr. Radhika Sen',
        role: 'Ayurvedic Fertility Specialist',
        classTitle: 'Beej Shuddhi Protocol',
        classSubtitle: '— By Dr. Radhika Sen. —',
        badgeText: 'FREE',
        showBanner: true,
      },
      activityCard: {
        title: 'Beej Sanskar',
        titleBig: 'Protocols',
        subtitle: 'for Couples',
        actionLabel: 'Detox & Ojas Guidance',
      },
      importanceCard: {
        titleSmall: 'Importance of',
        titleBig: 'PRECONCEPTION DETOX',
        subtitle: 'in Natural Conception',
      },
      featureReelTitle: 'Beej Sanskar Masterclass Features',
      reelItems: [
        { id: 1, title: '1. Beej Shuddhi Vidhi', subtitle: 'Vedic body purification mantras and cellular detoxification routines for couples.', duration: '8:00 Mins (Daily Routine)', imageKey: 'beej_sanskar' },
        { id: 2, title: '2. Panchakarma Diet', subtitle: 'Ayurvedic sattvic nutritional diet plan enhancing ovum and sperm vitality.', duration: '12:15 Mins (Diet Guide)', imageKey: 'consultations' },
        { id: 3, title: '3. Swara & Prana Yoga', subtitle: 'Breath synchronization techniques balancing solar and lunar energy channels.', duration: '15:00 Mins (Yoga Session)', imageKey: 'mentor_prof' },
        { id: 4, title: '4. Beej Dhyan', subtitle: 'Conscious meditation to invite a noble, healthy, and highly elevated soul.', duration: '10:30 Mins (Meditation)', imageKey: 'garbhdhaan_sanskar' },
        { id: 5, title: '5. Vedic Mantra Jaap', subtitle: 'Vedic sacred chants to remove hereditary doshas and negative planetary impressions.', duration: '14:00 Mins (Sacred Chants)', imageKey: 'bal_sanskar' },
      ],
      widgets: {
        showLiveSessions: true,
        showBrainupedia: false,
        showThoughtOfDay: true,
        showDietPlan: true,
      },
    },
    garbhdhaan_sanskar: {
      taglinePill: 'शुभ मुहूर्त एवं दिव्य आत्मा का आह्वान',
      themeColor: '#3730A3',
      themeBg: '#E0E7FF',
      timelineMode: 'phases',
      timelineLabel: 'Planning Window',
      totalTimelineUnits: 6,
      defaultUnit: 1,
      mentor: {
        name: 'Acharya Shastri',
        role: 'Vedic Muhurat Astrologer',
        classTitle: 'Auspicious Muhurat & Conception',
        classSubtitle: '— By Acharya Shastri. —',
        badgeText: 'FREE',
        showBanner: true,
      },
      activityCard: {
        title: 'Garbhadhaan',
        titleBig: 'Rituals',
        subtitle: 'and Muhurats',
        actionLabel: 'Shubh Tithi Calendar',
      },
      importanceCard: {
        titleSmall: 'Importance of',
        titleBig: 'AUSPICIOUS TIMING',
        subtitle: 'in Planetary Alignment',
      },
      featureReelTitle: 'Garbhadhaan Key Ceremonies',
      reelItems: [
        { id: 1, title: '1. Rutu-Kaal Shuddhi', subtitle: 'Identifying optimal fertile cycles according to Ayurveda & planetary nakshatras.', duration: '9:00 Mins (Timing Guide)', imageKey: 'garbhdhaan_sanskar' },
        { id: 2, title: '2. Couple Mind Harmonization', subtitle: 'Synchronized meditation for emotional alignment and sacred connection.', duration: '14:30 Mins (Meditation)', imageKey: 'consultations' },
        { id: 3, title: '3. Ojas Booster Diet', subtitle: 'Ancient herbal formulations with Shatavari and Ashwagandha for vital essence.', duration: '11:00 Mins (Diet Guide)', imageKey: 'mentor_prof' },
        { id: 4, title: '4. Santan Gopal Jaap', subtitle: 'Powerful Vedic invocation for conceiving an intelligent, virtuous child.', duration: '21:00 Mins (Sacred Stotra)', imageKey: 'garbh_sanskar' },
        { id: 5, title: '5. Mental Serenity Sutra', subtitle: 'Stress reduction techniques preventing cortisol spikes during conception.', duration: '12:00 Mins (Relaxation)', imageKey: 'bal_sanskar' },
      ],
      widgets: {
        showLiveSessions: true,
        showBrainupedia: false,
        showThoughtOfDay: true,
        showDietPlan: false,
      },
    },
    bal_sanskar: {
      taglinePill: '०-२ वर्ष शिशु संस्कार एवं मस्तिष्क विकास',
      themeColor: '#0F766E',
      themeBg: '#CCFBF1',
      timelineMode: 'infant_months',
      timelineLabel: 'Newborn Milestone',
      totalTimelineUnits: 24,
      defaultUnit: 1,
      mentor: {
        name: 'Dr. Ananya Roy',
        role: 'Senior Pediatrician & Child Development',
        classTitle: 'Early Brain Stimulation (0-2 Yrs)',
        classSubtitle: '— By Dr. Ananya Roy. —',
        badgeText: 'FREE',
        showBanner: true,
      },
      activityCard: {
        title: 'Bal Sanskar',
        titleBig: 'Ceremonies',
        subtitle: 'for Newborn',
        actionLabel: 'Namkaran & Annaprashan',
      },
      importanceCard: {
        titleSmall: 'Importance of',
        titleBig: 'FIRST 1000 DAYS',
        subtitle: 'in Cognitive Growth',
      },
      featureReelTitle: 'Bal Sanskar Infant Routines',
      reelItems: [
        { id: 1, title: '1. Suvarnaprashan Samskara', subtitle: 'Traditional Ayurvedic gold-infused Rasayana protocol boosting newborn immunity and IQ.', duration: '7:30 Mins (Vidhi Guide)', imageKey: 'bal_sanskar' },
        { id: 2, title: '2. Shishu Lullabies (432Hz)', subtitle: 'Soothing Vedic lullabies and gentle soundscapes for deep infant sleep.', duration: '15:00 Mins (432Hz Audio)', imageKey: 'garbh_sanskar' },
        { id: 3, title: '3. Sensory High-Contrast Cards', subtitle: 'Visual cognitive stimulation cards activating early optic nerve pathways.', duration: '10:00 Mins (Flashcards)', imageKey: 'consultations' },
        { id: 4, title: '4. Panchatantra Audio Tale', subtitle: 'Moral story narration embedding virtue, courage, and linguistic aptitude.', duration: '8:45 Mins (Audio Story)', imageKey: 'mentor_prof' },
        { id: 5, title: '5. Baby Motor Skills & Play', subtitle: 'Guided tummy time, reflex coordination and joyful movement milestones.', duration: '12:00 Mins (Activity Video)', imageKey: 'garbhdhaan_sanskar' },
      ],
      widgets: {
        showLiveSessions: true,
        showBrainupedia: true,
        showThoughtOfDay: true,
        showDietPlan: true,
        showAudioLibrary: true,
        showTools: true,
      },
    },
    infant_care: {
      taglinePill: 'प्रसूता स्वास्थ्य एवं नवजात शिशु सुरक्षा',
      themeColor: '#B45309',
      themeBg: '#FEF3C7',
      timelineMode: 'infant_months',
      timelineLabel: 'Postpartum Week',
      totalTimelineUnits: 24,
      defaultUnit: 1,
      mentor: {
        name: 'Sister Mary & Dr. Radhika',
        role: 'Certified Lactation & Postpartum Coach',
        classTitle: 'Postpartum Healing & Lactation',
        classSubtitle: '— Lactation & Recovery Coach —',
        badgeText: 'FREE',
        showBanner: true,
      },
      activityCard: {
        title: 'Mother & Infant',
        titleBig: 'Care Routine',
        subtitle: 'Postpartum Guidance',
        actionLabel: 'Abhyanga & Lactation',
      },
      importanceCard: {
        titleSmall: 'Importance of',
        titleBig: '40 DAYS REST (JAAPA)',
        subtitle: 'in Mother Healing',
      },
      featureReelTitle: 'Postpartum Recovery & Infant Care',
      reelItems: [
        { id: 1, title: '1. Abhyanga Massage Guide', subtitle: 'Step-by-step Ayurvedic infant massage routine with warm herbal oil.', duration: '12:00 Mins (Video Routine)', imageKey: 'infant_care' },
        { id: 2, title: '2. Colic & Burp Relief', subtitle: 'Proven gentle techniques to relieve infant gastric distress and colic crying.', duration: '9:30 Mins (Care Guide)', imageKey: 'baby_cute' },
        { id: 3, title: '3. Baby Sleep Training', subtitle: 'Circadian rhythm establishment helping infants sleep calmly through the night.', duration: '14:00 Mins (Audio Guide)', imageKey: 'consultations' },
        { id: 4, title: '4. Postpartum Lactation Diet', subtitle: 'Nutrient-rich post-partum diet increasing milk flow and maternal strength.', duration: '10:15 Mins (Diet Routine)', imageKey: 'garbhdhaan_sanskar' },
        { id: 5, title: '5. Gentle Hygiene & Bath', subtitle: 'Natural herbal bath and diaper rash prevention tips from pediatricians.', duration: '7:50 Mins (Care Guide)', imageKey: 'garbh_sanskar' },
      ],
      widgets: {
        showLiveSessions: true,
        showBrainupedia: false,
        showThoughtOfDay: true,
        showDietPlan: true,
      },
    },
    consultations: {
      taglinePill: 'विशेषज्ञ चिकित्सकों व आचार्यों से १-ऑन-१ परामर्श',
      themeColor: '#6B21A8',
      themeBg: '#F3E8FF',
      timelineMode: 'sessions',
      timelineLabel: 'Care Session',
      totalTimelineUnits: 3,
      defaultUnit: 1,
      mentor: {
        name: 'Chief Astrologer & OB-GYN Team',
        role: 'Super-Specialist Panel',
        classTitle: 'Personalized Kundli & Medical Consultation',
        classSubtitle: '— Private Confidential Session —',
        badgeText: 'EXCLUSIVE',
        showBanner: true,
      },
      activityCard: {
        title: 'Astrology & Medical',
        titleBig: 'Consultation',
        subtitle: '1-on-1 Video Call',
        actionLabel: 'Book Your Slot',
      },
      importanceCard: {
        titleSmall: 'Importance of',
        titleBig: 'JANMA KUNDLI',
        subtitle: 'in Planetary Harmony',
      },
      featureReelTitle: 'Specialist Consultation Showcase',
      reelItems: [
        { id: 1, title: '1. Janma Kundali Analysis', subtitle: 'In-depth analysis of child planetary positions and auspicious yogas.', duration: '25:00 Mins (Consultation)', imageKey: 'consultations' },
        { id: 2, title: '2. Nakshatra Sanskar', subtitle: 'Identifying primary birth constellation and protective gemstones / deities.', duration: '15:30 Mins (Guidance)', imageKey: 'garbhdhaan_sanskar' },
        { id: 3, title: '3. Graha Shanti Vidhi', subtitle: 'Vedic pacification remedies to eliminate planetary afflictions.', duration: '18:00 Mins (Vedic Ritual)', imageKey: 'mentor_prof' },
        { id: 4, title: '4. Ishta Devata Puja', subtitle: 'Establishing family guardian deity worship for lifetime protection.', duration: '12:45 Mins (Spiritual Puja)', imageKey: 'garbh_sanskar' },
        { id: 5, title: '5. Auspicious Naming Sanskar', subtitle: 'Auspicious first-letter syllable selection based on Nakshatra Charana.', duration: '10:00 Mins (Naming Guide)', imageKey: 'bal_sanskar' },
      ],
      widgets: {
        showLiveSessions: false,
        showBrainupedia: false,
        showThoughtOfDay: true,
        showDietPlan: false,
      },
    },
  };

  const defaultCardHighlights: Record<string, string[]> = {
    garbh_sanskar: ['Positive Pregnancy', 'Safe Delivery', 'Great Child'],
    garbhsanskar: ['Positive Pregnancy', 'Safe Delivery', 'Great Child'],
    beej_sanskar: ['Fertility Detox', 'Egg & Sperm Vitality'],
    garbhdhaan_sanskar: ['Baby Planning', 'Natural Conception'],
    garbhadhaan: ['Baby Planning', 'Natural Conception'],
    bal_sanskar: ['Sanskar for Newborn', '0-2 Yrs Brain Care'],
    balsanskar: ['Sanskar for Newborn', '0-2 Yrs Brain Care'],
    infant_care: ['Lactation Coaching', 'Postpartum Recovery'],
    consultations: ['Astrological Guidance', 'Unparalleled Peace'],
    bhavitavyam: ['Astrological Guidance', 'Unparalleled Peace'],
  };

  existingPrograms.forEach((p) => {
    if (defaultConfigsMap[p.id]) {
      const def = defaultConfigsMap[p.id];
      if (!p.experienceConfig) {
        p.experienceConfig = def;
        updatedAnyConfig = true;
      } else {
        if (!p.experienceConfig.reelItems || p.experienceConfig.reelItems.length === 0) {
          p.experienceConfig.reelItems = def.reelItems;
          updatedAnyConfig = true;
        }
        if (!p.experienceConfig.featureReelTitle && def.featureReelTitle) {
          p.experienceConfig.featureReelTitle = def.featureReelTitle;
          updatedAnyConfig = true;
        }
        if (!p.experienceConfig.activityCard && def.activityCard) {
          p.experienceConfig.activityCard = def.activityCard;
          updatedAnyConfig = true;
        }
      }
    }
    if (!p.cardHighlights || p.cardHighlights.length === 0 || (p.cardHighlights[0] && p.cardHighlights[0].length > 35)) {
      if (defaultCardHighlights[p.id]) {
        p.cardHighlights = defaultCardHighlights[p.id];
        updatedAnyConfig = true;
      }
    }
  });

  if (updatedAnyConfig) {
    ProgramSchemesCollection.write(existingPrograms);
  }

  // Seed default coupons if empty
  if (CouponsCollection.read().length === 0) {
    CouponsCollection.write([
      {
        id: 'coup_vedic20',
        code: 'VEDIC20',
        discountType: 'percentage',
        discountValue: 20,
        minOrderValue: 999,
        maxDiscountCap: 1000,
        expiresAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(),
        usageLimit: 500,
        usedCount: 42,
        status: 'active',
        description: '20% Off on all Garbh Sanskar Complete Plans',
      },
      {
        id: 'coup_welcome500',
        code: 'WELCOME500',
        discountType: 'flat',
        discountValue: 500,
        minOrderValue: 1999,
        expiresAt: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString(),
        usageLimit: 1000,
        usedCount: 156,
        status: 'active',
        description: 'Flat ₹500 discount for new expecting mothers',
      },
      {
        id: 'coup_festive30',
        code: 'AUSTRO30',
        discountType: 'percentage',
        discountValue: 30,
        minOrderValue: 2499,
        maxDiscountCap: 1500,
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        usageLimit: 200,
        usedCount: 88,
        status: 'active',
        description: 'Special 30% Festive Discount on Beej Sanskar & Garbh Sanskar',
      },
    ]);
  }

  // Seed default live classes if empty
  if (LiveClassesCollection.read().length === 0) {
    LiveClassesCollection.write([
      {
        id: 'live_kc_101',
        programId: 'garbh_sanskar',
        title: 'Garbh Samvad & Fetal Brain Stimulation with Raagas',
        hindiTitle: 'गर्भ संवाद एवं शास्त्रीय रागों द्वारा शिशु मस्तिष्क विकास',
        instructor: 'Dr. Anita Joshi',
        doctorName: 'Dr. Anita Joshi',
        credentials: 'MD (Ayurveda Gynaecology), Certified Fetal Psychologist',
        institution: 'Vedic Maternity & Neuro-Fetal Research Institute',
        dateTime: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
        scheduledAt: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
        durationMinutes: 45,
        joinUrl: 'https://zoom.us/j/9109121342?pwd=KC_VEDIC_SANSCAR',
        zoomLink: 'https://zoom.us/j/9109121342?pwd=KC_VEDIC_SANSCAR',
        status: 'live_today',
        trimester: 'Trimester 2 & 3',
        category: 'brain_stimulation',
        categoryLabel: 'Brain Stimulation & Raagas 🧠',
        overview: 'Discover how specific 432Hz sound vibrations, parents loving speech patterns, and rhythmic Vedic mantras physically accelerate neural dendritic connections in the fetal auditory cortex.',
        learningPoints: [
          'How baby hears and processes father vs mother voice pitch',
          '432Hz Raag Yaman and Raag Bilawal neuro-stimulatory protocol',
          'Overcoming maternal cortisol to protect baby limbic system',
          'Interactive live womb-bonding dialogue exercise',
        ],
        attendeesCount: 582,
        registeredCount: 582,
        maxCapacity: 1000,
        isFreePreview: true,
      },
      {
        id: 'live_kc_102',
        programId: 'garbh_sanskar',
        title: 'Easy Natural Birth & Pelvic Opening Yoga (Sukha Prasava)',
        hindiTitle: 'सुख प्रसव योग व पेल्विक लचीलापन कार्यशाला',
        instructor: 'Dr. Meenakshi Sharma',
        doctorName: 'Dr. Meenakshi Sharma',
        credentials: 'MS (Obs & Gynae), Prenatal Yoga Guru',
        institution: 'Apollo Maternity & Garbh Sanskar Center',
        dateTime: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
        scheduledAt: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
        durationMinutes: 60,
        joinUrl: 'https://zoom.us/j/9109121343?pwd=KC_VEDIC_SANSCAR',
        zoomLink: 'https://zoom.us/j/9109121343?pwd=KC_VEDIC_SANSCAR',
        status: 'upcoming',
        trimester: 'Trimester 2 & 3',
        category: 'safe_delivery',
        categoryLabel: 'Safe Delivery & Yoga 🧘‍♀️',
        overview: 'Learn proven physiological movement sequences, gentle pelvic floor strengthening, and butterfly stretches designed to ease baby down into the optimal anterior birth position.',
        learningPoints: [
          'Bhadrasana and pelvic tilt postures for labor readiness',
          'Breathing techniques (Apana Vayu Pranayama) during contractions',
          'Perineal massage and natural labor pain management',
          'Live posture correction and pelvic alignment',
        ],
        attendeesCount: 420,
        registeredCount: 420,
        maxCapacity: 1000,
        isFreePreview: false,
      },
      {
        id: 'live_kc_103',
        programId: 'beej_sanskar',
        title: 'Ayurvedic Trimester Diet: Iron & Calcium Without Constipation',
        hindiTitle: 'माह-अनुसार आयुर्वेदिक सात्विक आहार एवं पोषण',
        instructor: 'Dr. Vasant Lad & Dt. Neha Gupta',
        doctorName: 'Dr. Vasant Lad & Dt. Neha Gupta',
        credentials: 'BAMS, MD (Ayurveda Nutrition & Dietetics)',
        institution: 'National Institute of Ayurvedic Sciences',
        dateTime: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
        scheduledAt: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
        durationMinutes: 60,
        joinUrl: 'https://zoom.us/j/9109121344?pwd=KC_VEDIC_SANSCAR',
        zoomLink: 'https://zoom.us/j/9109121344?pwd=KC_VEDIC_SANSCAR',
        status: 'upcoming',
        trimester: 'All Trimesters',
        category: 'nutrition',
        categoryLabel: 'Ayurvedic Nutrition 🥗',
        overview: 'Master satvik pregnancy eating principles: natural food sources of iron, calcium, and DHA that absorb smoothly without triggering heartburn or sluggish digestion.',
        learningPoints: [
          'Superfoods for fetal bone density and maternal hemoglobin',
          'Munakka and anjeer water for smooth bowel motility',
          'Debunking ghee myths: how much healthy fat baby really needs',
          'Personalized trimester meal timetable guide',
        ],
        attendeesCount: 390,
        registeredCount: 390,
        maxCapacity: 1000,
        isFreePreview: false,
      },
    ]);
  }

  // Seed default recorded classes if empty
  if (RecordedClassesCollection.read().length === 0) {
    RecordedClassesCollection.write([
      {
        id: 'rec_kc_201',
        programId: 'garbh_sanskar',
        title: 'Spiritual Preparation for Normal Gentle Birth',
        hindiTitle: 'सुखद व निर्भय प्रसव की आध्यात्मिक तैयारी',
        doctorName: 'Dr. Sunita Sharma, MD (Gynae)',
        instructor: 'Dr. Sunita Sharma, MD (Gynae)',
        duration: '48 mins',
        durationSeconds: 2880,
        category: 'safe_delivery',
        categoryLabel: 'Safe Delivery 🧘‍♀️',
        trimester: 'Trimester 3',
        viewsCount: '12.4k views',
        viewsNumeric: 12400,
        notesAvailable: true,
        notesUrl: 'https://cdn.astrobaby.app/notes/gentle-birth-prep.pdf',
        thumbnail: 'https://images.unsplash.com/photo-1544717305-2782549b5136?w=600',
        videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
        summary: 'A transformative clinical masterclass on removing maternal fear and birth anxiety through ancient Garbha Upanishad meditation and focused pelvic relaxation.',
        takeaways: [
          'The fear-tension-pain cycle and how to dissolve it',
          'Sacred affirmations for the labor room',
          'Birthing partner guidance: how fathers support active labor',
        ],
        isFreePreview: true,
        status: 'published',
      },
      {
        id: 'rec_kc_202',
        programId: 'garbh_sanskar',
        title: 'Overcoming Pregnancy Anxiety with Pranayama & Mantras',
        hindiTitle: 'प्राणायाम व मंत्रोच्चार द्वारा गर्भावस्था का तनाव मुक्ति',
        doctorName: 'Yogacharya Rajeshwar & Dr. Anita Joshi',
        instructor: 'Yogacharya Rajeshwar & Dr. Anita Joshi',
        duration: '42 mins',
        durationSeconds: 2520,
        category: 'mantras',
        categoryLabel: 'Spiritual Mantras 🕉️',
        trimester: 'All Trimesters',
        viewsCount: '18.9k views',
        viewsNumeric: 18900,
        notesAvailable: true,
        notesUrl: 'https://cdn.astrobaby.app/notes/pranayama-mantras.pdf',
        thumbnail: 'https://images.unsplash.com/photo-1518611012118-696072aa579a?w=600',
        videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
        summary: 'Learn specific safe prenatal breathing rhythms (Anulom Vilom and Bhramari) that increase oxygen saturation to the placenta by up to 20%.',
        takeaways: [
          'Safe vs unsafe breathing exercises in pregnancy',
          'Santan Gopal Stotra recitation pronunciation guide',
          'Daily 15-minute mental peace protocol',
        ],
        isFreePreview: false,
        status: 'published',
      },
      {
        id: 'rec_kc_203',
        programId: 'garbh_sanskar',
        title: 'Fetal Memory & Womb Education (Abhimanyu Principle)',
        hindiTitle: 'गर्भस्थ शिशु की स्मरण शक्ति व संस्कार (अभिमन्यु सिद्धांत)',
        doctorName: 'Prof. Vipin Joshi',
        instructor: 'Prof. Vipin Joshi',
        duration: '54 mins',
        durationSeconds: 3240,
        category: 'brain_stimulation',
        categoryLabel: 'Brain Stimulation 🧠',
        trimester: 'Trimester 2',
        viewsCount: '24.1k views',
        viewsNumeric: 24100,
        notesAvailable: true,
        notesUrl: 'https://cdn.astrobaby.app/notes/fetal-memory-abhimanyu.pdf',
        thumbnail: 'https://images.unsplash.com/photo-1516627145497-ae6968895b74?w=600',
        videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
        summary: 'Exploring the biological and historical proof of intrauterine learning, highlighting how mothers daily reading and moral contemplation shape baby subconscious instincts.',
        takeaways: [
          'When fetal sensory organs connect to cerebral memory banks',
          'Reading stories with moral values to the bump',
          'How maternal serenity fosters high EQ in infants',
        ],
        isFreePreview: false,
        status: 'published',
      },
      {
        id: 'rec_beej_204',
        programId: 'beej_sanskar',
        title: 'Beej Shuddhi: 90-Day Egg & Sperm Vitality Protocol',
        hindiTitle: 'बीज शुद्धि: ९० दिवसीय प्रजनन स्वास्थ्य विज्ञान',
        doctorName: 'Acharya Vidyadhar & Dr. Pooja Deshmukh',
        instructor: 'Acharya Vidyadhar',
        duration: '51 mins',
        durationSeconds: 3060,
        category: 'fertility',
        categoryLabel: 'Fertility & Detox 🌱',
        trimester: 'Preconception',
        viewsCount: '9.6k views',
        viewsNumeric: 9600,
        notesAvailable: true,
        notesUrl: 'https://cdn.astrobaby.app/notes/beej-shuddhi-protocol.pdf',
        thumbnail: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=600',
        videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
        summary: 'A step-by-step clinical Ayurveda workshop for couples preparing for healthy conception through cellular detox, circadian rhythm reset, and micronutrients.',
        takeaways: [
          '90-day follicular and spermatogenesis nourishment timeline',
          'Herbal formulations & satvik kitchen swaps for hormonal balance',
          'Stress reduction rituals for couples trying to conceive',
        ],
        isFreePreview: true,
        status: 'published',
      },
      {
        id: 'rec_bal_205',
        programId: 'bal_sanskar',
        title: 'Abhyanga Baby Massage & Infant Neuro-Motor Milestones',
        hindiTitle: 'शिशु अभ्यंग मालिश एवं मस्तिष्क विकास',
        doctorName: 'Dr. Kavita Rao (MD Pediatrics)',
        instructor: 'Dr. Kavita Rao',
        duration: '36 mins',
        durationSeconds: 2160,
        category: 'infant_care',
        categoryLabel: 'Infant Development 👶',
        trimester: '0-12 Months',
        viewsCount: '15.2k views',
        viewsNumeric: 15200,
        notesAvailable: true,
        notesUrl: 'https://cdn.astrobaby.app/notes/abhyanga-massage-guide.pdf',
        thumbnail: 'https://images.unsplash.com/photo-1555252333-9f8e92e65df9?w=600',
        videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
        summary: 'Demonstrates safe Ayurvedic warm-oil massage strokes that strengthen newborn bone density, calm colic, and improve deep sleep cycles.',
        takeaways: [
          'Choosing cold-pressed sesame vs coconut oil by season',
          'Tummy-time and sensory stimulation games for months 0-6',
          'Warning signs and milestone red flags for parents',
        ],
        isFreePreview: false,
        status: 'published',
      },
    ]);
  }

  // Seed default course lessons if empty
  if (CourseLessonsCollection.read().length === 0) {
    CourseLessonsCollection.write([
      {
        id: 'les_gs_01',
        programId: 'garbh_sanskar',
        moduleTitle: 'Module 1: Foundation of Vedic Garbh Sanskar',
        moduleOrder: 1,
        lessonTitle: 'Science & Spirituality of Womb Conditioning',
        order: 1,
        description: 'Understand how maternal emotions, nutrition, and sound vibrations influence fetal neuroplasticity.',
        contentType: 'video',
        duration: '18 mins',
        durationSeconds: 1080,
        contentUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
        thumbnail: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=600',
        notesUrl: 'https://cdn.astrobaby.app/notes/gs-mod1-les1.pdf',
        trimester: 'All Trimesters',
        isFreePreview: true,
        status: 'published',
      },
      {
        id: 'les_gs_02',
        programId: 'garbh_sanskar',
        moduleTitle: 'Module 1: Foundation of Vedic Garbh Sanskar',
        moduleOrder: 1,
        lessonTitle: 'Morning Garbh Prarthana & Sankalpa Audio',
        order: 2,
        description: 'Guided 12-minute Sanskrit & Hindi morning affirmation audio for serene womb connection.',
        contentType: 'audio',
        duration: '12 mins',
        durationSeconds: 720,
        contentUrl: 'https://cdn.astrobaby.app/audio/morning-garbh-prarthana.mp3',
        trimester: 'All Trimesters',
        isFreePreview: true,
        status: 'published',
      },
      {
        id: 'les_gs_03',
        programId: 'garbh_sanskar',
        moduleTitle: 'Module 2: Fetal Brain & Sensory Stimulation',
        moduleOrder: 2,
        lessonTitle: '432Hz Raag Yaman & Auditory Cortex Activation',
        order: 1,
        description: 'Evening classical raaga therapy calibrated for trimester 2 & 3 fetal auditory development.',
        contentType: 'audio',
        duration: '22 mins',
        durationSeconds: 1320,
        contentUrl: 'https://cdn.astrobaby.app/audio/raag-yaman-432hz.mp3',
        trimester: 'Trimester 2 & 3',
        isFreePreview: false,
        status: 'published',
      },
      {
        id: 'les_gs_04',
        programId: 'garbh_sanskar',
        moduleTitle: 'Module 2: Fetal Brain & Sensory Stimulation',
        moduleOrder: 2,
        lessonTitle: 'Trimester-Wise Satvik Nutrition Handbook (PDF)',
        order: 2,
        description: 'Downloadable meal charts, iron/calcium combinations, and Ayurvedic herbal drinks by month.',
        contentType: 'pdf',
        duration: '10 mins read',
        durationSeconds: 600,
        contentUrl: 'https://cdn.astrobaby.app/notes/trimester-nutrition-handbook.pdf',
        trimester: 'All Trimesters',
        isFreePreview: false,
        status: 'published',
      },
      {
        id: 'les_gs_05',
        programId: 'garbh_sanskar',
        moduleTitle: 'Module 3: Safe Labor & Sukha Prasava',
        moduleOrder: 3,
        lessonTitle: 'Prenatal Pelvic Opening Yoga Sequence',
        order: 1,
        description: 'Doctor-approved yoga postures for optimal fetal positioning and smoother normal delivery.',
        contentType: 'video',
        duration: '25 mins',
        durationSeconds: 1500,
        contentUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
        thumbnail: 'https://images.unsplash.com/photo-1518611012118-696072aa579a?w=600',
        trimester: 'Trimester 3',
        isFreePreview: false,
        status: 'published',
      },
      {
        id: 'les_beej_01',
        programId: 'beej_sanskar',
        moduleTitle: 'Module 1: Beej Shuddhi Detox',
        moduleOrder: 1,
        lessonTitle: 'Preconception Cellular Cleansing & Agni Balance',
        order: 1,
        description: 'Foundational couple lifestyle reset to optimize egg and sperm vitality over 90 days.',
        contentType: 'video',
        duration: '20 mins',
        durationSeconds: 1200,
        contentUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
        trimester: 'Preconception',
        isFreePreview: true,
        status: 'published',
      },
      {
        id: 'les_bal_01',
        programId: 'bal_sanskar',
        moduleTitle: 'Module 1: Sacred Newborn Ceremonies',
        moduleOrder: 1,
        lessonTitle: 'Namkaran & Annaprashan Sanskar Vidhi Guide',
        order: 1,
        description: 'Authentic step-by-step Vedic ritual checklist, mantras, and auspicious timing guidelines.',
        contentType: 'pdf',
        duration: '15 mins read',
        durationSeconds: 900,
        contentUrl: 'https://cdn.astrobaby.app/notes/bal-sanskar-ceremonies.pdf',
        trimester: '0-12 Months',
        isFreePreview: true,
        status: 'published',
      },
    ]);
  }

  // Seed default physical kit dispatches if empty
  if (KitDispatchesCollection.read().length === 0) {
    KitDispatchesCollection.write([
      {
        id: 'dispatch_101',
        orderId: 'order_TouAiyghT5AUp0',
        phone: '9366128220',
        userName: 'Astro Parent',
        kitName: 'Vedic Garbh Samvad Kit + Organic Saffron & Herb Pack',
        shippingAddress: 'Flat 402, Lotus Tower, Indiranagar, Bengaluru, 560038',
        courier: 'BlueDart Express',
        trackingNumber: 'BD982736412IN',
        status: 'out_for_delivery',
        updatedAt: new Date().toISOString(),
      },
    ]);
  }

  // Seed default support tickets if empty
  if (SupportTicketsCollection.read().length === 0) {
    SupportTicketsCollection.write([
      {
        _id: 'ticket_demo_01',
        userId: 'usr_demo_01',
        userPhone: '9366128220',
        userName: 'Astro Parent',
        category: 'payment',
        subject: 'Clarification regarding Utkarsh Scheme EMI Schedule',
        status: 'open',
        priority: 'high',
        messages: [
          {
            id: 'msg_demo_01',
            sender: 'user',
            senderName: 'Astro Parent',
            text: 'Hi Team, I completed my first installment for Utkarsh Garbh Sanskar. When is the next EMI due?',
            createdAt: new Date().toISOString(),
          },
        ],
        assignedAdmin: null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ]);
  }

  // Seed default daily activities if empty
  if (DailyActivitiesCollection.read().length === 0) {
    DailyActivitiesCollection.write([
      {
        id: 'act_m4_d1',
        month: 4,
        day: 1,
        mantraTitle: 'Pratah Smaran & Gayatri Shloka (ॐ भूर्भुवः स्वः)',
        mantraText: 'ॐ भूर्भुवः स्वः तत्सवितुर्वरेण्यं भर्गो देवस्य धीमहि धियो यो नः प्रचोदयात्॥',
        mantraAudioUrl: 'https://cdn.pixabay.com/download/audio/2022/05/16/audio_c89013e896.mp3',
        samvadTopic: 'Welcoming Baby to a Peaceful Home (स्नेह संवाद)',
        samvadAudioUrl: 'https://cdn.pixabay.com/download/audio/2022/03/15/audio_2492161f52.mp3',
        gameType: 'Vedic Memory Match',
        gameTitle: 'Lotus & Sacred Geometry Concentration Challenge',
        yogaPose: 'Marjaryasana (Cat-Cow Pose) for Spine Flexibility',
        yogaVideoUrl: 'https://www.youtube.com/watch?v=sample1',
        dietTip: 'Soaked almonds (5) + saffron lukewarm organic cow milk.',
        bedtimeRaaga: 'Raag Yaman in 432Hz (Pure Flute for Deep Sleep)',
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'act_m4_d2',
        month: 4,
        day: 2,
        mantraTitle: 'Santan Gopal Stotra for Divine Radiance',
        mantraText: 'देवकीसुत गोविन्द वासुदेव जगत्पते। देहि मे तनयं कृष्ण त्वामहं शरणं गतः॥',
        mantraAudioUrl: 'https://cdn.pixabay.com/download/audio/2022/05/16/audio_c89013e896.mp3',
        samvadTopic: 'Father’s Touch & Gentle Womb Greeting (पिता का संवाद)',
        samvadAudioUrl: 'https://cdn.pixabay.com/download/audio/2022/03/15/audio_2492161f52.mp3',
        gameType: 'Math & Logic Riddle',
        gameTitle: 'Visual Pattern Sequence & Memory Card Boost',
        yogaPose: 'Baddha Konasana (Butterfly Pose) for Pelvic Circulation',
        yogaVideoUrl: 'https://www.youtube.com/watch?v=sample2',
        dietTip: 'Fresh coconut water + handful of soaked walnuts for brain DHA.',
        bedtimeRaaga: 'Raag Bhairav Instrumental (Calming Brainwaves)',
        updatedAt: new Date().toISOString(),
      },
    ]);
  }

  // Seed default daily care notes if empty
  if (DailyCareNotesCollection.read().length === 0) {
    DailyCareNotesCollection.write([
      {
        id: 'care_m4_d1',
        month: 4,
        day: 1,
        dos: '• Sleep in left-lateral (left side) position for optimal uterine blood flow.\n• Drink 2.5 to 3 liters of lukewarm water throughout the day.\n• Chant or listen to soothing Raag Yaman for 15 minutes before sleep.\n• Wear comfortable, breathable loose cotton clothing.',
        donts: '• Do NOT skip meals or stay hungry for more than 3 hours.\n• Avoid sleeping completely flat on your back (supine position).\n• Strictly avoid unpasteurized cheeses, raw papaya, and excessive caffeine.\n• Avoid stressful debates, loud negative news, and violent television.',
        fatherDuties: '• Sit beside your wife at 8:00 PM and read the Garbh Samvad script aloud to baby.\n• Offer a gentle 10-minute warm sesame oil foot massage to relieve swelling.\n• Ensure her water bottle is always replenished beside her bedside.\n• Accompany her on a calm, conversational 20-minute evening walk in fresh air.',
        medicalAdvice: '• Fetal movement (quickening) becomes noticeable in Month 4-5. Log all baby flutters.\n• Normal blood pressure range: 110/70 to 120/80 mmHg.\n• If experiencing persistent severe headaches or sudden ankle swelling, immediately alert doctor.',
        hydrationLiters: 2.8,
        updatedAt: new Date().toISOString(),
      },
    ]);
  }

  // Seed default delivered babies if empty
  if (DeliveredBabiesCollection.read().length === 0) {
    DeliveredBabiesCollection.write([
      {
        id: 'baby_1',
        babyName: 'Baby Anay',
        parentsName: 'Priyanka & Saurabh Patil',
        city: 'Mumbai, Maharashtra',
        imageUrl: 'https://images.unsplash.com/photo-1544126592-807ade215a0c?auto=format&fit=crop&w=600&q=80',
        deliveryDate: 'Delivered 12 Oct 2026',
        deliveryType: 'Normal Delivery',
        weight: '3.3 kg',
        gender: 'boy',
        testimonial: 'Practicing Garbh Samvad & daily Raga meditation kept our pregnancy calm and joyful. Blessed with a serene baby boy!',
        likesCount: 1420,
        order: 1,
        createdAt: new Date().toISOString(),
      },
      {
        id: 'baby_2',
        babyName: 'Baby Myra',
        parentsName: 'Sunita & Deepak Sharma',
        city: 'Jaipur, Rajasthan',
        imageUrl: 'https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=600&q=80',
        deliveryDate: 'Delivered 28 Sep 2026',
        deliveryType: 'Normal Delivery',
        weight: '3.1 kg',
        gender: 'girl',
        testimonial: 'The doctor guidance and Vedic mantras gave us immense confidence throughout our 9 months journey.',
        likesCount: 980,
        order: 2,
        createdAt: new Date().toISOString(),
      },
      {
        id: 'baby_3',
        babyName: 'Baby Kabir',
        parentsName: 'Neha & Ankit Gupta',
        city: 'Delhi NCR',
        imageUrl: 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&w=600&q=80',
        deliveryDate: 'Delivered 05 Nov 2026',
        deliveryType: 'Normal Delivery',
        weight: '3.4 kg',
        gender: 'boy',
        testimonial: 'AstroBaby activities became our sacred evening ritual. Our baby responds to the Krishna flute lullabies naturally!',
        likesCount: 1150,
        order: 3,
        createdAt: new Date().toISOString(),
      },
      {
        id: 'baby_4',
        babyName: 'Baby Shanaya',
        parentsName: 'Pooja & Rohan Verma',
        city: 'Bengaluru, Karnataka',
        imageUrl: 'https://images.unsplash.com/photo-1555252333-9f8e92e65df9?auto=format&fit=crop&w=600&q=80',
        deliveryDate: 'Delivered 18 Oct 2026',
        deliveryType: 'Normal Delivery',
        weight: '3.2 kg',
        gender: 'girl',
        testimonial: 'A completely healthy normal delivery! The daily breathing exercises and positive visualization were life changers.',
        likesCount: 1240,
        order: 4,
        createdAt: new Date().toISOString(),
      },
      {
        id: 'baby_5',
        babyName: 'Baby Advik',
        parentsName: 'Ritu & Manan Mehta',
        city: 'Ahmedabad, Gujarat',
        imageUrl: 'https://images.unsplash.com/photo-1502086223501-7ea6ecd79368?auto=format&fit=crop&w=600&q=80',
        deliveryDate: 'Delivered 01 Nov 2026',
        deliveryType: 'Normal Delivery',
        weight: '3.5 kg',
        gender: 'boy',
        testimonial: 'Truly India’s most authentic Garbh Sanskar program. Every mother should experience this divine blessing.',
        likesCount: 1330,
        order: 5,
        createdAt: new Date().toISOString(),
      },
    ]);
  }
};

// Execute seed on file load
seedDefaultPrograms();

// ACID Transaction Engine with Isolation Mutex and Rollback Guarantees
let transactionMutex = Promise.resolve();

export async function executeAcidTransaction<T>(
  operationName: string,
  fn: () => Promise<T>
): Promise<T> {
  let release: () => void;
  const nextInQueue = new Promise<void>(resolve => {
    release = resolve;
  });
  const currentLock = transactionMutex;
  transactionMutex = currentLock.then(() => nextInQueue);

  await currentLock;

  console.log(`[ACID Transaction: START] ${operationName}`);

  // 1. Take snapshot of all collection files for rollback durability
  const collections = [UserJourneysCollection, SubscriptionsCollection, PaymentsCollection];
  const snapshots = new Map<string, string>();
  for (const col of collections) {
    if (fs.existsSync(col.filePath)) {
      snapshots.set(col.filePath, fs.readFileSync(col.filePath, 'utf-8'));
    }
  }

  try {
    const result = await fn();
    console.log(`[ACID Transaction: COMMIT] ${operationName} committed successfully.`);
    return result;
  } catch (err) {
    console.error(`[ACID Transaction: ROLLBACK] ${operationName} failed. Rolling back changes!`, err);
    // Rollback every collection from snapshot
    for (const [filePath, content] of snapshots.entries()) {
      try {
        fs.writeFileSync(filePath, content, 'utf-8');
        const col = collections.find((c) => c.filePath === filePath);
        if (col) {
          col.write(JSON.parse(content || '[]'));
        }
      } catch (rollbackErr) {
        console.error(`Fatal: Failed to rollback file ${filePath}:`, rollbackErr);
      }
    }
    throw err;
  } finally {
    release!();
  }
}

/**
 * Hydrate all registered collections from MongoDB on startup.
 * If a MongoDB collection is empty and local seed data exists, seed MongoDB once.
 */
export async function hydrateAllCollectionsFromMongo(): Promise<void> {
  const db = getMongoDb();
  if (!db) return;

  let hydratedCount = 0;
  let seededCount = 0;

  for (const col of registeredCollections) {
    try {
      const mongoCol = db.collection(col.name);
      const docs = await mongoCol.find({}).toArray();

      if (docs.length > 0) {
        const normalized = docs.map((d: any) => ({
          ...d,
          _id: d._id ? String(d._id) : undefined,
        }));
        col.writeLocalOnly(normalized);
        hydratedCount++;
      } else {
        const localDocs = col.read();
        if (localDocs.length > 0) {
          const docsToSeed = localDocs.map((item: any, idx: number) => ({
            ...item,
            _id: item._id || item.id || `${col.name}_seed_${idx}`,
          }));
          await mongoCol.insertMany(docsToSeed as any[]);
          seededCount++;
        }
      }
    } catch (err: any) {
      console.error(`[MongoDB] Failed hydrating collection "${col.name}":`, err?.message || err);
    }
  }

  console.log(
    `[MongoDB] ✅ Sync ready (${hydratedCount} collections hydrated from MongoDB, ${seededCount} seeded)`
  );
}

export async function flushMongoWrites(): Promise<void> {
  await Promise.all(Array.from(pendingMongoSyncs.values()));
}
