"use client";

// Simple 3-button Leitner scheduler for the flashcard deck, persisted in
// localStorage keyed by a stable hash of the card's term text (see lib/hash.ts)
// so progress survives re-generating the same deck.

export type Rating = "again" | "hard" | "good";

export interface CardState {
  box: number; // 0 = "no idea", 1 = "shaky", 2+ = consecutive "knew it" streak
  lastReviewed: number; // epoch ms
  dueAt: number; // epoch ms
}

type LeitnerStore = Record<string, CardState>;

const STORAGE_KEY = "lernary:leitner";
const DAY_MS = 24 * 60 * 60 * 1000;

// Interval (in days) before a card comes due again, indexed by consecutive
// "knew it" streak length. Each further "Knew it" pushes the card out more.
const GOOD_INTERVALS_DAYS = [3, 7, 14, 30, 60, 90];
const HARD_INTERVAL_DAYS = 2;

function loadStore(): LeitnerStore {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as LeitnerStore) : {};
  } catch {
    return {};
  }
}

function saveStore(store: LeitnerStore) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // localStorage unavailable (private browsing, quota) — progress just won't persist.
  }
}

export function getCardState(cardId: string): CardState | undefined {
  return loadStore()[cardId];
}

export function isDue(state: CardState | undefined, now: number = Date.now()): boolean {
  return !state || state.dueAt <= now;
}

export function rateCard(cardId: string, rating: Rating, now: number = Date.now()): CardState {
  const store = loadStore();
  const prev = store[cardId];

  let next: CardState;
  if (rating === "again") {
    next = { box: 0, lastReviewed: now, dueAt: now };
  } else if (rating === "hard") {
    next = { box: 1, lastReviewed: now, dueAt: now + HARD_INTERVAL_DAYS * DAY_MS };
  } else {
    const prevStreak = prev && prev.box >= 2 ? prev.box - 1 : 0;
    const streak = Math.min(prevStreak + 1, GOOD_INTERVALS_DAYS.length);
    const days = GOOD_INTERVALS_DAYS[streak - 1];
    next = { box: streak + 1, lastReviewed: now, dueAt: now + days * DAY_MS };
  }

  store[cardId] = next;
  saveStore(store);
  return next;
}

/**
 * Orders cards so due cards (including ones never reviewed) come first,
 * earliest-due first, followed by not-yet-due cards, earliest-due-next first.
 */
export function sortByDue<T extends { id: string }>(cards: T[], now: number = Date.now()): T[] {
  const store = loadStore();
  const withState = cards.map((card) => ({ card, state: store[card.id] }));

  const due = withState.filter(({ state }) => isDue(state, now));
  const notDue = withState.filter(({ state }) => !isDue(state, now));

  due.sort((a, b) => (a.state?.dueAt ?? 0) - (b.state?.dueAt ?? 0));
  notDue.sort((a, b) => (a.state!.dueAt) - (b.state!.dueAt));

  return [...due, ...notDue].map(({ card }) => card);
}
