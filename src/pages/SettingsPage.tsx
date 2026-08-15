import React from 'react';
import { useAuth } from '../hooks/useAuth';
import { UserAvatar } from '../components/UserAvatar';
import { EXPENSE_CATEGORIES } from '../lib/constants';
import { RecurringExpensesSection } from '../components/RecurringExpensesSection';
import {
  Users,
  Sliders,
  DollarSign,
  ShieldCheck,
  Server,
  Layers,
  Database,
  Repeat
} from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const { flatmates, currentUser, switchUser } = useAuth();

  return (
    <div className="space-y-6 max-w-4xl">
      
      {/* Page Header */}
      <div>
        <h1 className="text-xl lg:text-2xl font-bold tracking-tight text-white">
          Settings & Flatmates
        </h1>
        <p className="text-xs text-[#8A8B98] mt-1">
          Household configuration, member directory, recurring bills, and ledger preferences.
        </p>
      </div>

      {/* Recurring Household Expenses Section */}
      <RecurringExpensesSection />

      {/* Flatmates Directory Card */}
      <div className="rounded-2xl bg-[#101118] border border-white/[0.07] p-5 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-white/[0.05]">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-purple-400" />
            <h3 className="text-sm font-bold text-white">Flatmate Profiles (Exactly 3)</h3>
          </div>
          <span className="text-[10px] text-purple-300 bg-purple-500/15 border border-purple-500/25 px-2 py-0.5 rounded-full font-mono-nums font-semibold">
            Fixed Group
          </span>
        </div>

        <p className="text-xs text-[#8A8B98]">
          FlatLedger is configured exclusively for 3 flatmates. You can switch your active view below:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {flatmates.map((flatmate) => {
            const isCurrent = currentUser?.id === flatmate.id;
            return (
              <div
                key={flatmate.id}
                className={`p-4 rounded-xl border transition-all ${
                  isCurrent
                    ? 'bg-[#151624] border-purple-500/40 shadow-[0_0_20px_rgba(139,92,246,0.15)]'
                    : 'bg-[#12131D] border-white/[0.05]'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <UserAvatar name={flatmate.name} color={flatmate.color} size="lg" />
                  {isCurrent && (
                    <span className="text-[10px] font-bold text-purple-300 bg-purple-500/20 px-2 py-0.5 rounded-full">
                      Active
                    </span>
                  )}
                </div>

                <div className="space-y-0.5">
                  <h4 className="text-sm font-bold text-white">{flatmate.name}</h4>
                  <p className="text-[11px] text-[#8A8B98] truncate">{flatmate.email}</p>
                </div>

                {!isCurrent && (
                  <button
                    onClick={() => switchUser(flatmate.id)}
                    className="w-full mt-3 py-1.5 rounded-lg bg-[#181928] hover:bg-[#202135] text-white text-xs font-medium border border-white/[0.06] transition-colors"
                  >
                    Switch to {flatmate.name}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Expense Categories Card */}
      <div className="rounded-2xl bg-[#101118] border border-white/[0.07] p-5 space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-white/[0.05]">
          <Sliders className="w-4 h-4 text-purple-400" />
          <h3 className="text-sm font-bold text-white">Configured Expense Categories</h3>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {EXPENSE_CATEGORIES.map((cat) => (
            <div
              key={cat.id}
              className="p-2.5 rounded-xl bg-[#131420] border border-white/[0.05] flex items-center gap-2"
            >
              <div className="w-2 h-2 rounded-full bg-purple-400" />
              <span className="text-xs text-white/90 font-medium">{cat.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Architecture & Cloud Readiness Card */}
      <div className="rounded-2xl bg-[#101118] border border-white/[0.07] p-5 space-y-3">
        <div className="flex items-center justify-between pb-3 border-b border-white/[0.05]">
          <div className="flex items-center gap-2">
            <Database className="w-4 h-4 text-purple-400" />
            <h3 className="text-sm font-bold text-white">System Architecture & Reliability Engine</h3>
          </div>
          <span className="text-[10px] font-mono-nums text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full">
            Block 7: Cloud Firestore & Offline Cache
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="p-3 rounded-xl bg-[#131420] border border-white/[0.05] space-y-1">
            <span className="text-[#8A8B98] block">Database & Real-Time Sync</span>
            <span className="text-white font-semibold flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              Cloud Firestore (Persistent Client Cache)
            </span>
          </div>

          <div className="p-3 rounded-xl bg-[#131420] border border-white/[0.05] space-y-1">
            <span className="text-[#8A8B98] block">Financial Engine</span>
            <span className="text-white font-semibold flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-purple-400" />
              Zero-Loss Integer Paise Arithmetic
            </span>
          </div>
        </div>
      </div>

    </div>
  );
};

