import React, { useState } from 'react';
import { useExpenses } from '../hooks/useExpenses';
import { useAuth } from '../hooks/useAuth';
import { UserAvatar } from './UserAvatar';
import { CategoryIcon } from './CategoryIcon';
import { ImageViewerModal } from './ImageViewerModal';
import { formatRupees, formatPaise } from '../utils/money';
import { formatDate, formatRelativeTime } from '../utils/formatters';
import {
  X,
  Edit3,
  Trash2,
  Calendar,
  Clock,
  User,
  Users,
  FileText,
  Receipt,
  Sparkles,
  ShieldCheck,
  Image as ImageIcon,
  Eye,
  Download,
} from 'lucide-react';

export const ExpenseDetailsModal: React.FC = () => {
  const {
    viewingExpense,
    setViewingExpense,
    openEditExpenseModal,
    openDeleteExpenseModal,
  } = useExpenses();
  const { flatmates, currentUser } = useAuth();
  const [isViewerOpen, setIsViewerOpen] = useState<boolean>(false);

  if (!viewingExpense) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md overflow-y-auto animate-in fade-in duration-150">
      <div className="w-full max-w-lg rounded-2xl bg-[#11121C] border border-white/[0.1] shadow-2xl overflow-hidden my-auto animate-in zoom-in-95 duration-150 space-y-0">
        
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-white/[0.07] bg-[#141522]/80">
          <div className="flex items-center gap-3">
            <CategoryIcon category={viewingExpense.category} size="lg" />
            <div>
              <span className="text-[10px] uppercase font-bold tracking-wider text-purple-400 block">
                {viewingExpense.category}
              </span>
              <h2 className="text-base font-bold text-white tracking-tight">
                {viewingExpense.description}
              </h2>
            </div>
          </div>
          <button
            onClick={() => setViewingExpense(null)}
            className="p-1.5 rounded-lg text-[#6B6C7B] hover:text-white hover:bg-white/[0.06] transition-colors"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-5 space-y-5">
          
          {/* Main Amount & Date Banner */}
          <div className="p-4 rounded-xl bg-[#0A0B10] border border-white/[0.06] flex items-center justify-between">
            <div>
              <span className="text-[10px] font-semibold text-[#8A8B98] uppercase tracking-wider block">
                Total Shared Expense
              </span>
              <div className="text-2xl font-bold font-mono-nums text-white mt-0.5">
                {formatRupees(viewingExpense.amount)}
              </div>
              <span className="text-[11px] text-[#6B6C7B] font-mono-nums">
                ({viewingExpense.amountPaise} paise)
              </span>
            </div>

            <div className="text-right space-y-1">
              <span className="text-[10px] font-semibold text-[#8A8B98] uppercase tracking-wider block">
                Expense Date
              </span>
              <div className="text-xs font-semibold text-white flex items-center gap-1.5 justify-end">
                <Calendar className="w-3.5 h-3.5 text-purple-400" />
                <span>{formatDate(viewingExpense.date)}</span>
              </div>
              <span className="text-[10px] px-2 py-0.5 rounded-full font-medium bg-purple-500/10 text-purple-300 border border-purple-500/20 inline-block">
                {viewingExpense.splitMode === 'equal' ? '1/3 Equal Split' : 'Custom Split'}
              </span>
            </div>
          </div>

          {/* Paid By Info */}
          <div className="p-3.5 rounded-xl bg-[#131422] border border-white/[0.05] flex items-center justify-between">
            <div className="flex items-center gap-3">
              <UserAvatar
                name={viewingExpense.paidBy.userName}
                color={flatmates.find((f) => f.id === viewingExpense.paidBy.userId)?.color}
                size="md"
              />
              <div>
                <span className="text-[10px] text-[#8A8B98] uppercase tracking-wider font-semibold block">
                  Payer
                </span>
                <span className="text-xs font-bold text-white">
                  {viewingExpense.paidBy.userName} paid {formatRupees(viewingExpense.amount)}
                </span>
              </div>
            </div>
            <span className="text-[10px] text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full font-medium">
              Payment Confirmed
            </span>
          </div>

          {/* Complete Split Breakdown */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#A1A1AA] uppercase tracking-wider block">
                Flatmate Split Breakdown
              </span>
              <span className="text-[11px] text-[#6B6C7B]">
                3 Flatmates
              </span>
            </div>

            <div className="space-y-2">
              {viewingExpense.splits.map((split) => {
                const member = flatmates.find((f) => f.id === split.userId);
                const isPayer = split.userId === viewingExpense.paidBy.userId;

                return (
                  <div
                    key={split.userId}
                    className="p-3 rounded-xl bg-[#0A0B10] border border-white/[0.05] flex items-center justify-between"
                  >
                    <div className="flex items-center gap-2.5">
                      <UserAvatar
                        name={split.userName}
                        color={member?.color}
                        size="sm"
                      />
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-bold text-white">
                            {split.userName}
                          </span>
                          {isPayer && (
                            <span className="text-[9px] px-1.5 py-0.2 bg-purple-500/20 text-purple-300 rounded font-medium">
                              Paid upfront
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] text-[#6B6C7B]">
                          {split.percentage}% of total bill
                        </span>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="text-xs font-bold font-mono-nums text-white block">
                        {formatRupees(split.owedAmount)}
                      </span>
                      <span className="text-[10px] text-[#8A8B98] font-mono-nums">
                        {split.owedAmountPaise} p
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Attachment if present */}
          {viewingExpense.receiptUrl && (
            <div className="p-3.5 rounded-xl bg-[#0A0B10] border border-white/[0.06] space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-semibold text-[#8A8B98] uppercase tracking-wider flex items-center gap-1.5">
                  <ImageIcon className="w-3.5 h-3.5 text-purple-400" />
                  Bill / Receipt Proof
                </span>
                <span className="text-[10px] text-purple-300 bg-purple-500/15 border border-purple-500/30 px-2 py-0.5 rounded-full font-medium">
                  Verified Attachment
                </span>
              </div>

              <div className="relative rounded-xl overflow-hidden bg-black/60 border border-white/[0.08] group cursor-pointer" onClick={() => setIsViewerOpen(true)}>
                <img
                  src={viewingExpense.receiptUrl}
                  alt={viewingExpense.description}
                  className="w-full max-h-52 object-contain mx-auto group-hover:scale-102 transition-transform duration-200"
                />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center gap-2 transition-opacity">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-600/90 text-white text-xs font-bold shadow-lg">
                    <Eye className="w-3.5 h-3.5" />
                    <span>View Fullscreen</span>
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Notes if present */}
          {viewingExpense.notes && (
            <div className="p-3.5 rounded-xl bg-[#0A0B10] border border-white/[0.05] space-y-1">
              <span className="text-[10px] font-semibold text-[#8A8B98] uppercase tracking-wider flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-purple-400" />
                Notes & Remarks
              </span>
              <p className="text-xs text-white/90 leading-relaxed">
                {viewingExpense.notes}
              </p>
            </div>
          )}

          {/* Metadata & Audit Info */}
          <div className="p-3 rounded-xl bg-[#0A0B10]/60 border border-white/[0.04] text-[11px] text-[#6B6C7B] space-y-1.5">
            <div className="flex items-center justify-between">
              <span>Added By:</span>
              <span className="text-white/80 font-medium">
                {viewingExpense.createdBy.userName}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span>Recorded:</span>
              <span className="text-white/80 font-mono-nums">
                {formatDate(viewingExpense.createdAt)} ({formatRelativeTime(viewingExpense.createdAt)})
              </span>
            </div>
            {viewingExpense.updatedAt && (
              <div className="flex items-center justify-between pt-1 border-t border-white/[0.04] text-purple-300">
                <span>Last Edited:</span>
                <span className="font-mono-nums">
                  {viewingExpense.updatedBy?.userName || 'Flatmate'} • {formatRelativeTime(viewingExpense.updatedAt)}
                </span>
              </div>
            )}
          </div>

        </div>

        {/* Modal Actions Footer */}
        <div className="flex items-center justify-between p-4 border-t border-white/[0.07] bg-[#141522]/80">
          <button
            onClick={() => openDeleteExpenseModal(viewingExpense)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 text-xs font-semibold border border-rose-500/20 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Delete</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setViewingExpense(null)}
              className="px-4 py-2 rounded-xl bg-[#161724] hover:bg-[#1E1F30] text-xs font-medium text-[#A1A1AA] hover:text-white transition-colors"
            >
              Close
            </button>
            <button
              onClick={() => openEditExpenseModal(viewingExpense)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold shadow-[0_0_15px_rgba(139,92,246,0.25)] transition-all"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Edit Expense</span>
            </button>
          </div>
        </div>

      </div>

      {/* Fullscreen View */}
      <ImageViewerModal
        imageUrl={isViewerOpen ? viewingExpense.receiptUrl || null : null}
        title={`Receipt for ${viewingExpense.description}`}
        onClose={() => setIsViewerOpen(false)}
      />
    </div>
  );
};
