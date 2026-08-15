import {
  collection,
  doc,
  setDoc,
  onSnapshot,
  query,
  orderBy,
  limit,
  getDocs,
} from 'firebase/firestore';
import { db, DEFAULT_FLAT_ID } from '../firebase/config';
import { ActivityEvent, ActivityAction } from '../types';
import { getFriendlyErrorMessage } from '../utils/errors';

export type ActivityListener = (activities: ActivityEvent[]) => void;

function getActivitiesCollection() {
  return collection(db, 'flats', DEFAULT_FLAT_ID, 'activities');
}

export const activityService = {
  async getActivityLogs(): Promise<ActivityEvent[]> {
    try {
      const q = query(
        getActivitiesCollection(),
        orderBy('timestamp', 'desc'),
        limit(250)
      );
      const snapshot = await getDocs(q);
      const activities: ActivityEvent[] = [];
      snapshot.forEach((d) => {
        activities.push(d.data() as ActivityEvent);
      });
      return activities;
    } catch (err) {
      console.warn('Error fetching activity logs from Firestore', err);
      return [];
    }
  },

  async logEvent(params: {
    actorId: string;
    actorName: string;
    action: ActivityAction;
    entityId: string;
    entityType: 'expense' | 'settlement' | 'recurring';
    description: string;
    metadata?: Record<string, unknown>;
  }): Promise<ActivityEvent> {
    const eventId = `act_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const newEvent: ActivityEvent = {
      id: eventId,
      actorId: params.actorId,
      actorName: params.actorName,
      action: params.action,
      entityId: params.entityId,
      entityType: params.entityType,
      description: params.description,
      metadata: params.metadata || {},
      timestamp: new Date().toISOString(),
    };

    try {
      const docRef = doc(db, 'flats', DEFAULT_FLAT_ID, 'activities', eventId);
      await setDoc(docRef, newEvent);
      return newEvent;
    } catch (err) {
      console.error('Failed to write activity event to Firestore', err);
      // Non-blocking for UI, but throw friendly message if needed
      return newEvent;
    }
  },

  subscribe(callback: ActivityListener): () => void {
    const q = query(
      getActivitiesCollection(),
      orderBy('timestamp', 'desc'),
      limit(250)
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const activities: ActivityEvent[] = [];
        snapshot.forEach((d) => {
          activities.push(d.data() as ActivityEvent);
        });
        callback(activities);
      },
      (error) => {
        console.warn('Firestore activity listener subscription notice:', error);
      }
    );

    return unsubscribe;
  },
};
