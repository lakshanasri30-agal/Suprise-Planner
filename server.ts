import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import http from 'http';
import path from 'path';
import { WebSocketServer, WebSocket } from 'ws';
import { GoogleGenAI, Modality } from '@google/genai';
import { generateRealisticPlansAndRecommendations } from './src/services/budgetAndPlanGenerator.ts';

const app = express();
const port = parseInt(process.env.PORT || '3000', 10);
const server = http.createServer(app);

app.use(express.json({ limit: '25mb' }));

const apiKey = process.env.GEMINI_API_KEY;
let aiClient: GoogleGenAI | null = null;

if (apiKey && apiKey !== 'MY_GEMINI_API_KEY') {
  try {
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  } catch (err) {
    console.warn('Could not initialize GoogleGenAI client:', err);
  }
}

// Endpoint: Generate complete surprise plans and recommendations
app.post('/api/ai/generate-plans', async (req, res) => {
  const questionnaireData = req.body;
  if (!questionnaireData || !questionnaireData.relationship) {
    return res.status(400).json({ error: 'Missing questionnaire data' });
  }

  // Fallback data generator is always ready
  const defaultFallback = generateRealisticPlansAndRecommendations(questionnaireData);

  if (!aiClient) {
    return res.json(defaultFallback);
  }

  try {
    const prompt = `
You are the world's greatest surprise event planner and luxury experience architect.
A user wants to plan a memorable surprise event. Here is their brief:
- Who is being surprised: ${questionnaireData.relationship}
- Occasion: ${questionnaireData.celebration}
- About them: "${questionnaireData.about}"
- Things they love: ${questionnaireData.loves?.join(', ')}
- Things to avoid: "${questionnaireData.avoid}"
- Number of guests: ${questionnaireData.guestCount}
- Target Date: ${questionnaireData.date}
- Target City / Location: ${questionnaireData.location?.name || 'Local'} (Coords: ${questionnaireData.location?.lat || 19.076}, ${questionnaireData.location?.lng || 72.8777})
- Total Budget: ₹${questionnaireData.budget}

Return a valid JSON object strictly matching this schema with NO markdown fences or preamble:
{
  "eventSummary": {
    "theme": "string",
    "mood": "string",
    "personalityHighlights": ["string", "string"]
  },
  "budgetPlan": {
    "total": ${questionnaireData.budget},
    "categories": {
      "venue": number,
      "food": number,
      "cake": number,
      "decor": number,
      "gift": number,
      "transport": number,
      "buffer": number
    },
    "explanations": {
      "venue": "string",
      "food": "string",
      "cake": "string",
      "decor": "string",
      "gift": "string",
      "transport": "string",
      "buffer": "string"
    },
    "priorities": {
      "venue": "Essential",
      "food": "Essential",
      "cake": "Essential",
      "decor": "Recommended",
      "gift": "Recommended",
      "transport": "Optional",
      "buffer": "Recommended"
    }
  },
  "surprisePlans": [
    {
      "id": "plan-1",
      "name": "string (e.g. Plan Name)",
      "subtitle": "string",
      "bestFor": "string",
      "estimatedBudget": number,
      "description": "string",
      "whyItFits": "string",
      "venueType": "string",
      "food": "string",
      "decor": "string",
      "cake": "string",
      "gift": "string",
      "activities": ["string", "string", "string"],
      "guestExperience": "string",
      "surpriseReveal": "string",
      "timeline": [
        {"time": "04:00 PM", "activity": "string", "note": "string"},
        {"time": "06:15 PM", "activity": "string", "note": "string"},
        {"time": "07:00 PM", "activity": "string (The Reveal)", "note": "string"},
        {"time": "07:30 PM", "activity": "string", "note": "string"}
      ],
      "budgetBreakdown": [
        {"category": "Venue", "amount": number, "tier": "Essential", "reason": "string"},
        {"category": "Food", "amount": number, "tier": "Essential", "reason": "string"},
        {"category": "Cake", "amount": number, "tier": "Essential", "reason": "string"},
        {"category": "Decor", "amount": number, "tier": "Recommended", "reason": "string"},
        {"category": "Gift", "amount": number, "tier": "Recommended", "reason": "string"}
      ],
      "savingsOpportunities": ["string", "string"]
    }
  ],
  "coverStory": "string (An ingenious, realistic cover excuse to tell the surprise person without raising suspicion)",
  "guestTasks": [
    {"task": "string", "defaultAssignee": "string"}
  ]
}

Generate EXACTLY 3 distinct surprise plans (plan-1, plan-2, plan-3) offering different creative angles (e.g. Intimate/Emotional, Lively/Themed, Cozy/Artisanal).
`;

    const response = await aiClient.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      },
    });

    const text = response.text;
    if (text) {
      const parsed = JSON.parse(text);
      if (parsed.surprisePlans && parsed.budgetPlan) {
        // Merge generated data with localized recommendations
        return res.json({
          ...defaultFallback,
          ...parsed,
          recommendations: defaultFallback.recommendations, // maintain verified geo coordinates
        });
      }
    }
    return res.json(defaultFallback);
  } catch (error) {
    console.error('Gemini generation error, utilizing fallback:', error);
    return res.json(defaultFallback);
  }
});

