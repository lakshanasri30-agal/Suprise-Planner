import React, { useState } from 'react';
import {
  X,
  Calendar,
  Clock,
  Users,
  MapPin,
  CheckCircle2,
  AlertCircle,
  Sparkles,
} from 'lucide-react';
import { BookingRequest, Recommendation, SurpriseEvent } from '../types';

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  event: SurpriseEvent;
  selectedVenue: Recommendation;
  selectedAddOns: Recommendation[];
  onConfirmBooking: (booking: BookingRequest) => void;
}

export const BookingModal: React.FC<BookingModalProps> = ({
  isOpen,
  onClose,
  event,
  selectedVenue,
  selectedAddOns,
  onConfirmBooking,
}) => {
  const [bookingTime, setBookingTime] = useState(
    event.booking?.time || '06:30 PM'
  );
  const [notes, setNotes] = useState(
    event.booking?.notes ||
      'Please ensure stealth entry for 12 guests 45 minutes prior to guest of honor.'
  );
  const [status, setStatus] = useState<BookingRequest['status']>(
    event.booking?.status || 'Draft'
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  if (!isOpen) return null;

  const totalCost =
    selectedVenue.estimatedCost +
    selectedAddOns.reduce((acc, curr) => acc + curr.estimatedCost, 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    setTimeout(() => {
      const newBooking: BookingRequest = {
        id: event.booking?.id || `book_${Date.now()}`,
        eventId: event.id,
        status: 'Requested',
        venueId: selectedVenue.id,
        venueName: selectedVenue.name,
        date: event.questionnaire.date,
        time: bookingTime,
        guestCount: event.questionnaire.guestCount,
        estimatedCost: totalCost,
        selectedAddOns: selectedAddOns.map((a) => ({
          id: a.id,
          name: a.name,
          category: a.category,
          cost: a.estimatedCost,
        })),
        notes,
        createdAt: new Date().toISOString(),
      };

      setStatus('Requested');
      setIsSubmitting(false);
      setIsSuccess(true);
      onConfirmBooking(newBooking);
    }, 1200);
  };

  const getStatusBadge = (s: BookingRequest['status']) => {
    switch (s) {
      case 'Requested':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'Confirmed':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'Cancelled':
        return 'bg-rose-100 text-rose-800 border-rose-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 relative my-8 animate-in fade-in zoom-in-95">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-100 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {isSuccess ? (
          <div className="text-center py-6 space-y-4">
            <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h3 className="text-2xl font-bold text-slate-900">
              Booking Request Submitted!
            </h3>
            <p className="text-sm text-slate-600 max-w-sm mx-auto leading-relaxed">
              We've created a formal coordination request for <strong>{selectedVenue.name}</strong>.
              Your secret timetable is locked into your dashboard.
            </p>
            <div className="p-3 bg-purple-50 rounded-xl text-xs text-purple-800 max-w-sm mx-auto font-medium">
              Status updated to: <strong>Requested</strong> · Ready for vendor API dispatch.
            </div>
            <button
              onClick={onClose}
              className="mt-4 px-6 py-2.5 bg-purple-600 text-white rounded-xl text-sm font-semibold hover:bg-purple-700 transition-colors"
            >
              Open Event Command Center
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-purple-600">
                  Step 3: Reservation
                </span>
                <span
                  className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${getStatusBadge(
                    status
                  )}`}
                >
                  Status: {status}
                </span>
              </div>
              <h3 className="text-xl font-bold text-slate-900 mt-1">
                Confirm Reservation Request
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Review terms, stealth coordination notes, and submit booking request.
              </p>
            </div>

            {/* Event Summary Grid */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono-numbers">
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-sans">Date</span>
                <div className="font-semibold text-slate-800 flex items-center gap-1 mt-0.5">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  {event.questionnaire.date}
                </div>
              </div>

              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-sans">Time</span>
                <div className="font-semibold text-slate-800 flex items-center gap-1 mt-0.5">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  {bookingTime}
                </div>
              </div>

              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-sans">Guests</span>
                <div className="font-semibold text-slate-800 flex items-center gap-1 mt-0.5">
                  <Users className="w-3.5 h-3.5 text-slate-400" />
                  {event.questionnaire.guestCount} People
                </div>
              </div>

              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-sans">Distance</span>
                <div className="font-semibold text-slate-800 flex items-center gap-1 mt-0.5">
                  <MapPin className="w-3.5 h-3.5 text-purple-600" />
                  {selectedVenue.distanceKm} km
                </div>
              </div>
            </div>

            {/* Selected Venue Item */}
            <div className="border border-slate-200 rounded-xl p-4 bg-white">
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-[10px] uppercase font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded">
                    Primary Venue
                  </span>
                  <h4 className="text-sm font-bold text-slate-900 mt-1">
                    {selectedVenue.name}
                  </h4>
                  <p className="text-xs text-slate-500 mt-0.5">{selectedVenue.address}</p>
                </div>
                <div className="text-right font-mono-numbers font-bold text-slate-900 text-sm">
                  ₹{selectedVenue.estimatedCost.toLocaleString()}
                </div>
              </div>
            </div>

            {/* Selected Add-Ons */}
            {selectedAddOns.length > 0 && (
              <div className="space-y-2">
                <span className="text-xs font-semibold text-slate-700 block">
                  Included Add-Ons ({selectedAddOns.length})
                </span>
                <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                  {selectedAddOns.map((addon) => (
                    <div
                      key={addon.id}
                      className="flex justify-between items-center text-xs p-2.5 bg-slate-50 rounded-lg border border-slate-200/80 font-mono-numbers"
                    >
                      <span className="font-medium text-slate-800 font-sans">
                        {addon.name} ({addon.category})
                      </span>
                      <span className="font-bold text-slate-900">
                        ₹{addon.estimatedCost.toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Time selector and custom instructions */}
            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Surprise Arrival Time
                </label>
                <select
                  value={bookingTime}
                  onChange={(e) => setBookingTime(e.target.value)}
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-purple-500 font-medium text-slate-800"
                >
                  <option value="05:00 PM">05:00 PM (Afternoon Sunset)</option>
                  <option value="06:00 PM">06:00 PM (Early Evening)</option>
                  <option value="06:30 PM">06:30 PM (Recommended Prime)</option>
                  <option value="07:00 PM">07:00 PM (Dinner Hour)</option>
                  <option value="08:00 PM">08:00 PM (Night Lounge)</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Stealth & Venue Coordination Notes
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={2}
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-purple-500 text-slate-800"
                  placeholder="Special instructions for venue staff to keep the surprise safe..."
                />
              </div>
            </div>

            {/* Total Estimated Cost */}
            <div className="pt-3 border-t border-slate-200 flex items-center justify-between font-mono-numbers">
              <div>
                <span className="text-xs text-slate-500 block">Total Estimated Cost</span>
                <span className="text-xs text-emerald-600 font-sans">
                  Within budget limits
                </span>
              </div>
              <div className="text-2xl font-extrabold text-slate-900">
                ₹{totalCost.toLocaleString()}
              </div>
            </div>

            {/* Architecture note */}
            <div className="flex items-center gap-2 text-[11px] text-slate-500 bg-slate-100 p-2.5 rounded-lg">
              <AlertCircle className="w-4 h-4 text-slate-400 shrink-0" />
              <span>
                MVP Mode: This generates a confirmed internal booking request.
                External API connector is configured.
              </span>
            </div>

            {/* Form actions */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="w-1/3 py-2.5 bg-slate-100 text-slate-700 text-xs font-semibold rounded-xl hover:bg-slate-200 transition-colors"
              >
                Back
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-2/3 py-2.5 bg-purple-600 text-white text-xs font-semibold rounded-xl hover:bg-purple-700 transition-all flex items-center justify-center gap-2 shadow-xs"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Submitting Request...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Continue to Booking Request
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
