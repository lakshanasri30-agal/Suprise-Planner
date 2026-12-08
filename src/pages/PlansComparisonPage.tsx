import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Sparkles, MapPin, CheckCircle2, Zap } from 'lucide-react';
import { getEventById } from '../services/storage';
import { SurpriseEvent, SurprisePlan } from '../types';
import { SurprisePlanCard } from '../components/SurprisePlanCard';
import { BudgetVisualizer } from '../components/BudgetVisualizer';
import { useBudgetSync } from '../services/budgetSyncService';

export const PlansComparisonPage: React.FC = () => {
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
    selectPlan,
    budgetState,
    isHighlighting,
    highlightType,
  } = useBudgetSync(initialEvent);

  if (!event) return null;

  const handleSelectPlan = (plan: SurprisePlan) => {
    selectPlan(plan);
  };

  const handleProceedToLocations = () => {
    navigate(`/event/${event.id}/recommendations`);
  };

  const selectedPlan =
    event.generatedPlans.find((p) => p.id === event.selectedPlanId) ||
    event.generatedPlans[0];

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-16">
      {/* Top Breadcrumb & Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link
            to="/dashboard"
            className="text-xs text-slate-500 hover:text-slate-800 flex items-center gap-1.5 font-medium mb-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Dashboard / {event.title}</span>
          </Link>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight font-display">
              3 AI-Generated Surprise Plans
            </h1>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/60 font-mono">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
              Live Budget Sync
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Carefully curated for <strong>{event.questionnaire.relationship}</strong>'s{' '}
            {event.questionnaire.celebration} with real-time budget synchronization.
          </p>
        </div>

        <button
          onClick={handleProceedToLocations}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs sm:text-sm font-semibold transition-all shadow-xs active:scale-95 shrink-0"
        >
          <span>Find Nearby Venues</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* AI Budget Breakdown Visualizer */}
      <BudgetVisualizer
        event={event}
        budgetPlan={event.aiBudgetPlan}
        actualTotal={budgetState.totalCommitted || selectedPlan?.estimatedBudget}
      />

      {/* 3 Plans Stack with Real-Time Synced Costs */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wider text-purple-700 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4" />
            Select Your Preferred Creative Blueprint
          </h2>
          <span className="text-xs text-slate-400">
            Selected: <strong className="text-purple-900">{selectedPlan?.name}</strong>
          </span>
        </div>

        <div className="space-y-4">
          {event.generatedPlans.map((plan, index) => (
            <SurprisePlanCard
              key={plan.id}
              plan={plan}
              planNumber={index + 1}
              isSelected={event.selectedPlanId === plan.id}
              onSelect={handleSelectPlan}
              event={event}
            />
          ))}
        </div>
      </div>

      {/* Sticky Bottom Action Bar */}
      <div className="fixed bottom-14 lg:bottom-4 left-0 right-0 z-30 p-4">
        <div className="max-w-2xl mx-auto bg-slate-900/95 backdrop-blur-md text-white rounded-2xl p-4 shadow-xl border border-slate-700/60 flex items-center justify-between gap-4">
          <div>
            <div className="text-xs text-purple-300 font-medium flex items-center gap-1.5">
              <span>Selected Plan</span>
              <span className="text-[10px] bg-purple-500/30 text-purple-200 px-1.5 py-0.2 rounded font-mono">
                ₹{(budgetState.totalCommitted || selectedPlan?.estimatedBudget || 0).toLocaleString()} Live
              </span>
            </div>
            <div className="text-sm font-bold text-white truncate max-w-xs">
              {selectedPlan?.name}
            </div>
          </div>

          <button
            onClick={handleProceedToLocations}
            className="px-5 py-2.5 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold rounded-xl text-xs sm:text-sm flex items-center gap-2 shadow-lg shadow-purple-600/30 transition-all active:scale-95 shrink-0"
          >
            <span>Lock & Choose Venue</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
