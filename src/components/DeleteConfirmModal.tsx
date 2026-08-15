import React, { useState } from 'react';
import { useExpenses } from '../hooks/useExpenses';
import { formatRupees } from '../utils/money';
import { formatDate } from '../utils/formatters';
import { CategoryIcon } from './CategoryIcon';
import { AlertTriangle, Trash2, X } from 'lucide-react';

export const DeleteConfirmModal: React.FC = () => {
  const { deletingExpense, setDeletingExpense, deleteExpense } = useExpenses();
  const [isDeleting, setIsDeleting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  if (!deletingExpense) return null;

  const handleConfirm = async () => {
    if (isDeleting) return;
    setIsDeleting(true);
    setError(null);
    try {
      await deleteExpense(deletingExpense.id);
      setDeletingExpense(null);
    } catch (err: any) {
      setError(err?.message || 'Failed to delete expense');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md overflow-y-auto animate-in fade-in duration-150">
      <div className="w-full max-w-md rounded-2xl bg-[#11121C] border border-rose-500/30 shadow-2xl overflow-hidden my-auto animate-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="p-5 border-b border-white/[0.07] flex items-center justify-between bg-rose-500/[0.04]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-400">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white tracking-tight">
                Delete Expense
              </h2>
              <p className="text-xs text-[#8A8B98]">
                This action will archive this transaction
              </p>
            </div>
          </div>
          <button
            disabled={isDeleting}
            onClick={() => setDeletingExpense(null)}
            className="p-1.5 rounded-lg text-[#6B6C7B] hover:text-white hover:bg-white/[0.06] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            title="Cancel"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-4">
          <p className="text-xs text-[#A1A1AA] leading-relaxed">
            Are you sure you want to delete this expense? It will no longer be counted toward flatmate balance calculations or debt settlements.
          </p>

          {/* Expense card preview */}
          <div className="p-3.5 rounded-xl bg-[#0A0B10] border border-white/[0.06] flex items-center justify-between">
            <div className="flex items-center gap-3">
              <CategoryIcon category={deletingExpense.category} size="md" />
              <div>
                <span className="text-xs font-bold text-white block">
                  {deletingExpense.description}
                </span>
                <span className="text-[10px] text-[#8A8B98]">
                  Paid by {deletingExpense.paidBy.userName} • {formatDate(deletingExpense.date)}
                </span>
              </div>
            </div>
            <span className="text-sm font-bold font-mono-nums text-white">
              {formatRupees(deletingExpense.amount)}
            </span>
          </div>

          {error && (
            <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs">
              {error}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-white/[0.07] bg-[#141522]/80 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={() => setDeletingExpense(null)}
            disabled={isDeleting}
            className="px-4 py-2 rounded-xl bg-[#161724] hover:bg-[#1E1F30] text-xs font-medium text-[#A1A1AA] hover:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={isDeleting}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-bold shadow-[0_0_15px_rgba(244,63,94,0.3)] transition-all"
          >
            {isDeleting ? (
              <>
                <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Deleting...</span>
              </>
            ) : (
              <>
                <Trash2 className="w-3.5 h-3.5" />
                <span>Confirm Delete</span>
              </>
            )}
          </button>
        </div>

      </div>
    </div>
  );
};
