import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import {
  Expense,
  ActivityEvent,
  Settlement,
  RecurringExpense,
  ExpenseCategory,
} from '../types';
import { expenseService, CreateExpensePayload, UpdateExpensePayload } from '../services/expenseService';
import { settlementService, RecordSettlementPayload } from '../services/settlementService';
import { activityService } from '../services/activityService';
import {
  recurringService,
  CreateRecurringPayload,
  UpdateRecurringPayload,
} from '../services/recurringService';
import { useAuth } from './AuthContext';
import { calculateHouseholdBalances, HouseholdBalanceData, SimplifiedDebt } from '../utils/debt';

export interface MonthlyCategorySummary {
  category: ExpenseCategory;
  amount: number;
  amountPaise: number;
  count: number;
  percentage: number;
}

export interface MonthlyMemberSummary {
  userId: string;
  userName: string;
  totalPaid: number;
  totalShare: number;
  netBalance: number;
}

export interface MonthlyReportData {
  monthKey: string; // YYYY-MM
  monthName: string; // e.g. "August 2026"
  expenses: Expense[];
  totalAmount: number;
  totalAmountPaise: number;
  categorySummaries: MonthlyCategorySummary[];
  memberSummaries: MonthlyMemberSummary[];
}

interface ExpenseContextType {
  expenses: Expense[];
  settlements: Settlement[];
  recurringExpenses: RecurringExpense[];
  activityEvents: ActivityEvent[];
  isLoading: boolean;
  isLiveConnected: boolean;
  setIsLiveConnected: (connected: boolean) => void;
  error: string | null;
  
  // High-level aggregates
  totalExpensesCount: number;
  totalExpensesAmount: number;
  currentMonthAmount: number;
  myContribution: number;
  myContributionThisMonth: number;
  myBalance: number;
  totalOutstandingAmount: number;
  isAllSettled: boolean;
  simplifiedDebts: SimplifiedDebt[];
  balanceData: HouseholdBalanceData;
  memberBalances: HouseholdBalanceData['memberBalances'];

  // Month Selection & Reporting
  selectedMonthKey: string; // e.g. "2026-08"
  setSelectedMonthKey: (key: string) => void;
  goToPreviousMonth: () => void;
  goToNextMonth: () => void;
  goToCurrentMonth: () => void;
  monthlyReport: MonthlyReportData;

  // Expense Modals state
  isExpenseModalOpen: boolean;
  setIsExpenseModalOpen: (open: boolean) => void;
  editingExpense: Expense | null;
  setEditingExpense: (expense: Expense | null) => void;
  viewingExpense: Expense | null;
  setViewingExpense: (expense: Expense | null) => void;
  deletingExpense: Expense | null;
  setDeletingExpense: (expense: Expense | null) => void;

  // Recurring Modals state
  isRecurringModalOpen: boolean;
  setIsRecurringModalOpen: (open: boolean) => void;
  editingRecurring: RecurringExpense | null;
  setEditingRecurring: (recurring: RecurringExpense | null) => void;

  // Activity Details Modal state
  viewingActivity: ActivityEvent | null;
  setViewingActivity: (activity: ActivityEvent | null) => void;

  // Settlement Modal state
  isSettlementModalOpen: boolean;
  setIsSettlementModalOpen: (open: boolean) => void;
  settlingDebt: SimplifiedDebt | null;
  setSettlingDebt: (debt: SimplifiedDebt | null) => void;

  // Backward compatible alias
  addExpenseModalOpen: boolean;
  setAddExpenseModalOpen: (open: boolean) => void;

  // Actions
  openCreateExpenseModal: () => void;
  openEditExpenseModal: (expense: Expense) => void;
  openViewExpenseModal: (expense: Expense) => void;
  openDeleteExpenseModal: (expense: Expense) => void;
  openCreateRecurringModal: () => void;
  openEditRecurringModal: (recurring: RecurringExpense) => void;
  openViewActivityModal: (activity: ActivityEvent) => void;
  openRecordSettlementModal: (debt?: SimplifiedDebt) => void;
  
