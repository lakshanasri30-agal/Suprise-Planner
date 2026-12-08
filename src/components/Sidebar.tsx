import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  CalendarHeart,
  PlusCircle,
  Users,
  Wallet,
  Bookmark,
  Sparkles,
  Settings,
  LogOut,
  Gift,
} from 'lucide-react';
import { getCurrentUser, logout } from '../services/storage';

interface SidebarProps {
  activeEventTitle?: string;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeEventTitle }) => {
  const navigate = useNavigate();
  const user = getCurrentUser();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/events', label: 'My Surprises', icon: CalendarHeart },
    { to: '/create', label: 'Create Surprise', icon: PlusCircle, isPrimary: true },
    { to: '/guests', label: 'Guests', icon: Users },
    { to: '/budget', label: 'Budget', icon: Wallet },
    { to: '/ideas', label: 'Saved Ideas', icon: Bookmark },
    { to: '/memory', label: 'Memory Capsules', icon: Sparkles },
    { to: '/settings', label: 'Settings', icon: Settings },
  ];

  return (
    <aside className="hidden lg:flex w-64 flex-col justify-between border-r border-slate-200/90 bg-white h-screen sticky top-0 shrink-0 select-none z-30">
      <div>
        {/* Brand Lockup */}
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <NavLink to="/dashboard" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-purple-700 via-purple-600 to-pink-500 flex items-center justify-center text-white shadow-xs group-hover:scale-105 transition-transform">
              <Gift className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base font-extrabold text-slate-900 tracking-tight leading-none font-display">
                SURPRISE PLANNER
              </h1>
              <p className="text-[10px] text-purple-700 font-semibold tracking-wider uppercase mt-1">
                AI Event Architect
              </p>
            </div>
          </NavLink>
        </div>

        {/* Current Active Event Banner if any */}
        {activeEventTitle && (
          <div className="mx-4 my-3 px-3 py-2 bg-purple-50/70 border border-purple-100/80 rounded-xl text-xs">
            <div className="text-[10px] font-bold text-purple-600 uppercase tracking-wider">
              Active Project
            </div>
            <div className="font-semibold text-slate-900 truncate mt-0.5" title={activeEventTitle}>
              {activeEventTitle}
            </div>
          </div>
        )}

        {/* Navigation Links */}
        <nav className="p-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all duration-150 ${
                    item.isPrimary
                      ? isActive
                        ? 'bg-purple-600 text-white shadow-xs'
                        : 'bg-purple-50 text-purple-700 hover:bg-purple-100/80'
                      : isActive
                      ? 'bg-slate-100 text-purple-700'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`
                }
              >
                <Icon className={`w-4 h-4 shrink-0 ${item.isPrimary ? 'text-purple-600' : ''}`} />
                <span className="whitespace-nowrap">{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* User profile footer */}
      <div className="p-4 border-t border-slate-100">
        <div className="flex items-center justify-between p-2 rounded-xl bg-slate-50/80 border border-slate-200/60">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-purple-600 to-pink-500 text-white font-bold text-xs flex items-center justify-center shrink-0">
              {user?.name?.[0] || 'U'}
            </div>
            <div className="truncate">
              <div className="text-xs font-bold text-slate-900 truncate">
                {user?.name || 'Demo User'}
              </div>
              <div className="text-[10px] text-slate-400 truncate">
                {user?.email || 'user@example.com'}
              </div>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="text-slate-400 hover:text-rose-600 p-1.5 rounded-lg hover:bg-slate-200/50 transition-colors"
            title="Log out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
};