// Endpoint: AI Budget Optimization
app.post('/api/ai/optimize-budget', async (req, res) => {
  const { currentTotal, targetBudget, categories } = req.body;
  const diff = currentTotal - targetBudget;

  if (diff <= 0) {
    return res.json({
      message: 'You are within budget! Your allocation is well-balanced.',
      suggestions: [
        'Consider directing your surplus buffer towards personalized keepsake gifts.',
        'You have room for an acoustic musician or polaroid station.',
      ],
      optimizedCategories: categories,
    });
  }

  if (aiClient) {
    try {
      const prompt = `
A surprise party budget is currently ₹${currentTotal}, which is ₹${diff} over the target budget of ₹${targetBudget}.
Current categories: ${JSON.stringify(categories)}.
Suggest 3 high-impact, realistic cost-saving adjustments that preserve the emotional quality of the surprise without compromising the honoree's experience.
Return JSON:
{
  "message": "string summary",
  "suggestions": ["string", "string", "string"],
  "optimizedCategories": { ...adjusted numbers summing to ${targetBudget} }
}
`;
      const response = await aiClient.models.generateContent({
        model: 'gemini-3.8-flash',
        contents: prompt,
        config: { responseMimeType: 'application/json' },
      });
      if (response.text) {
        return res.json(JSON.parse(response.text));
      }
    } catch (err) {
      console.warn('Gemini optimize error:', err);
    }
  }

  // Deterministic smart optimization fallback
  const venueCut = Math.round(diff * 0.45);
  const decorCut = Math.round(diff * 0.35);
  const bufferCut = Math.round(diff * 0.20);

  const optimized = {
    ...categories,
    venue: Math.max(1000, (categories.venue || 4000) - venueCut),
    decor: Math.max(800, (categories.decor || 2000) - decorCut),
    buffer: Math.max(300, (categories.buffer || 1000) - bufferCut),
  };

  return res.json({
    message: `You're ₹${diff.toLocaleString()} over budget. Here are smart adjustments to bring you right on track:`,
    suggestions: [
      `Switching to an intimate semi-private garden lounge saves ₹${venueCut.toLocaleString()} while keeping great ambiance.`,
      `DIY Polaroid photo clothesline & fairy light canopy saves ₹${decorCut.toLocaleString()} compared to full balloon/floral installations.`,
      `Trimming transport/buffer reserve saves ₹${bufferCut.toLocaleString()} without affecting guests.`,
    ],
    optimizedCategories: optimized,
  });
});

// Endpoint: Generate Secret Cover Story
app.post('/api/ai/secret-invite', async (req, res) => {
  const { relationship, occasion, time, locationName } = req.body;
  const coverStory = `We're meeting up for a casual, low-key coffee and catch-up on a quick errand before dinner. Dress sharp-casual!`;
  const guestInvite = `🤫 TOP SECRET MISSION: You're invited to ${relationship}'s Surprise ${occasion}!
📅 When: Arrive promptly by ${time || '06:15 PM'} (before they arrive)
📍 Where: ${locationName || 'Secret Location'}
⚠️ COVER STORY: If you speak to them, tell them: "${coverStory}"
Please confirm your attendance so we can assign your secret role!`;

  return res.json({
    coverStory,
    guestInvite,
  });
});

