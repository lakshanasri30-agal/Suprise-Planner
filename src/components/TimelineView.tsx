import React, { useState } from 'react';
import {
  Clock,
  CheckCircle2,
  Circle,
  Plus,
  Sparkles,
  Calendar,
} from 'lucide-react';
import { TimelineItem } from '../types';

interface TimelineViewProps {
  timeline: TimelineItem[];
  onToggleComplete: (id: string) => void;
  onAddStep?: (step: Omit<TimelineItem, 'id' | 'isCompleted'>) => void;
}

export const TimelineView: React.FC<TimelineViewProps> = ({
  timeline,
  onToggleComplete,
  onAddStep,
}) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [time, setTime] = useState('06:00 PM');
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');

  const completedCount = timeline.filter((t) => t.isCompleted).length;
  const progressPercent =
    timeline.length > 0
      ? Math.round((completedCount / timeline.length) * 100)
      : 0;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    if (onAddStep) {
      onAddStep({
        time,
        title,
        description: desc || 'Custom task step',
      });
    }

    setTitle('');
    setDesc('');
    setShowAddForm(false);
  };

  return (
    <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-purple-600">
              Stealth Operation
            </span>
            <span className="text-xs text-slate-500 font-mono-numbers">
              {completedCount} of {timeline.length} completed ({progressPercent}%)
            </span>
          </div>
          <h3 className="text-xl font-bold text-slate-900 tracking-tight">
            Event Master Timeline
          </h3>
        </div>

        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 text-slate-700 hover:bg-slate-200 rounded-xl text-xs font-semibold transition-colors shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Milestone
        </button>
      </div>

      {/* Progress line */}
      <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden mb-6">
        <div
          className="bg-purple-600 h-full rounded-full transition-all duration-300"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Add milestone form */}
      {showAddForm && (
        <form onSubmit={handleAdd} className="mb-6 p-4 bg-purple-50/60 border border-purple-100 rounded-xl text-xs space-y-3">
          <div className="font-semibold text-purple-900 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            Add New Timeline Event
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <input
              type="text"
              placeholder="Time (e.g. 05:45 PM)"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="bg-white border border-slate-200 p-2 rounded-lg"
              required
            />
            <input
              type="text"
              placeholder="Milestone Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="bg-white border border-slate-200 p-2 rounded-lg sm:col-span-2"
              required
            />
          </div>
          <input
            type="text"
            placeholder="Assignee or details note (e.g. Host handles)"
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            className="w-full bg-white border border-slate-200 p-2 rounded-lg"
          />
          <div className="flex gap-2">
            <button
              type="submit"
              className="px-4 py-1.5 bg-purple-600 text-white rounded-lg font-semibold hover:bg-purple-700"
            >
              Add Step
            </button>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-4 py-1.5 bg-white border border-slate-200 text-slate-700 rounded-lg"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Vertical Interactive Timeline */}
      <div className="relative pl-6 sm:pl-8 space-y-6 before:absolute before:left-3 sm:before:left-4 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
        {timeline.map((item) => {
          const isReveal =
            item.title.toLowerCase().includes('reveal') ||
            item.title.includes('🎉');

          return (
            <div key={item.id} className="relative group">
              {/* Dot icon */}
              <button
                onClick={() => onToggleComplete(item.id)}
                className={`absolute -left-6 sm:-left-8 top-0.5 w-6 h-6 rounded-full flex items-center justify-center transition-all bg-white ${
                  item.isCompleted
                    ? 'text-emerald-600 ring-2 ring-emerald-500'
                    : isReveal
                    ? 'text-amber-500 ring-2 ring-amber-400 animate-pulse'
                    : 'text-slate-300 ring-2 ring-slate-200 hover:ring-purple-400'
                }`}
              >
                {item.isCompleted ? (
                  <CheckCircle2 className="w-5 h-5 fill-emerald-100" />
                ) : (
                  <Circle className="w-3.5 h-3.5" />
                )}
              </button>

              <div
                onClick={() => onToggleComplete(item.id)}
                className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                  item.isCompleted
                    ? 'bg-slate-50 border-slate-200 opacity-70'
                    : isReveal
                    ? 'bg-gradient-to-r from-purple-50 via-pink-50 to-amber-50 border-purple-200 shadow-2xs'
                    : 'bg-white border-slate-200 hover:border-purple-200'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-numbers text-xs font-bold text-purple-700">
                    {item.time}
                  </span>
                  {item.assignee && (
                    <span className="text-[10px] text-slate-400 bg-slate-100 px-2 py-0.5 rounded">
                      {item.assignee}
                    </span>
                  )}
                </div>

                <div className="mt-1">
                  <h4
                    className={`text-sm font-bold ${
                      item.isCompleted
                        ? 'line-through text-slate-500'
                        : 'text-slate-900'
                    }`}
                  >
                    {item.title}
                  </h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {item.description}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
