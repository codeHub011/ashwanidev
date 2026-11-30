import React from 'react';

const CARDS = [
  { key: 'total', label: 'Total Complaints', className: 'text-slate-900' },
  { key: 'open', label: 'Awaiting JE Action', className: 'text-blue-700' },
  { key: 'in_progress', label: 'In Progress', className: 'text-amber-700' },
  { key: 'escalated', label: 'Escalated', className: 'text-rose-700' },
  { key: 'delayed', label: 'Delayed', className: 'text-orange-700' },
  { key: 'site_visit_overdue', label: 'Site Visit Overdue', className: 'text-red-700' },
  { key: 'resolved', label: 'Resolved', className: 'text-emerald-700' },
];

// `onCardClick(key)` makes the cards buttons; `activeKey` highlights the selected one.
const MaintenanceStatsCards = ({ stats, only, onCardClick, activeKey }) => {
  const cards = only ? CARDS.filter((card) => only.includes(card.key)) : CARDS;
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-7">
      {cards.map((card) => {
        const content = (
          <>
            <p className="text-xs font-medium text-slate-500">{card.label}</p>
            <p className={`mt-1 text-2xl font-bold ${card.className}`}>{stats?.[card.key] ?? '—'}</p>
          </>
        );
        if (!onCardClick) {
          return (
            <div key={card.key} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              {content}
            </div>
          );
        }
        const active = activeKey === card.key;
        return (
          <button
            key={card.key}
            type="button"
            onClick={() => onCardClick(card.key)}
            className={`rounded-2xl border bg-white p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${
              active ? 'border-blue-500 ring-2 ring-blue-200' : 'border-slate-200 hover:border-slate-300'
            }`}
          >
            {content}
          </button>
        );
      })}
    </div>
  );
};

export default MaintenanceStatsCards;
