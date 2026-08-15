import React from 'react';
import { ChevronLeft, ChevronRight, Calendar, RotateCcw } from 'lucide-react';
import { useExpenses } from '../hooks/useExpenses';

interface MonthSelectorProps {
  className?: string;
  compact?: boolean;
}

export const MonthSelector: React.FC<MonthSelectorProps> = ({
  className = '',
  compact = false,
}) => {
  const {
    selectedMonthKey,
    setSelectedMonthKey,
    goToPreviousMonth,
    goToNextMonth,
    goToCurrentMonth,
    monthlyReport,
  } = useExpenses();

  const now = new Date();
  const currentMonthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const isCurrentMonth = selectedMonthKey === currentMonthKey;

  return (
    <div
      className={`inline-flex items-center gap-1.5 p-1 rounded-2xl bg-[#12131D] border border-white/[0.08] shadow-sm ${className}`}
    >
      {/* Previous Month Button */}
      <button
        type="button"
        id="btn-prev-month"
        onClick={goToPreviousMonth}
        aria-label="Previous month"
        className="p-1.5 rounded-xl text-[#8A8B98] hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
        title="Previous Month"
      >
        <ChevronLeft className="w-4 h-4" />
      </button>

      {/* Month & Year Display / Input */}
      <div className="flex items-center gap-2 px-2.5 py-1">
        <Calendar className="w-3.5 h-3.5 text-purple-400 shrink-0" />
        <span
          id="current-selected-month-label"
          className="text-xs sm:text-sm font-bold text-white tracking-tight whitespace-nowrap font-mono-nums"
        >
          {monthlyReport.monthName}
        </span>
      </div>

      {/* Next Month Button */}
      <button
        type="button"
        id="btn-next-month"
        onClick={goToNextMonth}
        aria-label="Next month"
        className="p-1.5 rounded-xl text-[#8A8B98] hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
        title="Next Month"
      >
        <ChevronRight className="w-4 h-4" />
      </button>

      {/* Jump to Current Month if not already active */}
      {!isCurrentMonth && (
        <button
          type="button"
          id="btn-jump-current-month"
          onClick={goToCurrentMonth}
          className="ml-1 px-2.5 py-1 rounded-xl text-[11px] font-semibold text-purple-300 bg-purple-500/15 hover:bg-purple-500/25 border border-purple-500/30 transition-colors flex items-center gap-1"
          title="Return to Current Month"
        >
          <RotateCcw className="w-3 h-3" />
          <span className="hidden sm:inline">This Month</span>
        </button>
      )}
    </div>
  );
};
