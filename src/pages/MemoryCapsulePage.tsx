import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Sparkles, Heart } from 'lucide-react';
import { getActiveEvent, updateEvent } from '../services/storage';
import { MemoryPost, SurpriseEvent } from '../types';
import { MemoryCapsuleView } from '../components/MemoryCapsuleView';

export const MemoryCapsulePage: React.FC = () => {
  const [event, setEvent] = useState<SurpriseEvent | null>(null);

  useEffect(() => {
    setEvent(getActiveEvent());
  }, []);

  if (!event) return null;

  const handleAddPost = (post: Omit<MemoryPost, 'id' | 'timestamp'>) => {
    const newPost: MemoryPost = {
      ...post,
      id: `post_${Date.now()}`,
      timestamp: 'Just now',
    };
    const existingPosts = event.memoryCapsule?.posts || [];
    const updatedCapsule = {
      id: event.memoryCapsule?.id || `capsule_${Date.now()}`,
      eventId: event.id,
      title: event.memoryCapsule?.title || `${event.title} Memories`,
      date: event.questionnaire.date,
      posts: [newPost, ...existingPosts],
    };
    const updated = { ...event, memoryCapsule: updatedCapsule };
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
          Digital Memory Capsules
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Cherish the genuine smiles, reveal reactions, and handwritten wishes forever.
        </p>
      </div>

      <MemoryCapsuleView
        capsule={event.memoryCapsule}
        eventTitle={event.title}
        onAddPost={handleAddPost}
      />
    </div>
  );
};
