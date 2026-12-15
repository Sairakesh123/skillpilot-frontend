import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AnimatePresence, motion } from "framer-motion";
import {
  Award,
  BarChart3,
  Bot,
  CheckCircle2,
  Clock,
  Code2,
  FileUp,
  Lightbulb,
  MessageSquare,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  Send,
  Sparkles,
  User,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { EmptyState } from "@/components/shared/EmptyState";
import { PageHeader } from "@/components/shared/PageHeader";
import { CodingWorkspace } from "@/components/coding/CodingWorkspace";
import { useSessionStore } from "@/stores/useSessionStore";
import { useUIStore } from "@/stores/useUIStore";
import * as api from "@/lib/api-client";
import {
  asArray,
  formatDuration,
  formatLabel,
  pickVal,
} from "@/lib/utils";

const answerSchema = z.object({
  answer: z
    .string()
    .trim()
    .min(5, "Write a bit more detail so the AI interviewer can evaluate your reasoning."),
});

type AnswerFormValues = z.infer<typeof answerSchema>;

export function InterviewSessionPage() {
  const navigate = useNavigate();
  const {
    activeSessionId,
    sessions,
    lastResumeAnalysis,
    answerDrafts,
    recordTurn,
    updateProgress,
    setAnswerDraft,
    setReport,
  } = useSessionStore();
  const addNotification = useUIStore((s) => s.addNotification);

  const session = activeSessionId ? sessions[activeSessionId] : undefined;
  const turns = session?.turns || [];
  const currentQuestion = session?.currentQuestion || "";
  const progress = session?.progress;
  const analysis = session?.analysis || lastResumeAnalysis;

  const [busy, setBusy] = useState<"answer" | "progress" | "report" | "">("");
  const [timerSec, setTimerSec] = useState(0);
  const [timerRunning, setTimerRunning] = useState(true);
  const [workspaceTab, setWorkspaceTab] = useState("interview");
  const [showStarTip, setShowStarTip] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<AnswerFormValues>({
    resolver: zodResolver(answerSchema),
    defaultValues: {
      answer: activeSessionId ? answerDrafts[activeSessionId] || "" : "",
    },
  });

  const watchedAnswer = watch("answer");

  // Sync draft when switching sessions
  useEffect(() => {
    if (activeSessionId) {
      setValue("answer", answerDrafts[activeSessionId] || "");
    }
  }, [activeSessionId]); // eslint-disable-line react-hooks/exhaustive-deps

  // Auto-save draft
  useEffect(() => {
    if (!activeSessionId) return;
    setAnswerDraft(activeSessionId, watchedAnswer || "");
  }, [watchedAnswer, activeSessionId, setAnswerDraft]);

  // Interview Timer Panel
  useEffect(() => {
    if (!activeSessionId || !timerRunning || !currentQuestion) return;
    const id = window.setInterval(() => {
      setTimerSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [activeSessionId, timerRunning, currentQuestion]);

  const refreshProgress = async () => {
    if (!activeSessionId) return;
    setBusy("progress");
    try {
      const res = await api.fetchInterviewProgress(activeSessionId);
      updateProgress(activeSessionId, res.data);
    } catch {
      // Quietly ignore background progress polling errors
    } finally {
      setBusy("");
    }
  };

  useEffect(() => {
    if (activeSessionId) {
      refreshProgress();
    }
  }, [activeSessionId]); // eslint-disable-line react-hooks/exhaustive-deps

  const onSubmitAnswer = async (values: AnswerFormValues) => {
    if (!activeSessionId || !currentQuestion) return;
    setBusy("answer");
    try {
      const res = await api.submitInterviewAnswer(
        activeSessionId,
        values.answer,
      );
      recordTurn(activeSessionId, currentQuestion, values.answer, res.data);
      setValue("answer", "");
      setTimerSec(0);
      await refreshProgress();
      toast.success(`Answer evaluated · Score ${res.data.score}/10`);
      addNotification({
        title: `Question evaluated (${res.data.score}/10)`,
        description: res.data.nextQuestion
          ? "Next adaptive question is ready."
          : "Interview path completed!",
        type: "success",
        href: "/interview",
      });
    } catch (err) {
      toast.error(api.apiError(err, "answer"));
    } finally {
      setBusy("");
    }
  };

  const handleGoReport = async () => {
    if (!activeSessionId) return;
    setBusy("report");
    try {
      const res = await api.fetchAssessmentReport(activeSessionId);
      setReport(activeSessionId, res.data);
      navigate("/report");
    } catch (err) {
      toast.error(api.apiError(err, "report"));
    } finally {
      setBusy("");
    }
  };

  const skills = useMemo(
    () =>
      asArray<string>(
        pickVal(
          analysis as Record<string, unknown> | null,
          ["technicalSkills", "skills"],
          [],
        ),
      ),
    [analysis],
  );

  const completedTopics = pickVal(
    progress as Record<string, unknown> | null,
    ["completedTopics", "completedCount"],
    turns.length,
  );
  const totalTopics = pickVal(
    progress as Record<string, unknown> | null,
    ["totalTopics"],
    10,
  );
  const coveragePct = Math.round(
    Number(
      pickVal(
        progress as Record<string, unknown> | null,
        ["coveragePercentage"],
        Math.min(100, (completedTopics / Math.max(1, totalTopics)) * 100),
      ),
    ),
  );
  const currentTopic = pickVal(
    progress as Record<string, unknown> | null,
    ["currentTopic"],
    session?.currentTopic || "Resume-based adaptive topics",
  );

  if (!activeSessionId) {
    return (
      <div className="space-y-6">
        <PageHeader
          eyebrow="AI Interview Studio"
          title="Interactive Interview Session"
          description="Upload your resume to start a ChatGPT-style adaptive interview with instant rubric scoring and an integrated coding editor."
        />
        <EmptyState
          icon={Bot}
          title="Your interview studio is ready"
          description="Upload your resume first to calibrate your personalized AI interviewer, progress tracker, and coding challenges."
          action={
            <Button onClick={() => navigate("/resume")}>
              <FileUp className="h-4 w-4" />
              Upload Resume to Start
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="AI Interview Studio"
        title="Live Interview Session"
        description="Conversational AI evaluation with real-time scoring, topic tracking, and integrated coding workspace."
        action={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              loading={busy === "progress"}
              onClick={refreshProgress}
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Sync Progress
            </Button>
            <Button
              variant="secondary"
              size="sm"
              loading={busy === "report"}
              onClick={handleGoReport}
            >
              <BarChart3 className="h-3.5 w-3.5" />
              Generate Report
            </Button>
          </div>
        }
      />

      {/* Top Telemetry Row: Progress Tracker + Timer Panel + Skill Badges */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Progress Tracker */}
        <Card className="lg:col-span-5">
          <CardContent className="space-y-3 p-5">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Progress Tracker
                </div>
                <div className="mt-0.5 font-display text-lg font-semibold text-foreground">
                  {completedTopics} / {totalTopics} Topics Covered
                </div>
              </div>
              <Badge variant="default" className="font-mono text-xs">
                {coveragePct}%
              </Badge>
            </div>
            <Progress value={coveragePct} />
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span className="truncate">
                Focus: <strong className="text-foreground">{currentTopic}</strong>
              </span>
              <span>{turns.length} answered</span>
            </div>
          </CardContent>
        </Card>

        {/* Timer Panel */}
        <Card className="lg:col-span-3">
          <CardContent className="flex h-full flex-col justify-between p-5">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                <Clock className="h-3.5 w-3.5 text-primary" />
                Response Timer
              </span>
              <Badge variant={timerRunning ? "success" : "secondary"}>
                {timerRunning ? "Active" : "Paused"}
              </Badge>
            </div>
            <div className="my-2 font-display text-3xl font-semibold tracking-tight text-foreground tabular-nums">
              {formatDuration(timerSec)}
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                className="flex-1"
                onClick={() => setTimerRunning((r) => !r)}
              >
                {timerRunning ? (
                  <>
                    <Pause className="h-3.5 w-3.5" /> Pause
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5" /> Resume
                  </>
                )}
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={() => setTimerSec(0)}
                aria-label="Reset timer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Skill Badges */}
        <Card className="lg:col-span-4">
          <CardContent className="p-5">
            <div className="mb-2.5 flex items-center justify-between">
              <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Active Skill Context
              </span>
              <span className="text-[11px] text-muted-foreground">
                {skills.length} skills
              </span>
            </div>
            {skills.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {skills.slice(0, 8).map((skill, idx) => (
                  <Badge key={idx} variant="secondary">
                    {skill}
                  </Badge>
                ))}
                {skills.length > 8 && (
                  <Badge variant="outline">+{skills.length - 8} more</Badge>
                )}
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">
                Adaptive questions calibrated to your uploaded resume session.
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Mode Tabs: ChatGPT-style Interview vs Integrated Coding Editor */}
      <Tabs value={workspaceTab} onValueChange={setWorkspaceTab}>
        <TabsList>
          <TabsTrigger value="interview" className="gap-1.5">
            <MessageSquare className="h-3.5 w-3.5" />
            AI Conversation ({turns.length})
          </TabsTrigger>
          <TabsTrigger value="coding" className="gap-1.5">
            <Code2 className="h-3.5 w-3.5" />
            Coding Editor
          </TabsTrigger>
        </TabsList>

        <TabsContent value="interview" className="space-y-5">
          {/* ChatGPT-Style Conversation Stream */}
          {turns.length > 0 && (
            <div className="space-y-4">
              {turns.map((turn, idx) => (
                <div key={turn.id} className="space-y-3">
                  {/* AI Question Bubble */}
                  <div className="flex items-start gap-3">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/15 text-primary">
                      <Bot className="h-4 w-4" />
                    </div>
                    <Card className="flex-1 bg-card/80">
                      <CardContent className="p-4">
                        <div className="mb-1 flex items-center gap-2 text-[11px] font-medium text-muted-foreground">
                          <span>Question {idx + 1}</span>
                          {turn.topic && (
                            <Badge variant="outline">{turn.topic}</Badge>
                          )}
                        </div>
                        <p className="text-sm font-medium leading-relaxed text-foreground">
                          {turn.question}
                        </p>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Candidate Response Bubble */}
                  <div className="flex items-start justify-end gap-3 pl-6 sm:pl-12">
                    <Card className="flex-1 border-primary/25 bg-primary/10">
                      <CardContent className="p-4">
                        <div className="mb-1 text-[11px] font-medium text-primary">
                          Your Response
                        </div>
                        <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground">
                          {turn.answer}
                        </p>
                      </CardContent>
                    </Card>
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-secondary text-foreground">
                      <User className="h-4 w-4" />
                    </div>
                  </div>

                  {/* Inline Turn Evaluation */}
                  {turn.evaluation && (
                    <div className="pl-11">
                      <Card className="border-emerald-500/20 bg-emerald-500/5">
                        <CardHeader className="pb-3 pt-4">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <CardTitle className="flex items-center gap-2 text-sm">
                              <Sparkles className="h-4 w-4 text-primary" />
                              AI Feedback &amp; Rubric
                            </CardTitle>
                            <div className="flex items-center gap-2">
                              {turn.evaluation.correctness && (
                                <Badge variant="secondary">
                                  {formatLabel(turn.evaluation.correctness)}
                                </Badge>
                              )}
                              <Badge variant="default">
                                Score: {turn.evaluation.score}/10
                              </Badge>
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent className="space-y-3 pb-4">
                          <div className="grid gap-3 sm:grid-cols-2">
                            <div className="space-y-1.5">
                              <div className="text-xs font-semibold text-emerald-400">
                                What you did well
                              </div>
                              {asArray<string>(turn.evaluation.strengths).map(
                                (s, i) => (
                                  <p
                                    key={i}
                                    className="flex items-start gap-1.5 text-xs text-muted-foreground"
                                  >
                                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                                    <span>{s}</span>
                                  </p>
                                ),
                              )}
                            </div>
                            <div className="space-y-1.5">
                              <div className="text-xs font-semibold text-amber-400">
                                Room to improve
                              </div>
                              {asArray<string>(
                                turn.evaluation.improvements,
                              ).map((imp, i) => (
                                <p
                                  key={i}
                                  className="text-xs text-muted-foreground"
                                >
                                  • {imp}
                                </p>
                              ))}
                            </div>
                          </div>

                          {turn.evaluation.idealAnswer && (
                            <div className="rounded-lg border border-border bg-background/60 p-3">
                              <div className="mb-1 flex items-center justify-between">
                                <span className="text-xs font-semibold text-primary">
                                  Strong Answer Benchmark
                                </span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    navigator.clipboard?.writeText(
                                      turn.evaluation?.idealAnswer || "",
                                    );
                                    toast.success("Copied benchmark answer");
                                  }}
                                  className="text-[11px] font-medium text-muted-foreground hover:text-foreground"
                                >
                                  Copy
                                </button>
                              </div>
                              <p className="text-xs leading-relaxed text-muted-foreground">
                                {turn.evaluation.idealAnswer}
                              </p>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Active Question Card & Composer */}
          <AnimatePresence mode="wait">
            {currentQuestion ? (
              <motion.div
                key={currentQuestion}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
              >
                <Card className="border-primary/30 bg-gradient-to-b from-primary/5 via-card to-card shadow-lg">
                  <CardHeader className="border-b border-border pb-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Badge variant="default">
                        <Bot className="h-3 w-3" />
                        Question {turns.length + 1} · Adaptive
                      </Badge>
                      <button
                        type="button"
                        onClick={() => setShowStarTip((v) => !v)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
                      >
                        <Lightbulb className="h-3.5 w-3.5 text-amber-400" />
                        {showStarTip ? "Hide" : "Show"} STAR Framework Tip
                      </button>
                    </div>
                    <h2 className="pt-2 font-display text-lg font-medium leading-relaxed text-foreground sm:text-xl">
                      {currentQuestion}
                    </h2>
                    {showStarTip && (
                      <div className="mt-2 rounded-lg border border-amber-500/25 bg-amber-500/10 p-3 text-xs text-amber-200">
                        <strong>STAR Tip:</strong> Briefly outline the{" "}
                        <strong>Situation</strong>, your specific{" "}
                        <strong>Task/Architecture</strong>, the concrete{" "}
                        <strong>Action/Trade-offs</strong> you made, and measurable{" "}
                        <strong>Results</strong>.
                      </div>
                    )}
                  </CardHeader>

                  <CardContent className="pt-5">
                    <form
                      onSubmit={handleSubmit(onSubmitAnswer)}
                      className="space-y-3"
                    >
                      <Textarea
                        rows={6}
                        placeholder="Type your response here... Explain your architecture, trade-offs, and reasoning clearly. (Press Ctrl+Enter to submit)"
                        onKeyDown={(e) => {
                          if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
                            e.preventDefault();
                            handleSubmit(onSubmitAnswer)();
                          }
                        }}
                        {...register("answer")}
                      />
                      {errors.answer && (
                        <p className="text-xs font-medium text-rose-400">
                          {errors.answer.message}
                        </p>
                      )}
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-3 text-xs text-muted-foreground">
                          <span>{(watchedAnswer || "").length} characters</span>
                          <span>·</span>
                          <span>Draft auto-saved locally</span>
                          {watchedAnswer?.trim() && (
                            <button
                              type="button"
                              onClick={() => setValue("answer", "")}
                              className="font-medium text-muted-foreground underline-offset-2 hover:text-foreground hover:underline"
                            >
                              Clear
                            </button>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => setWorkspaceTab("coding")}
                          >
                            <Code2 className="h-4 w-4" />
                            Open Coding Editor
                          </Button>
                          <Button
                            type="submit"
                            loading={busy === "answer"}
                            disabled={!watchedAnswer?.trim()}
                          >
                            <Send className="h-4 w-4" />
                            Submit Answer
                          </Button>
                        </div>
                      </div>
                    </form>
                  </CardContent>
                </Card>
              </motion.div>
            ) : (
              <EmptyState
                icon={Award}
                title="Interview questions completed!"
                description="You've completed all topics in this adaptive path. Next, solve a linked coding challenge or generate your unified performance report."
                action={
                  <>
                    <Button
                      variant="secondary"
                      onClick={() => setWorkspaceTab("coding")}
                    >
                      <Code2 className="h-4 w-4" />
                      Practice Coding Challenge
                    </Button>
                    <Button loading={busy === "report"} onClick={handleGoReport}>
                      <BarChart3 className="h-4 w-4" />
                      View Final Report
                    </Button>
                  </>
                }
              />
            )}
          </AnimatePresence>
        </TabsContent>

        <TabsContent value="coding">
          <CodingWorkspace compact />
        </TabsContent>
      </Tabs>
    </div>
  );
}

