import React from 'react';
import { useExpenses } from '../hooks/useExpenses';
import { useAuth } from '../hooks/useAuth';
import { UserAvatar } from './UserAvatar';
import { CategoryIcon } from './CategoryIcon';
import { formatDate, formatRelativeTime } from '../utils/formatters';
import { formatRupees } from '../utils/money';
import { ExpenseCategory } from '../types';
import {
  X,
  PlusCircle,
  Edit3,
  Trash2,
  ArrowLeftRight,
  Clock,
  Calendar,
  Receipt,
  User,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';

export const ActivityDetailModal: React.FC = () => {
  const { viewingActivity, setViewingActivity, expenses } = useExpenses();
  const { flatmates } = useAuth();

  if (!viewingActivity) return null;

  const actor = flatmates.find((f) => f.id === viewingActivity.actorId);
  const metadata = viewingActivity.metadata || {};

  // If this activity references an existing active expense
  const referencedExpense = expenses.find((e) => e.id === viewingActivity.entityId);

  const getActionHeader = () => {
    switch (viewingActivity.action) {
      case 'expense_created':
        return {
          title: 'Expense Created',
          subtitle: 'New shared flat purchase recorded',
          icon: PlusCircle,
          colorClass: 'text-emerald-400',
          bgClass: 'bg-emerald-500/15 border-emerald-500/30',
        };
      case 'expense_updated':
        return {
          title: 'Expense Modified',
          subtitle: 'Transaction details were updated',
          icon: Edit3,
          colorClass: 'text-amber-400',
          bgClass: 'bg-amber-500/15 border-amber-500/30',
        };
      case 'expense_deleted':
        return {
          title: 'Expense Deleted',
          subtitle: 'Transaction was removed from active balance',
          icon: Trash2,
          colorClass: 'text-rose-400',
          bgClass: 'bg-rose-500/15 border-rose-500/30',
        };
      case 'settlement_recorded':
        return {
          title: 'Debt Settlement Recorded',
          subtitle: 'Repayment completed between flatmates',
          icon: ArrowLeftRight,
          colorClass: 'text-purple-400',
          bgClass: 'bg-purple-500/15 border-purple-500/30',
        };
      default:
        return {
          title: 'Activity Event',
          subtitle: 'Audit ledger event',
          icon: Receipt,
          colorClass: 'text-zinc-400',
          bgClass: 'bg-zinc-500/15 border-zinc-500/30',
        };
    }
  };

  const header = getActionHeader();
  const HeaderIcon = header.icon;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md overflow-y-auto animate-in fade-in duration-150">
      <div className="w-full max-w-lg rounded-2xl bg-[#11121C] border border-white/[0.1] shadow-2xl overflow-hidden my-auto animate-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-white/[0.07] bg-[#141522]/80">
          <div className="flex items-center gap-3">
            <div
              className={`w-9 h-9 rounded-xl border flex items-center justify-center ${header.bgClass} ${header.colorClass}`}
            >
              <HeaderIcon className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white tracking-tight">
                {header.title}
              </h2>
              <p className="text-xs text-[#8A8B98]">{header.subtitle}</p>
            </div>
          </div>
          <button
            onClick={() => setViewingActivity(null)}
            className="p-1.5 rounded-lg text-[#6B6C7B] hover:text-white hover:bg-white/[0.06] transition-colors"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 space-y-4">
          
          {/* Main Description Banner */}
          <div className="p-4 rounded-xl bg-[#0A0B10] border border-white/[0.06] space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-semibold text-[#8A8B98] uppercase tracking-wider">
                Event Summary
              </span>
              <span className="text-[11px] text-purple-400 font-mono-nums flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {formatRelativeTime(viewingActivity.timestamp)}
              </span>
            </div>
            <p className="text-sm font-semibold text-white leading-relaxed">
              {viewingActivity.description}
            </p>
          </div>

          {/* Actor Profile Row */}
          <div className="p-3.5 rounded-xl bg-[#131422] border border-white/[0.05] flex items-center justify-between">
            <div className="flex items-center gap-3">
              <UserAvatar
                name={viewingActivity.actorName}
                color={actor?.color}
                size="md"
              />
              <div>
                <span className="text-[10px] text-[#8A8B98] uppercase tracking-wider font-semibold block">
                  Action Performed By
                </span>
                <span className="text-xs font-bold text-white">
                  {viewingActivity.actorName}
                </span>
              </div>
            </div>
            <span className="text-[10px] font-mono-nums text-[#8A8B98] bg-white/[0.04] px-2 py-1 rounded">
              {formatDate(viewingActivity.timestamp)}
            </span>
          </div>

          {/* Event Specific Metadata Cards */}
          {viewingActivity.action === 'expense_created' && (
            <div className="p-4 rounded-xl bg-[#0A0B10] border border-white/[0.05] space-y-3">
              <div className="flex items-center justify-between text-xs pb-2 border-b border-white/[0.04]">
                <span className="text-[#8A8B98]">Recorded Amount:</span>
                <span className="font-bold text-white font-mono-nums text-sm">
                  {typeof metadata.amount === 'number'
                    ? formatRupees(metadata.amount)
                    : referencedExpense
                    ? formatRupees(referencedExpense.amount)
                    : '—'}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#8A8B98]">Category:</span>
                <span className="text-white font-medium">
                  {String(metadata.category || referencedExpense?.category || 'Groceries')}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#8A8B98]">Paid Upfront By:</span>
                <span className="text-white font-medium">
                  {String(metadata.paidBy || referencedExpense?.paidBy.userName || viewingActivity.actorName)}
                </span>
              </div>
              {referencedExpense && (
                <div className="pt-2 border-t border-white/[0.04] space-y-1.5">
                  <span className="text-[10px] text-[#8A8B98] uppercase tracking-wider font-semibold block">
                    Split Breakdown
                  </span>
                  <div className="grid grid-cols-3 gap-2">
                    {referencedExpense.splits.map((s) => (
                      <div
                        key={s.userId}
                        className="p-2 rounded-lg bg-[#12131F] border border-white/[0.03] text-center"
                      >
                        <span className="text-[11px] font-semibold text-white block truncate">
                          {s.userName}
                        </span>
                        <span className="text-xs font-bold text-purple-300 font-mono-nums">
                          {formatRupees(s.owedAmount)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {viewingActivity.action === 'expense_updated' && (
            <div className="p-4 rounded-xl bg-[#0A0B10] border border-white/[0.05] space-y-2.5">
              <span className="text-[10px] text-[#8A8B98] uppercase tracking-wider font-semibold block">
                Recorded Modifications
              </span>
              {Array.isArray(metadata.changes) && metadata.changes.length > 0 ? (
                <ul className="space-y-1.5 text-xs text-white/90">
                  {metadata.changes.map((change: string, idx: number) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-1.5 shrink-0" />
                      <span>{change}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-[#8A8B98]">
                  Expense fields and split configurations were updated.
                </p>
              )}
            </div>
          )}

          {viewingActivity.action === 'expense_deleted' && (
            <div className="p-4 rounded-xl bg-rose-500/[0.06] border border-rose-500/20 text-xs text-rose-300 space-y-1.5">
              <span className="font-semibold block text-rose-200">
                Archived Transaction
              </span>
              <p className="leading-relaxed">
                This expense was removed from the active ledger and is no longer included in household debt balances.
              </p>
            </div>
          )}

          {viewingActivity.action === 'settlement_recorded' && (
            <div className="p-4 rounded-xl bg-[#0A0B10] border border-white/[0.05] space-y-3">
              <div className="flex items-center justify-between text-xs pb-2 border-b border-white/[0.04]">
                <span className="text-[#8A8B98]">Settlement Amount:</span>
                <span className="font-bold text-emerald-400 font-mono-nums text-base">
                  {typeof metadata.amount === 'number'
                    ? formatRupees(metadata.amount)
                    : '—'}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#8A8B98]">From (Debtor):</span>
                <span className="text-white font-bold">
                  {String(metadata.fromUserName || 'Flatmate')}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#8A8B98]">To (Creditor):</span>
                <span className="text-white font-bold">
                  {String(metadata.toUserName || 'Flatmate')}
                </span>
              </div>
              {metadata.notes && (
                <div className="pt-2 border-t border-white/[0.04] text-xs text-[#8A8B98]">
                  <span>Notes: </span>
                  <span className="text-white">{String(metadata.notes)}</span>
                </div>
              )}
            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-end p-4 border-t border-white/[0.07] bg-[#141522]/80">
          <button
            onClick={() => setViewingActivity(null)}
            className="px-5 py-2.5 rounded-xl bg-[#161724] hover:bg-[#1E1F30] text-xs font-semibold text-white transition-colors"
          >
            Done
          </button>
        </div>

      </div>
    </div>
  );
};
