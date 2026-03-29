import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import {
  Card, CardContent, CardDescription, CardHeader, CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  TrendingUp, Target, Clock, Star, BarChart3,
  ArrowRight, Trophy, Flame, Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { createClient } from "@supabase/supabase-js";

/* ================= SUPABASE CLIENT ================= */
const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
);

/* ================= TYPES ================= */
interface Session {
  id: string;
  created_at: string;
  job_role: string;
  interview_type: string;
  average_score: number;
  duration_minutes: number;
  question_count: number;
}

interface SessionResult {
  category: string;
  score: number;
}

/* ================= HELPERS ================= */
function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short", day: "numeric", year: "numeric",
  });
}

function scoreColor(s: number) {
  if (s >= 80) return "text-green-600";
  if (s >= 60) return "text-yellow-600";
  return "text-red-500";
}

function scoreBg(s: number) {
  if (s >= 80) return "bg-green-500";
  if (s >= 60) return "bg-yellow-500";
  return "bg-red-500";
}

/* ================= MINI COMPONENTS ================= */
function ScoreBar({ score, label }: { score: number; label: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="text-xs text-muted-foreground w-24 shrink-0 truncate">{label}</span>
      <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
        <div
          className={cn("h-full rounded-full transition-all duration-700", scoreBg(score))}
          style={{ width: `${score}%` }}
        />
      </div>
      <span className={cn("text-xs font-bold w-8 text-right", scoreColor(score))}>{score}%</span>
    </div>
  );
}

function Sparkline({ scores }: { scores: number[] }) {
  if (scores.length < 2) return null;
  const w = 200, h = 50, pad = 4;
  const xs = scores.map((_, i) => pad + (i / (scores.length - 1)) * (w - pad * 2));
  const ys = scores.map((s) => h - pad - (s / 100) * (h - pad * 2));
  const path = xs.map((x, i) => `${i === 0 ? "M" : "L"}${x},${ys[i]}`).join(" ");
  const trend = scores[scores.length - 1] - scores[0];
  return (
    <div className="flex items-center gap-4">
      <svg viewBox={`0 0 ${w} ${h}`} className="w-32 h-8">
        <path d={path} fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
          className={trend >= 0 ? "stroke-green-500" : "stroke-red-500"} />
        <circle cx={xs[xs.length - 1]} cy={ys[ys.length - 1]} r="3"
          className={trend >= 0 ? "fill-green-500" : "fill-red-500"} />
      </svg>
      <span className={cn("text-sm font-medium", trend >= 0 ? "text-green-600" : "text-red-500")}>
        {trend >= 0 ? "+" : ""}{trend}% vs first session
      </span>
    </div>
  );
}

