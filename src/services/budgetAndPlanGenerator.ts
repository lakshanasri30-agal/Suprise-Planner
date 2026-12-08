import {
  AIGenerationResponse,
  BudgetPlan,
  QuestionnaireData,
  Recommendation,
  SurprisePlan,
  TimelineItem,
} from '../types';
import { calculateHaversineDistance, estimateTravelTimeMinutes } from './location';

export function calculateBudgetDistribution(
  totalBudget: number,
  guestCount: number,
  relationship: string,
  loves: string[]
): BudgetPlan {
  // Proportions tuned to guest count and preferences
  let venueRatio = 0.28;
  let foodRatio = 0.34;
  let cakeRatio = 0.08;
  let decorRatio = 0.12;
  let giftRatio = 0.08;
  let transportRatio = 0.04;
  let bufferRatio = 0.06;

  if (guestCount <= 2) {
    // Intimate / romantic dinner or luxury experience
    venueRatio = 0.22;
    foodRatio = 0.40;
    giftRatio = 0.16;
    decorRatio = 0.10;
    cakeRatio = 0.06;
  } else if (guestCount > 15) {
    // Large gathering
    venueRatio = 0.32;
    foodRatio = 0.38;
    cakeRatio = 0.08;
    decorRatio = 0.10;
    giftRatio = 0.04;
  }

  // Adjust for specific loves
  if (loves.includes('Food')) {
    foodRatio += 0.04;
    decorRatio -= 0.04;
  }
  if (loves.includes('Photography') || loves.includes('Art')) {
    decorRatio += 0.03;
    transportRatio = Math.max(0.02, transportRatio - 0.03);
  }

  const roundTo50 = (val: number) => Math.max(200, Math.round(val / 50) * 50);

  const venue = roundTo50(totalBudget * venueRatio);
  const food = roundTo50(totalBudget * foodRatio);
  const cake = roundTo50(totalBudget * cakeRatio);
  const decor = roundTo50(totalBudget * decorRatio);
  const gift = roundTo50(totalBudget * giftRatio);
  const transport = roundTo50(totalBudget * transportRatio);
  const buffer = Math.max(300, totalBudget - (venue + food + cake + decor + gift + transport));

  return {
    total: totalBudget,
    categories: {
      venue,
      food,
      cake,
      decor,
      gift,
      transport,
      buffer,
    },
    explanations: {
      venue: `Allocated ₹${venue.toLocaleString()} for a comfortable setting accommodating ${guestCount} guests without feeling crowded.`,
      food: `Allocated ₹${food.toLocaleString()} (₹${Math.round(food / guestCount).toLocaleString()}/person) to ensure high-quality dining and refreshments tailored to their tastes.`,
      cake: `Allocated ₹${cake.toLocaleString()} for a custom artisanal centerpiece themed around their favorite passions.`,
      decor: `Allocated ₹${decor.toLocaleString()} for mood lighting, floral accents, and curated photo memory displays.`,
      gift: `Allocated ₹${gift.toLocaleString()} for a thoughtful personalized memento from the guests.`,
      transport: `Allocated ₹${transport.toLocaleString()} for seamless guest arrival coordination and covert delivery.`,
      buffer: `Retained ₹${buffer.toLocaleString()} safe reserve for spontaneous upgrades and last-minute contingencies.`,
    },
    priorities: {
      venue: 'Essential',
      food: 'Essential',
      cake: 'Essential',
      decor: 'Recommended',
      gift: 'Recommended',
      transport: 'Optional',
      buffer: 'Recommended',
    },
  };
}

