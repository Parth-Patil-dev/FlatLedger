import React from 'react';
import { useExpenses } from '../hooks/useExpenses';
import { useAuth } from '../hooks/useAuth';
import { MonthSelector } from './MonthSelector';
import { UserAvatar } from './UserAvatar';
import { CategoryIcon } from './CategoryIcon';
import { formatRupees } from '../utils/money';
import {
  Calendar,
  Receipt,
  Users,
  PieChart,
  ArrowDownRight,
  ArrowUpRight,
  Minus,
  IndianRupee,
} from 'lucide-react';

export const MonthlySummarySection: React.FC = () => {
  const { monthlyReport } = useExpenses();
  const { flatmates } = useAuth();

  const {
    monthName,
    expenses,
    totalAmount,
    categorySummaries,
    memberSummaries,
  } = monthlyReport;

  return (
    <div className="space-y-5">
      
      {/* Top Header Card with Month Selector & Total Monthly Spend */}
      <div className="rounded-2xl bg-[#101118] border border-white/[0.07] p-5 sm:p-6 space-y-4">
        
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-white/[0.06]">
          <div>
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-purple-400" />
              <h2 className="text-base font-bold text-white tracking-tight">
                Monthly Breakdown & Reporting
              </h2>
            </div>
            <p className="text-xs text-[#8A8B98] mt-0.5">
              Household billing statement for {monthName} ({expenses.length} expenses)
            </p>
          </div>

          <MonthSelector />
        </div>

        {/* Total Monthly Spend Callout */}
        <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-[#141522] border border-white/[0.05]">
          <div>
            <span className="text-[10px] font-semibold text-[#8A8B98] uppercase tracking-wider block">
              Total Household Expenses for {monthName}
            </span>
            <div className="text-2xl sm:text-3xl font-bold font-mono-nums text-white mt-1">
              {formatRupees(totalAmount)}
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-[#8A8B98]">
            <span className="px-2.5 py-1 rounded-lg bg-purple-500/10 border border-purple-500/20 text-purple-300 font-mono-nums font-semibold">
              {expenses.length} transactions
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-white/[0.04] border border-white/[0.06] text-white/80 font-mono-nums font-semibold">
              {categorySummaries.length} active categories
            </span>
          </div>
        </div>

      </div>

      {/* 2-Column Section: Member Contributions & Category Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        
        {/* Member Breakdown (7 Cols) */}
        <div className="lg:col-span-7 rounded-2xl bg-[#101118] border border-white/[0.07] p-5 space-y-4">
          
          <div className="flex items-center justify-between pb-3 border-b border-white/[0.06]">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-purple-400" />
              <h3 className="text-sm font-bold text-white tracking-tight">
                Member Contributions & Shares
              </h3>
            </div>
            <span className="text-[10px] text-[#8A8B98] uppercase font-semibold">
              {monthName}
            </span>
          </div>

          {/* Member Breakdown List */}
          <div className="space-y-3">
            {memberSummaries.map((member) => {
              const flatmate = flatmates.find((f) => f.id === member.userId);
              const isOverpaid = member.netBalance > 0;
              const isUnderpaid = member.netBalance < 0;

              return (
                <div
                  key={member.userId}
                  className="p-4 rounded-xl bg-[#131420] border border-white/[0.05] space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <UserAvatar
                        name={member.userName}
                        color={flatmate?.color}
                        size="md"
                      />
                      <div>
                        <h4 className="text-xs font-bold text-white">
                          {member.userName}
                        </h4>
                        <span className="text-[10px] text-[#8A8B98]">
                          {flatmate?.email}
                        </span>
                      </div>
                    </div>

                    {/* Net Monthly Balance Pill */}
                    <div
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold font-mono-nums border ${
                        isOverpaid
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                          : isUnderpaid
                          ? 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                          : 'bg-white/[0.05] text-[#8A8B98] border-white/[0.08]'
                      }`}
                    >
                      {isOverpaid ? (
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      ) : isUnderpaid ? (
                        <ArrowDownRight className="w-3.5 h-3.5" />
                      ) : (
                        <Minus className="w-3.5 h-3.5" />
                      )}
                      <span>
                        {isOverpaid
                          ? `+${formatRupees(member.netBalance)}`
                          : formatRupees(member.netBalance)}
                      </span>
                    </div>
                  </div>

                  {/* Paid vs Share Breakdown */}
                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/[0.04] text-xs">
                    <div className="p-2 rounded-lg bg-[#0E0F17] border border-white/[0.03]">
                      <span className="text-[10px] text-[#8A8B98] block">
                        Total Paid Upfront
                      </span>
                      <span className="text-xs sm:text-sm font-bold font-mono-nums text-white mt-0.5 block">
                        {formatRupees(member.totalPaid)}
                      </span>
                    </div>

                    <div className="p-2 rounded-lg bg-[#0E0F17] border border-white/[0.03]">
                      <span className="text-[10px] text-[#8A8B98] block">
                        Assigned Share
                      </span>
                      <span className="text-xs sm:text-sm font-bold font-mono-nums text-purple-300 mt-0.5 block">
                        {formatRupees(member.totalShare)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <p className="text-[11px] text-[#6B6C7B] italic">
            Note: Monthly summaries reflect spend activity strictly during {monthName}. Overall outstanding household debts consider all historical unsettled expenses.
          </p>

        </div>

        {/* Category Summary (5 Cols) */}
        <div className="lg:col-span-5 rounded-2xl bg-[#101118] border border-white/[0.07] p-5 space-y-4">
          
          <div className="flex items-center justify-between pb-3 border-b border-white/[0.06]">
            <div className="flex items-center gap-2">
              <PieChart className="w-4 h-4 text-purple-400" />
              <h3 className="text-sm font-bold text-white tracking-tight">
                Category Summary
              </h3>
            </div>
            <span className="text-[10px] text-purple-300 bg-purple-500/15 border border-purple-500/25 px-2 py-0.5 rounded-full font-mono-nums font-semibold">
              {categorySummaries.length} Categories
            </span>
          </div>

          {/* Render ONLY categories that actually have expenses */}
          {categorySummaries.length === 0 ? (
            <div className="p-8 text-center space-y-2 rounded-xl bg-[#12131D] border border-white/[0.04]">
              <div className="w-10 h-10 rounded-xl bg-white/[0.04] border border-white/[0.06] flex items-center justify-center mx-auto text-[#6B6C7B]">
                <Receipt className="w-5 h-5" />
              </div>
              <h4 className="text-xs font-bold text-white">
                No category expenses
              </h4>
              <p className="text-[11px] text-[#8A8B98]">
                No expenses were recorded for {monthName}.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {categorySummaries.map((item) => (
                <div
                  key={item.category}
                  className="p-3 rounded-xl bg-[#131420] border border-white/[0.05] space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <CategoryIcon category={item.category} size="sm" />
                      <div>
                        <span className="text-xs font-bold text-white block">
                          {item.category}
                        </span>
                        <span className="text-[10px] text-[#8A8B98]">
                          {item.count} {item.count === 1 ? 'expense' : 'expenses'}
                        </span>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="text-xs sm:text-sm font-bold font-mono-nums text-white block">
                        {formatRupees(item.amount)}
                      </span>
                      <span className="text-[10px] text-purple-400 font-mono-nums font-semibold">
                        {item.percentage.toFixed(1)}%
                      </span>
                    </div>
                  </div>

                  {/* Compact horizontal visualization bar */}
                  <div className="w-full h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-purple-500 to-indigo-500 transition-all duration-300"
                      style={{ width: `${Math.max(4, Math.min(100, item.percentage))}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

        </div>

      </div>

    </div>
  );
};
