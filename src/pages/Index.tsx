import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { MessageSquare, ArrowRight, CheckCircle, Target, BarChart3, Users } from "lucide-react";

export default function Index() {
  const { user, isLoading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isLoading && user) {
      navigate("/dashboard", { replace: true });
    }
  }, [user, isLoading, navigate]);

  const features = [
    {
      icon: Target,
      title: "Smart Resume Analysis",
      description: "AI extracts your skills and experience to generate personalized questions",
    },
    {
      icon: MessageSquare,
      title: "AI-Powered Interviewer",
      description: "Practice with an animated avatar that simulates real interview scenarios",
    },
    {
      icon: BarChart3,
      title: "Detailed Feedback",
      description: "Get actionable insights on your answers with specific improvement suggestions",
    },
    {
      icon: Users,
      title: "Track Your Progress",
      description: "Monitor improvement over time with comprehensive analytics",
    },
  ];

  const benefits = [
    "Unlimited practice interviews",
    "Both technical and behavioral questions",
    "Voice and text response options",
    "Personalized question generation",
    "Real-time AI feedback",
    "Progress tracking dashboard",
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <img src="/logo.svg" alt="logo" className="w-10 h-10" />
            <span className="text-lg font-bold">Ai Powered Mock Interview</span>
          </div>
          <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={() => navigate("/auth")}>
              Sign in
            </Button>
            <Button onClick={() => navigate("/auth")} className="gap-2">
              Get Started <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </header>

      {/* Hero section */}
      <section className="py-20 lg:py-32">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-accent text-accent-foreground text-sm font-medium mb-6">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
              </span>
              AI-Powered Interview Preparation
            </div>
            <h1 className="text-4xl lg:text-6xl font-bold tracking-tight mb-6">
              Ace Your Next Interview with{" "}
              <span className="text-primary">AI Practice</span>
            </h1>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              Get personalized interview questions based on your resume and target job 
              Practice with our AI interviewer and receive detailed feedback to improve
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" onClick={() => navigate("/auth")} className="gap-2">
                Start Practicing Free <ArrowRight className="w-5 h-5" />
              </Button>
            
            </div>
          </div>
        </div>
      </section>


    </div>
  );
}