export function generateRealisticPlansAndRecommendations(
  data: QuestionnaireData
): AIGenerationResponse {
  const { relationship, celebration, about, loves, guestCount, budget, location } = data;
  const budgetPlan = calculateBudgetDistribution(budget, guestCount, relationship, loves);

  const mainLove = loves[0] || 'Celebration';
  const secondLove = loves[1] || 'Music';

  // 3 distinct personalized plans
  const plan1: SurprisePlan = {
    id: 'plan-1',
    name: relationship === 'Partner' ? 'Secret Rooftop Starlight Dinner' : 'Family Garden & Memory Oasis',
    subtitle: `Customized for a ${relationship} who cherishes ${mainLove} & intimate bonds`,
    bestFor: relationship === 'Partner' ? 'Romantic soul & quiet meaningful moments' : 'Family-oriented person who values deep connections',
    estimatedBudget: Math.round(budget * 0.92),
    description: `A warm, heartfelt gathering in an ambient garden terrace with custom photo memory strands, acoustic background music, and their favorite cuisine.`,
    whyItFits: `Directly honors their personality (${about.slice(0, 70)}...) by keeping the atmosphere relaxed and prioritizing quality time with their closest ${guestCount} guests.`,
    venueType: 'Boutique Garden Terrace / Private Dining Pavilion',
    food: `Curated 3-course menu featuring their comfort delicacies with signature mocktails/cocktails and live finger food.`,
    decor: `Fairy light canopy, Polaroid photo clothesline displaying milestone memories, and rustic wooden floral table centerpieces.`,
    cake: `Handcrafted 2-tier flavor-infused cake decorated with subtle motifs of ${mainLove}.`,
    gift: `A hardbound "Book of Memories" containing handwritten notes and vintage photographs from every attendee.`,
    activities: [
      'Blindfolded garden entrance with acoustic guitar welcome',
      'The "Memory Wall" reveal with shared stories',
      'Curated trivia quiz about funny moments in their life',
      'Sparkler toast and cake cutting ceremony',
    ],
    guestExperience: `Guests arrive 45 minutes prior, receive colored sparklers and champagne flutes, rehearsing the synchronized whisper countdown.`,
    surpriseReveal: `They are told they are just grabbing coffee nearby, then escorted through a softly lit corridor into the garden where everyone breaks into applause.`,
    timeline: [
      { time: '04:00 PM', activity: 'Venue check & florist setup begins', note: 'Host arrives on-site' },
      { time: '05:30 PM', activity: 'Catering appetizers & custom cake delivery', note: 'Temperature verified' },
      { time: '06:15 PM', activity: 'Guests arrive covertly, receive cue cards', note: 'Park at back lot' },
      { time: '06:55 PM', activity: 'Cover car arrives at entry point', note: 'Lights dimmed' },
      { time: '07:00 PM', activity: 'THE GRAND SURPRISE REVEAL 🎉', note: 'Sparklers lit' },
      { time: '07:30 PM', activity: 'Memory wall stories & dinner served', note: 'Background playlist' },
    ],
    budgetBreakdown: [
      { category: 'Venue Rental', amount: budgetPlan.categories.venue, tier: 'Essential', reason: 'Private 4-hour terrace access with privacy screen' },
      { category: 'Catering & Beverages', amount: Math.round(budgetPlan.categories.food * 0.95), tier: 'Essential', reason: `Gourmet dinner for ${guestCount} guests` },
      { category: 'Artisanal Cake', amount: budgetPlan.categories.cake, tier: 'Essential', reason: 'Custom themed cake with personalized topper' },
      { category: 'Fairy Lighting & Decor', amount: budgetPlan.categories.decor, tier: 'Recommended', reason: 'Canopy lighting and memory photo installation' },
      { category: 'Curated Memory Gift', amount: budgetPlan.categories.gift, tier: 'Recommended', reason: 'Engraved memento and memory album' },
      { category: 'Contingency Reserve', amount: budgetPlan.categories.buffer, tier: 'Optional', reason: 'Buffer for overtime or extra treats' },
    ],
    savingsOpportunities: [
      'Hosting at a private clubhouse or spacious backyard saves ₹3,500 on venue hire',
      'Printing polaroids via home photoprinter saves ₹800 on decor vendors',
    ],
  };

  const plan2: SurprisePlan = {
    id: 'plan-2',
    name: 'The Nostalgia & Culinary Journey',
    subtitle: `An immersive sensory evening celebrating their milestones through food and art`,
    bestFor: 'Someone who loves gourmet food, great wine, and storytelling',
    estimatedBudget: Math.round(budget * 0.98),
    description: `A private chef / boutique bistro experience where each course represents a chapter of their life, accompanied by video tributes from friends.`,
    whyItFits: `Celebrates their fascination with ${secondLove} and fine flavors without forcing them into awkward loud crowds.`,
    venueType: 'Private Dining Loft or Glasshouse Conservatory',
    food: `Chef-curated 4-course tasting menu with pairing suggestions and personalized printed menus named after their jokes.`,
    decor: `Minimalist candle-lit long table, eucalyptus runner, warm amber up-lighting, and projector screen for memory video.`,
    cake: `Belgian chocolate ganache or fruit entremet with gold leaf leafing.`,
    gift: `A personalized engraved luxury keepsake or custom illustrated art piece.`,
    activities: [
      'Secret projection tribute video while they walk into the private room',
      'Toast speeches from each guest with specific anecdotes',
      'The "Chapter Menu" tasting experience with chef introductions',
      'Group Polaroid keepsake photo session',
    ],
    guestExperience: `Guests enjoy pre-dinner signature canapés while waiting in an adjacent lounge, then slip into their assigned seats.`,
    surpriseReveal: `They believe they are attending an ordinary business dinner or two-person reservation, and are led to a private door that swings open to roaring cheers.`,
    timeline: [
      { time: '04:30 PM', activity: 'Private dining room table dressing & AV setup' },
      { time: '05:45 PM', activity: 'Sommelier and catering briefing' },
      { time: '06:30 PM', activity: 'All ${guestCount} guests gather in private alcove' },
      { time: '07:10 PM', activity: 'Surprise entrance & welcome toast' },
      { time: '07:35 PM', activity: 'Dinner service & chapter speeches' },
      { time: '09:00 PM', activity: 'Dessert tasting and video montage presentation' },
    ],
    budgetBreakdown: [
      { category: 'Private Dining Space', amount: Math.round(budgetPlan.categories.venue * 1.1), tier: 'Essential', reason: 'Exclusive hire of private room' },
      { category: 'Chef Tasting Menu', amount: Math.round(budgetPlan.categories.food * 1.05), tier: 'Essential', reason: 'Multi-course menu with beverages' },
      { category: 'Artisanal Entremet', amount: budgetPlan.categories.cake, tier: 'Essential', reason: 'Signature patisserie presentation' },
      { category: 'Candle & Floral Styling', amount: Math.round(budgetPlan.categories.decor * 0.8), tier: 'Recommended', reason: 'Atmospheric table styling' },
      { category: 'Keepsake Portrait/Gift', amount: budgetPlan.categories.gift, tier: 'Recommended', reason: 'Framed custom family artwork' },
    ],
    savingsOpportunities: [
      'Selecting a set family-style banquet rather than a 4-course plated menu saves ₹2,200',
      'Bringing your own customized cupcakes can save ₹900',
    ],
  };

  const plan3: SurprisePlan = {
    id: 'plan-3',
    name: 'Home Cinema & Cozy Lounge Surprise',
    subtitle: `Relaxed, intimate, and high-impact celebration with cozy vibes`,
    bestFor: 'Someone who prefers comfortable, pressure-free intimate vibes',
    estimatedBudget: Math.round(budget * 0.68),
    description: `A magically transformed living room or cozy private studio with fairy lights, plush floor cushions, a projector showing their favorite film & childhood videos, followed by surprise doorstep catering.`,
    whyItFits: `Specifically avoids loud venues and crowds, keeping the focus entirely on comfort, warmth, and laughter.`,
    venueType: 'Home Living Room Transformation / Private Media Lounge',
    food: `Artisanal gourmet pizzas, DIY taco/tapas station, dessert fondue, and custom themed popcorn tubs.`,
    decor: `Boho floor rug layering, fairy light canopy tent, velvet throw pillows, and personalized cinematic movie tickets for every guest.`,
    cake: `Vintage heart-style or cinematic reel cake.`,
    gift: `A personalized vinyl record or cozy embroidered cashmere throw with milestone coordinates.`,
    activities: [
      'Doorbell rings: custom delivery box containing their cinema ticket',
      'Surprise movie trailer starring video wishes from out-of-town friends',
      'Board games & cozy storytelling session',
      'Gourmet midnight snack delivery and dessert bar',
    ],
    guestExperience: `Guests arrive casually in comfortable attire, slip off their shoes, and prepare popcorn bags before the honoree arrives.`,
    surpriseReveal: `They walk through their own front door expecting an empty house, greeted by soft ambient lighting, movie score music, and their closest friends grinning from cozy floor cushions.`,
    timeline: [
      { time: '03:30 PM', activity: 'Living room rearrangement and projector alignment' },
      { time: '05:00 PM', activity: 'Fairy lights and cushion lounge setup' },
      { time: '06:00 PM', activity: 'Gourmet bites delivered & kept warm' },
      { time: '06:40 PM', activity: 'Guests settle into silent waiting positions' },
      { time: '07:00 PM', activity: 'Door opens — trailer intro plays on screen!' },
      { time: '07:20 PM', activity: 'Feast begins with personalized movie treats' },
    ],
    budgetBreakdown: [
      { category: 'Venue (Home/Clubhouse)', amount: Math.round(budgetPlan.categories.venue * 0.3), tier: 'Optional', reason: 'Zero or minimal rental cost' },
      { category: 'Gourmet Delivery Feast', amount: Math.round(budgetPlan.categories.food * 0.9), tier: 'Essential', reason: 'High quality food from their favorite local kitchen' },
      { category: 'Specialty Cake', amount: budgetPlan.categories.cake, tier: 'Essential', reason: 'Themed celebration cake' },
      { category: 'Boho Cozy Decor & Projector', amount: Math.round(budgetPlan.categories.decor * 1.1), tier: 'Recommended', reason: 'Fairy lights, cushions, projector hire' },
      { category: 'Special Keepsake Gift', amount: Math.round(budgetPlan.categories.gift * 1.3), tier: 'Recommended', reason: 'Invested more heavily into a premium gift' },
    ],
    savingsOpportunities: [
      'Using an existing smart TV or borrowed projector saves ₹2,000 on AV rental',
      'Saves the entire venue fee, leaving huge headroom for a luxury gift',
    ],
  };

  // Nearby recommendations with Haversine math around user coordinates
  const userLat = location.lat || 19.076;
  const userLng = location.lng || 72.8777;

  // Realistic nearby venue vendors with slight random offsets
  const sampleVenues = [
    {
      name: 'Skyline Terrace & Garden Loft',
      cat: 'venue' as const,
      latOffset: 0.015,
      lngOffset: 0.012,
      priceRange: '₹₹' as const,
      cost: Math.round(budgetPlan.categories.venue * 0.9),
      rating: 4.9,
      reviews: 142,
      suitable: ['Birthday', 'Anniversary', `${Math.max(4, guestCount - 4)}–${guestCount + 10} guests`],
      features: ['Private Terrace', 'Acoustic Sound System', 'Fairy Light Setup', 'Valet Parking'],
      why: `Located just minutes away with a private open-air terrace that accommodates ${guestCount} guests peacefully.`,
    },
    {
      name: 'The Glasshouse Conservatory Dining',
      cat: 'restaurant' as const,
      latOffset: -0.018,
      lngOffset: 0.021,
      priceRange: '₹₹₹' as const,
      cost: Math.round(budgetPlan.categories.food * 0.95),
      rating: 4.8,
      reviews: 98,
      suitable: ['Private Dining', 'Celebration', 'Romantic & Family'],
      features: ['Private Room Available', 'Custom Menu Printing', 'Wine & Cocktails', 'Ambient Lighting'],
      why: 'Specializes in private celebration dining and allows covert decoration setup before arrival.',
    },
    {
      name: 'Artisan Pastry & Bloom Studio',
      cat: 'cake' as const,
      latOffset: 0.008,
      lngOffset: -0.009,
      priceRange: '₹₹' as const,
      cost: budgetPlan.categories.cake,
      rating: 4.95,
      reviews: 210,
      suitable: ['Custom Themed Cakes', 'Eggless Available', 'Fresh Flowers'],
      features: ['Same-day Coordinated Delivery', 'Custom Flavor Consult', 'Handmade Toppers'],
      why: `Known for handcrafted cakes inspired by ${mainLove} and punctual surprise delivery.`,
    },
    {
      name: 'Aura Event Stylists & Memory Decor',
      cat: 'decor' as const,
      latOffset: 0.024,
      lngOffset: -0.015,
      priceRange: '₹₹' as const,
      cost: budgetPlan.categories.decor,
      rating: 4.85,
      reviews: 76,
      suitable: ['Fairy Lights', 'Polaroid Memory Walls', 'Floral Centerpieces'],
      features: ['Quick 90-min Setup', 'Eco-friendly Materials', 'Teardown Included'],
      why: 'Specializes in intimate surprise ambiance setups without damaging walls or surfaces.',
    },
    {
      name: 'Golden Hour Candid Photography',
      cat: 'photography' as const,
      latOffset: -0.012,
      lngOffset: -0.018,
      priceRange: '₹₹' as const,
      cost: Math.round(budget * 0.15),
      rating: 4.9,
      reviews: 114,
      suitable: ['Surprise Reveal Capture', 'Family Portraits', 'Short Reel Highlight'],
      features: ['Covert Lens (Paparazzi Style)', '48-hr Photo Delivery', 'Edited Video Clip'],
      why: 'Expert in hiding until the surprise reveal moment to capture authentic tears and smiles.',
    },
    {
      name: 'Bloom & Petal Botanical Bar',
      cat: 'flowers' as const,
      latOffset: 0.005,
      lngOffset: 0.007,
      priceRange: '₹' as const,
      cost: Math.round(budget * 0.06),
      rating: 4.75,
      reviews: 89,
      suitable: ['Custom Bouquets', 'Table Runners', 'Petal Pathways'],
      features: ['Fresh Exotic Stems', 'Handwritten Card Service', 'Express Delivery'],
      why: 'Matches the color palette of the garden and table settings seamlessly.',
    },
  ];

  const recommendations: Recommendation[] = sampleVenues.map((v, idx) => {
    const lat = userLat + v.latOffset;
    const lng = userLng + v.lngOffset;
    const dist = calculateHaversineDistance(userLat, userLng, lat, lng);
    const travelTime = estimateTravelTimeMinutes(dist);

    const distScore = Math.max(70, Math.min(99, Math.round(100 - dist * 3.5)));
    const budgetScore = Math.max(75, Math.min(98, Math.round(95 - (Math.abs(v.cost - budget * 0.2) / budget) * 20)));
    const matchScore = Math.round(distScore * 0.3 + budgetScore * 0.3 + 95 * 0.4);

    return {
      id: `rec-${idx + 1}`,
      name: v.name,
      category: v.cat,
      lat,
      lng,
      address: `${Math.round(dist * 1.5 + 4)} High Street, ${location.name.split(',')[0]}`,
      distanceKm: dist,
      travelTimeMin: travelTime,
      priceRange: v.priceRange,
      estimatedCost: v.cost,
      rating: v.rating,
      reviewsCount: v.reviews,
      suitableFor: v.suitable,
      features: v.features,
      whyRecommended: v.why,
      matchScore,
      matchBreakdown: {
        budget: budgetScore,
        distance: distScore,
        preferences: 96,
        guestCapacity: 92,
      },
      bookingAvailable: true,
    };
  });

  const coverStory = `We're meeting up for a quiet early evening coffee or tea to catch up on a quick errand before heading home. Make sure to wear something nice for a casual photo!`;

  const guestTasks = [
    { task: 'Bring 1-2 printed childhood or favorite funny photos with them', defaultAssignee: 'Family Member' },
    { task: `Arrive strictly by 06:15 PM so they don't see anyone outside`, defaultAssignee: 'All Guests' },
    { task: 'Pick up the custom cake from bakery at 04:30 PM and store in AC room', defaultAssignee: 'Close Friend' },
    { task: 'Assist decorator with memory polaroid wall placement', defaultAssignee: 'Sibling' },
    { task: 'Cue the audio playlist right as the host sends the "ENTERING" text', defaultAssignee: 'Colleague' },
  ];

  const initialTimeline: TimelineItem[] = plan1.timeline.map((step, idx) => ({
    id: `tl-${idx + 1}`,
    time: step.time,
    title: step.activity,
    description: step.note || 'Coordinated by host',
    isCompleted: false,
  }));

  return {
    eventSummary: {
      theme: `${celebration} Celebration for ${relationship}`,
      mood: 'Warm, emotional, joyful and pressure-free',
      personalityHighlights: [
        `Loves ${loves.slice(0, 3).join(', ')}`,
        `Thrives in intimate atmospheres rather than noisy chaos`,
        `Appreciates personalized thoughtful gestures`,
      ],
    },
    budgetPlan,
    surprisePlans: [plan1, plan2, plan3],
    recommendations,
    coverStory,
    guestTasks,
    timeline: initialTimeline,
  };
}
