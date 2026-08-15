import React, { useState, useMemo } from 'react';
import { useExpenses } from '../hooks/useExpenses';
import { useAuth } from '../hooks/useAuth';
import { EmptyState } from '../components/EmptyState';
import { UserAvatar } from '../components/UserAvatar';
import { formatDate, formatRelativeTime } from '../utils/formatters';
import { ActivityEvent } from '../types';
import {
  History,
  Clock,
  PlusCircle,
  Edit3,
  Trash2,
  ArrowLeftRight,
  Receipt,
  Filter,
  Calendar,
} from 'lucide-react';

export const ActivityPage: React.FC = () => {
  const { activityEvents, openViewActivityModal } = useExpenses();
  const { flatmates } = useAuth();
  const [filterAction, setFilterAction] = useState<string>('all');
  const [filterActor, setFilterActor] = useState<string>('all');

  const filteredEvents = useMemo(() => {
    return activityEvents.filter((ev) => {
      if (filterAction !== 'all' && ev.action !== filterAction) return false;
      if (filterActor !== 'all' && ev.actorId !== filterActor) return false;
      return true;
    });
  }, [activityEvents, filterAction, filterActor]);

  // Group events by human-friendly Date Headings (Today, Yesterday, or Date string)
  const groupedEvents = useMemo(() => {
    const groups: { title: string; events: ActivityEvent[] }[] = [];
    const map = new Map<string, ActivityEvent[]>();

    const getGroupKey = (timestamp: string): string => {
      try {
        const date = new Date(timestamp);
        const now = new Date();

        if (date.toDateString() === now.toDateString()) {
          return 'Today';
        }

        const yesterday = new Date();
        yesterday.setDate(now.getDate() - 1);
        if (date.toDateString() === yesterday.toDateString()) {
          return 'Yesterday';
        }

        return formatDate(timestamp);
      } catch {
        return 'Earlier';
      }
    };

    filteredEvents.forEach((ev) => {
      const key = getGroupKey(ev.timestamp);
      if (!map.has(key)) {
        map.set(key, []);
      }
      map.get(key)!.push(ev);
    });

    map.forEach((events, title) => {
      groups.push({ title, events });
    });

    return groups;
  }, [filteredEvents]);

  const getActionBadge = (action: string) => {
    switch (action) {
      case 'expense_created':
        return {
          label: 'Created',
          icon: PlusCircle,
          colorClass: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
        };
      case 'expense_updated':
        return {
          label: 'Edited',
          icon: Edit3,
          colorClass: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
        };
      case 'expense_deleted':
        return {
          label: 'Deleted',
          icon: Trash2,
          colorClass: 'text-rose-400 bg-rose-500/10 border-rose-500/20',
        };
      case 'settlement_recorded':
        return {
          label: 'Settled',
          icon: ArrowLeftRight,
          colorClass: 'text-purple-400 bg-purple-500/10 border-purple-500/20',
        };
      default:
        return {
          label: 'Activity',
          icon: Receipt,
          colorClass: 'text-zinc-400 bg-zinc-500/10 border-zinc-500/20',
        };
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl lg:text-2xl font-bold tracking-tight text-white">
              Activity & Timeline
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-500/15 text-purple-300 border border-purple-500/25 font-mono-nums">
              {activityEvents.length} Events
            </span>
          </div>
          <p className="text-xs text-[#8A8B98] mt-1">
            Chronological shared timeline across Parth, Himanshu, and Rudra.
          </p>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-2">
          <select
            value={filterAction}
            onChange={(e) => setFilterAction(e.target.value)}
            className="px-3 py-2 rounded-xl bg-[#141522] border border-white/[0.07] text-xs font-medium text-white focus:outline-none focus:border-purple-500/50"
          >
            <option value="all">All Actions</option>
            <option value="expense_created">Expenses Added</option>
            <option value="expense_updated">Expenses Edited</option>
            <option value="expense_deleted">Expenses Deleted</option>
            <option value="settlement_recorded">Settlements Paid</option>
          </select>

          <select
            value={filterActor}
            onChange={(e) => setFilterActor(e.target.value)}
            className="px-3 py-2 rounded-xl bg-[#141522] border border-white/[0.07] text-xs font-medium text-white focus:outline-none focus:border-purple-500/50"
          >
            <option value="all">All Flatmates</option>
            {flatmates.map((f) => (
              <option key={f.id} value={f.id}>
                By {f.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Grouped Timeline */}
      {activityEvents.length === 0 ? (
        <div className="rounded-2xl bg-[#101118] border border-white/[0.07] p-8">
          <EmptyState
            icon={History}
            title="No activity yet"
            description="Activity will appear here when something happens in the household."
          />
        </div>
      ) : filteredEvents.length === 0 ? (
        <div className="rounded-2xl bg-[#101118] border border-white/[0.07] p-8 text-center text-xs text-[#8A8B98]">
          No activity matched the selected filters.
        </div>
      ) : (
        <div className="space-y-6">
          {groupedEvents.map((group) => (
            <div key={group.title} className="space-y-3">
              
              {/* Date Group Header */}
              <div className="flex items-center gap-2 px-1">
                <Calendar className="w-3.5 h-3.5 text-purple-400" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#A1A1AA]">
                  {group.title}
                </h3>
                <div className="flex-1 h-px bg-white/[0.06]" />
              </div>

              {/* Event Cards */}
              <div className="rounded-2xl bg-[#101118] border border-white/[0.07] p-4 divide-y divide-white/[0.04]">
                {group.events.map((ev) => {
                  const actor = flatmates.find((f) => f.id === ev.actorId);
                  const badge = getActionBadge(ev.action);
                  const ActionIcon = badge.icon;

                  return (
                    <div
                      key={ev.id}
                      onClick={() => openViewActivityModal(ev)}
                      className="py-3 px-2 rounded-xl hover:bg-white/[0.02] flex items-start justify-between gap-4 transition-colors cursor-pointer group"
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <UserAvatar
                          name={ev.actorName}
                          color={actor?.color}
                          size="md"
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs font-bold text-white group-hover:text-purple-300 transition-colors">
                              {ev.actorName}
                            </span>
                            <span
                              className={`text-[10px] px-2 py-0.2 rounded-full font-medium border flex items-center gap-1 ${badge.colorClass}`}
                            >
                              <ActionIcon className="w-2.5 h-2.5" />
                              <span>{badge.label}</span>
                            </span>
                          </div>

                          <p className="text-xs text-white/90 mt-1 leading-relaxed">
                            {ev.description}
                          </p>

                          <div className="flex items-center gap-2 text-[11px] text-[#6B6C7B] mt-1.5 font-mono-nums">
                            <Clock className="w-3 h-3 text-purple-400" />
                            <span>{formatRelativeTime(ev.timestamp)}</span>
                          </div>
                        </div>
                      </div>

                      <div className="text-right shrink-0 self-center">
                        <span className="text-[10px] uppercase font-mono-nums text-[#8A8B98] bg-white/[0.03] px-2 py-1 rounded border border-white/[0.04] group-hover:border-purple-500/30 group-hover:text-purple-300 transition-colors">
                          View details
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

            </div>
          ))}
        </div>
      )}

    </div>
  );
};
