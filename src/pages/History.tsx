import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  CalendarDays, Clock, Star, ArrowRight,
  FileText, Loader2, TrendingUp, BarChart3,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { createClient } from "@supabase/supabase-js";
import { cn } from "@/lib/utils";
 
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
  id: string;
  question: string;
  category: string;
  score: number;
  feedback: string;
}
 
/* ================= HELPERS ================= */
function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    day: "numeric", month: "short", year: "numeric",
  });
}
 
function formatDuration(mins: number) {
  if (!mins || mins === 0) return "< 1 min";
  if (mins < 60) return `${mins} min${mins !== 1 ? "s" : ""}`;
  return `${Math.floor(mins / 60)}h ${mins % 60}m`;
}
 
function scoreColor(s: number) {
  if (s >= 80) return "text-green-600";
  if (s >= 60) return "text-yellow-600";
  return "text-red-500";
}
 
function scoreBadgeClass(s: number) {
  if (s >= 80) return "bg-green-100 text-green-700 border-green-200";
  if (s >= 60) return "bg-yellow-100 text-yellow-700 border-yellow-200";
  return "bg-red-100 text-red-700 border-red-200";
}
 
function typeColor(type: string) {
  if (type === "technical") return "bg-blue-100 text-blue-700";
  if (type === "behavioral") return "bg-purple-100 text-purple-700";
  return "bg-orange-100 text-orange-700";
}
 
