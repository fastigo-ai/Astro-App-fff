import { UserRole } from '../../shared/config/constants';
import {
  BroadcastNotificationsCollection,
  CouponsCollection,
  CourseLessonsCollection,
  DeliveredBabiesCollection,
  IBroadcastNotification,
  ICoupon,
  IDeliveredBabyRecord,
  IKitDispatch,
  KickSessionsCollection,
  KitDispatchesCollection,
  LiveClassesCollection,
  LiveClassRegistrationsCollection,
  MoodLogsCollection,
  PaymentsCollection,
  ProgramSchemesCollection,
  RecordedClassesCollection,
  SubscriptionsCollection,
  SupportTicketsCollection,
  UserJourneysCollection,
} from '../../shared/db/dbStore';

export class AdminRepository {
  getAllUsers() {
    return UserJourneysCollection.read();
  }

  getUserByPhone(phone: string) {
    return UserJourneysCollection.read().find((u) => u.phone === phone);
  }

  async updateUserRole(phone: string, role: UserRole, assignedCourses?: string[]) {
    const patch: any = { role };
    if (Array.isArray(assignedCourses)) {
      patch.assignedCourses = assignedCourses;
    } else if (role !== 'course_master') {
      patch.assignedCourses = [];
    }
    return UserJourneysCollection.upsert({ phone }, patch);
  }

  async upsertStaffMember(
    phone: string,
    payload: {
      name?: string;
      role: UserRole;
      assignedCourses?: string[];
      specialty?: string;
    }
  ) {
    const patch: any = {
      phone,
      role: payload.role,
      assignedCourses:
        payload.role === 'course_master' && Array.isArray(payload.assignedCourses)
          ? payload.assignedCourses
          : [],
    };
    if (payload.name !== undefined) {
      patch.name = payload.name;
    }
    if (payload.specialty !== undefined) {
      patch.specialty = payload.specialty;
    }
    return UserJourneysCollection.upsert({ phone }, patch);
  }

  getAllSubscriptions() {
    return SubscriptionsCollection.read();
  }

  getAllPayments() {
    return PaymentsCollection.read();
  }

  getAllPrograms() {
    return ProgramSchemesCollection.read();
  }

  getAllKicks() {
    return KickSessionsCollection.read();
  }

  getAllMoods() {
    return MoodLogsCollection.read();
  }

  getAllCoupons() {
    return CouponsCollection.read();
  }

  async createCoupon(coupon: ICoupon) {
    return CouponsCollection.insert(coupon);
  }

  async deleteCoupon(id: string) {
    return CouponsCollection.delete(id);
  }

  getAllClasses() {
    return LiveClassesCollection.read();
  }

  getAllRecordedClasses() {
    return RecordedClassesCollection.read();
  }

  getAllCourseLessons() {
    return CourseLessonsCollection.read();
  }

  getAllClassRegistrations() {
    return LiveClassRegistrationsCollection.read();
  }

  getAllDispatches() {
    return KitDispatchesCollection.read();
  }

  async createDispatch(dispatch: IKitDispatch) {
    return KitDispatchesCollection.insert(dispatch);
  }

  async updateDispatch(id: string, update: Partial<IKitDispatch>) {
    return KitDispatchesCollection.update(id, update);
  }

  getAllBroadcasts() {
    return BroadcastNotificationsCollection.read();
  }

  async createBroadcast(broadcast: IBroadcastNotification) {
    return BroadcastNotificationsCollection.insert(broadcast);
  }

  getAllSupportTickets() {
    return SupportTicketsCollection.read();
  }

  async insertSubscription(sub: any) {
    return SubscriptionsCollection.insert(sub);
  }

  replaceAllSubscriptions(subs: any[]) {
    SubscriptionsCollection.write(subs);
  }

  async upsertUserJourney(phone: string, update: Record<string, any>) {
    return UserJourneysCollection.upsert({ phone }, update);
  }

  getAllDeliveredBabies() {
    return DeliveredBabiesCollection.read();
  }

  async createDeliveredBaby(baby: IDeliveredBabyRecord) {
    return DeliveredBabiesCollection.insert(baby);
  }

  async deleteDeliveredBaby(id: string) {
    return DeliveredBabiesCollection.delete(id);
  }
}

export const adminRepository = new AdminRepository();

