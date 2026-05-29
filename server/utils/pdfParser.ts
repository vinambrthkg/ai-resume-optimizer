/**
 * PDF parsing utility for extracting text from PDF files
 */

/**
 * Extract text from a PDF file buffer
 * Uses pdf-parse library for reliable text extraction
 */
export async function extractTextFromPDF(fileBuffer: Buffer): Promise<string> {
  try {
    // Dynamically import pdf-parse
    const pdfParse = require("pdf-parse");
    const data = await pdfParse(fileBuffer);
    return (data.text || "").trim();
  } catch (error) {
    console.error("[PDF Parser] Error extracting text:", error);
    // Fallback: attempt basic text extraction from PDF structure
    try {
      const text = fileBuffer.toString("latin1");
      // Extract text between BT and ET operators (basic PDF text extraction)
      const matches = text.match(/BT[\s\S]*?ET/g) || [];
      const extractedText = matches
        .map((match) => {
          // Remove PDF operators and extract readable text
          return match
            .replace(/\([^)]*\)/g, (m) => {
              try {
                return m.slice(1, -1); // Remove parentheses
              } catch {
                return "";
              }
            })
            .replace(/[\s\S]*?\(/g, "")
            .replace(/\)/g, " ")
            .replace(/[^\x20-\x7E\n]/g, "");
        })
        .join(" ");
      
      return extractedText.trim() || "Unable to extract text from PDF";
    } catch (fallbackError) {
      console.error("[PDF Parser] Fallback extraction failed:", fallbackError);
      throw new Error("Failed to extract text from PDF");
    }
  }
}

/**
 * Validate if a file is a valid PDF
 */
export function isPDFFile(fileName: string, mimeType: string): boolean {
  return (
    fileName.toLowerCase().endsWith(".pdf") ||
    mimeType === "application/pdf"
  );
}

/**
 * Sanitize extracted text for analysis
 */
export function sanitizeText(text: string): string {
  return text
    .replace(/\s+/g, " ") // Normalize whitespace
    .replace(/[^\x20-\x7E\n]/g, "") // Remove non-ASCII characters
    .trim();
}
