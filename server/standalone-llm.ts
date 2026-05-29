/**
 * Standalone LLM Integration
 * Uses free alternatives to Manus LLM API:
 * - Hugging Face Inference API (free tier)
 * - Local Ollama (if available)
 * - Fallback to rule-based analysis
 */

export interface AnalysisResponse {
  matchScore: number;
  missingKeywords: string[];
  technicalSkills: string[];
  softSkills: string[];
  suggestions: string[];
  atsScore: number;
}

/**
 * Analyze resume against job description using free LLM
 */
export async function analyzeResumeWithLLM(
  resumeText: string,
  jobDescription: string
): Promise<AnalysisResponse> {
  // Try Hugging Face API first (free tier available)
  try {
    return await analyzeWithHuggingFace(resumeText, jobDescription);
  } catch (error) {
    console.warn('HuggingFace API failed, falling back to rule-based analysis:', error);
  }

  // Fallback to rule-based analysis
  return analyzeWithRules(resumeText, jobDescription);
}

/**
 * Analyze using Hugging Face Inference API (free tier)
 */
async function analyzeWithHuggingFace(
  resumeText: string,
  jobDescription: string
): Promise<AnalysisResponse> {
  const hfToken = process.env.HUGGINGFACE_API_KEY;

  if (!hfToken) {
    throw new Error('HUGGINGFACE_API_KEY not set');
  }

  const prompt = `Analyze the following resume against a job description and provide:
1. A match score (0-100)
2. Missing technical keywords
3. Missing soft skills
4. Actionable suggestions
5. ATS compatibility score (0-100)

Resume:
${resumeText}

Job Description:
${jobDescription}

Provide response in JSON format:
{
  "matchScore": number,
  "missingKeywords": string[],
  "technicalSkills": string[],
  "softSkills": string[],
  "suggestions": string[],
  "atsScore": number
}`;

  const response = await fetch('https://api-inference.huggingface.co/models/mistral-community/Mistral-7B-Instruct-v0.2', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${hfToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      inputs: prompt,
      parameters: {
        max_new_tokens: 1000,
      },
    }),
  });

  if (!response.ok) {
    throw new Error(`HuggingFace API error: ${response.statusText}`);
  }

  const data = await response.json();
  const text = data[0]?.generated_text || '';

  // Extract JSON from response
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error('Could not extract JSON from HuggingFace response');
  }

  return JSON.parse(jsonMatch[0]);
}

/**
 * Rule-based analysis (fallback when LLM is not available)
 * This is a simple keyword-matching approach
 */
function analyzeWithRules(resumeText: string, jobDescription: string): AnalysisResponse {
  const resumeLower = resumeText.toLowerCase();
  const jobLower = jobDescription.toLowerCase();

  // Extract keywords from job description
  const jobKeywords = extractKeywords(jobLower);
  const resumeKeywords = extractKeywords(resumeLower);

  // Calculate match score
  const matchingKeywords = jobKeywords.filter((kw) => resumeLower.includes(kw));
  const matchScore = Math.round((matchingKeywords.length / jobKeywords.length) * 100);

  // Find missing keywords
  const missingKeywords = jobKeywords.filter((kw) => !resumeLower.includes(kw)).slice(0, 10);

  // Categorize skills
  const technicalSkwords = extractTechnicalSkills(jobKeywords);
  const softSkills = extractSoftSkills(jobKeywords);

  // Generate suggestions
  const suggestions = generateSuggestions(matchScore, missingKeywords);

  // Calculate ATS score (based on formatting and structure)
  const atsScore = calculateATSScore(resumeText);

  return {
    matchScore: Math.min(100, Math.max(0, matchScore)),
    missingKeywords,
    technicalSkills: technicalSkwords,
    softSkills,
    suggestions,
    atsScore,
  };
}

/**
 * Extract keywords from text
 */
function extractKeywords(text: string): string[] {
  // Common technical and professional keywords
  const keywords = [
    'python',
    'javascript',
    'typescript',
    'react',
    'node.js',
    'express',
    'sql',
    'mongodb',
    'aws',
    'docker',
    'kubernetes',
    'git',
    'agile',
    'scrum',
    'leadership',
    'communication',
    'problem-solving',
    'team',
    'project management',
    'api',
    'rest',
    'graphql',
    'html',
    'css',
    'java',
    'c++',
    'go',
    'rust',
    'machine learning',
    'ai',
    'data analysis',
    'devops',
    'ci/cd',
    'testing',
    'debugging',
    'optimization',
    'performance',
    'security',
    'database',
    'cloud',
    'microservices',
  ];

  return keywords.filter((kw) => text.includes(kw));
}

/**
 * Extract technical skills
 */
function extractTechnicalSkills(keywords: string[]): string[] {
  const technicalKeywords = [
    'python',
    'javascript',
    'typescript',
    'react',
    'node.js',
    'express',
    'sql',
    'mongodb',
    'aws',
    'docker',
    'kubernetes',
    'api',
    'rest',
    'graphql',
    'html',
    'css',
    'java',
    'c++',
    'go',
    'rust',
    'machine learning',
    'ai',
    'data analysis',
    'devops',
    'ci/cd',
    'database',
    'cloud',
    'microservices',
  ];

  return keywords.filter((kw) => technicalKeywords.includes(kw));
}

/**
 * Extract soft skills
 */
function extractSoftSkills(keywords: string[]): string[] {
  const softKeywords = [
    'leadership',
    'communication',
    'problem-solving',
    'team',
    'project management',
    'collaboration',
    'creativity',
    'adaptability',
    'time management',
    'critical thinking',
  ];

  return keywords.filter((kw) => softKeywords.includes(kw));
}

/**
 * Generate suggestions based on analysis
 */
function generateSuggestions(matchScore: number, missingKeywords: string[]): string[] {
  const suggestions: string[] = [];

  if (matchScore < 50) {
    suggestions.push('Your resume has significant gaps. Consider adding more relevant keywords.');
  } else if (matchScore < 75) {
    suggestions.push('Good match! Consider adding the missing keywords to improve your score.');
  } else {
    suggestions.push('Excellent match! Your resume aligns well with the job description.');
  }

  if (missingKeywords.length > 0) {
    suggestions.push(`Add these missing skills: ${missingKeywords.slice(0, 5).join(', ')}`);
  }

  suggestions.push('Use action verbs (e.g., "Developed", "Implemented") to strengthen bullet points.');
  suggestions.push('Include quantifiable metrics (e.g., "Improved performance by 40%").');
  suggestions.push('Ensure your resume is ATS-friendly by using standard formatting.');

  return suggestions;
}

/**
 * Calculate ATS score based on resume formatting
 */
function calculateATSScore(resumeText: string): number {
  let score = 50; // Base score

  // Check for common ATS-friendly elements
  if (resumeText.includes('email') || resumeText.includes('@')) score += 10;
  if (resumeText.includes('phone') || /\d{3}-\d{3}-\d{4}/.test(resumeText)) score += 10;
  if (resumeText.includes('linkedin') || resumeText.includes('github')) score += 10;
  if (resumeText.split('\n').length > 10) score += 10; // Good length
  if (resumeText.includes('•') || resumeText.includes('-')) score += 10; // Bullet points

  return Math.min(100, score);
}
