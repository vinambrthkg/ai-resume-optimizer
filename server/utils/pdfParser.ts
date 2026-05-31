/**
 * PDF parsing utility for extracting text from PDF files
 */

/**
 * Extract text from a PDF file buffer or text file
 */
export async function extractTextFromPDF(fileBuffer: Buffer): Promise<string> {
  try {
    // First, try to extract as plain text (for .txt files)
    const textContent = fileBuffer.toString("utf-8").trim();
    if (textContent.length > 20) {
      console.log(`[PDF Parser] Successfully extracted ${textContent.length} characters as plain text`);
      return textContent;
    }
  } catch (e) {
    // Not a text file, continue to PDF parsing
  }

  try {
    // Try Latin-1 encoding for PDF files
    const latinContent = fileBuffer.toString("latin1");

    // Extract text between parentheses (common PDF text format)
    const parenMatches = latinContent.match(/\(([^)]{2,})\)/g) || [];
    let extractedText = parenMatches
      .map((m) => {
        try {
          let text = m.slice(1, -1);
          // Decode escape sequences
          text = text.replace(/\\n/g, " ");
          text = text.replace(/\\\(/g, "(");
          text = text.replace(/\\\)/g, ")");
          text = text.replace(/\\\\/g, "\\");
          return text;
        } catch {
          return "";
        }
      })
      .filter((t) => t.length > 2 && t.length < 500)
      .join(" ");

    // If that didn't work, try extracting text between BT and ET operators
    if (extractedText.length < 50) {
      const matches = latinContent.match(/BT[\s\S]*?ET/g) || [];
      extractedText = matches
        .map((match) => {
          return match
            .replace(/\(([^)]*)\)/g, (m) => {
              try {
                let text = m.slice(1, -1);
                text = text.replace(/\\n/g, " ");
                text = text.replace(/\\\(/g, "(");
                text = text.replace(/\\\)/g, ")");
                return text;
              } catch {
                return "";
              }
            })
            .replace(/[\s\S]*?\(/g, "")
            .replace(/\)/g, " ")
            .replace(/[^\x20-\x7E\n]/g, "");
        })
        .join(" ");
    }

    // Clean up the text
    extractedText = extractedText
      .replace(/\s+/g, " ")
      .trim();

    if (extractedText.length > 0) {
      console.log(`[PDF Parser] Successfully extracted ${extractedText.length} characters from PDF`);
      return extractedText;
    }

    console.warn("[PDF Parser] Could not extract any text from file");
    return "";
  } catch (error) {
    console.error("[PDF Parser] Error extracting text:", error);
    return "";
  }
}

/**
 * Validate if a file is a valid PDF or text file
 */
export function isPDFFile(fileName: string, mimeType: string): boolean {
  return (
    fileName.toLowerCase().endsWith(".pdf") ||
    fileName.toLowerCase().endsWith(".txt") ||
    mimeType === "application/pdf" ||
    mimeType === "text/plain"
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
