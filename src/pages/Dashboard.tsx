import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { createClient } from "@supabase/supabase-js";
import {
  FileText,
  MessageSquare,
  TrendingUp,
  Clock,
  Target,
  ArrowRight,
  Play,
  Upload,
  Briefcase,
  Star,
  Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";
 
/* ================= SUPABASE CLIENT ================= */
const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
);
 
/* ================= TYPES ================= */
interface DashboardStats {
  totalInterviews: number;
  averageScore: number;
  practiceTime: number;   // total minutes
  improvement: number;    // last score - first score
}
 
/* ================= COMPONENT ================= */
export default function Dashboard() {
  const { user } = useAuth();
  const firstName = user?.user_metadata?.full_name?.split(" ")[0] || "there";
 
  const [stats, setStats] = useState<DashboardStats>({
    totalInterviews: 0,
    averageScore: 0,
    practiceTime: 0,
    improvement: 0,
  });
  const [recentSessions, setRecentSessions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
 
  useEffect(() => {
    async function fetchStats() {
      setLoading(true);
      try {
        const { data: sessions } = await supabase
          .from("interview_sessions")
          .select("average_score, duration_minutes, created_at")
          .order("created_at", { ascending: true });
 
        if (sessions && sessions.length > 0) {
          const total = sessions.length;
          const avgScore = Math.round(
            sessions.reduce((s, r) => s + r.average_score, 0) / total
          );
          const practiceTime = sessions.reduce((s, r) => s + (r.duration_minutes || 0), 0);
          const improvement =
            sessions[sessions.length - 1].average_score - sessions[0].average_score;
 
          setStats({ totalInterviews: total, averageScore: avgScore, practiceTime, improvement });
        }
 
        // Fetch 3 most recent for the activity feed
        const { data: recent } = await supabase
          .from("interview_sessions")
          .select("id, created_at, job_role, interview_type, average_score, question_count")
          .order("created_at", { ascending: false })
          .limit(3);
 
        setRecentSessions(recent ?? []);
      } catch (err) {
        console.error("Dashboard fetch error:", err);
      } finally {
        setLoading(false);
      }
    }
 
    fetchStats();
  }, []);
 
  const quickActions = [
    {
      title: "Start Interview",
      description: "Begin a new practice session",
      icon: Play,
      href: "/interview/setup",
      variant: "default" as const,
    },
    {
      title: "Upload Resume",
      description: "Add or update your resume",
      icon: Upload,
      href: "/resume",
      variant: "outline" as const,
    },
    {
      title: "View Analytics",
      description: "Track your progress over time",
      icon: TrendingUp,
      href: "/analytics",
      variant: "outline" as const,
    },
  ];
 
  const scoreColor = (s: number) =>
    s >= 80 ? "text-green-600" : s >= 60 ? "text-yellow-600" : "text-red-500";
 
  const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" });
 
  return (
    <DashboardLayout>
      <div className="space-y-8 animate-fade-in">
 
        {/* Welcome */}
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Welcome back, {firstName}! 👋
          </h1>
          <p className="text-muted-foreground mt-1">
            Ready to ace your next interview? Let's practice!
          </p>
        </div>
 
        {/* Quick actions */}
        <div className="grid gap-4 md:grid-cols-3">
          {quickActions.map((action) => (
            <Card key={action.title} className="card-elevated hover:border-primary/50 transition-colors">
              <CardContent className="p-6">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  <action.icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-semibold mt-4">{action.title}</h3>
                <p className="text-sm text-muted-foreground mt-1">{action.description}</p>
                <Button asChild variant={action.variant} className="w-full mt-4 gap-2">
                  <Link to={action.href}>
                    Get started <ArrowRight className="w-4 h-4" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
 
        {/* Stats grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Interviews</CardTitle>
              <MessageSquare className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
              ) : (
                <>
                  <div className="text-2xl font-bold">{stats.totalInterviews}</div>
                  <p className="text-xs text-muted-foreground">Practice sessions completed</p>
                </>
              )}
            </CardContent>
          </Card>
 
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Average Score</CardTitle>
              <Target className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
              ) : (
                <>
                  <div className={cn("text-2xl font-bold", stats.averageScore > 0 && scoreColor(stats.averageScore))}>
                    {stats.averageScore > 0 ? `${stats.averageScore}%` : "—"}
                  </div>
                  <p className="text-xs text-muted-foreground">Across all sessions</p>
                </>
              )}
            </CardContent>
          </Card>
 
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Practice Time</CardTitle>
              <Clock className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
              ) : (
                <>
                  <div className="text-2xl font-bold">
                    {stats.practiceTime > 0
                      ? stats.practiceTime >= 60
                        ? `${Math.floor(stats.practiceTime / 60)}h ${stats.practiceTime % 60}m`
                        : `${stats.practiceTime}m`
                      : "—"}
                  </div>
                  <p className="text-xs text-muted-foreground">Total time practiced</p>
                </>
              )}
            </CardContent>
          </Card>
 
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Improvement</CardTitle>
              <TrendingUp className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
              ) : (
                <>
                  <div className={cn(
                    "text-2xl font-bold",
                    stats.totalInterviews > 1
                      ? stats.improvement >= 0 ? "text-green-600" : "text-red-500"
                      : ""
                  )}>
                    {stats.totalInterviews > 1
                      ? `${stats.improvement >= 0 ? "+" : ""}${stats.improvement}%`
                      : "—"}
                  </div>
                  <p className="text-xs text-muted-foreground">Since first session</p>
                </>
              )}
            </CardContent>
          </Card>
        </div>
 
        {/* Recent activity OR getting started */}
        {!loading && stats.totalInterviews === 0 ? (
          <Card className="border-primary/20 bg-accent/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Star className="w-5 h-5 text-primary" />
                Getting Started
              </CardTitle>
              <CardDescription>
                Follow these steps to make the most of your interview practice
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-3">
                {[
                  { step: 1, title: "Upload Your Resume", desc: "Add your resume for personalized interview questions" },
                  { step: 2, title: "Set Your Target Role", desc: "Specify the job you're interviewing for" },
                  { step: 3, title: "Start Practicing", desc: "Practice with our AI interviewer and get feedback" },
                ].map(({ step, title, desc }) => (
                  <div key={step} className="flex gap-3">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold">
                      {step}
                    </div>
                    <div>
                      <h4 className="font-medium">{title}</h4>
                      <p className="text-sm text-muted-foreground">{desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ) : !loading && recentSessions.length > 0 ? (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Recent Sessions</CardTitle>
                <CardDescription>Your latest interview practice</CardDescription>
              </div>
              <Button variant="ghost" size="sm" asChild>
                <Link to="/analytics" className="gap-1">
                  View all <ArrowRight className="w-3 h-3" />
                </Link>
              </Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {recentSessions.map((s) => (
                  <div key={s.id} className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted/30 transition-colors">
                    <div className="space-y-0.5">
                      <p className="text-sm font-medium">{s.job_role}</p>
                      <p className="text-xs text-muted-foreground capitalize">
                        {s.interview_type} • {s.question_count} questions • {formatDate(s.created_at)}
                      </p>
                    </div>
                    <span className={cn("text-lg font-bold", scoreColor(s.average_score))}>
                      {s.average_score}%
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ) : null}
 
      </div>
    </DashboardLayout>
  );
}