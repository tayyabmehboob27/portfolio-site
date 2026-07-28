// Client-side text extraction for uploaded CV files. Everything here runs
// in the browser — the file itself is never uploaded anywhere. Libraries
// are dynamically imported so they're only pulled in when a file is
// actually uploaded, not on initial page load.

export type ExtractResult = { text: string; warning?: string };

export async function extractTextFromFile(file: File): Promise<ExtractResult> {
  const name = file.name.toLowerCase();

  if (name.endsWith(".pdf") || file.type === "application/pdf") {
    return extractFromPdf(file);
  }

  if (name.endsWith(".docx")) {
    return extractFromDocx(file);
  }

  if (name.endsWith(".doc")) {
    return {
      text: "",
      warning:
        "Old-style .doc files can't be parsed in the browser. Please save it as .docx or a PDF and upload that instead.",
    };
  }

  if (name.endsWith(".txt")) {
    return { text: await file.text() };
  }

  return {
    text: "",
    warning: "Unsupported file type. Upload a PDF, DOCX, or plain text file.",
  };
}

async function extractFromPdf(file: File): Promise<ExtractResult> {
  const pdfjsLib = await import("pdfjs-dist");
  pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;

  const arrayBuffer = await file.arrayBuffer();
  const doc = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

  const pageTexts: string[] = [];
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    const content = await page.getTextContent();
    const pageText = content.items
      .map((item) => (typeof (item as { str?: unknown }).str === "string" ? (item as { str: string }).str : ""))
      .join(" ");
    pageTexts.push(pageText);
  }

  const text = pageTexts.join("\n");
  const warning =
    text.trim().length < 100
      ? "Very little text came out of this PDF. If it was designed with heavy graphics, columns, or scanned images, that's a real problem for ATS parsers too, not just this tool."
      : undefined;

  return { text, warning };
}

async function extractFromDocx(file: File): Promise<ExtractResult> {
  const mammoth = await import("mammoth");
  const arrayBuffer = await file.arrayBuffer();
  const result = await mammoth.extractRawText({ arrayBuffer });
  return { text: result.value };
}
