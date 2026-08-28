"use client";

import { useState } from "react";
import type { StudySet } from "@/lib/schema";
import UploadPanel from "@/components/UploadPanel";
import QuizView from "@/components/QuizView";
import FlashcardsView from "@/components/FlashcardsView";
import NotesView from "@/components/NotesView";

type Tab = "quiz" | "flashcards" | "notes";

const TABS: { id: Tab; label: string }[] = [
  { id: "quiz", label: "Quiz" },
  { id: "flashcards", label: "Flashcards" },
  { id: "notes", label: "Notes" },
];

export default function StudyApp() {
  const [studySet, setStudySet] = useState<StudySet | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>("quiz");

  return (
    <div className="flex min-h-full flex-1 flex-col">
      <header className="border-b border-line px-6 py-5">
        <div className="mx-auto flex w-full max-w-3xl items-center justify-between">
          <h1 className="font-serif text-2xl text-ink">Lernary</h1>
          {studySet && (
            <button
              type="button"
              onClick={() => {
                setStudySet(null);
                setActiveTab("quiz");
              }}
              className="text-sm text-ink-muted hover:text-accent"
            >
              Start over
            </button>
          )}
        </div>
      </header>

      <main className="flex flex-1 flex-col px-6 py-10">
        {!studySet ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3">
            <p className="max-w-md text-center text-ink-muted">
              Upload your course documents and Lernary will build a quiz, flashcard deck, and set of
              study notes from them.
            </p>
            <div className="mt-6 w-full">
              <UploadPanel onGenerated={setStudySet} />
            </div>
          </div>
        ) : (
          <div className="flex flex-1 flex-col">
            <h2 className="mb-6 text-center font-serif text-xl text-ink-muted">{studySet.title}</h2>
            <nav className="mx-auto mb-10 flex gap-2 rounded-full border border-line bg-paper-raised p-1">
              {TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`rounded-full px-5 py-2 font-serif text-sm transition-colors ${
                    activeTab === tab.id ? "bg-accent text-paper-raised" : "text-ink-muted hover:text-ink"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </nav>

            <div className={activeTab === "quiz" ? "block" : "hidden"}>
              <QuizView questions={studySet.quiz} />
            </div>
            <div className={activeTab === "flashcards" ? "block" : "hidden"}>
              <FlashcardsView cards={studySet.flashcards} />
            </div>
            <div className={activeTab === "notes" ? "block" : "hidden"}>
              <NotesView title={studySet.title} sections={studySet.notes.sections} />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
