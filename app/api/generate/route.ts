import { NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { extractText, combineDocuments } from "@/lib/extractText";
import { StudySetSchema, type RawStudySet, type StudySet } from "@/lib/schema";
import { SYSTEM_PROMPT, buildUserMessage } from "@/lib/prompt";
import { stableHash } from "@/lib/hash";

export const runtime = "nodejs";
export const maxDuration = 60;

const MODEL = "claude-opus-5";
const MAX_FILES = 10;
const MAX_FILE_BYTES = 20 * 1024 * 1024; // 20MB per file
const SUPPORTED_EXTENSIONS = ["docx", "pdf", "pptx"];

const CORRECTIVE_HINT =
  "Your previous response was not valid JSON matching the required schema. Respond again with ONLY the corrected JSON object, matching the schema exactly, with no extra text, no markdown fences, and no trailing commas.";

function extractJsonObject(text: string): unknown {
  const trimmed = text.trim();
  const fenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenceMatch ? fenceMatch[1] : trimmed;
  const start = candidate.indexOf("{");
  const end = candidate.lastIndexOf("}");
  if (start === -1 || end === -1 || end < start) {
    throw new Error("No JSON object found in the model response");
  }
  return JSON.parse(candidate.slice(start, end + 1));
}

async function callClaude(client: Anthropic, corpus: string, correctiveHint?: string) {
  const message = await client.messages.create({
    model: MODEL,
    max_tokens: 16000,
    system: SYSTEM_PROMPT,
    messages: [{ role: "user", content: buildUserMessage(corpus, correctiveHint) }],
  });

  const textBlock = message.content.find((block) => block.type === "text");
  if (!textBlock || textBlock.type !== "text") {
    throw new Error("Claude response did not contain a text block");
  }
  return textBlock.text;
}

function attachIds(raw: RawStudySet): StudySet {
  return {
    title: raw.title,
    quiz: raw.quiz.map((q) => ({ ...q, id: stableHash(q.question) })),
    flashcards: raw.flashcards.map((f) => ({ ...f, id: stableHash(f.term) })),
    notes: raw.notes,
  };
}

export async function POST(request: Request) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "Server is not configured with an ANTHROPIC_API_KEY." },
      { status: 500 },
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Expected multipart/form-data with files." }, { status: 400 });
  }

  const files = formData.getAll("files").filter((f): f is File => f instanceof File);

  if (files.length === 0) {
    return NextResponse.json({ error: "No files were uploaded." }, { status: 400 });
  }
  if (files.length > MAX_FILES) {
    return NextResponse.json({ error: `Upload at most ${MAX_FILES} files at a time.` }, { status: 400 });
  }

  for (const file of files) {
    const ext = file.name.toLowerCase().split(".").pop() ?? "";
    if (!SUPPORTED_EXTENSIONS.includes(ext)) {
      return NextResponse.json(
        { error: `Unsupported file type "${file.name}". Only .docx, .pdf, and .pptx are supported.` },
        { status: 400 },
      );
    }
    if (file.size > MAX_FILE_BYTES) {
      return NextResponse.json({ error: `"${file.name}" is too large (max 20MB per file).` }, { status: 400 });
    }
  }

  try {
    const docs = await Promise.all(
      files.map(async (file) => {
        const buffer = Buffer.from(await file.arrayBuffer());
        const text = await extractText(file.name, buffer);
        return { name: file.name, text };
      }),
    );

    const corpus = combineDocuments(docs);
    if (!corpus.trim()) {
      return NextResponse.json(
        { error: "No extractable text was found in the uploaded files." },
        { status: 400 },
      );
    }

    const client = new Anthropic({ apiKey });

    let studySet: StudySet;
    try {
      const raw = await callClaude(client, corpus);
      const parsed = StudySetSchema.parse(extractJsonObject(raw));
      studySet = attachIds(parsed);
    } catch (firstAttemptError) {
      console.warn("First generation attempt failed, retrying once:", firstAttemptError);
      const raw = await callClaude(client, corpus, CORRECTIVE_HINT);
      const parsed = StudySetSchema.parse(extractJsonObject(raw));
      studySet = attachIds(parsed);
    }

    return NextResponse.json(studySet);
  } catch (error) {
    console.error("Study set generation failed:", error);
    const message = error instanceof Error ? error.message : "Unknown error generating study set.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
