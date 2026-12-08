import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getActiveEvent, updateEvent } from '../services/storage';
import { Guest, SurpriseEvent } from '../types';
import { GuestManager } from '../components/GuestManager';
import { ArrowLeft } from 'lucide-react';

export const GuestsPage: React.FC = () => {
  const [event, setEvent] = useState<SurpriseEvent | null>(null);

  useEffect(() => {
    setEvent(getActiveEvent());
  }, []);

  if (!event) return null;

  const handleAddGuest = (guestData: Omit<Guest, 'id'>) => {
    const newGuest: Guest = {
      ...guestData,
      id: `guest_${Date.now()}`,
    };
    const updated = { ...event, guests: [...event.guests, newGuest] };
    updateEvent(updated);
    setEvent(updated);
  };

  const handleUpdateGuestStatus = (id: string, status: Guest['status']) => {
    const updatedGuests = event.guests.map((g) =>
      g.id === id ? { ...g, status } : g
    );
    const updated = { ...event, guests: updatedGuests };
    updateEvent(updated);
    setEvent(updated);
  };

  const handleToggleGuestTask = (id: string) => {
    const updatedGuests = event.guests.map((g) =>
      g.id === id ? { ...g, taskCompleted: !g.taskCompleted } : g
    );
    const updated = { ...event, guests: updatedGuests };
    updateEvent(updated);
    setEvent(updated);
  };

  const handleDeleteGuest = (id: string) => {
    const updatedGuests = event.guests.filter((g) => g.id !== id);
    const updated = { ...event, guests: updatedGuests };
    updateEvent(updated);
    setEvent(updated);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-16">
      <div>
        <Link
          to={`/event/${event.id}`}
          className="text-xs text-slate-500 hover:text-slate-800 flex items-center gap-1.5 font-medium mb-1"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Event Dashboard / {event.title}</span>
        </Link>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight font-display">
          Guest Roster & Secret Tasks
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Coordinate who brings what, timing constraints, and covert check-ins.
        </p>
      </div>

      <GuestManager
        guests={event.guests}
        onAddGuest={handleAddGuest}
        onUpdateGuestStatus={handleUpdateGuestStatus}
        onToggleTaskCompleted={handleToggleGuestTask}
        onDeleteGuest={handleDeleteGuest}
      />
    </div>
  );
};
