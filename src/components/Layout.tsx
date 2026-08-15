import React from 'react';
import { Outlet } from 'react-router-dom';
import { Navbar } from './Navbar';
import { OfflineBanner } from './OfflineBanner';
import { ExpenseModal } from './ExpenseModal';
import { ExpenseDetailsModal } from './ExpenseDetailsModal';
import { DeleteConfirmModal } from './DeleteConfirmModal';
import { ActivityDetailModal } from './ActivityDetailModal';
import { RecordSettlementModal } from './RecordSettlementModal';
import { RecurringExpenseModal } from './RecurringExpenseModal';
import { useExpenses } from '../hooks/useExpenses';
import { ShieldCheck, Plus } from 'lucide-react';

export const Layout: React.FC = () => {
  const { openCreateExpenseModal } = useExpenses();

  return (
    <div className="min-h-screen flex flex-col bg-[#08090D] text-[#F5F5F7] antialiased selection:bg-purple-500/30 selection:text-white relative">
      {/* Top Navigation */}
      <Navbar />

      {/* Offline Status Banner */}
      <OfflineBanner />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 pb-20 sm:pb-8">
        <Outlet />
      </main>

      {/* Mobile Floating Quick Add Button */}
      <div className="sm:hidden fixed bottom-5 right-5 z-30">
        <button
          id="btn-mobile-fab-add-expense"
          onClick={openCreateExpenseModal}
          className="w-13 h-13 rounded-full bg-purple-600 hover:bg-purple-500 active:scale-95 text-white flex items-center justify-center shadow-[0_4px_25px_rgba(139,92,246,0.5)] border border-purple-400/40 transition-all cursor-pointer"
          aria-label="Add Expense"
        >
          <Plus className="w-6 h-6" />
        </button>
      </div>

      {/* Compact Household Footer */}
      <footer className="border-t border-white/[0.05] bg-[#0A0B10]/80 py-4 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3 text-xs text-[#6B6C7B]">
          <div className="flex items-center gap-2 font-mono-nums">
            <span className="font-semibold text-white/80">FlatLedger</span>
            <span>•</span>
            <span>Parth, Himanshu, Rudra</span>
          </div>

          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1 text-[11px] text-[#8A8B98]">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Real-Time Synchronized</span>
            </span>
          </div>
        </div>
      </footer>

      {/* Global Application Modals */}
      <ExpenseModal />
      <ExpenseDetailsModal />
      <DeleteConfirmModal />
      <ActivityDetailModal />
      <RecordSettlementModal />
      <RecurringExpenseModal />
    </div>
  );
};

