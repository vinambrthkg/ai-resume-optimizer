/**
 * Local in-memory database for standalone development
 * No external dependencies, no native bindings required
 */

interface User {
  id: number;
  openId: string;
  name?: string | null;
  email?: string | null;
  loginMethod?: string | null;
  role: "user" | "admin";
  createdAt: Date;
  updatedAt: Date;
  lastSignedIn: Date;
}

interface Resume {
  id: number;
  userId: number;
  fileName: string;
  fileKey: string;
  fileUrl: string;
  extractedText?: string | null;
  uploadedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

interface AnalysisResult {
  id: number;
  userId: number;
  resumeId: number;
  jobDescription: string;
  matchScore: number;
  missingKeywords?: string | null;
  technicalSkillsGaps?: string | null;
  softSkillsGaps?: string | null;
  atsCompatibilityIssues?: string | null;
  rephraSuggestions?: string | null;
  overallFeedback?: string | null;
  analysisData?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

class LocalDatabase {
  private users: Map<number, User> = new Map();
  private resumes: Map<number, Resume> = new Map();
  private analysisResults: Map<number, AnalysisResult> = new Map();
  private userIdCounter = 1;
  private resumeIdCounter = 1;
  private analysisIdCounter = 1;

  // User operations
  async upsertUser(user: Partial<User> & { openId: string }): Promise<void> {
    const existing = Array.from(this.users.values()).find(u => u.openId === user.openId);
    if (existing) {
      Object.assign(existing, { ...user, updatedAt: new Date() });
    } else {
      const newUser: User = {
        id: this.userIdCounter++,
        openId: user.openId,
        name: user.name || null,
        email: user.email || null,
        loginMethod: user.loginMethod || null,
        role: user.role || "user",
        createdAt: new Date(),
        updatedAt: new Date(),
        lastSignedIn: user.lastSignedIn || new Date(),
      };
      this.users.set(newUser.id, newUser);
    }
  }

  async getUserByOpenId(openId: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(u => u.openId === openId);
  }

  // Resume operations
  async createResume(data: Partial<Resume> & { userId: number; fileName: string; fileKey: string; fileUrl: string }): Promise<{ insertId: number }> {
    const resume: Resume = {
      id: this.resumeIdCounter++,
      userId: data.userId,
      fileName: data.fileName,
      fileKey: data.fileKey,
      fileUrl: data.fileUrl,
      extractedText: data.extractedText || null,
      uploadedAt: new Date(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.resumes.set(resume.id, resume);
    return { insertId: resume.id };
  }

  async getUserResumes(userId: number): Promise<Resume[]> {
    return Array.from(this.resumes.values())
      .filter(r => r.userId === userId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async getResumeById(resumeId: number): Promise<Resume | null> {
    return this.resumes.get(resumeId) || null;
  }

  // Analysis operations
  async createAnalysisResult(data: Partial<AnalysisResult> & { userId: number; resumeId: number; jobDescription: string; matchScore: number }): Promise<{ insertId: number }> {
    const analysis: AnalysisResult = {
      id: this.analysisIdCounter++,
      userId: data.userId,
      resumeId: data.resumeId,
      jobDescription: data.jobDescription,
      matchScore: data.matchScore,
      missingKeywords: data.missingKeywords || null,
      technicalSkillsGaps: data.technicalSkillsGaps || null,
      softSkillsGaps: data.softSkillsGaps || null,
      atsCompatibilityIssues: data.atsCompatibilityIssues || null,
      rephraSuggestions: data.rephraSuggestions || null,
      overallFeedback: data.overallFeedback || null,
      analysisData: data.analysisData || null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.analysisResults.set(analysis.id, analysis);
    return { insertId: analysis.id };
  }

  async getAnalysisById(analysisId: number): Promise<AnalysisResult | null> {
    return this.analysisResults.get(analysisId) || null;
  }

  async getUserAnalyses(userId: number, limit: number = 50): Promise<AnalysisResult[]> {
    return Array.from(this.analysisResults.values())
      .filter(a => a.userId === userId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, limit);
  }

  async deleteAnalysis(analysisId: number, userId: number): Promise<void> {
    const analysis = this.analysisResults.get(analysisId);
    if (!analysis || analysis.userId !== userId) {
      throw new Error("Unauthorized");
    }
    this.analysisResults.delete(analysisId);
  }
}

// Singleton instance
const localDb = new LocalDatabase();

export async function getDb() {
  return localDb;
}

export async function upsertUser(user: Partial<User> & { openId: string }): Promise<void> {
  return localDb.upsertUser(user);
}

export async function getUserByOpenId(openId: string) {
  return localDb.getUserByOpenId(openId);
}

export async function createResume(data: Partial<Resume> & { userId: number; fileName: string; fileKey: string; fileUrl: string }) {
  const result = await localDb.createResume(data);
  return result;
}

export async function getUserResumes(userId: number) {
  return localDb.getUserResumes(userId);
}

export async function getResumeById(resumeId: number) {
  return localDb.getResumeById(resumeId);
}

export async function createAnalysisResult(data: Partial<AnalysisResult> & { userId: number; resumeId: number; jobDescription: string; matchScore: number }) {
  const result = await localDb.createAnalysisResult(data);
  return result;
}

export async function getAnalysisById(analysisId: number) {
  return localDb.getAnalysisById(analysisId);
}

export async function getUserAnalyses(userId: number, limit: number = 50) {
  return localDb.getUserAnalyses(userId, limit);
}

export async function deleteAnalysis(analysisId: number, userId: number) {
  return localDb.deleteAnalysis(analysisId, userId);
}