  createExpense: (payload: CreateExpensePayload) => Promise<Expense>;
  updateExpense: (id: string, payload: UpdateExpensePayload) => Promise<Expense>;
  deleteExpense: (id: string) => Promise<void>;
  createRecurringExpense: (payload: CreateRecurringPayload) => Promise<RecurringExpense>;
  updateRecurringExpense: (id: string, payload: UpdateRecurringPayload) => Promise<RecurringExpense>;
  toggleRecurringActive: (id: string, isActive: boolean) => Promise<RecurringExpense>;
  deleteRecurringExpense: (id: string) => Promise<void>;
  generateRecurringOccurrence: (recurringId: string, targetMonthKey?: string) => Promise<Expense>;
  recordSettlement: (payload: RecordSettlementPayload) => Promise<Settlement>;
  deleteSettlement: (id: string) => Promise<void>;
  refreshData: () => Promise<void>;
}

const ExpenseContext = createContext<ExpenseContextType | undefined>(undefined);

function getCurrentMonthKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

export const ExpenseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser, flatmates } = useAuth();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [settlements, setSettlements] = useState<Settlement[]>([]);
  const [recurringExpenses, setRecurringExpenses] = useState<RecurringExpense[]>([]);
  const [activityEvents, setActivityEvents] = useState<ActivityEvent[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isLiveConnected, setIsLiveConnected] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Month Selection State (e.g. "2026-08")
  const [selectedMonthKey, setSelectedMonthKey] = useState<string>(getCurrentMonthKey);

  // Modals state
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState<boolean>(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [viewingExpense, setViewingExpense] = useState<Expense | null>(null);
  const [deletingExpense, setDeletingExpense] = useState<Expense | null>(null);

  // Recurring modals state
  const [isRecurringModalOpen, setIsRecurringModalOpen] = useState<boolean>(false);
  const [editingRecurring, setEditingRecurring] = useState<RecurringExpense | null>(null);
  
  // Activity modal state
  const [viewingActivity, setViewingActivity] = useState<ActivityEvent | null>(null);

  // Settlement modal state
  const [isSettlementModalOpen, setIsSettlementModalOpen] = useState<boolean>(false);
  const [settlingDebt, setSettlingDebt] = useState<SimplifiedDebt | null>(null);

  // Online / Connection listener
  useEffect(() => {
    const handleOnline = () => setIsLiveConnected(true);
    const handleOffline = () => setIsLiveConnected(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Real-time subscriptions to expenses, settlements, recurring, and activities
  useEffect(() => {
    setIsLoading(true);

    const unsubscribeExpenses = expenseService.subscribe((updatedExpenses) => {
      setExpenses(updatedExpenses);
      setIsLoading(false);
      setIsLiveConnected(true);
    });

    const unsubscribeSettlements = settlementService.subscribe((updatedSettlements) => {
      setSettlements(updatedSettlements);
    });

    const unsubscribeRecurring = recurringService.subscribe((updatedRecurring) => {
      setRecurringExpenses(updatedRecurring);
    });

    const unsubscribeActivities = activityService.subscribe((updatedActivities) => {
      setActivityEvents(updatedActivities);
    });

    return () => {
      unsubscribeExpenses();
      unsubscribeSettlements();
      unsubscribeRecurring();
      unsubscribeActivities();
    };
  }, []);

  // Month Navigation Handlers
  const goToPreviousMonth = useCallback(() => {
    setSelectedMonthKey((prev) => {
      const [yStr, mStr] = prev.split('-');
      let year = parseInt(yStr, 10);
      let month = parseInt(mStr, 10) - 1; // previous month
      if (month < 1) {
        month = 12;
        year -= 1;
      }
      return `${year}-${String(month).padStart(2, '0')}`;
    });
  }, []);

  const goToNextMonth = useCallback(() => {
    setSelectedMonthKey((prev) => {
      const [yStr, mStr] = prev.split('-');
      let year = parseInt(yStr, 10);
      let month = parseInt(mStr, 10) + 1; // next month
      if (month > 12) {
        month = 1;
        year += 1;
      }
      return `${year}-${String(month).padStart(2, '0')}`;
    });
  }, []);

  const goToCurrentMonth = useCallback(() => {
    setSelectedMonthKey(getCurrentMonthKey());
  }, []);

  const openCreateExpenseModal = useCallback(() => {
    setEditingExpense(null);
    setIsExpenseModalOpen(true);
  }, []);

  const openEditExpenseModal = useCallback((expense: Expense) => {
    setEditingExpense(expense);
    setViewingExpense(null);
    setIsExpenseModalOpen(true);
  }, []);

  const openViewExpenseModal = useCallback((expense: Expense) => {
    setViewingExpense(expense);
  }, []);

  const openDeleteExpenseModal = useCallback((expense: Expense) => {
    setViewingExpense(null);
    setDeletingExpense(expense);
  }, []);

  const openCreateRecurringModal = useCallback(() => {
    setEditingRecurring(null);
    setIsRecurringModalOpen(true);
  }, []);

  const openEditRecurringModal = useCallback((recurring: RecurringExpense) => {
    setEditingRecurring(recurring);
    setIsRecurringModalOpen(true);
  }, []);

  const openViewActivityModal = useCallback((activity: ActivityEvent) => {
    setViewingActivity(activity);
  }, []);

  const openRecordSettlementModal = useCallback((debt?: SimplifiedDebt) => {
    if (debt) {
      setSettlingDebt(debt);
    } else {
      setSettlingDebt(null);
    }
    setIsSettlementModalOpen(true);
  }, []);

  const createExpense = useCallback(
    async (payload: CreateExpensePayload): Promise<Expense> => {
      if (!currentUser) {
        throw new Error('You must be logged in as a flatmate to record expenses.');
      }
      try {
        setError(null);
        const result = await expenseService.createExpense(payload, {
          userId: currentUser.id,
          userName: currentUser.name,
        });
        setExpenses((prev) => [result, ...prev.filter((e) => e.id !== result.id)]);
        setIsExpenseModalOpen(false);
        return result;
      } catch (err: any) {
        const msg = err?.message || 'Failed to create expense';
        setError(msg);
        throw err;
      }
    },
    [currentUser]
  );

  const updateExpense = useCallback(
    async (id: string, payload: UpdateExpensePayload): Promise<Expense> => {
      if (!currentUser) {
        throw new Error('You must be logged in as a flatmate to edit expenses.');
      }
      try {
        setError(null);
        const result = await expenseService.updateExpense(id, payload, {
          userId: currentUser.id,
          userName: currentUser.name,
        });
        setExpenses((prev) => prev.map((e) => (e.id === id ? result : e)));
        setIsExpenseModalOpen(false);
        setEditingExpense(null);
        if (viewingExpense && viewingExpense.id === id) {
          setViewingExpense(result);
        }
        return result;
      } catch (err: any) {
        const msg = err?.message || 'Failed to update expense';
        setError(msg);
        throw err;
      }
    },
    [currentUser, viewingExpense]
  );

  const deleteExpense = useCallback(
    async (id: string): Promise<void> => {
      if (!currentUser) {
        throw new Error('You must be logged in as a flatmate to delete expenses.');
      }
      try {
        setError(null);
        setExpenses((prev) => prev.filter((e) => e.id !== id));
        setDeletingExpense(null);
        setViewingExpense(null);
        await expenseService.deleteExpense(id, {
          userId: currentUser.id,
          userName: currentUser.name,
        });
      } catch (err: any) {
        const msg = err?.message || 'Failed to delete expense';
        setError(msg);
        throw err;
      }
    },
    [currentUser]
  );

  const createRecurringExpense = useCallback(
    async (payload: CreateRecurringPayload): Promise<RecurringExpense> => {
      if (!currentUser) {
        throw new Error('You must be logged in as a flatmate to create recurring bills.');
      }
      try {
        setError(null);
        const result = await recurringService.createRecurringExpense(payload, {
          userId: currentUser.id,
          userName: currentUser.name,
        });
        setRecurringExpenses((prev) => [result, ...prev.filter((r) => r.id !== result.id)]);
        setIsRecurringModalOpen(false);
        return result;
      } catch (err: any) {
        const msg = err?.message || 'Failed to create recurring expense';
        setError(msg);
        throw err;
      }
    },
    [currentUser]
  );

  const updateRecurringExpense = useCallback(
    async (id: string, payload: UpdateRecurringPayload): Promise<RecurringExpense> => {
      if (!currentUser) {
        throw new Error('You must be logged in as a flatmate to edit recurring bills.');
      }
      try {
        setError(null);
        const result = await recurringService.updateRecurringExpense(id, payload, {
          userId: currentUser.id,
          userName: currentUser.name,
        });
        setRecurringExpenses((prev) => prev.map((r) => (r.id === id ? result : r)));
        setIsRecurringModalOpen(false);
        setEditingRecurring(null);
        return result;
      } catch (err: any) {
        const msg = err?.message || 'Failed to update recurring expense';
        setError(msg);
        throw err;
      }
    },
    [currentUser]
  );

  const toggleRecurringActive = useCallback(
    async (id: string, isActive: boolean): Promise<RecurringExpense> => {
      if (!currentUser) {
        throw new Error('You must be logged in as a flatmate to change recurring status.');
      }
      try {
        setError(null);
        setRecurringExpenses((prev) =>
          prev.map((r) => (r.id === id ? { ...r, isActive } : r))
        );
        return await recurringService.toggleActive(id, isActive, {
          userId: currentUser.id,
          userName: currentUser.name,
        });
      } catch (err: any) {
        const msg = err?.message || 'Failed to update recurring status';
        setError(msg);
        throw err;
      }
    },
    [currentUser]
  );

  const deleteRecurringExpense = useCallback(
    async (id: string): Promise<void> => {
      if (!currentUser) {
        throw new Error('You must be logged in as a flatmate to delete recurring bill.');
      }
      try {
        setError(null);
        setRecurringExpenses((prev) => prev.filter((r) => r.id !== id));
        await recurringService.deleteRecurringExpense(id, {
          userId: currentUser.id,
          userName: currentUser.name,
        });
      } catch (err: any) {
        const msg = err?.message || 'Failed to delete recurring bill';
        setError(msg);
        throw err;
      }
    },
    [currentUser]
  );

  const generateRecurringOccurrence = useCallback(
    async (recurringId: string, targetMonthKey?: string): Promise<Expense> => {
      if (!currentUser) {
        throw new Error('You must be logged in as a flatmate to generate recurring expenses.');
      }
      const targetMonth = targetMonthKey || selectedMonthKey;
      try {
        setError(null);
        const result = await recurringService.generateOccurrence(recurringId, targetMonth, {
          userId: currentUser.id,
          userName: currentUser.name,
        });
        setExpenses((prev) => [result, ...prev.filter((e) => e.id !== result.id)]);
        return result;
      } catch (err: any) {
        const msg = err?.message || 'Failed to generate recurring expense';
        setError(msg);
        throw err;
      }
    },
    [currentUser, selectedMonthKey]
  );

  const recordSettlement = useCallback(
    async (payload: RecordSettlementPayload): Promise<Settlement> => {
      if (!currentUser) {
        throw new Error('You must be logged in as a flatmate to record a settlement.');
      }
      try {
        setError(null);
        const result = await settlementService.recordSettlement(payload, {
          userId: currentUser.id,
          userName: currentUser.name,
        });
        setSettlements((prev) => [result, ...prev.filter((s) => s.id !== result.id)]);
        setIsSettlementModalOpen(false);
        setSettlingDebt(null);
        return result;
      } catch (err: any) {
        const msg = err?.message || 'Failed to record settlement';
        setError(msg);
        throw err;
      }
    },
    [currentUser]
  );

  const deleteSettlement = useCallback(
    async (id: string): Promise<void> => {
      if (!currentUser) {
        throw new Error('You must be logged in to delete a settlement.');
      }
      try {
        setError(null);
        setSettlements((prev) => prev.filter((s) => s.id !== id));
        await settlementService.deleteSettlement(id, {
          userId: currentUser.id,
          userName: currentUser.name,
        });
      } catch (err: any) {
        const msg = err?.message || 'Failed to delete settlement';
        setError(msg);
        throw err;
      }
    },
    [currentUser]
  );

  const refreshData = async () => {
    const freshExpenses = await expenseService.getExpenses();
    setExpenses(freshExpenses);
    const freshSettlements = await settlementService.getSettlements();
    setSettlements(freshSettlements);
    const freshRecurring = await recurringService.getRecurringExpenses();
    setRecurringExpenses(freshRecurring);
    const freshActivities = await activityService.getActivityLogs();
    setActivityEvents(freshActivities);
  };

  // Financial aggregates & real-time balance calculations
  const totalExpensesAmount = useMemo(() => {
    return expenses.reduce((sum, e) => sum + e.amount, 0);
  }, [expenses]);

  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth();

  const currentMonthAmount = useMemo(() => {
    return expenses.reduce((sum, e) => {
      const d = new Date(e.date);
      if (d.getFullYear() === currentYear && d.getMonth() === currentMonth) {
        return sum + e.amount;
      }
      return sum;
    }, 0);
  }, [expenses, currentYear, currentMonth]);

  // Real-time Net Balance & Who Owes Whom Data (Full ledger - NOT reset by month)
  const balanceData = useMemo(() => {
    return calculateHouseholdBalances(flatmates, expenses, settlements);
  }, [flatmates, expenses, settlements]);

  // Current logged in user specifics
  const myContribution = useMemo(() => {
    if (!currentUser) return 0;
    return expenses
      .filter((e) => e.paidBy.userId === currentUser.id)
      .reduce((sum, e) => sum + e.amount, 0);
  }, [expenses, currentUser]);

  const myContributionThisMonth = useMemo(() => {
    if (!currentUser) return 0;
    return expenses
      .filter((e) => {
        if (e.paidBy.userId !== currentUser.id) return false;
        const d = new Date(e.date);
        return d.getFullYear() === currentYear && d.getMonth() === currentMonth;
      })
      .reduce((sum, e) => sum + e.amount, 0);
  }, [expenses, currentUser, currentYear, currentMonth]);

  const myBalance = useMemo(() => {
    if (!currentUser || !balanceData.memberBalances[currentUser.id]) return 0;
    return balanceData.memberBalances[currentUser.id].netBalanceRupees;
  }, [currentUser, balanceData]);

  // Monthly Reporting Data for selectedMonthKey (Reporting View)
  const monthlyReport = useMemo<MonthlyReportData>(() => {
    const [yStr, mStr] = selectedMonthKey.split('-');
    const year = parseInt(yStr, 10);
    const monthIndex = parseInt(mStr, 10) - 1;

    const monthDate = new Date(year, monthIndex, 1);
    const monthName = new Intl.DateTimeFormat('en-US', {
      month: 'long',
      year: 'numeric',
    }).format(monthDate);

    // 1. Filter expenses belonging to selected month
    const monthExpenses = expenses.filter((e) => {
      const d = new Date(e.date);
      return d.getFullYear() === year && d.getMonth() === monthIndex;
    });

    // Total month spend in Paise & Rupees
    const totalAmountPaise = monthExpenses.reduce((sum, e) => sum + e.amountPaise, 0);
    const totalAmount = monthExpenses.reduce((sum, e) => sum + e.amount, 0);

    // 2. Category totals for this month (ONLY categories with expenses > 0!)
    const categoryMap = new Map<ExpenseCategory, { amount: number; amountPaise: number; count: number }>();
    monthExpenses.forEach((e) => {
      const curr = categoryMap.get(e.category) || { amount: 0, amountPaise: 0, count: 0 };
      categoryMap.set(e.category, {
        amount: curr.amount + e.amount,
        amountPaise: curr.amountPaise + e.amountPaise,
        count: curr.count + 1,
      });
    });

    const categorySummaries: MonthlyCategorySummary[] = Array.from(categoryMap.entries())
      .map(([category, stats]) => ({
        category,
        amount: stats.amount,
        amountPaise: stats.amountPaise,
        count: stats.count,
        percentage: totalAmount > 0 ? (stats.amount / totalAmount) * 100 : 0,
      }))
      .sort((a, b) => b.amount - a.amount);

    // 3. Member contributions, shares, and monthly net for each flatmate
    const memberSummaries: MonthlyMemberSummary[] = flatmates.map((f) => {
      // Total paid by member this month
      const totalPaid = monthExpenses
        .filter((e) => e.paidBy.userId === f.id)
        .reduce((sum, e) => sum + e.amount, 0);

      // Total share of member this month
      const totalShare = monthExpenses.reduce((sum, e) => {
        const split = e.splits.find((s) => s.userId === f.id);
        return sum + (split ? split.owedAmount : 0);
      }, 0);

      return {
        userId: f.id,
        userName: f.name,
        totalPaid,
        totalShare,
        netBalance: totalPaid - totalShare,
      };
    });

    return {
      monthKey: selectedMonthKey,
      monthName,
      expenses: monthExpenses,
      totalAmount,
      totalAmountPaise,
      categorySummaries,
      memberSummaries,
    };
  }, [selectedMonthKey, expenses, flatmates]);

  return (
    <ExpenseContext.Provider
      value={{
        expenses,
        settlements,
        recurringExpenses,
        activityEvents,
        isLoading,
        isLiveConnected,
        setIsLiveConnected,
        error,
        totalExpensesCount: expenses.length,
        totalExpensesAmount,
        currentMonthAmount,
        myContribution,
        myContributionThisMonth,
        myBalance,
        totalOutstandingAmount: balanceData.totalOutstandingRupees,
        isAllSettled: balanceData.isAllSettled,
        simplifiedDebts: balanceData.simplifiedDebts,
        balanceData,
        memberBalances: balanceData.memberBalances,

        selectedMonthKey,
        setSelectedMonthKey,
        goToPreviousMonth,
        goToNextMonth,
        goToCurrentMonth,
        monthlyReport,

        isExpenseModalOpen,
        setIsExpenseModalOpen,
        editingExpense,
        setEditingExpense,
        viewingExpense,
        setViewingExpense,
        deletingExpense,
        setDeletingExpense,

        isRecurringModalOpen,
        setIsRecurringModalOpen,
        editingRecurring,
        setEditingRecurring,

        viewingActivity,
        setViewingActivity,

        isSettlementModalOpen,
        setIsSettlementModalOpen,
        settlingDebt,
        setSettlingDebt,

        addExpenseModalOpen: isExpenseModalOpen,
        setAddExpenseModalOpen: setIsExpenseModalOpen,

        openCreateExpenseModal,
        openEditExpenseModal,
        openViewExpenseModal,
        openDeleteExpenseModal,
        openCreateRecurringModal,
        openEditRecurringModal,
        openViewActivityModal,
        openRecordSettlementModal,
        createExpense,
        updateExpense,
        deleteExpense,
        createRecurringExpense,
        updateRecurringExpense,
        toggleRecurringActive,
        deleteRecurringExpense,
        generateRecurringOccurrence,
        recordSettlement,
        deleteSettlement,
        refreshData,
      }}
    >
      {children}
    </ExpenseContext.Provider>
  );
};

export const useExpenses = (): ExpenseContextType => {
  const context = useContext(ExpenseContext);
  if (!context) {
    throw new Error('useExpenses must be used within an ExpenseProvider');
  }
  return context;
};

