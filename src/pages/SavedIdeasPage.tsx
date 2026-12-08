import React from 'react';
import { Bookmark, Sparkles, Heart, Users, MapPin, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';

const SAVED_IDEAS = [
  {
    id: 'idea-1',
    title: 'Acoustic Rooftop Starlight Dinner',
    bestFor: 'Partner · Anniversary or Proposal',
    budgetRange: '₹12,000 – ₹18,000',
    description:
      'Private terrace with fairylight canopy, personal acoustic guitarist singing their favorite song upon entry, 3-course customized menu.',
    reveal: 'Pretend to be meeting a real-estate agent or friend, open door to music playing.',
    tags: ['Romantic', 'Intimate', 'Live Music'],
  },
  {
    id: 'idea-2',
    title: 'The Nostalgic Family Polaroid Walk',
    bestFor: 'Mom / Dad · 50th or 60th Birthday',
    budgetRange: '₹8,000 – ₹14,000',
    description:
      'Garden cafe corridor decorated with 60 hung childhood photographs leading to a private alcove where old friends wait with sparklers.',
    reveal: 'Escorted blindfolded for 10 seconds before the corridor lights turn on.',
    tags: ['Family', 'Emotional', 'Keepsake'],
  },
  {
    id: 'idea-3',
    title: 'Retro Cinema & Living Room Cozy Lounge',
    bestFor: 'Friend / Sibling · Casual Celebrations',
    budgetRange: '₹5,000 – ₹9,000',
    description:
      'Transformed living room with projector, floor cushions, customized movie tickets, favorite comfort pizzas, and video wishes from overseas friends.',
    reveal: 'Home is completely dark; they turn on lights and friends pop up from behind cushions.',
    tags: ['Budget Friendly', 'Low Pressure', 'Cozy'],
  },
  {
    id: 'idea-4',
    title: 'Secret Culinary Masterclass with Private Chef',
    bestFor: 'Foodie Partner / Colleague',
    budgetRange: '₹15,000 – ₹25,000',
    description:
      'Boutique kitchen studio where a guest-of-honor thinks they are attending a generic workshop, only for their friends to enter as the cooking team.',
    reveal: 'Chef announces a "special guest assistant" team, and the doors open.',
    tags: ['Interactive', 'Gourmet', 'Lively'],
  },
];

export const SavedIdeasPage: React.FC = () => {
  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-16">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight font-display">
            Saved Ideas & Blueprints
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Proven surprise themes with high emotional impact and realistic budget structures.
          </p>
        </div>

        <Link
          to="/create"
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-purple-600 text-white rounded-xl text-xs font-semibold hover:bg-purple-700 transition-colors shadow-xs"
        >
          <Plus className="w-3.5 h-3.5" />
          Plan With This Blueprint
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {SAVED_IDEAS.map((idea) => (
          <div
            key={idea.id}
            className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-2xs hover:border-purple-300 transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-[11px] font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded">
                  {idea.bestFor}
                </span>
                <span className="text-xs font-bold text-slate-900 font-mono-numbers">
                  {idea.budgetRange}
                </span>
              </div>

              <h3 className="text-base font-bold text-slate-900">{idea.title}</h3>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                {idea.description}
              </p>

              <div className="mt-3 p-2.5 bg-slate-50 rounded-xl border border-slate-100 text-xs text-slate-700">
                <strong className="text-purple-900">Reveal Hook: </strong>
                {idea.reveal}
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
              <div className="flex gap-1">
                {idea.tags.map((t, idx) => (
                  <span
                    key={idx}
                    className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md"
                  >
                    {t}
                  </span>
                ))}
              </div>

              <Link
                to="/create"
                className="text-xs font-semibold text-purple-600 hover:text-purple-800"
              >
                Use Template →
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
