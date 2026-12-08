import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Clock,
  Users,
  MapPin,
  Sparkles,
  Share2,
  Lock,
  CheckCircle2,
  Camera,
  Coins,
  FileText,
  Zap,
  TrendingUp,
  TrendingDown,
  Building,
} from 'lucide-react';
import { getEventById, updateEvent, setActiveEventId } from '../services/storage';
import { Guest, MemoryPost, SurpriseEvent, TimelineItem } from '../types';
import { Countdown } from '../components/Countdown';
import { SecretModeCard } from '../components/SecretModeCard';
import { BudgetVisualizer } from '../components/BudgetVisualizer';
import { TimelineView } from '../components/TimelineView';
import { GuestManager } from '../components/GuestManager';
import { MemoryCapsuleView } from '../components/MemoryCapsuleView';
import { useBudgetSync } from '../services/budgetSyncService';

export const EventDashboardPage: React.FC = () => {
  const { eventId } = useParams<{ eventId: string }>();
  const navigate = useNavigate();
  const [initialEvent, setInitialEvent] = useState<SurpriseEvent | null>(null);

  useEffect(() => {
    if (!eventId) return;
    const found = getEventById(eventId);
    if (found) {
      setInitialEvent(found);
      setActiveEventId(found.id);
    } else {
      navigate('/dashboard');
    }
  }, [eventId, navigate]);

  const {
    event,
    budgetState,
    isHighlighting,
    highlightType,
    lastChangeEvent,
  } = useBudgetSync(initialEvent);

  if (!event) return null;

  // Toggle Secret Mode
  const handleToggleSecretMode = (enabled: boolean) => {
    const updated = { ...event, isSecretModeEnabled: enabled };
    updateEvent(updated);
  };

  // Update Cover Story
  const handleUpdateCoverStory = (newStory: string) => {
    const updated = { ...event, coverStory: newStory };
    updateEvent(updated);
  };

  // Timeline toggle
  const handleToggleTimelineStep = (id: string) => {
    const updatedTimeline = event.timeline.map((item) =>
      item.id === id ? { ...item, isCompleted: !item.isCompleted } : item
    );
    const updated = { ...event, timeline: updatedTimeline };
    updateEvent(updated);
  };

  // Add timeline step
  const handleAddTimelineStep = (step: Omit<TimelineItem, 'id' | 'isCompleted'>) => {
    const newStep: TimelineItem = {
      ...step,
      id: `tl_${Date.now()}`,
      isCompleted: false,
    };
    const updated = { ...event, timeline: [...event.timeline, newStep] };
    updateEvent(updated);
  };

  // Guest actions
  const handleAddGuest = (guestData: Omit<Guest, 'id'>) => {
    const newGuest: Guest = {
      ...guestData,
      id: `guest_${Date.now()}`,
    };
    const updated = { ...event, guests: [...event.guests, newGuest] };
    updateEvent(updated);
  };

  const handleUpdateGuestStatus = (id: string, status: Guest['status']) => {
    const updatedGuests = event.guests.map((g) =>
      g.id === id ? { ...g, status } : g
    );
    const updated = { ...event, guests: updatedGuests };
    updateEvent(updated);
  };

  const handleToggleGuestTask = (id: string) => {
    const updatedGuests = event.guests.map((g) =>
      g.id === id ? { ...g, taskCompleted: !g.taskCompleted } : g
    );
    const updated = { ...event, guests: updatedGuests };
    updateEvent(updated);
  };

  const handleDeleteGuest = (id: string) => {
    const updatedGuests = event.guests.filter((g) => g.id !== id);
    const updated = { ...event, guests: updatedGuests };
    updateEvent(updated);
  };

  // Memory posts
  const handleAddMemoryPost = (post: Omit<MemoryPost, 'id' | 'timestamp'>) => {
    const newPost: MemoryPost = {
      ...post,
      id: `post_${Date.now()}`,
      timestamp: 'Just now',
    };
    const currentCapsule = event.memoryCapsule || {
      id: `capsule_${Date.now()}`,
      eventId: event.id,
      title: `${event.title} Memories`,
      date: event.questionnaire.date,
      posts: [],
    };
    const updatedCapsule = {
      ...currentCapsule,
      posts: [newPost, ...currentCapsule.posts],
    };
    const updated = { ...event, memoryCapsule: updatedCapsule };
    updateEvent(updated);
  };

  // Apply Budget Optimization
  const handleApplyBudgetOptimization = (newCategories: any) => {
    const updated = {
      ...event,
      aiBudgetPlan: {
        ...event.aiBudgetPlan,
        categories: newCategories,
      },
    };
    updateEvent(updated);
  };

  const selectedPlan =
    event.generatedPlans?.find((p) => p.id === event.selectedPlanId) ||
    event.generatedPlans?.[0];

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-16">
      {/* Top Header & Breadcrumb */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link
            to="/dashboard"
            className="text-xs text-slate-500 hover:text-slate-800 flex items-center gap-1.5 font-medium mb-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Dashboard / Active Events</span>
          </Link>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight font-display">
              {event.title}
            </h1>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/60 font-mono">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
              Budget Synced
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Surprise mission for <strong>{event.questionnaire.relationship}</strong> on{' '}
            {new Date(event.questionnaire.date).toLocaleDateString(undefined, {
              month: 'long',
              day: 'numeric',
              year: 'numeric',
            })}
            .
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to={`/event/${event.id}/plans`}
            className="px-3.5 py-2 bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5"
          >
            <FileText className="w-3.5 h-3.5 text-slate-500" />
            View Plans
          </Link>

          <Link
            to={`/event/${event.id}/recommendations`}
            className="px-3.5 py-2 bg-purple-600 text-white hover:bg-purple-700 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5 shadow-xs"
          >
            <MapPin className="w-3.5 h-3.5" />
            Venues & Booking
          </Link>
        </div>
      </div>

      {/* Real-time Budget Synchronization Summary Strip */}
      <div
        className={`rounded-2xl border p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4 transition-all duration-300 shadow-2xs ${
          isHighlighting
            ? highlightType === 'surplus'
              ? 'bg-emerald-50/50 border-emerald-300 ring-2 ring-emerald-400/20'
              : 'bg-amber-50/50 border-amber-300 ring-2 ring-amber-400/20'
            : 'bg-white border-slate-200/90'
        }`}
      >
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center shrink-0">
            <Coins className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-900">
                Live Event Cost: ₹{budgetState.totalCommitted.toLocaleString()}
              </span>
              <span className="text-[11px] text-slate-500">
                (Budget Cap: ₹{budgetState.totalBudget.toLocaleString()})
              </span>
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-2">
              <span
                className={`font-semibold ${
                  budgetState.isOverBudget ? 'text-rose-600' : 'text-emerald-700'
                }`}
              >
                {budgetState.isOverBudget
                  ? `₹${budgetState.overAmount.toLocaleString()} over budget`
                  : `₹${budgetState.remainingFunds.toLocaleString()} available remaining`}
              </span>
              <span>·</span>
              <span>{budgetState.percentUtilized}% utilized</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {budgetState.selectedVenue && (
            <span className="text-[11px] font-medium bg-slate-100 text-slate-800 px-2.5 py-1 rounded-lg flex items-center gap-1">
              <Building className="w-3 h-3 text-purple-600" />
              {budgetState.selectedVenue.name}
            </span>
          )}
          {budgetState.selectedAddOns.length > 0 && (
            <span className="text-[11px] font-medium bg-purple-50 text-purple-800 px-2.5 py-1 rounded-lg flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-purple-600" />
              {budgetState.selectedAddOns.length} Services
            </span>
          )}
        </div>
      </div>

      {/* Countdown Module */}
      <Countdown
        targetDate={event.questionnaire.date}
        title={event.title}
      />

      {/* Secret Mode Command Module */}
      <SecretModeCard
        event={event}
        onToggleSecretMode={handleToggleSecretMode}
        onUpdateCoverStory={handleUpdateCoverStory}
      />

      {/* Booking Status Card if reserved */}
      {event.booking && (
        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-purple-700 bg-purple-50 px-2 py-0.5 rounded">
              Reservation Summary
            </span>
            <h4 className="text-base font-bold text-slate-900">
              {event.booking.venueName}
            </h4>
            <div className="flex items-center gap-4 text-xs text-slate-500 font-mono-numbers">
              <span>Time: {event.booking.time}</span>
              <span>·</span>
              <span>{event.booking.guestCount} Guests</span>
              <span>·</span>
              <span className="font-semibold text-slate-800">
                ₹{event.booking.estimatedCost.toLocaleString()}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span
              className={`text-xs font-semibold px-3 py-1 rounded-full border ${
                event.booking.status === 'Confirmed'
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  : 'bg-amber-50 text-amber-800 border-amber-200'
              }`}
            >
              Status: {event.booking.status}
            </span>
            <Link
              to={`/event/${event.id}/recommendations`}
              className="text-xs font-semibold text-purple-600 hover:text-purple-800"
            >
              Modify
            </Link>
          </div>
        </div>
      )}

      {/* Timeline Section */}
      <TimelineView
        timeline={event.timeline}
        onToggleComplete={handleToggleTimelineStep}
        onAddStep={handleAddTimelineStep}
      />

      {/* Guests Management Section */}
      <GuestManager
        guests={event.guests}
        onAddGuest={handleAddGuest}
        onUpdateGuestStatus={handleUpdateGuestStatus}
        onToggleTaskCompleted={handleToggleGuestTask}
        onDeleteGuest={handleDeleteGuest}
      />

      {/* Budget Visualizer Section */}
      <BudgetVisualizer
        event={event}
        budgetPlan={event.aiBudgetPlan}
        actualTotal={budgetState.totalCommitted || selectedPlan?.estimatedBudget}
        onApplyOptimization={handleApplyBudgetOptimization}
      />

      {/* Post-Event Memory Capsule Section */}
      <MemoryCapsuleView
        capsule={event.memoryCapsule}
        eventTitle={event.title}
        onAddPost={handleAddMemoryPost}
      />
    </div>
  );
};
