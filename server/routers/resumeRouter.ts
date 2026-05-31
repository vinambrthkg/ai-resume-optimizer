/**
 * tRPC router for resume-related operations
 */

import { z } from "zod";
import { protectedProcedure, publicProcedure, router } from "../_core/trpc";
import {
  createResume,
  getUserResumes,
  getResumeById,
  createAnalysisResult,
  getAnalysisById,
  getUserAnalyses,
  deleteAnalysis,
} from "../db";
import { storagePut } from "../storage";
import { extractTextFromPDF, isPDFFile, sanitizeText } from "../utils/pdfParser";
import { analyzeResumeAgainstJobDescription } from "../utils/analysisEngine";

// For local testing: use publicProcedure if no auth, otherwise use protectedProcedure
const uploadProcedure = process.env.NODE_ENV === 'development' ? publicProcedure : protectedProcedure;
const analyzeProcedure = process.env.NODE_ENV === 'development' ? publicProcedure : protectedProcedure;
const listProcedure = process.env.NODE_ENV === 'development' ? publicProcedure : protectedProcedure;
const getProcedure = process.env.NODE_ENV === 'development' ? publicProcedure : protectedProcedure;
const deleteProcedure = process.env.NODE_ENV === 'development' ? publicProcedure : protectedProcedure;

