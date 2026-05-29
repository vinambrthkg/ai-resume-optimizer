/**
 * Analysis engine for comparing resumes against job descriptions
 * Uses LLM to perform intelligent analysis
 */

import { invokeLLM } from "../_core/llm";

export interface AnalysisResponse {
  matchScore: number;
  missingKeywords: string[];
  technicalSkillsGaps: string[];
  softSkillsGaps: string[];
  atsCompatibilityIssues: string[];
  rephraSuggestions: Array<{
    original: string;
    suggested: string;
    reason: string;
  }>;
  overallFeedback: string;
}

/**
 * Analyze a resume against a job description using LLM
 */
export async function analyzeResumeAgainstJobDescription(
  resumeText: string,
  jobDescription: string
): Promise<AnalysisResponse> {
  const systemPrompt = `You are an expert resume optimization specialist with deep knowledge of ATS (Applicant Tracking Systems), 
recruiting, and career development. Your task is to analyze resumes and provide detailed, actionable feedback.

When analyzing a resume against a job description, you should:
1. Calculate a match score (0-100) based on keyword overlap, skill alignment, and experience relevance
2. Identify missing technical and soft skills
3. Flag ATS compatibility issues
4. Suggest specific rephrasing for bullet points to improve impact
5. Provide overall feedback and improvement tips

Be specific, constructive, and professional in your analysis.`;

  const userPrompt = `Please analyze this resume against the job description and provide detailed feedback in JSON format.

RESUME:
${resumeText}

JOB DESCRIPTION:
${jobDescription}

Provide your analysis in the following JSON format (ensure valid JSON):
{
  "matchScore": <number 0-100>,
  "missingKeywords": [<array of important keywords not in resume>],
  "technicalSkillsGaps": [<array of technical skills missing>],
  "softSkillsGaps": [<array of soft skills missing>],
  "atsCompatibilityIssues": [<array of ATS issues found>],
  "rephraSuggestions": [
    {
      "original": "<original bullet point>",
      "suggested": "<improved version>",
      "reason": "<why this is better>"
    }
  ],
  "overallFeedback": "<2-3 sentences of overall improvement tips>"
}`;

  try {
    const response = await invokeLLM({
      messages: [
        { role: "system", content: systemPrompt as any },
        { role: "user", content: userPrompt as any },
      ],
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "resume_analysis",
          strict: true,
          schema: {
            type: "object",
            properties: {
              matchScore: { type: "number", description: "Match score 0-100" },
              missingKeywords: { type: "array", items: { type: "string" } },
              technicalSkillsGaps: { type: "array", items: { type: "string" } },
              softSkillsGaps: { type: "array", items: { type: "string" } },
              atsCompatibilityIssues: { type: "array", items: { type: "string" } },
              rephraSuggestions: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    original: { type: "string" },
                    suggested: { type: "string" },
                    reason: { type: "string" },
                  },
                  required: ["original", "suggested", "reason"],
                },
              },
              overallFeedback: { type: "string" },
            },
            required: [
              "matchScore",
              "missingKeywords",
              "technicalSkillsGaps",
              "softSkillsGaps",
              "atsCompatibilityIssues",
              "rephraSuggestions",
              "overallFeedback",
            ],
            additionalProperties: false,
          },
        },
      },
    });

    // Parse the LLM response
    const content = response.choices[0]?.message.content;
    if (!content || typeof content !== "string") {
      throw new Error("No response from LLM");
    }

    const analysis = JSON.parse(content) as AnalysisResponse;

    // Validate and normalize the response
    return {
      matchScore: Math.min(100, Math.max(0, analysis.matchScore || 0)),
      missingKeywords: Array.isArray(analysis.missingKeywords)
        ? analysis.missingKeywords.slice(0, 15)
        : [],
      technicalSkillsGaps: Array.isArray(analysis.technicalSkillsGaps)
        ? analysis.technicalSkillsGaps.slice(0, 10)
        : [],
      softSkillsGaps: Array.isArray(analysis.softSkillsGaps)
        ? analysis.softSkillsGaps.slice(0, 8)
        : [],
      atsCompatibilityIssues: Array.isArray(analysis.atsCompatibilityIssues)
        ? analysis.atsCompatibilityIssues.slice(0, 10)
        : [],
      rephraSuggestions: Array.isArray(analysis.rephraSuggestions)
        ? analysis.rephraSuggestions.slice(0, 5)
        : [],
      overallFeedback: analysis.overallFeedback || "Analysis complete.",
    };
  } catch (error) {
    console.error("[Analysis Engine] Error analyzing resume:", error);
    throw new Error("Failed to analyze resume. Please try again.");
  }
}

/**
 * Calculate a simplified match score based on keyword overlap
 * Used as a fallback if LLM analysis fails
 */
export function calculateSimpleMatchScore(
  resumeText: string,
  jobDescription: string
): number {
  const resumeWords = new Set(
    resumeText.toLowerCase().split(/\s+/).filter((w) => w.length > 3)
  );
  const jobWords = jobDescription
    .toLowerCase()
    .split(/\s+/)
    .filter((w) => w.length > 3);

  const matches = jobWords.filter((word) => resumeWords.has(word)).length;
  const score = Math.round((matches / jobWords.length) * 100);

  return Math.min(100, Math.max(0, score));
}
