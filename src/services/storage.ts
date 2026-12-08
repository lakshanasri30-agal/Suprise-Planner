import { SurpriseEvent, User } from '../types';
import { generateRealisticPlansAndRecommendations } from './budgetAndPlanGenerator';

const STORAGE_KEYS = {
  USER: 'surprise_planner_user',
  EVENTS: 'surprise_planner_events',
  ACTIVE_EVENT_ID: 'surprise_planner_active_id',
};

export const DEMO_USER: User = {
  id: 'user_demo_101',
  name: 'Aarav Sharma',
  email: 'aarav.sharma@example.com',
  avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
};

// Seed realistic demo event: "Mom's Birthday"
function createDefaultSeedEvent(): SurpriseEvent {
  const targetDate = new Date();
  targetDate.setDate(targetDate.getDate() + 12);
  const dateStr = targetDate.toISOString().split('T')[0];

  const questionnaire = {
    relationship: 'Mom' as const,
    celebration: 'Birthday' as const,
    about: 'Warm, loves gardening, classic old Hindi melodies, homemade chai, and spending uninterrupted quality time with all her grandchildren and siblings.',
    loves: ['Family', 'Music', 'Nature', 'Food'],
    avoid: 'Does not like overly loud bass music, large chaotic nightclubs, or pretentious crowded restaurants.',
    guestCount: 12,
    date: dateStr,
    location: {
      name: 'Mumbai, Maharashtra',
      lat: 19.0760,
      lng: 72.8777,
      isGeo: false,
    },
    budget: 15000,
  };

  const generated = generateRealisticPlansAndRecommendations(questionnaire);

  return {
    id: 'event_seed_mom_bday',
    userId: DEMO_USER.id,
    title: "Mom's 60th Birthday Surprise",
    createdAt: new Date().toISOString(),
    status: 'planning',
    questionnaire,
    aiBudgetPlan: generated.budgetPlan,
    generatedPlans: generated.surprisePlans,
    selectedPlanId: 'plan-1',
    selectedVenue: generated.recommendations[0],
    selectedAddOns: [generated.recommendations[2], generated.recommendations[3]],
    recommendations: generated.recommendations,
    coverStory: `Tell Mom we are taking her out for a quiet Sunday evening herbal tea tasting at a cozy botanic cafe.`,
    isSecretModeEnabled: true,
    secretCode: 'SECRET-MOM-60',
    booking: {
      id: 'book_seed_1',
      eventId: 'event_seed_mom_bday',
      status: 'Requested',
      venueName: generated.recommendations[0].name,
      date: dateStr,
      time: '06:30 PM',
      guestCount: 12,
      estimatedCost: 13800,
      selectedAddOns: [
        { id: 'add_1', name: 'Custom Passions Cake', category: 'cake', cost: 1500 },
        { id: 'add_2', name: 'Fairy Light Memory Wall', category: 'decor', cost: 2000 },
      ],
      notes: 'Please keep the terrace rear entrance open for guests to enter stealthily.',
      createdAt: new Date().toISOString(),
    },
    guests: [
      { id: 'g1', name: 'Maya Sharma', contact: '+91 98201 12345', status: 'Confirmed', task: 'Bring childhood family photo album for the memory wall', taskCompleted: true },
      { id: 'g2', name: 'Rohan Mehta', contact: '+91 98201 54321', status: 'Confirmed', task: 'Pick up customized floral cake from bakery at 4:30 PM', taskCompleted: true },
      { id: 'g3', name: 'Priya Sen', contact: 'priya.sen@example.com', status: 'Confirmed', task: 'Coordinate fairy lights and polaroid clothesline arrangement', taskCompleted: false },
      { id: 'g4', name: 'Uncle Vikram', contact: '+91 98201 99887', status: 'Confirmed', task: 'Arrive strictly by 06:15 PM and keep Mom’s brother hidden', taskCompleted: false },
      { id: 'g5', name: 'Ananya & Kids', contact: 'ananya@example.com', status: 'Pending', task: 'Carry handwritten birthday cards from the grandchildren', taskCompleted: false },
    ],
    timeline: [
      { id: 't1', time: '04:00 PM', title: 'Terrace garden setup & florist arrival', description: 'Host checks audio and table seating', isCompleted: true },
      { id: 't2', time: '05:30 PM', title: 'Artisanal cake & appetizers delivery', description: 'Store in AC room, verify lettering', isCompleted: true },
      { id: 't3', time: '06:15 PM', title: 'Secret guest arrival & cue check', description: 'All 12 guests seated quietly in garden pavilion', isCompleted: false },
      { id: 't4', time: '07:00 PM', title: 'THE SURPRISE REVEAL 🎉', description: 'Mom enters garden; lights come up to acoustic song', isCompleted: false },
      { id: 't5', time: '07:30 PM', title: 'Memory Wall walkthrough & Dinner', description: 'Gourmet dinner served under fairy light canopy', isCompleted: false },
    ],
    memoryCapsule: {
      id: 'mem_seed_1',
      eventId: 'event_seed_mom_bday',
      title: "Mom's Special Milestones",
      date: dateStr,
      coverPhoto: 'https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=800&q=80',
      posts: [
        {
          id: 'p1',
          author: 'Maya Sharma',
          type: 'message',
          content: 'Cannot wait for Mom to see everyone together! She hasn’t had all of us in one room since 2019.',
          timestamp: '2 days ago',
        },
        {
          id: 'p2',
          author: 'Rohan Mehta',
          type: 'memory',
          content: 'Remembering when Mom spent 3 weeks making everyone handmade sweaters. Time to return the love!',
          timestamp: '1 day ago',
        },
      ],
    },
  };
}

