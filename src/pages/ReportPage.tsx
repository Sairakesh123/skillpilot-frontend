import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  AlertTriangle,
  Award,
  BarChart3,
  CheckCircle2,
  Code2,
  MessageSquare,
  Printer,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Trophy,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { EmptyState } from "@/components/shared/EmptyState";
import { KpiCard } from "@/components/shared/KpiCard";
import { PageHeader } from "@/components/shared/PageHeader";
import { useSessionStore } from "@/stores/useSessionStore";
import * as api from "@/lib/api-client";
import { asArray, formatLabel, pickVal } from "@/lib/utils";

export function ReportPage() {
  const navigate = useNavigate();
  const { activeSessionId, sessions, setReport } = useSessionStore();
  const [loading, setLoading] = useState(false);

  const session = activeSessionId ? sessions[activeSessionId] : undefined;
  const report = session?.report;
  const turns = session?.turns || [];

  const handleFetchReport = async () => {
    if (!activeSessionId) return;
    setLoading(true);
    try {
      const res = await api.fetchAssessmentReport(activeSessionId);
      setReport(activeSessionId, res.data);
      toast.success("Unified performance report updated");
    } catch (primaryErr) {
      // Fallback to interview-only report if coding assessment hasn't been submitted yet
      try {
        const interviewRes = await api.fetchInterviewReport(activeSessionId);
        setReport(activeSessionId, interviewRes.data);
        toast.info("Loaded interview report (complete a coding challenge for full unified report)");
      } catch {
        toast.error(api.apiError(primaryErr, "report"));
      }
    } finally {
      setLoading(false);
    }
  };

  const reportRecord = report as Record<string, unknown> | undefined;
  const interviewAvg = Number(
    pickVal(reportRecord, ["interviewAverageScore", "averageScore"], 0),
  );
  const codingAvg = Number(
    pickVal(reportRecord, ["codingAverageScore"], 0),
  );
  const overallScore = Number(
    pickVal(reportRecord, ["overallScore", "averageScore"], 0),
  );
  const totalQuestions = Number(
    pickVal(
      reportRecord,
      ["totalInterviewQuestions", "totalQuestions"],
      turns.length,
    ),
  );
  const totalCodingSubmissions = Number(
    pickVal(reportRecord, ["totalCodingSubmissions"], 0),
  );
  const improvementItems = asArray<string>(
    pickVal(
      reportRecord,
      ["areasToImprove", "weaknesses", "improvements"],
      [],
    ),
  );

  const categoryComparison = useMemo(() => {
    if (!report) return [];
    return [
      { category: "Interview Avg", score: interviewAvg },
      { category: "Coding Avg", score: codingAvg },
      { category: "Overall", score: overallScore },
    ];
  }, [report, interviewAvg, codingAvg, overallScore]);

  const turnTrendData = useMemo(
    () =>
      turns.map((t, idx) => ({
        question: `Q${idx + 1}`,
        score: Number(t.evaluation?.score || 0),
      })),
    [turns],
  );

  const readinessTier =
    overallScore >= 8
      ? "Strong Hire Ready"
      : overallScore >= 6
        ? "Competitive Candidate"
        : "Needs Targeted Practice";

  if (!activeSessionId) {
    return (
      <div className="space-y-6">
        <PageHeader
          eyebrow="Performance Insights"
          title="Assessment Report"
          description="Unified recruiter-grade evaluation across your AI interview and coding challenges."
        />
        <EmptyState
          icon={BarChart3}
          title="No active assessment session"
          description="Upload a resume and complete an interview session to unlock your performance report."
          action={
            <Button onClick={() => navigate("/resume")}>
              Start New Assessment
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Performance Insights"
        title="Assessment Performance Report"
        description="Comprehensive score trends, achievement milestones, and prioritized skill recommendations."
        action={
          <div className="flex flex-wrap gap-2">
            {report && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => window.print()}
              >
                <Printer className="h-4 w-4" />
                Print / Save PDF
              </Button>
            )}
            <Button
              variant="secondary"
              size="sm"
              loading={loading}
              onClick={handleFetchReport}
            >
              <RefreshCw className="h-4 w-4" />
              {report ? "Refresh Report" : "Generate Report"}
            </Button>
          </div>
        }
      />

      {!report ? (
        <EmptyState
          icon={BarChart3}
          title="Your report is ready to generate"
          description="Synthesize your interview Q&A evaluations and coding submissions into an executive report."
          action={
            <Button loading={loading} onClick={handleFetchReport}>
              <Sparkles className="h-4 w-4" />
              Generate Performance Report
            </Button>
          }
        />
      ) : (
        <div className="space-y-6">
          {/* Score Hero & Achievement Cards */}
          <Card className="border-primary/30 bg-gradient-to-br from-violet-950/60 via-card to-indigo-950/30">
            <CardContent className="flex flex-col gap-6 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="default">
                    <Trophy className="h-3 w-3" />
                    {readinessTier}
                  </Badge>
                  <Badge variant="success">
                    {formatLabel(report.executionVerification || "Verified")}
                  </Badge>
                </div>
                <div className="flex items-baseline gap-2 pt-1">
                  <span className="font-display text-5xl font-bold tracking-tight text-foreground">
                    {overallScore.toFixed(1)}
                  </span>
                  <span className="text-lg text-muted-foreground">/ 10</span>
                </div>
                <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">
                  Combined evaluation across {totalQuestions} interview
                  questions and {totalCodingSubmissions} coding submissions.
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-4">
                <div className="flex h-28 w-28 flex-col items-center justify-center rounded-full border-4 border-primary/70 bg-primary/10 shadow-lg shadow-primary/20">
                  <span className="font-display text-2xl font-bold text-foreground">
                    {Math.round(overallScore * 10)}%
                  </span>
                  <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                    Percentile
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* KPI Summary */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <KpiCard
              icon={MessageSquare}
              label="Interview Questions"
              value={totalQuestions}
              hint={`Average ${interviewAvg.toFixed(1)}/10`}
              accent="violet"
            />
            <KpiCard
              icon={Code2}
              label="Coding Submissions"
              value={totalCodingSubmissions}
              hint={`Average ${codingAvg.toFixed(1)}/10`}
              accent="sky"
            />
            <KpiCard
              icon={ShieldCheck}
              label="Execution Verification"
              value={formatLabel(report.executionVerification || "Pending")}
              hint="Automated test suite"
              accent="emerald"
            />
            <KpiCard
              icon={Award}
              label="Overall Score"
              value={`${overallScore.toFixed(1)}/10`}
              hint={readinessTier}
              accent="amber"
            />
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Score Breakdown by Dimension</CardTitle>
                <CardDescription>
                  Comparison of interview communication vs. coding execution.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[250px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={categoryComparison}>
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="hsl(var(--border))"
                        vertical={false}
                      />
                      <XAxis
                        dataKey="category"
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
                      <Bar
                        dataKey="score"
                        fill="#8b5cf6"
                        radius={[8, 8, 0, 0]}
                        barSize={44}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Question Score Trend</CardTitle>
                <CardDescription>
                  Response consistency across your interview turns.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {turnTrendData.length > 0 ? (
                  <div className="h-[250px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={turnTrendData}>
                        <CartesianGrid
                          strokeDasharray="3 3"
                          stroke="hsl(var(--border))"
                          vertical={false}
                        />
                        <XAxis
                          dataKey="question"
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
                        <Line
                          type="monotone"
                          dataKey="score"
                          stroke="#38bdf8"
                          strokeWidth={2.5}
                          dot={{ r: 4, fill: "#38bdf8" }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className="flex h-[250px] items-center justify-center rounded-xl border border-dashed border-border text-xs text-muted-foreground">
                    Per-question trend appears when questions are answered in
                    this browser session.
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Readability-Focused Strengths & Improvements */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  Key Strengths
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2.5">
                {asArray<string>(report.strengths).length ? (
                  asArray<string>(report.strengths).map((item, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-2.5 rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-3 text-sm leading-relaxed text-foreground"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                      <span>{item}</span>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground">
                    No strength items returned.
                  </p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <AlertTriangle className="h-4 w-4 text-amber-400" />
                  Areas to Improve
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2.5">
                {improvementItems.length ? (
                  improvementItems.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-2.5 rounded-lg border border-amber-500/20 bg-amber-500/5 p-3 text-sm leading-relaxed text-foreground"
                    >
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                      <span>{item}</span>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground">
                    No improvement items returned.
                  </p>
                )}
              </CardContent>
            </Card>
          </div>

          {asArray<string>(report.codingFeedback).length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Code2 className="h-4 w-4 text-primary" />
                  Coding Assessment Notes
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2.5">
                {asArray<string>(report.codingFeedback).map((line, idx) => (
                  <p
                    key={idx}
                    className="rounded-lg border border-border bg-secondary/30 p-3 text-sm leading-relaxed text-foreground"
                  >
                    {line}
                  </p>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}

