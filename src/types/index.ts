export type FlatmateName = 'Parth' | 'Himanshu' | 'Rudra';

export type ExpenseCategory =
  | 'Rent'
  | 'Electricity'
  | 'Internet'
  | 'Groceries'
  | 'Food'
  | 'Household'
  | 'Utilities'
  | 'Maintenance'
  | 'Transport'
  | 'Other';

export interface User {
  id: string;
  name: FlatmateName | string;
  email: string;
  avatarUrl?: string;
  color?: string;
  createdAt: string;
}

export type SplitMode = 'equal' | 'custom';

export interface UserSnapshot {
  userId: string;
  userName: string;
}

export interface ExpenseSplit {
  userId: string;
  userName: string;
  owedAmountPaise: number;
  owedAmount: number;
  percentage?: number;
}

export interface Expense {
  id: string;
  description: string;
  amountPaise: number; // Stored integer in paise (e.g. ₹100.50 -> 10050)
  amount: number; // In Rupees (₹100.50)
  category: ExpenseCategory;
  paidBy: UserSnapshot;
  createdBy: UserSnapshot;
  date: string; // YYYY-MM-DD
  splitMode: SplitMode;
  splits: ExpenseSplit[];
  notes?: string;
  receiptUrl?: string;
  createdAt: string; // ISO string
  updatedAt?: string; // ISO string
  updatedBy?: UserSnapshot;
  isDeleted?: boolean; // Soft deletion
  deletedAt?: string;
  deletedBy?: UserSnapshot;
}

export interface Settlement {
  id: string;
  fromUserId: string;
  fromUserName: string;
  toUserId: string;
  toUserName: string;
  amountPaise: number;
  amount: number;
  date: string;
  notes?: string;
  status: 'completed' | 'pending';
  createdAt: string;
}

export type RecurringFrequency = 'monthly';

export interface RecurringExpense {
  id: string;
  description: string;
  amountPaise: number;
  amount: number;
  category: ExpenseCategory;
  paidBy: UserSnapshot;
  frequency: RecurringFrequency; // Initial frequency: monthly
  dueDay: number; // 1-31 (Day of month)
  nextDueDate: string; // YYYY-MM-DD
  splitMode: SplitMode;
  splits: ExpenseSplit[];
  isActive: boolean;
  generatedMonths: string[]; // e.g. ["2026-08"] to prevent duplicate occurrences
  notes?: string;
  createdAt: string;
  updatedAt?: string;
  createdBy: UserSnapshot;
}

export type ActivityAction =
  | 'expense_created'
  | 'expense_updated'
  | 'expense_deleted'
  | 'settlement_recorded'
  | 'settlement_cancelled'
  | 'recurring_created'
  | 'recurring_updated'
  | 'recurring_deactivated'
  | 'recurring_activated'
  | 'scheduled_expense_generated';

export interface ActivityEvent {
  id: string;
  actorId: string;
  actorName: string;
  action: ActivityAction;
  entityId: string;
  entityType: 'expense' | 'settlement' | 'recurring';
  description: string;
  metadata?: Record<string, unknown>;
  timestamp: string;
}

export interface BalanceSummary {
  userId: string;
  userName: string;
  netBalance: number;
  totalPaid: number;
  totalOwed: number;
}
