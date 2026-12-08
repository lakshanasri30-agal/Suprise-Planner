import React, { useState } from 'react';
import { Lock, Eye, EyeOff, Copy, Check, Share2, ShieldAlert } from 'lucide-react';
import { SurpriseEvent } from '../types';

interface SecretModeCardProps {
  event: SurpriseEvent;
  onToggleSecretMode?: (enabled: boolean) => void;
  onUpdateCoverStory?: (story: string) => void;
}

export const SecretModeCard: React.FC<SecretModeCardProps> = ({
  event,
  onToggleSecretMode,
  onUpdateCoverStory,
}) => {
  const [copiedStory, setCopiedStory] = useState(false);
  const [copiedInvite, setCopiedInvite] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [isEditingStory, setIsEditingStory] = useState(false);
  const [storyInput, setStoryInput] = useState(event.coverStory);

  const isSecret = event.isSecretModeEnabled;

  const handleCopyStory = () => {
    navigator.clipboard.writeText(event.coverStory);
    setCopiedStory(true);
    setTimeout(() => setCopiedStory(false), 2000);
  };

  const handleCopyInvite = () => {
    const inviteText = `🤫 YOU'RE PART OF A TOP-SECRET PLAN!
An unforgettable surprise celebration is in motion.

📅 Date: ${event.questionnaire.date}
⏰ Time: 06:15 PM sharp (Must arrive before the guest of honor!)
📍 Location: ${event.booking?.venueName || event.questionnaire.location.name}

⚠️ COVER STORY (If they ask you anything):
"${event.coverStory}"

🔒 RSVP & view your secret assigned task here:
${window.location.origin}/guest-rsvp/${event.secretCode || 'VIP'}`;

    navigator.clipboard.writeText(inviteText);
    setCopiedInvite(true);
    setTimeout(() => setCopiedInvite(false), 2000);
  };

  const handleSaveStory = () => {
    if (onUpdateCoverStory) {
      onUpdateCoverStory(storyInput);
    }
    setIsEditingStory(false);
  };

  return (
    <div className="rounded-2xl border border-purple-200/80 bg-white p-6 shadow-xs relative overflow-hidden">
      {/* Background glow accent */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-purple-100/60 rounded-full blur-2xl pointer-events-none -mr-10 -mt-10" />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center shrink-0">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-slate-900 tracking-tight">
                🔒 SECRET MODE
              </h3>
              <span
                className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                  isSecret
                    ? 'bg-purple-100 text-purple-800'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {isSecret ? 'Active' : 'Off'}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Shields the identity and reveal elements from guest view.
            </p>
          </div>
        </div>

        {/* Secret Mode Toggle Button */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => onToggleSecretMode && onToggleSecretMode(!isSecret)}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              isSecret
                ? 'bg-purple-600 text-white shadow-xs hover:bg-purple-700'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            {isSecret ? (
              <>
                <EyeOff className="w-3.5 h-3.5" />
                Enabled
              </>
            ) : (
              <>
                <Eye className="w-3.5 h-3.5" />
                Enable Secret Mode
              </>
            )}
          </button>
        </div>
      </div>

      {/* Cover Story Section */}
      <div className="mt-5 space-y-4">
        <div className="bg-gradient-to-r from-purple-50/70 via-pink-50/40 to-slate-50/60 rounded-xl p-4 border border-purple-100">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-purple-700 flex items-center gap-1.5">
              <ShieldAlert className="w-3.5 h-3.5 text-purple-600" />
              The Official Cover Story
            </span>
            <div className="flex items-center gap-2">
              {!isEditingStory ? (
                <button
                  onClick={() => setIsEditingStory(true)}
                  className="text-xs text-purple-600 hover:text-purple-800 font-medium"
                >
                  Edit
                </button>
              ) : (
                <button
                  onClick={handleSaveStory}
                  className="text-xs text-emerald-600 hover:text-emerald-800 font-medium"
                >
                  Save
                </button>
              )}
            </div>
          </div>

          {isEditingStory ? (
            <textarea
              value={storyInput}
              onChange={(e) => setStoryInput(e.target.value)}
              className="w-full text-xs text-slate-800 bg-white border border-purple-200 rounded-lg p-2.5 focus:outline-none focus:ring-2 focus:ring-purple-500"
              rows={3}
            />
          ) : (
            <p className="text-xs sm:text-sm text-slate-800 italic leading-relaxed">
              "{event.coverStory}"
            </p>
          )}

          <div className="mt-3 flex flex-wrap items-center gap-2 pt-2 border-t border-purple-100/60">
            <button
              onClick={handleCopyStory}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-purple-200 text-purple-700 rounded-lg text-xs font-medium hover:bg-purple-50 transition-colors shadow-2xs"
            >
              {copiedStory ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  Copied Cover Story!
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  Copy Cover Story
                </>
              )}
            </button>

            <button
              onClick={handleCopyInvite}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-purple-600 text-white rounded-lg text-xs font-medium hover:bg-purple-700 transition-colors shadow-2xs"
            >
              {copiedInvite ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  Invitation Copied!
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5" />
                  Copy Secret Invitation
                </>
              )}
            </button>

            <button
              onClick={() => setShowPreviewModal(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 text-slate-700 rounded-lg text-xs font-medium hover:bg-slate-50 transition-colors ml-auto"
            >
              <Eye className="w-3.5 h-3.5 text-slate-500" />
              Preview Guest View
            </button>
          </div>
        </div>
      </div>

      {/* Guest View Preview Modal */}
      {showPreviewModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 duration-200">
            <div className="text-center mb-6">
              <div className="w-12 h-12 rounded-2xl bg-purple-100 text-purple-700 mx-auto flex items-center justify-center mb-3">
                <span className="text-2xl">🤫</span>
              </div>
              <h3 className="text-xl font-extrabold text-slate-900">
                You're part of a secret plan
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                This is what guests see. The honoree's name is classified!
              </p>
            </div>

            <div className="space-y-3 bg-slate-50 rounded-xl p-4 text-xs text-slate-700 mb-6 border border-slate-200">
              <div className="flex justify-between border-b border-slate-200 pb-2">
                <span className="text-slate-500">Event Occasion:</span>
                <span className="font-semibold text-slate-900">
                  {event.questionnaire.celebration}
                </span>
              </div>
              <div className="flex justify-between border-b border-slate-200 pb-2">
                <span className="text-slate-500">Arrival Time:</span>
                <span className="font-semibold text-amber-700">06:15 PM sharp</span>
              </div>
              <div className="flex justify-between border-b border-slate-200 pb-2">
                <span className="text-slate-500">Target Reveal:</span>
                <span className="font-semibold text-purple-700">07:00 PM</span>
              </div>
              <div>
                <span className="text-slate-500 block mb-1">Cover Story Protocol:</span>
                <p className="italic text-slate-800 bg-white p-2.5 rounded-lg border border-slate-200">
                  "{event.coverStory}"
                </p>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setShowPreviewModal(false)}
                className="w-full py-2.5 bg-slate-900 text-white text-xs font-semibold rounded-xl hover:bg-slate-800 transition-colors"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
