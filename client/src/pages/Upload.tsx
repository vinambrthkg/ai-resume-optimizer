import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { UploadCloud, FileText, AlertCircle, Loader2 } from "lucide-react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

export default function Upload() {
  const { user, loading: authLoading } = useAuth();
  const [, navigate] = useLocation();
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [resumeText, setResumeText] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [useTextInput, setUseTextInput] = useState(false);

  const uploadMutation = trpc.resume.uploadResume.useMutation();
  const analyzeMutation = trpc.resume.analyzeResume.useMutation();
  const directAnalyzeMutation = trpc.resume.directAnalyze.useMutation();

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // For local testing, allow access without authentication
  // if (!user) {
  //   navigate("/");
  //   return null;
  // }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.type !== "application/pdf") {
        toast.error("Please upload a PDF file");
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        toast.error("File size must be less than 10MB");
        return;
      }
      setResumeFile(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const file = e.dataTransfer.files?.[0];
    if (file) {
      if (file.type !== "application/pdf") {
        toast.error("Please upload a PDF file");
        return;
      }
      setResumeFile(file);
    }
  };

  const handleAnalyze = async () => {
    if (!useTextInput && !resumeFile) {
      toast.error("Please upload a resume or paste resume text");
      return;
    }

    if (useTextInput && !resumeText.trim()) {
      toast.error("Please paste your resume text");
      return;
    }

    if (!jobDescription.trim()) {
      toast.error("Please paste a job description");
      return;
    }

    if (jobDescription.trim().length < 50) {
      toast.error("Job description must be at least 50 characters");
      return;
    }

    setIsAnalyzing(true);

    try {
      if (useTextInput) {
        // For text input, use direct analyze endpoint (no storage needed)
        console.log("[Upload] Using direct analyze for text input");
        const analysisResult = await directAnalyzeMutation.mutateAsync({
          resumeText,
          jobDescription,
        });

        toast.success("Analysis complete!");
        // Store the analysis data in sessionStorage and navigate to results
        sessionStorage.setItem("analysisData", JSON.stringify(analysisResult));
        navigate("/results-direct");
      } else {
        // For PDF upload, use the full upload flow
        // Convert file to base64
        const arrayBuffer = await resumeFile!.arrayBuffer();
        const uint8Array = new Uint8Array(arrayBuffer);
        let binaryString = "";
        for (let i = 0; i < uint8Array.length; i++) {
          binaryString += String.fromCharCode(uint8Array[i]);
        }
        const fileBase64 = btoa(binaryString);

        // Upload resume
        const uploadResult = await uploadMutation.mutateAsync({
          fileName: resumeFile!.name,
          fileBase64,
          mimeType: "application/pdf",
        });

        toast.success("Resume uploaded successfully");

        // Analyze resume
        const analysisResult = await analyzeMutation.mutateAsync({
          resumeId: uploadResult.resumeId,
          jobDescription,
        });

        toast.success("Analysis complete!");
        navigate(`/results/${analysisResult.analysisId}`);
      }
    } catch (error) {
      console.error("Error:", error);
      toast.error(error instanceof Error ? error.message : "Failed to analyze resume");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">Optimize Your Resume</h1>
          <p className="text-lg text-slate-600">Upload your resume and paste the job description to get started</p>
        </div>

        {/* Toggle between upload and text input */}
        <div className="mb-8 flex gap-4 justify-center">
          <Button
            onClick={() => setUseTextInput(false)}
            variant={!useTextInput ? "default" : "outline"}
            className={!useTextInput ? "bg-blue-600" : ""}
          >
            Upload PDF
          </Button>
          <Button
            onClick={() => setUseTextInput(true)}
            variant={useTextInput ? "default" : "outline"}
            className={useTextInput ? "bg-blue-600" : ""}
          >
            Paste Resume Text
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Resume Upload or Text Input */}
          <Card className="p-8 bg-white border-slate-200 shadow">
            <h2 className="text-2xl font-semibold text-slate-900 mb-6 flex items-center gap-2">
              <FileText className="w-6 h-6 text-blue-600" />
              {useTextInput ? "Paste Resume" : "Upload Resume"}
            </h2>

            {!useTextInput ? (
              <>
                <div
                  onDragOver={handleDragOver}
                  onDrop={handleDrop}
                  className="border-2 border-dashed border-slate-300 rounded-lg p-8 text-center cursor-pointer hover:border-blue-400 hover:bg-blue-50/50 transition-colors"
                >
                  <UploadCloud className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                  <p className="text-slate-600 mb-2">Drag and drop your PDF resume here</p>
                  <p className="text-sm text-slate-500 mb-4">or</p>
                  <Input
                    type="file"
                    accept=".pdf"
                    onChange={handleFileChange}
                    className="hidden"
                    id="file-input"
                  />
                  <label htmlFor="file-input" className="cursor-pointer">
                    <Button variant="outline" asChild>
                      <span>Browse Files</span>
                    </Button>
                  </label>
                </div>
                {resumeFile && (
                  <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                    <p className="text-sm text-green-800">✓ {resumeFile.name}</p>
                  </div>
                )}
              </>
            ) : (
              <Textarea
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
                placeholder="Paste your resume text here..."
                className="min-h-64 p-4 border border-slate-300 rounded-lg"
              />
            )}
          </Card>

          {/* Job Description Input */}
          <Card className="p-8 bg-white border-slate-200 shadow">
            <h2 className="text-2xl font-semibold text-slate-900 mb-6 flex items-center gap-2">
              <AlertCircle className="w-6 h-6 text-blue-600" />
              Job Description
            </h2>
            <Textarea
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste the complete job description for the best analysis results"
              className="min-h-64 p-4 border border-slate-300 rounded-lg"
            />
            <p className="text-xs text-slate-500 mt-2">
              Paste the complete job description for the best analysis results
            </p>
          </Card>
        </div>

        {/* Analyze Button */}
        <div className="mt-8 text-center">
          <Button
            onClick={handleAnalyze}
            disabled={isAnalyzing}
            className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg font-semibold flex items-center gap-2 mx-auto"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Analyzing...
              </>
            ) : (
              "Analyze Resume"
            )}
          </Button>
        </div>

        {/* What We Analyze */}
        <div className="mt-16 bg-white rounded-lg p-8 shadow">
          <h3 className="text-2xl font-bold text-slate-900 mb-6">What We Analyze</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-semibold text-slate-900 mb-2">Match score between your resume and job description</h4>
              <p className="text-slate-600">See how well your resume aligns with the job requirements</p>
            </div>
            <div>
              <h4 className="font-semibold text-slate-900 mb-2">Missing technical and soft skills</h4>
              <p className="text-slate-600">Identify gaps in your skill set compared to job requirements</p>
            </div>
            <div>
              <h4 className="font-semibold text-slate-900 mb-2">ATS compatibility issues</h4>
              <p className="text-slate-600">Ensure your resume passes automated screening systems</p>
            </div>
            <div>
              <h4 className="font-semibold text-slate-900 mb-2">Rephrasing suggestions for bullet points</h4>
              <p className="text-slate-600">Get actionable recommendations to improve your resume</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
