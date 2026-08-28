# Lernary

Turn uploaded course documents (.docx, .pdf, .pptx) into an interactive quiz, flashcard deck, and notes infographic, powered by the Claude API.

## How it works

1. **Upload** — drop or select multiple `.docx`/`.pdf`/`.pptx` files at once. Each shows up as a removable chip.
2. **Generate** — `app/api/generate/route.ts` extracts text from every file (`mammoth` for docx, `pdf-parse` for pdf, a small `jszip`-based reader for pptx), concatenates it into one corpus with `--- DOCUMENT: [name] ---` markers, and sends it to Claude with a prompt that asks it to synthesize across documents rather than duplicate overlapping concepts. The response is validated with `zod`; a malformed response triggers one automatic retry with a corrective hint before failing.
3. **Study** — the returned JSON drives three views:
   - **Quiz** — a scrollable set of questions with a score summary; wrong answers can be retried in a second pass with its own score.
   - **Flashcards** — flip to reveal the definition, then rate "No idea" / "Shaky" / "Knew it". A simple Leitner scheduler persists per-card progress in `localStorage` (keyed by a hash of the term) and prioritizes cards that are due.
   - **Notes** — a study-guide-style summary grouped into sections.

## Getting started

```bash
npm install
cp .env.example .env.local  # set ANTHROPIC_API_KEY
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Deploying

Deploy on [Vercel](https://vercel.com/new) and set the `ANTHROPIC_API_KEY` environment variable in the project settings.
