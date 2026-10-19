"use client";

/**
 * Runs in the browser: turns an uploaded PDF / DOCX / TXT into plain text.
 *
 * Doing this client-side means file size limits of the server (e.g. Vercel's 4.5 MB body
 * limit) no longer matter — only the extracted text is uploaded. Scanned or image-only
 * pages, and pages whose fonts produce garbage text, are OCR'd with tesseract.js.
 */

export interface ExtractProgress {
    stage: "reading" | "ocr";
    message: string;
    percent: number; // 0-100 within the stage
}

export interface ExtractResult {
    text: string;
    pages: number;
    ocrPages: number;
    hash: string;
}

export class PasswordRequiredError extends Error {
    constructor(public incorrect: boolean) {
        super(incorrect ? "That password is incorrect." : "This PDF is password protected.");
    }
}

const MAX_OCR_PAGES = 25;

async function sha256(buffer: ArrayBuffer): Promise<string> {
    const digest = await crypto.subtle.digest("SHA-256", buffer);
    return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

function isPdf(file: File, bytes: Uint8Array) {
    // Check the "%PDF" magic bytes: some browsers/OSes send PDFs with an empty or generic MIME type.
    const magic = String.fromCharCode(...bytes.slice(0, 1024)).includes("%PDF");
    return magic || file.type === "application/pdf" || /\.pdf$/i.test(file.name);
}

/** Share of characters that look like real words. Broken font maps give mostly symbols. */
function readability(text: string) {
    const compact = text.replace(/\s/g, "");
    if (!compact.length) return 0;
    const good = compact.match(/[\p{L}\p{N}.,;:()'"%-]/gu)?.length ?? 0;
    return good / compact.length;
}

interface TextItem {
    str: string;
    hasEOL?: boolean;
    transform: number[];
}

function pageItemsToText(items: TextItem[]): string {
    let out = "";
    let lastY: number | null = null;
    for (const item of items) {
        if (typeof item.str !== "string") continue;
        const y = item.transform[5];
        if (lastY !== null && Math.abs(y - lastY) > 2 && !out.endsWith("\n")) out += "\n";
        else if (out && !/[\s-]$/.test(out) && item.str && !/^\s/.test(item.str)) out += " ";
        out += item.str;
        if (item.hasEOL) out += "\n";
        lastY = y;
    }
    return out.replace(/ +\n/g, "\n");
}

async function extractPdf(
    data: Uint8Array,
    password: string | undefined,
    onProgress: (p: ExtractProgress) => void
): Promise<{ text: string; pages: number; ocrPages: number }> {
    const { getDocumentProxy } = await import("unpdf");

    let pdf;
    try {
        pdf = await getDocumentProxy(data.slice(), { password });
    } catch (err) {
        const e = err as { name?: string; code?: number };
        if (e?.name === "PasswordException") throw new PasswordRequiredError(e.code === 2);
        throw new Error("This file looks damaged or isn't a valid PDF.");
    }

    const pageTexts: string[] = [];
    for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        pageTexts.push(pageItemsToText(content.items as TextItem[]));
        onProgress({ stage: "reading", message: `Reading page ${i} of ${pdf.numPages}`, percent: (i / pdf.numPages) * 100 });
    }

    // Pages that need OCR: (almost) no text, or text that is mostly garbage symbols.
    const needsOcr = pageTexts
        .map((t, i) => ({ i, bad: t.trim().length < 80 || readability(t) < 0.6 }))
        .filter((p) => p.bad)
        .map((p) => p.i);

    const totalChars = pageTexts.reduce((n, t) => n + t.trim().length, 0);
    const mostlyFine = totalChars > 4000 && needsOcr.length / pdf.numPages < 0.3;
    const ocrTargets = mostlyFine ? [] : needsOcr.slice(0, MAX_OCR_PAGES);

    if (ocrTargets.length) {
        const { createWorker } = await import("tesseract.js");
        onProgress({ stage: "ocr", message: "Scanned pages found. Loading text recognition…", percent: 0 });
        const worker = await createWorker("eng");
        try {
            for (let n = 0; n < ocrTargets.length; n++) {
                const idx = ocrTargets[n];
                onProgress({
                    stage: "ocr",
                    message: `Recognizing text on scanned page ${idx + 1} (${n + 1} of ${ocrTargets.length})`,
                    percent: (n / ocrTargets.length) * 100,
                });
                const page = await pdf.getPage(idx + 1);
                const viewport = page.getViewport({ scale: 2 });
                const canvas = document.createElement("canvas");
                canvas.width = Math.floor(viewport.width);
                canvas.height = Math.floor(viewport.height);
                const ctx = canvas.getContext("2d")!;
                ctx.fillStyle = "#fff";
                ctx.fillRect(0, 0, canvas.width, canvas.height);
                await page.render({ canvasContext: ctx, viewport, canvas } as never).promise;
                const { data: result } = await worker.recognize(canvas);
                if (result.text.trim().length > pageTexts[idx].trim().length * 0.5) pageTexts[idx] = result.text;
            }
        } finally {
            await worker.terminate();
        }
    }

    return { text: pageTexts.join("\n\n"), pages: pdf.numPages, ocrPages: ocrTargets.length };
}

export async function extractDocument(
    file: File,
    onProgress: (p: ExtractProgress) => void,
    password?: string
): Promise<ExtractResult> {
    const buffer = await file.arrayBuffer();
    const bytes = new Uint8Array(buffer);
    const hash = await sha256(buffer);

    if (isPdf(file, bytes)) {
        const r = await extractPdf(bytes, password, onProgress);
        return { ...r, hash };
    }

    if (/\.docx$/i.test(file.name) || file.type.includes("wordprocessingml")) {
        onProgress({ stage: "reading", message: "Reading Word document", percent: 50 });
        const mammoth = (await import("mammoth")).default;
        const { value } = await mammoth.extractRawText({ arrayBuffer: buffer });
        return { text: value, pages: 0, ocrPages: 0, hash };
    }

    if (/\.(txt|md)$/i.test(file.name) || file.type.startsWith("text/")) {
        return { text: new TextDecoder().decode(bytes), pages: 0, ocrPages: 0, hash };
    }

    throw new Error("Unsupported file. Please upload a PDF, Word (.docx) or text file.");
}
