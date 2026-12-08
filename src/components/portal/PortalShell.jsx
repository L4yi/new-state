import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  X, Bell, LogOut, ArrowLeft, Megaphone, MoreHorizontal, ChevronRight
} from 'lucide-react';
import { getRoleLabel } from './PortalRouter';

const getCleanInitials = (name) => {
  if (!name) return 'US';
  const clean = name.toString().replace(/\(.*?\)/g, '').replace(/\[.*?\]/g, '').trim();
  const withoutTitles = clean.replace(/^(dr|mr|mrs|miss|ms|chief|alhaji|master|prof|engr|pastor|rev)\.?\s+/i, '');
  const words = withoutTitles.split(/[\s_-]+/).filter((w) => /^[a-zA-Z]/.test(w));
  if (words.length === 0) return 'US';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
};

export default function PortalShell({
  user,
  role,
  sessionInfo,
  announcements = [],
  navSections = [],
  mobileTabs = null,
  activeNavId,
  onSelectNav,
  pageTitle,
  pageSubtitle,
  topBarActions,
  sidebarFooter,
  onLogout,
  onNavigateHome,
  children,
}) {
  const [noticesOpen, setNoticesOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [moreSheetOpen, setMoreSheetOpen] = useState(false);
  const noticesRef = useRef(null);
  const accountRef = useRef(null);

  const displayName = (user?.name || user?.staffId || user?.id || user?.email || 'Portal User')
    .replace(/\(.*?\)/g, '')
    .trim();
  const roleSubtitle = getRoleLabel(role, user);
  const activeSession = (sessionInfo?.currentSession || '2026/2027')
    .replace(' Academic Session', '')
    .trim();
  const activeTerm = sessionInfo?.currentTerm || '3rd Term';
  const noticesList = Array.isArray(announcements) ? announcements : [];

  // Flatten all nav items for automatic mobile bottom bar + "More" sheet partitioning
  const allNavItems = useMemo(() => {
    return navSections.flatMap((group) =>
      (group.items || []).map((item) => ({
        ...item,
        section: group.section || '',
      }))
    );
  }, [navSections]);

  const { primaryMobileTabs, overflowMobileItems } = useMemo(() => {
    if (Array.isArray(mobileTabs) && mobileTabs.length > 0) {
      const primaryIds = new Set(mobileTabs.map((t) => t.id));
      const overflow = allNavItems.filter((item) => !primaryIds.has(item.id));
      return {
        primaryMobileTabs: mobileTabs,
        overflowMobileItems: overflow,
      };
    }

    if (allNavItems.length <= 4) {
      return {
        primaryMobileTabs: allNavItems.map((i) => ({ ...i, shortLabel: i.shortLabel || i.label })),
        overflowMobileItems: [],
      };
    }

    const firstFour = allNavItems.slice(0, 4).map((i) => ({ ...i, shortLabel: i.shortLabel || i.label }));
    return {
      primaryMobileTabs: firstFour,
      overflowMobileItems: allNavItems.slice(4),
    };
  }, [mobileTabs, allNavItems]);

  const hasMoreSheet = overflowMobileItems.length > 0 || Boolean(sidebarFooter);
  const isOverflowActive = overflowMobileItems.some((item) => item.id === activeNavId);
  const overflowAlertCount = overflowMobileItems.reduce(
    (sum, item) => sum + (item.badgeTone === 'alert' && typeof item.badge === 'number' ? item.badge : 0),
    0
  );

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (noticesRef.current && !noticesRef.current.contains(e.target)) {
        setNoticesOpen(false);
      }
      if (accountRef.current && !accountRef.current.contains(e.target)) {
        setAccountOpen(false);
      }
    };
    if (noticesOpen || accountOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [noticesOpen, accountOpen]);

  const handleNavClick = (id) => {
    if (onSelectNav) onSelectNav(id);
    setMoreSheetOpen(false);
  };

  const bottomColCount = primaryMobileTabs.length + (hasMoreSheet ? 1 : 0);
  const bottomGridClass =
    bottomColCount === 2
      ? 'grid-cols-2'
      : bottomColCount === 3
      ? 'grid-cols-3'
      : bottomColCount === 4
      ? 'grid-cols-4'
      : 'grid-cols-5';

  return (
    <div className="min-h-screen bg-[#F5F7F6] text-[#18221D] flex font-sans overflow-x-clip">
      {/* Desktop Left Sidebar (lg+) */}
      <aside className="hidden lg:flex lg:flex-col w-64 flex-shrink-0 border-r border-[#E4EAE7] bg-white sticky top-0 h-screen print:hidden">
        {/* Brand Header */}
        <div className="h-16 px-5 border-b border-[#E8EEEB] flex items-center flex-shrink-0">
          <button
            type="button"
            onClick={onNavigateHome}
            className="flex items-center gap-2.5 text-left focus:outline-none cursor-pointer min-w-0"
          >
            <div className="w-8 h-8 rounded-lg bg-[#F5F7F6] border border-[#E4EAE7] p-1 flex items-center justify-center flex-shrink-0">
              <img src="/school-logo.png" alt="NSHS" className="w-full h-full object-contain" />
            </div>
            <div className="min-w-0">
              <div className="text-[14px] font-bold text-[#18221D] truncate leading-tight">
                New State High
              </div>
              <div className="text-[12px] text-[#5C6963] truncate leading-tight">
                {activeTerm} · {activeSession}
              </div>
            </div>
          </button>
        </div>

        {/* Navigation Sections */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5" aria-label="Portal navigation">
          {navSections.map((group, idx) => (
            <div key={group.section || idx} className="space-y-1">
              {group.section && (
                <div className="px-3 pb-1 text-[12px] font-bold text-[#6E7C76]">
                  {group.section}
                </div>
              )}
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = activeNavId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    className={`w-full px-3 py-2.5 rounded-xl text-[13px] transition-colors flex items-center justify-between gap-2.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06452C]/25 ${
                      isActive
                        ? 'bg-[#06452C] text-white font-bold'
                        : 'text-[#36443E] hover:bg-[#F2F6F4] hover:text-[#18221D] font-normal'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      {Icon && (
                        <Icon
                          className={`w-4 h-4 flex-shrink-0 ${
                            isActive ? 'text-white' : 'text-[#5C6963]'
                          }`}
                        />
                      )}
                      <span className="truncate">{item.label}</span>
                    </span>
                    {item.badge !== undefined && item.badge !== null && item.badge !== '' && (
                      <span
                        className={`px-2 py-0.5 rounded-lg text-[11px] font-bold tabular-nums flex-shrink-0 ${
                          isActive
                            ? 'bg-white/20 text-white'
                            : item.badgeTone === 'alert'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-[#EEF2F0] text-[#45534D]'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Sidebar Footer */}
        <div className="p-3 border-t border-[#E8EEEB] space-y-1.5 flex-shrink-0">
          {sidebarFooter && <div className="pb-1.5">{sidebarFooter}</div>}

          <button
            type="button"
            onClick={onNavigateHome}
            className="w-full px-3 py-2 rounded-xl text-[13px] text-[#5C6963] hover:bg-[#F2F6F4] hover:text-[#18221D] transition-colors flex items-center gap-2.5 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Main Website</span>
          </button>

          <button
            type="button"
            onClick={onLogout}
            className="w-full px-3 py-2 rounded-xl text-[13px] text-[#5C6963] hover:bg-red-50 hover:text-red-700 transition-colors flex items-center gap-2.5 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col overflow-x-clip">
        {/* Single Slim Top Header (Zero Hamburger on Mobile) */}
        <header className="min-h-14 sm:h-16 bg-white/95 backdrop-blur-xs border-b border-[#E4EAE7] px-3.5 sm:px-6 lg:px-8 pt-[env(safe-area-inset-top)] flex items-center justify-between gap-2.5 sm:gap-3 sticky top-0 z-30 print:hidden">
          <div className="flex items-center gap-2.5 min-w-0 py-2">
            {/* Compact School Mark on Mobile (replaces hamburger) */}
            <div className="lg:hidden w-8 h-8 rounded-lg bg-[#F5F7F6] border border-[#E4EAE7] p-1 flex items-center justify-center flex-shrink-0">
              <img src="/school-logo.png" alt="NSHS" className="w-full h-full object-contain" />
            </div>

            <div className="min-w-0">
              <h1 className="text-[15px] sm:text-[18px] font-bold text-[#18221D] truncate leading-tight">
                {pageTitle || 'Dashboard'}
              </h1>
              {pageSubtitle && (
                <p className="text-[11px] sm:text-[12px] text-[#5C6963] truncate leading-tight">
                  {pageSubtitle}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-3 flex-shrink-0">
            {topBarActions && (
              <div className="hidden md:flex items-center gap-2">{topBarActions}</div>
            )}

            {/* Announcements Bell Popover */}
            <div className="relative" ref={noticesRef}>
              <button
                type="button"
                onClick={() => {
                  setNoticesOpen((prev) => !prev);
                  setAccountOpen(false);
                }}
                className="relative p-2 rounded-xl text-[#45534D] hover:bg-[#F2F6F4] hover:text-[#18221D] transition-colors cursor-pointer"
                aria-label="School announcements"
                title="School announcements"
              >
                <Bell className="w-4 h-4" />
                {noticesList.length > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#0B5D3B]" />
                )}
              </button>

              {noticesOpen && (
                <div className="fixed inset-x-3 top-16 sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:w-96 bg-white rounded-2xl border border-[#E4EAE7] shadow-lg p-4 z-50">
                  <div className="flex items-center justify-between pb-3 border-b border-[#EDF1EF]">
                    <span className="text-[14px] font-bold text-[#18221D] flex items-center gap-2">
                      <Megaphone className="w-4 h-4 text-[#06452C]" />
                      School Notices
                    </span>
                    <span className="text-[12px] text-[#5C6963] tabular-nums">
                      {noticesList.length} total
                    </span>
                  </div>

                  <div className="max-h-72 overflow-y-auto divide-y divide-[#EDF1EF] mt-1">
                    {noticesList.length === 0 ? (
                      <p className="py-6 text-center text-[13px] text-[#5C6963]">
                        No announcements yet.
                      </p>
                    ) : (
                      noticesList.slice(0, 5).map((item, index) => (
                        <div key={item.id || item.announcementId || index} className="py-3 space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[13px] font-bold text-[#18221D]">
                              {item.title}
                            </span>
                            {item.date && (
                              <span className="text-[11px] text-[#6E7C76] tabular-nums flex-shrink-0">
                                {item.date}
                              </span>
                            )}
                          </div>
                          <p className="text-[12px] text-[#5C6963] leading-relaxed">
                            {item.content}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* User Avatar + Account Popover (Mobile & Desktop Sign Out / Website access) */}
            <div className="relative pl-1.5 sm:pl-2 border-l border-[#E8EEEB]" ref={accountRef}>
              <button
                type="button"
                onClick={() => {
                  setAccountOpen((prev) => !prev);
                  setNoticesOpen(false);
                }}
                className="flex items-center gap-2.5 text-left rounded-xl p-1 hover:bg-[#F2F6F4] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06452C]/25"
                aria-label="Account menu"
              >
                <div className="w-8 h-8 rounded-xl bg-[#06452C] text-white text-[12px] font-bold flex items-center justify-center flex-shrink-0">
                  {getCleanInitials(displayName)}
                </div>
                <div className="hidden sm:block text-left min-w-0 max-w-[180px]">
                  <div className="text-[13px] font-bold text-[#18221D] truncate leading-tight">
                    {displayName}
                  </div>
                  <div className="text-[12px] text-[#5C6963] truncate leading-tight">
                    {roleSubtitle}
                  </div>
                </div>
              </button>

              {accountOpen && (
                <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl border border-[#E4EAE7] shadow-lg p-3 z-50 space-y-2">
                  <div className="px-2 py-1.5 border-b border-[#EDF1EF]">
                    <div className="text-[13px] font-bold text-[#18221D] truncate">{displayName}</div>
                    <div className="text-[12px] text-[#5C6963] truncate">{roleSubtitle}</div>
                    <div className="text-[11px] text-[#6E7C76] mt-0.5">
                      {activeTerm} · {activeSession}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setAccountOpen(false);
                      onNavigateHome?.();
                    }}
                    className="w-full px-2.5 py-2 rounded-xl text-[13px] text-[#36443E] hover:bg-[#F2F6F4] transition-colors flex items-center gap-2.5 cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4 text-[#5C6963]" />
                    <span>Main Website</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setAccountOpen(false);
                      onLogout?.();
                    }}
                    className="w-full px-2.5 py-2 rounded-xl text-[13px] font-bold text-red-700 hover:bg-red-50 transition-colors flex items-center gap-2.5 cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Mobile Top Bar Actions Slot */}
        {topBarActions && (
          <div className="md:hidden bg-white border-b border-[#E4EAE7] px-3.5 py-2 print:hidden">
            {topBarActions}
          </div>
        )}

        {/* Workspace Content (with bottom bar clearance on mobile) */}
        <main className="flex-1 w-full max-w-[1360px] mx-auto px-3.5 sm:px-6 lg:px-8 py-4 sm:py-6 pb-24 lg:pb-8">
          {children}
        </main>
      </div>

      {/* Mobile Native-Style Sticky Bottom Tab Bar (< lg, Zero Hamburger) */}
      <nav
        aria-label="Mobile portal navigation"
        className="fixed bottom-0 inset-x-0 z-40 lg:hidden bg-white/95 backdrop-blur-md border-t border-[#E4EAE7] pb-[env(safe-area-inset-bottom)] print:hidden"
      >
        <div className={`grid ${bottomGridClass} h-16 max-w-lg mx-auto px-1`}>
          {primaryMobileTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeNavId === tab.id && !moreSheetOpen;
            const showBadge =
              tab.badge !== undefined &&
              tab.badge !== null &&
              tab.badge !== '' &&
              tab.badge !== 0 &&
              tab.badgeTone === 'alert';

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleNavClick(tab.id)}
                className={`relative flex flex-col items-center justify-center gap-1 px-1 transition-colors cursor-pointer ${
                  isActive ? 'text-[#06452C]' : 'text-[#5C6963] hover:text-[#18221D]'
                }`}
              >
                {isActive && (
                  <span className="absolute top-0 inset-x-4 h-[2.5px] rounded-b-full bg-[#06452C]" />
                )}
                <span className="relative">
                  {Icon && <Icon className="w-5 h-5" strokeWidth={isActive ? 2.4 : 1.9} />}
                  {showBadge && (
                    <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-amber-500 text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                      {tab.badge}
                    </span>
                  )}
                </span>
                <span className={`text-[11px] leading-none truncate max-w-full ${isActive ? 'font-bold' : 'font-normal'}`}>
                  {tab.shortLabel || tab.label}
                </span>
              </button>
            );
          })}

          {hasMoreSheet && (
            <button
              type="button"
              onClick={() => setMoreSheetOpen((prev) => !prev)}
              className={`relative flex flex-col items-center justify-center gap-1 px-1 transition-colors cursor-pointer ${
                moreSheetOpen || isOverflowActive
                  ? 'text-[#06452C]'
                  : 'text-[#5C6963] hover:text-[#18221D]'
              }`}
            >
              {(moreSheetOpen || isOverflowActive) && (
                <span className="absolute top-0 inset-x-4 h-[2.5px] rounded-b-full bg-[#06452C]" />
              )}
              <span className="relative">
                <MoreHorizontal className="w-5 h-5" strokeWidth={moreSheetOpen || isOverflowActive ? 2.4 : 1.9} />
                {overflowAlertCount > 0 && (
                  <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-amber-500 text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {overflowAlertCount}
                  </span>
                )}
              </span>
              <span className={`text-[11px] leading-none ${moreSheetOpen || isOverflowActive ? 'font-bold' : 'font-normal'}`}>
                More
              </span>
            </button>
          )}
        </div>
      </nav>

      {/* Mobile "More" Bottom Sheet (Zero Hamburger) */}
      {moreSheetOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex items-end print:hidden">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-[1px]"
            onClick={() => setMoreSheetOpen(false)}
          />
          <div className="relative z-10 w-full bg-white rounded-t-2xl border-t border-[#E4EAE7] shadow-2xl max-h-[82dvh] flex flex-col pb-[max(env(safe-area-inset-bottom),1rem)]">
            <div className="px-5 pt-3 pb-3 border-b border-[#EDF1EF] flex items-center justify-between">
              <div>
                <div className="w-9 h-1 rounded-full bg-[#D4DDD8] mx-auto mb-2.5 sm:hidden" />
                <h2 className="text-[15px] font-bold text-[#18221D]">More Sections</h2>
              </div>
              <button
                type="button"
                onClick={() => setMoreSheetOpen(false)}
                className="p-2 rounded-xl text-[#5C6963] hover:bg-[#F2F6F4] cursor-pointer"
                aria-label="Close sheet"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="overflow-y-auto p-3 space-y-1.5">
              {overflowMobileItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeNavId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    className={`w-full px-3.5 py-3 rounded-xl text-[14px] flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#06452C] text-white font-bold'
                        : 'bg-[#F8FAF9] text-[#18221D] hover:bg-[#EEF2F0]'
                    }`}
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      {Icon && (
                        <Icon
                          className={`w-4 h-4 flex-shrink-0 ${
                            isActive ? 'text-white' : 'text-[#06452C]'
                          }`}
                        />
                      )}
                      <span className="truncate">{item.label}</span>
                    </span>
                    <span className="flex items-center gap-2 flex-shrink-0">
                      {item.badge !== undefined && item.badge !== null && item.badge !== '' && (
                        <span
                          className={`px-2 py-0.5 rounded-lg text-[11px] font-bold tabular-nums ${
                            isActive
                              ? 'bg-white/20 text-white'
                              : item.badgeTone === 'alert'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-white text-[#45534D]'
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                      <ChevronRight className={`w-4 h-4 ${isActive ? 'text-white/70' : 'text-[#8A9791]'}`} />
                    </span>
                  </button>
                );
              })}

              {sidebarFooter && (
                <div className="pt-2 mt-2 border-t border-[#EDF1EF]">{sidebarFooter}</div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
