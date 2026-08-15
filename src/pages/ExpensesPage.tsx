import React, { useState, useMemo } from 'react';
import { useExpenses } from '../hooks/useExpenses';
import { useAuth } from '../hooks/useAuth';
import { EmptyState } from '../components/EmptyState';
import { CategoryIcon } from '../components/CategoryIcon';
import { UserAvatar } from '../components/UserAvatar';
import { MonthSelector } from '../components/MonthSelector';
import { MonthlySummarySection } from '../components/MonthlySummarySection';
import { EXPENSE_CATEGORIES } from '../lib/constants';
import { ExpenseCategory, Expense } from '../types';
import { formatRupees } from '../utils/money';
import { formatDate, formatRelativeTime } from '../utils/formatters';
import {
  Receipt,
  Plus,
  Search,
  SlidersHorizontal,
  X,
  Eye,
  Edit3,
  Trash2,
  Calendar,
  IndianRupee,
  Users,
  TrendingUp,
  Filter,
  CheckCircle2,
  PieChart,
  ListFilter,
  Layers,
  Paperclip,
} from 'lucide-react';

export const ExpensesPage: React.FC = () => {
  const {
    expenses,
    totalExpensesCount,
    totalExpensesAmount,
    currentMonthAmount,
    selectedMonthKey,
    monthlyReport,
    openCreateExpenseModal,
    openEditExpenseModal,
    openViewExpenseModal,
    openDeleteExpenseModal,
  } = useExpenses();

  const { flatmates } = useAuth();

  // Active View Tab: 'list' (Expenses Ledger) | 'summary' (Monthly Breakdown)
  const [activeTab, setActiveTab] = useState<'list' | 'summary'>('list');

  // Filters State
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedPayer, setSelectedPayer] = useState<string>('all');
  const [selectedSplitMode, setSelectedSplitMode] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<string>('selected_month'); // 'selected_month', 'all', 'this_month', 'last_month'

  // Filter Logic
  const filteredExpenses = useMemo(() => {
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth();

    const [selectedYearStr, selectedMonthStr] = selectedMonthKey.split('-');
    const selectedYear = parseInt(selectedYearStr, 10);
    const selectedMonthIndex = parseInt(selectedMonthStr, 10) - 1;

    return expenses.filter((expense) => {
      // Search query filter (matches description, category, payer, notes)
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase().trim();
        const matchesDesc = expense.description.toLowerCase().includes(query);
        const matchesCategory = expense.category.toLowerCase().includes(query);
        const matchesPayer = expense.paidBy.userName.toLowerCase().includes(query);
        const matchesNotes = expense.notes ? expense.notes.toLowerCase().includes(query) : false;

        if (!matchesDesc && !matchesCategory && !matchesPayer && !matchesNotes) {
          return false;
        }
      }

      // Category filter
      if (selectedCategory !== 'all' && expense.category !== selectedCategory) {
        return false;
      }

      // Payer filter
      if (selectedPayer !== 'all' && expense.paidBy.userId !== selectedPayer) {
        return false;
      }

      // Split mode filter
      if (selectedSplitMode !== 'all' && expense.splitMode !== selectedSplitMode) {
        return false;
      }

      // Date range filter
      if (dateFilter === 'selected_month') {
        const d = new Date(expense.date);
        if (d.getFullYear() !== selectedYear || d.getMonth() !== selectedMonthIndex) {
          return false;
        }
      } else if (dateFilter === 'this_month') {
        const d = new Date(expense.date);
        if (d.getFullYear() !== currentYear || d.getMonth() !== currentMonth) {
          return false;
        }
      } else if (dateFilter === 'last_month') {
        const d = new Date(expense.date);
        const targetMonth = currentMonth === 0 ? 11 : currentMonth - 1;
        const targetYear = currentMonth === 0 ? currentYear - 1 : currentYear;
        if (d.getFullYear() !== targetYear || d.getMonth() !== targetMonth) {
          return false;
        }
      }

      return true;
    });
  }, [
    expenses,
    searchQuery,
    selectedCategory,
    selectedPayer,
    selectedSplitMode,
    dateFilter,
    selectedMonthKey,
  ]);

  const filteredTotalAmount = useMemo(() => {
    return filteredExpenses.reduce((sum, e) => sum + e.amount, 0);
  }, [filteredExpenses]);

  const hasActiveFilters =
    searchQuery !== '' ||
    selectedCategory !== 'all' ||
    selectedPayer !== 'all' ||
    selectedSplitMode !== 'all' ||
    dateFilter !== 'selected_month';

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setSelectedPayer('all');
    setSelectedSplitMode('all');
    setDateFilter('selected_month');
  };

  return (
    <div className="space-y-6">
      
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl lg:text-2xl font-bold tracking-tight text-white">
              Expenses & Monthly Summary
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-500/15 text-purple-300 border border-purple-500/25 font-mono-nums">
              {monthlyReport.monthName}
            </span>
          </div>
          <p className="text-xs text-[#8A8B98] mt-1">
            Complete record of all household bills, monthly category splits, and member shares.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <MonthSelector />
          <button
            onClick={openCreateExpenseModal}
            id="btn-open-create-expense"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold shadow-[0_0_20px_rgba(139,92,246,0.3)] transition-all cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Record Expense</span>
          </button>
        </div>
      </div>

      {/* Primary View Switcher Tabs */}
      <div className="flex items-center gap-2 border-b border-white/[0.06] pb-3">
        <button
          onClick={() => setActiveTab('list')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'list'
              ? 'bg-purple-600 text-white shadow-[0_0_15px_rgba(139,92,246,0.25)]'
              : 'text-[#8A8B98] hover:text-white hover:bg-white/[0.04]'
          }`}
        >
          <ListFilter className="w-4 h-4" />
          <span>Expense History ({filteredExpenses.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('summary')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'summary'
              ? 'bg-purple-600 text-white shadow-[0_0_15px_rgba(139,92,246,0.25)]'
              : 'text-[#8A8B98] hover:text-white hover:bg-white/[0.04]'
          }`}
        >
          <PieChart className="w-4 h-4" />
          <span>Monthly Breakdown ({monthlyReport.monthName})</span>
        </button>
      </div>

      {/* Render Monthly Summary View */}
      {activeTab === 'summary' ? (
        <MonthlySummarySection />
      ) : (
        <>
          {/* Overview Stat Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            
            <div className="p-4 rounded-2xl bg-[#101118] border border-white/[0.06] flex items-center justify-between">
              <div>
                <span className="text-[10px] font-semibold text-[#8A8B98] uppercase tracking-wider block">
                  {monthlyReport.monthName} Spend
                </span>
                <div className="text-xl font-bold font-mono-nums text-purple-400 mt-1">
                  {formatRupees(monthlyReport.totalAmount)}
                </div>
              </div>
              <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
                <Calendar className="w-5 h-5" />
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[#101118] border border-white/[0.06] flex items-center justify-between">
              <div>
                <span className="text-[10px] font-semibold text-[#8A8B98] uppercase tracking-wider block">
                  Total Household Lifetime Spend
                </span>
                <div className="text-xl font-bold font-mono-nums text-white mt-1">
                  {formatRupees(totalExpensesAmount)}
                </div>
              </div>
              <div className="w-10 h-10 rounded-xl bg-white/[0.04] border border-white/[0.08] flex items-center justify-center text-white/80">
                <IndianRupee className="w-5 h-5" />
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[#101118] border border-white/[0.06] flex items-center justify-between">
              <div>
                <span className="text-[10px] font-semibold text-[#8A8B98] uppercase tracking-wider block">
                  Filtered List Total ({filteredExpenses.length})
                </span>
                <div className="text-xl font-bold font-mono-nums text-cyan-400 mt-1">
                  {formatRupees(filteredTotalAmount)}
                </div>
              </div>
              <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
                <Receipt className="w-5 h-5" />
              </div>
            </div>

          </div>

          {/* Filter & Search Bar */}
          <div className="rounded-2xl bg-[#101118] border border-white/[0.07] p-4 space-y-3">
            
            <div className="flex flex-wrap items-center justify-between gap-3">
              
              {/* Search Input */}
              <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#141522] border border-white/[0.07] w-full sm:w-80">
                <Search className="w-4 h-4 text-[#6B6C7B] shrink-0" />
                <input
                  type="text"
                  id="expense-search-input"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search description, payer, category..."
                  className="bg-transparent text-xs text-white placeholder-[#6B6C7B] focus:outline-none w-full"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="text-[#6B6C7B] hover:text-white cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Quick Selectors: Date Range, Payer & Split Mode */}
              <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                
                {/* Date Filter */}
                <select
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-[#141522] border border-white/[0.07] text-xs font-medium text-white focus:outline-none focus:border-purple-500/50"
                >
                  <option value="selected_month">{monthlyReport.monthName} (Selected)</option>
                  <option value="this_month">Current Month</option>
                  <option value="last_month">Last Month</option>
                  <option value="all">All Time (All Months)</option>
                </select>

                {/* Payer Filter */}
                <select
                  value={selectedPayer}
                  onChange={(e) => setSelectedPayer(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-[#141522] border border-white/[0.07] text-xs font-medium text-white focus:outline-none focus:border-purple-500/50"
                >
                  <option value="all">All Payers</option>
                  {flatmates.map((f) => (
                    <option key={f.id} value={f.id}>
                      Paid by {f.name}
                    </option>
                  ))}
                </select>

                {/* Split Mode Filter */}
                <select
                  value={selectedSplitMode}
                  onChange={(e) => setSelectedSplitMode(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-[#141522] border border-white/[0.07] text-xs font-medium text-white focus:outline-none focus:border-purple-500/50"
                >
                  <option value="all">All Split Types</option>
                  <option value="equal">Equal (1/3)</option>
                  <option value="custom">Custom Splits</option>
                </select>

                {hasActiveFilters && (
                  <button
                    onClick={resetFilters}
                    className="px-3 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-[#8A8B98] hover:text-white text-xs font-medium transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>Reset</span>
                  </button>
                )}

              </div>

            </div>

            {/* Category Pills Strip */}
            <div className="flex items-center gap-1.5 overflow-x-auto py-1 text-xs">
              <button
                onClick={() => setSelectedCategory('all')}
                className={`px-3 py-1.5 rounded-xl font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  selectedCategory === 'all'
                    ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40 font-semibold'
                    : 'text-[#8A8B98] hover:text-white bg-[#141522] border border-white/[0.04]'
                }`}
              >
                All Categories
              </button>
              {EXPENSE_CATEGORIES.map((cat) => {
                const isSelected = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`px-3 py-1.5 rounded-xl font-medium whitespace-nowrap transition-colors flex items-center gap-1.5 cursor-pointer ${
                      isSelected
                        ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40 font-semibold'
                        : 'text-[#8A8B98] hover:text-white bg-[#141522] border border-white/[0.04]'
                    }`}
                  >
                    <span>{cat.label}</span>
                  </button>
                );
              })}
            </div>

          </div>

          {/* Main Expenses Table / List Card */}
          <div className="rounded-2xl bg-[#101118] border border-white/[0.07] overflow-hidden">
            
            {expenses.length === 0 ? (
              <div className="p-8">
                <EmptyState
                  icon={Receipt}
                  title="No expenses recorded yet"
                  description="Record your flat's first grocery bill, rent, or utility expense to start tracking shares automatically."
                  actionButton={
                    <button
                      onClick={openCreateExpenseModal}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold shadow-[0_0_20px_rgba(139,92,246,0.25)] transition-all cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Record First Expense</span>
                    </button>
                  }
                />
              </div>
            ) : filteredExpenses.length === 0 ? (
              <div className="p-8 text-center space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-white/[0.04] border border-white/[0.08] flex items-center justify-center mx-auto text-[#6B6C7B]">
                  <Search className="w-6 h-6" />
                </div>
                <h3 className="text-sm font-bold text-white">
                  No matching expenses found for {dateFilter === 'selected_month' ? monthlyReport.monthName : 'filter'}
                </h3>
                <p className="text-xs text-[#8A8B98] max-w-sm mx-auto">
                  No recorded expenses matched your current selection. Try switching months or clearing filters.
                </p>
                <button
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-purple-600/20 hover:bg-purple-600/30 border border-purple-500/30 text-purple-300 text-xs font-semibold transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Show All Month Expenses</span>
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-white/[0.06] bg-[#0E0F17]/80 text-[10px] font-semibold uppercase tracking-wider text-[#8A8B98]">
                      <th className="py-3 px-4">Expense & Category</th>
                      <th className="py-3 px-4">Paid By</th>
                      <th className="py-3 px-4">Date</th>
                      <th className="py-3 px-4">Split Mode</th>
                      <th className="py-3 px-4 text-right">Amount (₹)</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.04]">
                    {filteredExpenses.map((expense) => {
                      const payer = flatmates.find((f) => f.id === expense.paidBy.userId);

                      return (
                        <tr
                          key={expense.id}
                          onClick={() => openViewExpenseModal(expense)}
                          className="hover:bg-white/[0.02] transition-colors cursor-pointer group"
                        >
                          {/* Description & Category */}
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-3">
                              <CategoryIcon category={expense.category} size="md" />
                              <div className="truncate max-w-[240px]">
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
                                <span className="text-[11px] text-[#6B6C7B]">
                                  {expense.category}
                                  {expense.notes && ` • ${expense.notes}`}
                                </span>
                              </div>
                            </div>
                          </td>

                          {/* Paid By */}
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-2">
                              <UserAvatar
                                name={expense.paidBy.userName}
                                color={payer?.color}
                                size="sm"
                              />
                              <span className="text-xs font-medium text-white/90">
                                {expense.paidBy.userName}
                              </span>
                            </div>
                          </td>

                          {/* Date */}
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <span className="text-xs text-white/80 font-mono-nums block">
                              {formatDate(expense.date)}
                            </span>
                            <span className="text-[10px] text-[#6B6C7B]">
                              {formatRelativeTime(expense.createdAt)}
                            </span>
                          </td>

                          {/* Split Mode */}
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <span
                              className={`text-[11px] px-2 py-0.5 rounded-full font-medium border ${
                                expense.splitMode === 'equal'
                                  ? 'bg-purple-500/10 text-purple-300 border-purple-500/20'
                                  : 'bg-cyan-500/10 text-cyan-300 border-cyan-500/20'
                              }`}
                            >
                              {expense.splitMode === 'equal' ? '1/3 Equal' : 'Custom'}
                            </span>
                          </td>

                          {/* Amount */}
                          <td className="py-3.5 px-4 text-right whitespace-nowrap">
                            <span className="text-xs sm:text-sm font-bold font-mono-nums text-white block">
                              {formatRupees(expense.amount)}
                            </span>
                            <span className="text-[10px] text-[#6B6C7B] font-mono-nums">
                              {expense.amountPaise} p
                            </span>
                          </td>

                          {/* Actions */}
                          <td className="py-3.5 px-4 text-right whitespace-nowrap">
                            <div
                              className="flex items-center justify-end gap-1"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <button
                                onClick={() => openViewExpenseModal(expense)}
                                className="p-1.5 rounded-lg text-[#6B6C7B] hover:text-white hover:bg-white/[0.06] transition-colors"
                                title="View Details"
                              >
                                <Eye className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => openEditExpenseModal(expense)}
                                className="p-1.5 rounded-lg text-[#6B6C7B] hover:text-purple-400 hover:bg-purple-500/10 transition-colors"
                                title="Edit Expense"
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => openDeleteExpenseModal(expense)}
                                className="p-1.5 rounded-lg text-[#6B6C7B] hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                                title="Delete Expense"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

          </div>
        </>
      )}

    </div>
  );
};
