import React from 'react';

interface StatusBadgeProps {
  status: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  const normalized = status ? status.toUpperCase() : 'UNKNOWN';

  let style = 'bg-slate-100 text-slate-800 border-slate-200';

  switch (normalized) {
    case 'ACTIVE':
    case 'APPROVED':
    case 'PAID':
    case 'DELIVERED':
    case 'COMPLETED':
    case 'PUBLISHED':
      style = 'bg-emerald-50 text-emerald-700 border-emerald-200';
      break;

    case 'PENDING':
    case 'PROCESSING':
    case 'REQUESTED':
      style = 'bg-amber-50 text-amber-700 border-amber-200';
      break;

    case 'INACTIVE':
    case 'REJECTED':
    case 'SUSPENDED':
    case 'FAILED':
    case 'CANCELLED':
    case 'OUT_OF_STOCK':
      style = 'bg-rose-50 text-rose-700 border-rose-200';
      break;

    case 'ASSIGNED':
    case 'SHIPPED':
      style = 'bg-blue-50 text-blue-700 border-blue-200';
      break;
  }

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${style}`}>
      {normalized}
    </span>
  );
};
