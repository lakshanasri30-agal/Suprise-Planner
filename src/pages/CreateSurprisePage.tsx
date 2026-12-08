import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Sparkles,
  MapPin,
  Calendar,
  Users,
  Coins,
  Check,
  Compass,
  AlertCircle,
  Plus,
} from 'lucide-react';
import {
  CelebrationType,
  QuestionnaireData,
  RelationshipType,
  SurpriseEvent,
} from '../types';
import {
  POPULAR_CITIES,
  requestBrowserLocation,
  resolveLocationCoordinates,
} from '../services/location';
import { generateSurprisePlan } from '../services/api';
import { getCurrentUser, saveEvent, setActiveEventId } from '../services/storage';
import { AIThinkingLoader } from '../components/AIThinkingLoader';

const RELATIONSHIP_OPTIONS: { label: RelationshipType; emoji: string }[] = [
  { label: 'Partner', emoji: '❤️' },
  { label: 'Mom', emoji: '👩' },
  { label: 'Dad', emoji: '👨' },
  { label: 'Friend', emoji: '🧑' },
  { label: 'Sibling', emoji: '👧' },
  { label: 'Colleague', emoji: '💼' },
  { label: 'Other', emoji: '🎉' },
];

const CELEBRATION_OPTIONS: CelebrationType[] = [
  'Birthday',
  'Anniversary',
  'Proposal',
  'Farewell',
  'Achievement',
  'Graduation',
  'Just Because',
  'Other',
];

const PRESET_LOVES = [
  'Food',
  'Travel',
  'Music',
  'Movies',
  'Sports',
  'Books',
  'Nature',
  'Photography',
  'Shopping',
  'Gaming',
  'Family',
  'Art',
];

const BUDGET_PRESETS = [5000, 10000, 15000, 20000, 30000, 50000];

