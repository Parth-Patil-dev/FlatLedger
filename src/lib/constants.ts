import { User, ExpenseCategory } from '../types';

export const FLATMATE_USERS: User[] = [
  {
    id: 'user_parth',
    name: 'Parth',
    email: 'parth@flatledger.app',
    color: '#8B5CF6', // Violet
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'user_himanshu',
    name: 'Himanshu',
    email: 'himanshu@flatledger.app',
    color: '#3B82F6', // Blue
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'user_rudra',
    name: 'Rudra',
    email: 'rudra@flatledger.app',
    color: '#10B981', // Emerald
    createdAt: '2026-01-01T00:00:00.000Z',
  },
];

export interface CategoryOption {
  id: ExpenseCategory;
  label: string;
  iconName: string;
  colorClass: string;
  bgClass: string;
}

export const EXPENSE_CATEGORIES: CategoryOption[] = [
  {
    id: 'Groceries',
    label: 'Groceries',
    iconName: 'ShoppingBag',
    colorClass: 'text-emerald-400',
    bgClass: 'bg-emerald-500/10 border-emerald-500/20',
  },
  {
    id: 'Rent',
    label: 'Rent',
    iconName: 'Home',
    colorClass: 'text-violet-400',
    bgClass: 'bg-violet-500/10 border-violet-500/20',
  },
  {
    id: 'Electricity',
    label: 'Electricity',
    iconName: 'Zap',
    colorClass: 'text-amber-400',
    bgClass: 'bg-amber-500/10 border-amber-500/20',
  },
  {
    id: 'Internet',
    label: 'Internet',
    iconName: 'Wifi',
    colorClass: 'text-cyan-400',
    bgClass: 'bg-cyan-500/10 border-cyan-500/20',
  },
  {
    id: 'Food',
    label: 'Food & Dining',
    iconName: 'Utensils',
    colorClass: 'text-rose-400',
    bgClass: 'bg-rose-500/10 border-rose-500/20',
  },
  {
    id: 'Household',
    label: 'Household',
    iconName: 'Package',
    colorClass: 'text-purple-400',
    bgClass: 'bg-purple-500/10 border-purple-500/20',
  },
  {
    id: 'Utilities',
    label: 'Utilities',
    iconName: 'Flame',
    colorClass: 'text-orange-400',
    bgClass: 'bg-orange-500/10 border-orange-500/20',
  },
  {
    id: 'Maintenance',
    label: 'Maintenance',
    iconName: 'Wrench',
    colorClass: 'text-blue-400',
    bgClass: 'bg-blue-500/10 border-blue-500/20',
  },
  {
    id: 'Transport',
    label: 'Transport',
    iconName: 'Car',
    colorClass: 'text-indigo-400',
    bgClass: 'bg-indigo-500/10 border-indigo-500/20',
  },
  {
    id: 'Other',
    label: 'Other',
    iconName: 'MoreHorizontal',
    colorClass: 'text-zinc-400',
    bgClass: 'bg-zinc-500/10 border-zinc-500/20',
  },
];

export const APP_NAME = 'FlatLedger';
export const APP_TAGLINE = 'Shared expense & debt tracking for 3 flatmates';
