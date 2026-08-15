import React, { useState, useEffect } from 'react';
import { useExpenses } from '../hooks/useExpenses';
import { useAuth } from '../hooks/useAuth';
import { UserAvatar } from './UserAvatar';
import { formatRupees } from '../utils/money';
import {
  X,
  ArrowLeftRight,
  IndianRupee,
  CheckCircle2,
  Calendar,
  AlertCircle,
  FileText,
} from 'lucide-react';

export const RecordSettlementModal: React.FC = () => {
  const {
    isSettlementModalOpen,
    setIsSettlementModalOpen,
    settlingDebt,
    setSettlingDebt,
    recordSettlement,
    simplifiedDebts,
    memberBalances,
  } = useExpenses();
  const { flatmates, currentUser } = useAuth();

  const [fromUserId, setFromUserId] = useState<string>('');
  const [toUserId, setToUserId] = useState<string>('');
  const [amountStr, setAmountStr] = useState<string>('');
  const [date, setDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  const [notes, setNotes] = useState<string>('');
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  useEffect(() => {
    if (isSettlementModalOpen) {
      setFormError(null);
      if (settlingDebt) {
        setFromUserId(settlingDebt.fromUserId);
        setToUserId(settlingDebt.toUserId);
        setAmountStr(settlingDebt.amount.toString());
        setNotes(`Settling debt via UPI`);
      } else {
        // Default to current user or first debtor if exists
        const firstDebt = simplifiedDebts[0];
        if (firstDebt) {
          setFromUserId(firstDebt.fromUserId);
          setToUserId(firstDebt.toUserId);
          setAmountStr(firstDebt.amount.toString());
        } else {
          setFromUserId(flatmates[0]?.id || '');
          setToUserId(flatmates[1]?.id || '');
          setAmountStr('');
        }
        setNotes('');
      }
      setDate(new Date().toISOString().split('T')[0]);
    }
  }, [isSettlementModalOpen, settlingDebt, flatmates, simplifiedDebts]);

  if (!isSettlementModalOpen) return null;

  const fromUser = flatmates.find((f) => f.id === fromUserId);
  const toUser = flatmates.find((f) => f.id === toUserId);

  // Calculate direct simplified debt between fromUser and toUser
  const directDebt = simplifiedDebts.find(
    (d) => d.fromUserId === fromUserId && d.toUserId === toUserId
  );
  const fromUserBalance = memberBalances[fromUserId];
  const maxObligation = directDebt ? directDebt.amount : (fromUserBalance && fromUserBalance.netBalanceRupees < 0 ? Math.abs(fromUserBalance.netBalanceRupees) : 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setFormError(null);

    const amountNum = parseFloat(amountStr);
    if (isNaN(amountNum) || amountNum <= 0) {
      setFormError('Please enter a valid settlement amount greater than ₹0.');
      return;
    }

    if (!fromUserId || !toUserId) {
      setFormError('Please select both the paying flatmate and recipient flatmate.');
      return;
    }

    if (fromUserId === toUserId) {
      setFormError('Payer and recipient cannot be the same flatmate.');
      return;
    }

    if (!fromUser || !toUser) {
      setFormError('Selected flatmates are invalid.');
      return;
    }

    setIsSubmitting(true);
    try {
      await recordSettlement({
        fromUserId: fromUser.id,
        fromUserName: fromUser.name,
        toUserId: toUser.id,
        toUserName: toUser.name,
        amount: amountNum,
        date,
        notes,
      });
      setIsSettlementModalOpen(false);
      setSettlingDebt(null);
    } catch (err: any) {
      setFormError(err?.message || 'Failed to record settlement.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md overflow-y-auto animate-in fade-in duration-150">
      <div className="w-full max-w-md rounded-2xl bg-[#11121C] border border-white/[0.1] shadow-2xl overflow-hidden my-auto animate-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-white/[0.07] bg-[#141522]/80">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-400">
              <ArrowLeftRight className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white tracking-tight">
                Record Debt Settlement
              </h2>
              <p className="text-xs text-[#8A8B98]">
                Log a direct repayment between flatmates
              </p>
            </div>
          </div>
          <button
            disabled={isSubmitting}
            onClick={() => {
              setIsSettlementModalOpen(false);
              setSettlingDebt(null);
            }}
            className="p-1.5 rounded-lg text-[#6B6C7B] hover:text-white hover:bg-white/[0.06] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          
          {formError && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          {/* Direction Banner: From -> To */}
          <div className="p-3.5 rounded-xl bg-[#0A0B10] border border-white/[0.06] flex items-center justify-between gap-3">
            <div className="flex-1 text-center">
              <span className="text-[10px] uppercase font-semibold text-[#8A8B98] block mb-1">
                Payer (Debtor)
              </span>
              <div className="flex items-center justify-center gap-2">
                <UserAvatar name={fromUser?.name || 'Payer'} color={fromUser?.color} size="sm" />
                <div className="text-left">
                  <span className="text-xs font-bold text-white block">
                    {fromUser?.name || 'Select'}
                  </span>
                  {fromUserBalance && (
                    <span className={`text-[10px] font-mono-nums ${fromUserBalance.netBalanceRupees < 0 ? 'text-rose-400 font-semibold' : 'text-emerald-400'}`}>
                      {fromUserBalance.netBalanceRupees < 0 ? `Owes ${formatRupees(Math.abs(fromUserBalance.netBalanceRupees))}` : `+${formatRupees(fromUserBalance.netBalanceRupees)}`}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="w-8 h-8 rounded-full bg-purple-500/20 border border-purple-500/30 flex items-center justify-center text-purple-300 shrink-0">
              <ArrowLeftRight className="w-3.5 h-3.5" />
            </div>

            <div className="flex-1 text-center">
              <span className="text-[10px] uppercase font-semibold text-[#8A8B98] block mb-1">
                Recipient (Creditor)
              </span>
              <div className="flex items-center justify-center gap-2">
                <UserAvatar name={toUser?.name || 'Receiver'} color={toUser?.color} size="sm" />
                <div className="text-left">
                  <span className="text-xs font-bold text-white block">
                    {toUser?.name || 'Select'}
                  </span>
                  {toUser && memberBalances[toUser.id] && (
                    <span className={`text-[10px] font-mono-nums ${memberBalances[toUser.id].netBalanceRupees > 0 ? 'text-emerald-400 font-semibold' : 'text-rose-400'}`}>
                      {memberBalances[toUser.id].netBalanceRupees > 0 ? `Gets ${formatRupees(memberBalances[toUser.id].netBalanceRupees)}` : `Owes ${formatRupees(Math.abs(memberBalances[toUser.id].netBalanceRupees))}`}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Quick Preset Buttons for Pending Debts */}
          {simplifiedDebts.length > 0 && !settlingDebt && (
            <div className="space-y-1.5">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-[#8A8B98]">
                Quick Select Pending Debt:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {simplifiedDebts.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => {
                      setFromUserId(d.fromUserId);
                      setToUserId(d.toUserId);
                      setAmountStr(d.amount.toString());
                      setNotes(`Settling ${d.fromUserName}'s debt to ${d.toUserName}`);
                    }}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-colors flex items-center gap-1 ${
                      fromUserId === d.fromUserId && toUserId === d.toUserId
                        ? 'bg-purple-600/30 border-purple-500/50 text-white font-bold'
                        : 'bg-white/[0.03] border-white/[0.08] text-[#A1A1AA] hover:text-white hover:bg-white/[0.06]'
                    }`}
                  >
                    <span>{d.fromUserName} → {d.toUserName}</span>
                    <span className="font-mono-nums text-purple-300 font-bold">({formatRupees(d.amount)})</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Payer & Recipient Selectors */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#A1A1AA] uppercase tracking-wider block">
                Who Paid
              </label>
              <select
                value={fromUserId}
                disabled={isSubmitting}
                onChange={(e) => setFromUserId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#0A0B10] border border-white/[0.08] text-white text-xs font-medium focus:outline-none focus:border-purple-500/50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {flatmates.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#A1A1AA] uppercase tracking-wider block">
                Who Received
              </label>
              <select
                value={toUserId}
                disabled={isSubmitting}
                onChange={(e) => setToUserId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#0A0B10] border border-white/[0.08] text-white text-xs font-medium focus:outline-none focus:border-purple-500/50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {flatmates.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Amount & Date */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-[#A1A1AA] uppercase tracking-wider block">
                  Amount (₹)
                </label>
                {maxObligation > 0 && (
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => setAmountStr(maxObligation.toString())}
                    className="text-[10px] text-purple-400 hover:text-purple-300 font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Max: {formatRupees(maxObligation)}
                  </button>
                )}
              </div>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-purple-400 font-bold text-sm pointer-events-none">
                  ₹
                </span>
                <input
                  type="text"
                  inputMode="decimal"
                  value={amountStr}
                  disabled={isSubmitting}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val === '' || /^\d*\.?\d{0,2}$/.test(val)) {
                      setAmountStr(val);
                    }
                  }}
                  placeholder="0.00"
                  className="w-full pl-7 pr-3 py-2 rounded-xl bg-[#0A0B10] border border-white/[0.08] text-white font-mono-nums text-sm font-bold focus:outline-none focus:border-purple-500/50 disabled:opacity-50 disabled:cursor-not-allowed"
                />
              </div>
              {maxObligation > 0 ? (
                <p className="text-[10px] text-[#8A8B98] mt-1">
                  Outstanding obligation: <span className="text-purple-300 font-semibold">{formatRupees(maxObligation)}</span>
                </p>
              ) : (
                <p className="text-[10px] text-emerald-400 mt-1">
                  ✓ No outstanding debt between selected flatmates
                </p>
              )}
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#A1A1AA] uppercase tracking-wider block">
                Date
              </label>
              <input
                type="date"
                value={date}
                disabled={isSubmitting}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#0A0B10] border border-white/[0.08] text-white text-xs [color-scheme:dark] focus:outline-none focus:border-purple-500/50 disabled:opacity-50 disabled:cursor-not-allowed"
              />
            </div>
          </div>

          {/* Notes */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#8A8B98] uppercase tracking-wider block">
              Payment Reference / Notes
            </label>
            <input
              type="text"
              value={notes}
              disabled={isSubmitting}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Paid via UPI, GPay, Paytm, or Cash"
              className="w-full px-3 py-2 rounded-xl bg-[#0A0B10] border border-white/[0.08] text-white text-xs placeholder-[#4A4B5A] focus:outline-none focus:border-purple-500/50 disabled:opacity-50 disabled:cursor-not-allowed"
            />
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-white/[0.07]">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => {
                setIsSettlementModalOpen(false);
                setSettlingDebt(null);
              }}
              className="px-4 py-2 rounded-xl bg-[#161724] hover:bg-[#1E1F30] text-xs font-medium text-[#A1A1AA] hover:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !amountStr || parseFloat(amountStr) <= 0 || fromUserId === toUserId}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-bold shadow-[0_0_15px_rgba(139,92,246,0.25)] transition-all"
            >
              {isSubmitting ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Recording Settlement...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Confirm Settlement</span>
                </>
              )}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