export const resumeRouter = router({
  /**
   * Upload a resume PDF file
   */
  uploadResume: uploadProcedure
    .input(
      z.object({
        fileName: z.string().min(1),
        fileBase64: z.string().min(1), // Base64 encoded file content
        mimeType: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // Validate PDF file
      if (!isPDFFile(input.fileName, input.mimeType)) {
        throw new Error("Only PDF files are supported");
      }

      try {
        // For development mode, use a mock user ID
        const userId = ctx.user?.id || 1;
        
        // Convert base64 to buffer
        const fileBuffer = Buffer.from(input.fileBase64, "base64");
        
        if (fileBuffer.length > 10 * 1024 * 1024) {
          throw new Error("File size must be less than 10MB");
        }
        
        // Extract text from PDF
        const extractedText = await extractTextFromPDF(fileBuffer);
        const sanitizedText = sanitizeText(extractedText);

        if (sanitizedText.length < 20) {
          throw new Error("Resume text is too short. Please upload a valid resume.");
        }

        // For local development, skip S3 upload and use a mock URL
        let fileKey = `resumes/${userId}/${Date.now()}-${input.fileName}`;
        let url = `/manus-storage/${fileKey}`; // Mock URL for local development
        
        // Only upload to S3 if storage is configured
        if (process.env.BUILT_IN_FORGE_API_URL && process.env.BUILT_IN_FORGE_API_KEY) {
          try {
            const result = await storagePut(fileKey, fileBuffer, input.mimeType);
            url = result.url;
          } catch (storageError) {
            console.warn("[Resume Upload] S3 upload failed, using mock URL:", storageError);
            // Continue with mock URL
          }
        }

        // Store resume metadata in database
        const result = await createResume({
          userId,
          fileName: input.fileName,
          fileKey,
          fileUrl: url,
          extractedText: sanitizedText,
        });

        return {
          resumeId: (result as any).insertId || 0,
          fileName: input.fileName,
          textPreview: sanitizedText.substring(0, 200) + "...", // Return preview
        };
      } catch (error) {
        console.error("[Resume Upload] Error:", error);
        throw new Error(
          error instanceof Error ? error.message : "Failed to upload resume"
        );
      }
    }),

  /**
   * Get user's uploaded resumes
   */
  listResumes: listProcedure.query(async ({ ctx }) => {
    try {
      const userId = ctx.user?.id || 1;
      const resumes = await getUserResumes(userId);
      return resumes.map((r) => ({
        id: r.id,
        fileName: r.fileName,
        uploadedAt: r.uploadedAt,
        textPreview: r.extractedText?.substring(0, 150) || "",
      }));
    } catch (error) {
      console.error("[List Resumes] Error:", error);
      throw new Error("Failed to fetch resumes");
    }
  }),

  /**
   * Analyze a resume against a job description
   */
  analyzeResume: analyzeProcedure
    .input(
      z.object({
        resumeId: z.number().int().positive(),
        jobDescription: z.string().min(50).max(5000),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        const userId = ctx.user?.id || 1;
        // Fetch resume
        const resume = await getResumeById(input.resumeId);
        if (!resume || resume.userId !== userId) {
          throw new Error("Resume not found or unauthorized");
        }

        if (!resume.extractedText) {
          throw new Error("Resume text not available");
        }

        // Perform AI analysis
        const analysis = await analyzeResumeAgainstJobDescription(
          resume.extractedText,
          input.jobDescription
        );

        // Store analysis result in database
        const result = await createAnalysisResult({
          userId,
          resumeId: input.resumeId,
          jobDescription: input.jobDescription,
          matchScore: analysis.matchScore,
          missingKeywords: JSON.stringify(analysis.missingKeywords),
          technicalSkillsGaps: JSON.stringify(analysis.technicalSkillsGaps),
          softSkillsGaps: JSON.stringify(analysis.softSkillsGaps),
          atsCompatibilityIssues: JSON.stringify(analysis.atsCompatibilityIssues),
          rephraSuggestions: JSON.stringify(analysis.rephraSuggestions),
          overallFeedback: analysis.overallFeedback,
          analysisData: JSON.stringify(analysis),
        });

        return {
          analysisId: (result as any).insertId || 0,
          matchScore: analysis.matchScore,
          missingKeywords: analysis.missingKeywords,
          technicalSkillsGaps: analysis.technicalSkillsGaps,
          softSkillsGaps: analysis.softSkillsGaps,
          atsCompatibilityIssues: analysis.atsCompatibilityIssues,
          rephraSuggestions: analysis.rephraSuggestions,
          overallFeedback: analysis.overallFeedback,
        };
      } catch (error) {
        console.error("[Analyze Resume] Error:", error);
        throw new Error(
          error instanceof Error ? error.message : "Failed to analyze resume"
        );
      }
    }),

  /**
   * Get analysis results by ID
   */
  getAnalysis: getProcedure
    .input(z.object({ analysisId: z.number().int().positive() }))
    .query(async ({ ctx, input }) => {
      try {
        const userId = ctx.user?.id || 1;
        const analysis = await getAnalysisById(input.analysisId);
        if (!analysis || analysis.userId !== userId) {
          throw new Error("Analysis not found or unauthorized");
        }

        return {
          id: analysis.id,
          resumeId: analysis.resumeId,
          jobDescription: analysis.jobDescription,
          matchScore: analysis.matchScore,
          missingKeywords: JSON.parse(analysis.missingKeywords || "[]"),
          technicalSkillsGaps: JSON.parse(analysis.technicalSkillsGaps || "[]"),
          softSkillsGaps: JSON.parse(analysis.softSkillsGaps || "[]"),
          atsCompatibilityIssues: JSON.parse(analysis.atsCompatibilityIssues || "[]"),
          rephraSuggestions: JSON.parse(analysis.rephraSuggestions || "[]"),
          overallFeedback: analysis.overallFeedback,
          createdAt: analysis.createdAt,
        };
      } catch (error) {
        console.error("[Get Analysis] Error:", error);
        throw new Error("Failed to fetch analysis");
      }
    }),

  /**
   * Get user's analysis history
   */
  listAnalyses: listProcedure
    .input(z.object({ limit: z.number().int().positive().max(100).default(20) }))
    .query(async ({ ctx, input }) => {
      try {
        const userId = ctx.user?.id || 1;
        const analyses = await getUserAnalyses(userId, input.limit);
        return analyses.map((a) => ({
          id: a.id,
          resumeId: a.resumeId,
          matchScore: a.matchScore,
          jobDescriptionPreview: a.jobDescription.substring(0, 100) + "...",
          createdAt: a.createdAt,
        }));
      } catch (error) {
        console.error("[List Analyses] Error:", error);
        throw new Error("Failed to fetch analysis history");
      }
    }),

  /**
   * Delete an analysis result
   */
  deleteAnalysis: deleteProcedure
    .input(z.object({ analysisId: z.number().int().positive() }))
    .mutation(async ({ ctx, input }) => {
      try {
        const userId = ctx.user?.id || 1;
        await deleteAnalysis(input.analysisId, userId);
        return { success: true };
      } catch (error) {
        console.error("[Delete Analysis] Error:", error);
        throw new Error(
          error instanceof Error ? error.message : "Failed to delete analysis"
        );
      }
    }),

  /**
   * Direct analysis endpoint for testing (skips storage)
   */
  directAnalyze: publicProcedure
    .input(
      z.object({
        resumeText: z.string().min(20),
        jobDescription: z.string().min(50).max(5000),
      })
    )
    .mutation(async ({ input }) => {
      try {
        console.log("[Direct Analyze] Starting analysis...");
        
        // Perform AI analysis directly
        const analysis = await analyzeResumeAgainstJobDescription(
          input.resumeText,
          input.jobDescription
        );

        console.log("[Direct Analyze] Analysis complete:", analysis.matchScore);
        
        return {
          matchScore: analysis.matchScore,
          missingKeywords: analysis.missingKeywords,
          technicalSkillsGaps: analysis.technicalSkillsGaps,
          softSkillsGaps: analysis.softSkillsGaps,
          atsCompatibilityIssues: analysis.atsCompatibilityIssues,
          rephraSuggestions: analysis.rephraSuggestions,
          overallFeedback: analysis.overallFeedback,
        };
      } catch (error) {
        console.error("[Direct Analyze] Error:", error);
        throw new Error(
          error instanceof Error ? error.message : "Failed to analyze resume"
        );
      }
    }),
});
