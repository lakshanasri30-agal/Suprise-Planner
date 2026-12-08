import React from 'react';
import { Sparkles, Plus, Check, MapPin } from 'lucide-react';
import { Recommendation } from '../types';

interface AddOnsSelectorProps {
  availableAddOns: Recommendation[];
  selectedAddOns: Recommendation[];
  onToggleAddOn: (item: Recommendation) => void;
}

export const AddOnsSelector: React.FC<AddOnsSelectorProps> = ({
  availableAddOns,
  selectedAddOns,
  onToggleAddOn,
}) => {
  const isSelected = (id: string) => selectedAddOns.some((item) => item.id === id);

  return (
    <div className="space-y-4">
      <div>
        <span className="text-xs font-semibold uppercase tracking-wider text-purple-600">
          Curated Vendors
        </span>
        <h3 className="text-lg font-bold text-slate-900 tracking-tight">
          Recommended Add-Ons & Services
        </h3>
        <p className="text-xs text-slate-500 mt-0.5">
          Artisans, cake designers, and memory stylists aligned with their personality.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {availableAddOns.map((item) => {
          const selected = isSelected(item.id);
          return (
            <div
              key={item.id}
              className={`rounded-xl border p-4 transition-all duration-150 flex flex-col justify-between ${
                selected
                  ? 'border-purple-600 bg-purple-50/40 ring-1 ring-purple-600/30'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-purple-700 bg-purple-100/70 px-2 py-0.5 rounded-md">
                    {item.category}
                  </span>
                  <span className="font-mono-numbers text-sm font-bold text-slate-900">
                    ₹{item.estimatedCost.toLocaleString()}
                  </span>
                </div>

                <h4 className="text-sm font-bold text-slate-900">{item.name}</h4>

                <div className="flex items-center gap-2 text-xs text-slate-500 my-1 font-mono-numbers">
                  <MapPin className="w-3 h-3 text-slate-400" />
                  <span>{item.distanceKm} km away</span>
                  <span>·</span>
                  <span>★ {item.rating}</span>
                </div>

                <p className="text-xs text-slate-600 mt-2 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                  <span className="font-semibold text-purple-900">Why recommended: </span>
                  {item.whyRecommended}
                </p>
              </div>

              <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs text-slate-500">
                  {selected ? 'Added to surprise' : 'Optional add-on'}
                </span>

                <button
                  onClick={() => onToggleAddOn(item)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                    selected
                      ? 'bg-emerald-600 text-white shadow-2xs'
                      : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {selected ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      Added
                    </>
                  ) : (
                    <>
                      <Plus className="w-3.5 h-3.5" />
                      Add to Plan
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
