"use client";

import { useCallback, useId, useRef, useState } from "react";
import type { StudySet } from "@/lib/schema";

const ACCEPTED_EXTENSIONS = ["docx", "pdf", "pptx"];
const ACCEPT_ATTR = ACCEPTED_EXTENSIONS.map((ext) => `.${ext}`).join(",");

interface UploadPanelProps {
  onGenerated: (studySet: StudySet) => void;
}

function extensionOf(name: string): string {
  return name.toLowerCase().split(".").pop() ?? "";
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function UploadPanel({ onGenerated }: UploadPanelProps) {
  const [files, setFiles] = useState<File[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();

  const addFiles = useCallback((incoming: FileList | File[]) => {
    const accepted: File[] = [];
    const rejected: string[] = [];

    for (const file of Array.from(incoming)) {
      if (ACCEPTED_EXTENSIONS.includes(extensionOf(file.name))) {
        accepted.push(file);
      } else {
        rejected.push(file.name);
      }
    }

    if (accepted.length) {
      setFiles((prev) => {
        const existingKeys = new Set(prev.map((f) => `${f.name}:${f.size}`));
        const deduped = accepted.filter((f) => !existingKeys.has(`${f.name}:${f.size}`));
        return [...prev, ...deduped];
      });
    }
    if (rejected.length) {
      setError(`Skipped unsupported file${rejected.length > 1 ? "s" : ""}: ${rejected.join(", ")}`);
    } else {
      setError(null);
    }
  }, []);

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    if (event.dataTransfer.files?.length) {
      addFiles(event.dataTransfer.files);
    }
  };

  const handleGenerate = async () => {
    if (files.length === 0 || isGenerating) return;
    setIsGenerating(true);
    setError(null);

    try {
      const formData = new FormData();
      for (const file of files) {
        formData.append("files", file);
      }

      const response = await fetch("/api/generate", {
        method: "POST",
        body: formData,
      });

      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.error ?? "Something went wrong generating your study set.");
      }

      onGenerated(payload as StudySet);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong generating your study set.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") inputRef.current?.click();
        }}
        aria-describedby={`${inputId}-hint`}
        className={`cursor-pointer rounded-lg border-2 border-dashed px-8 py-14 text-center transition-colors ${
          isDragging ? "border-accent bg-accent-soft/40" : "border-line bg-paper-raised"
        }`}
      >
        <p className="font-serif text-xl text-ink">Drop your course documents here</p>
        <p id={`${inputId}-hint`} className="mt-2 text-sm text-ink-muted">
          or click to browse — .docx, .pdf, .pptx — add as many as you like
        </p>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept={ACCEPT_ATTR}
          className="hidden"
          onChange={(e) => {
            if (e.target.files?.length) addFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </div>

      {files.length > 0 && (
        <ul className="mt-4 flex flex-wrap gap-2">
          {files.map((file, index) => (
            <li
              key={`${file.name}:${file.size}:${index}`}
              className="flex items-center gap-2 rounded-full border border-line bg-paper-raised px-3 py-1.5 text-sm text-ink"
            >
              <span className="max-w-[14rem] truncate">{file.name}</span>
              <span className="text-ink-muted">{formatBytes(file.size)}</span>
              <button
                type="button"
                onClick={() => removeFile(index)}
                aria-label={`Remove ${file.name}`}
                className="ml-1 text-ink-muted hover:text-incorrect"
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}

      {error && (
        <p role="alert" className="mt-4 text-sm text-incorrect">
          {error}
        </p>
      )}

      <div className="mt-6 flex justify-center">
        <button
          type="button"
          onClick={handleGenerate}
          disabled={files.length === 0 || isGenerating}
          className="rounded-full bg-accent px-8 py-3 font-serif text-lg text-paper-raised transition-opacity disabled:cursor-not-allowed disabled:opacity-40 hover:opacity-90"
        >
          {isGenerating ? "Generating your study set…" : "Generate study set"}
        </button>
      </div>
    </div>
  );
}
