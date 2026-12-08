import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Plus,
  CalendarHeart,
  Users,
  Wallet,
  Clock,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  Lock,
  Bookmark,
  TrendingUp,
  MapPin,
  ChevronRight,
  Zap,
  TrendingDown,
  Building,
} from 'lucide-react';
import { getCurrentUser, getEvents, setActiveEventId } from '../services/storage';
import { SurpriseEvent, User } from '../types';
import { Countdown } from '../components/Countdown';
import { useBudgetSync } from '../services/budgetSyncService';

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [events, setEvents] = useState<SurpriseEvent[]>([]);

  useEffect(() => {
    const u = getCurrentUser();
    if (!u) {
      navigate('/login');
      return;
    }
    setUser(u);
    const evs = getEvents();
    setEvents(evs);
  }, [navigate]);

  // Primary active event
  const primaryEvent = events[0] || null;

  // Real-time centralized budget sync for primary event
  const {
    event: liveEvent,
    budgetState,
    isHighlighting,
    highlightType,
    lastChangeEvent,
  } = useBudgetSync(primaryEvent);

  if (!user) return null;

  // Determine greeting based on current local hour
  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  const completedEvents = events.filter((e) => e.status === 'completed');
  
  // Dynamic total budget calculations
  const totalBudgetPlanned = events.reduce(
    (sum, e) => sum + e.questionnaire.budget,
    0
  );

  const totalCommittedPlanned =
    budgetState.totalCommitted +
    events.slice(1).reduce((sum, e) => sum + (e.booking?.estimatedCost || 0), 0);

  const totalRemainingFunds = totalBudgetPlanned - totalCommittedPlanned;

  const totalGuests = events.reduce(
    (sum, e) => sum + e.questionnaire.guestCount,
    0
  );

  const handleOpenPlan = (eventId: string) => {
    setActiveEventId(eventId);
    navigate(`/event/${eventId}`);
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight font-display">
            {greeting}, {user.name.split(' ')[0]} 👋
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Let's create a moment they'll never forget with real-time budget intelligence.
          </p>
        </div>

        <Link
          to="/create"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-sm font-semibold transition-all shadow-xs active:scale-95 shrink-0 self-start md:self-center"
        >
          <Plus className="w-4 h-4" />
          <span>+ Create Surprise</span>
        </Link>
      </div>

      {/* Metrics Row with Real-Time Budget Sync */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">
              Upcoming Surprises
            </span>
            <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center">
              <CalendarHeart className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-slate-900 font-mono-numbers">
            {events.length}
          </div>
          <span className="text-[11px] text-emerald-600 font-medium mt-1 inline-block">
            {primaryEvent ? '1 Active in planning' : 'Ready to start'}
          </span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">
              Completed Events
            </span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-slate-900 font-mono-numbers">
            {completedEvents.length}
          </div>
          <span className="text-[11px] text-slate-500 font-medium mt-1 inline-block">
            All memories preserved
          </span>
        </div>

        {/* Live Committed Total Spend */}
        <div
          className={`bg-white p-5 rounded-2xl border transition-all duration-300 shadow-2xs relative ${
            isHighlighting
              ? highlightType === 'surplus'
                ? 'border-emerald-400 ring-2 ring-emerald-400/20 bg-emerald-50/20'
                : 'border-amber-400 ring-2 ring-amber-400/20 bg-amber-50/20'
              : 'border-slate-200/90'
          }`}
        >
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">
              Live Committed Spend
            </span>
            <div className="w-8 h-8 rounded-lg bg-pink-50 text-pink-600 flex items-center justify-center">
              <Wallet className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-slate-900 font-mono-numbers">
            ₹{totalCommittedPlanned.toLocaleString()}
          </div>
          <div className="flex items-center gap-1.5 mt-1">
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
            <span className="text-[11px] text-purple-700 font-bold font-mono">
              Live Synced (₹{totalBudgetPlanned.toLocaleString()} Cap)
            </span>
          </div>
        </div>

        {/* Live Remaining Funds Metric */}
        <div
          className={`bg-white p-5 rounded-2xl border transition-all duration-300 shadow-2xs ${
            isHighlighting
              ? highlightType === 'surplus'
                ? 'border-emerald-400 ring-2 ring-emerald-400/20 bg-emerald-50/30'
                : 'border-rose-400 ring-2 ring-rose-400/20 bg-rose-50/30'
              : 'border-slate-200/90'
          }`}
        >
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">
              Remaining Funds
            </span>
            <div
              className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                totalRemainingFunds >= 0
                  ? 'bg-emerald-50 text-emerald-600'
                  : 'bg-rose-50 text-rose-600'
              }`}
            >
              {totalRemainingFunds >= 0 ? (
                <TrendingDown className="w-4 h-4" />
              ) : (
                <TrendingUp className="w-4 h-4" />
              )}
            </div>
          </div>
          <div
            className={`text-2xl font-extrabold font-mono-numbers ${
              totalRemainingFunds >= 0 ? 'text-emerald-700' : 'text-rose-700'
            }`}
          >
            ₹{Math.abs(totalRemainingFunds).toLocaleString()}
          </div>
          <span
            className={`text-[11px] font-semibold mt-1 inline-block ${
              totalRemainingFunds >= 0 ? 'text-emerald-600' : 'text-rose-600'
            }`}
          >
            {totalRemainingFunds >= 0 ? 'Surplus available' : 'Budget overrun'}
          </span>
        </div>
      </div>

      {/* Featured UPCOMING SURPRISE Card with Live Synchronized Cost */}
      {liveEvent && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h2 className="text-xs font-bold uppercase tracking-wider text-purple-700 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                UPCOMING SURPRISE
              </h2>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/60 font-mono">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                Real-Time Synchronized
              </span>
            </div>

            {isHighlighting && lastChangeEvent && (
              <span
                className={`text-xs font-bold px-2.5 py-1 rounded-full animate-bounce ${
                  highlightType === 'surplus'
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-amber-100 text-amber-800'
                }`}
              >
                {highlightType === 'surplus'
                  ? `+₹${lastChangeEvent.amount.toLocaleString()} Freed Up ✨`
                  : `₹${lastChangeEvent.amount.toLocaleString()} Committed ⚡`}
              </span>
            )}
          </div>

          <div
            className={`bg-white rounded-2xl border p-6 sm:p-8 shadow-xs relative overflow-hidden transition-all duration-300 ${
              isHighlighting
                ? highlightType === 'surplus'
                  ? 'border-emerald-400 ring-2 ring-emerald-400/20 bg-emerald-50/10'
                  : 'border-amber-400 ring-2 ring-amber-400/20 bg-amber-50/10'
                : 'border-purple-200/80'
            }`}
          >
            {/* Subtle corner glow */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-bl from-purple-100/50 via-pink-100/30 to-transparent rounded-full blur-2xl pointer-events-none" />

            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-100">
                    For {liveEvent.questionnaire.relationship} · {liveEvent.questionnaire.celebration}
                  </span>
                  {liveEvent.isSecretModeEnabled && (
                    <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 flex items-center gap-1">
                      <Lock className="w-3 h-3 text-purple-600" />
                      Secret Mode
                    </span>
                  )}
                </div>

                <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                  {liveEvent.title}
                </h3>

                <p className="text-xs sm:text-sm text-slate-500 max-w-xl">
                  {liveEvent.questionnaire.about}
                </p>

                {/* Real-time stats cluster */}
                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 pt-2 font-mono-numbers">
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-purple-600" />
                    <span>{new Date(liveEvent.questionnaire.date).toLocaleDateString()}</span>
                  </div>
                  <span className="text-slate-300">·</span>

                  {/* Live Committed Cost */}
                  <div className="flex items-center gap-1.5">
                    <Wallet className="w-3.5 h-3.5 text-pink-600" />
                    <span className="font-bold text-slate-900">
                      ₹{budgetState.totalCommitted.toLocaleString()} Live Cost
                    </span>
                    <span className="text-slate-400">
                      (of ₹{budgetState.totalBudget.toLocaleString()} cap)
                    </span>
                  </div>
                  <span className="text-slate-300">·</span>

                  {/* Remaining Funds */}
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`font-semibold ${
                        budgetState.isOverBudget ? 'text-rose-600' : 'text-emerald-600'
                      }`}
                    >
                      {budgetState.isOverBudget
                        ? `₹${budgetState.overAmount.toLocaleString()} over cap`
                        : `₹${budgetState.remainingFunds.toLocaleString()} remaining`}
                    </span>
                  </div>
                  <span className="text-slate-300">·</span>

                  <div className="flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-amber-600" />
                    <span className="font-semibold text-slate-900">
                      {liveEvent.questionnaire.guestCount} guests
                    </span>
                  </div>
                  <span className="text-slate-300">·</span>

                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    <span>{liveEvent.questionnaire.location.name}</span>
                  </div>
                </div>

                {/* Active Selections Highlights */}
                <div className="flex flex-wrap items-center gap-3 pt-2 text-xs">
                  {budgetState.selectedVenue ? (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-purple-50 text-purple-800 border border-purple-200/80 font-medium">
                      <Building className="w-3 h-3 text-purple-600" />
                      {budgetState.selectedVenue.name} (₹{budgetState.selectedVenue.estimatedCost.toLocaleString()})
                    </span>
                  ) : (
                    <span className="text-slate-400 italic">No venue locked yet</span>
                  )}

                  {budgetState.selectedAddOns.length > 0 && (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-pink-50 text-pink-800 border border-pink-200/80 font-medium">
                      <Sparkles className="w-3 h-3 text-pink-600" />
                      {budgetState.selectedAddOns.length} Add-on Services Locked
                    </span>
                  )}
                </div>

                {/* Live Progress Bar */}
                <div className="space-y-1.5 pt-3 max-w-md">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-slate-600">Budget Utilization & Synchronization</span>
                    <span
                      className={`font-mono-numbers font-bold ${
                        budgetState.isOverBudget ? 'text-rose-600' : 'text-purple-700'
                      }`}
                    >
                      {budgetState.percentUtilized}%
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden p-0.5">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        budgetState.isOverBudget
                          ? 'bg-gradient-to-r from-amber-500 to-rose-600'
                          : 'bg-gradient-to-r from-purple-600 via-pink-500 to-emerald-500'
                      }`}
                      style={{ width: `${Math.min(100, budgetState.percentUtilized)}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Countdown & Action */}
              <div className="flex flex-col sm:flex-row lg:flex-col items-start lg:items-end gap-4 shrink-0">
                <div className="w-full sm:w-auto">
                  <Countdown
                    targetDate={liveEvent.questionnaire.date}
                    title={liveEvent.title}
                  />
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <Link
                    to={`/event/${liveEvent.id}/recommendations`}
                    className="flex-1 sm:flex-initial px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold rounded-xl text-xs transition-all text-center"
                  >
                    Modify Vendors
                  </Link>
                  <button
                    onClick={() => handleOpenPlan(liveEvent.id)}
                    className="flex-1 sm:flex-initial px-6 py-2.5 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-xl text-xs sm:text-sm transition-all shadow-xs flex items-center justify-center gap-2 active:scale-95"
                  >
                    <span>Event Command</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Two Column Grid: Recent Events & Saved Ideas + Budget Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Events (2 Cols) */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900 tracking-tight">
              Recent Events
            </h3>
            <Link to="/events" className="text-xs text-purple-600 hover:text-purple-700 font-semibold">
              View All
            </Link>
          </div>

          <div className="space-y-3">
            {events.map((evt) => (
              <div
                key={evt.id}
                onClick={() => handleOpenPlan(evt.id)}
                className="bg-white border border-slate-200/90 hover:border-purple-300 rounded-xl p-4 transition-all cursor-pointer flex items-center justify-between gap-4 group"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-bold uppercase text-purple-700 bg-purple-50 px-2 py-0.5 rounded">
                      {evt.questionnaire.relationship}
                    </span>
                    <span className="text-xs text-slate-400">
                      {new Date(evt.questionnaire.date).toLocaleDateString()}
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 group-hover:text-purple-700 transition-colors">
                    {evt.title}
                  </h4>
                  <div className="text-xs text-slate-500 font-mono-numbers">
                    ₹{evt.questionnaire.budget.toLocaleString()} · {evt.questionnaire.guestCount} Guests · {evt.booking?.status || 'Draft'}
                  </div>
                </div>

                <div className="flex items-center gap-2 text-slate-400 group-hover:text-purple-600 transition-colors">
                  <span className="text-xs font-semibold hidden sm:inline">Details</span>
                  <ChevronRight className="w-4 h-4" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Live Budget Allocation Summary & Saved Ideas */}
        <div className="space-y-6">
          {/* Live Budget Allocation Summary Card */}
          <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <Zap className="w-4 h-4 text-amber-500" />
                Live Category Spend
              </h3>
              <span className="text-[10px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full font-mono font-bold">
                Real-Time
              </span>
            </div>

            <p className="text-xs text-slate-500">
              Live committed across active selections: <span className="font-bold text-slate-900">₹{budgetState.totalCommitted.toLocaleString()}</span>
            </p>

            <div className="space-y-2.5 pt-2 border-t border-slate-100 text-xs font-mono-numbers">
              <div className="flex justify-between items-center text-slate-700">
                <span className="font-sans">Venue & Dining</span>
                <span className="font-semibold text-purple-700">
                  ₹{(budgetState.categorySpend.venue + budgetState.categorySpend.food).toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between items-center text-slate-700">
                <span className="font-sans">Artisanal Cake</span>
                <span className="font-semibold text-pink-700">
                  ₹{budgetState.categorySpend.cake.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between items-center text-slate-700">
                <span className="font-sans">Decor & Lighting</span>
                <span className="font-semibold text-emerald-700">
                  ₹{budgetState.categorySpend.decor.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between items-center text-slate-700">
                <span className="font-sans">Photography & Flowers</span>
                <span className="font-semibold text-indigo-700">
                  ₹{(budgetState.categorySpend.photography + budgetState.categorySpend.flowers).toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between items-center text-slate-700">
                <span className="font-sans">Keepsakes & Other</span>
                <span className="font-semibold text-amber-700">
                  ₹{(budgetState.categorySpend.gift + budgetState.categorySpend.other).toLocaleString()}
                </span>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-600">Remaining Balance</span>
              <span
                className={`font-bold font-mono-numbers ${
                  budgetState.remainingFunds >= 0 ? 'text-emerald-600' : 'text-rose-600'
                }`}
              >
                ₹{budgetState.remainingFunds.toLocaleString()}
              </span>
            </div>
          </div>

          {/* Saved Ideas / Quick Inspiration */}
          <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <Bookmark className="w-4 h-4 text-purple-600" />
                Saved Ideas & Themes
              </h3>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200/60 hover:bg-purple-50/50 transition-colors">
                <span className="font-bold text-slate-900 block">
                  Acoustic Sunset Serenade
                </span>
                <span className="text-slate-500 text-[11px]">
                  Rooftop terrace + live solo cellist + candlelit pathway.
                </span>
              </div>

              <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200/60 hover:bg-purple-50/50 transition-colors">
                <span className="font-bold text-slate-900 block">
                  The Polaroid Memory Maze
                </span>
                <span className="text-slate-500 text-[11px]">
                  100 vintage photos hung along a corridor leading to the reveal room.
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
