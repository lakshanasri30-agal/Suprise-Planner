export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
}

export type RelationshipType =
  | 'Partner'
  | 'Mom'
  | 'Dad'
  | 'Friend'
  | 'Sibling'
  | 'Colleague'
  | 'Other';

export type CelebrationType =
  | 'Birthday'
  | 'Anniversary'
  | 'Proposal'
  | 'Farewell'
  | 'Achievement'
  | 'Graduation'
  | 'Just Because'
  | 'Other';

export interface LocationInfo {
  name: string;
  lat: number;
  lng: number;
  isGeo?: boolean;
}

export interface QuestionnaireData {
  relationship: RelationshipType;
  celebration: CelebrationType;
  about: string;
  loves: string[];
  avoid: string;
  guestCount: number;
  date: string;
  location: LocationInfo;
  budget: number;
}

export interface BudgetBreakdownItem {
  category: string;
  amount: number;
  tier: 'Essential' | 'Recommended' | 'Optional';
  reason: string;
}

export interface BudgetPlan {
  total: number;
  categories: {
    venue: number;
    food: number;
    cake: number;
    decor: number;
    gift: number;
    transport: number;
    buffer: number;
  };
  explanations: Record<string, string>;
  priorities: Record<string, 'Essential' | 'Recommended' | 'Optional'>;
}

export interface PlanTimelineStep {
  time: string;
  activity: string;
  note?: string;
}

export interface SurprisePlan {
  id: string;
  name: string;
  subtitle: string;
  bestFor: string;
  estimatedBudget: number;
  description: string;
  whyItFits: string;
  venueType: string;
  food: string;
  decor: string;
  cake: string;
  gift: string;
  activities: string[];
  guestExperience: string;
  surpriseReveal: string;
  timeline: PlanTimelineStep[];
  budgetBreakdown: BudgetBreakdownItem[];
  savingsOpportunities: string[];
}

export type RecommendationCategory =
  | 'venue'
  | 'restaurant'
  | 'cake'
  | 'decor'
  | 'flowers'
  | 'photography'
  | 'gift'
  | 'activity';

export interface Recommendation {
  id: string;
  name: string;
  category: RecommendationCategory;
  lat: number;
  lng: number;
  address: string;
  distanceKm: number;
  travelTimeMin: number;
  priceRange: '₹' | '₹₹' | '₹₹₹' | '₹₹₹₹';
  estimatedCost: number;
  rating: number;
  reviewsCount: number;
  suitableFor: string[];
  features: string[];
  whyRecommended: string;
  matchScore: number;
  matchBreakdown: {
    budget: number;
    distance: number;
    preferences: number;
    guestCapacity: number;
  };
  imageUrl?: string;
  bookingAvailable?: boolean;
}

export interface Guest {
  id: string;
  name: string;
  contact: string;
  status: 'Confirmed' | 'Pending' | 'Declined';
  task: string;
  taskCompleted: boolean;
}

export interface TimelineItem {
  id: string;
  time: string;
  title: string;
  description: string;
  assignee?: string;
  isCompleted: boolean;
}

export interface BookingRequest {
  id: string;
  eventId: string;
  status: 'Draft' | 'Requested' | 'Confirmed' | 'Cancelled';
  venueId?: string;
  venueName: string;
  date: string;
  time: string;
  guestCount: number;
  estimatedCost: number;
  selectedAddOns: {
    id: string;
    name: string;
    category: string;
    cost: number;
  }[];
  notes: string;
  createdAt: string;
}

export interface MemoryPost {
  id: string;
  author: string;
  type: 'photo' | 'message' | 'memory';
  content: string;
  photoUrl?: string;
  timestamp: string;
}

export interface MemoryCapsule {
  id: string;
  eventId: string;
  title: string;
  date: string;
  coverPhoto?: string;
  posts: MemoryPost[];
}

export interface SurpriseEvent {
  id: string;
  userId: string;
  title: string;
  createdAt: string;
  status: 'planning' | 'booked' | 'ready' | 'completed';
  questionnaire: QuestionnaireData;
  aiBudgetPlan: BudgetPlan;
  generatedPlans: SurprisePlan[];
  selectedPlanId?: string;
  selectedVenue?: Recommendation;
  selectedAddOns: Recommendation[];
  recommendations: Recommendation[];
  coverStory: string;
  isSecretModeEnabled: boolean;
  secretCode: string;
  booking: BookingRequest;
  guests: Guest[];
  timeline: TimelineItem[];
  memoryCapsule?: MemoryCapsule;
}

export interface AIGenerationResponse {
  eventSummary: {
    theme: string;
    mood: string;
    personalityHighlights: string[];
  };
  budgetPlan: BudgetPlan;
  surprisePlans: SurprisePlan[];
  recommendations: Recommendation[];
  coverStory: string;
  guestTasks: { task: string; defaultAssignee?: string }[];
  timeline: TimelineItem[];
}
