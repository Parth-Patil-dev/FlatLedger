import React from 'react';
import { getInitials } from '../utils/formatters';

interface UserAvatarProps {
  name: string;
  color?: string;
  size?: 'sm' | 'md' | 'lg';
  showName?: boolean;
}

export const UserAvatar: React.FC<UserAvatarProps> = ({
  name,
  color = '#8B5CF6',
  size = 'md',
  showName = false,
}) => {
  const sizeClasses = {
    sm: 'w-6 h-6 text-[10px]',
    md: 'w-8 h-8 text-xs',
    lg: 'w-10 h-10 text-sm font-semibold',
  }[size];

  return (
    <div className="inline-flex items-center gap-2">
      <div
        className={`${sizeClasses} rounded-full flex items-center justify-center font-bold text-white tracking-wider border border-white/10 shrink-0 select-none shadow-sm`}
        style={{ backgroundColor: color }}
        title={name}
      >
        {getInitials(name)}
      </div>
      {showName && (
        <span className="text-xs font-medium text-white/90">{name}</span>
      )}
    </div>
  );
};
