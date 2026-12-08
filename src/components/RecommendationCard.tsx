import React, { useState } from 'react';
import {
  MapPin,
  Clock,
  Star,
  Sparkles,
  Check,
  CheckCircle2,
  ExternalLink,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { Recommendation } from '../types';
import { getDistanceLabel } from '../services/location';

interface RecommendationCardProps {
  recommendation: Recommendation;
  isSelected?: boolean;
  onSelect: (rec: Recommendation) => void;
  onCheckAvailability?: (rec: Recommendation) => void;
}

export const RecommendationCard: React.FC<RecommendationCardProps> = ({
  recommendation,
  isSelected,
  onSelect,
  onCheckAvailability,
}) => {
  const [showScoreModal, setShowScoreModal] = useState(false);
  const [showAvailabilityChecked, setShowAvailabilityChecked] = useState(false);

  const { label: distanceLabel, badgeClass: distanceBadgeClass } = getDistanceLabel(
    recommendation.distanceKm
  );

  const handleCheck = () => {
    setShowAvailabilityChecked(true);
    if (onCheckAvailability) {
      onCheckAvailability(recommendation);
    }
  };

  return (
    <div
      className={`rounded-2xl transition-all duration-200 border bg-white overflow-hidden ${
        isSelected
          ? 'border-purple-600 ring-2 ring-purple-600/20 shadow-md'
          : 'border-slate-200 hover:border-slate-300 shadow-xs'
      }`}
    >
      <div className="p-5">
        {/* Header row: Category / Score / Price */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-purple-700 bg-purple-50 px-2 py-0.5 rounded-md">
              {recommendation.category}
            </span>
            <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${distanceBadgeClass}`}>
              {distanceLabel}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* Match Score */}
            <button
              onClick={() => setShowScoreModal(!showScoreModal)}
              className="text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full hover:bg-emerald-100 transition-colors flex items-center gap-1"
              title="Click to view AI Match Score Breakdown"
            >
              <Sparkles className="w-3 h-3 text-emerald-600" />
              Match {recommendation.matchScore}%
            </button>
            <span className="text-xs font-bold text-slate-700 font-mono">
              {recommendation.priceRange}
            </span>
          </div>
        </div>

        {/* Title & Rating */}
        <div className="flex items-start justify-between gap-3 mb-2">
          <div>
            <h4 className="text-base font-bold text-slate-900 tracking-tight leading-snug">
              {recommendation.name}
            </h4>
            <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              {recommendation.address}
            </p>
          </div>

          <div className="flex items-center gap-1 bg-amber-50 border border-amber-200/80 px-2 py-1 rounded-lg text-xs font-bold text-amber-900 shrink-0">
            <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
            <span>{recommendation.rating}</span>
            <span className="text-slate-400 font-normal">({recommendation.reviewsCount})</span>
          </div>
        </div>

        {/* Distance + Travel Time Metric */}
        <div className="flex items-center gap-4 text-xs text-slate-600 my-3 py-2 border-y border-slate-100 font-mono-numbers">
          <div className="flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-purple-600" />
            <span className="font-semibold text-slate-900">{recommendation.distanceKm} km</span> away
          </div>
          <div className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            <span>~{recommendation.travelTimeMin} min drive</span>
          </div>
          <div className="ml-auto font-semibold text-slate-900">
            ~₹{recommendation.estimatedCost.toLocaleString()}
          </div>
        </div>

        {/* Suitability & Features */}
        <div className="space-y-2 mb-3">
          <div className="text-xs text-slate-600 flex flex-wrap gap-1.5">
            <span className="font-semibold text-slate-700">Suitable for:</span>
            {recommendation.suitableFor.map((item, i) => (
              <span key={i} className="text-slate-600">
                {item}
                {i < recommendation.suitableFor.length - 1 && ' ·'}
              </span>
            ))}
          </div>

          <div className="flex flex-wrap gap-1">
            {recommendation.features.map((feat, i) => (
              <span
                key={i}
                className="text-[11px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md"
              >
                {feat}
              </span>
            ))}
          </div>
        </div>

        {/* Why AI Recommends It */}
        <div className="bg-purple-50/50 border border-purple-100 rounded-xl p-3 text-xs text-purple-900 flex items-start gap-2 mb-4">
          <Sparkles className="w-3.5 h-3.5 text-purple-600 mt-0.5 shrink-0" />
          <p className="leading-relaxed">
            <strong className="font-semibold">AI Insight: </strong>
            {recommendation.whyRecommended}
          </p>
        </div>

        {/* AI Match Score Breakdown (Expandable) */}
        {showScoreModal && (
          <div className="mb-4 p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs space-y-2 animate-in fade-in">
            <div className="flex justify-between font-semibold text-slate-800 border-b border-slate-200 pb-1">
              <span>Smart Recommendation Score</span>
              <span className="text-emerald-700 font-bold">{recommendation.matchScore}%</span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-slate-600">
              <div className="flex justify-between">
                <span>Budget Alignment:</span>
                <span className="font-semibold text-slate-900">{recommendation.matchBreakdown.budget}%</span>
              </div>
              <div className="flex justify-between">
                <span>Proximity/Distance:</span>
                <span className="font-semibold text-slate-900">{recommendation.matchBreakdown.distance}%</span>
              </div>
              <div className="flex justify-between">
                <span>Personality Fit:</span>
                <span className="font-semibold text-slate-900">{recommendation.matchBreakdown.preferences}%</span>
              </div>
              <div className="flex justify-between">
                <span>Guest Capacity:</span>
                <span className="font-semibold text-slate-900">{recommendation.matchBreakdown.guestCapacity}%</span>
              </div>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center justify-between gap-2 pt-1">
          <button
            onClick={handleCheck}
            className={`px-3 py-2 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5 border ${
              showAvailabilityChecked
                ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            {showAvailabilityChecked ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                Slots Open
              </>
            ) : (
              'Check Availability'
            )}
          </button>

          <button
            onClick={() => onSelect(recommendation)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${
              isSelected
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-purple-600 text-white hover:bg-purple-700 active:scale-95 shadow-xs'
            }`}
          >
            {isSelected ? (
              <>
                <Check className="w-3.5 h-3.5" />
                Selected Venue
              </>
            ) : (
              'Select'
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
