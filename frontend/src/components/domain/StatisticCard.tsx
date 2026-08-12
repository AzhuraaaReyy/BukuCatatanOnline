import React from 'react';
import { Card } from '../ui/Card';

interface StatisticCardProps {
  title: string;
  value: number | string;
  icon: React.ReactNode;
  description?: string;
  badgeColor?: 'blue' | 'purple' | 'amber' | 'emerald' | 'rose';
}

export const StatisticCard: React.FC<StatisticCardProps> = ({
  title,
  value,
  icon,
  description,
  badgeColor = 'blue',
}) => {
  const colorMap = {
    blue: 'bg-brand-50 text-brand-600 border-brand-100',
    purple: 'bg-purple-50 text-purple-600 border-purple-100',
    amber: 'bg-amber-50 text-amber-600 border-amber-100',
    emerald: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    rose: 'bg-rose-50 text-rose-600 border-rose-100',
  };

  return (
    <Card className="flex items-center gap-4">
      <div className={`p-3.5 rounded-xl border ${colorMap[badgeColor]} shrink-0`}>{icon}</div>
      <div>
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-0.5">{title}</p>
        <h3 className="text-2xl font-bold text-slate-900 leading-none">{value}</h3>
        {description && <p className="text-xs text-slate-500 mt-1">{description}</p>}
      </div>
    </Card>
  );
};
