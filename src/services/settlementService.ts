import {
  collection,
  doc,
  setDoc,
  deleteDoc,
  getDocs,
  onSnapshot,
} from 'firebase/firestore';
import { db, DEFAULT_FLAT_ID } from '../firebase/config';
import { Settlement, UserSnapshot } from '../types';
import { paiseToRupees, rupeesToPaise, formatRupees } from '../utils/money';
import { activityService } from './activityService';
import { withTimeout } from '../utils/async';

export type SettlementListener = (settlements: Settlement[]) => void;

function getSettlementsCollection() {
  return collection(db, 'flats', DEFAULT_FLAT_ID, 'settlements');
}

export interface RecordSettlementPayload {
  fromUserId: string;
  fromUserName: string;
  toUserId: string;
  toUserName: string;
  amount: number;
  date: string;
  notes?: string;
}

export const settlementService = {
  async getSettlements(): Promise<Settlement[]> {
    try {
      const col = getSettlementsCollection();
      const snapshot = await withTimeout(getDocs(col), 3000);
      const list: Settlement[] = [];
      if (snapshot) {
        snapshot.forEach((d) => {
          list.push(d.data() as Settlement);
        });
      }
      return list.sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    } catch (err) {
      console.warn('Error fetching settlements from Firestore', err);
      return [];
    }
  },

  async recordSettlement(
    payload: RecordSettlementPayload,
    actor: UserSnapshot
  ): Promise<Settlement> {
    const amountPaise = rupeesToPaise(payload.amount);
    if (amountPaise <= 0) {
      throw new Error('Settlement amount must be greater than zero');
    }

    if (!payload.fromUserId || !payload.toUserId) {
      throw new Error('Payer and receiver are both required');
    }

    if (payload.fromUserId === payload.toUserId) {
      throw new Error('Cannot settle with yourself');
    }

    const now = new Date().toISOString();
    const settlementId = `stl_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const newSettlement: Settlement = {
      id: settlementId,
      fromUserId: payload.fromUserId,
      fromUserName: payload.fromUserName,
      toUserId: payload.toUserId,
      toUserName: payload.toUserName,
      amountPaise,
      amount: paiseToRupees(amountPaise),
      date: payload.date || now.split('T')[0],
      notes: payload.notes?.trim() || undefined,
      status: 'completed',
      createdAt: now,
    };

    try {
      const docRef = doc(db, 'flats', DEFAULT_FLAT_ID, 'settlements', settlementId);
      await withTimeout(setDoc(docRef, newSettlement), 3000);

      // Log Activity Event in background
      activityService.logEvent({
        actorId: actor.userId,
        actorName: actor.userName,
        action: 'settlement_recorded',
        entityId: newSettlement.id,
        entityType: 'settlement',
        description: `${payload.fromUserName} settled ${formatRupees(newSettlement.amount)} with ${payload.toUserName}`,
        metadata: {
          settlementId: newSettlement.id,
          fromUserName: payload.fromUserName,
          toUserName: payload.toUserName,
          amount: newSettlement.amount,
          amountPaise: newSettlement.amountPaise,
          date: newSettlement.date,
          notes: newSettlement.notes,
        },
      }).catch((e) => console.warn('Activity log notice:', e));

      return newSettlement;
    } catch (err) {
      console.warn('Firestore settlement record notice (serving optimistically):', err);
      return newSettlement;
    }
  },

  async deleteSettlement(id: string, actor: UserSnapshot): Promise<void> {
    try {
      const docRef = doc(db, 'flats', DEFAULT_FLAT_ID, 'settlements', id);
      await withTimeout(deleteDoc(docRef), 3000);

      activityService.logEvent({
        actorId: actor.userId,
        actorName: actor.userName,
        action: 'settlement_recorded',
        entityId: id,
        entityType: 'settlement',
        description: `${actor.userName} removed a settlement record`,
        metadata: {
          settlementId: id,
        },
      }).catch((e) => console.warn('Activity log notice:', e));
    } catch (err) {
      console.warn('Firestore delete settlement notice (optimistic):', err);
    }
  },

  subscribe(callback: SettlementListener): () => void {
    const col = getSettlementsCollection();

    const unsubscribe = onSnapshot(
      col,
      (snapshot) => {
        const list: Settlement[] = [];
        snapshot.forEach((d) => {
          list.push(d.data() as Settlement);
        });

        const sorted = list.sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );

        callback(sorted);
      },
      (error) => {
        console.warn('Firestore settlements listener notice:', error);
      }
    );

    return unsubscribe;
  },
};
