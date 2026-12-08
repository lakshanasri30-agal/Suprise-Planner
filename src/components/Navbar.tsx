import React from 'react';
import { Link } from 'react-router-dom';
import { Plus, Mic, Sparkles } from 'lucide-react';
import { getCurrentUser } from '../services/storage';

interface NavbarProps {
  title?: string;
  subtitle?: string;
  actionText?: string;
  onActionClick?: () => void;
  onOpenVoice?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  title,
  subtitle,
  actionText,
  onActionClick,
  onOpenVoice,
}) => {
  const user = getCurrentUser();

  return (
    <header className="bg-white/80 backdrop-blur-md border-b border-slate-200/80 sticky top-0 z-20 px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">
      {/* Title / Breadcrumbs */}
      <div className="min-w-0">
        <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight truncate">
          {title || 'Surprise Planner'}
        </h2>
        {subtitle && (
          <p className="text-xs text-slate-500 mt-0.5 truncate">{subtitle}</p>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        {/* Voice Assistant Button */}
        {onOpenVoice && (
          <button
            onClick={onOpenVoice}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-amber-500/10 via-rose-500/10 to-purple-500/10 hover:from-amber-500/20 hover:to-purple-500/20 border border-amber-300/60 rounded-xl text-xs font-bold text-amber-900 transition-all active:scale-95 shadow-2xs group"
            title="Start Gemini Voice Conversation"
          >
            <Mic className="w-3.5 h-3.5 text-rose-500 animate-pulse group-hover:scale-110 transition-transform" />
            <span className="hidden sm:inline">Voice Assistant</span>
          </button>
        )}

        <Link
          to="/create"
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 sm:px-4 sm:py-2 bg-purple-600 text-white rounded-xl text-xs font-semibold hover:bg-purple-700 active:scale-95 transition-all shadow-xs"
        >
          <Plus className="w-3.5 h-3.5" />
          <span className="hidden xs:inline">New Surprise</span>
        </Link>

        {actionText && onActionClick && (
          <button
            onClick={onActionClick}
            className="px-3 py-1.5 bg-slate-100 text-slate-700 rounded-xl text-xs font-semibold hover:bg-slate-200 transition-colors"
          >
            {actionText}
          </button>
        )}

        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-purple-600 to-pink-500 text-white font-bold text-xs flex items-center justify-center shrink-0">
          {user?.name?.[0] || 'U'}
        </div>
      </div>
    </header>
  );
};
