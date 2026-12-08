import React, { useState, useRef, useEffect } from 'react';
import { Search, X, MoreHorizontal, Loader2 } from 'lucide-react';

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

export function RowActionMenu({
  items = [],
  disabled = false,
  loading = false,
  ariaLabel = 'Row actions',
}) {
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState({ top: 0, right: 16 });
  const triggerRef = useRef(null);
  const menuRef = useRef(null);

  const visibleItems = items.filter(Boolean);

  const updatePosition = () => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const estimatedHeight = visibleItems.length * 40 + 16;
    const spaceBelow = window.innerHeight - rect.bottom;
    const openUpward = spaceBelow < estimatedHeight + 16 && rect.top > estimatedHeight;
    const top = openUpward
      ? Math.max(12, rect.top - estimatedHeight - 6)
      : Math.min(window.innerHeight - estimatedHeight - 12, rect.bottom + 6);
    const right = Math.max(12, window.innerWidth - rect.right);
    setCoords({ top, right });
  };

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(e.target) &&
        triggerRef.current &&
        !triggerRef.current.contains(e.target)
      ) {
        setOpen(false);
      }
    };
    const handleKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const handleScroll = () => setOpen(false);

    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    window.addEventListener('scroll', handleScroll, true);
    window.addEventListener('resize', handleScroll);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
      window.removeEventListener('scroll', handleScroll, true);
      window.removeEventListener('resize', handleScroll);
    };
  }, [open]);

  if (visibleItems.length === 0) return null;

  const handleToggle = (e) => {
    e.stopPropagation();
    if (disabled || loading) return;
    if (!open) updatePosition();
    setOpen((prev) => !prev);
  };

  return (
    <div className="inline-block relative">
      <button
        ref={triggerRef}
        type="button"
        onClick={handleToggle}
        disabled={disabled || loading}
        aria-label={ariaLabel}
        aria-expanded={open}
        aria-haspopup="menu"
        className={`w-8 h-8 rounded-lg inline-flex items-center justify-center border transition-colors cursor-pointer disabled:opacity-50 ${
          open
            ? 'bg-[#EAF5EF] border-[#06452C]/30 text-[#06452C]'
            : 'bg-white border-[#E4EAE7] text-[#45534D] hover:bg-[#F2F6F4] hover:text-[#18221D]'
        }`}
      >
        {loading ? (
          <Loader2 className="w-4 h-4 animate-spin text-[#06452C]" />
        ) : (
          <MoreHorizontal className="w-4 h-4" />
        )}
      </button>

      {open && (
        <div
          ref={menuRef}
          role="menu"
          style={{ top: `${coords.top}px`, right: `${coords.right}px` }}
          className="fixed z-[80] min-w-[200px] bg-white rounded-xl border border-[#E4EAE7] shadow-lg p-1.5 text-left"
        >
          {visibleItems.map((item, idx) => {
            const Icon = item.icon;
            const toneClass =
              item.tone === 'danger'
                ? 'text-red-700 hover:bg-red-50'
                : item.tone === 'brand'
                ? 'text-[#06452C] font-bold hover:bg-[#EAF5EF]'
                : 'text-[#18221D] hover:bg-[#F2F6F4]';

            return (
              <button
                key={idx}
                type="button"
                role="menuitem"
                disabled={item.disabled}
                onClick={(e) => {
                  e.stopPropagation();
                  setOpen(false);
                  item.onClick?.();
                }}
                className={`w-full px-3 py-2 rounded-lg text-[13px] transition-colors flex items-center gap-2.5 cursor-pointer disabled:opacity-50 ${toneClass}`}
              >
                {Icon && <Icon className="w-4 h-4 flex-shrink-0" />}
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
