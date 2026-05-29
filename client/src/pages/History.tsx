import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, ArrowLeft, Trash2, Eye, Calendar } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";
import { toast } from "sonner";
import { useState } from "react";

export default function History() {
  const { user, loading: authLoading } = useAuth();
  const [, navigate] = useLocation();
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const { data: analyses, isLoading, refetch } = trpc.resume.listAnalyses.useQuery(
    { limit: 50 },
    { enabled: !!user }
  );

  const deleteMutation = trpc.resume.deleteAnalysis.useMutation();

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-slate-600">Loading your history...</p>
        </div>
      </div>
    );
  }

  const handleDelete = async (analysisId: number) => {
    if (!confirm("Are you sure you want to delete this analysis?")) {
      return;
    }

    setDeletingId(analysisId);
    try {
      await deleteMutation.mutateAsync({ analysisId });
      toast.success("Analysis deleted");
      refetch();
    } catch (error) {
      toast.error("Failed to delete analysis");
    } finally {
      setDeletingId(null);
    }
  };

  const getScoreBadgeColor = (score: number) => {
    if (score >= 80) return "bg-green-100 text-green-800";
    if (score >= 60) return "bg-yellow-100 text-yellow-800";
    return "bg-red-100 text-red-800";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-12">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <button
              onClick={() => navigate("/upload")}
              className="flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium mb-4"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Upload
            </button>
            <h1 className="text-4xl font-bold text-slate-900">Analysis History</h1>
            <p className="text-slate-600 mt-2">View all your previous resume analyses</p>
          </div>
        </div>

        {/* Analyses List */}
        {analyses && analyses.length > 0 ? (
          <div className="space-y-4">
            {analyses.map((analysis) => (
              <Card
                key={analysis.id}
                className="p-6 bg-white border-slate-200 shadow-lg hover:shadow-xl transition-shadow"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-2">
                      <Badge className={getScoreBadgeColor(analysis.matchScore)}>
                        {analysis.matchScore}% Match
                      </Badge>
                      <span className="text-sm text-slate-600 flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        {new Date(analysis.createdAt).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                    <p className="text-slate-700 line-clamp-2 mb-3">
                      {analysis.jobDescriptionPreview}
                    </p>
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                      <span className="inline-block px-3 py-1 bg-slate-100 rounded-full">
                        Resume #{analysis.resumeId}
                      </span>
                    </div>
                  </div>

                  <div className="flex gap-2 flex-shrink-0">
                    <Button
                      onClick={() => navigate(`/results/${analysis.id}`)}
                      size="sm"
                      className="bg-blue-600 hover:bg-blue-700 gap-2"
                    >
                      <Eye className="w-4 h-4" />
                      View
                    </Button>
                    <Button
                      onClick={() => handleDelete(analysis.id)}
                      disabled={deletingId === analysis.id}
                      size="sm"
                      variant="outline"
                      className="gap-2 text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                      {deletingId === analysis.id ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Trash2 className="w-4 h-4" />
                      )}
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="p-12 bg-white border-slate-200 shadow-lg text-center">
            <div className="mb-4">
              <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Calendar className="w-8 h-8 text-slate-400" />
              </div>
            </div>
            <h2 className="text-2xl font-bold text-slate-900 mb-2">No Analyses Yet</h2>
            <p className="text-slate-600 mb-6">
              You haven't analyzed any resumes yet. Start by uploading your resume and a job description.
            </p>
            <Button
              onClick={() => navigate("/upload")}
              className="bg-blue-600 hover:bg-blue-700"
            >
              Analyze Your First Resume
            </Button>
          </Card>
        )}
      </div>
    </div>
  );
}
