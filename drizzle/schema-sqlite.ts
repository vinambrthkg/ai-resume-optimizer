import { int, sqliteTable, text, integer } from "drizzle-orm/sqlite-core";

/**
 * SQLite schema for local development
 * Compatible with better-sqlite3
 */
export const users = sqliteTable("users", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  openId: text("openId").notNull().unique(),
  name: text("name"),
  email: text("email"),
  loginMethod: text("loginMethod"),
  role: text("role", { enum: ["user", "admin"] }).default("user").notNull(),
  createdAt: integer("createdAt", { mode: "timestamp" }).notNull().default(new Date()),
  updatedAt: integer("updatedAt", { mode: "timestamp" }).notNull().default(new Date()),
  lastSignedIn: integer("lastSignedIn", { mode: "timestamp" }).notNull().default(new Date()),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Resumes table: stores uploaded resume metadata and file references
 */
export const resumes = sqliteTable("resumes", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  fileName: text("fileName").notNull(),
  fileKey: text("fileKey").notNull(),
  fileUrl: text("fileUrl").notNull(),
  extractedText: text("extractedText"),
  uploadedAt: integer("uploadedAt", { mode: "timestamp" }).notNull().default(new Date()),
  createdAt: integer("createdAt", { mode: "timestamp" }).notNull().default(new Date()),
  updatedAt: integer("updatedAt", { mode: "timestamp" }).notNull().default(new Date()),
});

export type Resume = typeof resumes.$inferSelect;
export type InsertResume = typeof resumes.$inferInsert;

/**
 * Analysis results table: stores resume optimization analysis results
 */
export const analysisResults = sqliteTable("analysisResults", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  resumeId: integer("resumeId").notNull().references(() => resumes.id, { onDelete: "cascade" }),
  jobDescription: text("jobDescription").notNull(),
  matchScore: integer("matchScore").notNull(),
  missingKeywords: text("missingKeywords"),
  technicalSkillsGaps: text("technicalSkillsGaps"),
  softSkillsGaps: text("softSkillsGaps"),
  atsCompatibilityIssues: text("atsCompatibilityIssues"),
  rephraSuggestions: text("rephraSuggestions"),
  overallFeedback: text("overallFeedback"),
  analysisData: text("analysisData"),
  createdAt: integer("createdAt", { mode: "timestamp" }).notNull().default(new Date()),
  updatedAt: integer("updatedAt", { mode: "timestamp" }).notNull().default(new Date()),
});

export type AnalysisResult = typeof analysisResults.$inferSelect;
export type InsertAnalysisResult = typeof analysisResults.$inferInsert;
