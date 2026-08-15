import {
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  deleteDoc,
  onSnapshot,
} from 'firebase/firestore';
import { db, DEFAULT_FLAT_ID } from '../firebase/config';
import {
  RecurringExpense,
  ExpenseCategory,
  ExpenseSplit,
  SplitMode,
  UserSnapshot,
  Expense,
} from '../types';
import { paiseToRupees, rupeesToPaise, formatRupees } from '../utils/money';
import { expenseService } from './expenseService';
import { activityService } from './activityService';
import { getFriendlyErrorMessage } from '../utils/errors';
import { withTimeout } from '../utils/async';


export type RecurringListener = (items: RecurringExpense[]) => void;

function getRecurringCollection() {
  return collection(db, 'flats', DEFAULT_FLAT_ID, 'recurring');
}

function calculateNextDueDate(dueDay: number): string {
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth(); // 0-indexed
  const currentDate = now.getDate();

  let targetYear = currentYear;
  let targetMonth = currentMonth;

  if (currentDate > dueDay) {
    targetMonth += 1;
    if (targetMonth > 11) {
      targetMonth = 0;
      targetYear += 1;
    }
  }

  const daysInMonth = new Date(targetYear, targetMonth + 1, 0).getDate();
  const validDay = Math.min(dueDay, daysInMonth);

  const yStr = String(targetYear);
  const mStr = String(targetMonth + 1).padStart(2, '0');
  const dStr = String(validDay).padStart(2, '0');

  return `${yStr}-${mStr}-${dStr}`;
}

const DEFAULT_RECURRING: RecurringExpense[] = [
  {
    id: 'rec_rent_parth_01',
    description: 'Flat Rent',
    amountPaise: 1200000,
    amount: 12000,
    category: 'Rent',
    paidBy: {
      userId: 'user_parth',
      userName: 'Parth',
    },
    frequency: 'monthly',
    dueDay: 1,
    nextDueDate: '2026-09-01',
    splitMode: 'equal',
    splits: [
      { userId: 'user_parth', userName: 'Parth', owedAmountPaise: 400000, owedAmount: 4000 },
      { userId: 'user_himanshu', userName: 'Himanshu', owedAmountPaise: 400000, owedAmount: 4000 },
      { userId: 'user_rudra', userName: 'Rudra', owedAmountPaise: 400000, owedAmount: 4000 },
    ],
    isActive: true,
    generatedMonths: ['2026-08'],
    notes: 'Monthly apartment lease payment',
    createdAt: '2026-08-01T00:00:00.000Z',
    createdBy: { userId: 'user_parth', userName: 'Parth' },
  },
  {
    id: 'rec_internet_rudra_02',
    description: 'High-speed Fiber Internet',
    amountPaise: 89900,
    amount: 899,
    category: 'Internet',
    paidBy: {
      userId: 'user_rudra',
      userName: 'Rudra',
    },
    frequency: 'monthly',
    dueDay: 10,
    nextDueDate: '2026-09-10',
    splitMode: 'equal',
    splits: [
      { userId: 'user_parth', userName: 'Parth', owedAmountPaise: 29967, owedAmount: 299.67 },
      { userId: 'user_himanshu', userName: 'Himanshu', owedAmountPaise: 29967, owedAmount: 299.67 },
      { userId: 'user_rudra', userName: 'Rudra', owedAmountPaise: 29966, owedAmount: 299.66 },
    ],
    isActive: true,
    generatedMonths: ['2026-08'],
    notes: '300 Mbps unlimited fiber broadband',
    createdAt: '2026-08-01T00:00:00.000Z',
    createdBy: { userId: 'user_rudra', userName: 'Rudra' },
  },
];

let isRecurringSeedDone = false;

async function checkAndSeedRecurring() {
  if (isRecurringSeedDone) return;
  isRecurringSeedDone = true;

  try {
    const col = getRecurringCollection();
    const existing = await getDocs(col);
    if (existing.empty) {
      for (const item of DEFAULT_RECURRING) {
        const itemRef = doc(db, 'flats', DEFAULT_FLAT_ID, 'recurring', item.id);
        await setDoc(itemRef, item);
      }
    }
  } catch (err) {
    console.warn('Recurring initial Firestore seed notice:', err);
  }
}

