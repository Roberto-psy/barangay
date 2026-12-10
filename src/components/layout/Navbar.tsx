import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  Bell,
  LogOut,
  LogIn,
  Menu,
  MessageSquare,
} from 'lucide-react';

interface NavbarProps {
  onToggleSidebar: () => void;
  onOpenAuth: () => void;
  onOpenNotifications: () => void;
  onOpenProfile: () => void;
  onOpenCustomization?: () => void;
  onOpenAccountManager?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onToggleSidebar,
  onOpenAuth,
  onOpenNotifications,
}) => {
  const { currentUser, logout, unreadCount, unreadMessageCount, activeTab, setActiveTab } = useApp();

  const activeLogo =
    currentUser?.customLogoUrl ||
    (currentUser?.role === 'admin'
      ? '/assets/aistudio/image_9cbb8123.png'
      : '/assets/aistudio/image_121e7270.png');

  return (
    <header className="sticky top-0 z-30 bg-slate-950/50 backdrop-blur-md border-b border-white/10 text-white shadow-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          
          {/* Zone 1: Brand & Logo (Shows Custom Barangay Logo or Official Crest) */}
          <div className="flex items-center gap-3">
            <button
              onClick={onToggleSidebar}
              className="lg:hidden p-2 rounded-lg text-slate-200 hover:text-white hover:bg-white/10 transition-colors"
              aria-label="Toggle navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <button
              onClick={() => setActiveTab('dashboard')}
              className="flex items-center gap-3 text-left focus:outline-none group"
            >
              <img
                src={activeLogo}
                alt={currentUser?.barangay || 'Logo'}
                className="w-11 h-11 object-contain filter drop-shadow-lg group-hover:scale-105 transition-transform rounded-full bg-slate-900/40 p-0.5 border border-white/20"
              />
              <div className="leading-tight">
                <div className="flex items-center gap-1.5">
                  <span className="text-base font-extrabold tracking-tight text-white block drop-shadow-sm">
                    Barangay<span className="text-emerald-400">Connect</span>
                  </span>
                  <span className="hidden sm:inline-block text-[10px] uppercase font-bold px-1.5 py-0.5 rounded bg-emerald-500/25 text-emerald-300 border border-emerald-400/40 shadow-xs">
                    {currentUser?.role === 'admin' ? 'MDRRMO' : 'BARANGAY'}
                  </span>
                </div>
                <span className="text-[11px] text-slate-200 font-medium block drop-shadow-xs truncate max-w-[220px]">
                  {currentUser?.role === 'admin' ? 'MDRRMO Lakewood · LGU Operations' : currentUser?.barangay || 'Municipality of Lakewood'}
                </span>
              </div>
            </button>
          </div>

          {/* Zone 2: Lakewood DRRM System Jurisdiction (Read-only System Indicator) */}
          <div className="hidden lg:flex items-center gap-2.5 bg-slate-950/60 backdrop-blur-md px-3.5 py-1.5 rounded-xl border border-white/10 shadow-xs">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[11px] font-semibold tracking-wide text-slate-300 uppercase">
              MDRRMO Lakewood
            </span>
            <span className="text-slate-600 text-xs">·</span>
            <span className="text-[11px] text-slate-400">
              Disaster Risk Reduction Network
            </span>
          </div>

          {/* Zone 3: Actions, Notifications, & Profile */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Quick Messages Button */}
            <button
              onClick={() => setActiveTab('messages')}
              className={`relative p-2 rounded-lg transition-colors ${
                activeTab === 'messages'
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
              title="Barangay & MDRRMO Messages"
              aria-label="Open Messages"
            >
              <MessageSquare className="w-5 h-5" />
              {unreadMessageCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 text-[10px] font-bold bg-emerald-500 text-slate-950 rounded-full flex items-center justify-center font-mono tabular-nums">
                  {unreadMessageCount > 9 ? '9+' : unreadMessageCount}
                </span>
              )}
            </button>

            {/* Notification Bell */}
            <button
              onClick={onOpenNotifications}
              className="relative p-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
              title="Notifications & Alerts"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 text-[10px] font-bold bg-amber-500 text-slate-950 rounded-full flex items-center justify-center font-mono">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            {/* Active Account Display (Read-only status indicator: cannot be opened to access other accounts) */}
            {currentUser ? (
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900/90 border border-slate-700/80 text-left backdrop-blur-md shadow-xs select-none">
                  <div className="relative">
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold uppercase ${
                      currentUser.role === 'admin' ? 'bg-amber-600 text-white' : 'bg-emerald-700 text-white'
                    }`}>
                      {currentUser.username.charAt(0)}
                    </div>
                    <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-slate-900 animate-pulse" title="Active Account" />
                  </div>
                  <div className="hidden sm:block text-left">
                    <div className="flex items-center gap-1.5">
                      <p className="text-xs font-bold text-slate-100 leading-none">
                        {currentUser.username}
                      </p>
                      <span className="text-[9px] font-mono font-bold uppercase px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                        Active
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 truncate max-w-[140px] leading-tight mt-0.5">
                      {currentUser.role === 'admin' ? 'MDRRMO Central Admin' : currentUser.barangay}
                    </p>
                  </div>
                </div>

                {/* Direct Sign Out Button */}
                <button
                  onClick={logout}
                  className="px-2.5 py-1.5 rounded-xl bg-slate-900/80 hover:bg-rose-500/15 text-slate-300 hover:text-rose-300 border border-slate-700/70 hover:border-rose-500/40 text-xs font-medium flex items-center gap-1.5 transition-colors shadow-xs"
                  title="Sign Out of this account"
                >
                  <LogOut className="w-3.5 h-3.5 text-rose-400" />
                  <span className="hidden md:inline">Sign Out</span>
                </button>
              </div>
            ) : (
              <button
                onClick={onOpenAuth}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-sm transition-colors"
              >
                <LogIn className="w-4 h-4" />
                <span>Sign In / Sign Up</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