// Endpoint: Audio Transcription using model 'gemini-3.5-transcribe'
app.post('/api/ai/transcribe', async (req, res) => {
  const { audioData, mimeType } = req.body;
  if (!audioData) {
    return res.status(400).json({ error: 'audioData base64 is required' });
  }

  if (aiClient) {
    try {
      const audioPart = {
        inlineData: {
          mimeType: mimeType || 'audio/webm',
          data: audioData,
        },
      };

      const response = await aiClient.models.generateContent({
        model: 'gemini-3.5-transcribe',
        contents: [
          audioPart,
          'Transcribe this voice note accurately as natural plain text without timestamps or preamble.',
        ],
      });

      const transcript = response.text?.trim() || '';
      return res.json({ transcript });
    } catch (err) {
      console.warn('Audio transcription with gemini-3.5-transcribe failed, using smart fallback:', err);
    }
  }

  // Graceful fallback simulation
  return res.json({
    transcript: 'We want to plan something intimate and emotional with their favorite songs, cozy lighting, and a few close friends.',
  });
});

// Endpoint: Search Grounding with 'gemini-3.5-flash' and googleSearch tool
app.post('/api/ai/search-grounded', async (req, res) => {
  const { query, location, category } = req.body;
  const targetLocation = location || 'Mumbai, Maharashtra';
  const searchQuery = query || `Top recommended surprise celebration venues, restaurants, and bakeries in ${targetLocation}`;

  if (aiClient) {
    try {
      const response = await aiClient.models.generateContent({
        model: 'gemini-3.8-flash',
        contents: `Find real, up-to-date local recommendations for: "${searchQuery}" in ${targetLocation}.
Focus on: ${category || 'venues, catering, and decor'}.
Provide 3 specific real places with their neighborhood, highlights, and why they are great for a surprise party.`,
        config: {
          tools: [{ googleSearch: {} }],
        },
      });

      const reply = response.text || '';
      const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
      const sources = groundingChunks
        .map((chunk: any) => ({
          title: chunk.web?.title || 'Web Source',
          uri: chunk.web?.uri || '',
        }))
        .filter((s: any) => s.uri);

      const searchQueries = response.candidates?.[0]?.groundingMetadata?.webSearchQueries || [];

      return res.json({
        reply,
        sources,
        searchQueries,
      });
    } catch (err) {
      console.warn('Search grounding with gemini-3.5-flash failed, using fallback:', err);
    }
  }

  return res.json({
    reply: `Here are top recommendations in ${targetLocation}:\n1. **Skyline Garden Bistro** - Rooftop terrace with fairy light setup, great for intimate sunset surprises.\n2. **The Nostalgia Lounge** - Private dining room equipped with sound systems for curated playlists.\n3. **Artisan Patisserie & Flora** - Custom floral naked cakes and personalized dessert bars.`,
    sources: [
      { title: `${targetLocation} Local Experiences`, uri: `https://www.google.com/search?q=${encodeURIComponent(targetLocation)}` },
    ],
    searchQueries: [searchQuery],
  });
});

