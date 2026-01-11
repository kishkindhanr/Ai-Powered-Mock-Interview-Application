import { Link } from "react-router-dom";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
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
} from "lucide-react";

export default function Dashboard() {
  const { user } = useAuth();
  const firstName = user?.user_metadata?.full_name?.split(" ")[0] || "there";

  // Mock data for now - will be replaced with real data
  const stats = {
    totalInterviews: 0,
    averageScore: 0,
    practiceTime: 0,
    improvementRate: 0,
  };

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
      title: "View History",
      description: "Review past interviews",
      icon: Briefcase,
      href: "/history",
      variant: "outline" as const,
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-8 animate-fade-in">
        {/* Welcome section */}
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
            <Card
              key={action.title}
              className="card-elevated hover:border-primary/50 transition-colors"
            >
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                    <action.icon className="w-6 h-6 text-primary" />
                  </div>
                </div>
                <h3 className="font-semibold mt-4">{action.title}</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  {action.description}
                </p>
                <Button
                  asChild
                  variant={action.variant}
                  className="w-full mt-4 gap-2"
                >
                  <Link to={action.href}>
                    Get started
                    <ArrowRight className="w-4 h-4" />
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
              <CardTitle className="text-sm font-medium">
                Total Interviews
              </CardTitle>
              <MessageSquare className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalInterviews}</div>
              <p className="text-xs text-muted-foreground">
                Practice sessions completed
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">
                Average Score
              </CardTitle>
              <Target className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {stats.averageScore > 0 ? `${stats.averageScore}%` : "—"}
              </div>
              <p className="text-xs text-muted-foreground">
                Across all sessions
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">
                Practice Time
              </CardTitle>
              <Clock className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {stats.practiceTime > 0 ? `${stats.practiceTime}m` : "—"}
              </div>
              <p className="text-xs text-muted-foreground">
                Total time practiced
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">
                Improvement
              </CardTitle>
              <TrendingUp className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {stats.improvementRate > 0 ? `+${stats.improvementRate}%` : "—"}
              </div>
              <p className="text-xs text-muted-foreground">
                Since first session
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Getting started section for new users */}
        {stats.totalInterviews === 0 && (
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
                <div className="flex gap-3">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold">
                    1
                  </div>
                  <div>
                    <h4 className="font-medium">Upload Your Resume</h4>
                    <p className="text-sm text-muted-foreground">
                      Add your resume for personalized interview questions
                    </p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold">
                    2
                  </div>
                  <div>
                    <h4 className="font-medium">Set Your Target Role</h4>
                    <p className="text-sm text-muted-foreground">
                      Specify the job you're interviewing for
                    </p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold">
                    3
                  </div>
                  <div>
                    <h4 className="font-medium">Start Practicing</h4>
                    <p className="text-sm text-muted-foreground">
                      Practice with our AI interviewer and get feedback
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
