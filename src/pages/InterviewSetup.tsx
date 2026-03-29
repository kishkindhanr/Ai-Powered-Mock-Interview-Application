import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { DashboardLayout } from "@/components/layout/DashboardLayout";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

import {
  ArrowRight,
  Briefcase,
  Code,
  Users,
  Sparkles,
} from "lucide-react";

/* ================= JOB ROLES ================= */
const JOB_ROLES: Record<string, string[]> = {
  "Frontend Developer": ["html", "css", "javascript", "react", "typescript", "next.js"],
  "Backend Developer": ["node.js", "express", "sql", "mongodb", "postgresql", "api design"],
  "Full Stack Developer": ["react", "node.js", "sql", "typescript", "system design"],
  "Software Engineer": ["data structures", "algorithms", "system design", "javascript", "sql"],
  "Data Analyst": ["sql", "python", "excel", "power bi", "statistics"],
  "Data Scientist": ["python", "machine learning", "statistics", "sql", "data visualization"],
  "DevOps Engineer": ["aws", "docker", "kubernetes", "ci/cd", "linux"],
  "Mobile App Developer": ["flutter", "react native", "android", "ios", "javascript"],
  "Java Developer": ["java", "spring boot", "sql", "hibernate", "microservices"],
  "AI / ML Engineer": ["python", "machine learning", "deep learning", "tensorflow", "data structures"],
};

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

  /* ================= START INTERVIEW ================= */
  const handleStartInterview = () => {
    // Optional safety for refresh
    localStorage.setItem("jobRole", jobTitle);

    navigate("/interview/session", {
      state: {
        jobRole: jobTitle,
        companyName,
        jobDescription,
        interviewType,
      },
    });
  };

  return (
    <DashboardLayout>
      <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Interview Setup</h1>
          <p className="text-muted-foreground mt-1">
            Configure your interview session preferences
          </p>
        </div>

        {/* Target Position */}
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
              {/* Job Role Dropdown */}
              <div className="space-y-2">
                <Label htmlFor="jobTitle">Job Role *</Label>
                <Select value={jobTitle} onValueChange={setJobTitle}>
                  <SelectTrigger id="jobTitle">
                    <SelectValue placeholder="Select job role" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.keys(JOB_ROLES).map((role) => (
                      <SelectItem key={role} value={role}>
                        {role}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Company */}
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

            {/* Job Description */}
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

        {/* Interview Type */}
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
                    className="flex flex-col items-center justify-between rounded-lg border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary cursor-pointer"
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

        {/* Start Interview */}
        <Card className="border-primary/20 bg-accent/30">
          <CardContent className="py-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h4 className="font-medium">Ready to start?</h4>
                <p className="text-sm text-muted-foreground">
                  Your AI interviewer will ask questions based on your selected role
                </p>
              </div>
              <Button
                size="lg"
                className="gap-2"
                onClick={handleStartInterview}
                disabled={!jobTitle}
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
