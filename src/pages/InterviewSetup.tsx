import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { ArrowRight, Briefcase, Code, Users, Sparkles } from "lucide-react";

export default function InterviewSetup() {
  const navigate = useNavigate();
  const [jobTitle, setJobTitle] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [interviewType, setInterviewType] = useState("mixed");

  const interviewTypes = [
    {
      value: "technical",
      label: "Technical",
      description: "Focus on coding, system design, and technical skills",
      icon: Code,
    },
    {
      value: "behavioral",
      label: "Behavioral",
      description: "Focus on soft skills, teamwork, and past experiences",
      icon: Users,
    },
    {
      value: "mixed",
      label: "Mixed",
      description: "Combination of technical and behavioral questions",
      icon: Sparkles,
    },
  ];

  const handleStartInterview = () => {
    // For now, navigate to a placeholder. Will connect to real interview room later
    navigate("/interview/session");
  };

  return (
    <DashboardLayout>
      <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Interview Setup</h1>
          <p className="text-muted-foreground mt-1">
            Configure your interview session preferences
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Briefcase className="w-5 h-5" />
              Target Position
            </CardTitle>
            <CardDescription>
              Tell us about the job you're interviewing for
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="jobTitle">Job Title *</Label>
                <Input
                  id="jobTitle"
                  placeholder="e.g., Senior Software Engineer"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="companyName">Company (Optional)</Label>
                <Input
                  id="companyName"
                  placeholder="e.g., Google"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="jobDescription">Job Description (Optional)</Label>
              <Textarea
                id="jobDescription"
                placeholder="Paste the job description here for more targeted questions..."
                className="min-h-[120px]"
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                Adding a job description helps generate more relevant interview questions
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Interview Type</CardTitle>
            <CardDescription>
              Choose the type of interview you want to practice
            </CardDescription>
          </CardHeader>
          <CardContent>
            <RadioGroup
              value={interviewType}
              onValueChange={setInterviewType}
              className="grid gap-4 sm:grid-cols-3"
            >
              {interviewTypes.map((type) => (
                <div key={type.value}>
                  <RadioGroupItem
                    value={type.value}
                    id={type.value}
                    className="peer sr-only"
                  />
                  <Label
                    htmlFor={type.value}
                    className="flex flex-col items-center justify-between rounded-lg border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer"
                  >
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-3">
                      <type.icon className="w-5 h-5 text-primary" />
                    </div>
                    <span className="font-medium">{type.label}</span>
                    <span className="text-xs text-muted-foreground text-center mt-1">
                      {type.description}
                    </span>
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </CardContent>
        </Card>

        <Card className="border-primary/20 bg-accent/30">
          <CardContent className="py-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h4 className="font-medium">Ready to start?</h4>
                <p className="text-sm text-muted-foreground">
                  Your AI interviewer will ask 5-10 questions based on your profile
                </p>
              </div>
              <Button
                size="lg"
                className="gap-2"
                onClick={handleStartInterview}
                disabled={!jobTitle.trim()}
              >
                Start Interview
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