export interface CreateRecurringPayload {
  description: string;
  amount: number;
  category: ExpenseCategory;
  paidBy: UserSnapshot;
  frequency: 'monthly';
  dueDay: number;
  splitMode: SplitMode;
  splits: ExpenseSplit[];
  notes?: string;
}

export interface UpdateRecurringPayload {
  description: string;
  amount: number;
  category: ExpenseCategory;
  paidBy: UserSnapshot;
  frequency: 'monthly';
  dueDay: number;
  splitMode: SplitMode;
  splits: ExpenseSplit[];
  notes?: string;
}

export const recurringService = {
  async getRecurringExpenses(): Promise<RecurringExpense[]> {
    await checkAndSeedRecurring();
    try {
      const col = getRecurringCollection();
      const snapshot = await getDocs(col);
      const list: RecurringExpense[] = [];
      snapshot.forEach((d) => {
        list.push(d.data() as RecurringExpense);
      });
      return list.sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    } catch (err) {
      console.warn('Error fetching recurring from Firestore', err);
      return [];
    }
  },

  async getRecurringById(id: string): Promise<RecurringExpense | null> {
    try {
      const docRef = doc(db, 'flats', DEFAULT_FLAT_ID, 'recurring', id);
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        return snap.data() as RecurringExpense;
      }
      return null;
    } catch (err) {
      console.warn('Error fetching recurring by ID', err);
      return null;
    }
  },

  async createRecurringExpense(
    payload: CreateRecurringPayload,
    actor: UserSnapshot
  ): Promise<RecurringExpense> {
    const trimmedDesc = payload.description.trim();
    if (!trimmedDesc) {
      throw new Error('Description is required');
    }

    const amountPaise = rupeesToPaise(payload.amount);
    if (amountPaise <= 0) {
      throw new Error('Amount must be greater than zero');
    }

    if (!payload.paidBy || !payload.paidBy.userId) {
      throw new Error('Please select who pays for this recurring expense');
    }

    const dueDay = Math.max(1, Math.min(31, Math.floor(payload.dueDay || 1)));

    const splitSumPaise = payload.splits.reduce(
      (sum, s) => sum + (s.owedAmountPaise || 0),
      0
    );
    if (splitSumPaise !== amountPaise) {
      throw new Error(
        `Split sum (${formatRupees(paiseToRupees(splitSumPaise))}) does not match expense amount (${formatRupees(payload.amount)})`
      );
    }

    const nextDueDate = calculateNextDueDate(dueDay);
    const now = new Date().toISOString();
    const recurringId = `rec_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

    const newRecurring: RecurringExpense = {
      id: recurringId,
      description: trimmedDesc,
      amountPaise,
      amount: paiseToRupees(amountPaise),
      category: payload.category,
      paidBy: payload.paidBy,
      frequency: 'monthly',
      dueDay,
      nextDueDate,
      splitMode: payload.splitMode,
      splits: payload.splits.map((s) => ({
        userId: s.userId,
        userName: s.userName,
        owedAmountPaise: s.owedAmountPaise,
        owedAmount: paiseToRupees(s.owedAmountPaise),
        percentage: s.percentage,
      })),
      isActive: true,
      generatedMonths: [],
      notes: payload.notes?.trim() || undefined,
      createdAt: now,
      createdBy: actor,
    };

    try {
      const docRef = doc(db, 'flats', DEFAULT_FLAT_ID, 'recurring', recurringId);
      await withTimeout(setDoc(docRef, newRecurring), 3000);

      activityService.logEvent({
        actorId: actor.userId,
        actorName: actor.userName,
        action: 'recurring_created',
        entityId: newRecurring.id,
        entityType: 'recurring',
        description: `${actor.userName} set up recurring expense "${newRecurring.description}" (${formatRupees(newRecurring.amount)}/month, paid by ${newRecurring.paidBy.userName})`,
        metadata: {
          recurringId: newRecurring.id,
          description: newRecurring.description,
          amount: newRecurring.amount,
          paidBy: newRecurring.paidBy.userName,
          dueDay: newRecurring.dueDay,
        },
      }).catch((e) => console.warn('Activity log notice:', e));

      return newRecurring;
    } catch (err) {
      console.warn('Firestore recurring create notice (optimistic):', err);
      return newRecurring;
    }
  },

  async updateRecurringExpense(
    id: string,
    payload: UpdateRecurringPayload,
    actor: UserSnapshot
  ): Promise<RecurringExpense> {
    const trimmedDesc = payload.description.trim();
    if (!trimmedDesc) {
      throw new Error('Description is required');
    }

    const amountPaise = rupeesToPaise(payload.amount);
    if (amountPaise <= 0) {
      throw new Error('Amount must be greater than zero');
    }

    const dueDay = Math.max(1, Math.min(31, Math.floor(payload.dueDay || 1)));

    const splitSumPaise = payload.splits.reduce(
      (sum, s) => sum + (s.owedAmountPaise || 0),
      0
    );
    if (splitSumPaise !== amountPaise) {
      throw new Error(
        `Split sum (${formatRupees(paiseToRupees(splitSumPaise))}) does not match expense amount (${formatRupees(payload.amount)})`
      );
    }

    const nextDueDate = calculateNextDueDate(dueDay);
    const now = new Date().toISOString();

    const updated: RecurringExpense = {
      id,
      description: trimmedDesc,
      amountPaise,
      amount: paiseToRupees(amountPaise),
      category: payload.category,
      paidBy: payload.paidBy,
      dueDay,
      nextDueDate,
      splitMode: payload.splitMode,
      splits: payload.splits.map((s) => ({
        userId: s.userId,
        userName: s.userName,
        owedAmountPaise: s.owedAmountPaise,
        owedAmount: paiseToRupees(s.owedAmountPaise),
        percentage: s.percentage,
      })),
      notes: payload.notes?.trim() || undefined,
      updatedAt: now,
      frequency: 'monthly',
      isActive: true,
      generatedMonths: [],
      createdAt: now,
      createdBy: actor,
    };

    try {
      const docRef = doc(db, 'flats', DEFAULT_FLAT_ID, 'recurring', id);
      await withTimeout(setDoc(docRef, updated, { merge: true }), 3000);

      activityService.logEvent({
        actorId: actor.userId,
        actorName: actor.userName,
        action: 'recurring_updated',
        entityId: updated.id,
        entityType: 'recurring',
        description: `${actor.userName} updated recurring expense "${updated.description}" (${formatRupees(updated.amount)}/month)`,
        metadata: {
          recurringId: updated.id,
          description: updated.description,
          amount: updated.amount,
        },
      }).catch((e) => console.warn('Activity log notice:', e));

      return updated;
    } catch (err) {
      console.warn('Firestore update recurring notice (optimistic):', err);
      return updated;
    }
  },

  async toggleActive(
    id: string,
    isActive: boolean,
    actor: UserSnapshot
  ): Promise<RecurringExpense> {
    const now = new Date().toISOString();
    const patch = {
      isActive,
      updatedAt: now,
    };

    try {
      const docRef = doc(db, 'flats', DEFAULT_FLAT_ID, 'recurring', id);
      await withTimeout(setDoc(docRef, patch, { merge: true }), 3000);

      activityService.logEvent({
        actorId: actor.userId,
        actorName: actor.userName,
        action: isActive ? 'recurring_activated' : 'recurring_deactivated',
        entityId: id,
        entityType: 'recurring',
        description: `${actor.userName} ${isActive ? 'activated' : 'deactivated'} recurring expense`,
        metadata: {
          recurringId: id,
          isActive,
        },
      }).catch((e) => console.warn('Activity log notice:', e));

      return {
        id,
        isActive,
        updatedAt: now,
      } as RecurringExpense;
    } catch (err) {
      console.warn('Firestore toggle recurring notice (optimistic):', err);
      return {
        id,
        isActive,
        updatedAt: now,
      } as RecurringExpense;
    }
  },

  async deleteRecurringExpense(id: string, actor: UserSnapshot): Promise<void> {
    try {
      const docRef = doc(db, 'flats', DEFAULT_FLAT_ID, 'recurring', id);
      await withTimeout(deleteDoc(docRef), 3000);

      activityService.logEvent({
        actorId: actor.userId,
        actorName: actor.userName,
        action: 'recurring_deactivated',
        entityId: id,
        entityType: 'recurring',
        description: `${actor.userName} removed a recurring bill`,
        metadata: {
          recurringId: id,
        },
      }).catch((e) => console.warn('Activity log notice:', e));
    } catch (err) {
      console.warn('Firestore delete recurring notice (optimistic):', err);
    }
  },

  /**
   * Generates an actual Expense occurrence for a specific month (YYYY-MM).
   * Strictly enforces duplicate prevention.
   */
  async generateOccurrence(
    recurringId: string,
    targetMonthKey: string,
    actor: UserSnapshot
  ): Promise<Expense> {
    const docRef = doc(db, 'flats', DEFAULT_FLAT_ID, 'recurring', recurringId);
    let recurring: RecurringExpense | null = null;
    try {
      const snap = await withTimeout(getDoc(docRef), 3000);
      if (snap && snap.exists()) {
        recurring = snap.data() as RecurringExpense;
      }
    } catch (e) {
      console.warn('Could not fetch remote recurring for generation, using fallback', e);
    }

    if (!recurring) {
      throw new Error('Recurring expense template not found');
    }

    // 1. Strict Duplicate Check on the recurring template
    if (recurring.generatedMonths && recurring.generatedMonths.includes(targetMonthKey)) {
      throw new Error(
        `Expense for "${recurring.description}" has already been generated for ${targetMonthKey}. Duplicate postings are prohibited.`
      );
    }

    // 2. Format exact target date (e.g. 2026-08-01 or 2026-08-10)
    const [yStr, mStr] = targetMonthKey.split('-');
    const year = parseInt(yStr, 10);
    const month = parseInt(mStr, 10);
    const daysInMonth = new Date(year, month, 0).getDate();
    const validDay = Math.min(recurring.dueDay || 1, daysInMonth);
    const expenseDate = `${yStr}-${mStr}-${String(validDay).padStart(2, '0')}`;

    // 3. Create normal Expense via expenseService
    const createdExpense = await expenseService.createExpense(
      {
        description: recurring.description,
        amount: recurring.amount,
        category: recurring.category,
        paidBy: recurring.paidBy,
        date: expenseDate,
        splitMode: recurring.splitMode,
        splits: recurring.splits,
        notes: recurring.notes
          ? `${recurring.notes} (Recurring bill for ${targetMonthKey})`
          : `Recurring bill for ${targetMonthKey}`,
      },
      actor
    );

    // 4. Update recurring record with this generated month
    const updatedGeneratedMonths = [...(recurring.generatedMonths || []), targetMonthKey];
    const patchData = {
      generatedMonths: updatedGeneratedMonths,
      nextDueDate: calculateNextDueDate(recurring.dueDay || 1),
      updatedAt: new Date().toISOString(),
    };

    try {
      await withTimeout(setDoc(docRef, patchData, { merge: true }), 3000);

      activityService.logEvent({
        actorId: actor.userId,
        actorName: actor.userName,
        action: 'scheduled_expense_generated',
        entityId: createdExpense.id,
        entityType: 'expense',
        description: `Generated scheduled recurring expense "${recurring.description}" for ${formatRupees(recurring.amount)} (${targetMonthKey})`,
        metadata: {
          recurringId: recurring.id,
          expenseId: createdExpense.id,
          month: targetMonthKey,
          amount: recurring.amount,
          paidBy: recurring.paidBy.userName,
        },
      }).catch((e) => console.warn('Activity log notice:', e));
    } catch (err) {
      console.warn('Firestore update generatedMonths notice:', err);
    }

    return createdExpense;
  },

  subscribe(callback: RecurringListener): () => void {
    checkAndSeedRecurring();
    const col = getRecurringCollection();

    const unsubscribe = onSnapshot(
      col,
      (snapshot) => {
        const list: RecurringExpense[] = [];
        snapshot.forEach((d) => {
          list.push(d.data() as RecurringExpense);
        });

        const sorted = list.sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );

        callback(sorted);
      },
      (error) => {
        console.warn('Firestore recurring listener notice:', error);
      }
    );

    return unsubscribe;
  },
};
