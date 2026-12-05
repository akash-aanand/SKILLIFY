import React from 'react';
export { Button } from './FormInputs';

export const StatusPill = ({ status, variant }) => {
  let colorStyle = 'bg-gray-100 text-gray-700';

  if (variant === 'success' || status === 'Active' || status === 'Completed' || status === 'On Track') {
    colorStyle = 'bg-emerald-50 text-emerald-700 border-emerald-200';
  } else if (variant === 'warning' || status === 'Expiring Soon' || status === 'Learning') {
    colorStyle = 'bg-amber-50 text-amber-700 border-amber-200';
  } else if (variant === 'danger' || status === 'Expired' || status === 'Needs Support') {
    colorStyle = 'bg-rose-50 text-rose-700 border-rose-200';
  } else if (variant === 'info' || status === 'In Progress') {
    colorStyle = 'bg-blue-50 text-blue-700 border-blue-200';
  }

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${colorStyle}`}>
      {status}
    </span>
  );
};

export const Card = ({ children, className = '', title, action }) => {
  return (
    <div className={`bg-white border border-border rounded-xl shadow-sm overflow-hidden ${className}`}>
      {title && (
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <h3 className="text-base font-semibold text-ink">{title}</h3>
          {action && <div>{action}</div>}
        </div>
      )}
      <div className="p-6">{children}</div>
    </div>
  );
};

export const StatCard = ({ title, value, icon: Icon, delta, statusColor = 'primary', subtext }) => {
  return (
    <div className="bg-white border border-border rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-muted uppercase tracking-wider">{title}</span>
        {Icon && (
          <div className="p-2 rounded-lg bg-primary-50 text-primary-700">
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>
      <div className="mt-3 flex items-baseline justify-between">
        <span className="text-2xl font-bold text-ink">{value}</span>
        {delta && (
          <span className={`text-xs font-semibold ${delta.startsWith('+') ? 'text-emerald-600' : 'text-rose-600'}`}>
            {delta}
          </span>
        )}
      </div>
      {subtext && <p className="mt-1 text-xs text-muted">{subtext}</p>}
    </div>
  );
};

export const ProgressBar = ({ progress = 0, color = 'bg-primary-600', height = 'h-2' }) => {
  return (
    <div className={`w-full bg-gray-100 rounded-full overflow-hidden ${height}`}>
      <div
        className={`h-full transition-all duration-300 ${color}`}
        style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
      />
    </div>
  );
};