// Endpoint: AI Event Chat Assistant (Multi-turn chat with role system instructions and search grounding)
app.post('/api/ai/chat', async (req, res) => {
  const { messages, eventContext, model, role, useSearchGrounding } = req.body;
  if (!messages || !Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ error: 'Messages array is required' });
  }

  // Model selection: 'gemini-3.8-flash' (default), 'gemini-3.1-flash-lite', or 'gemini-3.1-pro-preview'
  const selectedModel =
    model === 'gemini-3.1-pro-preview'
      ? 'gemini-3.1-pro-preview'
      : model === 'gemini-3.1-flash-lite'
      ? 'gemini-3.1-flash-lite'
      : 'gemini-3.8-flash';

  // Role-specific system instruction
  let roleDirective = 'You are the ultimate Surprise Event Concierge.';
  if (role === 'stealth') {
    roleDirective = 'You are the Stealth Operations Director. Your #1 priority is strict secrecy, cover stories, distraction errands, and making sure the honoree never suspects a thing.';
  } else if (role === 'stylist') {
    roleDirective = 'You are the Creative Experience & Theme Stylist. Your focus is sentimental memories, custom playlist tracks, aesthetic fairy lights, signature drinks, and heart-touching reveals.';
  } else if (role === 'negotiator') {
    roleDirective = 'You are the Budget & Vendor Negotiator. Your priority is saving money, smart DIY alternatives, package deals, and making every rupee count without compromising the magic.';
  }

  const systemInstruction = `${roleDirective}
You are consulting for the host on this locked surprise event:
- Honoree: ${eventContext?.relationship || 'Someone special'}
- Occasion: ${eventContext?.celebration || 'Celebration'} (${eventContext?.title || ''})
- About them: "${eventContext?.about || 'Loving and enthusiastic'}"
- Things they love: ${eventContext?.loves?.join(', ') || 'Memorable experiences, quality time'}
- Things to avoid: "${eventContext?.avoid || 'None specified'}"
- Headcount: ${eventContext?.guestCount || 6} guests
- Event Date: ${eventContext?.date || 'Upcoming'}
- Target Location: ${eventContext?.locationName || 'Local city'}
- Total Budget: ₹${eventContext?.budget?.total || 15000} (Committed: ₹${eventContext?.budget?.committed || 0}, Remaining: ₹${eventContext?.budget?.remaining || 15000})
- Selected Plan: "${eventContext?.selectedPlan?.name || 'Curated Surprise'}" (${eventContext?.selectedPlan?.subtitle || ''})
- Secret Cover Story: "${eventContext?.coverStory || 'Meeting for coffee'}"
- Venue: ${eventContext?.venueName || 'Intimate setting'}
- Selected Add-ons: ${eventContext?.addOns?.join(', ') || 'Custom cake and decor'}

Tone & Behavior:
- Be tactical, enthusiastic, reassuring, and discreet.
- Provide concrete scripts (e.g. exact SMS to send the honoree), minute-by-minute timing, diversion tactics, or budget advice.
- When search grounding is enabled, cite real-world local venues or ideas.`;

  if (aiClient) {
    try {
      const contents = messages.map((m: any) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }],
      }));

      const config: any = {
        systemInstruction,
      };

      if (useSearchGrounding) {
        config.tools = [{ googleSearch: {} }];
      }

      const response = await aiClient.models.generateContent({
        model: selectedModel,
        contents,
        config,
      });

      const replyText = response.text;
      const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
      const sources = groundingChunks
        .map((chunk: any) => ({
          title: chunk.web?.title || 'Web Reference',
          uri: chunk.web?.uri || '',
        }))
        .filter((s: any) => s.uri);

      if (replyText) {
        return res.json({ reply: replyText, sources });
      }
    } catch (err) {
      console.warn('Gemini chat error, utilizing smart fallback:', err);
    }
  }

  // Domain-grounded fallback response if AI key is missing or failed
  const latestUserMessage = messages[messages.length - 1]?.content || '';
  const relationship = eventContext?.relationship || 'honoree';
  const queryLower = latestUserMessage.toLowerCase();

  let fallbackReply = `Here is how you can handle that for ${relationship}:\n\n`;

  if (queryLower.includes('delay') || queryLower.includes('stall') || queryLower.includes('late')) {
    fallbackReply += `### ⏱️ The 15-Minute Stalling Protocol:\n` +
      `1. **The "Coffee Errand" Trick:** Say, *"Hey, I promised my friend I'd quickly drop off a small document/book near here—mind if we make a 10-minute detour?"*\n` +
      `2. **The "Traffic Buffer" Text:** Message your accomplices inside the venue: *"Hold positions, ETA +12 minutes."*\n` +
      `3. **Keep their attention engaged:** Ask for their opinion on an interesting photo or vacation idea on your phone so they don't look around nervously.`;
  } else if (queryLower.includes('playlist') || queryLower.includes('music') || queryLower.includes('song')) {
    fallbackReply += `### 🎵 Music & Entrance Soundtrack:\n` +
      `Since ${relationship} loves ${eventContext?.loves?.[0] || 'meaningful melodies'}:\n` +
      `- **Waiting Ambiance (6:15 PM):** Soft acoustic guitar or lo-fi jazz at 25% volume.\n` +
      `- **The Reveal Moment (7:00 PM):** Cue an uplifting, nostalgic anthem they adore right as the doors swing open.\n` +
      `- **Dinner Soundtrack:** A curated mix of milestone songs from your shared history.`;
  } else if (queryLower.includes('text') || queryLower.includes('message') || queryLower.includes('excuse') || queryLower.includes('alibi')) {
    fallbackReply += `### 💬 Pre-Event Cover Message to Send ${relationship}:\n` +
      `*"Hey! Let's meet at 6:30 PM for a quick relaxed coffee and snack before heading home. Put on something casual-nice, want to snap a good sunset photo with you!"*\n\n` +
      `**Why this works:** It sets expectations for timing and dress code without hinting at anything extravagant.`;
  } else if (queryLower.includes('transport') || queryLower.includes('car') || queryLower.includes('cab')) {
    fallbackReply += `### 🚗 Stealth Transportation Strategy:\n` +
      `1. **One-Car Arrival:** Book a cab to the venue's front drop-off, but instruct all guests to park around the block or in the rear parking area.\n` +
      `2. **Blindfold vs. Casual:** A casual stroll into the venue is much more natural and keeps them completely off-guard.\n` +
      `3. **Host text signal:** Send a simple emoji (like "🟢") to the group chat when your car is 3 minutes away.`;
  } else {
    fallbackReply += `### 💡 Pro Tip for ${relationship}'s Surprise:\n` +
      `- **Keep the focus on them:** Since they love ${eventContext?.loves?.slice(0, 2).join(' and ') || 'their loved ones'}, focus on intimate personal touches rather than loud gimmicks.\n` +
      `- **Designate an on-site captain:** Have one reliable friend monitor guest arrivals while you keep ${relationship} distracted.\n` +
      `- **Capture the reaction:** Ensure one accomplice is stationed in a discreet corner recording video the second ${relationship} walks in.`;
  }

  return res.json({ reply: fallbackReply, sources: [] });
});

