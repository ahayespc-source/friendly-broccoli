"use client";

import { useMemo, useState } from "react";
import type { QuizQuestion } from "@/lib/schema";

interface QuizViewProps {
  questions: QuizQuestion[];
}

interface PassResult {
  label: string;
  correct: number;
  total: number;
}

export default function QuizView({ questions }: QuizViewProps) {
  const [activeQuestions, setActiveQuestions] = useState<QuizQuestion[]>(questions);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [passHistory, setPassHistory] = useState<PassResult[]>([]);

  const allAnswered = activeQuestions.every((q) => answers[q.id] !== undefined);

  const wrongQuestions = useMemo(
    () => (submitted ? activeQuestions.filter((q) => answers[q.id] !== q.correctIndex) : []),
    [submitted, activeQuestions, answers],
  );

  const correctCount = submitted ? activeQuestions.length - wrongQuestions.length : 0;

  const selectAnswer = (questionId: string, optionIndex: number) => {
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [questionId]: optionIndex }));
  };

  const handleSubmit = () => {
    setSubmitted(true);
    setPassHistory((prev) => [
      ...prev,
      {
        label: prev.length === 0 ? "Quiz" : `Retry ${prev.length}`,
        correct: activeQuestions.length - activeQuestions.filter((q) => answers[q.id] !== q.correctIndex).length,
        total: activeQuestions.length,
      },
    ]);
  };

  const handleRetryMissed = () => {
    setActiveQuestions(wrongQuestions);
    setAnswers({});
    setSubmitted(false);
  };

  return (
    <div className="mx-auto w-full max-w-2xl">
      {passHistory.length > 0 && (
        <div className="mb-6 flex flex-wrap gap-2 text-sm">
          {passHistory.map((pass) => (
            <span
              key={pass.label}
              className="rounded-full border border-line bg-paper-raised px-3 py-1 text-ink-muted"
            >
              {pass.label}: {pass.correct}/{pass.total}
            </span>
          ))}
        </div>
      )}

      {submitted && (
        <div className="mb-8 rounded-lg border border-line bg-paper-raised p-6 text-center">
          <p className="font-serif text-2xl text-ink">
            {correctCount} / {activeQuestions.length} correct
          </p>
          {wrongQuestions.length > 0 ? (
            <button
              type="button"
              onClick={handleRetryMissed}
              className="mt-4 rounded-full bg-accent px-6 py-2 font-serif text-paper-raised hover:opacity-90"
            >
              Retry missed questions ({wrongQuestions.length})
            </button>
          ) : (
            <p className="mt-3 text-ink-muted">All correct — nice work.</p>
          )}
        </div>
      )}

      <ol className="flex flex-col gap-8">
        {activeQuestions.map((question, qIndex) => {
          const selected = answers[question.id];
          const isCorrect = submitted && selected === question.correctIndex;

          return (
            <li key={question.id} className="rounded-lg border border-line bg-paper-raised p-6">
              <p className="font-serif text-lg text-ink">
                <span className="text-ink-muted">{qIndex + 1}. </span>
                {question.question}
              </p>
              <div className="mt-4 flex flex-col gap-2">
                {question.options.map((option, optIndex) => {
                  const isSelected = selected === optIndex;
                  const isCorrectOption = submitted && optIndex === question.correctIndex;
                  const isWrongSelection = submitted && isSelected && optIndex !== question.correctIndex;

                  return (
                    <button
                      key={optIndex}
                      type="button"
                      disabled={submitted}
                      onClick={() => selectAnswer(question.id, optIndex)}
                      className={`rounded-md border px-4 py-2 text-left text-sm transition-colors ${
                        isCorrectOption
                          ? "border-correct bg-correct/10 text-ink"
                          : isWrongSelection
                            ? "border-incorrect bg-incorrect/10 text-ink"
                            : isSelected
                              ? "border-accent bg-accent-soft/40 text-ink"
                              : "border-line bg-paper text-ink hover:border-accent"
                      } ${submitted ? "cursor-default" : "cursor-pointer"}`}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>
              {submitted && (
                <p className={`mt-3 text-sm ${isCorrect ? "text-correct" : "text-incorrect"}`}>
                  {isCorrect ? "Correct — " : "Incorrect — "}
                  {question.explanation}
                </p>
              )}
              {submitted && selected === undefined && (
                <p className="mt-3 text-sm text-incorrect">You skipped this one.</p>
              )}
            </li>
          );
        })}
      </ol>

      {!submitted && (
        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={handleSubmit}
            disabled={!allAnswered}
            className="rounded-full bg-accent px-8 py-3 font-serif text-lg text-paper-raised transition-opacity disabled:cursor-not-allowed disabled:opacity-40 hover:opacity-90"
          >
            Submit answers
          </button>
        </div>
      )}
    </div>
  );
}
