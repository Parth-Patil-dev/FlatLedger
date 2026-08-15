import React, { useState, useEffect, useMemo } from 'react';
import { useExpenses } from '../hooks/useExpenses';
import { useAuth } from '../hooks/useAuth';
import { EXPENSE_CATEGORIES } from '../lib/constants';
import { ExpenseCategory, SplitMode, ExpenseSplit } from '../types';
import { UserAvatar } from './UserAvatar';
import { CategoryIcon } from './CategoryIcon';
import { AttachmentUploader } from './AttachmentUploader';
import {
  rupeesToPaise,
  paiseToRupees,
  formatPaise,
  formatRupees,
  calculateEqualSplits,
  validateCustomSplits,
} from '../utils/money';
import {
  X,
  Plus,
  Receipt,
  AlertCircle,
  CheckCircle2,
  Calendar,
  IndianRupee,
  Users,
  Edit3,
  Sparkles,
  ArrowRight,
} from 'lucide-react';

const SUGGESTIONS = [
  'Monthly Groceries',
  'Electricity Bill',
  'Internet / Wi-Fi Bill',
  'Gas Cylinder Refill',
  'Flat Maintenance',
  'Drinking Water Cans',
  'Kitchen Staples',
  'Swiggy / Zomato Dinner',
];

export const ExpenseModal: React.FC = () => {
  const {
    isExpenseModalOpen,
    setIsExpenseModalOpen,
    editingExpense,
    setEditingExpense,
    createExpense,
    updateExpense,
  } = useExpenses();

  const { flatmates, currentUser } = useAuth();

  // Form State
  const [description, setDescription] = useState<string>('');
  const [amountStr, setAmountStr] = useState<string>('');
  const [category, setCategory] = useState<ExpenseCategory>('Groceries');
  const [paidByUserId, setPaidByUserId] = useState<string>('');
  const [date, setDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  const [splitMode, setSplitMode] = useState<SplitMode>('equal');
  const [customSharesStr, setCustomSharesStr] = useState<Record<string, string>>({});
  const [notes, setNotes] = useState<string>('');
  const [receiptUrl, setReceiptUrl] = useState<string | undefined>(undefined);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // Initialize or reset form when modal opens or editingExpense changes
  useEffect(() => {
    if (isExpenseModalOpen) {
      setFormError(null);
      if (editingExpense) {
        // Populate for edit
        setDescription(editingExpense.description);
        setAmountStr(editingExpense.amount.toString());
        setCategory(editingExpense.category);
        setPaidByUserId(editingExpense.paidBy.userId);
        setDate(editingExpense.date);
        setSplitMode(editingExpense.splitMode);
        setNotes(editingExpense.notes || '');
        setReceiptUrl(editingExpense.receiptUrl || undefined);

        const shares: Record<string, string> = {};
        editingExpense.splits.forEach((s) => {
          shares[s.userId] = s.owedAmount.toString();
        });
        setCustomSharesStr(shares);
      } else {
        // Reset for new creation
        setDescription('');
        setAmountStr('');
        setCategory('Groceries');
        setPaidByUserId(currentUser?.id || flatmates[0]?.id || '');
        setDate(new Date().toISOString().split('T')[0]);
        setSplitMode('equal');
        setNotes('');
        setReceiptUrl(undefined);
        setCustomSharesStr({});
      }
    }
  }, [isExpenseModalOpen, editingExpense, currentUser, flatmates]);

  // Parsed amount in paise
  const amountPaise = useMemo(() => {
    return rupeesToPaise(amountStr);
  }, [amountStr]);

  const amountRupees = useMemo(() => {
    return paiseToRupees(amountPaise);
  }, [amountPaise]);

  // Equal Splits computation
  const equalSplits = useMemo(() => {
    const members = flatmates.map((f) => ({ userId: f.id, userName: f.name }));
    return calculateEqualSplits(amountPaise, members);
  }, [amountPaise, flatmates]);

  // Custom Splits validation
  const customSplitsCalculation = useMemo(() => {
    const sharesPaise = flatmates.map((f) => {
      const val = customSharesStr[f.id] || '0';
      return rupeesToPaise(val);
    });

    const validation = validateCustomSplits(amountPaise, sharesPaise);

    const splits: ExpenseSplit[] = flatmates.map((f, i) => {
      const sharePaise = sharesPaise[i];
      const shareRupees = paiseToRupees(sharePaise);
      const pct = amountPaise > 0 ? (sharePaise / amountPaise) * 100 : 0;
      return {
        userId: f.id,
        userName: f.name,
        owedAmountPaise: sharePaise,
        owedAmount: shareRupees,
        percentage: Number(pct.toFixed(2)),
      };
    });

    return {
      validation,
      splits,
    };
  }, [amountPaise, customSharesStr, flatmates]);

  // Auto-fill custom shares when switching to custom mode if empty
  const handleSwitchToCustom = () => {
    setSplitMode('custom');
    if (Object.keys(customSharesStr).length === 0 || Object.values(customSharesStr).every((v) => !v)) {
      const newShares: Record<string, string> = {};
      equalSplits.forEach((s) => {
        newShares[s.userId] = s.owedAmount.toString();
      });
      setCustomSharesStr(newShares);
    }
  };

  const handleCustomShareChange = (userId: string, val: string) => {
    // Only allow positive numbers and up to 2 decimal places
    if (val === '' || /^\d*\.?\d{0,2}$/.test(val)) {
      setCustomSharesStr((prev) => ({
        ...prev,
        [userId]: val,
      }));
    }
  };

  const handleFillRemaining = (targetUserId: string) => {
    const otherSumPaise = flatmates.reduce((sum, f) => {
      if (f.id === targetUserId) return sum;
      const val = customSharesStr[f.id] || '0';
      return sum + rupeesToPaise(val);
    }, 0);

    const remainingPaise = Math.max(0, amountPaise - otherSumPaise);
    setCustomSharesStr((prev) => ({
      ...prev,
      [targetUserId]: paiseToRupees(remainingPaise).toFixed(2),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setFormError(null);

    const trimmedDesc = description.trim();
    if (!trimmedDesc) {
      setFormError('Please enter a description for this expense.');
      return;
    }

    if (amountPaise <= 0) {
      setFormError('Please enter an amount greater than zero.');
      return;
    }

    const payer = flatmates.find((f) => f.id === paidByUserId);
    if (!payer) {
      setFormError('Please select who paid for this expense.');
      return;
    }

    if (!date) {
      setFormError('Please select a valid date.');
      return;
    }

    let finalSplits: ExpenseSplit[] = [];

    if (splitMode === 'equal') {
      finalSplits = equalSplits;
    } else {
      const { validation, splits } = customSplitsCalculation;
      if (!validation.isValid) {
        if (validation.differencePaise > 0) {
          setFormError(
            `Custom split total is short by ${formatPaise(validation.differencePaise)}. All member shares must equal ${formatPaise(amountPaise)}.`
          );
        } else {
          setFormError(
            `Custom split total exceeds expense by ${formatPaise(Math.abs(validation.differencePaise))}. All member shares must equal ${formatPaise(amountPaise)}.`
          );
        }
        return;
      }
      finalSplits = splits;
    }

    setIsSubmitting(true);
    try {
      if (editingExpense) {
        await updateExpense(editingExpense.id, {
          description: trimmedDesc,
          amount: amountRupees,
          category,
          paidBy: { userId: payer.id, userName: payer.name },
          date,
          splitMode,
          splits: finalSplits,
          notes,
          receiptUrl,
        });
      } else {
        await createExpense({
          description: trimmedDesc,
          amount: amountRupees,
          category,
          paidBy: { userId: payer.id, userName: payer.name },
          date,
          splitMode,
          splits: finalSplits,
          notes,
          receiptUrl,
        });
      }
      setIsExpenseModalOpen(false);
      setEditingExpense(null);
    } catch (err: any) {
      setFormError(err?.message || 'Failed to save expense');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isExpenseModalOpen) return null;

  const isCustomValid =
    splitMode === 'equal' || customSplitsCalculation.validation.isValid;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md overflow-y-auto animate-in fade-in duration-150">
      <div className="w-full max-w-xl rounded-2xl bg-[#11121C] border border-white/[0.1] shadow-2xl overflow-hidden my-auto animate-in zoom-in-95 duration-150 flex flex-col max-h-[92vh]">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between p-5 border-b border-white/[0.07] bg-[#141522]/80 sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-400">
              {editingExpense ? <Edit3 className="w-4 h-4" /> : <Receipt className="w-4 h-4" />}
            </div>
            <div>
              <h2 className="text-base font-bold text-white tracking-tight">
                {editingExpense ? 'Edit Shared Expense' : 'Record New Expense'}
              </h2>
              <p className="text-xs text-[#8A8B98]">
                {editingExpense
                  ? 'Update expense details and split allocations'
                  : 'Track household bill or shared purchase across flatmates'}
              </p>
            </div>
          </div>
          <button
            disabled={isSubmitting}
            onClick={() => {
              setIsExpenseModalOpen(false);
              setEditingExpense(null);
            }}
            className="p-1.5 rounded-lg text-[#6B6C7B] hover:text-white hover:bg-white/[0.06] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body / Scrollable Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-5 overflow-y-auto flex-1">
          
          {/* Error Alert if any */}
          {formError && (
            <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/25 text-rose-300 text-xs flex items-start gap-2.5 animate-in fade-in">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400 mt-0.5" />
              <span>{formError}</span>
            </div>
          )}

          {/* Amount & Date Row */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5 items-start">
            
            {/* Amount Field */}
            <div className="sm:col-span-7 space-y-1.5">
              <label className="text-xs font-semibold text-[#A1A1AA] uppercase tracking-wider block">
                Total Amount <span className="text-rose-400">*</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-purple-400 font-bold text-base">
                  ₹
                </div>
                <input
                  type="text"
                  inputMode="decimal"
                  id="expense-amount-input"
                  value={amountStr}
                  disabled={isSubmitting}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val === '' || /^\d*\.?\d{0,2}$/.test(val)) {
                      setAmountStr(val);
                    }
                  }}
                  placeholder="0.00"
                  autoFocus={!editingExpense}
                  className="w-full pl-8 pr-4 py-2.5 rounded-xl bg-[#0A0B10] border border-white/[0.09] focus:border-purple-500/60 focus:bg-[#0D0E15] text-white font-mono-nums text-lg font-bold placeholder-[#4A4B5A] focus:outline-none transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                />
              </div>
              {amountPaise > 0 && (
                <div className="text-[11px] text-[#8A8B98] flex items-center justify-between px-1">
                  <span>Formatted:</span>
                  <span className="font-semibold text-purple-300 font-mono-nums">
                    {formatPaise(amountPaise)} ({amountPaise} paise)
                  </span>
                </div>
              )}
            </div>

            {/* Date Field */}
            <div className="sm:col-span-5 space-y-1.5">
              <label className="text-xs font-semibold text-[#A1A1AA] uppercase tracking-wider block">
                Date <span className="text-rose-400">*</span>
              </label>
              <div className="relative">
                <input
                  type="date"
                  id="expense-date-input"
                  value={date}
                  disabled={isSubmitting}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0A0B10] border border-white/[0.09] focus:border-purple-500/60 text-white text-xs font-medium focus:outline-none transition-all [color-scheme:dark] disabled:opacity-50 disabled:cursor-not-allowed"
                />
              </div>
            </div>

          </div>

          {/* Description Field */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#A1A1AA] uppercase tracking-wider block">
              Description / Title <span className="text-rose-400">*</span>
            </label>
            <input
              type="text"
              id="expense-description-input"
              value={description}
              disabled={isSubmitting}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Weekly Groceries, Electricity Bill, Internet"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#0A0B10] border border-white/[0.09] focus:border-purple-500/60 focus:bg-[#0D0E15] text-white text-xs placeholder-[#4A4B5A] focus:outline-none transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            />

            {/* Quick Suggestions */}
            {!editingExpense && !description && (
              <div className="flex items-center gap-1.5 overflow-x-auto py-1 text-[10px] text-[#8A8B98]">
                <span className="shrink-0 text-[#6B6C7B]">Suggestions:</span>
                {SUGGESTIONS.slice(0, 4).map((sugg) => (
                  <button
                    key={sugg}
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => setDescription(sugg)}
                    className="px-2 py-0.5 rounded-md bg-[#161724] hover:bg-purple-500/20 text-[#A1A1AA] hover:text-purple-300 border border-white/[0.05] whitespace-nowrap transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {sugg}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Category Selection Grid (10 Required Categories) */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-[#A1A1AA] uppercase tracking-wider block">
              Category
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {EXPENSE_CATEGORIES.map((cat) => {
                const isSelected = category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => setCategory(cat.id)}
                    className={`p-2 rounded-xl border flex flex-col items-center justify-center gap-1.5 transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
                      isSelected
                        ? 'bg-purple-500/20 border-purple-500/50 shadow-[0_0_12px_rgba(139,92,246,0.2)]'
                        : 'bg-[#0E0F17] hover:bg-[#151624] border-white/[0.06] hover:border-white/[0.12]'
                    }`}
                  >
                    <CategoryIcon category={cat.id} size="sm" />
                    <span
                      className={`text-[11px] font-medium truncate ${
                        isSelected ? 'text-white font-semibold' : 'text-[#8A8B98]'
                      }`}
                    >
                      {cat.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Paid By Selection (Parth, Himanshu, Rudra) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-[#A1A1AA] uppercase tracking-wider block">
                Paid By <span className="text-rose-400">*</span>
              </label>
              <span className="text-[11px] text-[#6B6C7B]">
                Who made the actual payment
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              {flatmates.map((flatmate) => {
                const isSelected = paidByUserId === flatmate.id;
                return (
                  <button
                    key={flatmate.id}
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => setPaidByUserId(flatmate.id)}
                    className={`p-3 rounded-xl border flex items-center gap-2.5 text-left transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
                      isSelected
                        ? 'bg-[#18192A] border-purple-500/50 shadow-[0_0_15px_rgba(139,92,246,0.18)]'
                        : 'bg-[#0E0F17] hover:bg-[#141522] border-white/[0.06]'
                    }`}
                  >
                    <UserAvatar name={flatmate.name} color={flatmate.color} size="sm" />
                    <div className="truncate">
                      <span className="text-xs font-bold text-white block truncate">
                        {flatmate.name}
                      </span>
                      <span className="text-[10px] text-[#6B6C7B]">
                        {isSelected ? 'Selected Payer' : 'Flatmate'}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Split Mode Section (Equal vs Custom) */}
          <div className="space-y-3 pt-2 border-t border-white/[0.06]">
            
            {/* Split Mode Toggle Tabs */}
            <div className="flex items-center justify-between">
              <div>
                <label className="text-xs font-semibold text-[#A1A1AA] uppercase tracking-wider block">
                  Split Allocation
                </label>
                <span className="text-[11px] text-[#6B6C7B]">
                  Equal 1/3 split or custom amounts
                </span>
              </div>

              <div className="flex items-center p-1 rounded-xl bg-[#0A0B10] border border-white/[0.08]">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => setSplitMode('equal')}
                  className={`px-3 py-1 text-xs font-medium rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
                    splitMode === 'equal'
                      ? 'bg-purple-600 text-white shadow-sm font-semibold'
                      : 'text-[#8A8B98] hover:text-white'
                  }`}
                >
                  Equal (1/3)
                </button>
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={handleSwitchToCustom}
                  className={`px-3 py-1 text-xs font-medium rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
                    splitMode === 'custom'
                      ? 'bg-purple-600 text-white shadow-sm font-semibold'
                      : 'text-[#8A8B98] hover:text-white'
                  }`}
                >
                  Custom Shares
                </button>
              </div>
            </div>

            {/* Split Details Container */}
            {splitMode === 'equal' ? (
              <div className="p-3.5 rounded-xl bg-[#0A0B10] border border-white/[0.06] space-y-2.5">
                <div className="flex items-center justify-between text-[11px] text-[#8A8B98] pb-2 border-b border-white/[0.04]">
                  <span>Member Share Breakdown (3 Flatmates)</span>
                  <span className="text-emerald-400 font-medium flex items-center gap-1 font-mono-nums">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Exact 100% Balanced
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {equalSplits.map((split) => (
                    <div
                      key={split.userId}
                      className="p-2.5 rounded-lg bg-[#11121E] border border-white/[0.04] flex items-center justify-between"
                    >
                      <div className="flex items-center gap-2 truncate">
                        <UserAvatar
                          name={split.userName}
                          color={flatmates.find((f) => f.id === split.userId)?.color}
                          size="sm"
                        />
                        <span className="text-xs font-medium text-white truncate">
                          {split.userName}
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="text-xs font-bold text-white font-mono-nums block">
                          {formatRupees(split.owedAmount)}
                        </span>
                        <span className="text-[10px] text-[#6B6C7B]">
                          {split.percentage}%
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                {amountPaise > 0 && (
                  <div className="text-[11px] text-[#6B6C7B] text-center pt-1">
                    Sum of 3 shares equals exactly{' '}
                    <strong className="text-white font-mono-nums">
                      {formatPaise(amountPaise)}
                    </strong>
                  </div>
                )}
              </div>
            ) : (
              <div className="p-3.5 rounded-xl bg-[#0A0B10] border border-white/[0.06] space-y-3">
                
                {/* Custom split status bar */}
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#8A8B98]">Custom Shares Total</span>
                  <div className="flex items-center gap-2">
                    <span className="font-bold font-mono-nums text-white">
                      {formatPaise(customSplitsCalculation.validation.sumPaise)} /{' '}
                      {formatPaise(amountPaise)}
                    </span>
                    {customSplitsCalculation.validation.isValid ? (
                      <span className="text-emerald-400 text-[11px] font-semibold bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                        Exact Match
                      </span>
                    ) : customSplitsCalculation.validation.differencePaise > 0 ? (
                      <span className="text-amber-400 text-[11px] font-semibold bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                        {formatPaise(customSplitsCalculation.validation.differencePaise)} remaining
                      </span>
                    ) : (
                      <span className="text-rose-400 text-[11px] font-semibold bg-rose-500/10 px-2 py-0.5 rounded border border-rose-500/20">
                        {formatPaise(Math.abs(customSplitsCalculation.validation.differencePaise))} over total
                      </span>
                    )}
                  </div>
                </div>

                {/* Individual member share inputs */}
                <div className="space-y-2">
                  {flatmates.map((flatmate) => {
                    const currentVal = customSharesStr[flatmate.id] || '';
                    return (
                      <div
                        key={flatmate.id}
                        className="p-2.5 rounded-xl bg-[#11121E] border border-white/[0.05] flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-2.5">
                          <UserAvatar
                            name={flatmate.name}
                            color={flatmate.color}
                            size="sm"
                          />
                          <span className="text-xs font-bold text-white">
                            {flatmate.name}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={isSubmitting}
                            onClick={() => handleFillRemaining(flatmate.id)}
                            className="text-[10px] text-purple-400 hover:text-purple-300 bg-purple-500/10 hover:bg-purple-500/20 px-2 py-1 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            title="Assign remaining balance to this person"
                          >
                            Fill Balance
                          </button>
                          <div className="relative w-28">
                            <span className="absolute inset-y-0 left-0 pl-2.5 flex items-center text-purple-400 text-xs font-bold pointer-events-none">
                              ₹
                            </span>
                            <input
                              type="text"
                              inputMode="decimal"
                              value={currentVal}
                              disabled={isSubmitting}
                              onChange={(e) =>
                                handleCustomShareChange(flatmate.id, e.target.value)
                              }
                              placeholder="0.00"
                              className="w-full pl-6 pr-2.5 py-1.5 rounded-lg bg-[#0A0B10] border border-white/[0.08] text-white text-xs font-bold font-mono-nums text-right focus:border-purple-500/50 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

              </div>
            )}

          </div>

          {/* Attachment (Bill / Screenshot / Camera Proof) */}
          <div className="pt-2">
            <AttachmentUploader
              receiptUrl={receiptUrl}
              onChange={setReceiptUrl}
              disabled={isSubmitting}
            />
          </div>

          {/* Optional Notes */}
          <div className="space-y-1.5 pt-2">
            <label className="text-xs font-semibold text-[#8A8B98] uppercase tracking-wider block">
              Notes (Optional)
            </label>
            <input
              type="text"
              id="expense-notes-input"
              value={notes}
              disabled={isSubmitting}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Paid via UPI, includes delivery charge"
              className="w-full px-3.5 py-2 rounded-xl bg-[#0A0B10] border border-white/[0.08] text-white text-xs placeholder-[#4A4B5A] focus:outline-none focus:border-purple-500/50 disabled:opacity-50 disabled:cursor-not-allowed"
            />
          </div>

          {/* Form Actions Footer */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/[0.07]">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => {
                setIsExpenseModalOpen(false);
                setEditingExpense(null);
              }}
              className="px-4 py-2.5 rounded-xl bg-[#161724] hover:bg-[#1E1F30] text-xs font-medium text-[#A1A1AA] hover:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Cancel
            </button>
            <button
              type="submit"
              id="btn-submit-expense"
              disabled={isSubmitting || !isCustomValid || amountPaise <= 0 || !description.trim()}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-bold shadow-[0_0_20px_rgba(139,92,246,0.3)] transition-all"
            >
              {isSubmitting ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Saving Expense...</span>
                </>
              ) : (
                <>
                  {editingExpense ? <Edit3 className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                  <span>{editingExpense ? 'Save Changes' : 'Record Expense'}</span>
                </>
              )}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