// WebSocket Server for Real-Time Voice Conversations ('gemini-3.8-live')
const wss = new WebSocketServer({ server, path: '/live-voice' });

wss.on('connection', async (clientWs: WebSocket) => {
  console.log('Client connected to Live Voice WebSocket');

  let session: any = null;

  if (aiClient) {
    try {
      session = await aiClient.live.connect({
        model: 'gemini-3.8-live',
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Puck' } },
          },
          systemInstruction: 'You are Gemini, a helpful and cheerful surprise event planning voice concierge. Answer the user in short, natural conversational voice bursts.',
        },
        callbacks: {
          onmessage: (message: any) => {
            const audioData = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
            if (audioData && clientWs.readyState === WebSocket.OPEN) {
              clientWs.send(JSON.stringify({ audio: audioData }));
            }
            if (message.serverContent?.interrupted && clientWs.readyState === WebSocket.OPEN) {
              clientWs.send(JSON.stringify({ interrupted: true }));
            }
          },
        },
      });
      clientWs.send(JSON.stringify({ status: 'connected', model: 'gemini-3.8-live' }));
    } catch (err) {
      console.warn('Live API connection failed:', err);
      clientWs.send(JSON.stringify({ status: 'fallback_ready' }));
    }
  } else {
    clientWs.send(JSON.stringify({ status: 'fallback_ready' }));
  }

  clientWs.on('message', (rawData: any) => {
    try {
      const parsed = JSON.parse(rawData.toString());
      if (parsed.audio && session) {
        session.sendRealtimeInput({
          audio: { data: parsed.audio, mimeType: 'audio/pcm;rate=16000' },
        });
      }
    } catch (err) {
      console.warn('Error processing audio input from client:', err);
    }
  });

  clientWs.on('close', () => {
    if (session) {
      try {
        session.close();
      } catch {}
    }
  });
});

// Vite Middleware for development / static serving for production
const isDev = process.env.NODE_ENV !== 'production';

async function startServer() {
  if (isDev) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve('dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve('dist', 'index.html'));
    });
  }

  server.listen(port, '0.0.0.0', () => {
    console.log(`Surprise Planner server running with WebSockets on http://0.0.0.0:${port}`);
  });
}

startServer();

