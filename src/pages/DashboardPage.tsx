import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useExpenses } from '../hooks/useExpenses';
import { MetricCard } from '../components/MetricCard';
import { EmptyState } from '../components/EmptyState';
import { UserAvatar } from '../components/UserAvatar';
import { CategoryIcon } from '../components/CategoryIcon';
import { formatRupees } from '../utils/money';
import { formatDate, formatRelativeTime } from '../utils/formatters';
import {
  Receipt,
  Calendar,
  Wallet,
  ArrowLeftRight,
  Plus,
  History,
  TrendingUp,
  ShieldCheck,
  Users,
  ArrowRight,
  Eye,
  CheckCircle2,
  Clock,
  Settings,
  Radio,
  AlertTriangle,
  Send,
  Paperclip,
} from 'lucide-react';

export const DashboardPage: React.FC = () => {
  const { currentUser, flatmates } = useAuth();
  const {
    expenses,
    currentMonthAmount,
    myContributionThisMonth,
    myBalance,
    totalOutstandingAmount,
    simplifiedDebts,
    isAllSettled,
    activityEvents,
    isLiveConnected,
    openCreateExpenseModal,
    openViewExpenseModal,
    openViewActivityModal,
    openRecordSettlementModal,
  } = useExpenses();

  // Current Month Display (e.g. August 2026)
  const currentMonthName = new Intl.DateTimeFormat('en-US', {
    month: 'long',
    year: 'numeric',
  }).format(new Date());

  // Latest 5 expenses
  const recentExpenses = expenses.slice(0, 5);

  // Latest 8 activities
  const recentActivities = activityEvents.slice(0, 8);

  return (
    <div className="space-y-6">
      
      {/* Dashboard Top Header & Status Strip */}
      <div className="rounded-2xl bg-[#101118] border border-white/[0.07] p-5 sm:p-6 relative overflow-hidden">
        {/* Subtle Violet ambient accent */}
        <div
          className="absolute -right-20 -top-20 w-72 h-72 rounded-full pointer-events-none opacity-20"
          style={{
            background: 'radial-gradient(circle, rgba(139, 92, 246, 0.4) 0%, transparent 70%)',
          }}
        />

        <div className="flex flex-wrap items-center justify-between gap-4 relative z-10">
          
          {/* Left: Brand, Month & Live Status */}
          <div className="space-y-1.5">
            <div className="flex items-center gap-2.5">
              <span className="text-xs font-bold uppercase tracking-wider text-purple-400">
                FlatLedger
              </span>
              <span className="text-white/20">•</span>
              <span className="text-xs font-medium text-[#A1A1AA]">
                {currentMonthName}
              </span>
              <span className="text-white/20">•</span>
              
              {/* Live Sync Status Indicator */}
              <div
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                  isLiveConnected
                    ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                    : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    isLiveConnected ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
                  }`}
                />
                <span>{isLiveConnected ? 'Live' : 'Connection issue'}</span>
              </div>
            </div>

            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white flex items-center gap-2">
              <span>Overview</span>
              <span className="text-sm font-normal text-[#8A8B98]">
                for {currentUser?.name || 'Flatmate'}
              </span>
            </h1>
          </div>

          {/* Right: Quick Add Expense & Settings */}
          <div className="flex items-center gap-2.5">
            <Link
              to="/settings"
              className="p-2 rounded-xl bg-[#141522] hover:bg-[#1A1B2C] text-[#8A8B98] hover:text-white border border-white/[0.06] transition-colors"
              title="Settings"
            >
              <Settings className="w-4 h-4" />
            </Link>

            <button
              id="btn-dashboard-quick-add"
              onClick={openCreateExpenseModal}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold shadow-[0_0_20px_rgba(139,92,246,0.28)] transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Record Expense</span>
            </button>
          </div>

        </div>
      </div>

      {/* 4 Essential Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* 1. Total this month */}
        <MetricCard
          id="metric-total-this-month"
          title="Total this month"
          value={formatRupees(currentMonthAmount)}
          subtitle={`Combined spend for ${currentMonthName}`}
          icon={Calendar}
          badge={{ text: 'Household', variant: 'neutral' }}
        />

        {/* 2. My contribution */}
        <MetricCard
          id="metric-my-contribution"
          title="My contribution"
          value={formatRupees(myContributionThisMonth)}
          subtitle={`Paid by you in ${currentMonthName}`}
          icon={Receipt}
          badge={{ text: currentUser?.name || 'You', variant: 'purple' }}
        />

        {/* 3. My balance */}
        <MetricCard
          id="metric-my-balance"
          title="My balance"
          value={
            myBalance > 0
              ? `+${formatRupees(myBalance)}`
              : myBalance < 0
              ? formatRupees(myBalance)
              : '₹0.00'
          }
          subtitle={
            myBalance > 0
              ? 'You are owed money'
              : myBalance < 0
              ? 'You owe money to flatmates'
              : 'All settled up'
          }
          icon={Wallet}
          highlight={myBalance !== 0}
          badge={{
            text: myBalance > 0 ? 'You Get Back' : myBalance < 0 ? 'You Owe' : 'Settled',
            variant: myBalance > 0 ? 'success' : myBalance < 0 ? 'warning' : 'neutral',
          }}
        />

        {/* 4. Outstanding amount */}
        <MetricCard
          id="metric-outstanding-amount"
          title="Outstanding amount"
          value={formatRupees(totalOutstandingAmount)}
          subtitle="Total unsettled debts across flat"
          icon={ArrowLeftRight}
          badge={{
            text: isAllSettled ? 'Zero Debt' : `${simplifiedDebts.length} Pending`,
            variant: isAllSettled ? 'success' : 'neutral',
          }}
        />

      </div>

      {/* Primary Section: WHO OWES WHOM (Strongest Section on Dashboard) */}
      <div className="rounded-2xl bg-[#101118] border border-white/[0.07] p-5 sm:p-6 space-y-4">
        
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/[0.06]">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-400">
              <ArrowLeftRight className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white tracking-tight">
                Who Owes Whom
              </h2>
              <p className="text-xs text-[#8A8B98]">
                Optimal minimized net settlement between flatmates
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isAllSettled ? (
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>All settled</span>
              </span>
            ) : (
              <button
                onClick={() => openRecordSettlementModal()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#18192A] hover:bg-[#20223A] border border-white/[0.08] text-xs font-medium text-purple-300 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Record Settlement</span>
              </button>
            )}
          </div>
        </div>

        {/* Debt Resolution Cards Grid */}
        {isAllSettled ? (
          <div className="p-8 text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mx-auto text-emerald-400">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-bold text-white">All settled</h3>
            <p className="text-xs text-[#8A8B98] max-w-sm mx-auto">
              Nobody currently owes anyone in the household. Any new expense will automatically adjust splits.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {simplifiedDebts.map((debt) => {
              const fromUser = flatmates.find((f) => f.id === debt.fromUserId);
              const toUser = flatmates.find((f) => f.id === debt.toUserId);
              const isCurrentUserInvolved =
                currentUser?.id === debt.fromUserId || currentUser?.id === debt.toUserId;

              return (
                <div
                  key={debt.id}
                  className={`p-4 rounded-2xl border transition-all ${
                    isCurrentUserInvolved
                      ? 'bg-[#141524] border-purple-500/30 shadow-[0_0_20px_rgba(139,92,246,0.1)]'
                      : 'bg-[#0E0F17] border-white/[0.05]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    
                    {/* Debtor (From) */}
                    <div className="flex items-center gap-2 min-w-0">
                      <UserAvatar
                        name={debt.fromUserName}
                        color={fromUser?.color}
                        size="md"
                      />
                      <div className="truncate">
                        <span className="text-xs font-bold text-white block truncate">
                          {debt.fromUserName}
                        </span>
                        <span className="text-[10px] text-rose-400 font-medium">
                          Owes
                        </span>
                      </div>
                    </div>

                    {/* Direction Arrow */}
                    <div className="flex flex-col items-center px-1">
                      <div className="w-7 h-7 rounded-full bg-white/[0.04] border border-white/[0.08] flex items-center justify-center text-[#8A8B98]">
                        <ArrowRight className="w-3.5 h-3.5 text-purple-400" />
                      </div>
                    </div>

                    {/* Creditor (To) */}
                    <div className="flex items-center gap-2 min-w-0 text-right justify-end">
                      <div className="truncate">
                        <span className="text-xs font-bold text-white block truncate">
                          {debt.toUserName}
                        </span>
                        <span className="text-[10px] text-emerald-400 font-medium">
                          Receives
                        </span>
                      </div>
                      <UserAvatar
                        name={debt.toUserName}
                        color={toUser?.color}
                        size="md"
                      />
                    </div>

                  </div>

                  {/* Amount & Settle Action */}
                  <div className="mt-3 pt-3 border-t border-white/[0.05] flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-[#8A8B98] block">
                        Net Amount
                      </span>
                      <span className="text-sm font-bold font-mono-nums text-white">
                        {formatRupees(debt.amount)}
                      </span>
                    </div>

                    <button
                      onClick={() => openRecordSettlementModal(debt)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-purple-600/20 hover:bg-purple-600/30 border border-purple-500/30 text-purple-300 text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <CheckCircle2 className="w-3 h-3" />
                      <span>Settle Up</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

      </div>

      {/* Bottom Grid: Recent Expenses & Recent Activity (Balanced 2-Column Layout) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left: Recent Expenses (7 Cols) */}
        <div className="lg:col-span-7 rounded-2xl bg-[#101118] border border-white/[0.07] p-5 sm:p-6 space-y-4">
          
          <div className="flex items-center justify-between pb-3.5 border-b border-white/[0.06]">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-[#161722] border border-white/[0.06] flex items-center justify-center text-purple-400">
                <Receipt className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white tracking-tight">
                  Recent Expenses
                </h3>
                <p className="text-[11px] text-[#8A8B98]">
                  Latest 5 household transactions
                </p>
              </div>
            </div>

            <Link
              to="/expenses"
              className="text-xs text-purple-400 hover:text-purple-300 font-semibold inline-flex items-center gap-1 transition-colors"
            >
              <span>View all ({expenses.length})</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Expenses List */}
          {expenses.length === 0 ? (
            <div className="p-6 text-center space-y-2">
              <div className="w-10 h-10 rounded-xl bg-white/[0.04] border border-white/[0.06] flex items-center justify-center mx-auto text-[#6B6C7B]">
                <Receipt className="w-5 h-5" />
              </div>
              <h4 className="text-xs font-bold text-white">No expenses yet</h4>
              <p className="text-[11px] text-[#8A8B98]">
                Add the first flat expense to start tracking household shares.
              </p>
              <button
                onClick={openCreateExpenseModal}
                className="mt-2 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold transition-all"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Expense</span>
              </button>
            </div>
          ) : (
            <div className="divide-y divide-white/[0.04]">
              {recentExpenses.map((expense) => {
                const payer = flatmates.find((f) => f.id === expense.paidBy.userId);

                return (
                  <div
                    key={expense.id}
                    onClick={() => openViewExpenseModal(expense)}
                    className="py-3 px-2 flex items-center justify-between hover:bg-white/[0.02] rounded-xl transition-colors cursor-pointer group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <CategoryIcon category={expense.category} size="md" />
                      <div className="min-w-0 truncate">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-bold text-white group-hover:text-purple-300 transition-colors block truncate">
                            {expense.description}
                          </span>
                          {expense.receiptUrl && (
                            <span
                              className="p-0.5 rounded bg-purple-500/20 text-purple-300 shrink-0"
                              title="Bill / Receipt attached"
                            >
                              <Paperclip className="w-3 h-3" />
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 text-[11px] text-[#8A8B98] mt-0.5">
                          <span className="truncate">Paid by {expense.paidBy.userName}</span>
                          <span>•</span>
                          <span className="whitespace-nowrap">{formatDate(expense.date)}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 pl-3 shrink-0">
                      <div className="text-right">
                        <span className="text-xs sm:text-sm font-bold font-mono-nums text-white block">
                          {formatRupees(expense.amount)}
                        </span>
                        <span className="text-[10px] text-purple-300 bg-purple-500/10 px-1.5 py-0.2 rounded border border-purple-500/20">
                          {expense.splitMode === 'equal' ? '1/3 Equal' : 'Custom'}
                        </span>
                      </div>
                      <Eye className="w-4 h-4 text-[#6B6C7B] group-hover:text-white transition-colors" />
                    </div>
                  </div>
                );
              })}
            </div>
          )}

        </div>

        {/* Right: Recent Activity Stream (5 Cols) */}
        <div className="lg:col-span-5 rounded-2xl bg-[#101118] border border-white/[0.07] p-5 sm:p-6 space-y-4">
          
          <div className="flex items-center justify-between pb-3.5 border-b border-white/[0.06]">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
                <History className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white tracking-tight">
                  Recent Activity
                </h3>
                <p className="text-[11px] text-[#8A8B98]">
                  Latest 8 shared actions
                </p>
              </div>
            </div>

            <Link
              to="/activity"
              className="text-xs text-purple-400 hover:text-purple-300 font-semibold inline-flex items-center gap-1 transition-colors"
            >
              <span>Full Timeline</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Activity Items List */}
          {activityEvents.length === 0 ? (
            <div className="p-6 text-center space-y-2">
              <div className="w-10 h-10 rounded-xl bg-white/[0.04] border border-white/[0.06] flex items-center justify-center mx-auto text-[#6B6C7B]">
                <History className="w-5 h-5" />
              </div>
              <h4 className="text-xs font-bold text-white">No activity yet</h4>
              <p className="text-[11px] text-[#8A8B98]">
                Activity will appear here when something happens.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {recentActivities.map((act) => {
                const actor = flatmates.find((f) => f.id === act.actorId);

                return (
                  <div
                    key={act.id}
                    onClick={() => openViewActivityModal(act)}
                    className="p-2.5 rounded-xl bg-[#0E0F17] hover:bg-[#141522] border border-white/[0.04] hover:border-purple-500/30 flex items-start gap-2.5 transition-colors cursor-pointer group"
                  >
                    <UserAvatar
                      name={act.actorName}
                      color={actor?.color}
                      size="sm"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-white/90 group-hover:text-white leading-tight">
                        {act.description}
                      </p>
                      <div className="flex items-center gap-1.5 text-[10px] text-[#6B6C7B] mt-1 font-mono-nums">
                        <Clock className="w-3 h-3 text-purple-400" />
                        <span>{formatRelativeTime(act.timestamp)}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

        </div>

      </div>

    </div>
  );
};
