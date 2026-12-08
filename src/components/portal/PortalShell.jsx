import React, { useState, useRef, useEffect } from 'react';
import {
  Menu, X, Bell, LogOut, ArrowLeft, Megaphone
} from 'lucide-react';
import { getRoleLabel } from './PortalRouter';

const getCleanInitials = (name) => {
  if (!name) return 'US';
  const clean = name.toString().replace(/\(.*?\)/g, '').replace(/\[.*?\]/g, '').trim();
  const withoutTitles = clean.replace(/^(dr|mr|mrs|miss|ms|chief|alhaji|master|prof|engr|pastor|rev)\.?\s+/i, '');
  const words = withoutTitles.split(/[\s_-]+/).filter(w => /^[a-zA-Z]/.test(w));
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
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [noticesOpen, setNoticesOpen] = useState(false);
  const noticesRef = useRef(null);

  const displayName = (user?.name || user?.staffId || user?.id || user?.email || 'Portal User')
    .replace(/\(.*?\)/g, '')
    .trim();
  const roleSubtitle = getRoleLabel(role, user);
  const activeSession = sessionInfo?.currentSession || '2026/2027';
  const activeTerm = sessionInfo?.currentTerm || '3rd Term';
  const noticesList = Array.isArray(announcements) ? announcements : [];

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (noticesRef.current && !noticesRef.current.contains(e.target)) {
        setNoticesOpen(false);
      }
    };
    if (noticesOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [noticesOpen]);

  const handleNavClick = (id) => {
    if (onSelectNav) onSelectNav(id);
    setMobileMenuOpen(false);
  };

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full bg-white">
      {/* Brand Header */}
      <div className="h-16 px-5 border-b border-[#E8EEEB] flex items-center justify-between flex-shrink-0">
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
              {activeTerm} · {activeSession.replace(' Academic Session', '')}
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-[#5C6963] hover:bg-[#F3F6F4] cursor-pointer"
          aria-label="Close navigation menu"
        >
          <X className="w-5 h-5" />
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
                  className={`w-full px-3 py-2.5 rounded-xl text-[13px] transition-colors flex items-center justify-between gap-2.5 cursor-pointer ${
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
                      className={`px-2 py-0.5 rounded-lg text-[11px] font-bold flex-shrink-0 ${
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
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F5F7F6] text-[#18221D] flex font-sans overflow-x-clip">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col w-64 flex-shrink-0 border-r border-[#E4EAE7] bg-white sticky top-0 h-screen print:hidden">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex print:hidden">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-[1px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 w-[280px] max-w-[84vw] h-full bg-white shadow-xl">
            {renderSidebarContent()}
          </div>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col overflow-x-clip">
        {/* Single Slim Top Header */}
        <header className="min-h-14 sm:h-16 bg-white/95 backdrop-blur-xs border-b border-[#E4EAE7] px-3 sm:px-6 lg:px-8 pt-[env(safe-area-inset-top)] flex items-center justify-between gap-2 sm:gap-3 sticky top-0 z-30 print:hidden">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0 py-2">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-1 rounded-xl text-[#36443E] hover:bg-[#F2F6F4] active:bg-[#E8EEEB] cursor-pointer flex-shrink-0"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>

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

            {/* Announcements Popover */}
            <div className="relative" ref={noticesRef}>
              <button
                type="button"
                onClick={() => setNoticesOpen((prev) => !prev)}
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
                    <span className="text-[12px] text-[#5C6963]">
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
                              <span className="text-[11px] text-[#6E7C76] flex-shrink-0">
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

            {/* User Identity */}
            <div className="flex items-center gap-2 pl-1.5 sm:pl-2 border-l border-[#E8EEEB]">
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
            </div>
          </div>
        </header>

        {/* Mobile Top Bar Actions Slot */}
        {topBarActions && (
          <div className="md:hidden bg-white border-b border-[#E4EAE7] px-3 py-2 print:hidden">
            {topBarActions}
          </div>
        )}

        {/* Workspace Content */}
        <main className="flex-1 w-full max-w-[1360px] mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 pb-[max(env(safe-area-inset-bottom),1.5rem)]">
          {children}
        </main>
      </div>
    </div>
  );
}
