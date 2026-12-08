import { useState, useEffect, useCallback } from 'react';
import { Recommendation, SurpriseEvent, SurprisePlan } from '../types';
import { getActiveEvent, getEventById, getEvents, updateEvent } from './storage';

export type BudgetChangeType = 'added' | 'removed' | 'swapped' | 'optimized' | 'plan_selected';

export interface BudgetChangeEvent {
  eventId: string;
  type: BudgetChangeType;
  vendorName: string;
  vendorCategory: string;
  amount: number;
  remainingBefore: number;
  remainingAfter: number;
  diff: number; // positive if funds freed up, negative if funds consumed
  timestamp: number;
}

export interface LiveBudgetState {
  totalBudget: number;
  totalCommitted: number;
  remainingFunds: number;
  percentUtilized: number;
  isOverBudget: boolean;
  overAmount: number;
  selectedVenue: Recommendation | null;
  selectedAddOns: Recommendation[];
  allCommittedVendors: Recommendation[];
  categorySpend: {
    venue: number;
    food: number;
    cake: number;
    decor: number;
    photography: number;
    flowers: number;
    gift: number;
    other: number;
  };
}

// In-memory pub/sub listener bus
type BudgetListener = (event: BudgetChangeEvent, state: LiveBudgetState) => void;
const listeners = new Set<BudgetListener>();

