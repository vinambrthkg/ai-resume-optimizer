import { useParams } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, ArrowLeft, Download, Share2, AlertCircle, CheckCircle2, Zap } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";
import { toast } from "sonner";

export default function Results() {
  const { analysisId } = useParams<{ analysisId: string }>();
  const { user, loading: authLoading } = useAuth();
  const [, navigate] = useLocation();

  const { data: analysis, isLoading } = trpc.resume.getAnalysis.useQuery(
    { analysisId: parseInt(analysisId || "0") },
    { enabled: !!analysisId && !!user }
  );

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-slate-600">Loading your analysis...</p>
        </div>
      </div>
    );
  }

  if (!analysis) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100">
        <Card className="p-8 text-center max-w-md">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Analysis Not Found</h2>
          <p className="text-slate-600 mb-6">The analysis you're looking for doesn't exist or has been deleted.</p>
          <Button onClick={() => navigate("/upload")} className="bg-blue-600 hover:bg-blue-700">
            Go Back
          </Button>
        </Card>
      </div>
    );
  }

  const getScoreColor = (score: number) => {
    if (score >= 80) return "bg-green-100 text-green-800";
    if (score >= 60) return "bg-yellow-100 text-yellow-800";
    return "bg-red-100 text-red-800";
  };

  const getScoreLabel = (score: number) => {
    if (score >= 80) return "Excellent";
    if (score >= 60) return "Good";
    return "Needs Improvement";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-12">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <button
            onClick={() => navigate("/upload")}
            className="flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Upload
          </button>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" className="gap-2">
              <Download className="w-4 h-4" />
              Export
            </Button>
            <Button variant="outline" size="sm" className="gap-2">
              <Share2 className="w-4 h-4" />
              Share
            </Button>
          </div>
        </div>

        {/* Match Score Card */}
        <Card className="p-8 bg-white border-slate-200 shadow-lg mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <div>
              <h1 className="text-4xl font-bold text-slate-900 mb-2">Your Match Score</h1>
              <p className="text-slate-600 mb-6">How well your resume aligns with the job description</p>
            </div>
            <div className="flex items-center justify-center">
              <div className="relative w-48 h-48">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                  <circle
                    cx="50"
                    cy="50"
                    r="45"
                    fill="none"
                    stroke="#e2e8f0"
                    strokeWidth="8"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r="45"
                    fill="none"
                    stroke={analysis.matchScore >= 80 ? "#10b981" : analysis.matchScore >= 60 ? "#f59e0b" : "#ef4444"}
                    strokeWidth="8"
                    strokeDasharray={`${(analysis.matchScore / 100) * 282.7} 282.7`}
                    strokeLinecap="round"
                    className="transition-all duration-1000"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-5xl font-bold text-slate-900">{analysis.matchScore}</span>
                  <span className="text-sm text-slate-600">%</span>
                </div>
              </div>
            </div>
          </div>
          <div className="mt-6 p-4 bg-slate-50 rounded-lg">
            <p className={`text-lg font-semibold ${getScoreColor(analysis.matchScore)} px-4 py-2 rounded-lg inline-block`}>
              {getScoreLabel(analysis.matchScore)} Match
            </p>
          </div>
        </Card>

        {/* Analysis Sections */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Missing Keywords */}
          <Card className="p-6 bg-white border-slate-200 shadow-lg">
            <h2 className="text-2xl font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <Zap className="w-6 h-6 text-amber-500" />
              Missing Keywords
            </h2>
            <div className="space-y-2">
              {analysis.missingKeywords.length > 0 ? (
                analysis.missingKeywords.map((keyword: string, idx: number) => (
                  <Badge key={idx} variant="outline" className="bg-amber-50 text-amber-900 border-amber-200">
                    {keyword}
                  </Badge>
                ))
              ) : (
                <p className="text-slate-600">Great! Your resume includes most relevant keywords.</p>
              )}
            </div>
          </Card>

          {/* Technical Skills Gaps */}
          <Card className="p-6 bg-white border-slate-200 shadow-lg">
            <h2 className="text-2xl font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <AlertCircle className="w-6 h-6 text-red-500" />
              Technical Skills Gaps
            </h2>
            <div className="space-y-2">
              {analysis.technicalSkillsGaps.length > 0 ? (
                analysis.technicalSkillsGaps.map((skill: string, idx: number) => (
                  <div key={idx} className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-900">
                    {skill}
                  </div>
                ))
              ) : (
                <p className="text-slate-600">Your technical skills align well with the job requirements.</p>
              )}
            </div>
          </Card>

          {/* Soft Skills Gaps */}
          <Card className="p-6 bg-white border-slate-200 shadow-lg">
            <h2 className="text-2xl font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <CheckCircle2 className="w-6 h-6 text-blue-500" />
              Soft Skills Gaps
            </h2>
            <div className="space-y-2">
              {analysis.softSkillsGaps.length > 0 ? (
                analysis.softSkillsGaps.map((skill: string, idx: number) => (
                  <div key={idx} className="p-3 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-900">
                    {skill}
                  </div>
                ))
              ) : (
                <p className="text-slate-600">Your soft skills match the job requirements.</p>
              )}
            </div>
          </Card>

          {/* ATS Issues */}
          <Card className="p-6 bg-white border-slate-200 shadow-lg">
            <h2 className="text-2xl font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <AlertCircle className="w-6 h-6 text-orange-500" />
              ATS Compatibility
            </h2>
            <div className="space-y-2">
              {analysis.atsCompatibilityIssues.length > 0 ? (
                analysis.atsCompatibilityIssues.map((issue: string, idx: number) => (
                  <div key={idx} className="p-3 bg-orange-50 border border-orange-200 rounded-lg text-sm text-orange-900">
                    {issue}
                  </div>
                ))
              ) : (
                <p className="text-slate-600">Your resume is ATS-friendly!</p>
              )}
            </div>
          </Card>
        </div>

        {/* Rephrasing Suggestions */}
        {analysis.rephraSuggestions.length > 0 && (
          <Card className="p-6 bg-white border-slate-200 shadow-lg mb-8">
            <h2 className="text-2xl font-semibold text-slate-900 mb-6">Rephrasing Suggestions</h2>
            <div className="space-y-6">
              {analysis.rephraSuggestions.map((suggestion: any, idx: number) => (
                <div key={idx} className="border-l-4 border-blue-500 pl-4">
                  <p className="text-sm text-slate-600 mb-2">Original:</p>
                  <p className="text-slate-900 mb-3 italic">"{suggestion.original}"</p>
                  <p className="text-sm text-slate-600 mb-2">Suggested:</p>
                  <p className="text-slate-900 mb-3 font-medium">"{suggestion.suggested}"</p>
                  <p className="text-sm text-slate-600 bg-blue-50 p-3 rounded">
                    <strong>Why:</strong> {suggestion.reason}
                  </p>
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Overall Feedback */}
        <Card className="p-6 bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200 shadow-lg mb-8">
          <h2 className="text-2xl font-semibold text-slate-900 mb-4">Overall Feedback</h2>
          <p className="text-slate-700 leading-relaxed text-lg">{analysis.overallFeedback}</p>
        </Card>

        {/* Action Buttons */}
        <div className="flex gap-4 justify-center">
          <Button onClick={() => navigate("/upload")} className="bg-blue-600 hover:bg-blue-700">
            Analyze Another Resume
          </Button>
          <Button onClick={() => navigate("/history")} variant="outline">
            View History
          </Button>
        </div>
      </div>
    </div>
  );
}
