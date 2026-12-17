import mammoth from "mammoth";

export type ResumeInput =
  | { kind: "none" }
  | { kind: "pdf"; data: Uint8Array; mediaType: "application/pdf" }
  | { kind: "docxText"; text: string };

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
const DOCX_MIME =
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

export async function buildResumeInput(
  file?: File | null,
): Promise<ResumeInput> {
  if (!file || file.size === 0) {
    return { kind: "none" };
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    throw new Error("Resume file must be 5 MB or smaller.");
  }

  const name = file.name.toLowerCase();
  const isPdf = file.type === "application/pdf" || name.endsWith(".pdf");
  const isDocx = file.type === DOCX_MIME || name.endsWith(".docx");

  if (isPdf) {
    const bytes = new Uint8Array(await file.arrayBuffer());
    return { kind: "pdf", data: bytes, mediaType: "application/pdf" };
  }

  if (isDocx) {
    const buffer = Buffer.from(await file.arrayBuffer());
    const { value } = await mammoth.extractRawText({ buffer });
    const text = value.replace(/\s+/g, " ").trim();

    if (!text) {
      throw new Error("Could not extract readable text from the .docx file.");
    }

    return { kind: "docxText", text };
  }

  throw new Error("Unsupported file type. Please upload a .pdf or .docx file.");
}
