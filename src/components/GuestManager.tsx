import React, { useState } from 'react';
import {
  Users,
  UserPlus,
  CheckCircle2,
  Clock,
  XCircle,
  CheckSquare,
  Square,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { Guest } from '../types';

interface GuestManagerProps {
  guests: Guest[];
  onAddGuest: (guest: Omit<Guest, 'id'>) => void;
  onUpdateGuestStatus: (id: string, status: Guest['status']) => void;
  onToggleTaskCompleted: (id: string) => void;
  onDeleteGuest: (id: string) => void;
}

const PRESET_SECRET_TASKS = [
  'Bring a childhood photo or memory keepsake.',
  'Arrive strictly by 06:15 PM so they do not see you.',
  'Help with fairy lights & table decor setup.',
  'Pick up the customized floral cake at 4:30 PM.',
  'Keep the surprise person distracted before arrival.',
  'Cue the celebratory audio playlist on entrance.',
  'Capture high-resolution video of the reveal moment.',
];

export const GuestManager: React.FC<GuestManagerProps> = ({
  guests,
  onAddGuest,
  onUpdateGuestStatus,
  onToggleTaskCompleted,
  onDeleteGuest,
}) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [task, setTask] = useState(PRESET_SECRET_TASKS[0]);

  const confirmedCount = guests.filter((g) => g.status === 'Confirmed').length;
  const pendingCount = guests.filter((g) => g.status === 'Pending').length;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    onAddGuest({
      name,
      contact: contact || 'Invited via link',
      status: 'Confirmed',
      task: task || 'Arrive by 06:15 PM and keep quiet',
      taskCompleted: false,
    });

    setName('');
    setContact('');
    setShowAddModal(false);
  };

  return (
    <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-purple-600">
              Stealth Network
            </span>
            <span className="text-xs text-slate-500 font-mono-numbers">
              ({confirmedCount} confirmed / {guests.length} total)
            </span>
          </div>
          <h3 className="text-xl font-bold text-slate-900 tracking-tight">
            Guest Management & Secret Tasks
          </h3>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-purple-600 text-white rounded-xl text-xs font-semibold hover:bg-purple-700 transition-colors shadow-2xs shrink-0 active:scale-95"
        >
          <UserPlus className="w-3.5 h-3.5" />
          Add Guest
        </button>
      </div>

      {/* Guest Table / List */}
      <div className="space-y-3">
        {guests.length === 0 ? (
          <div className="text-center py-8 border border-dashed border-slate-200 rounded-xl">
            <Users className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p className="text-xs text-slate-500">No guests added yet.</p>
          </div>
        ) : (
          guests.map((guest) => (
            <div
              key={guest.id}
              className="border border-slate-200/80 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-slate-300 bg-slate-50/40 transition-colors"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-slate-900">
                    {guest.name}
                  </span>
                  <span className="text-xs text-slate-400">· {guest.contact}</span>

                  <select
                    value={guest.status}
                    onChange={(e) =>
                      onUpdateGuestStatus(guest.id, e.target.value as Guest['status'])
                    }
                    className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border focus:outline-none ${
                      guest.status === 'Confirmed'
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : guest.status === 'Declined'
                        ? 'bg-rose-50 text-rose-800 border-rose-200'
                        : 'bg-amber-50 text-amber-800 border-amber-200'
                    }`}
                  >
                    <option value="Confirmed">Confirmed</option>
                    <option value="Pending">Pending</option>
                    <option value="Declined">Declined</option>
                  </select>
                </div>

                {/* Secret Task */}
                <div className="flex items-center gap-2 pt-1">
                  <button
                    onClick={() => onToggleTaskCompleted(guest.id)}
                    className="text-purple-600 hover:text-purple-800 transition-colors"
                    title={guest.taskCompleted ? 'Mark as incomplete' : 'Mark as completed'}
                  >
                    {guest.taskCompleted ? (
                      <CheckSquare className="w-4 h-4 text-emerald-600" />
                    ) : (
                      <Square className="w-4 h-4 text-slate-400" />
                    )}
                  </button>
                  <span
                    className={`text-xs ${
                      guest.taskCompleted
                        ? 'line-through text-slate-400'
                        : 'text-slate-700 font-medium'
                    }`}
                  >
                    <span className="text-purple-700 font-semibold">Assigned Task: </span>
                    {guest.task}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 sm:self-center ml-auto">
                <button
                  onClick={() => onDeleteGuest(guest.id)}
                  className="text-slate-400 hover:text-rose-600 p-1 rounded transition-colors"
                  title="Remove Guest"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add Guest Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95">
            <h4 className="text-lg font-bold text-slate-900 mb-1">
              Add Secret Guest
            </h4>
            <p className="text-xs text-slate-500 mb-4">
              Guests will receive the secret cover story and assigned responsibility.
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Guest Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Uncle Vikram"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Phone Number or Email
                </label>
                <input
                  type="text"
                  placeholder="+91 98201 12345 or email@example.com"
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-semibold text-slate-700">
                    Assigned Secret Task
                  </label>
                  <span className="text-[10px] text-purple-600 font-semibold flex items-center gap-1">
                    <Sparkles className="w-3 h-3" />
                    AI Suggested
                  </span>
                </div>
                <select
                  value={task}
                  onChange={(e) => setTask(e.target.value)}
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-purple-500 text-slate-800"
                >
                  {PRESET_SECRET_TASKS.map((t, idx) => (
                    <option key={idx} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="w-1/2 py-2.5 bg-slate-100 text-slate-700 text-xs font-semibold rounded-xl hover:bg-slate-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="w-1/2 py-2.5 bg-purple-600 text-white text-xs font-semibold rounded-xl hover:bg-purple-700 transition-colors shadow-xs"
                >
                  Add Guest
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
