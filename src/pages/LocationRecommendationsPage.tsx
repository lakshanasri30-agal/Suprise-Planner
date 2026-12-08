import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  MapPin,
  Sparkles,
  Filter,
  CheckCircle2,
  Calendar,
  Clock,
  Wallet,
  TrendingDown,
  TrendingUp,
  Map as MapIcon,
  List,
  Layers,
  Car,
  Navigation,
} from 'lucide-react';
import { getEventById, updateEvent } from '../services/storage';
import { BookingRequest, Recommendation, SurpriseEvent } from '../types';
import { RecommendationCard } from '../components/RecommendationCard';
import { AddOnsSelector } from '../components/AddOnsSelector';
import { BookingModal } from '../components/BookingModal';
import { useBudgetSync } from '../services/budgetSyncService';
import { InteractiveVenueMap } from '../components/InteractiveVenueMap';

type SortOption = 'nearest' | 'cheapest' | 'best_rated' | 'best_match';
type ViewMode = 'split' | 'map_only' | 'list_only';

export const LocationRecommendationsPage: React.FC = () => {
  const { eventId } = useParams<{ eventId: string }>();
  const navigate = useNavigate();
  const [initialEvent, setInitialEvent] = useState<SurpriseEvent | null>(null);

  useEffect(() => {
    if (!eventId) return;
    const found = getEventById(eventId);
    if (found) {
      setInitialEvent(found);
    } else {
      navigate('/dashboard');
    }
  }, [eventId, navigate]);

  const {
    event,
    budgetState,
    lastChangeEvent,
    isHighlighting,
    highlightType,
    addVendor,
    removeVendor,
  } = useBudgetSync(initialEvent || undefined);

  const [sortOption, setSortOption] = useState<SortOption>('best_match');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [viewMode, setViewMode] = useState<ViewMode>('split');
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);

  if (!event) return null;

  const selectedVenue = budgetState.selectedVenue;
  const selectedAddOns = budgetState.selectedAddOns;

  // Filter recommendations
  const allRecommendations = event.recommendations || [];

  const filtered = allRecommendations.filter((rec) => {
    if (categoryFilter === 'all') return true;
    if (categoryFilter === 'venues') return rec.category === 'venue' || rec.category === 'restaurant';
    return rec.category === categoryFilter;
  });

  // Sort recommendations
  const sorted = [...filtered].sort((a, b) => {
    if (sortOption === 'nearest') return a.distanceKm - b.distanceKm;
    if (sortOption === 'cheapest') return a.estimatedCost - b.estimatedCost;
    if (sortOption === 'best_rated') return b.rating - a.rating;
    return b.matchScore - a.matchScore; // best_match default
  });

  // Venues vs Add-ons
  const venueOptions = sorted.filter((r) => r.category === 'venue' || r.category === 'restaurant');
  const addOnOptions = allRecommendations.filter(
    (r) => r.category !== 'venue' && r.category !== 'restaurant'
  );

  const handleSelectVenue = (venue: Recommendation) => {
    addVendor(venue);
  };

  const handleToggleAddOn = (addon: Recommendation) => {
    const isAdded = selectedAddOns.some((item) => item.id === addon.id);
    if (isAdded) {
      removeVendor(addon.id);
    } else {
      addVendor(addon);
    }
  };

  const handleConfirmBooking = (bookingReq: BookingRequest) => {
    const updated: SurpriseEvent = {
      ...event,
      booking: bookingReq,
      status: 'booked',
    };
    updateEvent(updated);
    setIsBookingModalOpen(false);
    navigate(`/event/${event.id}`);
  };

  const primaryVenue = selectedVenue || venueOptions[0] || allRecommendations[0];

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-24">
      {/* Breadcrumb & Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link
            to={`/event/${event.id}/plans`}
            className="text-xs text-slate-500 hover:text-slate-800 flex items-center gap-1.5 font-medium mb-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Plans / {event.title}</span>
          </Link>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight font-display">
              Nearby Location Intelligence
            </h1>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-purple-50 text-purple-700 border border-purple-200/80 font-mono">
              <Navigation className="w-3 h-3 text-purple-600" />
              Interactive Map Active
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Verified venues and services with pinned geospatial clustering relative to your saved origin.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* View Mode Toggle */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs">
            <button
              onClick={() => setViewMode('split')}
              className={`px-3 py-1.5 rounded-lg font-semibold flex items-center gap-1.5 transition-all ${
                viewMode === 'split'
                  ? 'bg-white text-purple-700 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Split View</span>
            </button>
            <button
              onClick={() => setViewMode('map_only')}
              className={`px-3 py-1.5 rounded-lg font-semibold flex items-center gap-1.5 transition-all ${
                viewMode === 'map_only'
                  ? 'bg-white text-purple-700 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <MapIcon className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Map Focus</span>
            </button>
            <button
              onClick={() => setViewMode('list_only')}
              className={`px-3 py-1.5 rounded-lg font-semibold flex items-center gap-1.5 transition-all ${
                viewMode === 'list_only'
                  ? 'bg-white text-purple-700 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Cards List</span>
            </button>
          </div>

          <button
            onClick={() => setIsBookingModalOpen(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs sm:text-sm font-semibold transition-all shadow-xs active:scale-95 shrink-0"
          >
            <span>Continue to Booking</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* YOUR LOCATION BANNER & REAL-TIME STATS */}
      <div className="bg-white border border-purple-200/80 rounded-2xl p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center shrink-0">
            <MapPin className="w-5 h-5 text-purple-700" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-purple-700 uppercase tracking-wider block">
              SAVED EVENT ORIGIN
            </span>
            <div className="text-sm sm:text-base font-bold text-slate-900">
              📍 {event.questionnaire.location.name}
            </div>
            <span className="text-xs text-slate-400 font-mono-numbers">
              Host Coordinates: ({event.questionnaire.location.lat.toFixed(4)},{' '}
              {event.questionnaire.location.lng.toFixed(4)}) · Precision Haversine ETA
            </span>
          </div>
        </div>

        {/* Real-Time Live Funds Pill on Location Page */}
        <div
          className={`p-3 rounded-xl border transition-all duration-300 font-mono-numbers flex items-center gap-4 ${
            isHighlighting
              ? highlightType === 'surplus'
                ? 'bg-emerald-50 border-emerald-400 ring-2 ring-emerald-400/30'
                : 'bg-purple-50 border-purple-400 ring-2 ring-purple-400/30'
              : budgetState.isOverBudget
              ? 'bg-rose-50 border-rose-200'
              : 'bg-slate-50 border-slate-200'
          }`}
        >
          <div>
            <div className="text-[10px] uppercase font-bold text-slate-500 font-sans flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Remaining Funds
            </div>
            <div
              className={`text-base font-extrabold ${
                budgetState.isOverBudget ? 'text-rose-700' : 'text-emerald-700'
              }`}
            >
              ₹{budgetState.remainingFunds.toLocaleString()}
            </div>
          </div>
          <div className="h-7 w-px bg-slate-200" />
          <div>
            <div className="text-[10px] uppercase font-bold text-slate-500 font-sans">
              Committed
            </div>
            <div className="text-sm font-bold text-slate-900">
              ₹{budgetState.totalCommitted.toLocaleString()}
            </div>
          </div>
        </div>
      </div>

      {/* INTERACTIVE VENUE MAP VISUALIZATION (Visible in Split & Map-Only Modes) */}
      {viewMode !== 'list_only' && (
        <InteractiveVenueMap
          origin={event.questionnaire.location}
          venues={allRecommendations}
          selectedVenueId={primaryVenue?.id}
          onSelectVenue={handleSelectVenue}
          title={`Interactive Venue Map — Relative to ${event.questionnaire.location.name}`}
        />
      )}

      {/* Filters & Sorting Bar (Visible in Split & List-Only Modes) */}
      {viewMode !== 'map_only' && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-slate-200/80">
          {/* Category Tabs */}
          <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0">
            {[
              { id: 'all', label: 'All Options' },
              { id: 'venues', label: 'Venues & Dining' },
              { id: 'cake', label: 'Cakes' },
              { id: 'decor', label: 'Decor' },
              { id: 'photography', label: 'Photography' },
              { id: 'flowers', label: 'Flowers' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setCategoryFilter(tab.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-xl whitespace-nowrap transition-colors ${
                  categoryFilter === tab.id
                    ? 'bg-purple-600 text-white shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Sorting Dropdown */}
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-xs text-slate-500 font-medium">Sort by:</span>
            <select
              value={sortOption}
              onChange={(e) => setSortOption(e.target.value as SortOption)}
              className="text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-purple-600 text-slate-800"
            >
              <option value="best_match">Best Match (AI Score)</option>
              <option value="nearest">Nearest First (Distance)</option>
              <option value="cheapest">Cheapest First (Budget)</option>
              <option value="best_rated">Best Rated (Reviews)</option>
            </select>
          </div>
        </div>
      )}

      {/* Recommendation Cards Grid (Visible in Split & List-Only Modes) */}
      {viewMode !== 'map_only' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700 flex items-center gap-2">
              <span>Available Recommendations ({sorted.length})</span>
              <span className="text-xs text-slate-400 font-normal">
                Click any venue to view travel time and lock booking
              </span>
            </h2>
            <span className="text-xs text-purple-700 font-bold bg-purple-50 px-2 py-0.5 rounded-md">
              Active Selection: {primaryVenue?.name}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {sorted.map((item) => (
              <RecommendationCard
                key={item.id}
                recommendation={item}
                isSelected={primaryVenue?.id === item.id}
                onSelect={handleSelectVenue}
              />
            ))}
          </div>
        </div>
      )}

      {/* Add-ons Section */}
      <div className="pt-6 border-t border-slate-200">
        <AddOnsSelector
          availableAddOns={addOnOptions}
          selectedAddOns={selectedAddOns}
          onToggleAddOn={handleToggleAddOn}
        />
      </div>

      {/* Sticky Bottom Summary Bar */}
      <div className="fixed bottom-14 lg:bottom-4 left-0 right-0 z-30 p-4">
        <div className="max-w-2xl mx-auto bg-slate-900/95 backdrop-blur-md text-white rounded-2xl p-4 shadow-xl border border-slate-700/60 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-xs text-purple-300 font-medium truncate max-w-[200px]">
                {primaryVenue?.name}
              </span>
              <span className="text-xs text-slate-400">·</span>
              <span
                className={`text-xs font-bold font-mono-numbers px-2 py-0.5 rounded-full transition-all duration-300 ${
                  isHighlighting
                    ? highlightType === 'surplus'
                      ? 'bg-emerald-500 text-white animate-pulse'
                      : 'bg-purple-500 text-white animate-pulse'
                    : budgetState.isOverBudget
                    ? 'bg-rose-500/20 text-rose-300'
                    : 'bg-emerald-500/20 text-emerald-300'
                }`}
              >
                {budgetState.isOverBudget
                  ? `Over by ₹${budgetState.overAmount.toLocaleString()}`
                  : `₹${budgetState.remainingFunds.toLocaleString()} Remaining`}
              </span>
            </div>
            <div className="text-sm font-bold text-white font-mono-numbers mt-0.5">
              Est. Total: ₹{budgetState.totalCommitted.toLocaleString()}{' '}
              <span className="text-xs font-normal text-slate-400 font-sans">
                ({selectedAddOns.length} add-ons included)
              </span>
            </div>
          </div>

          <button
            onClick={() => setIsBookingModalOpen(true)}
            className="px-5 py-2.5 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-semibold flex items-center gap-2 transition-all shrink-0 active:scale-95 shadow-md whitespace-nowrap"
          >
            <span>Proceed to Reservation</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Booking Modal */}
      {primaryVenue && (
        <BookingModal
          isOpen={isBookingModalOpen}
          onClose={() => setIsBookingModalOpen(false)}
          event={event}
          selectedVenue={primaryVenue}
          selectedAddOns={selectedAddOns}
          onConfirmBooking={handleConfirmBooking}
        />
      )}
    </div>
  );
};
