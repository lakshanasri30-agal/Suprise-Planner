import React, { useState } from 'react';
import {
  AlertTriangle,
  Sparkles,
  Check,
  ArrowRight,
  TrendingDown,
  TrendingUp,
  Trash2,
  Plus,
  Zap,
  Building,
  Utensils,
  Cake,
  Palette,
  Camera,
  Gift,
  Car,
  Flower2,
} from 'lucide-react';
import { BudgetPlan, Recommendation, SurpriseEvent } from '../types';
import { requestBudgetOptimization } from '../services/api';
import { useBudgetSync } from '../services/budgetSyncService';
import { Link } from 'react-router-dom';

interface BudgetVisualizerProps {
  budgetPlan?: BudgetPlan;
  actualTotal?: number;
  event?: SurpriseEvent;
  onApplyOptimization?: (newCategories: BudgetPlan['categories']) => void;
}

export const BudgetVisualizer: React.FC<BudgetVisualizerProps> = ({
  budgetPlan,
  actualTotal,
  event: propEvent,
  onApplyOptimization,
}) => {
  const {
    event,
    budgetState,
    lastChangeEvent,
    isHighlighting,
    highlightType,
    removeVendor,
  } = useBudgetSync(propEvent);

  const [isOptimizing, setIsOptimizing] = useState(false);
  const [optimizationResult, setOptimizationResult] = useState<{
    message: string;
    suggestions: string[];
    optimizedCategories: Record<string, number>;
  } | null>(null);

  const targetBudget = budgetPlan?.total || budgetState?.totalBudget || 15000;

  // Safe categories fallback
  const bpCategories = budgetPlan?.categories || {
    venue: 4000,
    food: 5000,
    cake: 1500,
    decor: 2000,
    gift: 1000,
    transport: 500,
    buffer: 1000,
  };

  // Live committed total
  const liveCommitted =
    budgetState.totalCommitted > 0 ? budgetState.totalCommitted : actualTotal ?? 0;
  const remaining = targetBudget - liveCommitted;
  const isOverBudget = remaining < 0;
  const overAmount = Math.abs(remaining);

  // Overall visual bar calculation
  const totalForBar = Math.max(targetBudget, liveCommitted);
  const getPercent = (amount: number) =>
    Math.max(1, Math.min(100, (amount / totalForBar) * 100));

  // Category data reflecting both TARGET allocation and ACTUAL live committed spend
  const categoriesConfig = [
    {
      key: 'venue',
      label: 'Venue',
      icon: Building,
      color: 'bg-purple-600',
      barColor: 'bg-purple-600',
      target: bpCategories.venue || 4000,
      actual: budgetState.categorySpend.venue,
      vendors: budgetState.allCommittedVendors.filter(
        (v) => v.category === 'venue'
      ),
      priority: budgetPlan?.priorities?.['venue'] || 'Essential',
      explanation: budgetPlan?.explanations?.['venue'],
    },
    {
      key: 'food',
      label: 'Food & Dining',
      icon: Utensils,
      color: 'bg-pink-500',
      barColor: 'bg-pink-500',
      target: bpCategories.food || 5000,
      actual: budgetState.categorySpend.food,
      vendors: budgetState.allCommittedVendors.filter(
        (v) => v.category === 'restaurant'
      ),
      priority: budgetPlan?.priorities?.['food'] || 'Essential',
      explanation: budgetPlan?.explanations?.['food'],
    },
    {
      key: 'cake',
      label: 'Artisanal Cake',
      icon: Cake,
      color: 'bg-amber-400',
      barColor: 'bg-amber-500',
      target: bpCategories.cake || 1500,
      actual: budgetState.categorySpend.cake,
      vendors: budgetState.allCommittedVendors.filter(
        (v) => v.category === 'cake'
      ),
      priority: budgetPlan?.priorities?.['cake'] || 'Essential',
      explanation: budgetPlan?.explanations?.['cake'],
    },
    {
      key: 'decor',
      label: 'Decor & Ambiance',
      icon: Palette,
      color: 'bg-emerald-500',
      barColor: 'bg-emerald-500',
      target: bpCategories.decor || 2000,
      actual: budgetState.categorySpend.decor,
      vendors: budgetState.allCommittedVendors.filter(
        (v) => v.category === 'decor'
      ),
      priority: budgetPlan?.priorities?.['decor'] || 'Recommended',
      explanation: budgetPlan?.explanations?.['decor'],
    },
    {
      key: 'photography',
      label: 'Photography & Film',
      icon: Camera,
      color: 'bg-indigo-500',
      barColor: 'bg-indigo-500',
      target: Math.round(targetBudget * 0.12),
      actual: budgetState.categorySpend.photography,
      vendors: budgetState.allCommittedVendors.filter(
        (v) => v.category === 'photography'
      ),
      priority: 'Recommended' as const,
      explanation: 'Dedicated capture of the surprise reveal moment',
    },
    {
      key: 'flowers',
      label: 'Floral Accents',
      icon: Flower2,
      color: 'bg-rose-400',
      barColor: 'bg-rose-500',
      target: Math.round(targetBudget * 0.08),
      actual: budgetState.categorySpend.flowers,
      vendors: budgetState.allCommittedVendors.filter(
        (v) => v.category === 'flowers'
      ),
      priority: 'Optional' as const,
      explanation: 'Botanical table runners and floral arrangements',
    },
    {
      key: 'gift',
      label: 'Personalized Gift',
      icon: Gift,
      color: 'bg-cyan-500',
      barColor: 'bg-cyan-500',
      target: bpCategories.gift || 1000,
      actual: budgetState.categorySpend.gift,
      vendors: budgetState.allCommittedVendors.filter(
        (v) => v.category === 'gift'
      ),
      priority: budgetPlan?.priorities?.['gift'] || 'Recommended',
      explanation: budgetPlan?.explanations?.['gift'],
    },
    {
      key: 'transport',
      label: 'Transport & Coordination',
      icon: Car,
      color: 'bg-slate-400',
      barColor: 'bg-slate-500',
      target: bpCategories.transport || 500,
      actual: 0,
      vendors: [],
      priority: budgetPlan?.priorities?.['transport'] || 'Optional',
      explanation: budgetPlan?.explanations?.['transport'],
    },
  ];

  const handleOptimizeClick = async () => {
    setIsOptimizing(true);
    try {
      const res = await requestBudgetOptimization(
        liveCommitted,
        targetBudget,
        bpCategories
      );
      setOptimizationResult(res);
    } finally {
      setIsOptimizing(false);
    }
  };

  const handleApply = () => {
    if (optimizationResult && onApplyOptimization) {
      onApplyOptimization(
        optimizationResult.optimizedCategories as BudgetPlan['categories']
      );
      setOptimizationResult(null);
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs space-y-6">
      {/* Header and Live Sync Badge */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Financial Engine
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/60">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
              Real-Time Sync Active
            </span>
          </div>
          <h3 className="text-xl font-bold text-slate-900 tracking-tight mt-0.5">
            Budget Breakdown & Live Fund Tracking
          </h3>
        </div>

        {/* Live Change Feedback Pill */}
        {isHighlighting && lastChangeEvent && (
          <div
            className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 animate-bounce shadow-xs ${
              highlightType === 'surplus'
                ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                : 'bg-purple-100 text-purple-800 border border-purple-300'
            }`}
          >
            {highlightType === 'surplus' ? (
              <>
                <TrendingUp className="w-4 h-4 text-emerald-600" />
                <span>
                  +₹{Math.abs(lastChangeEvent.diff).toLocaleString()} Freed Up (
                  {lastChangeEvent.vendorName} removed)
                </span>
              </>
            ) : (
              <>
                <TrendingDown className="w-4 h-4 text-purple-600" />
                <span>
                  -₹{lastChangeEvent.amount.toLocaleString()} Allocated (
                  {lastChangeEvent.vendorName} added)
                </span>
              </>
            )}
          </div>
        )}
      </div>

      {/* Metrics Row: Target Budget, Committed, and Highlighted Remaining Funds */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono-numbers">
        {/* Metric 1: Total Budget */}
        <div className="bg-slate-50/70 border border-slate-200/80 rounded-xl p-4">
          <div className="text-[11px] text-slate-500 uppercase tracking-wider font-sans">
            Total Target Budget
          </div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">
            ₹{targetBudget.toLocaleString()}
          </div>
          <div className="text-xs text-slate-500 font-sans mt-0.5">
            Initial maximum ceiling
          </div>
        </div>

        {/* Metric 2: Committed Funds */}
        <div className="bg-slate-50/70 border border-slate-200/80 rounded-xl p-4">
          <div className="text-[11px] text-slate-500 uppercase tracking-wider font-sans">
            Committed to Vendors
          </div>
          <div
            className={`text-2xl font-extrabold mt-1 ${
              isOverBudget ? 'text-rose-600' : 'text-slate-900'
            }`}
          >
            ₹{liveCommitted.toLocaleString()}
          </div>
          <div className="text-xs text-slate-500 font-sans mt-0.5">
            {budgetState.allCommittedVendors.length} active vendor reservations
          </div>
        </div>

        {/* Metric 3: REMAINING FUNDS WITH DYNAMIC REAL-TIME HIGHLIGHT */}
        <div
          className={`rounded-xl p-4 transition-all duration-300 relative overflow-hidden border ${
            isHighlighting
              ? highlightType === 'surplus'
                ? 'bg-emerald-50 border-emerald-400 ring-4 ring-emerald-400/20 scale-[1.02]'
                : 'bg-purple-50 border-purple-400 ring-4 ring-purple-400/20 scale-[1.02]'
              : isOverBudget
              ? 'bg-rose-50 border-rose-300'
              : 'bg-emerald-50/60 border-emerald-200'
          }`}
        >
          <div className="flex items-center justify-between">
            <span
              className={`text-[11px] uppercase tracking-wider font-sans font-bold ${
                isOverBudget ? 'text-rose-800' : 'text-emerald-800'
              }`}
            >
              {isOverBudget ? '⚠️ Budget Deficit' : '✨ Remaining Funds'}
            </span>
            {isHighlighting && (
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full font-sans animate-pulse">
                Recalculated Just Now
              </span>
            )}
          </div>

          <div
            className={`text-2xl font-extrabold mt-1 ${
              isOverBudget ? 'text-rose-700' : 'text-emerald-700'
            }`}
          >
            {isOverBudget
              ? `-₹${overAmount.toLocaleString()}`
              : `₹${remaining.toLocaleString()}`}
          </div>

          <div
            className={`text-xs font-sans mt-0.5 font-medium ${
              isOverBudget ? 'text-rose-600' : 'text-emerald-700'
            }`}
          >
            {isOverBudget
              ? 'Exceeds budget. Click Optimize below.'
              : `${Math.round((remaining / targetBudget) * 100)}% of budget unspent & ready`}
          </div>
        </div>
      </div>

      {/* Aggregate Overview Bar */}
      <div>
        <div className="flex justify-between items-center text-xs text-slate-500 mb-2">
          <span>Overall Allocation Utilization ({Math.min(100, Math.round((liveCommitted / targetBudget) * 100))}%)</span>
          <span className="font-mono-numbers">
            {liveCommitted > targetBudget ? 'Exceeded Ceiling' : `₹${remaining.toLocaleString()} Available`}
          </span>
        </div>
        <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden flex gap-0.5 p-0.5">
          {categoriesConfig
            .filter((c) => (c.actual > 0 ? c.actual : c.target) > 0)
            .map((item) => (
              <div
                key={item.key}
                className={`${item.color} h-full rounded-xs transition-all duration-500`}
                style={{
                  width: `${getPercent(item.actual > 0 ? item.actual : item.target)}%`,
                }}
                title={`${item.label}: ₹${(item.actual > 0 ? item.actual : item.target).toLocaleString()}`}
              />
            ))}
        </div>
      </div>

      {/* Over-budget Warning & AI Optimizer */}
      {isOverBudget && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-in fade-in">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
            <div>
              <div className="text-xs sm:text-sm font-semibold text-rose-900">
                You're ₹{overAmount.toLocaleString()} over budget.
              </div>
              <div className="text-xs text-rose-700">
                Let Gemini intelligently balance the items to stay within ₹{targetBudget.toLocaleString()}.
              </div>
            </div>
          </div>

          <button
            onClick={handleOptimizeClick}
            disabled={isOptimizing}
            className="inline-flex items-center gap-2 px-4 py-2 bg-purple-600 text-white text-xs font-semibold rounded-xl hover:bg-purple-700 active:scale-95 transition-all shrink-0 shadow-xs"
          >
            <Sparkles className="w-4 h-4" />
            {isOptimizing ? 'Optimizing...' : 'Optimize Budget'}
          </button>
        </div>
      )}

      {/* Optimization Result Modal / Card */}
      {optimizationResult && (
        <div className="p-5 rounded-xl bg-purple-50/80 border border-purple-200 text-xs animate-in zoom-in-95 space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-bold text-purple-900 flex items-center gap-1.5 text-sm">
              <Sparkles className="w-4 h-4 text-purple-600" />
              AI Budget Recommendations
            </span>
            <span className="text-purple-600 font-medium">Auto-Adjusted</span>
          </div>
          <p className="text-slate-700 leading-relaxed">
            {optimizationResult.message}
          </p>
          <ul className="space-y-2">
            {optimizationResult.suggestions.map((s, idx) => (
              <li key={idx} className="flex items-start gap-2 text-slate-800">
                <Check className="w-3.5 h-3.5 text-emerald-600 mt-0.5 shrink-0" />
                <span>{s}</span>
              </li>
            ))}
          </ul>
          <div className="flex gap-2 pt-1">
            <button
              onClick={handleApply}
              className="px-4 py-2 bg-purple-600 text-white rounded-lg font-semibold hover:bg-purple-700 transition-colors inline-flex items-center gap-1.5 shadow-2xs"
            >
              Apply Suggestions
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setOptimizationResult(null)}
              className="px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-lg font-medium hover:bg-slate-50 transition-colors"
            >
              Keep Current Plan
            </button>
          </div>
        </div>
      )}

      {/* REAL-TIME PROGRESS BARS FOR EACH CATEGORY */}
      <div className="border-t border-slate-100 pt-5 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <Zap className="w-4 h-4 text-purple-600" />
              Category Live Progress & Utilization
            </h4>
            <p className="text-[11px] text-slate-500">
              Each bar automatically updates in real-time as vendors are selected or removed.
            </p>
          </div>
          <span className="text-xs text-slate-400 font-mono-numbers">
            {categoriesConfig.filter((c) => c.actual > 0).length} of {categoriesConfig.length} Categories Committed
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {categoriesConfig.map((cat) => {
            const hasVendor = cat.actual > 0;
            const percentOfTarget = cat.target > 0 ? Math.round((cat.actual / cat.target) * 100) : 0;
            const isCategoryOver = cat.actual > cat.target && cat.target > 0;
            const catRemaining = cat.target - cat.actual;
            const Icon = cat.icon;

            return (
              <div
                key={cat.key}
                className={`border rounded-xl p-4 transition-all duration-300 ${
                  isCategoryOver
                    ? 'border-rose-200 bg-rose-50/30'
                    : hasVendor
                    ? 'border-purple-200/80 bg-purple-50/20 shadow-2xs'
                    : 'border-slate-200/80 bg-slate-50/40 hover:bg-white'
                }`}
              >
                {/* Header: Label, Icon, and Cost comparison */}
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div
                      className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                        hasVendor
                          ? 'bg-purple-100 text-purple-700'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <span className="text-xs font-bold text-slate-900 block">
                        {cat.label}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        {cat.priority}
                      </span>
                    </div>
                  </div>

                  <div className="text-right font-mono-numbers">
                    <div className="text-xs font-bold text-slate-900">
                      ₹{cat.actual.toLocaleString()}{' '}
                      <span className="text-slate-400 font-normal">
                        / ₹{cat.target.toLocaleString()}
                      </span>
                    </div>
                    <span
                      className={`text-[10px] font-bold font-sans ${
                        isCategoryOver
                          ? 'text-rose-600'
                          : hasVendor
                          ? 'text-purple-700'
                          : 'text-slate-400'
                      }`}
                    >
                      {percentOfTarget}% Allocated
                    </span>
                  </div>
                </div>

                {/* Individual Category Progress Bar */}
                <div className="w-full bg-slate-200/80 h-2 rounded-full overflow-hidden mb-2">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      isCategoryOver
                        ? 'bg-rose-500'
                        : hasVendor
                        ? 'bg-gradient-to-r from-purple-600 to-pink-500'
                        : 'bg-slate-300'
                    }`}
                    style={{
                      width: `${Math.min(100, Math.max(percentOfTarget, hasVendor ? 6 : 0))}%`,
                    }}
                  />
                </div>

                {/* Status caption & contributing vendor tag */}
                <div className="flex items-center justify-between text-[11px] pt-1">
                  <span
                    className={`font-medium ${
                      isCategoryOver
                        ? 'text-rose-600 font-bold'
                        : hasVendor
                        ? 'text-emerald-700'
                        : 'text-slate-400'
                    }`}
                  >
                    {isCategoryOver
                      ? `⚠️ Exceeded target by ₹${Math.abs(catRemaining).toLocaleString()}`
                      : hasVendor
                      ? `₹${catRemaining.toLocaleString()} headroom remaining`
                      : 'No vendor assigned yet'}
                  </span>

                  {cat.vendors.length > 0 && (
                    <span
                      className="text-[10px] font-semibold text-purple-700 bg-white border border-purple-200 px-2 py-0.5 rounded-md truncate max-w-[140px]"
                      title={cat.vendors.map((v) => v.name).join(', ')}
                    >
                      {cat.vendors[0].name}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Committed Vendors List with Real-Time Remove Actions */}
      <div className="border-t border-slate-100 pt-5 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <Zap className="w-4 h-4 text-purple-600" />
              Live Committed Vendors & Services ({budgetState.allCommittedVendors.length})
            </h4>
            <p className="text-[11px] text-slate-500">
              Removing a vendor instantly recalculates remaining funds above.
            </p>
          </div>

          {event && (
            <Link
              to={`/event/${event.id}/recommendations`}
              className="inline-flex items-center gap-1 text-xs font-semibold text-purple-600 hover:text-purple-800"
            >
              <Plus className="w-3.5 h-3.5" />
              Add More Vendors
            </Link>
          )}
        </div>

        {budgetState.allCommittedVendors.length === 0 ? (
          <div className="text-center py-6 border border-dashed border-slate-200 rounded-xl">
            <p className="text-xs text-slate-500">
              No vendors selected yet. Browse nearby venues to begin booking.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {budgetState.allCommittedVendors.map((vendor) => {
              const isPrimaryVenue =
                budgetState.selectedVenue?.id === vendor.id;

              return (
                <div
                  key={vendor.id}
                  className="bg-slate-50/60 border border-slate-200/90 rounded-xl p-3.5 flex items-center justify-between gap-3 hover:bg-white hover:border-purple-200 transition-all group"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-bold uppercase text-purple-700 bg-purple-100/60 px-2 py-0.5 rounded">
                        {isPrimaryVenue ? 'Primary Venue' : vendor.category}
                      </span>
                      <span className="text-xs font-mono-numbers text-slate-400">
                        {vendor.distanceKm} km
                      </span>
                    </div>
                    <div className="text-xs font-bold text-slate-900 truncate mt-1">
                      {vendor.name}
                    </div>
                    <div className="text-xs font-bold text-purple-900 font-mono-numbers">
                      ₹{vendor.estimatedCost.toLocaleString()}
                    </div>
                  </div>

                  <button
                    onClick={() => removeVendor(vendor.id)}
                    className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors shrink-0"
                    title={`Remove ${vendor.name} and free up ₹${vendor.estimatedCost.toLocaleString()}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