export function getCurrentUser(): User | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.USER);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error('Error loading user from localStorage', e);
  }
  return null;
}

export function setCurrentUser(user: User | null): void {
  try {
    if (user) {
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE_KEYS.USER);
    }
  } catch (e) {
    console.error('Error saving user to localStorage', e);
  }
}

export function loginWithDemo(): User {
  setCurrentUser(DEMO_USER);
  const events = getEvents();
  if (events.length > 0 && !getActiveEventId()) {
    setActiveEventId(events[0].id);
  }
  return DEMO_USER;
}

export function logout(): void {
  setCurrentUser(null);
}

export function getEvents(): SurpriseEvent[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.EVENTS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (e) {
    console.error('Error loading events from storage', e);
  }

  // Seed default if empty - write directly to localStorage without calling saveEvent()
  const defaultEvent = createDefaultSeedEvent();
  try {
    localStorage.setItem(STORAGE_KEYS.EVENTS, JSON.stringify([defaultEvent]));
    if (!localStorage.getItem(STORAGE_KEYS.ACTIVE_EVENT_ID)) {
      localStorage.setItem(STORAGE_KEYS.ACTIVE_EVENT_ID, defaultEvent.id);
    }
  } catch (e) {
    console.error('Error seeding default event in storage', e);
  }
  return [defaultEvent];
}

export function getEventById(id: string): SurpriseEvent | undefined {
  const events = getEvents();
  return events.find((e) => e.id === id);
}

export function saveEvent(event: SurpriseEvent): void {
  try {
    let existingList: SurpriseEvent[] = [];
    const raw = localStorage.getItem(STORAGE_KEYS.EVENTS);
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          existingList = parsed;
        }
      } catch {
        existingList = [];
      }
    }
    const filtered = existingList.filter((e) => e.id !== event.id);
    filtered.unshift(event);
    localStorage.setItem(STORAGE_KEYS.EVENTS, JSON.stringify(filtered));
  } catch (e) {
    console.error('Error saving event to localStorage', e);
  }
}

export function updateEvent(updated: SurpriseEvent): void {
  saveEvent(updated);
}

export function deleteEvent(id: string): void {
  try {
    let existingList: SurpriseEvent[] = [];
    const raw = localStorage.getItem(STORAGE_KEYS.EVENTS);
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          existingList = parsed;
        }
      } catch {
        existingList = [];
      }
    }
    const filtered = existingList.filter((e) => e.id !== id);
    localStorage.setItem(STORAGE_KEYS.EVENTS, JSON.stringify(filtered));
  } catch (e) {
    console.error('Error deleting event from localStorage', e);
  }
}

export function getActiveEventId(): string | null {
  return localStorage.getItem(STORAGE_KEYS.ACTIVE_EVENT_ID);
}

export function setActiveEventId(id: string): void {
  localStorage.setItem(STORAGE_KEYS.ACTIVE_EVENT_ID, id);
}

export function getActiveEvent(): SurpriseEvent {
  const activeId = getActiveEventId();
  const events = getEvents();
  if (activeId) {
    const found = events.find((e) => e.id === activeId);
    if (found) return found;
  }
  return events[0] || createDefaultSeedEvent();
}
