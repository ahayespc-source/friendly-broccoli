import mammoth from "mammoth";
import { PDFParse } from "pdf-parse";
import JSZip from "jszip";

export interface ExtractedDocument {
  name: string;
  text: string;
}

async function extractDocx(buffer: Buffer): Promise<string> {
  const result = await mammoth.extractRawText({ buffer });
  return result.value;
}

async function extractPdf(buffer: Buffer): Promise<string> {
  const parser = new PDFParse({ data: buffer });
  try {
    const result = await parser.getText();
    return result.text;
  } finally {
    await parser.destroy();
  }
}

async function extractPptx(buffer: Buffer): Promise<string> {
  const zip = await JSZip.loadAsync(buffer);
  const slideFiles = Object.keys(zip.files)
    .filter((name) => /^ppt\/slides\/slide\d+\.xml$/.test(name))
    .sort((a, b) => {
      const na = parseInt(a.match(/\d+/)![0], 10);
      const nb = parseInt(b.match(/\d+/)![0], 10);
      return na - nb;
    });

  const slideTexts: string[] = [];
  for (const fileName of slideFiles) {
    const xml = await zip.files[fileName].async("text");
    const runs = [...xml.matchAll(/<a:t>([^<]*)<\/a:t>/g)].map((m) => m[1]);
    if (runs.length) {
      slideTexts.push(runs.join(" "));
    }
  }
  return slideTexts.join("\n\n");
}

export async function extractText(fileName: string, buffer: Buffer): Promise<string> {
  const ext = fileName.toLowerCase().split(".").pop();
  switch (ext) {
    case "docx":
      return extractDocx(buffer);
    case "pdf":
      return extractPdf(buffer);
    case "pptx":
      return extractPptx(buffer);
    default:
      throw new Error(`Unsupported file type: ${fileName}`);
  }
}

export function combineDocuments(docs: ExtractedDocument[]): string {
  return docs
    .filter((doc) => doc.text.trim().length > 0)
    .map((doc) => `--- DOCUMENT: ${doc.name} ---\n${doc.text.trim()}`)
    .join("\n\n");
}
