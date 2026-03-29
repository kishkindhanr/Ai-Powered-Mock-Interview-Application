import { useState, useMemo, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import {
  Mic, MicOff, Send, Volume2, VolumeX,
  Bot, Clock, CheckCircle, Home, Loader2, Eye, EyeOff,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { createClient } from "@supabase/supabase-js";
 
const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
);
 
/* ================= TYPES ================= */
interface QuestionItem {
  question: string;
  answer: string;
}
 
interface QuestionResult {
  question: string;
  score: number;
  feedback: string;
  category: "technical" | "behavioral";
}
 
/* ================= QUESTION BANKS ================= */
const TECHNICAL_QUESTIONS: Record<string, QuestionItem[]> = {
  "Frontend Developer": [
    { question: "Explain how HTML, CSS, and JavaScript work together.", answer: "HTML provides the structure and content of a web page using elements and tags. CSS handles the visual presentation — layout, colors, fonts, and spacing — by targeting those HTML elements. JavaScript adds interactivity and dynamic behavior, manipulating the DOM to respond to user actions. Together, they form the three layers of the web: structure, style, and behavior." },
    { question: "How does React work and what is the Virtual DOM?", answer: "React is a component-based UI library that re-renders only what changes. The Virtual DOM is a lightweight in-memory copy of the real DOM. When state changes, React creates a new Virtual DOM tree, diffs it against the previous one (reconciliation), and only applies the minimal set of real DOM updates needed. This makes UI updates fast and efficient." },
    { question: "What are controlled and uncontrolled components?", answer: "A controlled component has its form input value managed entirely by React state — every keystroke triggers setState, making React the single source of truth. An uncontrolled component stores its own value in the DOM and is accessed via a ref. Controlled components give more control for validation and formatting; uncontrolled components are simpler for basic use cases." },
    { question: "How do you optimize frontend performance?", answer: "Key techniques include: code splitting with React.lazy/Suspense to reduce initial bundle size, memoizing components with React.memo and expensive calculations with useMemo/useCallback, lazy loading images, using a CDN for static assets, minimizing re-renders by keeping state local, and using tools like Lighthouse to identify bottlenecks." },
    { question: "Explain CSS specificity and Flexbox.", answer: "CSS specificity determines which rule wins when multiple rules target the same element — inline styles beat IDs, which beat classes, which beat tags. Flexbox is a one-dimensional layout model that distributes space along a main axis and cross axis. Key properties include display:flex on the container, and flex-direction, justify-content, align-items, and flex-grow on children." },
  ],
  "Backend Developer": [
    { question: "Explain REST APIs and HTTP methods.", answer: "REST is an architectural style where resources are exposed as URLs and manipulated using standard HTTP methods. GET retrieves data, POST creates a resource, PUT/PATCH updates it, and DELETE removes it. REST APIs are stateless — each request contains all the information needed, making them scalable and easy to cache." },
    { question: "How does Node.js handle asynchronous operations?", answer: "Node.js uses a single-threaded event loop backed by libuv, which offloads I/O operations (file reads, network calls, DB queries) to the OS or a thread pool. When an operation completes, its callback is pushed to the event queue and executed when the call stack is empty. This lets Node.js handle thousands of concurrent connections without blocking." },
    { question: "What is middleware in Express?", answer: "Middleware are functions that sit in the request-response pipeline and have access to req, res, and next. They execute in order and can modify the request, send a response, or pass control to the next middleware by calling next(). Common uses include logging, authentication, body parsing, and error handling." },
    { question: "Explain database indexing.", answer: "An index is a data structure (usually a B-tree) that the database maintains alongside a table to allow fast lookups on a column without scanning every row. Indexes speed up SELECT and WHERE queries significantly but slow down INSERT/UPDATE/DELETE because the index must also be updated. You should index columns frequently used in WHERE clauses, JOINs, and ORDER BY." },
    { question: "How do you secure backend APIs?", answer: "Key practices: use HTTPS everywhere; authenticate with JWT or OAuth2; validate and sanitize all inputs to prevent SQL injection and XSS; implement rate limiting to prevent abuse; use CORS policies to restrict origins; never expose stack traces in production errors; and keep dependencies updated to patch known vulnerabilities." },
  ],
  "Full Stack Developer": [
    { question: "Explain the complete request–response lifecycle.", answer: "The browser resolves the domain via DNS, then opens a TCP connection (TLS handshake for HTTPS), and sends an HTTP request. The server receives it, routes it to the correct handler, processes business logic (querying a DB if needed), and sends back an HTTP response with status code, headers, and body. The browser parses HTML, fetches sub-resources, and renders the page." },
    { question: "How do frontend and backend communicate?", answer: "Most commonly via HTTP/REST — the frontend calls API endpoints using fetch or Axios and receives JSON. GraphQL is an alternative where the client specifies exactly what data it needs. For real-time communication, WebSockets maintain a persistent connection. The frontend and backend are decoupled, communicating only through agreed-upon API contracts." },
    { question: "How do you implement authentication and authorization?", answer: "Authentication verifies identity — typically with email/password checked against a hashed store, then issuing a signed JWT. The client stores the token (preferably httpOnly cookie) and sends it in the Authorization header. Authorization checks what the authenticated user is allowed to do, enforced server-side via role or permission checks on each protected route." },
    { question: "What is system design?", answer: "System design is the process of defining the architecture, components, and data flow of a large-scale system to meet functional and non-functional requirements like scalability, reliability, and performance. It involves decisions on databases (SQL vs NoSQL), caching (Redis), load balancing, microservices vs monolith, CDN usage, and handling failure modes." },
    { question: "How do you optimize full-stack performance?", answer: "On the frontend: code splitting, lazy loading, caching assets. On the backend: database query optimization with indexes, caching frequent reads with Redis, using connection pooling, and horizontal scaling behind a load balancer. At the network level: use a CDN for static assets, HTTP/2, and compress responses with gzip/brotli. Profile with real metrics before optimizing." },
  ],
  "Software Engineer": [
    { question: "Explain time and space complexity.", answer: "Time complexity describes how the runtime of an algorithm grows relative to input size, expressed in Big-O notation (e.g., O(n), O(log n)). Space complexity describes memory usage growth. For example, a nested loop over n elements is O(n²) time. Understanding both helps choose the right algorithm — sometimes you trade extra memory (space) for faster execution (time)." },
    { question: "Which data structures do you use most often?", answer: "Arrays and hash maps are the most common — arrays for ordered sequential data with O(1) index access, hash maps for O(1) average-case key lookups. Linked lists when frequent insertions/deletions at the head matter. Stacks and queues for LIFO/FIFO processing. Trees for hierarchical data and sorted lookups. Graphs for relationships between entities." },
    { question: "Explain OOP principles.", answer: "The four pillars: Encapsulation bundles data and methods together and hides internal state. Abstraction exposes only necessary interfaces, hiding complexity. Inheritance allows a class to reuse and extend another class's behavior. Polymorphism lets different classes be treated as the same interface, enabling flexible and extensible code through method overriding." },
    { question: "How do you debug production issues?", answer: "Start with logs and error monitoring (e.g., Sentry) to reproduce the error. Check recent deployments for potential causes. Narrow down the scope using metrics and tracing. Replicate in a staging environment if possible. Apply a fix with a feature flag or hotfix branch, deploy with monitoring, and write a post-mortem to prevent recurrence." },
    { question: "Explain system design basics.", answer: "Good system design starts by clarifying requirements and scale (users, data volume, latency targets). Then choose a database (relational for structured data, NoSQL for flexible schemas or high write throughput), add caching for hot data, use a load balancer for horizontal scaling, and plan for fault tolerance with retries, circuit breakers, and data replication." },
  ],
  "Data Analyst": [
    { question: "How do you use SQL for data analysis?", answer: "SQL is the core tool for querying relational databases. I use SELECT with WHERE for filtering, GROUP BY and aggregate functions (SUM, COUNT, AVG) for summarizing, JOIN to combine tables, and CTEs or subqueries for multi-step logic. Window functions like ROW_NUMBER, RANK, and LAG are essential for time-series and ranking analysis." },
    { question: "Explain common Excel functions.", answer: "VLOOKUP/XLOOKUP for table lookups, SUMIF/COUNTIF for conditional aggregation, INDEX+MATCH for flexible lookups, PIVOT TABLES for summarizing large datasets, TEXT functions for data cleaning, and IF/IFS for conditional logic. For larger datasets I use Power Query for ETL transformations directly in Excel." },
    { question: "What is Power BI used for?", answer: "Power BI is a business intelligence tool for connecting to data sources, transforming data with Power Query, building data models with DAX measures, and creating interactive dashboards and reports. It allows stakeholders to explore data visually, filter by dimensions, and drill down into metrics without writing code." },
    { question: "Explain basic statistical concepts.", answer: "Mean, median, and mode describe central tendency — median is preferred when data is skewed. Standard deviation and variance measure spread. Correlation measures linear relationship between variables (-1 to 1). A p-value in hypothesis testing indicates whether an observed effect is statistically significant (typically p < 0.05). Understanding distributions (normal, skewed) helps choose the right analysis." },
    { question: "How do you clean and preprocess data?", answer: "I start by profiling the data — checking for nulls, duplicates, and outliers. Nulls are handled by imputation or removal depending on context. Duplicates are deduplicated using unique keys. Outliers are investigated — they may be errors or genuine extremes. I standardize formats (dates, strings), validate against business rules, and document every transformation." },
  ],
  "Data Scientist": [
    { question: "Explain supervised vs unsupervised learning.", answer: "Supervised learning trains a model on labeled data (input-output pairs) to predict outputs for new inputs — examples include regression and classification. Unsupervised learning finds patterns in unlabeled data without a target variable — examples include clustering (K-means) and dimensionality reduction (PCA). The choice depends on whether you have labeled training data." },
    { question: "How do you evaluate ML models?", answer: "For classification: accuracy (overall), precision (of predicted positives, how many are correct), recall (of actual positives, how many did we catch), F1 score (harmonic mean of precision and recall), and AUC-ROC for ranking ability. For regression: MAE, RMSE, R². Always evaluate on a held-out test set and use cross-validation to reduce variance in estimates." },
    { question: "Explain data visualization techniques.", answer: "Bar charts for categorical comparisons, line charts for trends over time, scatter plots for correlations between two continuous variables, histograms for distributions, box plots for spread and outliers, and heatmaps for correlation matrices. The key is matching the chart type to the relationship you want to communicate and keeping visuals clean and labeled." },
    { question: "What role does statistics play in data science?", answer: "Statistics underpins every stage: descriptive stats summarize data, probability distributions model uncertainty, hypothesis testing validates findings, confidence intervals quantify uncertainty in estimates, and regression models relationships. Without statistical rigor, a model might appear accurate but generalize poorly or draw false conclusions from noise." },
    { question: "How do you handle missing data?", answer: "First understand why data is missing — MCAR, MAR, or MNAR — since this affects the approach. Options include: drop rows/columns if missingness is low and random; mean/median/mode imputation for simple cases; model-based imputation (KNN, iterative imputer) for better estimates; or flag missingness as its own feature. Never blindly drop without understanding the impact." },
  ],
  "DevOps Engineer": [
    { question: "What is CI/CD and why is it important?", answer: "CI (Continuous Integration) automatically builds and tests code on every push, catching bugs early. CD (Continuous Delivery/Deployment) automates the release of validated code to staging or production. Together they reduce manual effort, shorten feedback loops, minimize integration risk, and allow teams to ship faster and more reliably." },
    { question: "Explain Docker and containerization.", answer: "Docker packages an application and all its dependencies into a container — a lightweight, isolated runtime environment that runs consistently across any machine. Unlike VMs, containers share the host OS kernel, making them fast to start and resource-efficient. Docker images are built from Dockerfiles and stored in registries (Docker Hub, ECR) for deployment." },
    { question: "How does Kubernetes work?", answer: "Kubernetes orchestrates containers across a cluster of nodes. The control plane (API server, scheduler, etcd, controller manager) manages desired state. Worker nodes run Pods — the smallest deployable unit, containing one or more containers. Deployments manage replica sets for scaling and rolling updates. Services expose Pods via stable DNS. Kubernetes self-heals by restarting failed Pods." },
    { question: "Which AWS services have you used?", answer: "Core services: EC2 for compute, S3 for object storage, RDS for managed relational databases, Lambda for serverless functions, and ECS/EKS for container orchestration. For networking: VPC, Route 53, and CloudFront CDN. For monitoring: CloudWatch for logs and metrics. IAM for access control. I choose services based on the workload's scalability, cost, and operational overhead requirements." },
    { question: "How do you monitor production systems?", answer: "I use the three pillars: logs (structured application logs aggregated in tools like ELK or CloudWatch Logs), metrics (CPU, memory, error rates, latency tracked in Prometheus/Grafana or Datadog), and traces (distributed tracing with Jaeger or X-Ray). I set alerts on SLO-based thresholds and use dashboards to monitor system health in real time." },
  ],
  "Mobile App Developer": [
    { question: "Flutter vs React Native — explain.", answer: "Flutter uses Dart and its own rendering engine (Skia/Impeller), drawing every pixel itself for pixel-perfect consistency across platforms. React Native uses JavaScript and bridges to native components, giving a more native look and feel. Flutter offers better performance and UI consistency; React Native benefits from the larger JS ecosystem and code sharing with web via React." },
    { question: "How do you manage state in mobile apps?", answer: "In Flutter: Provider, Riverpod, or BLoC for scalable state management. In React Native: useState/useReducer for local state, Context API for shared state, or Redux/Zustand for complex global state. The rule of thumb: keep state as local as possible, lift it only when multiple components need it, and use a global solution only for truly app-wide state." },
    { question: "Common mobile performance issues?", answer: "Slow list rendering (fix: use FlatList/ListView with keyExtractor and item memoization), janky animations (fix: run on the native thread with Animated or Reanimated), excessive re-renders (fix: memoize components), memory leaks from uncleared subscriptions, large image assets not resized/cached, and blocking the main thread with heavy synchronous work." },
    { question: "How do you integrate APIs in mobile apps?", answer: "Use fetch or Axios (React Native) / Dio (Flutter) to make HTTP calls to REST endpoints. Handle loading, success, and error states explicitly. Cache responses where appropriate (AsyncStorage / Hive) to support offline use. Secure API keys using environment variables — never hard-code them in the source. Use interceptors for token refresh and consistent error handling." },
    { question: "Explain app deployment process.", answer: "For Android: build a signed APK/AAB, upload to Google Play Console, go through review, and release to production (optionally staged rollout). For iOS: archive in Xcode with a distribution certificate, upload to App Store Connect via Transporter, submit for review. Both platforms require version bumps, release notes, and compliance with store guidelines." },
  ],
  "Java Developer": [
    { question: "Explain core Java and JVM.", answer: "Java is a statically typed, object-oriented language that compiles to bytecode, which the JVM (Java Virtual Machine) interprets or JIT-compiles to native machine code at runtime. This gives Java platform independence — 'write once, run anywhere.' Core concepts include classes, interfaces, generics, collections framework, exception handling, and multithreading with the java.util.concurrent package." },
    { question: "What is Spring Boot?", answer: "Spring Boot is an opinionated extension of the Spring framework that auto-configures components based on the libraries on the classpath, eliminating boilerplate XML config. It embeds a Tomcat/Jetty server so apps run as standalone JARs. Key features: auto-configuration, Spring MVC for REST APIs, Spring Data JPA for database access, Spring Security for auth, and Actuator for health/metrics endpoints." },
    { question: "Explain Hibernate and ORM.", answer: "ORM (Object-Relational Mapping) maps Java objects to database tables so you work with objects instead of SQL. Hibernate is the most popular JPA implementation — it generates SQL, manages connections, caches entities, and handles transactions. Entities are annotated with @Entity, relationships with @OneToMany/@ManyToOne, and queries written in JPQL or via Criteria API." },
    { question: "What are microservices?", answer: "Microservices architecture decomposes a monolith into small, independently deployable services each owning its own data store and communicating over HTTP/REST or message queues (Kafka, RabbitMQ). Benefits: independent scaling, technology flexibility, and fault isolation. Challenges: distributed system complexity, network latency, and the need for service discovery, API gateways, and observability tooling." },
    { question: "How do you handle DB operations in Java?", answer: "With Spring Data JPA, I define repository interfaces extending JpaRepository, which provide CRUD methods out of the box. Custom queries use @Query with JPQL or native SQL. Transactions are managed with @Transactional. For performance I use pagination (Pageable), avoid N+1 queries by using JOIN FETCH or entity graphs, and leverage second-level caching with Ehcache or Caffeine." },
  ],
  "AI / ML Engineer": [
    { question: "Explain the ML lifecycle.", answer: "The ML lifecycle: problem definition → data collection → EDA and feature engineering → model selection and training → evaluation on a held-out set → hyperparameter tuning → deployment (serving via REST API or batch inference) → monitoring for data drift and model degradation → retraining. Each stage requires collaboration between data engineers, scientists, and MLOps engineers." },
    { question: "ML vs Deep Learning.", answer: "Traditional ML algorithms (linear regression, decision trees, SVMs, gradient boosting) work well on tabular data with engineered features and limited data. Deep Learning uses neural networks with many layers to automatically learn features from raw data (images, text, audio) and excels when data is large and unstructured. DL requires more compute and data but can model highly complex patterns." },
    { question: "How does TensorFlow work?", answer: "TensorFlow represents computations as a dataflow graph of operations on tensors (multi-dimensional arrays). In eager mode (default in TF2), operations execute immediately like NumPy. For production, tf.function compiles Python into a static graph for performance. Keras is the high-level API for building and training models. TensorFlow Serving deploys saved models as REST endpoints." },
    { question: "Explain common ML algorithms.", answer: "Linear/logistic regression for interpretable baselines. Decision trees for rule-based splits. Random forests and gradient boosting (XGBoost, LightGBM) for high-accuracy tabular data. SVMs for high-dimensional spaces. K-means for clustering. PCA for dimensionality reduction. Each has bias-variance tradeoffs — simpler models generalize better with less data; complex ensembles excel with more." },
    { question: "How do data structures help ML systems?", answer: "Efficient data structures underpin ML performance. Hash maps enable O(1) feature lookups for embedding tables. Heaps support priority queues in search algorithms. Arrays and contiguous memory layouts enable vectorized NumPy/PyTorch operations on GPUs. Trees are used in decision tree algorithms and spatial indexing (KD-trees for KNN). Choosing the right structure reduces bottlenecks in data loading and inference." },
  ],
};
 
const BEHAVIORAL_QUESTIONS: QuestionItem[] = [
  { question: "Tell me about yourself.", answer: "Structure your answer as: present (current role and key responsibilities), past (most relevant previous experience and skills), and future (what you're looking for and why this role). Keep it to 90 seconds, focus on professional highlights relevant to the job, and end with enthusiasm for the opportunity." },
  { question: "Describe a challenging project you worked on.", answer: "Use the STAR method: Situation (context and constraints), Task (your specific responsibility), Action (concrete steps you took, especially how you overcame obstacles), Result (measurable outcome — delivered on time, improved performance by X%). Focus on your individual contribution and what you learned." },
  { question: "How do you handle tight deadlines?", answer: "I prioritize by impact — identify the critical path and focus on must-haves first. I communicate proactively if scope needs adjustment rather than silently overrunning. I break work into smaller milestones to track progress. Under extreme pressure I time-box tasks and avoid perfectionism on lower-priority items while maintaining quality on what matters most." },
  { question: "Tell me about a time you faced a failure.", answer: "Choose a real failure, take ownership without deflecting blame. Explain what went wrong clearly, what you did to mitigate impact, and crucially what you changed afterward — a new process, habit, or mental model. Interviewers want to see self-awareness, accountability, and evidence that you learn and improve from setbacks." },
  { question: "How do you handle conflict in a team?", answer: "I address conflict early rather than letting it fester. I seek to understand the other person's perspective first through a direct, private conversation. I focus on the problem, not the person — framing disagreements around data and goals rather than personalities. If needed, I involve a manager as a neutral facilitator. The goal is always a resolution that serves the team and the project." },
];
 
function shuffle<T>(arr: T[]) {
  return [...arr].sort(() => Math.random() - 0.5);
}
 
/* ================= AI SCORING ================= */
async function scoreAnswer(question: string, answer: string, category: "technical" | "behavioral"): Promise<{ score: number; feedback: string }> {
  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 1000,
        messages: [{
          role: "user",
          content: `You are an expert technical interviewer. Score this interview answer.\n\nQuestion: "${question}"\nCategory: ${category}\nAnswer: "${answer}"\n\nRespond ONLY with a JSON object (no markdown, no backticks):\n{\n  "score": <integer 0-100>,\n  "feedback": "<one concise sentence of constructive feedback>"\n}\n\nScoring rubric:\n- 90-100: Exceptional, thorough, with specific examples\n- 70-89: Good, covers main points, mostly complete\n- 50-69: Adequate but missing key aspects\n- 30-49: Partial answer, significant gaps\n- 0-29: Incorrect or too vague to assess`,
        }],
      }),
    });
    const data = await res.json();
    const text = data.content?.find((b: any) => b.type === "text")?.text || "";
    const parsed = JSON.parse(text.replace(/```json|```/g, "").trim());
    return { score: Math.max(0, Math.min(100, Number(parsed.score) || 50)), feedback: parsed.feedback || "Answer recorded." };
  } catch {
    const words = answer.trim().split(/\s+/).length;
    return { score: Math.min(100, Math.max(0, words * 2)), feedback: "Answer recorded. Keep practicing!" };
  }
}
 
