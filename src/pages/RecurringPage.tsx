import React from 'react';
import { RecurringExpensesSection } from '../components/RecurringExpensesSection';
import { MonthSelector } from '../components/MonthSelector';
import { useExpenses } from '../hooks/useExpenses';
import { Repeat } from 'lucide-react';

export const RecurringPage: React.FC = () => {
  const { monthlyReport } = useExpenses();

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl lg:text-2xl font-bold tracking-tight text-white">
              Recurring Household Expenses
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-500/15 text-purple-300 border border-purple-500/25">
              Monthly Automation
            </span>
          </div>
          <p className="text-xs text-[#8A8B98] mt-1">
            Manage flat bills that occur each month such as rent, broadband internet, and recurring utilities.
          </p>
        </div>

        <MonthSelector />
      </div>

      {/* Main Recurring Bills Management Section */}
      <RecurringExpensesSection />
    </div>
  );
};
