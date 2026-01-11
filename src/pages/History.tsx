import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CalendarDays, Clock, Star, ArrowRight, FileText } from "lucide-react";
import { Link } from "react-router-dom";

export default function History() {
  // Mock data - will be replaced with real data
  const sessions: any[] = [];

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Interview History</h1>
            <p className="text-muted-foreground mt-1">
              Review your past interview sessions and feedback
            </p>
          </div>
          <Button asChild className="gap-2">
            <Link to="/interview/setup">
              New Interview <ArrowRight className="w-4 h-4" />
            </Link>
          </Button>
        </div>

        {sessions.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="py-12 text-center">
              <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                <FileText className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="font-semibold text-lg mb-2">No interviews yet</h3>
              <p className="text-muted-foreground mb-6 max-w-sm mx-auto">
                Start your first practice interview to see your history and track your progress
              </p>
              <Button asChild>
                <Link to="/interview/setup">Start Your First Interview</Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {sessions.map((session) => (
              <Card key={session.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-semibold">{session.jobTitle}</h3>
                        <Badge variant="secondary">{session.interviewType}</Badge>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <CalendarDays className="w-4 h-4" />
                          {session.date}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          {session.duration}
                        </span>
                        <span className="flex items-center gap-1">
                          <Star className="w-4 h-4" />
                          Score: {session.score}%
                        </span>
                      </div>
                    </div>
                    <Button variant="outline" size="sm">
                      View Details
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
