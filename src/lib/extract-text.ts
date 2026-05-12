// Client-side text extraction for uploaded files.
// Runs entirely in the browser to avoid server-side native deps.

export type ExtractResult = { text: string; warning?: string };

export async function extractTextFromFile(file: File): Promise<ExtractResult> {
  const name = file.name.toLowerCase();
  const type = file.type;

  if (type.startsWith("text/") || name.endsWith(".txt") || name.endsWith(".md") || name.endsWith(".eml")) {
    return { text: await file.text() };
  }

  if (name.endsWith(".pdf") || type === "application/pdf") {
    return await extractPdf(file);
  }

  if (
    name.endsWith(".docx") ||
    type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  ) {
    return await extractDocx(file);
  }

  if (type.startsWith("image/")) {
    return {
      text: `[Image attached: ${file.name}]`,
      warning:
        "Images can't be OCR'd in-browser. Paste the message text for full AI scam analysis.",
    };
  }

  // Fallback: try to read as text.
  try {
    return { text: await file.text() };
  } catch {
    return { text: "", warning: `Unsupported file type: ${file.name}` };
  }
}

async function extractPdf(file: File): Promise<ExtractResult> {
  const pdfjs = await import("pdfjs-dist");
  const workerUrl = (
    (await import("pdfjs-dist/build/pdf.worker.min.mjs?url")) as { default: string }
  ).default;
  pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

  const buf = await file.arrayBuffer();
  const doc = await pdfjs.getDocument({ data: buf }).promise;
  let text = "";
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    const content = await page.getTextContent();
    text +=
      content.items
        .map((it) => ("str" in it ? it.str : ""))
        .join(" ") + "\n";
  }
  return { text: text.trim() };
}

async function extractDocx(file: File): Promise<ExtractResult> {
  // mammoth ships a browser bundle without types
  const mammoth = (await import(
    /* @vite-ignore */ "mammoth/mammoth.browser" as string
  )) as { extractRawText: (o: { arrayBuffer: ArrayBuffer }) => Promise<{ value: string }> };
  const arrayBuffer = await file.arrayBuffer();
  const result = await mammoth.extractRawText({ arrayBuffer });
  return { text: result.value.trim() };
}