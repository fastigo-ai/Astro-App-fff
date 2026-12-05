import {
  ISubscriptionRecord,
  IUserJourney,
  SubscriptionsCollection,
  UserJourneysCollection,
} from '../db/dbStore';
import { normalizePhoneNumber } from '../utils/dateUtils';

export class EntitlementRepository {
  findActiveSubscriptions(phone?: string, userId?: string): ISubscriptionRecord[] {
    const now = Date.now();
    const targetNorm = phone ? normalizePhoneNumber(phone) : '';
    return SubscriptionsCollection.read().filter((sub) => {
      if (sub.status !== 'active' || sub.is_deleted) return false;
      if (sub.expiresAt && new Date(sub.expiresAt).getTime() < now) return false;
      if (phone) {
        if (sub.phone === phone) return true;
        const subNorm = normalizePhoneNumber(sub.phone);
        if (targetNorm && subNorm === targetNorm) return true;
      }
      if (userId && sub.userId === userId) return true;
      return false;
    });
  }

  findUserJourney(phone?: string, userId?: string): IUserJourney | null {
    if (!phone && !userId) return null;
    const targetNorm = phone ? normalizePhoneNumber(phone) : '';
    return (
      UserJourneysCollection.read().find((j) => {
        if (phone) {
          if (j.phone === phone) return true;
          if (targetNorm && normalizePhoneNumber(j.phone) === targetNorm) return true;
        }
        if (userId && j.userId === userId) return true;
        return false;
      }) || null
    );
  }
}

export const entitlementRepository = new EntitlementRepository();

