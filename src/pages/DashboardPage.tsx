import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  AlertTriangle,
  ArrowRight,
  Award,
  BarChart3,
  CheckCircle2,
  Code2,
  FileUp,
  History,
  MessageSquare,
  PlayCircle,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { KpiCard } from "@/components/shared/KpiCard";
import { PageHeader } from "@/components/shared/PageHeader";
import { useSessionStore } from "@/stores/useSessionStore";
import { useAuthStore } from "@/stores/useAuthStore";
import {
  asArray,
  cn,
  formatLabel,
  formatRelativeTime,
  pickVal,
} from "@/lib/utils";

export function DashboardPage() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const {
    activeSessionId,
    sessions,
    lastResumeAnalysis,
    setActiveSession,
  } = useSessionStore();

  const sessionList = useMemo(
    () =>
      Object.values(sessions).sort(
        (a, b) =>
          new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
      ),
    [sessions],
  );

  const activeSession = activeSessionId ? sessions[activeSessionId] : undefined;
  const activeReport = activeSession?.report;
  const activeTurns = activeSession?.turns || [];

  const avgTurnScore = useMemo(() => {
    const scored = activeTurns.filter(
      (t) => typeof t.evaluation?.score === "number",
    );
    if (!scored.length) return null;
    const sum = scored.reduce((acc, t) => acc + (t.evaluation?.score || 0), 0);
    return (sum / scored.length).toFixed(1);
  }, [activeTurns]);

  const scoreTrendData = useMemo(() => {
    if (activeTurns.length > 0) {
      return activeTurns.map((t, idx) => ({
        label: `Q${idx + 1}`,
        score: t.evaluation?.score ?? 0,
      }));
    }
    const reported = sessionList.filter((s) => s.report?.overallScore);
    return reported
      .slice()
      .reverse()
      .map((s, idx) => ({
        label: `Run ${idx + 1}`,
        score: Number(s.report?.overallScore || 0),
      }));
  }, [activeTurns, sessionList]);

  const strengths = useMemo(() => {
    if (activeReport?.strengths?.length) return activeReport.strengths;
    const fromTurns = activeTurns.flatMap((t) =>
      asArray<string>(t.evaluation?.strengths),
    );
    return Array.from(new Set(fromTurns)).slice(0, 4);
  }, [activeReport, activeTurns]);

  const weaknesses = useMemo(() => {
    if (activeReport?.areasToImprove?.length) return activeReport.areasToImprove;
    const fromTurns = activeTurns.flatMap((t) =>
      asArray<string>(t.evaluation?.improvements),
    );
    return Array.from(new Set(fromTurns)).slice(0, 4);
  }, [activeReport, activeTurns]);

  const pipelineSteps = [
    {
      num: "01",
      title: "Upload & Analyze Resume",
      sub: "Extract skills, projects, and role calibration",
      done: Boolean(lastResumeAnalysis || activeSession?.analysis),
      onClick: () => navigate("/resume"),
    },
    {
      num: "02",
      title: "Complete AI Interview",
      sub: "Answer adaptive questions with live rubric feedback",
      done: activeTurns.length > 0,
      onClick: () => navigate("/interview"),
    },
    {
      num: "03",
      title: "Solve Coding Challenge",
      sub: "Pass test cases and run AI code review",
      done: Boolean(activeSession?.execution || activeSession?.codingReview),
      onClick: () => navigate("/coding"),
    },
    {
      num: "04",
      title: "Review Performance Report",
      sub: "Inspect score analytics and skill gaps",
      done: Boolean(activeReport),
      onClick: () => navigate("/report"),
    },
  ];

  const completedTopics = pickVal(
    activeSession?.progress as Record<string, unknown> | undefined,
    ["completedTopics", "completedCount"],
    activeTurns.length,
  );
  const totalTopics = pickVal(
    activeSession?.progress as Record<string, unknown> | undefined,
    ["totalTopics"],
    10,
  );

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Workspace Overview"
        title={
          user?.name
            ? `Welcome back, ${user.name.split(" ")[0]}`
            : "Command Center"
        }
        description="Track interview readiness, review AI skill diagnostics, and jump directly back into your active session."
        action={
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={() => navigate("/resume")}>
              <FileUp className="h-4 w-4" />
              Upload Resume
            </Button>
            <Button
              onClick={() =>
                navigate(activeSession ? "/interview" : "/resume")
              }
            >
              <Sparkles className="h-4 w-4" />
              {activeSession ? "Resume Interview" : "Start Assessment"}
            </Button>
          </div>
        }
      />

      {/* Contextual Active Session Banner */}
      {activeSession ? (
        <Card className="border-primary/30 bg-gradient-to-r from-violet-950/60 via-card to-indigo-950/40">
          <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Badge variant="success">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  Active Session
                </Badge>
                <span className="text-xs text-muted-foreground">
                  Updated {formatRelativeTime(activeSession.updatedAt)}
                </span>
              </div>
              <div className="font-display text-base font-semibold text-foreground">
                {activeSession.fileName || `Session ${activeSession.sessionId.slice(0, 8)}`}
              </div>
              <p className="text-xs text-muted-foreground">
                {activeTurns.length} questions answered · Focus:{" "}
                {activeSession.currentTopic || "Adaptive Technical Panel"}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate("/coding")}
              >
                <Code2 className="h-4 w-4" />
                Coding Studio
              </Button>
              <Button size="sm" onClick={() => navigate("/interview")}>
                <PlayCircle className="h-4 w-4" />
                Continue Interview
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card className="border-primary/25 bg-gradient-to-r from-violet-950/40 via-card to-card">
          <CardContent className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1.5">
              <Badge variant="default">
                <Sparkles className="h-3 w-3" />
                Ready to Begin
              </Badge>
              <h2 className="font-display text-lg font-semibold text-foreground">
                Start your personalized AI interview in under 30 seconds
              </h2>
              <p className="max-w-xl text-xs leading-relaxed text-muted-foreground">
                Upload a PDF or DOCX resume to unlock tailored technical
                questions, automated coding tests, and recruiter-grade analytics.
              </p>
            </div>
            <Button onClick={() => navigate("/resume")} className="shrink-0">
              <FileUp className="h-4 w-4" />
              Upload Resume
            </Button>
          </CardContent>
        </Card>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          icon={MessageSquare}
          label="Interview Progress"
          value={activeSession ? `${completedTopics}/${totalTopics}` : "—"}
          hint={
            activeSession
              ? `${activeTurns.length} evaluated turns`
              : "Start a session to track"
          }
          accent="violet"
        />
        <KpiCard
          icon={TrendingUp}
          label="Interview Avg Score"
          value={
            activeReport?.interviewAverageScore !== undefined
              ? `${activeReport.interviewAverageScore}/10`
              : avgTurnScore
                ? `${avgTurnScore}/10`
                : "—"
          }
          hint="Live rubric average"
          accent="sky"
        />
        <KpiCard
          icon={ShieldCheck}
          label="Code Verification"
          value={
            activeReport?.executionVerification
              ? formatLabel(activeReport.executionVerification)
              : activeSession?.execution
                ? `${activeSession.execution.passedTestCases ?? 0}/${activeSession.execution.totalTestCases ?? 0} Passed`
                : "Pending"
          }
          hint="Automated test harness"
          accent="emerald"
        />
        <KpiCard
          icon={Award}
          label="Overall Score"
          value={
            activeReport?.overallScore !== undefined
              ? `${Number(activeReport.overallScore).toFixed(1)}/10`
              : "—"
          }
          hint={
            activeReport
              ? "Combined interview & coding"
              : "Complete assessment to score"
          }
          accent="amber"
        />
      </div>

      {/* Analytics + Pipeline Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Score Analytics Chart */}
        <Card className="lg:col-span-7">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Interview Score Analytics</CardTitle>
              <CardDescription>
                Question-by-question trajectory across your active session.
              </CardDescription>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate("/report")}
            >
              Full Report
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </CardHeader>
          <CardContent>
            {scoreTrendData.length > 0 ? (
              <div className="h-[240px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={scoreTrendData}>
                    <defs>
                      <linearGradient
                        id="scoreGradient"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="5%"
                          stopColor="#8b5cf6"
                          stopOpacity={0.45}
                        />
                        <stop
                          offset="95%"
                          stopColor="#8b5cf6"
                          stopOpacity={0}
                        />
                      </linearGradient>
                    </defs>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="hsl(var(--border))"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="label"
                      stroke="hsl(var(--muted-foreground))"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      domain={[0, 10]}
                      stroke="hsl(var(--muted-foreground))"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--popover))",
                        borderColor: "hsl(var(--border))",
                        borderRadius: "10px",
                        fontSize: "12px",
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="score"
                      stroke="#8b5cf6"
                      strokeWidth={2.5}
                      fill="url(#scoreGradient)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="flex h-[240px] flex-col items-center justify-center rounded-xl border border-dashed border-border text-center">
                <BarChart3 className="mb-2 h-8 w-8 text-muted-foreground/60" />
                <p className="text-sm font-medium text-foreground">
                  No score telemetry yet
                </p>
                <p className="mt-1 max-w-xs text-xs text-muted-foreground">
                  Answer interview questions to populate your live performance
                  curve.
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Assessment Journey */}
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>Assessment Pipeline</CardTitle>
            <CardDescription>
              Four structured stages from resume parsing to report.
            </CardDescription>
          </CardHeader>
          <CardContent className="divide-y divide-border p-0">
            {pipelineSteps.map((step) => (
              <button
                key={step.num}
                type="button"
                onClick={step.onClick}
                className="flex w-full items-center gap-3.5 px-6 py-4 text-left transition-colors hover:bg-secondary/40"
              >
                <span
                  className={cn(
                    "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border text-xs font-semibold",
                    step.done
                      ? "border-emerald-500/30 bg-emerald-500/15 text-emerald-400"
                      : "border-border bg-secondary/50 text-muted-foreground",
                  )}
                >
                  {step.done ? (
                    <CheckCircle2 className="h-4 w-4" />
                  ) : (
                    step.num
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-medium text-foreground">
                    {step.title}
                  </div>
                  <div className="truncate text-xs text-muted-foreground">
                    {step.sub}
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground" />
              </button>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Strengths, Weaknesses & Recent Sessions */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Skill Strengths */}
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              Skill Strengths
            </CardTitle>
          </CardHeader>
          <CardContent>
            {strengths.length > 0 ? (
              <ul className="space-y-2.5 text-xs leading-relaxed text-muted-foreground">
                {strengths.map((item, idx) => (
                  <li
                    key={idx}
                    className="rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-2.5 text-foreground"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-muted-foreground">
                Strength highlights appear automatically after your first
                evaluated interview response.
              </p>
            )}
          </CardContent>
        </Card>

        {/* Weakness Analysis */}
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <AlertTriangle className="h-4 w-4 text-amber-400" />
              Weakness Analysis
            </CardTitle>
          </CardHeader>
          <CardContent>
            {weaknesses.length > 0 ? (
              <ul className="space-y-2.5 text-xs leading-relaxed text-muted-foreground">
                {weaknesses.map((item, idx) => (
                  <li
                    key={idx}
                    className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-2.5 text-foreground"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-muted-foreground">
                Targeted improvement areas will surface here as you answer
                questions and submit code.
              </p>
            )}
          </CardContent>
        </Card>

        {/* Recent Sessions */}
        <Card className="lg:col-span-4">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-base">
              <History className="h-4 w-4 text-primary" />
              Recent Sessions
            </CardTitle>
            {sessionList.length > 0 && (
              <Button
                variant="ghost"
                size="sm"
                className="h-7 px-2 text-xs"
                onClick={() => navigate("/history")}
              >
                View all
              </Button>
            )}
          </CardHeader>
          <CardContent>
            {sessionList.length > 0 ? (
              <div className="space-y-2">
                {sessionList.slice(0, 4).map((s) => (
                  <button
                    key={s.sessionId}
                    type="button"
                    onClick={() => {
                      setActiveSession(s.sessionId);
                      navigate(s.report ? "/report" : "/interview");
                    }}
                    className={cn(
                      "flex w-full items-center justify-between rounded-lg border p-2.5 text-left transition-colors hover:bg-secondary/60",
                      s.sessionId === activeSessionId
                        ? "border-primary/40 bg-primary/5"
                        : "border-border",
                    )}
                  >
                    <div className="min-w-0 pr-2">
                      <div className="truncate text-xs font-medium text-foreground">
                        {s.fileName || `Session ${s.sessionId.slice(0, 8)}`}
                      </div>
                      <div className="text-[11px] text-muted-foreground">
                        {s.turns.length} Q&amp;A · {formatRelativeTime(s.updatedAt)}
                      </div>
                    </div>
                    <Badge
                      variant={
                        s.status === "completed" ? "success" : "secondary"
                      }
                    >
                      {s.report?.overallScore
                        ? `${s.report.overallScore}/10`
                        : s.status}
                    </Badge>
                  </button>
                ))}
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">
                Your assessment runs will be logged here for quick comparison.
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

