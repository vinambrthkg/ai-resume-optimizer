import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowLeft, CheckCircle, AlertCircle, TrendingUp } from "lucide-react";

interface AnalysisData {
  matchScore: number;
  missingKeywords: string[];
  technicalSkillsGaps: string[];
  softSkillsGaps: string[];
  atsCompatibilityIssues: string[];
  rephraSuggestions: any[];
  overallFeedback: string;
}

export default function ResultsDirect() {
  const [, navigate] = useLocation();
  const [analysisData, setAnalysisData] = useState<AnalysisData | null>(null);

  useEffect(() => {
    // Get analysis data from sessionStorage
    const data = sessionStorage.getItem("analysisData");
    if (data) {
      try {
        setAnalysisData(JSON.parse(data));
      } catch (error) {
        console.error("Failed to parse analysis data:", error);
        navigate("/upload");
      }
    } else {
      navigate("/upload");
    }
  }, [navigate]);

  if (!analysisData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-600";
    if (score >= 60) return "text-yellow-600";
    return "text-red-600";
  };

  const getScoreBgColor = (score: number) => {
    if (score >= 80) return "bg-green-50";
    if (score >= 60) return "bg-yellow-50";
    return "bg-red-50";
  };

  const renderSuggestion = (suggestion: any) => {
    // Handle object format: { original, suggested, reason }
    if (typeof suggestion === "object" && suggestion !== null) {
      const original = suggestion.original || "";
      const suggested = suggestion.suggested || "";
      const reason = suggestion.reason || "";

      return (
        <div className="space-y-2">
          {original && (
            <div>
              <span className="font-semibold text-red-600">Original:</span>
              <p className="text-slate-600 mt-1">{original}</p>
            </div>
          )}
          {suggested && (
            <div>
              <span className="font-semibold text-green-600">Suggested:</span>
              <p className="text-slate-600 mt-1">{suggested}</p>
            </div>
          )}
          {reason && (
            <div>
              <span className="font-semibold text-blue-600">Reason:</span>
              <p className="text-slate-600 mt-1">{reason}</p>
            </div>
          )}
        </div>
      );
    }

    // Handle string format
    return <p>{String(suggestion)}</p>;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <Button
            onClick={() => navigate("/upload")}
            variant="outline"
            className="mb-4 flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Upload
          </Button>
          <h1 className="text-4xl font-bold text-slate-900 mb-2">Resume Analysis Results</h1>
          <p className="text-lg text-slate-600">Here's how your resume compares to the job description</p>
        </div>

        {/* Match Score */}
        <Card className={`p-8 mb-8 ${getScoreBgColor(analysisData.matchScore)}`}>
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-semibold text-slate-900 mb-2">Overall Match Score</h2>
              <p className="text-slate-600">How well your resume aligns with the job description</p>
            </div>
            <div className="text-right">
              <div className={`text-6xl font-bold ${getScoreColor(analysisData.matchScore)}`}>
                {analysisData.matchScore}%
              </div>
              <TrendingUp className={`w-8 h-8 ${getScoreColor(analysisData.matchScore)} mt-2`} />
            </div>
          </div>
        </Card>

        {/* Overall Feedback */}
        {analysisData.overallFeedback && (
          <Card className="p-8 mb-8 bg-blue-50 border-blue-200">
            <h3 className="text-xl font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <CheckCircle className="w-6 h-6 text-blue-600" />
              Overall Feedback
            </h3>
            <p className="text-slate-700 leading-relaxed">{analysisData.overallFeedback}</p>
          </Card>
        )}

        {/* Missing Keywords */}
        {analysisData.missingKeywords && analysisData.missingKeywords.length > 0 && (
          <Card className="p-8 mb-8">
            <h3 className="text-xl font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <AlertCircle className="w-6 h-6 text-orange-600" />
              Missing Keywords ({analysisData.missingKeywords.length})
            </h3>
            <div className="flex flex-wrap gap-2">
              {analysisData.missingKeywords.map((keyword, idx) => (
                <span key={idx} className="px-3 py-1 bg-orange-100 text-orange-800 rounded-full text-sm">
                  {keyword}
                </span>
              ))}
            </div>
          </Card>
        )}

        {/* Technical Skills Gaps */}
        {analysisData.technicalSkillsGaps && analysisData.technicalSkillsGaps.length > 0 && (
          <Card className="p-8 mb-8">
            <h3 className="text-xl font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <AlertCircle className="w-6 h-6 text-red-600" />
              Technical Skills Gaps ({analysisData.technicalSkillsGaps.length})
            </h3>
            <ul className="space-y-2">
              {analysisData.technicalSkillsGaps.map((skill, idx) => (
                <li key={idx} className="text-slate-700 flex items-start gap-2">
                  <span className="text-red-600 mt-1">•</span>
                  {skill}
                </li>
              ))}
            </ul>
          </Card>
        )}

        {/* Soft Skills Gaps */}
        {analysisData.softSkillsGaps && analysisData.softSkillsGaps.length > 0 && (
          <Card className="p-8 mb-8">
            <h3 className="text-xl font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <AlertCircle className="w-6 h-6 text-yellow-600" />
              Soft Skills Gaps ({analysisData.softSkillsGaps.length})
            </h3>
            <ul className="space-y-2">
              {analysisData.softSkillsGaps.map((skill, idx) => (
                <li key={idx} className="text-slate-700 flex items-start gap-2">
                  <span className="text-yellow-600 mt-1">•</span>
                  {skill}
                </li>
              ))}
            </ul>
          </Card>
        )}

        {/* ATS Compatibility Issues */}
        {analysisData.atsCompatibilityIssues && analysisData.atsCompatibilityIssues.length > 0 && (
          <Card className="p-8 mb-8">
            <h3 className="text-xl font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <AlertCircle className="w-6 h-6 text-red-600" />
              ATS Compatibility Issues ({analysisData.atsCompatibilityIssues.length})
            </h3>
            <ul className="space-y-2">
              {analysisData.atsCompatibilityIssues.map((issue, idx) => (
                <li key={idx} className="text-slate-700 flex items-start gap-2">
                  <span className="text-red-600 mt-1">•</span>
                  {issue}
                </li>
              ))}
            </ul>
          </Card>
        )}

        {/* Rephrasing Suggestions */}
        {analysisData.rephraSuggestions && analysisData.rephraSuggestions.length > 0 && (
          <Card className="p-8 mb-8">
            <h3 className="text-xl font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <CheckCircle className="w-6 h-6 text-green-600" />
              Rephrasing Suggestions ({analysisData.rephraSuggestions.length})
            </h3>
            <ul className="space-y-3">
              {analysisData.rephraSuggestions.map((suggestion, idx) => (
                <li key={idx} className="text-slate-700 bg-green-50 p-4 rounded-lg border border-green-200">
                  {renderSuggestion(suggestion)}
                </li>
              ))}
            </ul>
          </Card>
        )}

        {/* Action Buttons */}
        <div className="mt-12 flex gap-4 justify-center">
          <Button
            onClick={() => navigate("/upload")}
            className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg font-semibold"
          >
            Analyze Another Resume
          </Button>
          <Button
            onClick={() => window.print()}
            variant="outline"
            className="px-8 py-3 rounded-lg font-semibold"
          >
            Print Results
          </Button>
        </div>
      </div>
    </div>
  );
}