/* ================= SAVE TO SUPABASE ================= */
async function saveSession(jobRole: string, interviewType: string, results: QuestionResult[], averageScore: number, durationMinutes: number): Promise<string | null> {
  const { data: sessionRow, error: sessionErr } = await supabase
    .from("interview_sessions")
    .insert({ job_role: jobRole, interview_type: interviewType, average_score: averageScore, duration_minutes: durationMinutes, question_count: results.length })
    .select("id").single();
  if (sessionErr || !sessionRow) throw new Error(sessionErr?.message ?? "Failed to save session");
  const { error: resultsErr } = await supabase.from("session_results").insert(results.map((r) => ({ session_id: sessionRow.id, question: r.question, category: r.category, score: r.score, feedback: r.feedback })));
  if (resultsErr) throw new Error(resultsErr.message);
  return sessionRow.id;
}
 
/* ================= WAVEFORM BARS ================= */
const BAR_COUNT = 16;
 
function WaveformBars({ isRecording, analyserRef }: { isRecording: boolean; analyserRef: React.MutableRefObject<AnalyserNode | null> }) {
  const [bars, setBars] = useState<number[]>(Array(BAR_COUNT).fill(3));
  const frameRef = useRef<number | null>(null);
  const dataRef = useRef<Uint8Array | null>(null);
 
  useEffect(() => {
    if (!isRecording) {
      cancelAnimationFrame(frameRef.current!);
      setBars(Array(BAR_COUNT).fill(3));
      return;
    }
 
    if (analyserRef.current) {
      dataRef.current = new Uint8Array(analyserRef.current.frequencyBinCount);
    }
 
    function tick() {
      if (analyserRef.current && dataRef.current) {
        analyserRef.current.getByteFrequencyData(dataRef.current);
        const d = dataRef.current;
        setBars(Array.from({ length: BAR_COUNT }, (_, i) => {
          const idx = Math.floor((i * d.length) / BAR_COUNT / 2.5);
          return Math.max(3, Math.min(32, Math.round((d[idx] / 255) * 32)));
        }));
      } else {
        const now = Date.now();
        setBars(Array.from({ length: BAR_COUNT }, (_, i) =>
          Math.round(Math.max(3, 3 + Math.abs(Math.sin(now / 180 + i * 0.55)) * 26))
        ));
      }
      frameRef.current = requestAnimationFrame(tick);
    }
    tick();
 
    return () => cancelAnimationFrame(frameRef.current!);
  }, [isRecording]);
 
  return (
    <div className="flex items-center justify-center gap-[2px] h-9">
      {bars.map((h, i) => (
        <div
          key={i}
          className={cn("w-[3px] rounded-full transition-none", isRecording ? "bg-red-500" : "bg-muted-foreground/20")}
          style={{ height: `${h}px` }}
        />
      ))}
    </div>
  );
}
 
