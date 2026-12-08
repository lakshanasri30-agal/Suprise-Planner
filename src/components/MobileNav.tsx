import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  CalendarHeart,
  PlusCircle,
  Users,
  Wallet,
} from 'lucide-react';

export const MobileNav: React.FC = () => {
  const items = [
    { to: '/dashboard', label: 'Home', icon: LayoutDashboard },
    { to: '/events', label: 'Events', icon: CalendarHeart },
    { to: '/create', label: 'Plan', icon: PlusCircle, isPrimary: true },
    { to: '/guests', label: 'Guests', icon: Users },
    { to: '/budget', label: 'Budget', icon: Wallet },
  ];

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 px-2 py-2 flex items-center justify-around shadow-lg">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex flex-col items-center gap-1 p-1.5 rounded-lg text-[10px] font-semibold transition-colors ${
                item.isPrimary
                  ? 'text-purple-600 font-bold'
                  : isActive
                  ? 'text-purple-600'
                  : 'text-slate-500 hover:text-slate-900'
              }`
            }
          >
            {item.isPrimary ? (
              <div className="w-8 h-8 rounded-full bg-purple-600 text-white flex items-center justify-center -mt-3 shadow-md shadow-purple-500/30">
                <Icon className="w-4 h-4" />
              </div>
            ) : (
              <Icon className="w-5 h-5" />
            )}
            <span>{item.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );
};
