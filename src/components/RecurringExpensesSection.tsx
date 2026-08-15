import React, { useState } from 'react';
import { useExpenses } from '../hooks/useExpenses';
import { useAuth } from '../hooks/useAuth';
import { CategoryIcon } from './CategoryIcon';
import { UserAvatar } from './UserAvatar';
import { RecurringExpense } from '../types';
import { formatRupees } from '../utils/money';
import { formatDate } from '../utils/formatters';
import {
  Repeat,
  Plus,
  Calendar,
  CheckCircle2,
  AlertCircle,
  Power,
  Edit3,
  Trash2,
  Sparkles,
  ArrowRight,
  Clock,
} from 'lucide-react';

export const RecurringExpensesSection: React.FC = () => {
  const {
    recurringExpenses,
    selectedMonthKey,
    monthlyReport,
    openCreateRecurringModal,
    openEditRecurringModal,
    toggleRecurringActive,
    deleteRecurringExpense,
    generateRecurringOccurrence,
  } = useExpenses();

  const { flatmates } = useAuth();
  const [actionMessage, setActionMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [generatingId, setGeneratingId] = useState<string | null>(null);
  const [deletingRecurring, setDeletingRecurring] = useState<RecurringExpense | null>(null);

  const handleGenerate = async (recurring: RecurringExpense) => {
    if (generatingId) return;
    setActionMessage(null);
    setGeneratingId(recurring.id);
    try {
      const created = await generateRecurringOccurrence(recurring.id, selectedMonthKey);
      setActionMessage({
        type: 'success',
        text: `Successfully posted "${created.description}" (${formatRupees(created.amount)}) for ${monthlyReport.monthName}.`,
      });
    } catch (err: any) {
      setActionMessage({
        type: 'error',
        text: err?.message || 'Failed to generate recurring expense occurrence.',
      });
    } finally {
      setGeneratingId(null);
    }
  };

  const handleToggle = async (recurring: RecurringExpense) => {
    setActionMessage(null);
    try {
      const updated = await toggleRecurringActive(recurring.id, !recurring.isActive);
      setActionMessage({
        type: 'success',
        text: `Recurring bill "${updated.description}" is now ${updated.isActive ? 'active' : 'inactive'}.`,
      });
    } catch (err: any) {
      setActionMessage({
        type: 'error',
        text: err?.message || 'Failed to update status.',
      });
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingRecurring) return;
    const toDelete = deletingRecurring;
    setDeletingRecurring(null);
    setActionMessage(null);
    try {
      await deleteRecurringExpense(toDelete.id);
      setActionMessage({
        type: 'success',
        text: `Recurring bill "${toDelete.description}" was removed.`,
      });
    } catch (err: any) {
      setActionMessage({
        type: 'error',
        text: err?.message || 'Failed to delete recurring bill.',
      });
    }
  };

  return (
    <div className="space-y-4">
      
      {/* Action Notification Message */}
      {actionMessage && (
        <div
          className={`p-3.5 rounded-xl flex items-center justify-between text-xs transition-all ${
            actionMessage.type === 'success'
              ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-300'
              : 'bg-rose-500/10 border border-rose-500/20 text-rose-300'
          }`}
        >
          <div className="flex items-center gap-2">
            {actionMessage.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
            )}
            <span>{actionMessage.text}</span>
          </div>
          <button
            onClick={() => setActionMessage(null)}
            className="text-white/60 hover:text-white ml-2 text-[11px]"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Header with Add Action */}
      <div className="rounded-2xl bg-[#101118] border border-white/[0.07] p-5 space-y-4">
        
        <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-white/[0.06]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-400">
              <Repeat className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white tracking-tight">
                Recurring Household Expenses
              </h3>
              <p className="text-xs text-[#8A8B98]">
                Automated monthly flat templates (Rent, Wi-Fi, Utilities)
              </p>
            </div>
          </div>

          <button
            id="btn-add-recurring"
            onClick={openCreateRecurringModal}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold shadow-[0_0_20px_rgba(139,92,246,0.25)] transition-all cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Recurring Bill</span>
          </button>
        </div>

        {/* Recurring List */}
        {recurringExpenses.length === 0 ? (
          <div className="p-8 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-white/[0.04] border border-white/[0.08] flex items-center justify-center mx-auto text-[#6B6C7B]">
              <Repeat className="w-6 h-6" />
            </div>
            <h4 className="text-xs font-bold text-white">No recurring bills configured</h4>
            <p className="text-xs text-[#8A8B98] max-w-sm mx-auto">
              Set up regular monthly flat expenses like Rent (₹12,000) or Internet (₹899) to easily post them every month.
            </p>
            <button
              onClick={openCreateRecurringModal}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create First Recurring Bill</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {recurringExpenses.map((recurring) => {
              const payer = flatmates.find((f) => f.id === recurring.paidBy.userId);
              const isAlreadyGeneratedForMonth = recurring.generatedMonths.includes(selectedMonthKey);

              return (
                <div
                  key={recurring.id}
                  className={`p-4 rounded-2xl border transition-all ${
                    recurring.isActive
                      ? 'bg-[#131420] border-white/[0.06]'
                      : 'bg-[#0E0F17] border-white/[0.03] opacity-60'
                  }`}
                >
                  {/* Top Row: Description, Category & Status */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <CategoryIcon category={recurring.category} size="md" />
                      <div>
                        <h4 className="text-xs sm:text-sm font-bold text-white leading-tight">
                          {recurring.description}
                        </h4>
                        <span className="text-[11px] text-[#8A8B98]">
                          {recurring.category} • Monthly on day {recurring.dueDay}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                          recurring.isActive
                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                            : 'bg-white/[0.05] text-[#8A8B98] border-white/[0.08]'
                        }`}
                      >
                        {recurring.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                  </div>

                  {/* Middle Row: Amount, Paid By, Next Date */}
                  <div className="grid grid-cols-3 gap-2 mt-3.5 pt-3 border-t border-white/[0.04] text-xs">
                    <div>
                      <span className="text-[10px] text-[#8A8B98] block">Amount</span>
                      <span className="text-xs sm:text-sm font-bold font-mono-nums text-white">
                        {formatRupees(recurring.amount)}
                      </span>
                    </div>

                    <div>
                      <span className="text-[10px] text-[#8A8B98] block">Paid By</span>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <UserAvatar name={recurring.paidBy.userName} color={payer?.color} size="sm" />
                        <span className="text-xs font-medium text-white truncate">
                          {recurring.paidBy.userName}
                        </span>
                      </div>
                    </div>

                    <div>
                      <span className="text-[10px] text-[#8A8B98] block">Next Due Date</span>
                      <span className="text-xs font-mono-nums text-white/90">
                        {formatDate(recurring.nextDueDate)}
                      </span>
                    </div>
                  </div>

                  {/* Split Summary */}
                  <div className="mt-3 pt-2 text-[11px] text-[#8A8B98] flex items-center justify-between">
                    <span>
                      Split: {recurring.splitMode === 'equal' ? '1/3 Equal (₹' + (recurring.amount / 3).toFixed(2) + '/each)' : 'Custom distribution'}
                    </span>
                    {recurring.notes && (
                      <span className="truncate max-w-[140px] italic">
                        {recurring.notes}
                      </span>
                    )}
                  </div>

                  {/* Actions Row */}
                  <div className="mt-3.5 pt-3 border-t border-white/[0.04] flex flex-wrap items-center justify-between gap-2">
                    
                    {/* Occurrence Generation State / Action */}
                    {isAlreadyGeneratedForMonth ? (
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[11px] font-semibold">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Posted for {monthlyReport.monthName}</span>
                      </div>
                    ) : recurring.isActive ? (
                      <button
                        onClick={() => handleGenerate(recurring)}
                        disabled={generatingId === recurring.id}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-600/20 hover:bg-purple-600/30 border border-purple-500/30 text-purple-300 text-xs font-bold transition-all cursor-pointer"
                        title={`Post ${recurring.description} expense to ledger for ${monthlyReport.monthName}`}
                      >
                        <Sparkles className="w-3 h-3 text-purple-400" />
                        <span>Post for {monthlyReport.monthName}</span>
                      </button>
                    ) : (
                      <span className="text-[11px] text-[#6B6C7B] italic">
                        Activate to post occurrences
                      </span>
                    )}

                    {/* Secondary Tool Actions */}
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleToggle(recurring)}
                        className={`p-1.5 rounded-lg transition-colors ${
                          recurring.isActive
                            ? 'text-emerald-400 hover:bg-emerald-500/10'
                            : 'text-[#8A8B98] hover:text-white hover:bg-white/[0.06]'
                        }`}
                        title={recurring.isActive ? 'Deactivate' : 'Activate'}
                      >
                        <Power className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => openEditRecurringModal(recurring)}
                        className="p-1.5 rounded-lg text-[#8A8B98] hover:text-purple-400 hover:bg-purple-500/10 transition-colors"
                        title="Edit Recurring Bill"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => setDeletingRecurring(recurring)}
                        className="p-1.5 rounded-lg text-[#8A8B98] hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                        title="Remove Recurring Bill"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                  </div>

                </div>
              );
            })}
          </div>
        )}

      </div>

      {/* Delete Confirmation Modal */}
      {deletingRecurring && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="w-full max-w-md rounded-2xl bg-[#11121C] border border-rose-500/30 shadow-2xl p-5 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-400">
                <Trash2 className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Remove Recurring Bill</h3>
                <p className="text-xs text-[#8A8B98]">
                  Stop future automatic template occurrences
                </p>
              </div>
            </div>

            <p className="text-xs text-[#A1A1AA] leading-relaxed">
              Are you sure you want to remove recurring bill <strong className="text-white font-semibold">"{deletingRecurring.description}"</strong> ({formatRupees(deletingRecurring.amount)}/month)? Existing ledger expenses already posted will not be deleted.
            </p>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setDeletingRecurring(null)}
                className="px-4 py-2 rounded-xl bg-[#161724] hover:bg-[#1E1F30] text-xs font-medium text-[#A1A1AA] hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-[0_0_15px_rgba(244,63,94,0.3)] transition-all cursor-pointer"
              >
                Confirm Remove
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
