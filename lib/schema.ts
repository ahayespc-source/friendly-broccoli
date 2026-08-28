import { z } from "zod";

// Shape requested from Claude. IDs are deliberately not part of this schema —
// they're derived after validation (stableHash of question/term text) so they
// stay stable across re-generations regardless of what the model returns.
export const RawQuizQuestionSchema = z.object({
  question: z.string().min(1),
  options: z.array(z.string().min(1)).length(4),
  correctIndex: z.number().int().min(0).max(3),
  explanation: z.string().min(1),
});

export const RawFlashcardSchema = z.object({
  term: z.string().min(1),
  definition: z.string().min(1),
});

export const RawNotesSectionSchema = z.object({
  heading: z.string().min(1),
  points: z.array(z.string().min(1)).min(1),
});

export const StudySetSchema = z.object({
  title: z.string().min(1),
  quiz: z.array(RawQuizQuestionSchema).min(1),
  flashcards: z.array(RawFlashcardSchema).min(1),
  notes: z.object({
    sections: z.array(RawNotesSectionSchema).min(1),
  }),
});

export type RawStudySet = z.infer<typeof StudySetSchema>;

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface Flashcard {
  id: string;
  term: string;
  definition: string;
}

export interface NotesSection {
  heading: string;
  points: string[];
}

export interface StudySet {
  title: string;
  quiz: QuizQuestion[];
  flashcards: Flashcard[];
  notes: {
    sections: NotesSection[];
  };
}
