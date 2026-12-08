import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { getActiveEvent, updateEvent } from '../services/storage';
import { SurpriseEvent } from '../types';
import { BudgetVisualizer } from '../components/BudgetVisualizer';

export const BudgetPage: React.FC = () => {
  const [event, setEvent] = useState<SurpriseEvent | null>(null);

  useEffect(() => {
    setEvent(getActiveEvent());
  }, []);

  if (!event) return null;

  const handleApplyOptimization = (newCategories: any) => {
    const updated = {
      ...event,
      aiBudgetPlan: {
        ...event.aiBudgetPlan,
        categories: newCategories,
      },
    };
    updateEvent(updated);
    setEvent(updated);
  };

  const selectedPlan =
    event.generatedPlans.find((p) => p.id === event.selectedPlanId) ||
    event.generatedPlans[0];

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-16">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link
            to={`/event/${event.id}`}
            className="text-xs text-slate-500 hover:text-slate-800 flex items-center gap-1.5 font-medium mb-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Event Dashboard / {event.title}</span>
          </Link>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight font-display">
            Budget Engine & Optimization
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Real-time budget synchronization: automatically recalculates and highlights remaining funds as vendors are added or removed.
          </p>
        </div>

        <Link
          to={`/event/${event.id}/recommendations`}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-semibold transition-colors shadow-xs shrink-0 self-start sm:self-center"
        >
          <span>Browse Vendors & Add-Ons</span>
        </Link>
      </div>

      <BudgetVisualizer
        event={event}
        budgetPlan={event.aiBudgetPlan}
        actualTotal={event.booking?.estimatedCost || selectedPlan?.estimatedBudget}
        onApplyOptimization={handleApplyOptimization}
      />
    </div>
  );
};
