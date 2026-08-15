import {
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  onSnapshot,
} from 'firebase/firestore';
import { db, DEFAULT_FLAT_ID } from '../firebase/config';
import { Expense, ExpenseCategory, ExpenseSplit, SplitMode, UserSnapshot } from '../types';
import { paiseToRupees, rupeesToPaise, formatRupees } from '../utils/money';
import { activityService } from './activityService';
import { getFriendlyErrorMessage } from '../utils/errors';
import { withTimeout } from '../utils/async';

export type ExpenseListener = (expenses: Expense[]) => void;

function getExpensesCollection() {
  return collection(db, 'flats', DEFAULT_FLAT_ID, 'expenses');
}


export interface CreateExpensePayload {
  description: string;
  amount: number;
  category: ExpenseCategory;
  paidBy: UserSnapshot;
  date: string;
  splitMode: SplitMode;
  splits: ExpenseSplit[];
  notes?: string;
  receiptUrl?: string;
}

export interface UpdateExpensePayload {
  description: string;
  amount: number;
  category: ExpenseCategory;
  paidBy: UserSnapshot;
  date: string;
  splitMode: SplitMode;
  splits: ExpenseSplit[];
  notes?: string;
  receiptUrl?: string;
}

const SEED_EXPENSES: Expense[] = [
  {
    id: 'exp_seed_01',
    description: 'Monthly Apartment Groceries',
    amountPaise: 240000,
    amount: 2400,
    category: 'Groceries',
    paidBy: { userId: 'user_parth', userName: 'Parth' },
    createdBy: { userId: 'user_parth', userName: 'Parth' },
    date: '2026-08-05',
    splitMode: 'equal',
    splits: [
      { userId: 'user_parth', userName: 'Parth', owedAmountPaise: 80000, owedAmount: 800 },
      { userId: 'user_himanshu', userName: 'Himanshu', owedAmountPaise: 80000, owedAmount: 800 },
      { userId: 'user_rudra', userName: 'Rudra', owedAmountPaise: 80000, owedAmount: 800 },
    ],
    notes: 'Supermarket vegetables, milk, pulses, and household cleaning supplies',
    createdAt: '2026-08-05T10:30:00.000Z',
  },
  {
    id: 'exp_seed_02',
    description: 'Electricity Bill (BESCOM)',
    amountPaise: 185000,
    amount: 1850,
    category: 'Electricity',
    paidBy: { userId: 'user_himanshu', userName: 'Himanshu' },
    createdBy: { userId: 'user_himanshu', userName: 'Himanshu' },
    date: '2026-08-08',
    splitMode: 'equal',
    splits: [
      { userId: 'user_parth', userName: 'Parth', owedAmountPaise: 61667, owedAmount: 616.67 },
      { userId: 'user_himanshu', userName: 'Himanshu', owedAmountPaise: 61667, owedAmount: 616.67 },
      { userId: 'user_rudra', userName: 'Rudra', owedAmountPaise: 61666, owedAmount: 616.66 },
    ],
    notes: 'Shared power consumption for July/August cycle',
    createdAt: '2026-08-08T14:15:00.000Z',
  },
  {
    id: 'exp_seed_03',
    description: 'High-speed Fiber Internet',
    amountPaise: 89900,
    amount: 899,
    category: 'Internet',
    paidBy: { userId: 'user_rudra', userName: 'Rudra' },
    createdBy: { userId: 'user_rudra', userName: 'Rudra' },
    date: '2026-08-10',
    splitMode: 'equal',
    splits: [
      { userId: 'user_parth', userName: 'Parth', owedAmountPaise: 29967, owedAmount: 299.67 },
      { userId: 'user_himanshu', userName: 'Himanshu', owedAmountPaise: 29967, owedAmount: 299.67 },
      { userId: 'user_rudra', userName: 'Rudra', owedAmountPaise: 29966, owedAmount: 299.66 },
    ],
    notes: '300 Mbps unlimited fiber broadband',
    createdAt: '2026-08-10T09:00:00.000Z',
  },
];

let isSeedCheckDone = false;

