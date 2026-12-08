import {
  AIGenerationResponse,
  QuestionnaireData,
} from '../types';
import { generateRealisticPlansAndRecommendations } from './budgetAndPlanGenerator';

export async function generateSurprisePlan(
  data: QuestionnaireData
): Promise<AIGenerationResponse> {
  try {
    const res = await fetch('/api/ai/generate-plans', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (res.ok) {
      const json = await res.json();
      if (json && json.surprisePlans && json.surprisePlans.length > 0) {
        return json;
      }
    }
  } catch (err) {
    console.warn('API fetch failed, generating client-side fallback:', err);
  }

  // Graceful client fallback
  return generateRealisticPlansAndRecommendations(data);
}

export async function requestBudgetOptimization(
  currentTotal: number,
  targetBudget: number,
  categories: Record<string, number>
): Promise<{
  message: string;
  suggestions: string[];
  optimizedCategories: Record<string, number>;
}> {
  try {
    const res = await fetch('/api/ai/optimize-budget', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ currentTotal, targetBudget, categories }),
    });
    if (res.ok) {
      return await res.json();
    }
  } catch (err) {
    console.warn('Optimization API failed:', err);
  }

  const diff = currentTotal - targetBudget;
  const venueCut = Math.round(diff * 0.45);
  const decorCut = Math.round(diff * 0.35);
  const bufferCut = Math.round(diff * 0.20);

  return {
    message: `You're ₹${diff.toLocaleString()} over budget. Here are smart suggestions to balance your celebration:`,
    suggestions: [
      `Selecting a cozy semi-private bistro room saves ₹${venueCut.toLocaleString()} while keeping personal service.`,
      `Opting for DIY fairy lights & polaroid displays saves ₹${decorCut.toLocaleString()} over heavy floral arches.`,
      `Adjusting buffer contingency saves ₹${bufferCut.toLocaleString()} without any loss to guest hospitality.`,
    ],
    optimizedCategories: {
      ...categories,
      venue: Math.max(1000, (categories.venue || 4000) - venueCut),
      decor: Math.max(800, (categories.decor || 2000) - decorCut),
      buffer: Math.max(300, (categories.buffer || 1000) - bufferCut),
    },
  };
}

export async function generateSecretInviteText(
  relationship: string,
  occasion: string,
  time?: string,
  locationName?: string
): Promise<{ coverStory: string; guestInvite: string }> {
  try {
    const res = await fetch('/api/ai/secret-invite', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ relationship, occasion, time, locationName }),
    });
    if (res.ok) {
      return await res.json();
    }
  } catch (err) {
    console.warn('Invite API failed:', err);
  }

  const coverStory = `We're meeting up for a casual, low-key coffee and catch-up on a quick errand before dinner. Dress sharp-casual!`;
  const guestInvite = `🤫 TOP SECRET MISSION: You're invited to ${relationship}'s Surprise ${occasion}!
📅 When: Arrive promptly by ${time || '06:15 PM'} (strictly before they arrive)
📍 Where: ${locationName || 'Secret Location'}
⚠️ COVER STORY: If you speak to them, tell them: "${coverStory}"
Please confirm your attendance so we can coordinate secret tasks!`;

  return { coverStory, guestInvite };
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  sources?: { title: string; uri: string }[];
  model?: string;
  roleType?: string;
}

export async function sendEventChatMessage(
  messages: { role: 'user' | 'assistant'; content: string }[],
  eventContext: any,
  options?: {
    model?: string;
    role?: string;
    useSearchGrounding?: boolean;
  }
): Promise<{ reply: string; sources?: { title: string; uri: string }[] }> {
  try {
    const res = await fetch('/api/ai/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages,
        eventContext,
        model: options?.model || 'gemini-3.8-flash',
        role: options?.role || 'stealth',
        useSearchGrounding: options?.useSearchGrounding ?? false,
      }),
    });

    if (res.ok) {
      const data = await res.json();
      if (data.reply) {
        return {
          reply: data.reply,
          sources: data.sources || [],
        };
      }
    }
  } catch (err) {
    console.warn('Chat API fetch failed:', err);
  }

  return {
    reply: `Here is a tactical suggestion for ${eventContext?.relationship || 'your surprise'}: Focus on natural diversion and timing. Confirm your arrival with the venue 30 minutes in advance and have your accomplices ready inside.`,
    sources: [],
  };
}

export async function transcribeAudio(
  audioData: string,
  mimeType: string = 'audio/webm'
): Promise<string> {
  try {
    const res = await fetch('/api/ai/transcribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ audioData, mimeType }),
    });

    if (res.ok) {
      const data = await res.json();
      if (data.transcript) {
        return data.transcript;
      }
    }
  } catch (err) {
    console.warn('Transcription API failed:', err);
  }
  return '';
}

export async function searchGroundedRecommendations(
  query: string,
  location?: string,
  category?: string
): Promise<{
  reply: string;
  sources: { title: string; uri: string }[];
  searchQueries: string[];
}> {
  try {
    const res = await fetch('/api/ai/search-grounded', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query, location, category }),
    });

    if (res.ok) {
      return await res.json();
    }
  } catch (err) {
    console.warn('Search grounding API failed:', err);
  }

  return {
    reply: `Recommended in ${location || 'your area'}: Look for cozy garden restaurants and artisanal bakeries offering customized memory cakes.`,
    sources: [],
    searchQueries: [query],
  };
}


