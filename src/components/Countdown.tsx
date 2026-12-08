import React, { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import { Sparkles, Calendar, Clock } from 'lucide-react';

interface CountdownProps {
  targetDate: string; // YYYY-MM-DD
  title?: string;
  onReveal?: () => void;
}

interface TimeRemaining {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isToday: boolean;
  isPast: boolean;
}

export const Countdown: React.FC<CountdownProps> = ({ targetDate, title }) => {
  const [time, setTime] = useState<TimeRemaining>({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    isToday: false,
    isPast: false,
  });

  useEffect(() => {
    function calculateTime(): TimeRemaining {
      const now = new Date();
      const target = new Date(`${targetDate}T19:00:00`); // Default 7:00 PM evening surprise
      const diffMs = target.getTime() - now.getTime();

      // Check if same calendar day
      const isSameDay =
        now.getFullYear() === target.getFullYear() &&
        now.getMonth() === target.getMonth() &&
        now.getDate() === target.getDate();

      if (isSameDay) {
        return { days: 0, hours: 0, minutes: 0, seconds: 0, isToday: true, isPast: false };
      }

      if (diffMs < 0) {
        return { days: 0, hours: 0, minutes: 0, seconds: 0, isToday: false, isPast: true };
      }

      const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diffMs / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diffMs / (1000 * 60)) % 60);
      const seconds = Math.floor((diffMs / 1000) % 60);

      return { days, hours, minutes, seconds, isToday: false, isPast: false };
    }

    setTime(calculateTime());
    const interval = setInterval(() => {
      setTime(calculateTime());
    }, 1000);

    return () => clearInterval(interval);
  }, [targetDate]);

  const triggerCelebration = () => {
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#7C3AED', '#F472B6', '#FF7A59', '#10B981'],
    });
  };

  if (time.isToday) {
    return (
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-purple-700 via-pink-600 to-amber-500 p-6 text-white shadow-lg">
        <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-center sm:text-left">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-pink-200">
              <Sparkles className="w-4 h-4 text-amber-300" />
              Event Status
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight mt-1">
              IT'S TODAY! 🎉
            </h2>
            <p className="text-sm text-pink-100 mt-1">
              The secret mission unfolds tonight. Double-check your timeline!
            </p>
          </div>
          <button
            onClick={triggerCelebration}
            className="px-5 py-2.5 bg-white text-purple-900 font-semibold text-sm rounded-xl shadow-md hover:bg-pink-50 transition-all active:scale-95 shrink-0"
          >
            Launch Confetti 🎊
          </button>
        </div>
      </div>
    );
  }

  if (time.isPast) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex items-center justify-between">
        <div>
          <span className="text-xs font-medium text-slate-500">Event Completed</span>
          <h4 className="text-base font-semibold text-slate-900">{title || 'Surprise Event'}</h4>
        </div>
        <span className="text-xs text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full font-medium">
          Revealed
        </span>
      </div>
    );
  }

  const pad = (n: number) => String(n).padStart(2, '0');

  return (
    <div className="rounded-2xl border border-purple-100 bg-gradient-to-br from-purple-50/70 via-white to-pink-50/50 p-6 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-purple-600 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" />
            Countdown
          </span>
          <h3 className="text-lg font-bold text-slate-900 mt-0.5">
            Until the surprise
          </h3>
        </div>
        <div className="text-xs text-slate-500 flex items-center gap-1.5 font-medium">
          <Calendar className="w-3.5 h-3.5 text-slate-400" />
          <span>{new Date(targetDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
        </div>
      </div>

      {/* Digits Display */}
      <div className="grid grid-cols-4 gap-2 sm:gap-3 text-center">
        <div className="bg-white border border-purple-100/80 rounded-xl p-3 shadow-xs">
          <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-mono-numbers">
            {pad(time.days)}
          </div>
          <div className="text-[10px] sm:text-xs font-medium text-slate-500 uppercase tracking-wider mt-1">
            Days
          </div>
        </div>

        <div className="bg-white border border-purple-100/80 rounded-xl p-3 shadow-xs">
          <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-mono-numbers">
            {pad(time.hours)}
          </div>
          <div className="text-[10px] sm:text-xs font-medium text-slate-500 uppercase tracking-wider mt-1">
            Hours
          </div>
        </div>

        <div className="bg-white border border-purple-100/80 rounded-xl p-3 shadow-xs">
          <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-mono-numbers">
            {pad(time.minutes)}
          </div>
          <div className="text-[10px] sm:text-xs font-medium text-slate-500 uppercase tracking-wider mt-1">
            Minutes
          </div>
        </div>

        <div className="bg-white border border-purple-100/80 rounded-xl p-3 shadow-xs">
          <div className="text-2xl sm:text-3xl font-extrabold text-purple-600 font-mono-numbers">
            {pad(time.seconds)}
          </div>
          <div className="text-[10px] sm:text-xs font-medium text-slate-500 uppercase tracking-wider mt-1">
            Seconds
          </div>
        </div>
      </div>
    </div>
  );
};
