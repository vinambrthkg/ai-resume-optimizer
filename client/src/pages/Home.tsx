import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowRight, CheckCircle2, Zap, BarChart3, Sparkles } from "lucide-react";
import { useLocation } from "wouter";
import { getLoginUrl } from "@/const";

export default function Home() {
  const { user, loading, isAuthenticated } = useAuth();
  const [, navigate] = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100">
      {/* Navigation */}
      <nav className="border-b border-slate-200 bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-blue-600" />
            <span className="text-xl font-bold text-slate-900">ResumeOptimizer</span>
          </div>
          <div>
            {isAuthenticated ? (
              <div className="flex items-center gap-4">
                <span className="text-sm text-slate-600">{user?.name || "User"}</span>
                <Button
                  onClick={() => navigate("/upload")}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  Get Started
                </Button>
              </div>
            ) : (
              <a href={getLoginUrl()}>
                <Button className="bg-blue-600 hover:bg-blue-700">Sign In</Button>
              </a>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <h1 className="text-5xl sm:text-6xl font-bold text-slate-900 leading-tight mb-6">
              Your Resume, <span className="text-blue-600">Optimized</span>
            </h1>
            <p className="text-xl text-slate-600 mb-8 leading-relaxed">
              Stand out to recruiters and ATS systems. Get AI-powered insights to improve your resume and land more interviews.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              {isAuthenticated ? (
                <Button
                  size="lg"
                  onClick={() => navigate("/upload")}
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                >
                  Analyze Your Resume <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
              ) : (
                <a href={getLoginUrl()}>
                  <Button size="lg" className="bg-blue-600 hover:bg-blue-700 text-white">
                    Get Started Free <ArrowRight className="ml-2 w-4 h-4" />
                  </Button>
                </a>
              )}
              <Button size="lg" variant="outline" className="border-slate-300">
                Learn More
              </Button>
            </div>
          </div>

          {/* Feature Cards Preview */}
          <div className="space-y-4">
            <Card className="p-6 bg-white border-slate-200 shadow-lg hover:shadow-xl transition-shadow">
              <div className="flex items-start gap-4">
                <BarChart3 className="w-6 h-6 text-blue-600 flex-shrink-0 mt-1" />
                <div>
                  <h3 className="font-semibold text-slate-900">Match Score</h3>
                  <p className="text-sm text-slate-600">See how well your resume aligns with the job</p>
                </div>
              </div>
            </Card>

            <Card className="p-6 bg-white border-slate-200 shadow-lg hover:shadow-xl transition-shadow">
              <div className="flex items-start gap-4">
                <Zap className="w-6 h-6 text-blue-600 flex-shrink-0 mt-1" />
                <div>
                  <h3 className="font-semibold text-slate-900">Smart Suggestions</h3>
                  <p className="text-sm text-slate-600">Get actionable recommendations to improve impact</p>
                </div>
              </div>
            </Card>

            <Card className="p-6 bg-white border-slate-200 shadow-lg hover:shadow-xl transition-shadow">
              <div className="flex items-start gap-4">
                <CheckCircle2 className="w-6 h-6 text-blue-600 flex-shrink-0 mt-1" />
                <div>
                  <h3 className="font-semibold text-slate-900">ATS Optimized</h3>
                  <p className="text-sm text-slate-600">Ensure your resume passes automated screening</p>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-white border-t border-slate-200 py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-slate-900 mb-4">How It Works</h2>
            <p className="text-xl text-slate-600">Three simple steps to optimize your resume</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                step: "01",
                title: "Upload Resume",
                description: "Upload your PDF resume in seconds",
              },
              {
                step: "02",
                title: "Paste Job Description",
                description: "Share the target job description",
              },
              {
                step: "03",
                title: "Get Insights",
                description: "Receive AI-powered optimization tips",
              },
            ].map((item) => (
              <div key={item.step} className="text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-blue-100 text-blue-600 font-bold text-2xl mb-4">
                  {item.step}
                </div>
                <h3 className="text-xl font-semibold text-slate-900 mb-2">{item.title}</h3>
                <p className="text-slate-600">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <h2 className="text-4xl font-bold text-slate-900 mb-6">Ready to Optimize Your Resume?</h2>
        <p className="text-xl text-slate-600 mb-8 max-w-2xl mx-auto">
          Join thousands of job seekers who have improved their resume with AI-powered insights.
        </p>
        {isAuthenticated ? (
          <Button
            size="lg"
            onClick={() => navigate("/upload")}
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            Start Analyzing <ArrowRight className="ml-2 w-4 h-4" />
          </Button>
        ) : (
          <a href={getLoginUrl()}>
            <Button size="lg" className="bg-blue-600 hover:bg-blue-700 text-white">
              Get Started Free <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
          </a>
        )}
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-slate-50 py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-slate-600">
          <p>&copy; 2026 ResumeOptimizer. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
