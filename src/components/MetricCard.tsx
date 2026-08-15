import React from 'react';
import { LucideIcon } from 'lucide-react';

interface MetricCardProps {
  id?: string;
  title: string;
  value: string;
  subtitle?: string;
  icon: LucideIcon;
  badge?: {
    text: string;
    variant?: 'neutral' | 'success' | 'warning' | 'purple';
  };
  highlight?: boolean;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  id,
  title,
  value,
  subtitle,
  icon: Icon,
  badge,
  highlight = false,
}) => {
  const badgeColors = {
    neutral: 'bg-white/[0.06] text-[#A1A1AA] border-white/[0.08]',
    success: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    warning: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    purple: 'bg-purple-500/10 text-purple-300 border-purple-500/25',
  }[badge?.variant || 'neutral'];

  return (
    <div
      id={id}
      className={`relative rounded-2xl p-5 border transition-all duration-200 overflow-hidden ${
        highlight
          ? 'bg-[#12131D] border-purple-500/30 shadow-[0_0_25px_rgba(139,92,246,0.12)]'
          : 'bg-[#101118] border-white/[0.07] hover:border-white/[0.12]'
      }`}
    >
      {highlight && (
        <div
          className="absolute -right-10 -top-10 w-32 h-32 rounded-full pointer-events-none opacity-40"
          style={{
            background: 'radial-gradient(circle, rgba(139, 92, 246, 0.25) 0%, transparent 70%)',
          }}
        />
      )}

      <div className="flex items-center justify-between gap-2 mb-3 relative z-10">
        <span className="text-xs font-medium text-[#8A8B98] tracking-wide">
          {title}
        </span>
        <div className="w-8 h-8 rounded-lg bg-[#161722] border border-white/[0.06] flex items-center justify-center text-purple-400">
          <Icon className="w-4 h-4" />
        </div>
      </div>

      <div className="relative z-10 space-y-1">
        <div className="text-xl font-bold tracking-tight text-white font-mono-nums">
          {value}
        </div>
        {subtitle && (
          <p className="text-[11px] text-[#6B6C7B] leading-tight">
            {subtitle}
          </p>
        )}
      </div>

      {badge && (
        <div className="mt-3 pt-3 border-t border-white/[0.04] flex items-center justify-between text-[10px]">
          <span className="text-[#6B6C7B]">Status</span>
          <span
            className={`px-2 py-0.5 rounded-full font-medium border ${badgeColors}`}
          >
            {badge.text}
          </span>
        </div>
      )}
    </div>
  );
};
