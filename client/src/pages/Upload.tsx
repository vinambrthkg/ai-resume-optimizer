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
      let uploadResult;

      if (useTextInput) {
        // Use text input directly
        uploadResult = await uploadMutation.mutateAsync({
          fileName: "resume_text.txt",
          fileBase64: btoa(resumeText),
          mimeType: "text/plain",
        });
      } else {
        // Convert file to base64
        const arrayBuffer = await resumeFile!.arrayBuffer();
        const uint8Array = new Uint8Array(arrayBuffer);
        let binaryString = "";
        for (let i = 0; i < uint8Array.length; i++) {
          binaryString += String.fromCharCode(uint8Array[i]);
        }
        const fileBase64 = btoa(binaryString);

        // Upload resume
        uploadResult = await uploadMutation.mutateAsync({
          fileName: resumeFile!.name,
          fileBase64,
          mimeType: "application/pdf",
        });
      }

      toast.success("Resume uploaded successfully");

      // Analyze resume
      const analysisResult = await analyzeMutation.mutateAsync({
        resumeId: uploadResult.resumeId,
        jobDescription,
      });

      toast.success("Analysis complete!");
      navigate(`/results/${analysisResult.analysisId}`);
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
                  <p className="text-slate-900 font-medium mb-2">Drag and drop your PDF resume here</p>
                  <p className="text-sm text-slate-600 mb-4">or</p>
                  <input
                    type="file"
                    accept=".pdf"
                    onChange={handleFileChange}
                    className="hidden"
                    id="resume-upload"
                  />
                  <label htmlFor="resume-upload">
                    <Button variant="outline" className="cursor-pointer">
                      Browse Files
                    </Button>
                  </label>
                </div>

                {resumeFile && (
                  <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg flex items-center gap-3">
                    <FileText className="w-5 h-5 text-blue-600 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-900 truncate">{resumeFile.name}</p>
                      <p className="text-xs text-slate-600">{(resumeFile.size / 1024).toFixed(2)} KB</p>
                    </div>
                    <button
                      onClick={() => setResumeFile(null)}
                      className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                    >
                      Remove
                    </button>
                  </div>
                )}
              </>
            ) : (
              <Textarea
                placeholder="Paste your resume text here..."
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
                className="min-h-64 p-4 border border-slate-300 rounded-lg resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            )}
          </Card>

          {/* Job Description Input */}
          <Card className="p-8 bg-white border-slate-200 shadow">
            <h2 className="text-2xl font-semibold text-slate-900 mb-6">Job Description</h2>

            <Textarea
              placeholder="Paste the job description here..."
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              className="min-h-64 p-4 border border-slate-300 rounded-lg resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />

            <div className="mt-4 flex items-start gap-2 text-sm text-slate-600">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <p>Paste the complete job description for the best analysis results</p>
            </div>
          </Card>
        </div>

        {/* Analyze Button */}
        <div className="mt-8 flex justify-center">
          <Button
            onClick={handleAnalyze}
            disabled={(!useTextInput && !resumeFile) || (useTextInput && !resumeText.trim()) || !jobDescription.trim() || isAnalyzing}
            size="lg"
            className="bg-blue-600 hover:bg-blue-700 text-white px-12 py-6 text-lg font-semibold"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Analyzing...
              </>
            ) : (
              "Analyze Resume"
            )}
          </Button>
        </div>

        {/* Info Section */}
        <Card className="mt-12 p-6 bg-blue-50 border-blue-200">
          <h3 className="font-semibold text-slate-900 mb-3">What We Analyze</h3>
          <ul className="space-y-2 text-sm text-slate-700">
            <li className="flex items-center gap-2">
              <span className="w-2 h-2 bg-blue-600 rounded-full"></span>
              Match score between your resume and job description
            </li>
            <li className="flex items-center gap-2">
              <span className="w-2 h-2 bg-blue-600 rounded-full"></span>
              Missing technical and soft skills
            </li>
            <li className="flex items-center gap-2">
              <span className="w-2 h-2 bg-blue-600 rounded-full"></span>
              ATS compatibility issues
            </li>
            <li className="flex items-center gap-2">
              <span className="w-2 h-2 bg-blue-600 rounded-full"></span>
              Rephrasing suggestions for bullet points
            </li>
          </ul>
        </Card>
      </div>
    </div>
  );
}
