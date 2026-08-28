"use client";

import { useState } from "react";
import type { Flashcard } from "@/lib/schema";
import { rateCard, sortByDue, type Rating } from "@/lib/leitner";

interface FlashcardsViewProps {
  cards: Flashcard[];
}

const RATINGS: { rating: Rating; label: string }[] = [
  { rating: "again", label: "No idea" },
  { rating: "hard", label: "Shaky" },
  { rating: "good", label: "Knew it" },
];

export default function FlashcardsView({ cards }: FlashcardsViewProps) {
  const [deck, setDeck] = useState<Flashcard[]>(() => sortByDue(cards));
  const [index, setIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [reviewed, setReviewed] = useState(0);

  const startNewSession = () => {
    setDeck(sortByDue(cards));
    setIndex(0);
    setIsFlipped(false);
    setReviewed(0);
  };

  if (index >= deck.length) {
    return (
      <div className="mx-auto flex w-full max-w-xl flex-col items-center gap-4 rounded-lg border border-line bg-paper-raised p-10 text-center">
        <p className="font-serif text-2xl text-ink">Session complete</p>
        <p className="text-ink-muted">You reviewed {reviewed} card{reviewed === 1 ? "" : "s"}.</p>
        <button
          type="button"
          onClick={startNewSession}
          className="mt-2 rounded-full bg-accent px-6 py-2 font-serif text-paper-raised hover:opacity-90"
        >
          Start another session
        </button>
      </div>
    );
  }

  const card = deck[index];

  const handleRate = (rating: Rating) => {
    rateCard(card.id, rating);
    setReviewed((r) => r + 1);
    setIsFlipped(false);
    setIndex((i) => i + 1);
  };

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col items-center">
      <p className="mb-4 text-sm text-ink-muted">
        Card {index + 1} of {deck.length}
      </p>

      <button
        type="button"
        onClick={() => setIsFlipped((f) => !f)}
        className="flex min-h-64 w-full flex-col items-center justify-center rounded-xl border border-line bg-paper-raised p-10 text-center shadow-sm"
      >
        {isFlipped ? (
          <p className="font-sans text-lg leading-relaxed text-ink">{card.definition}</p>
        ) : (
          <p className="font-serif text-3xl text-ink">{card.term}</p>
        )}
        <span className="mt-6 text-xs uppercase tracking-wide text-ink-muted">
          {isFlipped ? "Click to flip back" : "Click to reveal"}
        </span>
      </button>

      {isFlipped && (
        <div className="mt-6 flex w-full justify-center gap-3">
          {RATINGS.map(({ rating, label }) => (
            <button
              key={rating}
              type="button"
              onClick={() => handleRate(rating)}
              className={`rounded-full border px-5 py-2 font-serif text-sm transition-colors ${
                rating === "again"
                  ? "border-incorrect text-incorrect hover:bg-incorrect/10"
                  : rating === "hard"
                    ? "border-accent text-accent hover:bg-accent-soft/40"
                    : "border-correct text-correct hover:bg-correct/10"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