export function subscribeBudgetSync(listener: BudgetListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function notifyBudgetSync(event: BudgetChangeEvent, state: LiveBudgetState) {
  // 1. Notify direct JS listeners
  listeners.forEach((fn) => {
    try {
      fn(event, state);
    } catch (err) {
      console.error('Error notifying budget sync subscriber', err);
    }
  });

  // 2. Dispatch browser custom event for decoupled UI listeners
  if (typeof window !== 'undefined') {
    try {
      window.dispatchEvent(
        new CustomEvent('budget-sync-event', {
          detail: { event, state },
        })
      );
    } catch {}
  }
}

/**
 * Recalculates live budget metrics from an event's active selections
 */
export function calculateLiveBudget(event?: SurpriseEvent | null): LiveBudgetState {
  if (!event || !event.questionnaire) {
    return {
      totalBudget: 15000,
      totalCommitted: 0,
      remainingFunds: 15000,
      percentUtilized: 0,
      isOverBudget: false,
      overAmount: 0,
      selectedVenue: null,
      selectedAddOns: [],
      allCommittedVendors: [],
      categorySpend: {
        venue: 0,
        food: 0,
        cake: 0,
        decor: 0,
        photography: 0,
        flowers: 0,
        gift: 0,
        other: 0,
      },
    };
  }

  const totalBudget = event.questionnaire.budget || 15000;
  const selectedVenue = event.selectedVenue || null;
  const selectedAddOns = (event.selectedAddOns || []).filter(Boolean);

  const allCommitted: Recommendation[] = [];
  if (selectedVenue) {
    allCommitted.push(selectedVenue);
  }
  allCommitted.push(...selectedAddOns);

  const venueCost = selectedVenue ? (selectedVenue.estimatedCost || 0) : 0;
  const addOnsCost = selectedAddOns.reduce((acc, curr) => acc + (curr?.estimatedCost || 0), 0);
  
  // If no custom venue/addons selected yet, use selected plan base cost as baseline
  let totalCommitted = venueCost + addOnsCost;
  if (totalCommitted === 0 && event.selectedPlanId && event.generatedPlans?.length) {
    const selPlan = event.generatedPlans.find((p) => p.id === event.selectedPlanId);
    if (selPlan) {
      totalCommitted = selPlan.estimatedBudget;
    }
  }

  const remainingFunds = totalBudget - totalCommitted;
  const isOverBudget = remainingFunds < 0;
  const overAmount = isOverBudget ? Math.abs(remainingFunds) : 0;
  const percentUtilized = Math.min(100, Math.round((totalCommitted / totalBudget) * 100));

  // Compute category spend
  const categorySpend = {
    venue: selectedVenue?.category === 'venue' ? (selectedVenue.estimatedCost || 0) : 0,
    food:
      selectedVenue?.category === 'restaurant'
        ? (selectedVenue.estimatedCost || 0)
        : selectedAddOns
            .filter((a) => a && a.category === 'restaurant')
            .reduce((sum, a) => sum + (a.estimatedCost || 0), 0),
    cake: selectedAddOns
      .filter((a) => a && a.category === 'cake')
      .reduce((sum, a) => sum + (a.estimatedCost || 0), 0),
    decor: selectedAddOns
      .filter((a) => a && a.category === 'decor')
      .reduce((sum, a) => sum + (a.estimatedCost || 0), 0),
    photography: selectedAddOns
      .filter((a) => a && a.category === 'photography')
      .reduce((sum, a) => sum + (a.estimatedCost || 0), 0),
    flowers: selectedAddOns
      .filter((a) => a && a.category === 'flowers')
      .reduce((sum, a) => sum + (a.estimatedCost || 0), 0),
    gift: selectedAddOns
      .filter((a) => a && a.category === 'gift')
      .reduce((sum, a) => sum + (a.estimatedCost || 0), 0),
    other: selectedAddOns
      .filter(
        (a) =>
          a &&
          !['restaurant', 'cake', 'decor', 'photography', 'flowers', 'gift'].includes(
            a.category
          )
      )
      .reduce((sum, a) => sum + (a.estimatedCost || 0), 0),
  };

  return {
    totalBudget,
    totalCommitted,
    remainingFunds,
    percentUtilized,
    isOverBudget,
    overAmount,
    selectedVenue,
    selectedAddOns,
    allCommittedVendors: allCommitted,
    categorySpend,
  };
}

/**
 * Calculates real-time cost for an individual SurprisePlanCard
 * taking into account currently active venue and service add-ons
 */
export function calculatePlanLiveCost(
  plan: SurprisePlan,
  event?: SurpriseEvent | null
): {
  liveCost: number;
  baseCost: number;
  diffFromBase: number;
  remainingFunds: number;
  isOverBudget: boolean;
  venueCost: number;
  addOnsCost: number;
  activeSelectionsCount: number;
} {
  const baseCost = plan.estimatedBudget;
  const totalBudget = event?.questionnaire?.budget || 15000;

  if (!event) {
    return {
      liveCost: baseCost,
      baseCost,
      diffFromBase: 0,
      remainingFunds: totalBudget - baseCost,
      isOverBudget: totalBudget - baseCost < 0,
      venueCost: plan.budgetBreakdown.find((b) => b.category === 'Venue')?.amount || 0,
      addOnsCost: 0,
      activeSelectionsCount: 0,
    };
  }

  const selectedVenue = event.selectedVenue || null;
  const selectedAddOns = (event.selectedAddOns || []).filter(Boolean);

  const venueCost = selectedVenue ? selectedVenue.estimatedCost : 0;
  const addOnsCost = selectedAddOns.reduce((acc, a) => acc + (a.estimatedCost || 0), 0);
  const activeSelectionsCount = (selectedVenue ? 1 : 0) + selectedAddOns.length;

  let liveCost = baseCost;

  if (activeSelectionsCount > 0) {
    // If user has chosen a specific venue, swap out base venue allocation
    const baseVenueAllocation =
      plan.budgetBreakdown.find((b) => b.category === 'Venue')?.amount || Math.round(baseCost * 0.35);

    if (selectedVenue) {
      liveCost = liveCost - baseVenueAllocation + venueCost;
    }

    // Add selected add-on services
    // If the plan already had decor/cake, adjust incrementally
    liveCost += addOnsCost;
  }

  const diffFromBase = liveCost - baseCost;
  const remainingFunds = totalBudget - liveCost;
  const isOverBudget = remainingFunds < 0;

  return {
    liveCost,
    baseCost,
    diffFromBase,
    remainingFunds,
    isOverBudget,
    venueCost: venueCost || (plan.budgetBreakdown.find((b) => b.category === 'Venue')?.amount || 0),
    addOnsCost,
    activeSelectionsCount,
  };
}

/**
 * Adds a vendor to an event plan and synchronizes the budget across the app
 */
export function addVendorToPlan(
  eventId: string,
  vendor: Recommendation
): { event: SurpriseEvent; state: LiveBudgetState } {
  const event = getEventById(eventId) || getActiveEvent();
  const prevState = calculateLiveBudget(event);

  let updatedEvent: SurpriseEvent;

  if (vendor.category === 'venue' || vendor.category === 'restaurant') {
    updatedEvent = {
      ...event,
      selectedVenue: vendor,
    };
  } else {
    const existing = event.selectedAddOns || [];
    if (!existing.some((x) => x.id === vendor.id)) {
      updatedEvent = {
        ...event,
        selectedAddOns: [...existing, vendor],
      };
    } else {
      updatedEvent = event;
    }
  }

  // Update booking cost
  const nextState = calculateLiveBudget(updatedEvent);
  if (updatedEvent.booking) {
    updatedEvent.booking = {
      ...updatedEvent.booking,
      venueName: updatedEvent.selectedVenue?.name || updatedEvent.booking.venueName,
      estimatedCost: nextState.totalCommitted,
      selectedAddOns: updatedEvent.selectedAddOns.map((a) => ({
        id: a.id,
        name: a.name,
        category: a.category,
        cost: a.estimatedCost,
      })),
    };
  }

  updateEvent(updatedEvent);

  const diff = prevState.remainingFunds - nextState.remainingFunds; // spent extra funds
  notifyBudgetSync(
    {
      eventId,
      type: 'added',
      vendorName: vendor.name,
      vendorCategory: vendor.category,
      amount: vendor.estimatedCost,
      remainingBefore: prevState.remainingFunds,
      remainingAfter: nextState.remainingFunds,
      diff: -diff, // negative to show funds deducted
      timestamp: Date.now(),
    },
    nextState
  );

  return { event: updatedEvent, state: nextState };
}

/**
 * Removes a vendor from an event plan and synchronizes the budget across the app
 */
export function removeVendorFromPlan(
  eventId: string,
  vendorId: string
): { event: SurpriseEvent; state: LiveBudgetState; removedVendor: Recommendation | null } {
  const event = getEventById(eventId) || getActiveEvent();
  const prevState = calculateLiveBudget(event);

  let removedVendor: Recommendation | null = null;
  let updatedEvent: SurpriseEvent = { ...event };

  if (event.selectedVenue && event.selectedVenue.id === vendorId) {
    removedVendor = event.selectedVenue;
    // Clear venue
    updatedEvent.selectedVenue = undefined;
  } else {
    const found = event.selectedAddOns.find((a) => a.id === vendorId);
    if (found) {
      removedVendor = found;
      updatedEvent.selectedAddOns = event.selectedAddOns.filter((a) => a.id !== vendorId);
    }
  }

  const nextState = calculateLiveBudget(updatedEvent);
  if (updatedEvent.booking) {
    updatedEvent.booking = {
      ...updatedEvent.booking,
      venueName: updatedEvent.selectedVenue?.name || 'Venue not chosen',
      estimatedCost: nextState.totalCommitted,
      selectedAddOns: updatedEvent.selectedAddOns.map((a) => ({
        id: a.id,
        name: a.name,
        category: a.category,
        cost: a.estimatedCost,
      })),
    };
  }

  updateEvent(updatedEvent);

  const amountFreed = removedVendor ? removedVendor.estimatedCost : 0;
  notifyBudgetSync(
    {
      eventId,
      type: 'removed',
      vendorName: removedVendor?.name || 'Vendor',
      vendorCategory: removedVendor?.category || 'Service',
      amount: amountFreed,
      remainingBefore: prevState.remainingFunds,
      remainingAfter: nextState.remainingFunds,
      diff: amountFreed, // positive to show funds freed
      timestamp: Date.now(),
    },
    nextState
  );

  return { event: updatedEvent, state: nextState, removedVendor };
}

/**
 * Selects a plan for an event and synchronizes the budget
 */
export function selectEventPlan(
  eventId: string,
  plan: SurprisePlan
): { event: SurpriseEvent; state: LiveBudgetState } {
  const event = getEventById(eventId) || getActiveEvent();
  const prevState = calculateLiveBudget(event);

  const updatedEvent: SurpriseEvent = {
    ...event,
    selectedPlanId: plan.id,
    timeline: plan.timeline.map((step, idx) => ({
      id: `tl_${idx + 1}`,
      time: step.time,
      title: step.activity,
      description: step.note || 'Assigned to host',
      isCompleted: false,
    })),
  };

  const nextState = calculateLiveBudget(updatedEvent);
  updateEvent(updatedEvent);

  notifyBudgetSync(
    {
      eventId,
      type: 'plan_selected',
      vendorName: plan.name,
      vendorCategory: 'Plan',
      amount: plan.estimatedBudget,
      remainingBefore: prevState.remainingFunds,
      remainingAfter: nextState.remainingFunds,
      diff: prevState.remainingFunds - nextState.remainingFunds,
      timestamp: Date.now(),
    },
    nextState
  );

  return { event: updatedEvent, state: nextState };
}

/**
 * React Hook for Real-Time Budget Synchronization on any page or dashboard
 */
export function useBudgetSync(initialEvent?: SurpriseEvent | null) {
  const [event, setEvent] = useState<SurpriseEvent>(() => initialEvent || getActiveEvent());
  const [budgetState, setBudgetState] = useState<LiveBudgetState>(() =>
    calculateLiveBudget(initialEvent || getActiveEvent())
  );
  const [lastChangeEvent, setLastChangeEvent] = useState<BudgetChangeEvent | null>(null);
  const [isHighlighting, setIsHighlighting] = useState(false);
  const [highlightType, setHighlightType] = useState<'surplus' | 'consumed' | null>(null);

  // Keep state synced when initialEvent prop changes
  useEffect(() => {
    if (initialEvent) {
      setEvent(initialEvent);
      setBudgetState(calculateLiveBudget(initialEvent));
    }
  }, [initialEvent]);

  // Subscribe to real-time sync events across the entire application
  useEffect(() => {
    let highlightTimer: any = null;

    const handleSyncChange = (change: BudgetChangeEvent, nextState: LiveBudgetState) => {
      const currentEventId = initialEvent?.id || event.id;
      if (!currentEventId || change.eventId === currentEventId) {
        setBudgetState(nextState);
        setLastChangeEvent(change);
        setIsHighlighting(true);
        setHighlightType(change.diff >= 0 ? 'surplus' : 'consumed');

        // Refresh event
        const fresh = getEventById(change.eventId);
        if (fresh) {
          setEvent(fresh);
        }

        clearTimeout(highlightTimer);
        highlightTimer = setTimeout(() => {
          setIsHighlighting(false);
        }, 2600);
      }
    };

    const unsubscribe = subscribeBudgetSync(handleSyncChange);

    // Also listen to window events
    const windowListener = (e: any) => {
      if (e.detail?.event && e.detail?.state) {
        handleSyncChange(e.detail.event, e.detail.state);
      }
    };
    window.addEventListener('budget-sync-event', windowListener);

    return () => {
      unsubscribe();
      window.removeEventListener('budget-sync-event', windowListener);
      clearTimeout(highlightTimer);
    };
  }, [initialEvent, event.id]);

  const addVendor = useCallback(
    (vendor: Recommendation) => {
      const res = addVendorToPlan(event.id, vendor);
      setEvent(res.event);
      setBudgetState(res.state);
    },
    [event.id]
  );

  const removeVendor = useCallback(
    (vendorId: string) => {
      const res = removeVendorFromPlan(event.id, vendorId);
      setEvent(res.event);
      setBudgetState(res.state);
    },
    [event.id]
  );

  const selectPlan = useCallback(
    (plan: SurprisePlan) => {
      const res = selectEventPlan(event.id, plan);
      setEvent(res.event);
      setBudgetState(res.state);
    },
    [event.id]
  );

  return {
    event,
    budgetState,
    lastChangeEvent,
    isHighlighting,
    highlightType,
    addVendor,
    removeVendor,
    selectPlan,
  };
}

/**
 * Hook for Individual Plan Cards to track real-time cost updates
 */
export function usePlanLiveCost(plan: SurprisePlan, currentEvent?: SurpriseEvent | null) {
  const [event, setEvent] = useState<SurpriseEvent | null>(() => currentEvent || getActiveEvent());
  const [metrics, setMetrics] = useState(() => calculatePlanLiveCost(plan, currentEvent || getActiveEvent()));
  const [isHighlighting, setIsHighlighting] = useState(false);
  const [highlightType, setHighlightType] = useState<'surplus' | 'consumed' | null>(null);

  useEffect(() => {
    if (currentEvent) {
      setEvent(currentEvent);
      setMetrics(calculatePlanLiveCost(plan, currentEvent));
    }
  }, [currentEvent, plan]);

  useEffect(() => {
    let timer: any = null;

    const handleSync = (change: BudgetChangeEvent) => {
      const targetId = currentEvent?.id || event?.id;
      if (!targetId || change.eventId === targetId) {
        const fresh = getEventById(change.eventId);
        if (fresh) {
          setEvent(fresh);
          setMetrics(calculatePlanLiveCost(plan, fresh));
          setIsHighlighting(true);
          setHighlightType(change.diff >= 0 ? 'surplus' : 'consumed');

          clearTimeout(timer);
          timer = setTimeout(() => {
            setIsHighlighting(false);
          }, 2600);
        }
      }
    };

    const unsubscribe = subscribeBudgetSync(handleSync);
    return () => {
      unsubscribe();
      clearTimeout(timer);
    };
  }, [currentEvent, event?.id, plan]);

  return {
    ...metrics,
    event,
    isHighlighting,
    highlightType,
  };
}