/* ================= MAIN COMPONENT ================= */
export default function Analytics() {
  const navigate = useNavigate();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [categoryAvgs, setCategoryAvgs] = useState<{ cat: string; avg: number }[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      try {
        // Fetch all sessions ordered by date
        const { data: sessionData, error: sessionErr } = await supabase
          .from("interview_sessions")
          .select("*")
          .order("created_at", { ascending: true });

        if (sessionErr) throw new Error(sessionErr.message);
        setSessions(sessionData ?? []);

        // Fetch category averages via session_results
        const { data: resultData, error: resultErr } = await supabase
          .from("session_results")
          .select("category, score");

        if (resultErr) throw new Error(resultErr.message);

        // Compute category averages client-side
        const grouped: Record<string, number[]> = {};
        (resultData as SessionResult[]).forEach(({ category, score }) => {
          if (!grouped[category]) grouped[category] = [];
          grouped[category].push(score);
        });
        const avgs = Object.entries(grouped).map(([cat, scores]) => ({
          cat,
          avg: Math.round(scores.reduce((a, b) => a + b, 0) / scores.length),
        }));
        setCategoryAvgs(avgs.sort((a, b) => b.avg - a.avg));
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  /* ── Loading ── */
  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
        </div>
      </DashboardLayout>
    );
  }

  /* ── DB Error ── */
  if (error) {
    return (
      <DashboardLayout>
        <Card className="border-red-300 bg-red-50">
          <CardContent className="py-10 text-center space-y-2">
            <p className="font-medium text-red-700">Failed to load analytics</p>
            <p className="text-sm text-red-500">{error}</p>
            <p className="text-xs text-muted-foreground">Check your Supabase URL and anon key in .env</p>
          </CardContent>
        </Card>
      </DashboardLayout>
    );
  }

  /* ── Empty state ── */
  if (!sessions.length) {
    return (
      <DashboardLayout>
        <div className="space-y-6 animate-fade-in">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Performance Analytics</h1>
            <p className="text-muted-foreground mt-1">Track your interview performance over time</p>
          </div>
          <Card className="border-dashed">
            <CardContent className="py-16 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto">
                <BarChart3 className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="font-semibold text-lg">No sessions yet</h3>
              <p className="text-muted-foreground max-w-sm mx-auto text-sm">
                Complete your first interview to start seeing analytics
              </p>
              <Button className="gap-2 mt-2" onClick={() => navigate("/interview/setup")}>
                Start an Interview <ArrowRight className="w-4 h-4" />
              </Button>
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    );
  }

  /* ── Computed stats ── */
  const allScores = sessions.map((s) => s.average_score);
  const avgScore = Math.round(allScores.reduce((a, b) => a + b, 0) / allScores.length);
  const totalMinutes = sessions.reduce((a, s) => a + (s.duration_minutes || 0), 0);
  const improvement = allScores[allScores.length - 1] - allScores[0];
  const bestCategory = categoryAvgs[0];

  // Per-role averages
  const roleMap: Record<string, number[]> = {};
  sessions.forEach((s) => {
    if (!roleMap[s.job_role]) roleMap[s.job_role] = [];
    roleMap[s.job_role].push(s.average_score);
  });
  const roleAvgs = Object.entries(roleMap)
    .map(([role, scores]) => ({
      role,
      avg: Math.round(scores.reduce((a, b) => a + b, 0) / scores.length),
    }))
    .sort((a, b) => b.avg - a.avg);

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fade-in">

        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Performance Analytics</h1>
          <p className="text-muted-foreground mt-1">
            {sessions.length} session{sessions.length !== 1 ? "s" : ""} completed
          </p>
        </div>

        {/* Stat cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Average Score</CardTitle>
              <Target className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className={cn("text-2xl font-bold", scoreColor(avgScore))}>{avgScore}%</div>
              <p className="text-xs text-muted-foreground">Across all sessions</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Best Category</CardTitle>
              <Star className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold capitalize">{bestCategory?.cat ?? "—"}</div>
              <p className="text-xs text-muted-foreground">{bestCategory?.avg ?? 0}% average</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Practice Time</CardTitle>
              <Clock className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {totalMinutes >= 60
                  ? `${Math.floor(totalMinutes / 60)}h ${totalMinutes % 60}m`
                  : `${totalMinutes}m`}
              </div>
              <p className="text-xs text-muted-foreground">Total practice time</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Improvement</CardTitle>
              <TrendingUp className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className={cn("text-2xl font-bold", improvement >= 0 ? "text-green-600" : "text-red-500")}>
                {improvement >= 0 ? "+" : ""}{improvement}%
              </div>
              <p className="text-xs text-muted-foreground">Since first session</p>
            </CardContent>
          </Card>
        </div>

        {/* Charts row */}
        <div className="grid gap-6 lg:grid-cols-2">

          {/* Score trend */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Flame className="w-4 h-4" /> Score Trend
              </CardTitle>
              <CardDescription>Your performance across sessions</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Sparkline scores={allScores} />
              <div className="space-y-2 pt-2">
                {sessions.slice(-6).map((s) => (
                  <ScoreBar key={s.id} score={s.average_score} label={formatDate(s.created_at)} />
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Category + role performance */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="w-4 h-4" /> Category Performance
              </CardTitle>
              <CardDescription>Scores by question type and role</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {categoryAvgs.map(({ cat, avg }) => (
                <ScoreBar key={cat} score={avg} label={cat.charAt(0).toUpperCase() + cat.slice(1)} />
              ))}
              {roleAvgs.length > 1 && (
                <>
                  <p className="text-xs text-muted-foreground pt-3 font-medium uppercase tracking-wide">
                    By Role
                  </p>
                  {roleAvgs.map(({ role, avg }) => (
                    <ScoreBar key={role} score={avg} label={role} />
                  ))}
                </>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Recent sessions table */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Sessions</CardTitle>
            <CardDescription>
              Showing last {Math.min(5, sessions.length)} of {sessions.length} sessions
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {[...sessions].reverse().slice(0, 5).map((s) => (
                <div key={s.id} className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted/30 transition-colors">
                  <div className="space-y-0.5">
                    <p className="text-sm font-medium">{s.job_role}</p>
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge variant="outline" className="text-xs capitalize">{s.interview_type}</Badge>
                      <span className="text-xs text-muted-foreground">{formatDate(s.created_at)}</span>
                      <span className="text-xs text-muted-foreground">• {s.question_count} questions</span>
                      {s.duration_minutes > 0 && (
                        <span className="text-xs text-muted-foreground">• {s.duration_minutes}m</span>
                      )}
                    </div>
                  </div>
                  <div className={cn("text-xl font-bold", scoreColor(s.average_score))}>
                    {s.average_score}%
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

      </div>
    </DashboardLayout>
  );
}
