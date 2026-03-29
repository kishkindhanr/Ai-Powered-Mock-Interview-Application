import { DashboardLayout } from "@/components/layout/DashboardLayout";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Upload, FileText, Brain } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { useState } from "react";

/* ================= JOB ROLES (MAX 10) ================= */
const JOB_ROLES: Record<string, string[]> = {
  "Frontend Developer": [
    "html",
    "css",
    "javascript",
    "react",
    "typescript",
    "next.js",
  ],
  "Backend Developer": [
    "node.js",
    "express",
    "sql",
    "mongodb",
    "postgresql",
    "api design",
  ],
  "Full Stack Developer": [
    "react",
    "node.js",
    "sql",
    "typescript",
    "system design",
  ],
  "Software Engineer": [
    "data structures",
    "algorithms",
    "system design",
    "javascript",
    "sql",
  ],
  "Data Analyst": [
    "sql",
    "python",
    "excel",
    "power bi",
    "statistics",
  ],
  "Data Scientist": [
    "python",
    "machine learning",
    "statistics",
    "sql",
    "data visualization",
  ],
  "DevOps Engineer": [
    "aws",
    "docker",
    "kubernetes",
    "ci/cd",
    "linux",
  ],
  "Mobile App Developer": [
    "flutter",
    "react native",
    "android",
    "ios",
    "javascript",
  ],
  "Java Developer": [
    "java",
    "spring boot",
    "sql",
    "hibernate",
    "microservices",
  ],
  "AI / ML Engineer": [
    "python",
    "machine learning",
    "deep learning",
    "tensorflow",
    "data structures",
  ],
};

/* ================= ANALYZER ================= */
function analyzeResume(resumeSkills: string[], jobSkills: string[]) {
  const matchedSkills = jobSkills.filter((skill) =>
    resumeSkills.includes(skill)
  );

  const missingSkills = jobSkills.filter(
    (skill) => !resumeSkills.includes(skill)
  );

  const score = jobSkills.length
    ? Math.round((matchedSkills.length / jobSkills.length) * 100)
    : 0;

  return { score, matchedSkills, missingSkills };
}

export default function Resume() {
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [resumeSkills, setResumeSkills] = useState<string[]>([]);
  const [jobSkills, setJobSkills] = useState<string[]>([]);
  const [selectedRole, setSelectedRole] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [isAnalyzed, setIsAnalyzed] = useState(false);

  const analysis = analyzeResume(resumeSkills, jobSkills);

  const scoreColor =
    analysis.score >= 80
      ? "text-green-600"
      : analysis.score >= 60
      ? "text-yellow-500"
      : "text-red-600";

  /* ================= ANALYZE ================= */
  const handleAnalyze = () => {
    if (!resumeFile || jobSkills.length === 0) return;

    // 🔥 TEMP resume parsing (replace with AI later)
    setResumeSkills(["react", "node.js", "sql"]);
    setIsAnalyzed(true);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Resume Skill Matcher</h1>

        <Tabs defaultValue="upload">

          <TabsContent value="upload" className="space-y-6">
            {/* ================= UPLOAD RESUME ================= */}
            <Card>
              <CardHeader>
                <CardTitle>Upload Resume</CardTitle>
              </CardHeader>
              <CardContent>
                <label className="border-2 border-dashed p-12 block text-center cursor-pointer">
                  <input
                    type="file"
                    hidden
                    accept=".pdf,.doc,.docx"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        setResumeFile(file);
                        setIsAnalyzed(false);
                      }
                    }}
                  />
                  <Upload className="mx-auto mb-3" />
                  {resumeFile ? resumeFile.name : "Click to upload resume"}
                </label>
              </CardContent>
            </Card>

            {/* ================= JOB ROLE DROPDOWN ================= */}
            <Card>
              <CardHeader>
                <CardTitle>Select Job Role</CardTitle>
              </CardHeader>
              <CardContent>
                <select
                  className="w-full border rounded-md p-2"
                  value={selectedRole}
                  onChange={(e) => {
                    const role = e.target.value;
                    setSelectedRole(role);
                    setJobSkills(JOB_ROLES[role] || []);
                    setIsAnalyzed(false);
                  }}
                >
                  <option value="">-- Select a job role --</option>
                  {Object.keys(JOB_ROLES).map((role) => (
                    <option key={role} value={role}>
                      {role}
                    </option>
                  ))}
                </select>
              </CardContent>
            </Card>

            {/* ================= OPTIONAL JD ================= */}
            <Card>
              <CardHeader>
                <CardTitle>Job Description (Optional)</CardTitle>
              </CardHeader>
              <CardContent>
                <Textarea
                  placeholder="Paste job description..."
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                />
              </CardContent>
            </Card>

            {/* ================= ANALYZE ================= */}
            {resumeFile && jobSkills.length > 0 && !isAnalyzed && (
              <div className="flex justify-end">
                <Button onClick={handleAnalyze} className="gap-2">
                  <Brain className="w-4 h-4" />
                  Analyze Resume
                </Button>
              </div>
            )}

            {/* ================= RESULT ================= */}
            {isAnalyzed && (
              <Card>
                <CardHeader>
                  <CardTitle>Analysis Result</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <h2
                    className={`text-4xl font-bold text-center ${scoreColor}`}
                  >
                    {analysis.score}%
                  </h2>

                  <div>
                    <h4 className="text-green-600 font-medium">
                      Matched Skills
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {analysis.matchedSkills.map((s) => (
                        <span
                          key={s}
                          className="px-3 py-1 bg-green-100 rounded-full"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 className="text-red-600 font-medium">Missing Skills</h4>
                    <div className="flex flex-wrap gap-2">
                      {analysis.missingSkills.map((s) => (
                        <span
                          key={s}
                          className="px-3 py-1 bg-red-100 rounded-full"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* ================= EMPTY STATE ================= */}
            {!resumeFile && (
              <Card>
                <CardContent className="flex gap-3 py-4">
                  <FileText />
                  Upload resume to start
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}