/* ================= COMPONENT ================= */
export default function InterviewSession() {
  const location = useLocation();
  const navigate = useNavigate();
 
  const jobRole = location.state?.jobRole || localStorage.getItem("jobRole") || "Generic";
  const interviewType = location.state?.interviewType || "mixed";
 
  const QUESTIONS = useMemo<QuestionItem[]>(() => {
    const technical = TECHNICAL_QUESTIONS[jobRole] || [];
    if (interviewType === "technical") return technical;
    if (interviewType === "behavioral") return BEHAVIORAL_QUESTIONS;
    return shuffle([...technical.slice(0, 3), ...BEHAVIORAL_QUESTIONS.slice(0, 2)]);
  }, [jobRole, interviewType]);
 
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [response, setResponse] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isScoring, setIsScoring] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [interviewCompleted, setInterviewCompleted] = useState(false);
  const [results, setResults] = useState<QuestionResult[]>([]);
  const [averageScore, setAverageScore] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);
 
  const recognitionRef = useRef<any>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const committedRef = useRef(""); // finalized speech so far
  const startTimeRef = useRef<number>(Date.now());
 
  const totalQuestions = QUESTIONS.length;
  const isLastQuestion = currentQuestion === totalQuestions - 1;
  const progress = ((currentQuestion + 1) / totalQuestions) * 100;
  const currentItem = QUESTIONS[currentQuestion];
  const questionText = currentItem?.question ?? "";
  const idealAnswer = currentItem?.answer ?? "";
 
  const getCategory = (q: string): "technical" | "behavioral" =>
    BEHAVIORAL_QUESTIONS.some((b) => b.question === q) ? "behavioral" : "technical";
 
  useEffect(() => {
    setShowAnswer(false);
    setMicError(null);
  }, [currentQuestion]);
 
  // Clean up mic on unmount
  useEffect(() => () => stopMic(), []);
 
  const speakQuestion = () => {
    if (isMuted) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(questionText);
    u.onstart = () => setIsSpeaking(true);
    u.onend = () => setIsSpeaking(false);
    window.speechSynthesis.speak(u);
  };
 
  useEffect(() => { speakQuestion(); }, [currentQuestion]);
 
  /* ── start mic + Web Audio + Speech Recognition ── */
  const startRecording = async () => {
    setMicError(null);
 
    // 1. Web Audio for waveform
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const ctx = new AudioContext();
      const src = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 128;
      src.connect(analyser);
      analyserRef.current = analyser;
    } catch {
      setMicError("Microphone access denied. Please allow mic access and try again.");
      return;
    }
 
    // 2. Speech Recognition → appends to textarea
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) {
      setMicError("Speech recognition is not supported in this browser. Please use Chrome or Edge.");
      stopMic();
      return;
    }
 
    committedRef.current = response; // snapshot current typed text as base
 
    const recognition = new SR();
    recognition.lang = "en-US";
    recognition.continuous = true;
    recognition.interimResults = true;
 
    recognition.onresult = (event: any) => {
      let interim = "";
      let newCommitted = committedRef.current;
 
      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i].isFinal) {
          // append finalized text permanently
          newCommitted += (newCommitted ? " " : "") + event.results[i][0].transcript.trim();
          committedRef.current = newCommitted;
        } else {
          interim += event.results[i][0].transcript;
        }
      }
 
      // show committed + live interim in textarea
      setResponse(newCommitted + (interim ? " " + interim : ""));
    };
 
    recognition.onerror = (e: any) => {
      if (e.error !== "aborted") setMicError(`Speech error: ${e.error}`);
    };
 
    recognition.start();
    recognitionRef.current = recognition;
    setIsRecording(true);
  };
 
  function stopMic() {
    recognitionRef.current?.stop();
    recognitionRef.current = null;
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    analyserRef.current = null;
    setIsRecording(false);
  }
 
  const handleSubmit = async () => {
    // Finalise committed text (strip any trailing interim)
    if (isRecording) {
      setResponse(committedRef.current || response);
      stopMic();
    }
    setIsScoring(true);
 
    const finalResponse = committedRef.current || response;
    const category = getCategory(questionText);
    const { score, feedback } = await scoreAnswer(questionText, finalResponse, category);
    const result: QuestionResult = { question: questionText, score, feedback, category };
    const updatedResults = [...results, result];
    setResults(updatedResults);
    setIsScoring(false);
 
    if (isLastQuestion) {
      const avg = Math.round(updatedResults.reduce((s, r) => s + r.score, 0) / updatedResults.length);
      const durationMinutes = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 60000));
      setAverageScore(avg);
      setInterviewCompleted(true);
      setIsSaving(true);
      try { await saveSession(jobRole, interviewType, updatedResults, avg, durationMinutes); }
      catch (err: any) { setSaveError(err.message); }
      finally { setIsSaving(false); }
    } else {
      committedRef.current = "";
      setResponse("");
      setCurrentQuestion((prev) => prev + 1);
    }
  };
 
  const scoreColor = (s: number) =>
    s >= 80 ? "text-green-600" : s >= 60 ? "text-yellow-600" : "text-red-500";
 
  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
 
        {/* Progress */}
        <div>
          <div className="flex justify-between text-sm text-muted-foreground">
            <span>{jobRole} • {interviewType.toUpperCase()} • Question {currentQuestion + 1} of {totalQuestions}</span>
            <Clock className="w-4 h-4" />
          </div>
          <Progress value={progress} className="h-2 mt-2" />
        </div>
 
        {/* ── COMPLETION SCREEN ── */}
        {interviewCompleted ? (
          <div className="space-y-4">
            <Card className="border-green-500 bg-green-50 dark:bg-green-950/20">
              <CardContent className="p-6 text-center space-y-3">
                {isSaving ? (
                  <><Loader2 className="w-10 h-10 text-green-600 mx-auto animate-spin" /><p className="text-sm text-muted-foreground">Saving session…</p></>
                ) : (
                  <>
                    <CheckCircle className="w-10 h-10 text-green-600 mx-auto" />
                    <h2 className="text-xl font-semibold">Interview Complete! 🎉</h2>
                    <p className={cn("text-4xl font-bold", scoreColor(averageScore))}>{averageScore}%</p>
                    <p className="text-sm text-muted-foreground">Overall Score</p>
                    {saveError ? <p className="text-xs text-red-500 bg-red-50 rounded p-2">⚠️ {saveError}</p> : <p className="text-xs text-green-600">✓ Saved to database</p>}
                    <div className="flex justify-center gap-3 pt-2">
                      <Button variant="outline" onClick={() => navigate("/dashboard")}><Home className="w-4 h-4 mr-2" /> Dashboard</Button>
                      <Button onClick={() => navigate("/analytics")}>View Analytics</Button>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
            {!isSaving && (
              <div className="space-y-3">
                <h3 className="font-semibold text-lg">Question Breakdown</h3>
                {results.map((r, i) => (
                  <Card key={i}><CardContent className="p-4 space-y-1">
                    <div className="flex items-start justify-between gap-4">
                      <p className="text-sm font-medium">{r.question}</p>
                      <span className={cn("text-lg font-bold shrink-0", scoreColor(r.score))}>{r.score}%</span>
                    </div>
                    <p className="text-xs text-muted-foreground italic">{r.feedback}</p>
                  </CardContent></Card>
                ))}
              </div>
            )}
          </div>
        ) : (
          /* ── INTERVIEW SCREEN ── */
          <div className="space-y-4">
            <div className="grid lg:grid-cols-2 gap-6">
 
              {/* AI panel */}
              <Card>
                <CardContent className="p-6 text-center">
                  <div className={cn("w-32 h-32 mx-auto mb-6 flex items-center justify-center", isSpeaking && "animate-avatar-speaking")}>
                    <Bot className="w-16 h-16 text-primary" />
                  </div>
                  <p className="font-medium">{questionText}</p>
                  <div className="flex justify-center gap-4 mt-4">
                    <Button variant="outline" size="icon" onClick={() => setIsMuted(!isMuted)}>
                      {isMuted ? <VolumeX /> : <Volume2 />}
                    </Button>
                    <Button variant="outline" onClick={speakQuestion}>Repeat</Button>
                  </div>
                </CardContent>
              </Card>
 
              {/* User panel */}
              <Card>
                <CardContent className="p-6 space-y-3">
 
                  {/* Mic button + waveform */}
                  <div className="flex flex-col items-center gap-1">
                    <Button
                      size="lg"
                      onClick={isRecording ? stopMic : startRecording}
                      disabled={isScoring}
                      className={cn(
                        "w-14 h-14 rounded-full transition-all duration-200",
                        isRecording
                          ? "bg-red-500 hover:bg-red-600 scale-110 shadow-lg shadow-red-200"
                          : "bg-primary hover:bg-primary/90"
                      )}
                    >
                      {isRecording
                        ? <MicOff className="w-5 h-5 text-white" />
                        : <Mic className="w-5 h-5" />
                      }
                    </Button>
 
                    <WaveformBars isRecording={isRecording} analyserRef={analyserRef} />
 
                    <p className="text-xs text-muted-foreground">
                      {isRecording ? "Listening… speech appears below" : "Click mic to speak"}
                    </p>
                  </div>
 
                  {/* Error */}
                  {micError && (
                    <p className="text-xs text-red-500 bg-red-50 dark:bg-red-950/30 rounded-md p-2 text-center">
                      {micError}
                    </p>
                  )}
 
                  {/* Textarea — editable at all times, speech appends live */}
                  <Textarea
                    value={response}
                    onChange={(e) => {
                      setResponse(e.target.value);
                      // if user edits manually while not recording, update committed base
                      if (!isRecording) committedRef.current = e.target.value;
                    }}
                    placeholder="Speak using the mic above, or type your answer here…"
                    className={cn(
                      "min-h-[130px] resize-none transition-colors",
                      isRecording && "border-red-300 focus-visible:ring-red-400"
                    )}
                  />
 
                  {/* Action buttons */}
                  <div className="flex gap-2">
                    <Button
                      className="flex-1"
                      disabled={(!response.trim() && !isRecording) || isScoring}
                      onClick={handleSubmit}
                    >
                      {isScoring
                        ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Scoring…</>
                        : <><Send className="w-4 h-4 mr-2" />{isLastQuestion ? "Finish" : "Submit"}</>
                      }
                    </Button>
                    <Button variant="outline" className="flex-1" onClick={() => setShowAnswer((v) => !v)}>
                      {showAnswer
                        ? <><EyeOff className="w-4 h-4 mr-2" />Hide Answer</>
                        : <><Eye className="w-4 h-4 mr-2" />View Answer</>
                      }
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
 
            {/* Ideal answer panel */}
            {showAnswer && (
              <Card className="border-blue-200 bg-blue-50/60 dark:bg-blue-950/20">
                <CardContent className="p-5 space-y-2">
                  <div className="flex items-center gap-2">
                    <Eye className="w-4 h-4 text-blue-500" />
                    <p className="text-sm font-semibold text-blue-700 dark:text-blue-300">Answers</p>
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed">{idealAnswer}</p>
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}