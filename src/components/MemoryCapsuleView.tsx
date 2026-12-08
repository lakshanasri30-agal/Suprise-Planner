import React, { useState } from 'react';
import { Camera, Heart, MessageSquare, Plus, Sparkles, Image as ImageIcon } from 'lucide-react';
import { MemoryCapsule, MemoryPost } from '../types';

interface MemoryCapsuleViewProps {
  capsule?: MemoryCapsule;
  eventTitle: string;
  onAddPost: (post: Omit<MemoryPost, 'id' | 'timestamp'>) => void;
}

const SAMPLE_PHOTO_PRESETS = [
  'https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1527529482837-4698179dc6ce?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=600&q=80',
];

export const MemoryCapsuleView: React.FC<MemoryCapsuleViewProps> = ({
  capsule,
  eventTitle,
  onAddPost,
}) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [author, setAuthor] = useState('');
  const [content, setContent] = useState('');
  const [postType, setPostType] = useState<MemoryPost['type']>('message');
  const [selectedPhoto, setSelectedPhoto] = useState(SAMPLE_PHOTO_PRESETS[0]);

  const posts = capsule?.posts || [];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!author.trim() || !content.trim()) return;

    onAddPost({
      author,
      content,
      type: postType,
      photoUrl: postType === 'photo' ? selectedPhoto : undefined,
    });

    setAuthor('');
    setContent('');
    setShowAddForm(false);
  };

  return (
    <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-pink-600">
              Post-Event Keepsake
            </span>
            <span className="text-xs text-slate-500 font-mono-numbers">
              {posts.length} entries preserved
            </span>
          </div>
          <h3 className="text-xl font-bold text-slate-900 tracking-tight">
            Digital Memory Capsule
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            A permanent digital memory album for {eventTitle}.
          </p>
        </div>

        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl text-xs font-semibold hover:opacity-95 transition-all shadow-2xs shrink-0 active:scale-95"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Memory Entry
        </button>
      </div>

      {/* Add Memory Form */}
      {showAddForm && (
        <form onSubmit={handleSubmit} className="mb-6 p-4 rounded-xl bg-pink-50/50 border border-pink-200/80 text-xs space-y-3">
          <div className="font-semibold text-pink-900 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-pink-600" />
            Contribute to the Memory Capsule
          </div>

          <div className="flex gap-2">
            {(['message', 'photo', 'memory'] as const).map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setPostType(type)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold capitalize transition-colors ${
                  postType === type
                    ? 'bg-pink-600 text-white'
                    : 'bg-white text-slate-600 border border-slate-200'
                }`}
              >
                {type}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input
              type="text"
              placeholder="Your Name (e.g. Maya or Uncle Vikram)"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              className="bg-white border border-slate-200 p-2 rounded-lg"
              required
            />
          </div>

          <textarea
            placeholder="Share a heartfelt message, a memory, or write about their reaction when the lights came on!"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={3}
            className="w-full bg-white border border-slate-200 p-2 rounded-lg"
            required
          />

          {postType === 'photo' && (
            <div className="space-y-1.5">
              <span className="text-[11px] font-semibold text-slate-700 block">
                Select Keepsake Photo:
              </span>
              <div className="flex gap-2 overflow-x-auto pb-1">
                {SAMPLE_PHOTO_PRESETS.map((photo, i) => (
                  <img
                    key={i}
                    src={photo}
                    alt="Thumbnail"
                    onClick={() => setSelectedPhoto(photo)}
                    className={`w-16 h-12 rounded-lg object-cover cursor-pointer border-2 shrink-0 ${
                      selectedPhoto === photo ? 'border-pink-600 ring-2 ring-pink-500/20' : 'border-transparent opacity-70'
                    }`}
                  />
                ))}
              </div>
            </div>
          )}

          <div className="flex gap-2 pt-1">
            <button
              type="submit"
              className="px-4 py-2 bg-pink-600 text-white rounded-lg font-semibold hover:bg-pink-700"
            >
              Post to Capsule
            </button>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-lg"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Posts Grid */}
      {posts.length === 0 ? (
        <div className="text-center py-10 border border-dashed border-slate-200 rounded-xl">
          <Heart className="w-8 h-8 text-pink-300 mx-auto mb-2" />
          <p className="text-xs text-slate-500">
            No memories logged yet. Add wishes, funny moments, and reveal photos!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {posts.map((post) => (
            <div
              key={post.id}
              className="border border-slate-200/80 rounded-xl overflow-hidden bg-slate-50/30 flex flex-col justify-between"
            >
              {post.photoUrl && (
                <div className="relative h-44 overflow-hidden bg-slate-100">
                  <img
                    src={post.photoUrl}
                    alt="Memory"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              <div className="p-4 flex-1 flex flex-col justify-between">
                <p className="text-xs sm:text-sm text-slate-800 leading-relaxed italic mb-3">
                  "{post.content}"
                </p>

                <div className="flex items-center justify-between text-xs text-slate-400 border-t border-slate-100 pt-2 font-mono-numbers">
                  <span className="font-semibold text-slate-700 font-sans">
                    — {post.author}
                  </span>
                  <span>{post.timestamp}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
