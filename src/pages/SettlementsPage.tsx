import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useExpenses } from '../hooks/useExpenses';
import { EmptyState } from '../components/EmptyState';
import { UserAvatar } from '../components/UserAvatar';
import { formatRupees } from '../utils/money';
import { formatDate } from '../utils/formatters';
import { Settlement } from '../types';
import {
  ArrowLeftRight,
  ShieldCheck,
  CheckCircle2,
  Plus,
  ArrowRight,
  Trash2,
  AlertTriangle,
  Info,
  TrendingUp,
  TrendingDown,
  HelpCircle,
} from 'lucide-react';

export const SettlementsPage: React.FC = () => {
  const { flatmates, currentUser } = useAuth();
  const {
    settlements,
    simplifiedDebts,
    isAllSettled,
    balanceData,
    openRecordSettlementModal,
    deleteSettlement,
  } = useExpenses();

  const [deletingSettlement, setDeletingSettlement] = useState<Settlement | null>(null);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);
  const [actionMessage, setActionMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [showFormulaInfo, setShowFormulaInfo] = useState<boolean>(false);

  const handleConfirmDelete = async () => {
    if (!deletingSettlement) return;
    const toDelete = deletingSettlement;
    setDeletingSettlement(null);
    setActionMessage(null);
    try {
      await deleteSettlement(toDelete.id);
      setActionMessage({
        type: 'success',
        text: `Settlement of ${formatRupees(toDelete.amount)} from ${toDelete.fromUserName} to ${toDelete.toUserName} was removed.`,
      });
    } catch (err: any) {
      setActionMessage({
        type: 'error',
        text: err?.message || 'Failed to remove settlement record.',
      });
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl lg:text-2xl font-bold tracking-tight text-white">
              Settlements & Balances
            </h1>
            <button
              onClick={() => setShowFormulaInfo(!showFormulaInfo)}
              className="p-1 rounded-lg text-[#8A8B98] hover:text-white hover:bg-white/[0.06] transition-colors"
              title="How balances work"
            >
              <HelpCircle className="w-4 h-4" />
            </button>
          </div>
          <p className="text-xs text-[#8A8B98] mt-1">
            Real-time balance breakdown reflecting both shared expenses and recorded repayments.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => openRecordSettlementModal()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold shadow-[0_0_15px_rgba(139,92,246,0.25)] transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Record Settlement</span>
          </button>
        </div>
      </div>

      {/* Action Notification Toast */}
      {actionMessage && (
        <div
          className={`p-3.5 rounded-xl text-xs flex items-center justify-between gap-2 animate-in fade-in duration-200 border ${
            actionMessage.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-300'
              : 'bg-rose-500/10 border-rose-500/20 text-rose-300'
          }`}
        >
          <div className="flex items-center gap-2">
            {actionMessage.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
            )}
            <span>{actionMessage.text}</span>
          </div>
          <button
            onClick={() => setActionMessage(null)}
            className="text-[11px] font-semibold hover:underline opacity-80"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Formula Explanation Banner (Collapsible) */}
      {showFormulaInfo && (
        <div className="p-4 rounded-2xl bg-[#141524] border border-purple-500/20 text-xs text-[#A1A1AA] space-y-2">
          <div className="flex items-center gap-2 text-purple-300 font-bold">
            <Info className="w-4 h-4" />
            <span>Understanding How Net Balance is Calculated</span>
          </div>
          <p className="leading-relaxed">
            A member's net position is: <strong className="text-white">Net Balance = (Expenses Paid - Expense Share) + Settlements Sent - Settlements Received</strong>.
          </p>
          <ul className="list-disc list-inside space-y-1 pl-1 text-[11px]">
            <li><strong className="text-white">Positive (+)</strong>: The flatmate has paid more than their share (or received less than they sent) and is owed money by others.</li>
            <li><strong className="text-white">Negative (-)</strong>: The flatmate's consumed share exceeds what they've paid, so they owe money to the flat.</li>
            <li><strong className="text-white">Settlements</strong>: Direct UPI/cash repayments directly adjust the debtor's balance upward and creditor's balance downward until ₹0.</li>
          </ul>
        </div>
      )}

      {/* 3 Flatmates Balance Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {flatmates.map((flatmate) => {
          const stats = balanceData.memberBalances[flatmate.id] || {
            netBalanceRupees: 0,
            totalPaidRupees: 0,
            totalOwedRupees: 0,
            settlementsPaidRupees: 0,
            settlementsReceivedRupees: 0,
            expenseNetRupees: 0,
          };
          const isPositive = stats.netBalanceRupees > 0.005;
          const isNegative = stats.netBalanceRupees < -0.005;

          return (
            <div
              key={flatmate.id}
              className={`rounded-2xl border p-5 flex flex-col justify-between space-y-4 transition-all ${
                currentUser?.id === flatmate.id
                  ? 'bg-[#141524] border-purple-500/30 shadow-[0_0_20px_rgba(139,92,246,0.08)]'
                  : 'bg-[#101118] border-white/[0.07]'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <UserAvatar name={flatmate.name} color={flatmate.color} size="md" />
                  <div>
                    <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
                      <span>{flatmate.name}</span>
                      {currentUser?.id === flatmate.id && (
                        <span className="text-[9px] px-1.5 py-0.2 rounded bg-purple-500/20 text-purple-300 border border-purple-500/30">
                          You
                        </span>
                      )}
                    </h3>
                    <span className="text-[10px] text-[#8A8B98]">{flatmate.email}</span>
                  </div>
                </div>
                <span
                  className={`text-[10px] font-semibold px-2.5 py-0.5 rounded-full border ${
                    isPositive
                      ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                      : isNegative
                      ? 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                      : 'bg-white/[0.04] text-[#8A8B98] border-white/[0.06]'
                  }`}
                >
                  {isPositive ? 'Gets Back' : isNegative ? 'Owes' : 'Settled'}
                </span>
              </div>

              {/* Detailed Breakdown */}
              <div className="pt-3 border-t border-white/[0.04] space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#8A8B98]">Expenses Paid</span>
                  <span className="font-bold text-white font-mono-nums">
                    {formatRupees(stats.totalPaidRupees)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#8A8B98]">Total Share (Consumed)</span>
                  <span className="font-bold text-[#A1A1AA] font-mono-nums">
                    {formatRupees(stats.totalOwedRupees)}
                  </span>
                </div>

                {/* Show settlement adjustments when non-zero */}
                {(stats.settlementsPaidRupees > 0 || stats.settlementsReceivedRupees > 0) && (
                  <div className="py-1 px-2 rounded-lg bg-white/[0.02] border border-white/[0.04] space-y-1">
                    {stats.settlementsPaidRupees > 0 && (
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-emerald-400/90 flex items-center gap-1">
                          <TrendingUp className="w-3 h-3" />
                          <span>Settled Repayments Sent</span>
                        </span>
                        <span className="font-bold text-emerald-400 font-mono-nums">
                          +{formatRupees(stats.settlementsPaidRupees)}
                        </span>
                      </div>
                    )}
                    {stats.settlementsReceivedRupees > 0 && (
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-amber-400/90 flex items-center gap-1">
                          <TrendingDown className="w-3 h-3" />
                          <span>Settled Repayments Received</span>
                        </span>
                        <span className="font-bold text-amber-400 font-mono-nums">
                          -{formatRupees(stats.settlementsReceivedRupees)}
                        </span>
                      </div>
                    )}
                  </div>
                )}

                {/* Final Net Balance */}
                <div className="flex items-center justify-between text-xs pt-1.5 border-t border-white/[0.04]">
                  <span className="text-white font-semibold">Net Balance</span>
                  <span
                    className={`font-bold font-mono-nums text-sm ${
                      isPositive
                        ? 'text-emerald-400'
                        : isNegative
                        ? 'text-rose-400'
                        : 'text-white'
                    }`}
                  >
                    {isPositive ? `+${formatRupees(stats.netBalanceRupees)}` : formatRupees(stats.netBalanceRupees)}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Who Owes Whom (Pending Debts) */}
      <div className="rounded-2xl bg-[#101118] border border-white/[0.07] p-5 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-white/[0.05]">
          <div className="flex items-center gap-2">
            <ArrowLeftRight className="w-4 h-4 text-purple-400" />
            <h3 className="text-sm font-bold text-white">
              Who Owes Whom ({simplifiedDebts.length})
            </h3>
          </div>
          {isAllSettled && (
            <span className="text-xs text-emerald-400 flex items-center gap-1 font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>All balances settled</span>
            </span>
          )}
        </div>

        {isAllSettled ? (
          <div className="p-6 text-center text-xs text-[#8A8B98]">
            All flatmates are completely settled up with ₹0 outstanding balance.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {simplifiedDebts.map((debt) => (
              <div
                key={debt.id}
                className="p-3.5 rounded-xl bg-[#0E0F17] border border-white/[0.05] flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-xs font-bold text-white truncate">
                    {debt.fromUserName}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                  <span className="text-xs font-bold text-white truncate">
                    {debt.toUserName}
                  </span>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-xs font-bold font-mono-nums text-white">
                    {formatRupees(debt.amount)}
                  </span>
                  <button
                    onClick={() => openRecordSettlementModal(debt)}
                    className="px-2.5 py-1 rounded-lg bg-purple-600/20 hover:bg-purple-600/30 text-purple-300 text-[11px] font-semibold border border-purple-500/30 transition-colors cursor-pointer"
                  >
                    Settle
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Historical Settlements Section */}
      <div className="rounded-2xl bg-[#101118] border border-white/[0.07] p-5 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-white/[0.05]">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-purple-400" />
            <h3 className="text-sm font-bold text-white">Settlement History</h3>
          </div>
          <span className="text-xs text-[#6B6C7B] font-mono-nums">
            {settlements.length} Records
          </span>
        </div>

        {settlements.length === 0 ? (
          <EmptyState
            icon={ShieldCheck}
            title="No settlement transactions recorded"
            description="When a flatmate pays back another member (e.g. via UPI or cash) and logs a settlement, records will be archived here."
          />
        ) : (
          <div className="divide-y divide-white/[0.04]">
            {settlements.map((s) => (
              <div
                key={s.id}
                className="py-3 px-2 flex items-center justify-between hover:bg-white/[0.02] rounded-xl transition-colors group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
                    <ArrowLeftRight className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                      <span>{s.fromUserName}</span>
                      <ArrowRight className="w-3 h-3 text-purple-400" />
                      <span>{s.toUserName}</span>
                    </div>
                    {s.notes && (
                      <p className="text-[11px] text-[#8A8B98] mt-0.5">{s.notes}</p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <span className="text-xs sm:text-sm font-bold font-mono-nums text-emerald-400 block">
                      {formatRupees(s.amount)}
                    </span>
                    <span className="text-[10px] text-[#6B6C7B] font-mono-nums">
                      {formatDate(s.date)}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setDeletingSettlement(s)}
                    className="p-1.5 rounded-lg text-[#6B6C7B] hover:text-rose-400 hover:bg-rose-500/10 transition-colors opacity-70 group-hover:opacity-100 cursor-pointer"
                    title="Delete settlement record"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Delete Settlement Confirmation Dialog */}
      {deletingSettlement && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="w-full max-w-sm rounded-2xl bg-[#11121C] border border-white/[0.1] shadow-2xl p-5 space-y-4 animate-in zoom-in-95 duration-150">
            <div className="w-10 h-10 rounded-xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-400">
              <Trash2 className="w-5 h-5" />
            </div>

            <div className="space-y-1.5">
              <h3 className="text-sm font-bold text-white">
                Delete Settlement Record?
              </h3>
              <p className="text-xs text-[#8A8B98] leading-relaxed">
                Remove settlement of <strong className="text-white">{formatRupees(deletingSettlement.amount)}</strong> from <strong className="text-white">{deletingSettlement.fromUserName}</strong> to <strong className="text-white">{deletingSettlement.toUserName}</strong>?
                This will immediately restore the previous debt balance.
              </p>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setDeletingSettlement(null)}
                className="px-4 py-2 rounded-xl bg-[#161724] hover:bg-[#1E1F30] text-xs font-medium text-[#A1A1AA] hover:text-white transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-[0_0_15px_rgba(244,63,94,0.3)] transition-all cursor-pointer"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
