import React, { useState } from 'react';
import {
  Sparkles,
  ChevronDown,
  ChevronUp,
  Check,
  Clock,
  Coins,
  MapPin,
  Utensils,
  Gift,
  Palette,
  Eye,
  PiggyBank,
  Zap,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { SurpriseEvent, SurprisePlan } from '../types';
import { usePlanLiveCost } from '../services/budgetSyncService';

interface SurprisePlanCardProps {
  plan: SurprisePlan;
  planNumber: number;
  isSelected?: boolean;
  onSelect: (plan: SurprisePlan) => void;
  event?: SurpriseEvent | null;
}

export const SurprisePlanCard: React.FC<SurprisePlanCardProps> = ({
  plan,
  planNumber,
  isSelected,
  onSelect,
  event,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const {
    liveCost,
    baseCost,
    diffFromBase,
    remainingFunds,
    isOverBudget,
    venueCost,
    addOnsCost,
    activeSelectionsCount,
    isHighlighting,
    highlightType,
  } = usePlanLiveCost(plan, event);

  return (
    <div
      className={`rounded-2xl transition-all duration-300 border relative ${
        isSelected
          ? 'border-purple-600 bg-white ring-2 ring-purple-600/20 shadow-md'
          : 'border-slate-200 bg-white hover:border-purple-300 shadow-xs'
      } ${
        isHighlighting
          ? highlightType === 'surplus'
            ? 'ring-2 ring-emerald-500 bg-emerald-50/20 shadow-lg'
            : 'ring-2 ring-amber-500 bg-amber-50/20 shadow-lg'
          : ''
      }`}
    >
      {/* Real-time synchronization banner */}
      {isHighlighting && (
        <div
          className={`px-4 py-1.5 text-xs font-bold flex items-center justify-between rounded-t-2xl transition-all ${
            highlightType === 'surplus'
              ? 'bg-emerald-500 text-white animate-pulse'
              : 'bg-amber-500 text-white animate-pulse'
          }`}
        >
          <span className="flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5" />
            Budget Synchronized with Vendor Selections!
          </span>
          <span>
            {highlightType === 'surplus' ? 'Funds freed up ✨' : 'Cost updated ⚡'}
          </span>
        </div>
      )}

      {/* Top Banner */}
      <div className="p-6 border-b border-slate-100">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-bold text-purple-700 uppercase tracking-wider bg-purple-50 px-2 py-0.5 rounded-md">
                Plan {planNumber}
              </span>
              <span className="text-xs text-slate-500">· {plan.bestFor}</span>
              {activeSelectionsCount > 0 && (
                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200/60 px-2 py-0.5 rounded-full flex items-center gap-1 font-mono">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                  Live Synced ({activeSelectionsCount} Active {activeSelectionsCount === 1 ? 'Service' : 'Services'})
                </span>
              )}
            </div>

            <h3 className="text-xl font-bold text-slate-900 tracking-tight">
              {plan.name}
            </h3>
            <p className="text-xs text-purple-600 font-medium">
              {plan.subtitle}
            </p>
          </div>

          {/* Synchronized Cost Display */}
          <div className="flex sm:flex-col items-end justify-between shrink-0 font-mono-numbers">
            <div className="text-right">
              <span className="text-xs text-slate-400 block">
                {activeSelectionsCount > 0 ? 'Live Synchronized Cost' : 'Est. Total'}
              </span>
              <div className="flex items-baseline gap-1.5 justify-end">
                <span className="text-2xl font-extrabold text-slate-900">
                  ₹{liveCost.toLocaleString()}
                </span>
              </div>
            </div>

            {/* Difference / Budget status badge */}
            <div className="mt-1 text-right">
              {diffFromBase !== 0 && (
                <span
                  className={`text-[11px] font-semibold flex items-center gap-1 justify-end ${
                    diffFromBase > 0 ? 'text-amber-700' : 'text-emerald-700'
                  }`}
                >
                  {diffFromBase > 0 ? (
                    <>
                      <TrendingUp className="w-3 h-3" />
                      +₹{diffFromBase.toLocaleString()} (Custom Choices)
                    </>
                  ) : (
                    <>
                      <TrendingDown className="w-3 h-3" />
                      -₹{Math.abs(diffFromBase).toLocaleString()} (Savings)
                    </>
                  )}
                </span>
              )}

              <span
                className={`text-[10px] font-medium block ${
                  isOverBudget ? 'text-rose-600 font-bold' : 'text-emerald-600'
                }`}
              >
                {isOverBudget
                  ? `₹${Math.abs(remainingFunds).toLocaleString()} over cap`
                  : `₹${remainingFunds.toLocaleString()} remaining in budget`}
              </span>
            </div>
          </div>
        </div>

        {/* Narrative Description */}
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mt-4">
          {plan.description}
        </p>

        {/* Why it fits card */}
        <div className="mt-4 rounded-xl bg-purple-50/60 border border-purple-100 p-3.5 flex items-start gap-2.5">
          <Sparkles className="w-4 h-4 text-purple-600 mt-0.5 shrink-0" />
          <div className="text-xs text-purple-950 leading-relaxed">
            <strong className="font-semibold text-purple-900">Why it fits: </strong>
            {plan.whyItFits}
          </div>
        </div>

        {/* Quick Highlights Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4 pt-4 border-t border-slate-100">
          <div className="flex items-center gap-2 text-xs text-slate-700">
            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate" title={plan.venueType}>
              {plan.venueType}
            </span>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-700">
            <Utensils className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate" title={plan.food}>
              Curated Dining
            </span>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-700">
            <Palette className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate" title={plan.decor}>
              Atmospheric Decor
            </span>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-700">
            <Gift className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate" title={plan.gift}>
              Custom Keepsake
            </span>
          </div>
        </div>
      </div>

      {/* Expandable Deep Details */}
      {isExpanded && (
        <div className="p-6 bg-slate-50/60 border-b border-slate-100 space-y-6 text-xs text-slate-700 animate-in fade-in">
          {/* Surprise Reveal & Guest Experience */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
              <div className="flex items-center gap-2 font-bold text-slate-900 mb-2">
                <Eye className="w-4 h-4 text-purple-600" />
                The Surprise Reveal Moment
              </div>
              <p className="text-slate-600 leading-relaxed">
                {plan.surpriseReveal}
              </p>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
              <div className="flex items-center gap-2 font-bold text-slate-900 mb-2">
                <Sparkles className="w-4 h-4 text-pink-600" />
                Guest Experience & Cover Setup
              </div>
              <p className="text-slate-600 leading-relaxed">
                {plan.guestExperience}
              </p>
            </div>
          </div>

          {/* Activities list */}
          <div>
            <h4 className="font-bold text-slate-900 mb-2">Signature Activities</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {plan.activities.map((act, i) => (
                <div key={i} className="flex items-center gap-2 bg-white p-2.5 rounded-lg border border-slate-200/80">
                  <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span className="text-slate-700">{act}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Timeline preview */}
          <div>
            <h4 className="font-bold text-slate-900 mb-2 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-purple-600" />
              Event Timeline Blueprint
            </h4>
            <div className="space-y-2">
              {plan.timeline.map((step, i) => (
                <div key={i} className="flex items-center gap-3 bg-white p-2.5 rounded-lg border border-slate-200/80">
                  <span className="font-mono-numbers font-semibold text-purple-700 shrink-0 w-18">
                    {step.time}
                  </span>
                  <span className="font-medium text-slate-800">{step.activity}</span>
                  {step.note && (
                    <span className="text-slate-400 text-[11px] ml-auto">
                      ({step.note})
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Budget Breakdown Table with Real-Time Vendor Allocation */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-bold text-slate-900 flex items-center gap-1.5">
                <Coins className="w-3.5 h-3.5 text-amber-600" />
                Itemized Cost & Real-Time Sync Breakdown
              </h4>
              <span className="text-[10px] text-slate-500 font-mono">
                Base: ₹{baseCost.toLocaleString()} · Live Total: ₹{liveCost.toLocaleString()}
              </span>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-medium">
                    <th className="p-2.5">Category</th>
                    <th className="p-2.5">Importance</th>
                    <th className="p-2.5">Allocated Purpose</th>
                    <th className="p-2.5 text-right">Cost</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {plan.budgetBreakdown.map((item, idx) => {
                    const isVenueCategory = item.category.toLowerCase().includes('venue');
                    const displayCost =
                      isVenueCategory && event?.selectedVenue
                        ? event.selectedVenue.estimatedCost
                        : item.amount;

                    return (
                      <tr key={idx} className="hover:bg-slate-50/50">
                        <td className="p-2.5 font-medium text-slate-900 flex items-center gap-1.5">
                          <span>{item.category}</span>
                          {isVenueCategory && event?.selectedVenue && (
                            <span className="text-[9px] bg-purple-100 text-purple-800 px-1.5 py-0.2 rounded-full font-bold">
                              Selected Venue
                            </span>
                          )}
                        </td>
                        <td className="p-2.5">
                          <span
                            className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                              item.tier === 'Essential'
                                ? 'bg-rose-50 text-rose-700'
                                : item.tier === 'Recommended'
                                ? 'bg-purple-50 text-purple-700'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {item.tier}
                          </span>
                        </td>
                        <td className="p-2.5 text-slate-500">
                          {isVenueCategory && event?.selectedVenue
                            ? event.selectedVenue.name
                            : item.reason}
                        </td>
                        <td className="p-2.5 text-right font-mono-numbers font-semibold text-slate-900">
                          ₹{displayCost.toLocaleString()}
                        </td>
                      </tr>
                    );
                  })}

                  {/* Active selected Add-ons row if present */}
                  {addOnsCost > 0 && (
                    <tr className="bg-emerald-50/40">
                      <td className="p-2.5 font-bold text-emerald-900 flex items-center gap-1">
                        <Zap className="w-3 h-3 text-emerald-600" />
                        Active Add-On Services
                      </td>
                      <td className="p-2.5">
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                          Live Active
                        </span>
                      </td>
                      <td className="p-2.5 text-emerald-700">
                        {event?.selectedAddOns?.map((a) => a.name).join(', ')}
                      </td>
                      <td className="p-2.5 text-right font-mono-numbers font-bold text-emerald-800">
                        +₹{addOnsCost.toLocaleString()}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Savings Opportunities */}
          {plan.savingsOpportunities && plan.savingsOpportunities.length > 0 && (
            <div className="bg-emerald-50/60 border border-emerald-200 rounded-xl p-3.5">
              <div className="flex items-center gap-2 font-bold text-emerald-900 mb-1.5">
                <PiggyBank className="w-4 h-4 text-emerald-600" />
                Savings Opportunities
              </div>
              <ul className="space-y-1">
                {plan.savingsOpportunities.map((op, idx) => (
                  <li key={idx} className="text-emerald-800 flex items-start gap-1.5">
                    <span className="text-emerald-500 font-bold">•</span>
                    <span>{op}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Card Action Footer */}
      <div className="p-4 bg-white flex items-center justify-between gap-3 rounded-b-2xl">
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="text-xs font-semibold text-slate-600 hover:text-slate-900 flex items-center gap-1.5 py-1 px-2 rounded-lg hover:bg-slate-100 transition-colors"
        >
          {isExpanded ? (
            <>
              Hide Details <ChevronUp className="w-4 h-4" />
            </>
          ) : (
            <>
              View Full Breakdown & Timeline <ChevronDown className="w-4 h-4" />
            </>
          )}
        </button>

        <button
          onClick={() => onSelect(plan)}
          className={`px-5 py-2.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-2 ${
            isSelected
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'bg-purple-600 text-white hover:bg-purple-700 shadow-xs active:scale-95'
          }`}
        >
          {isSelected ? (
            <>
              <Check className="w-4 h-4" />
              Selected Plan
            </>
          ) : (
            'Select This Plan'
          )}
        </button>
      </div>
    </div>
  );
};
