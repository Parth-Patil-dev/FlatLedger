import React, { useState, useEffect } from 'react';
import { useExpenses } from '../hooks/useExpenses';
import { useAuth } from '../hooks/useAuth';
import { EXPENSE_CATEGORIES } from '../lib/constants';
import { ExpenseCategory, SplitMode, ExpenseSplit, RecurringExpense } from '../types';
import { rupeesToPaise, paiseToRupees, formatRupees } from '../utils/money';
import { UserAvatar } from './UserAvatar';
import {
  X,
  Repeat,
  IndianRupee,
  Calendar,
  Layers,
  FileText,
  CheckCircle2,
  AlertCircle,
  Clock,
  Sparkles,
} from 'lucide-react';

export const RecurringExpenseModal: React.FC = () => {
  const {
    isRecurringModalOpen,
    setIsRecurringModalOpen,
    editingRecurring,
    createRecurringExpense,
    updateRecurringExpense,
  } = useExpenses();

  const { currentUser, flatmates } = useAuth();

  // Form State
  const [description, setDescription] = useState<string>('');
  const [amountInput, setAmountInput] = useState<string>('');
  const [category, setCategory] = useState<ExpenseCategory>('Rent');
  const [paidByUserId, setPaidByUserId] = useState<string>('');
  const [dueDay, setDueDay] = useState<number>(1);
  const [splitMode, setSplitMode] = useState<SplitMode>('equal');
  const [customShares, setCustomShares] = useState<Record<string, string>>({});
  const [notes, setNotes] = useState<string>('');
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // Initialize or reset form on open/edit
  useEffect(() => {
    if (!isRecurringModalOpen) {
      setFormError(null);
      return;
    }

    if (editingRecurring) {
      setDescription(editingRecurring.description);
      setAmountInput(editingRecurring.amount.toString());
      setCategory(editingRecurring.category);
      setPaidByUserId(editingRecurring.paidBy.userId);
      setDueDay(editingRecurring.dueDay || 1);
      setSplitMode(editingRecurring.splitMode);
      setNotes(editingRecurring.notes || '');

      const initialCustom: Record<string, string> = {};
      editingRecurring.splits.forEach((s) => {
        initialCustom[s.userId] = s.owedAmount.toString();
      });
      setCustomShares(initialCustom);
    } else {
      setDescription('');
      setAmountInput('');
      setCategory('Rent');
      setPaidByUserId(currentUser?.id || flatmates[0]?.id || '');
      setDueDay(1);
      setSplitMode('equal');
      setNotes('');

      const defaultShares: Record<string, string> = {};
      flatmates.forEach((f) => {
        defaultShares[f.id] = '0';
      });
      setCustomShares(defaultShares);
    }
  }, [isRecurringModalOpen, editingRecurring, currentUser, flatmates]);

  if (!isRecurringModalOpen) return null;

  const parsedAmount = parseFloat(amountInput) || 0;
  const totalPaise = rupeesToPaise(parsedAmount);

  // Equal splits calculation
  const equalSplits = () => {
    const count = flatmates.length || 3;
    const baseSharePaise = Math.floor(totalPaise / count);
    const remainder = totalPaise % count;

    return flatmates.map((member, index) => {
      const sharePaise = baseSharePaise + (index < remainder ? 1 : 0);
      return {
        userId: member.id,
        userName: member.name,
        owedAmountPaise: sharePaise,
        owedAmount: paiseToRupees(sharePaise),
      };
    });
  };

  // Custom splits calculation
  const calculateCustomSplits = () => {
    return flatmates.map((member) => {
      const shareVal = parseFloat(customShares[member.id] || '0') || 0;
      const sharePaise = rupeesToPaise(shareVal);
      return {
        userId: member.id,
        userName: member.name,
        owedAmountPaise: sharePaise,
        owedAmount: paiseToRupees(sharePaise),
      };
    });
  };

  const calculatedSplits = splitMode === 'equal' ? equalSplits() : calculateCustomSplits();
  const sumCustomPaise = calculatedSplits.reduce((sum, s) => sum + s.owedAmountPaise, 0);
  const isCustomSumMatching = splitMode === 'equal' || sumCustomPaise === totalPaise;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const trimmedDesc = description.trim();
    if (!trimmedDesc) {
      setFormError('Please enter a description (e.g., Rent, Internet bill).');
      return;
    }

    if (parsedAmount <= 0) {
      setFormError('Amount must be greater than ₹0.');
      return;
    }

    if (!paidByUserId) {
      setFormError('Please select who pays upfront for this recurring bill.');
      return;
    }

    if (dueDay < 1 || dueDay > 31) {
      setFormError('Due day must be between 1 and 31.');
      return;
    }

    if (splitMode === 'custom' && sumCustomPaise !== totalPaise) {
      const diff = Math.abs(paiseToRupees(totalPaise - sumCustomPaise));
      setFormError(
        `Custom splits sum (${formatRupees(paiseToRupees(sumCustomPaise))}) does not match total amount (${formatRupees(parsedAmount)}). Difference: ₹${diff.toFixed(2)}`
      );
      return;
    }

    const payer = flatmates.find((f) => f.id === paidByUserId);
    if (!payer) {
      setFormError('Invalid payer selected.');
      return;
    }

    try {
      setIsSubmitting(true);

      const payload = {
        description: trimmedDesc,
        amount: parsedAmount,
        category,
        paidBy: {
          userId: payer.id,
          userName: payer.name,
        },
        frequency: 'monthly' as const,
        dueDay,
        splitMode,
        splits: calculatedSplits,
        notes: notes.trim() || undefined,
      };

      if (editingRecurring) {
        await updateRecurringExpense(editingRecurring.id, payload);
      } else {
        await createRecurringExpense(payload);
      }
    } catch (err: any) {
      setFormError(err?.message || 'Failed to save recurring bill.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150">
      <div
        className="w-full max-w-lg rounded-2xl bg-[#12131D] border border-white/[0.1] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-white/[0.06] bg-[#0E0F17]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-400">
              <Repeat className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white tracking-tight">
                {editingRecurring ? 'Edit Recurring Bill' : 'New Recurring Expense'}
              </h2>
              <p className="text-xs text-[#8A8B98]">
                Monthly recurring household expense
              </p>
            </div>
          </div>

          <button
            disabled={isSubmitting}
            onClick={() => setIsRecurringModalOpen(false)}
            className="p-1.5 rounded-lg text-[#8A8B98] hover:text-white hover:bg-white/[0.06] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto flex-1 text-xs">
          
          {/* Error Banner */}
          {formError && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/25 flex items-start gap-2 text-rose-300">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{formError}</span>
            </div>
          )}

          {/* Description */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-semibold text-[#8A8B98] uppercase tracking-wider block">
              Bill Description *
            </label>
            <input
              type="text"
              id="recurring-input-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g., Flat Rent, High-Speed Fiber Internet, Maid"
              required
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#161724] border border-white/[0.08] text-white placeholder-[#6B6C7B] focus:outline-none focus:border-purple-500/60"
            />
          </div>

          {/* Amount & Due Day (Grid) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            
            {/* Amount */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold text-[#8A8B98] uppercase tracking-wider block">
                Monthly Amount (₹) *
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#8A8B98]">
                  <IndianRupee className="w-4 h-4" />
                </div>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  id="recurring-input-amount"
                  value={amountInput}
                  onChange={(e) => setAmountInput(e.target.value)}
                  placeholder="12000.00"
                  required
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-[#161724] border border-white/[0.08] text-white font-mono-nums font-bold focus:outline-none focus:border-purple-500/60"
                />
              </div>
            </div>

            {/* Due Day of Month */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold text-[#8A8B98] uppercase tracking-wider block">
                Due Day of Month (1-31) *
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#8A8B98]">
                  <Calendar className="w-4 h-4" />
                </div>
                <input
                  type="number"
                  min="1"
                  max="31"
                  id="recurring-input-dueday"
                  value={dueDay}
                  onChange={(e) => setDueDay(parseInt(e.target.value, 10) || 1)}
                  placeholder="1"
                  required
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-[#161724] border border-white/[0.08] text-white font-mono-nums font-bold focus:outline-none focus:border-purple-500/60"
                />
              </div>
            </div>

          </div>

          {/* Category & Payer (Grid) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            
            {/* Category */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold text-[#8A8B98] uppercase tracking-wider block">
                Category *
              </label>
              <select
                id="recurring-select-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
                className="w-full px-3 py-2.5 rounded-xl bg-[#161724] border border-white/[0.08] text-white focus:outline-none focus:border-purple-500/60"
              >
                {EXPENSE_CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Paid By */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold text-[#8A8B98] uppercase tracking-wider block">
                Payer (Upfront) *
              </label>
              <select
                id="recurring-select-payer"
                value={paidByUserId}
                onChange={(e) => setPaidByUserId(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-[#161724] border border-white/[0.08] text-white focus:outline-none focus:border-purple-500/60"
              >
                {flatmates.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name}
                  </option>
                ))}
              </select>
            </div>

          </div>

          {/* Frequency Callout (Fixed to monthly) */}
          <div className="p-3 rounded-xl bg-[#161724] border border-white/[0.05] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-purple-400" />
              <div>
                <span className="text-xs font-bold text-white block">
                  Billing Frequency: Monthly
                </span>
                <span className="text-[10px] text-[#8A8B98]">
                  Bills due every month on day {dueDay}
                </span>
              </div>
            </div>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold text-purple-300 bg-purple-500/15 border border-purple-500/25">
              Recurring Monthly
            </span>
          </div>

          {/* Split Mode Selector */}
          <div className="space-y-2 pt-2 border-t border-white/[0.05]">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-semibold text-[#8A8B98] uppercase tracking-wider block">
                Split Configuration
              </label>
              <div className="flex items-center gap-1 bg-[#161724] p-0.5 rounded-lg border border-white/[0.06]">
                <button
                  type="button"
                  onClick={() => setSplitMode('equal')}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors ${
                    splitMode === 'equal'
                      ? 'bg-purple-600 text-white font-bold'
                      : 'text-[#8A8B98] hover:text-white'
                  }`}
                >
                  1/3 Equal
                </button>
                <button
                  type="button"
                  onClick={() => setSplitMode('custom')}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors ${
                    splitMode === 'custom'
                      ? 'bg-purple-600 text-white font-bold'
                      : 'text-[#8A8B98] hover:text-white'
                  }`}
                >
                  Custom
                </button>
              </div>
            </div>

            {/* Split breakdown card */}
            <div className="space-y-2 p-3 rounded-xl bg-[#161724] border border-white/[0.06]">
              {calculatedSplits.map((split) => {
                const member = flatmates.find((f) => f.id === split.userId);
                return (
                  <div
                    key={split.userId}
                    className="flex items-center justify-between gap-3 p-1.5 rounded-lg bg-[#11121C]"
                  >
                    <div className="flex items-center gap-2">
                      <UserAvatar name={split.userName} color={member?.color} size="sm" />
                      <span className="text-xs font-medium text-white">{split.userName}</span>
                    </div>

                    {splitMode === 'equal' ? (
                      <span className="text-xs font-bold font-mono-nums text-white">
                        {formatRupees(split.owedAmount)}
                      </span>
                    ) : (
                      <div className="flex items-center gap-1">
                        <span className="text-[11px] text-[#8A8B98]">₹</span>
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          value={customShares[split.userId] || ''}
                          onChange={(e) =>
                            setCustomShares({
                              ...customShares,
                              [split.userId]: e.target.value,
                            })
                          }
                          className="w-24 px-2 py-1 rounded bg-[#1A1B2C] border border-white/[0.08] text-xs font-mono-nums text-white text-right focus:outline-none focus:border-purple-500/50"
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Notes */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-semibold text-[#8A8B98] uppercase tracking-wider block">
              Notes (Optional)
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g., Landlord bank account or WiFi account number"
              className="w-full px-3.5 py-2 rounded-xl bg-[#161724] border border-white/[0.08] text-white placeholder-[#6B6C7B] focus:outline-none focus:border-purple-500/60"
            />
          </div>

          {/* Form Actions */}
          <div className="pt-3 border-t border-white/[0.06] flex items-center justify-end gap-2.5">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => setIsRecurringModalOpen(false)}
              className="px-4 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.08] text-[#8A8B98] hover:text-white font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !isCustomSumMatching}
              className="px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white font-bold shadow-[0_0_20px_rgba(139,92,246,0.25)] transition-all flex items-center gap-1.5 cursor-pointer disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{editingRecurring ? 'Save Changes' : 'Create Recurring Bill'}</span>
                </>
              )}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};
