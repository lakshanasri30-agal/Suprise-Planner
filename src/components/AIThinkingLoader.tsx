import React, { useEffect, useState } from 'react';
import { Sparkles, CheckCircle2 } from 'lucide-react';

const THINKING_STEPS = [
  'Understanding their personality & loves...',
  'Calculating the best use of your budget...',
  'Curating 3 personalized surprise concepts...',
  'Finding the right experience & nearby options...',
  'Synthesizing your secret cover story & timeline...',
];

interface AIThinkingLoaderProps {
  onComplete?: () => void;
  targetDurationMs?: number;
}

export const AIThinkingLoader: React.FC<AIThinkingLoaderProps> = ({
  onComplete,
  targetDurationMs = 3500,
}) => {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);

  useEffect(() => {
    const stepInterval = targetDurationMs / THINKING_STEPS.length;
    const interval = setInterval(() => {
      setCurrentStepIndex((prev) => {
        if (prev < THINKING_STEPS.length - 1) {
          return prev + 1;
        }
        clearInterval(interval);
        if (onComplete) {
          setTimeout(onComplete, 400);
        }
        return prev;
      });
    }, stepInterval);

    return () => clearInterval(interval);
  }, [targetDurationMs, onComplete]);

  const progressPercent = Math.min(
    100,
    Math.round(((currentStepIndex + 1) / THINKING_STEPS.length) * 100)
  );

  return (
    <div className="flex flex-col items-center justify-center p-8 text-center max-w-lg mx-auto">
      {/* Icon with glowing pulse */}
      <div className="relative mb-6">
        <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-purple-600 via-pink-500 to-amber-400 p-[2px] shadow-xl shadow-purple-500/20 animate-pulse">
          <div className="w-full h-full bg-white rounded-2xl flex items-center justify-center">
            <Sparkles className="w-9 h-9 text-purple-600 animate-spin" style={{ animationDuration: '6s' }} />
          </div>
        </div>
      </div>

      <h3 className="text-xl font-bold text-slate-900 tracking-tight mb-2">
        Gemini AI is crafting your surprise
      </h3>
      <p className="text-sm text-slate-500 mb-8 max-w-sm">
        Analyzing preferences, budget optimization, and location intelligence.
      </p>

      {/* Steps indicator */}
      <div className="w-full space-y-3 mb-8 text-left bg-slate-50/80 border border-slate-200/80 rounded-2xl p-5 shadow-xs">
        {THINKING_STEPS.map((step, idx) => {
          const isDone = idx < currentStepIndex;
          const isCurrent = idx === currentStepIndex;
          return (
            <div
              key={step}
              className={`flex items-center gap-3 transition-opacity duration-300 ${
                isDone ? 'text-slate-800' : isCurrent ? 'text-purple-700 font-medium' : 'text-slate-400 opacity-60'
              }`}
            >
              <div className="w-5 h-5 flex items-center justify-center shrink-0">
                {isDone ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                ) : isCurrent ? (
                  <div className="w-3.5 h-3.5 rounded-full border-2 border-purple-600 border-t-transparent animate-spin" />
                ) : (
                  <div className="w-2 h-2 rounded-full bg-slate-300" />
                )}
              </div>
              <span className="text-xs sm:text-sm">{step}</span>
            </div>
          );
        })}
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-purple-600 via-pink-500 to-amber-500 transition-all duration-300 rounded-full"
          style={{ width: `${progressPercent}%` }}
        />
      </div>
      <span className="text-xs font-mono-numbers text-slate-400 mt-2">
        {progressPercent}% Complete
      </span>
    </div>
  );
};
