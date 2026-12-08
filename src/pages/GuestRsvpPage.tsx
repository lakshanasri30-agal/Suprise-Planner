import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ShieldCheck, Check, Clock, Calendar, MapPin, Sparkles } from 'lucide-react';
import { getEvents } from '../services/storage';

export const GuestRsvpPage: React.FC = () => {
  const { code } = useParams<{ code: string }>();
  const [rsvpStatus, setRsvpStatus] = useState<'pending' | 'attending' | 'declined'>('pending');
  const [guestName, setGuestName] = useState('');

  const events = getEvents();
  const event = events.find((e) => e.secretCode === code) || events[0];

  return (
    <div className="min-h-screen bg-[#FAFAFA] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full mx-auto space-y-6">
        {/* Secret badge */}
        <div className="text-center">
          <div className="w-16 h-16 rounded-3xl bg-purple-100 text-purple-700 flex items-center justify-center text-3xl mx-auto mb-3 shadow-xs">
            🤫
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight font-display">
            You're part of a secret plan
          </h1>
          <p className="text-xs text-purple-700 font-semibold tracking-wide uppercase mt-1">
            Classified Event Briefing
          </p>
        </div>

        {/* Secret Briefing Card */}
        <div className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-sm space-y-5">
          <div className="space-y-3 text-xs text-slate-700">
            <div className="flex justify-between items-center border-b border-slate-100 pb-2">
              <span className="text-slate-500">Occasion:</span>
              <span className="font-bold text-slate-900">
                Surprise {event ? event.questionnaire.celebration : 'Celebration'}
              </span>
            </div>

            <div className="flex justify-between items-center border-b border-slate-100 pb-2">
              <span className="text-slate-500">Event Date:</span>
              <span className="font-semibold text-slate-900">
                {event ? new Date(event.questionnaire.date).toLocaleDateString() : 'Upcoming'}
              </span>
            </div>

            <div className="flex justify-between items-center border-b border-slate-100 pb-2">
              <span className="text-slate-500">Your Arrival Time:</span>
              <span className="font-bold text-amber-700">
                06:15 PM sharp (Before them!)
              </span>
            </div>

            <div className="flex justify-between items-center border-b border-slate-100 pb-2">
              <span className="text-slate-500">General Location:</span>
              <span className="font-semibold text-slate-900">
                {event ? event.booking?.venueName || event.questionnaire.location.name : 'Secret Venue'}
              </span>
            </div>
          </div>

          {/* Official Cover Story */}
          <div className="bg-purple-50/70 border border-purple-100 rounded-xl p-4 text-xs">
            <span className="text-[10px] font-bold text-purple-700 uppercase tracking-wider block mb-1">
              ⚠️ Official Cover Story Protocol
            </span>
            <p className="italic text-slate-800 leading-relaxed">
              "{event ? event.coverStory : 'Tell them you are meeting for casual coffee.'}"
            </p>
            <p className="text-[10px] text-slate-400 mt-2">
              Do not mention this gathering under any circumstances!
            </p>
          </div>

          {/* RSVP Actions */}
          {rsvpStatus === 'pending' ? (
            <div className="space-y-3 pt-2">
              <input
                type="text"
                placeholder="Enter your name"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-purple-600"
              />

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setRsvpStatus('attending')}
                  className="w-1/2 py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-semibold transition-colors shadow-2xs"
                >
                  I'm In! (Confirm)
                </button>
                <button
                  type="button"
                  onClick={() => setRsvpStatus('declined')}
                  className="w-1/2 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition-colors"
                >
                  Can't Make It
                </button>
              </div>
            </div>
          ) : (
            <div className="text-center py-4 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 space-y-1">
              <div className="font-bold flex items-center justify-center gap-1.5 text-sm">
                <Check className="w-4 h-4 text-emerald-600" />
                {rsvpStatus === 'attending' ? 'Secret RSVP Confirmed!' : 'Response Logged'}
              </div>
              <p className="text-[11px] text-emerald-700">
                {rsvpStatus === 'attending'
                  ? 'We have notified the host. Check your messages for task assignments.'
                  : 'Thanks for letting us know quietly.'}
              </p>
            </div>
          )}
        </div>

        <div className="text-center">
          <Link
            to="/login"
            className="text-xs text-slate-400 hover:text-slate-600 transition-colors"
          >
            Powered by Surprise Planner
          </Link>
        </div>
      </div>
    </div>
  );
};