/* ================= DETAIL DRAWER ================= */
function SessionDrawer({
  session,
  onClose,
}: {
  session: Session;
  onClose: () => void;
}) {
  const [results, setResults] = useState<SessionResult[]>([]);
  const [loading, setLoading] = useState(true);
 
  useEffect(() => {
    async function fetchResults() {
      const { data, error } = await supabase
        .from("session_results")
        .select("*")
        .eq("session_id", session.id)
        .order("id", { ascending: true });
 
      if (!error) setResults(data ?? []);
      setLoading(false);
    }
    fetchResults();
  }, [session.id]);
 
  return (
    /* Backdrop */
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/40"
      onClick={onClose}
    >
      {/* Panel */}
      <div
        className="relative w-full max-w-lg h-full bg-background shadow-2xl overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 bg-background border-b px-6 py-4 flex items-start justify-between gap-4 z-10">
          <div>
            <h2 className="font-semibold text-lg leading-tight">{session.job_role}</h2>
            <div className="flex items-center gap-2 mt-1 flex-wrap">
              <span className={cn("text-xs px-2 py-0.5 rounded-full font-medium capitalize", typeColor(session.interview_type))}>
                {session.interview_type}
              </span>
              <span className="text-xs text-muted-foreground">{formatDate(session.created_at)}</span>
              <span className="text-xs text-muted-foreground">• {formatDuration(session.duration_minutes)}</span>
            </div>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <span className={cn("text-2xl font-bold", scoreColor(session.average_score))}>
              {session.average_score}%
            </span>
            <button
              onClick={onClose}
              className="text-muted-foreground hover:text-foreground text-xl leading-none"
            >
              ✕
            </button>
          </div>
        </div>
 
        {/* Summary bar */}
        <div className="px-6 py-4 grid grid-cols-3 gap-3 border-b">
          <div className="text-center">
            <p className="text-xs text-muted-foreground">Questions</p>
            <p className="font-semibold">{session.question_count}</p>
          </div>
          <div className="text-center">
            <p className="text-xs text-muted-foreground">Duration</p>
            <p className="font-semibold">{formatDuration(session.duration_minutes)}</p>
          </div>
          <div className="text-center">
            <p className="text-xs text-muted-foreground">Score</p>
            <p className={cn("font-semibold", scoreColor(session.average_score))}>
              {session.average_score}%
            </p>
          </div>
        </div>
 
        {/* Results */}
        <div className="px-6 py-4 space-y-3">
          <h3 className="font-medium text-sm text-muted-foreground uppercase tracking-wide">
            Question Breakdown
          </h3>
 
          {loading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
            </div>
          ) : results.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-6">
              No question details available.
            </p>
          ) : (
            results.map((r, i) => (
              <div key={r.id} className="rounded-lg border p-4 space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex gap-2 items-start">
                    <span className="text-xs font-bold text-muted-foreground shrink-0 mt-0.5">
                      Q{i + 1}
                    </span>
                    <p className="text-sm font-medium leading-snug">{r.question}</p>
                  </div>
                  <span className={cn(
                    "text-sm font-bold shrink-0 px-2 py-0.5 rounded-full border text-xs",
                    scoreBadgeClass(r.score)
                  )}>
                    {r.score}%
                  </span>
                </div>
 
                {/* Score bar */}
                <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                  <div
                    className={cn(
                      "h-full rounded-full transition-all",
                      r.score >= 80 ? "bg-green-500" : r.score >= 60 ? "bg-yellow-500" : "bg-red-500"
                    )}
                    style={{ width: `${r.score}%` }}
                  />
                </div>
 
                <p className="text-xs text-muted-foreground italic">{r.feedback}</p>
 
                <span className={cn(
                  "inline-block text-xs px-2 py-0.5 rounded-full font-medium capitalize",
                  typeColor(r.category)
                )}>
                  {r.category}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
 
/* ================= MAIN COMPONENT ================= */
export default function History() {
  const navigate = useNavigate();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedSession, setSelectedSession] = useState<Session | null>(null);
 
  useEffect(() => {
    async function fetchSessions() {
      const { data, error } = await supabase
        .from("interview_sessions")
        .select("*")
        .order("created_at", { ascending: false });
 
      if (error) setError(error.message);
      else setSessions(data ?? []);
      setLoading(false);
    }
    fetchSessions();
  }, []);
 
  /* ── Aggregate stats ── */
  const totalSessions = sessions.length;
  const avgScore = totalSessions
    ? Math.round(sessions.reduce((a, s) => a + s.average_score, 0) / totalSessions)
    : 0;
  const bestScore = totalSessions ? Math.max(...sessions.map((s) => s.average_score)) : 0;
  const totalMins = sessions.reduce((a, s) => a + (s.duration_minutes || 0), 0);
 
  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fade-in">
 
        {/* ── Header ── */}
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Interview History</h1>
            <p className="text-muted-foreground mt-1">
              Review your past sessions and per-question feedback
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" className="gap-2" onClick={() => navigate("/analytics")}>
              <BarChart3 className="w-4 h-4" /> Analytics
            </Button>
            <Button asChild className="gap-2">
              <Link to="/interview/setup">
                New Interview <ArrowRight className="w-4 h-4" />
              </Link>
            </Button>
          </div>
        </div>
 
        {/* ── Loading ── */}
        {loading && (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
          </div>
        )}
 
        {/* ── DB Error ── */}
        {!loading && error && (
          <Card className="border-red-200 bg-red-50">
            <CardContent className="py-8 text-center space-y-1">
              <p className="font-medium text-red-700">Failed to load history</p>
              <p className="text-sm text-red-500">{error}</p>
              <p className="text-xs text-muted-foreground">Check your Supabase URL and anon key in .env</p>
            </CardContent>
          </Card>
        )}
 
        {/* ── Empty ── */}
        {!loading && !error && sessions.length === 0 && (
          <Card className="border-dashed">
            <CardContent className="py-16 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto">
                <FileText className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="font-semibold text-lg">No interviews yet</h3>
              <p className="text-muted-foreground max-w-sm mx-auto text-sm">
                Start your first practice interview to see your history and track your progress
              </p>
              <Button asChild className="mt-2">
                <Link to="/interview/setup">Start Your First Interview</Link>
              </Button>
            </CardContent>
          </Card>
        )}
 
        {/* ── Stats summary ── */}
        {!loading && !error && sessions.length > 0 && (
          <>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: "Total Sessions", value: totalSessions, icon: FileText },
                { label: "Average Score", value: `${avgScore}%`, icon: Star, color: scoreColor(avgScore) },
                { label: "Best Score", value: `${bestScore}%`, icon: TrendingUp, color: scoreColor(bestScore) },
                {
                  label: "Total Practice",
                  value: totalMins >= 60 ? `${Math.floor(totalMins / 60)}h ${totalMins % 60}m` : `${totalMins}m`,
                  icon: Clock,
                },
              ].map(({ label, value, icon: Icon, color }) => (
                <Card key={label}>
                  <CardContent className="p-4 flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-muted flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4 text-muted-foreground" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">{label}</p>
                      <p className={cn("font-bold text-lg leading-tight", color)}>{value}</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
 
            {/* ── Session list ── */}
            <div className="space-y-3">
              {sessions.map((session) => (
                <Card
                  key={session.id}
                  className="hover:shadow-md transition-all hover:border-primary/30 cursor-pointer"
                  onClick={() => setSelectedSession(session)}
                >
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2 flex-wrap">
                          <h3 className="font-semibold truncate">{session.job_role}</h3>
                          <span className={cn(
                            "text-xs px-2 py-0.5 rounded-full font-medium capitalize",
                            typeColor(session.interview_type)
                          )}>
                            {session.interview_type}
                          </span>
                        </div>
 
                        <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <CalendarDays className="w-3.5 h-3.5" />
                            {formatDate(session.created_at)}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5" />
                            {formatDuration(session.duration_minutes)}
                          </span>
                          <span className="flex items-center gap-1">
                            <FileText className="w-3.5 h-3.5" />
                            {session.question_count} questions
                          </span>
                        </div>
 
                        {/* Mini score bar */}
                        <div className="mt-3 flex items-center gap-3">
                          <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden max-w-[160px]">
                            <div
                              className={cn(
                                "h-full rounded-full",
                                session.average_score >= 80 ? "bg-green-500"
                                  : session.average_score >= 60 ? "bg-yellow-500"
                                  : "bg-red-500"
                              )}
                              style={{ width: `${session.average_score}%` }}
                            />
                          </div>
                          <span className={cn("text-xs font-medium", scoreColor(session.average_score))}>
                            {session.average_score}%
                          </span>
                        </div>
                      </div>
 
                      <div className="flex flex-col items-end gap-2 shrink-0">
                        <span className={cn("text-2xl font-bold", scoreColor(session.average_score))}>
                          {session.average_score}%
                        </span>
                        <Button variant="outline" size="sm" onClick={(e) => {
                          e.stopPropagation();
                          setSelectedSession(session);
                        }}>
                          View Details
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </>
        )}
      </div>
 
      {/* ── Detail drawer ── */}
      {selectedSession && (
        <SessionDrawer
          session={selectedSession}
          onClose={() => setSelectedSession(null)}
        />
      )}
    </DashboardLayout>
  );
}
