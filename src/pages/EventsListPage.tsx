import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Calendar, Users, Wallet, ChevronRight, Lock } from 'lucide-react';
import { getEvents, setActiveEventId } from '../services/storage';
import { SurpriseEvent } from '../types';

export const EventsListPage: React.FC = () => {
  const navigate = useNavigate();
  const [events, setEvents] = useState<SurpriseEvent[]>([]);

  useEffect(() => {
    setEvents(getEvents());
  }, []);

  const handleOpenEvent = (id: string) => {
    setActiveEventId(id);
    navigate(`/event/${id}`);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-16">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight font-display">
            My Surprises
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Track and orchestrate your active surprise events.
          </p>
        </div>

        <Link
          to="/create"
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-purple-600 text-white rounded-xl text-xs font-semibold hover:bg-purple-700 transition-colors shadow-xs shrink-0 self-start sm:self-center"
        >
          <Plus className="w-3.5 h-3.5" />
          Create New Surprise
        </Link>
      </div>

      <div className="space-y-3">
        {events.map((evt) => (
          <div
            key={evt.id}
            onClick={() => handleOpenEvent(evt.id)}
            className="bg-white border border-slate-200/90 hover:border-purple-300 rounded-2xl p-5 shadow-2xs transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-4 group"
          >
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold text-purple-700 uppercase tracking-wider bg-purple-50 px-2 py-0.5 rounded">
                  {evt.questionnaire.relationship} · {evt.questionnaire.celebration}
                </span>
                {evt.isSecretModeEnabled && (
                  <span className="text-[10px] font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded flex items-center gap-1">
                    <Lock className="w-3 h-3 text-purple-600" />
                    Secret Mode
                  </span>
                )}
                <span className="text-xs text-slate-400">
                  {new Date(evt.questionnaire.date).toLocaleDateString()}
                </span>
              </div>

              <h3 className="text-base font-bold text-slate-900 group-hover:text-purple-700 transition-colors">
                {evt.title}
              </h3>

              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 font-mono-numbers">
                <span className="flex items-center gap-1">
                  <Wallet className="w-3.5 h-3.5 text-pink-600" />
                  ₹{evt.questionnaire.budget.toLocaleString()} budget
                </span>
                <span>·</span>
                <span className="flex items-center gap-1">
                  <Users className="w-3.5 h-3.5 text-amber-600" />
                  {evt.questionnaire.guestCount} guests
                </span>
                <span>·</span>
                <span>Location: {evt.questionnaire.location.name}</span>
              </div>
            </div>

            <div className="flex items-center gap-2 text-slate-400 group-hover:text-purple-600 font-semibold text-xs transition-colors shrink-0">
              <span>Open Dashboard</span>
              <ChevronRight className="w-4 h-4" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
