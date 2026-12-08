import React from 'react';
import { Search, X } from 'lucide-react';

export function SurfaceCard({ children, className = '', noPadding = false }) {
  return (
    <div
      className={`bg-white rounded-xl border border-[#E4EAE7] ${
        noPadding ? '' : 'p-4 sm:p-6'
      } ${className}`}
    >
      {children}
    </div>
  );
}

export function MetricCard({ label, value, sublabel, tone = 'default', className = '' }) {
  const valueColor =
    tone === 'brand'
      ? 'text-[#06452C]'
      : tone === 'amber'
      ? 'text-amber-700'
      : tone === 'red'
      ? 'text-red-700'
      : 'text-[#18221D]';

  return (
    <div className={`p-3.5 sm:p-4 rounded-xl bg-white border border-[#E4EAE7] ${className}`}>
      <div className="text-[12px] text-[#5C6963] truncate">{label}</div>
      <div className={`text-[20px] sm:text-[22px] font-bold tabular-nums mt-0.5 leading-tight truncate ${valueColor}`}>
        {value}
      </div>
      {sublabel && (
        <div className="text-[12px] text-[#5C6963] mt-0.5 truncate">{sublabel}</div>
      )}
    </div>
  );
}

const STATUS_STYLES = {
  success: {
    wrap: 'bg-[#EAF5EF] text-[#06452C]',
    dot: 'bg-[#0B5D3B]',
  },
  warning: {
    wrap: 'bg-amber-50 text-amber-800',
    dot: 'bg-amber-500',
  },
  danger: {
    wrap: 'bg-red-50 text-red-700',
    dot: 'bg-red-500',
  },
  info: {
    wrap: 'bg-[#EEF4F2] text-[#18221D]',
    dot: 'bg-[#5C6963]',
  },
};

export const inferStatusTone = (label) => {
  const s = String(label || '').toLowerCase();
  if (
    s.includes('approv') ||
    s.includes('assign') ||
    s.includes('promot') && !s.includes('trial') ||
    s.includes('hired') ||
    s.includes('enrolled') ||
    s.includes('accept') ||
    s.includes('complet') ||
    s.includes('active') ||
    s.includes('present')
  ) {
    return 'success';
  }
  if (
    s.includes('declin') ||
    s.includes('reject') ||
    s.includes('vacant') ||
    s.includes('repeat') ||
    s.includes('absent') ||
    s.includes('unpaid') ||
    s.includes('fail')
  ) {
    return 'danger';
  }
  if (
    s.includes('pend') ||
    s.includes('review') ||
    s.includes('trial') ||
    s.includes('shortlist') ||
    s.includes('interview') ||
    s.includes('late') ||
    s.includes('progress')
  ) {
    return 'warning';
  }
  return 'info';
};

export function StatusBadge({ label, tone, className = '' }) {
  const resolved = tone || inferStatusTone(label);
  const style = STATUS_STYLES[resolved] || STATUS_STYLES.info;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[12px] font-bold whitespace-nowrap ${style.wrap} ${className}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${style.dot}`} />
      <span>{label}</span>
    </span>
  );
}

export function SearchInput({
  value,
  onChange,
  placeholder = 'Search...',
  className = '',
  ariaLabel,
}) {
  return (
    <div className={`relative ${className}`}>
      <Search className="w-4 h-4 text-[#6E7C76] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={ariaLabel || placeholder}
        className="w-full h-10 pl-10 pr-9 rounded-xl border border-[#D4DDD8] bg-[#F8FAF9] text-[13px] text-[#18221D] placeholder:text-[#8A9791] focus:outline-none focus:bg-white focus:border-[#06452C] focus:ring-2 focus:ring-[#06452C]/15 transition-colors"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear search"
          className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-lg text-[#6E7C76] hover:text-[#18221D] hover:bg-[#E8EEEB] transition-colors cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="py-10 px-4 text-center rounded-xl bg-[#F8FAF9] border border-[#E4EAE7] space-y-2">
      {Icon && (
        <div className="w-10 h-10 rounded-xl bg-[#EAF5EF] text-[#06452C] flex items-center justify-center mx-auto">
          <Icon className="w-5 h-5" />
        </div>
      )}
      <div className="text-[14px] font-bold text-[#18221D]">{title}</div>
      {description && (
        <p className="text-[13px] text-[#5C6963] max-w-sm mx-auto leading-relaxed">
          {description}
        </p>
      )}
      {action && <div className="pt-2">{action}</div>}
    </div>
  );
}