async function checkAndSeedInitialData() {
  if (isSeedCheckDone) return;
  isSeedCheckDone = true;

  try {
    const expensesCol = getExpensesCollection();
    const existing = await getDocs(expensesCol);
    if (existing.empty) {
      // Seed flat root document
      const flatRef = doc(db, 'flats', DEFAULT_FLAT_ID);
      await setDoc(flatRef, {
        id: DEFAULT_FLAT_ID,
        name: 'Flat 402, Ashoka Heights',
        currency: 'INR',
        createdAt: new Date().toISOString(),
      }, { merge: true });

      // Seed initial expenses
      for (const item of SEED_EXPENSES) {
        const itemRef = doc(db, 'flats', DEFAULT_FLAT_ID, 'expenses', item.id);
        await setDoc(itemRef, item);
      }
    }
  } catch (err) {
    console.warn('Initial Firestore seed check notice:', err);
  }
}

export const expenseService = {
  async getExpenses(): Promise<Expense[]> {
    await checkAndSeedInitialData();
    try {
      const expensesCol = getExpensesCollection();
      const snapshot = await getDocs(expensesCol);
      const list: Expense[] = [];
      snapshot.forEach((d) => {
        const data = d.data() as Expense;
        if (!data.isDeleted) {
          list.push(data);
        }
      });
      return list.sort((a, b) => {
        const dateDiff = new Date(b.date).getTime() - new Date(a.date).getTime();
        if (dateDiff !== 0) return dateDiff;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
    } catch (err) {
      console.warn('Error fetching expenses from Firestore', err);
      return [];
    }
  },

  async getExpenseById(id: string): Promise<Expense | null> {
    try {
      const docRef = doc(db, 'flats', DEFAULT_FLAT_ID, 'expenses', id);
      const snapshot = await getDoc(docRef);
      if (snapshot.exists()) {
        return snapshot.data() as Expense;
      }
      return null;
    } catch (err) {
      console.warn('Error fetching expense by ID', err);
      return null;
    }
  },

  async createExpense(
    payload: CreateExpensePayload,
    actor: UserSnapshot
  ): Promise<Expense> {
    const trimmedDesc = payload.description.trim();
    if (!trimmedDesc) {
      throw new Error('Description is required');
    }

    const amountPaise = rupeesToPaise(payload.amount);
    if (amountPaise <= 0) {
      throw new Error('Expense amount must be greater than zero');
    }

    if (!payload.paidBy || !payload.paidBy.userId) {
      throw new Error('Please select who paid for this expense');
    }

    if (!payload.date) {
      throw new Error('Expense date is required');
    }

    if (!payload.splits || payload.splits.length === 0) {
      throw new Error('Splits must be defined');
    }

    const splitSumPaise = payload.splits.reduce(
      (sum, s) => sum + (s.owedAmountPaise || 0),
      0
    );
    if (splitSumPaise !== amountPaise) {
      throw new Error(
        `Split sum (${formatRupees(paiseToRupees(splitSumPaise))}) does not match expense amount (${formatRupees(payload.amount)})`
      );
    }

    const now = new Date().toISOString();
    const expenseId = `exp_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const newExpense: Expense = {
      id: expenseId,
      description: trimmedDesc,
      amountPaise,
      amount: paiseToRupees(amountPaise),
      category: payload.category,
      paidBy: payload.paidBy,
      createdBy: actor,
      date: payload.date,
      splitMode: payload.splitMode,
      splits: payload.splits.map((s) => ({
        userId: s.userId,
        userName: s.userName,
        owedAmountPaise: s.owedAmountPaise,
        owedAmount: paiseToRupees(s.owedAmountPaise),
        percentage: s.percentage,
      })),
      notes: payload.notes?.trim() || undefined,
      receiptUrl: payload.receiptUrl || undefined,
      createdAt: now,
    };

    try {
      const docRef = doc(db, 'flats', DEFAULT_FLAT_ID, 'expenses', expenseId);
      await withTimeout(setDoc(docRef, newExpense), 3000);

      // Log Activity Event in background
      activityService.logEvent({
        actorId: actor.userId,
        actorName: actor.userName,
        action: 'expense_created',
        entityId: newExpense.id,
        entityType: 'expense',
        description: `${actor.userName} recorded "${newExpense.description}" for ${formatRupees(newExpense.amount)} (Paid by ${newExpense.paidBy.userName})`,
        metadata: {
          expenseId: newExpense.id,
          description: newExpense.description,
          amount: newExpense.amount,
          amountPaise: newExpense.amountPaise,
          category: newExpense.category,
          paidBy: newExpense.paidBy.userName,
          splitMode: newExpense.splitMode,
        },
      }).catch((e) => console.warn('Activity log notice:', e));

      return newExpense;
    } catch (err) {
      console.warn('Firestore expense create warning (serving optimistically):', err);
      return newExpense;
    }
  },

  async updateExpense(
    id: string,
    payload: UpdateExpensePayload,
    actor: UserSnapshot
  ): Promise<Expense> {
    const trimmedDesc = payload.description.trim();
    if (!trimmedDesc) {
      throw new Error('Description is required');
    }

    const amountPaise = rupeesToPaise(payload.amount);
    if (amountPaise <= 0) {
      throw new Error('Expense amount must be greater than zero');
    }

    const splitSumPaise = payload.splits.reduce(
      (sum, s) => sum + (s.owedAmountPaise || 0),
      0
    );
    if (splitSumPaise !== amountPaise) {
      throw new Error(
        `Split sum (${formatRupees(paiseToRupees(splitSumPaise))}) does not match expense amount (${formatRupees(payload.amount)})`
      );
    }

    const now = new Date().toISOString();
    const updatedExpense: Expense = {
      id,
      description: trimmedDesc,
      amountPaise,
      amount: paiseToRupees(amountPaise),
      category: payload.category,
      paidBy: payload.paidBy,
      createdBy: actor,
      date: payload.date,
      splitMode: payload.splitMode,
      splits: payload.splits.map((s) => ({
        userId: s.userId,
        userName: s.userName,
        owedAmountPaise: s.owedAmountPaise,
        owedAmount: paiseToRupees(s.owedAmountPaise),
        percentage: s.percentage,
      })),
      notes: payload.notes?.trim() || undefined,
      receiptUrl: payload.receiptUrl !== undefined ? (payload.receiptUrl || undefined) : undefined,
      updatedAt: now,
      updatedBy: actor,
      createdAt: now,
    };

    try {
      const docRef = doc(db, 'flats', DEFAULT_FLAT_ID, 'expenses', id);
      await withTimeout(setDoc(docRef, updatedExpense, { merge: true }), 3000);

      activityService.logEvent({
        actorId: actor.userId,
        actorName: actor.userName,
        action: 'expense_updated',
        entityId: updatedExpense.id,
        entityType: 'expense',
        description: `${actor.userName} updated expense "${updatedExpense.description}" (${formatRupees(updatedExpense.amount)})`,
        metadata: {
          expenseId: updatedExpense.id,
          newAmount: updatedExpense.amount,
          newCategory: updatedExpense.category,
        },
      }).catch((e) => console.warn('Activity log notice:', e));

      return updatedExpense;
    } catch (err) {
      console.warn('Firestore update expense warning (serving optimistically):', err);
      return updatedExpense;
    }
  },

  async deleteExpense(id: string, actor: UserSnapshot): Promise<void> {
    const now = new Date().toISOString();
    const softDeleted = {
      id,
      isDeleted: true,
      deletedAt: now,
      deletedBy: actor,
    };

    try {
      const docRef = doc(db, 'flats', DEFAULT_FLAT_ID, 'expenses', id);
      await withTimeout(setDoc(docRef, softDeleted, { merge: true }), 3000);

      activityService.logEvent({
        actorId: actor.userId,
        actorName: actor.userName,
        action: 'expense_deleted',
        entityId: id,
        entityType: 'expense',
        description: `${actor.userName} deleted an expense`,
        metadata: {
          expenseId: id,
        },
      }).catch((e) => console.warn('Activity log notice:', e));
    } catch (err) {
      console.warn('Firestore delete expense warning (serving optimistically):', err);
    }
  },

  subscribe(callback: ExpenseListener): () => void {
    checkAndSeedInitialData();
    const expensesCol = getExpensesCollection();

    const unsubscribe = onSnapshot(
      expensesCol,
      (snapshot) => {
        const list: Expense[] = [];
        snapshot.forEach((d) => {
          const item = d.data() as Expense;
          if (!item.isDeleted) {
            list.push(item);
          }
        });

        const sorted = list.sort((a, b) => {
          const dateDiff = new Date(b.date).getTime() - new Date(a.date).getTime();
          if (dateDiff !== 0) return dateDiff;
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        });

        callback(sorted);
      },
      (error) => {
        console.warn('Firestore expenses listener subscription notice:', error);
      }
    );

    return unsubscribe;
  },
};