export const CreateSurprisePage: React.FC = () => {
  const navigate = useNavigate();
  const user = getCurrentUser();

  // Step 1 to 8 + Step 9 (Budget) + Step 10 (AI Generation)
  const [currentStep, setCurrentStep] = useState(1);
  const totalQuestions = 8; // Plus budget step as step 9

  // Form states
  const [relationship, setRelationship] = useState<RelationshipType>('Partner');
  const [celebration, setCelebration] = useState<CelebrationType>('Birthday');
  const [about, setAbout] = useState('');
  const [loves, setLoves] = useState<string[]>(['Food', 'Music']);
  const [customLoveInput, setCustomLoveInput] = useState('');
  const [avoid, setAvoid] = useState('');
  const [guestCount, setGuestCount] = useState(6);

  // Date picker (default: 2 weeks from now)
  const defaultDate = new Date();
  defaultDate.setDate(defaultDate.getDate() + 14);
  const [date, setDate] = useState(defaultDate.toISOString().split('T')[0]);

  // Location
  const [locationName, setLocationName] = useState('Mumbai, Maharashtra');
  const [locCoordinates, setLocCoordinates] = useState<{ lat: number; lng: number; isGeo?: boolean }>({
    lat: 19.076,
    lng: 72.8777,
    isGeo: false,
  });
  const [isLocating, setIsLocating] = useState(false);
  const [locationFeedback, setLocationFeedback] = useState<string | null>(null);

  // Budget
  const [selectedBudget, setSelectedBudget] = useState(15000);
  const [isCustomBudget, setIsCustomBudget] = useState(false);
  const [customBudgetVal, setCustomBudgetVal] = useState(15000);

  // Loading state
  const [isGenerating, setIsGenerating] = useState(false);

  const toggleLove = (item: string) => {
    setLoves((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  };

  const addCustomLove = () => {
    if (customLoveInput.trim() && !loves.includes(customLoveInput.trim())) {
      setLoves([...loves, customLoveInput.trim()]);
      setCustomLoveInput('');
    }
  };

  const handleBrowserLocationRequest = async () => {
    setIsLocating(true);
    setLocationFeedback(null);
    try {
      const geo = await requestBrowserLocation();
      if (geo) {
        setLocationName(geo.name);
        setLocCoordinates({ lat: geo.lat, lng: geo.lng, isGeo: true });
        setLocationFeedback(`Detected: ${geo.name}`);
      } else {
        setLocationFeedback('Location access was denied or timed out. Please choose or enter your city below.');
      }
    } catch {
      setLocationFeedback('Could not fetch GPS. Please select your city manually.');
    } finally {
      setIsLocating(false);
    }
  };

  const handleCitySelect = (cityName: string) => {
    const coords = resolveLocationCoordinates(cityName);
    setLocationName(cityName);
    setLocCoordinates(coords);
    setLocationFeedback(null);
  };

  const handleNext = () => {
    if (currentStep < 9) {
      setCurrentStep(currentStep + 1);
    } else {
      triggerAIGeneration();
    }
  };

  const handlePrev = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    } else {
      navigate('/dashboard');
    }
  };

  const triggerAIGeneration = async () => {
    setIsGenerating(true);

    const finalBudget = isCustomBudget ? Number(customBudgetVal) || 15000 : selectedBudget;

    const questionnaireData: QuestionnaireData = {
      relationship,
      celebration,
      about: about || `Warm and loving ${relationship} who loves ${loves.join(', ')}.`,
      loves: loves.length > 0 ? loves : ['Food', 'Family'],
      avoid: avoid || 'Avoid chaotic and overly loud spaces.',
      guestCount: Math.max(1, Number(guestCount) || 1),
      date,
      location: {
        name: locationName,
        lat: locCoordinates.lat,
        lng: locCoordinates.lng,
        isGeo: locCoordinates.isGeo,
      },
      budget: finalBudget,
    };

    try {
      const aiResponse = await generateSurprisePlan(questionnaireData);

      const newEvent: SurpriseEvent = {
        id: `event_${Date.now()}`,
        userId: user?.id || 'demo_user',
        title: `${relationship}'s ${celebration} Surprise`,
        createdAt: new Date().toISOString(),
        status: 'planning',
        questionnaire: questionnaireData,
        aiBudgetPlan: aiResponse.budgetPlan,
        generatedPlans: aiResponse.surprisePlans,
        selectedPlanId: aiResponse.surprisePlans[0]?.id || 'plan-1',
        selectedVenue: aiResponse.recommendations?.[0] || undefined,
        selectedAddOns: (aiResponse.recommendations?.slice(2, 3) || []).filter(Boolean),
        recommendations: aiResponse.recommendations,
        coverStory: aiResponse.coverStory,
        isSecretModeEnabled: true,
        secretCode: `SECRET-${Date.now().toString(36).toUpperCase()}`,
        booking: {
          id: `book_${Date.now()}`,
          eventId: `event_${Date.now()}`,
          status: 'Draft',
          venueName: aiResponse.recommendations[0]?.name || 'Cozy Venue',
          date,
          time: '06:30 PM',
          guestCount: questionnaireData.guestCount,
          estimatedCost: Math.round(finalBudget * 0.9),
          selectedAddOns: [],
          notes: 'Covert arrival requested.',
          createdAt: new Date().toISOString(),
        },
        guests: aiResponse.guestTasks.map((t, idx) => ({
          id: `guest_${idx + 1}`,
          name: t.defaultAssignee || `Guest ${idx + 1}`,
          contact: 'Pending invite',
          status: idx === 0 ? 'Confirmed' : 'Pending',
          task: t.task,
          taskCompleted: false,
        })),
        timeline: aiResponse.timeline,
        memoryCapsule: {
          id: `mem_${Date.now()}`,
          eventId: `event_${Date.now()}`,
          title: `${relationship}'s Keepsake Gallery`,
          date,
          posts: [],
        },
      };

      saveEvent(newEvent);
      setActiveEventId(newEvent.id);
      navigate(`/event/${newEvent.id}/plans`);
    } catch (err) {
      console.error('Error generating event plans:', err);
      setIsGenerating(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto py-6 px-4 pb-20">
      {/* Progress Header */}
      {!isGenerating && (
        <div className="mb-8">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 mb-2">
            <button
              onClick={handlePrev}
              className="flex items-center gap-1 text-slate-600 hover:text-slate-900 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>
            <span className="font-mono-numbers">
              {currentStep <= 8 ? `Question ${currentStep} of ${totalQuestions}` : 'Final Step: Budget'}
            </span>
          </div>

          <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
            <div
              className="bg-gradient-to-r from-purple-600 via-pink-500 to-amber-500 h-full rounded-full transition-all duration-300"
              style={{
                width: `${Math.round((currentStep / 9) * 100)}%`,
              }}
            />
          </div>
        </div>
      )}

      {/* Main Container */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-8 shadow-xs">
        {isGenerating ? (
          <AIThinkingLoader />
        ) : (
          <div className="space-y-6">
            {/* QUESTION 1: WHO */}
            {currentStep === 1 && (
              <div className="space-y-4">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-purple-600">
                    Step 1
                  </span>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight mt-1">
                    Who are you surprising?
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Select the person you're planning this celebration for.
                  </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
                  {RELATIONSHIP_OPTIONS.map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => setRelationship(item.label)}
                      className={`p-4 rounded-xl border text-left flex items-center gap-3 transition-all ${
                        relationship === item.label
                          ? 'border-purple-600 bg-purple-50/70 ring-1 ring-purple-600/30 font-bold text-purple-900 shadow-2xs'
                          : 'border-slate-200 bg-white hover:border-slate-300 text-slate-800'
                      }`}
                    >
                      <span className="text-2xl">{item.emoji}</span>
                      <span className="text-sm font-semibold">{item.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* QUESTION 2: CELEBRATION */}
            {currentStep === 2 && (
              <div className="space-y-4">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-purple-600">
                    Step 2
                  </span>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight mt-1">
                    What are you celebrating?
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Every milestone calls for a distinct emotional ambiance.
                  </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2">
                  {CELEBRATION_OPTIONS.map((celeb) => (
                    <button
                      key={celeb}
                      type="button"
                      onClick={() => setCelebration(celeb)}
                      className={`p-3 rounded-xl border text-center text-xs font-semibold transition-all ${
                        celebration === celeb
                          ? 'border-purple-600 bg-purple-600 text-white shadow-2xs'
                          : 'border-slate-200 bg-white hover:border-slate-300 text-slate-800'
                      }`}
                    >
                      {celeb}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* QUESTION 3: ABOUT THEM */}
            {currentStep === 3 && (
              <div className="space-y-4">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-purple-600">
                    Step 3
                  </span>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight mt-1">
                    Tell us about them.
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    What makes their eyes light up? Their quirkiness, humor, and heart?
                  </p>
                </div>

                <textarea
                  rows={4}
                  value={about}
                  onChange={(e) => setAbout(e.target.value)}
                  placeholder="Tell us about their personality, hobbies, favourite things, interests and what makes them happy."
                  className="w-full text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl p-3.5 focus:outline-none focus:ring-2 focus:ring-purple-600 text-slate-900 focus:bg-white"
                />
              </div>
            )}

            {/* QUESTION 4: WHAT THEY LOVE */}
            {currentStep === 4 && (
              <div className="space-y-4">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-purple-600">
                    Step 4
                  </span>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight mt-1">
                    What do they love?
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Pick all passions that define their favorite memories.
                  </p>
                </div>

                <div className="flex flex-wrap gap-2 pt-2">
                  {PRESET_LOVES.map((love) => {
                    const isSelected = loves.includes(love);
                    return (
                      <button
                        key={love}
                        type="button"
                        onClick={() => toggleLove(love)}
                        className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${
                          isSelected
                            ? 'bg-purple-600 text-white shadow-2xs'
                            : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                        }`}
                      >
                        {isSelected && <Check className="w-3.5 h-3.5" />}
                        {love}
                      </button>
                    );
                  })}
                </div>

                {/* Custom love tag input */}
                <div className="flex gap-2 pt-2">
                  <input
                    type="text"
                    placeholder="Add custom passion (e.g. Vintage vinyls, Potterhead)"
                    value={customLoveInput}
                    onChange={(e) => setCustomLoveInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addCustomLove())}
                    className="flex-1 text-xs bg-slate-50 border border-slate-200 rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-purple-600"
                  />
                  <button
                    type="button"
                    onClick={addCustomLove}
                    className="px-3.5 py-2 bg-slate-100 text-slate-800 rounded-xl text-xs font-semibold hover:bg-slate-200"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* QUESTION 5: WHAT TO AVOID */}
            {currentStep === 5 && (
              <div className="space-y-4">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-purple-600">
                    Step 5
                  </span>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight mt-1">
                    What should we avoid?
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Pet peeves, phobias, sensory dislikes, or dietary boundaries.
                  </p>
                </div>

                <textarea
                  rows={3}
                  value={avoid}
                  onChange={(e) => setAvoid(e.target.value)}
                  placeholder="They don't like crowds or loud music, or they dislike public pranks."
                  className="w-full text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl p-3.5 focus:outline-none focus:ring-2 focus:ring-purple-600 text-slate-900 focus:bg-white"
                />
              </div>
            )}

            {/* QUESTION 6: GUEST COUNT */}
            {currentStep === 6 && (
              <div className="space-y-4">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-purple-600">
                    Step 6
                  </span>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight mt-1">
                    How many people are coming?
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Including yourself and any accomplices.
                  </p>
                </div>

                <div className="flex items-center gap-4 py-4">
                  <button
                    type="button"
                    onClick={() => setGuestCount(Math.max(1, guestCount - 1))}
                    className="w-12 h-12 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-lg flex items-center justify-center transition-colors"
                  >
                    -
                  </button>
                  <div className="text-center font-mono-numbers">
                    <span className="text-4xl font-extrabold text-slate-900">
                      {guestCount}
                    </span>
                    <span className="text-xs text-slate-500 block uppercase font-sans mt-1">
                      {guestCount === 1 ? 'Just 1 (Intimate 1-on-1)' : 'Total Guests'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setGuestCount(guestCount + 1)}
                    className="w-12 h-12 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-lg flex items-center justify-center transition-colors"
                  >
                    +
                  </button>
                </div>

                <div className="flex flex-wrap gap-2">
                  {[2, 4, 8, 12, 16, 25].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setGuestCount(num)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                        guestCount === num
                          ? 'border-purple-600 bg-purple-50 text-purple-700'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {num} guests
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* QUESTION 7: DATE PICKER */}
            {currentStep === 7 && (
              <div className="space-y-4">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-purple-600">
                    Step 7
                  </span>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight mt-1">
                    When is the surprise?
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Target date for the reveal operation.
                  </p>
                </div>

                <div className="pt-2">
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full text-sm bg-slate-50 border border-slate-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-purple-600 font-semibold text-slate-800"
                  />
                </div>
              </div>
            )}

            {/* QUESTION 8: LOCATION */}
            {currentStep === 8 && (
              <div className="space-y-4">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-purple-600">
                    Step 8
                  </span>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight mt-1">
                    Where should we plan it?
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    We'll find venues and services within short driving distance.
                  </p>
                </div>

                {/* Geolocation Button */}
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={handleBrowserLocationRequest}
                    disabled={isLocating}
                    className="w-full py-3 px-4 bg-purple-50 border border-purple-200 rounded-xl text-xs sm:text-sm font-semibold text-purple-800 hover:bg-purple-100/80 transition-colors flex items-center justify-center gap-2"
                  >
                    <Compass className={`w-4 h-4 text-purple-600 ${isLocating ? 'animate-spin' : ''}`} />
                    <span>{isLocating ? 'Detecting coordinates...' : 'Use my current location'}</span>
                  </button>
                </div>

                {locationFeedback && (
                  <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                    {locationFeedback}
                  </p>
                )}

                {/* Or select city */}
                <div className="space-y-2 pt-2">
                  <label className="text-xs font-semibold text-slate-700 block">
                    Or select / type city manually:
                  </label>
                  <input
                    type="text"
                    placeholder="Enter city or neighborhood (e.g. Bandra, Mumbai or Indiranagar, Bengaluru)"
                    value={locationName}
                    onChange={(e) => handleCitySelect(e.target.value)}
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-purple-600 text-slate-900"
                  />
                </div>

                {/* Popular presets */}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {POPULAR_CITIES.slice(0, 6).map((city) => (
                    <button
                      key={city.name}
                      type="button"
                      onClick={() => handleCitySelect(city.name)}
                      className={`text-[11px] px-2.5 py-1 rounded-lg border transition-colors ${
                        locationName === city.name
                          ? 'bg-purple-600 text-white border-purple-600'
                          : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {city.name.split(',')[0]}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* STEP 9: BUDGET */}
            {currentStep === 9 && (
              <div className="space-y-4">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-purple-600">
                    Budget Allocation
                  </span>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight mt-1">
                    What's your total budget?
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Our AI budget engine will smartly distribute this across venue, food, cake, decor, and gifts.
                  </p>
                </div>

                {/* Preset budget cards */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
                  {BUDGET_PRESETS.map((amount) => {
                    const isSelected = !isCustomBudget && selectedBudget === amount;
                    return (
                      <button
                        key={amount}
                        type="button"
                        onClick={() => {
                          setSelectedBudget(amount);
                          setIsCustomBudget(false);
                        }}
                        className={`p-4 rounded-xl border text-center transition-all ${
                          isSelected
                            ? 'border-purple-600 bg-purple-50 text-purple-900 font-bold ring-1 ring-purple-600/30 shadow-2xs'
                            : 'border-slate-200 bg-white hover:border-slate-300 text-slate-800'
                        }`}
                      >
                        <span className="text-lg font-extrabold font-mono-numbers block">
                          ₹{amount.toLocaleString()}
                        </span>
                        <span className="text-[10px] text-slate-400 uppercase font-sans">
                          {amount <= 10000 ? 'Cozy / Intimate' : amount <= 20000 ? 'Standard Delight' : 'Grand Luxury'}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Custom budget option */}
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => setIsCustomBudget(!isCustomBudget)}
                    className="text-xs font-semibold text-purple-600 hover:text-purple-800"
                  >
                    {isCustomBudget ? 'Choose from presets' : '+ Enter Custom Budget'}
                  </button>

                  {isCustomBudget && (
                    <div className="mt-2 flex items-center gap-2">
                      <span className="text-sm font-bold text-slate-700">₹</span>
                      <input
                        type="number"
                        min={1000}
                        step={500}
                        value={customBudgetVal}
                        onChange={(e) => setCustomBudgetVal(Number(e.target.value))}
                        className="flex-1 text-sm bg-slate-50 border border-slate-200 rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-purple-600 font-bold text-slate-900 font-mono-numbers"
                      />
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Bottom Form Actions */}
            <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
              <button
                type="button"
                onClick={handlePrev}
                className="px-4 py-2.5 text-xs font-semibold text-slate-600 hover:text-slate-900 rounded-xl hover:bg-slate-100 transition-colors"
              >
                Back
              </button>

              <button
                type="button"
                onClick={handleNext}
                className="px-6 py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-semibold transition-all shadow-xs flex items-center gap-2 active:scale-95"
              >
                <span>{currentStep === 9 ? 'Generate Surprise Plans' : 'Continue'}</span>
                {currentStep === 9 ? (
                  <Sparkles className="w-4 h-4" />
                ) : (
                  <ArrowRight className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
