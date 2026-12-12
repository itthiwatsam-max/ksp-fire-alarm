import React from 'react';
import {
  Flame,
  AlertTriangle,
  Ban,
  ShieldAlert,
  CheckCircle2,
  Info,
  Activity,
} from 'lucide-react';

interface StatusBadgeProps {
  status: string;
  size?: 'xs' | 'sm';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = 'sm' }) => {
  const s = (status || '').toLowerCase();
  const base =
    size === 'xs'
      ? 'inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[11px] font-semibold border whitespace-nowrap'
      : 'inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-xs font-semibold border whitespace-nowrap';

  if (s.includes('fire')) {
    return (
      <span className={`${base} bg-red-50 text-red-700 border-red-200`}>
        <Flame className="w-3 h-3 text-red-600" />
        {status}
      </span>
    );
  }
  if (s.includes('disabled')) {
    return (
      <span className={`${base} bg-blue-50 text-blue-700 border-blue-200`}>
        <Ban className="w-3 h-3 text-blue-600" />
        {status}
      </span>
    );
  }
  if (s.includes('trouble') || s.includes('fault')) {
    return (
      <span className={`${base} bg-amber-50 text-amber-800 border-amber-300`}>
        <AlertTriangle className="w-3 h-3 text-amber-600" />
        {status}
      </span>
    );
  }
  if (s.includes('supervisory')) {
    return (
      <span className={`${base} bg-orange-50 text-orange-700 border-orange-200`}>
        <ShieldAlert className="w-3 h-3 text-orange-600" />
        {status}
      </span>
    );
  }
  if (s.includes('normal') || s.includes('restored') || s.includes('enabled')) {
    return (
      <span className={`${base} bg-emerald-50 text-emerald-700 border-emerald-200`}>
        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
        {status}
      </span>
    );
  }
  if (s.includes('advise')) {
    return (
      <span className={`${base} bg-purple-50 text-purple-700 border-purple-200`}>
        <Info className="w-3 h-3 text-purple-600" />
        {status}
      </span>
    );
  }
  return (
    <span className={`${base} bg-slate-100 text-slate-700 border-slate-200`}>
      <Activity className="w-3 h-3 text-slate-500" />
      {status}
    </span>
  );
};
