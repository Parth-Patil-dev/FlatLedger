import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { UserAvatar } from './UserAvatar';
import {
  Receipt,
  LayoutDashboard,
  ArrowLeftRight,
  History,
  Repeat,
  Settings,
  ChevronDown,
  LogOut,
  UserCheck,
  Menu,
  X,
  Plus
} from 'lucide-react';
import { useExpenses } from '../hooks/useExpenses';

export const Navbar: React.FC = () => {
  const { currentUser, flatmates, switchUser, logout } = useAuth();
  const { setAddExpenseModalOpen } = useExpenses();
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  const navItems = [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/expenses', label: 'Expenses', icon: Receipt },
    { to: '/recurring', label: 'Recurring', icon: Repeat },
    { to: '/settlements', label: 'Settlements', icon: ArrowLeftRight },
    { to: '/activity', label: 'Activity', icon: History },
  ];


  return (
    <header className="sticky top-0 z-40 w-full border-b border-white/[0.07] bg-[#0A0B10]/95 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
        
        {/* Brand & Desktop Navigation */}
        <div className="flex items-center gap-8">
          <NavLink
            to="/"
            className="flex items-center gap-2.5 group focus:outline-none"
          >
            <div className="w-8 h-8 rounded-xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-400 group-hover:border-purple-500/50 group-hover:text-purple-300 transition-all shadow-[0_0_15px_rgba(139,92,246,0.15)]">
              <Receipt className="w-4 h-4" />
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-bold tracking-tight text-white flex items-center gap-1.5">
                FlatLedger
                <span className="text-[9px] font-mono-nums px-1.5 py-0.2 bg-purple-500/20 text-purple-300 border border-purple-500/30 rounded font-medium">
                  3 Flatmates
                </span>
              </span>
            </div>
          </NavLink>

          {/* Desktop Nav Links */}
          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-all ${
                      isActive
                        ? 'bg-purple-500/15 text-purple-300 border border-purple-500/30 shadow-[0_0_12px_rgba(139,92,246,0.1)]'
                        : 'text-[#8A8B98] hover:text-white hover:bg-white/[0.04]'
                    }`
                  }
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Right Section: Add Expense, Current Flatmate Selector & Settings */}
        <div className="flex items-center gap-2.5">
          
          {/* Quick Add Expense Action Button */}
          <button
            id="btn-nav-add-expense"
            onClick={() => setAddExpenseModalOpen(true)}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-xs font-medium shadow-[0_0_15px_rgba(139,92,246,0.25)] transition-all"
            title="Record New Expense"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Expense</span>
          </button>

          {/* Current User Indicator & Switcher Dropdown */}
          {currentUser && (
            <div className="relative">
              <button
                id="user-menu-button"
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                className="flex items-center gap-2 py-1 px-2 rounded-lg bg-[#12131D] hover:bg-[#181926] border border-white/[0.07] transition-colors focus:outline-none"
                aria-label="User menu"
              >
                <UserAvatar name={currentUser.name} color={currentUser.color} size="sm" />
                <span className="text-xs font-medium text-white/90 hidden sm:inline">
                  {currentUser.name}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-[#8A8B98]" />
              </button>

              {userDropdownOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setUserDropdownOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 w-56 rounded-xl bg-[#141520] border border-white/[0.1] shadow-2xl p-1.5 z-50 animate-in fade-in zoom-in-95 duration-150">
                    <div className="px-3 py-2 border-b border-white/[0.06] mb-1">
                      <span className="text-[10px] uppercase font-semibold tracking-wider text-[#6B6C7B] block">
                        Active Flatmate Profile
                      </span>
                      <span className="text-xs font-bold text-white mt-0.5 block">
                        {currentUser.name}
                      </span>
                      <span className="text-[11px] text-[#8A8B98] truncate block">
                        {currentUser.email}
                      </span>
                    </div>

                    <div className="py-1">
                      <span className="px-3 py-1 text-[10px] text-[#6B6C7B] uppercase tracking-wider font-semibold block">
                        Switch Flatmate
                      </span>
                      {flatmates.map((member) => (
                        <button
                          key={member.id}
                          onClick={() => {
                            switchUser(member.id);
                            setUserDropdownOpen(false);
                          }}
                          className={`w-full flex items-center justify-between px-3 py-1.5 text-xs rounded-lg text-left transition-colors ${
                            member.id === currentUser.id
                              ? 'bg-purple-500/15 text-purple-200 border border-purple-500/25'
                              : 'text-[#A1A1AA] hover:text-white hover:bg-white/[0.04]'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <UserAvatar name={member.name} color={member.color} size="sm" />
                            <span>{member.name}</span>
                          </div>
                          {member.id === currentUser.id && (
                            <UserCheck className="w-3.5 h-3.5 text-purple-400" />
                          )}
                        </button>
                      ))}
                    </div>

                    <div className="pt-1 mt-1 border-t border-white/[0.06]">
                      <button
                        onClick={() => {
                          setUserDropdownOpen(false);
                          logout();
                          navigate('/login');
                        }}
                        className="w-full flex items-center gap-2 px-3 py-1.5 text-xs rounded-lg text-rose-400 hover:bg-rose-500/10 transition-colors"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* Settings Icon */}
          <NavLink
            to="/settings"
            className={({ isActive }) =>
              `p-1.5 rounded-lg border transition-colors ${
                isActive
                  ? 'bg-purple-500/15 text-purple-300 border-purple-500/30'
                  : 'bg-[#12131D] text-[#8A8B98] hover:text-white border-white/[0.07] hover:border-white/[0.12]'
              }`
            }
            title="Settings"
            id="nav-settings-link"
          >
            <Settings className="w-4 h-4" />
          </NavLink>

          {/* Mobile Menu Toggle Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-1.5 rounded-lg bg-[#12131D] text-[#8A8B98] hover:text-white border border-white/[0.07]"
            aria-label="Toggle navigation"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>

        </div>
      </div>

      {/* Mobile Responsive Navigation Bar */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-white/[0.06] bg-[#0A0B10] px-4 py-3 space-y-1.5 animate-in slide-in-from-top-2 duration-150">
          <div className="grid grid-cols-2 gap-1.5 pb-2 border-b border-white/[0.06]">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-2 p-2.5 text-xs font-medium rounded-lg transition-all ${
                      isActive
                        ? 'bg-purple-500/15 text-purple-300 border border-purple-500/30'
                        : 'text-[#8A8B98] hover:text-white hover:bg-white/[0.04]'
                    }`
                  }
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </div>

          <div className="pt-2">
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                setAddExpenseModalOpen(true);
              }}
              className="w-full flex items-center justify-center gap-2 py-2 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold shadow-[0_0_15px_rgba(139,92,246,0.25)]"
            >
              <Plus className="w-4 h-4" />
              <span>Record New Expense</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
