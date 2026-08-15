import React from 'react';
import { ExpenseCategory } from '../types';
import {
  ShoppingBag,
  Home,
  Zap,
  Wifi,
  Utensils,
  Package,
  Flame,
  Wrench,
  Car,
  MoreHorizontal,
  LucideIcon,
} from 'lucide-react';
import { EXPENSE_CATEGORIES } from '../lib/constants';

interface CategoryIconProps {
  category: ExpenseCategory;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  className?: string;
}

const ICON_MAP: Record<ExpenseCategory, LucideIcon> = {
  Groceries: ShoppingBag,
  Rent: Home,
  Electricity: Zap,
  Internet: Wifi,
  Food: Utensils,
  Household: Package,
  Utilities: Flame,
  Maintenance: Wrench,
  Transport: Car,
  Other: MoreHorizontal,
};

export const CategoryIcon: React.FC<CategoryIconProps> = ({
  category,
  size = 'md',
  showLabel = false,
  className = '',
}) => {
  const Icon = ICON_MAP[category] || MoreHorizontal;
  const config = EXPENSE_CATEGORIES.find((c) => c.id === category) || {
    colorClass: 'text-zinc-400',
    bgClass: 'bg-zinc-500/10 border-zinc-500/20',
    label: category,
  };

  const sizeBoxClasses = {
    sm: 'w-6 h-6 rounded-lg text-xs',
    md: 'w-8 h-8 rounded-xl text-sm',
    lg: 'w-10 h-10 rounded-2xl text-base',
  }[size];

  const iconSizes = {
    sm: 'w-3.5 h-3.5',
    md: 'w-4 h-4',
    lg: 'w-5 h-5',
  }[size];

  return (
    <div className={`inline-flex items-center gap-2 ${className}`}>
      <div
        className={`${sizeBoxClasses} ${config.bgClass} ${config.colorClass} border flex items-center justify-center shrink-0 transition-transform`}
        title={config.label}
      >
        <Icon className={iconSizes} />
      </div>
      {showLabel && (
        <span className="text-xs font-medium text-white/90 truncate">
          {config.label}
        </span>
      )}
    </div>
  );
};
