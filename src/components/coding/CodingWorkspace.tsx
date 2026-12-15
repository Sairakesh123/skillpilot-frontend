import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  CheckCircle2,
  Code2,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Terminal,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EmptyState } from "@/components/shared/EmptyState";
import { useSessionStore } from "@/stores/useSessionStore";
import { usePreferencesStore } from "@/stores/usePreferencesStore";
import { useUIStore } from "@/stores/useUIStore";
import * as api from "@/lib/api-client";
import { starterCodeFor } from "@/lib/starter-code";
import { asArray, cn, formatLabel, pickVal } from "@/lib/utils";
import type {
  CodeTestResult,
  CodingDifficulty,
  CodingLanguage,
  SampleTestCase,
} from "@/types/api";

const MonacoEditor = lazy(() => import("@monaco-editor/react"));

const DIFFICULTIES: CodingDifficulty[] = ["Easy", "Medium", "Hard"];

export function CodingWorkspace({ compact = false }: { compact?: boolean }) {
  const navigate = useNavigate();
  const theme = useUIStore((s) => s.theme);
  const addNotification = useUIStore((s) => s.addNotification);
  const { editorFontSize, editorWordWrap } = usePreferencesStore();

  const {
    activeSessionId,
    sessions,
    selectedDifficulty,
    selectedLanguage,
    codeDrafts,
    setDifficulty,
    setLanguage,
    setChallenge,
    setExecution,
    setCodingReview,
    setCodeDraft,
  } = useSessionStore();

  const session = activeSessionId ? sessions[activeSessionId] : undefined;
  const challenge = session?.challenge;
  const execution = session?.execution;
  const codingReview = session?.codingReview;

  const challengeId = pickVal(
    challenge as Record<string, unknown> | undefined,
    ["challengeId", "id"],
    "",
  );
  const draftKey = `${activeSessionId}:${challengeId || "none"}:${selectedLanguage}`;

  const [code, setCode] = useState("");
  const [busy, setBusy] = useState<"challenge" | "execute" | "review" | "">("");
  const [activeResultTab, setActiveResultTab] = useState("tests");

  useEffect(() => {
    if (!challenge) {
      setCode("");
      return;
    }
    const savedDraft = codeDrafts[draftKey];
    if (savedDraft !== undefined) {
      setCode(savedDraft);
      return;
    }
    const serverTemplate = pickVal(
      challenge as Record<string, unknown>,
      ["starterCode", "templateCode", "codeTemplate"],
      "",
    );
    setCode(serverTemplate || starterCodeFor(challenge, selectedLanguage));
  }, [challengeId, draftKey]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleLanguageChange = (nextLang: CodingLanguage) => {
    const currentStarter = starterCodeFor(challenge, selectedLanguage);
    const serverTemplate = pickVal(
      challenge as Record<string, unknown> | undefined,
      ["starterCode", "templateCode", "codeTemplate"],
      "",
    );
    const nextDraftKey = `${activeSessionId}:${challengeId || "none"}:${nextLang}`;
    const existingNextDraft = codeDrafts[nextDraftKey];

    if (existingNextDraft !== undefined) {
      setCode(existingNextDraft);
    } else if (
      !code.trim() ||
      code === currentStarter ||
      code === serverTemplate
    ) {
      setCode(starterCodeFor(challenge, nextLang));
    }
    setLanguage(nextLang);
  };

  const handleResetCode = () => {
    if (!challenge) return;
    const starter =
      pickVal(
        challenge as Record<string, unknown>,
        ["starterCode", "templateCode", "codeTemplate"],
        "",
      ) || starterCodeFor(challenge, selectedLanguage);
    setCode(starter);
    setCodeDraft(draftKey, starter);
    toast.info("Starter template restored");
  };

  const handleGenerateChallenge = async () => {
    if (!activeSessionId) {
      toast.error("Start an interview session first to generate a linked challenge.");
      return;
    }
    setBusy("challenge");
    try {
      const res = await api.generateCodingChallenge(
        activeSessionId,
        selectedDifficulty,
      );
      setChallenge(activeSessionId, res.data);
      toast.success(`${selectedDifficulty} coding challenge ready`);
      addNotification({
        title: "Coding challenge generated",
        description:
          pickVal(
            res.data as Record<string, unknown>,
            ["title", "name"],
            "New challenge",
          ) + ` (${selectedDifficulty})`,
        type: "info",
        href: "/coding",
      });
    } catch (err) {
      toast.error(api.apiError(err, "challenge"));
    } finally {
      setBusy("");
    }
  };

  const buildPayload = () => ({
    sessionId: activeSessionId,
    challengeId,
    code,
    language: selectedLanguage.toUpperCase(),
  });

  const handleRunTests = async () => {
    if (!challenge || !activeSessionId) return;
    setBusy("execute");
    try {
      const res = await api.executeCode(buildPayload());
      setExecution(activeSessionId, res.data);
      setActiveResultTab("tests");
      const passed = res.data.passedTestCases ?? 0;
      const total = res.data.totalTestCases ?? 0;
      if (total > 0 && passed === total) {
        toast.success(`All ${total} test cases passed!`);
      } else {
        toast.info(`Test run complete: ${passed}/${total} passed`);
      }
    } catch (err) {
      toast.error(api.apiError(err, "execute"));
    } finally {
      setBusy("");
    }
  };

  const handleAiReview = async () => {
    if (!challenge || !activeSessionId) return;
    setBusy("review");
    try {
      const res = await api.submitCodeReview(buildPayload());
      setCodingReview(activeSessionId, res.data);
      setActiveResultTab("review");
      toast.success(`AI review scored ${res.data.score ?? "—"}/10`);
      addNotification({
        title: "AI Code Review completed",
        description: `Score: ${res.data.score ?? "—"}/10`,
        type: "success",
        href: "/coding",
      });
    } catch (err) {
      toast.error(api.apiError(err, "review"));
    } finally {
      setBusy("");
    }
  };

  const sampleCases = useMemo(
    () =>
      asArray<SampleTestCase>(
        pickVal(
          challenge as Record<string, unknown> | undefined,
          ["sampleTestCases", "examples", "sampleCases"],
          [],
        ),
      ),
    [challenge],
  );
  const testResults = asArray<CodeTestResult>(execution?.testResults);

  const compilationError = testResults.find((t) => {
    const error =
      t.errorMessage ||
      (t as CodeTestResult & { error?: string }).error ||
      "";

    return (
      t.testType === "COMPILATION" ||
      error.toLowerCase().includes("compilation failed")
    );
  });

  const displayResults = compilationError
    ? []
    : testResults;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "'") {
        if (!challenge || busy !== "") return;
        e.preventDefault();
        handleRunTests();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  if (!activeSessionId) {
    return (
      <EmptyState
        icon={Code2}
        title="No active interview session"
        description="Upload your resume and start an interview session to unlock tailored coding challenges and live AI code review."
        action={
          <Button onClick={() => navigate("/resume")}>
            Go to Resume Upload
          </Button>
        }
      />
    );
  }

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <Card className="p-3 sm:p-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Difficulty
            </span>
            <div className="inline-flex rounded-lg border border-border bg-secondary/60 p-1">
              {DIFFICULTIES.map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => setDifficulty(level)}
                  className={cn(
                    "rounded-md px-3 py-1 text-xs font-medium transition-colors",
                    selectedDifficulty === level
                      ? "bg-background text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Select
              value={selectedLanguage}
              onValueChange={(v) => handleLanguageChange(v as CodingLanguage)}
            >
              <SelectTrigger className="w-[120px]">
                <SelectValue placeholder="Language" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Java">Java</SelectItem>
                <SelectItem value="Python">Python</SelectItem>
              </SelectContent>
            </Select>

            {challenge && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleResetCode}
                title="Reset to starter code"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </Button>
            )}

            <Button
              size="sm"
              loading={busy === "challenge"}
              onClick={handleGenerateChallenge}
            >
              <Sparkles className="h-3.5 w-3.5" />
              {challenge ? "New Challenge" : "Generate Challenge"}
            </Button>
          </div>
        </div>
      </Card>

      {/* Split Workspace */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Problem Description Pane */}
        <Card className="lg:col-span-5">
          <CardHeader className="border-b border-border pb-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-primary">
                Problem Statement
              </span>
              {challenge?.topic && (
                <Badge variant="secondary">{formatLabel(challenge.topic)}</Badge>
              )}
            </div>
            <CardTitle className="pt-1 text-lg">
              {pickVal(
                challenge as Record<string, unknown> | undefined,
                ["title", "name"],
                "Generate a challenge to begin",
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 pt-5">
            <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
              {pickVal(
                challenge as Record<string, unknown> | undefined,
                [
                  "problemStatement",
                  "description",
                  "problemDescription",
                  "statement",
                ],
                "Choose your preferred difficulty and language above, then click Generate Challenge.",
              )}
            </p>

            {sampleCases.length > 0 && (
              <div className="space-y-2.5 pt-2">
                <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Examples
                </div>
                {sampleCases.map((sample, idx) => (
                  <div
                    key={idx}
                    className="rounded-lg border border-border bg-secondary/40 p-3 font-mono text-xs"
                  >
                    <div className="mb-1.5 font-sans text-[11px] font-semibold text-foreground">
                      Example {idx + 1}
                    </div>
                    <div className="text-muted-foreground">
                      <span className="text-foreground">Input: </span>
                      {JSON.stringify(
                        pickVal(
                          sample as Record<string, unknown>,
                          ["input", "inputs"],
                          sample,
                        ),
                      )}
                    </div>
                    <div className="mt-1 text-muted-foreground">
                      <span className="text-foreground">Output: </span>
                      {JSON.stringify(
                        pickVal(
                          sample as Record<string, unknown>,
                          ["expectedOutput", "output", "expected"],
                          "",
                        ),
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Code Editor & Output Pane */}
        <div className="space-y-4 lg:col-span-7">
          <Card className="overflow-hidden">
            <div className="flex items-center justify-between border-b border-border bg-secondary/40 px-4 py-2.5">
              <div className="flex items-center gap-2 text-xs font-medium text-foreground">
                <Terminal className="h-4 w-4 text-primary" />
                <span>Code Editor</span>
                <span className="rounded bg-background px-2 py-0.5 font-mono text-[11px] text-muted-foreground">
                  solution.{selectedLanguage === "Python" ? "py" : "java"}
                </span>
              </div>
              <span className="text-[11px] text-muted-foreground">
                {codeDrafts[draftKey] !== undefined ? "Draft saved" : "Ready"}
              </span>
            </div>

            <div className="bg-[#1e1e1e]">
              <Suspense
                fallback={
                  <div className="space-y-2 p-4">
                    <Skeleton className="h-6 w-1/3" />
                    <Skeleton className="h-64 w-full" />
                  </div>
                }
              >
                <MonacoEditor
                  height={compact ? "340px" : "420px"}
                  theme={theme === "dark" ? "vs-dark" : "light"}
                  language={selectedLanguage === "Python" ? "python" : "java"}
                  value={code}
                  onChange={(value) => {
                    const next = value ?? "";
                    setCode(next);
                    if (challenge) {
                      setCodeDraft(draftKey, next);
                    }
                  }}
                  options={{
                    fontSize: editorFontSize,
                    minimap: { enabled: false },
                    padding: { top: 14 },
                    automaticLayout: true,
                    wordWrap: editorWordWrap ? "on" : "off",
                    fontFamily: "JetBrains Mono, Consolas, monospace",
                    scrollBeyondLastLine: false,
                  }}
                />
              </Suspense>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-card px-4 py-3">
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={!challenge || busy !== ""}
                  loading={busy === "execute"}
                  onClick={handleRunTests}
                >
                  <Play className="h-3.5 w-3.5" />
                  Run Tests
                </Button>
                <Button
                  size="sm"
                  disabled={!challenge || busy !== ""}
                  loading={busy === "review"}
                  onClick={handleAiReview}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Submit for AI Review
                </Button>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                Sandboxed backend execution
              </span>
            </div>
          </Card>

          {/* Execution & AI Review Results */}
          {(execution || codingReview) && (
            <Card>
              <CardContent className="pt-5">
                <Tabs
                  value={activeResultTab}
                  onValueChange={setActiveResultTab}
                >
                  <TabsList>
                    {execution && (
                      <TabsTrigger value="tests">
                        Test Results ({execution.passedTestCases ?? 0}/
                        {execution.totalTestCases ?? 0})
                      </TabsTrigger>
                    )}
                    {codingReview && (
                      <TabsTrigger value="review">
                        AI Code Review ({codingReview.score ?? "—"}/10)
                      </TabsTrigger>
                    )}
                  </TabsList>

                  {execution && (
                    <TabsContent value="tests" className="space-y-3">
                      <div className="grid grid-cols-3 gap-2">
                        <div className="rounded-lg border border-border bg-secondary/40 p-3">
                          <div className="text-[11px] text-muted-foreground">
                            Passed
                          </div>
                          <div className="font-display text-lg font-semibold text-emerald-400">
                            {execution.passedTestCases ?? 0}
                          </div>
                        </div>
                        <div className="rounded-lg border border-border bg-secondary/40 p-3">
                          <div className="text-[11px] text-muted-foreground">
                            Failed
                          </div>
                          <div className="font-display text-lg font-semibold text-rose-400">
                            {execution.failedTestCases ?? 0}
                          </div>
                        </div>
                        <div className="rounded-lg border border-border bg-secondary/40 p-3">
                          <div className="text-[11px] text-muted-foreground">
                            Status
                          </div>
                          <div className="truncate font-display text-sm font-semibold text-foreground">
                            {formatLabel(execution.executionStatus || "Done")}
                          </div>
                        </div>
                      </div>

                      <div className="space-y-3">

                        {/* Show compilation error only once */}
                        {compilationError && (
                          <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-4">
                            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-rose-400">
                              <XCircle className="h-4 w-4" />
                              Compilation Error
                            </div>

                            <pre className="whitespace-pre-wrap break-words font-mono text-xs text-rose-300">
                              {compilationError.errorMessage ||
                                (compilationError as CodeTestResult & { error?: string }).error ||
                                "Compilation failed. Check your code syntax."}
                            </pre>
                          </div>
                        )}

                        {/* Normal test results */}
                        {!compilationError && (
                          <div className="divide-y divide-border rounded-lg border border-border">
                            {displayResults.map((t, idx) => {
                              const passed = t.status === "PASSED" || t.passed === true;

                              const testError =
                                t.errorMessage ||
                                (t as CodeTestResult & { error?: string }).error;

                              return (
                                <div key={idx} className="space-y-2 px-3.5 py-3 text-xs">
                                  <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                      {passed ? (
                                        <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                                      ) : (
                                        <XCircle className="h-4 w-4 text-rose-400" />
                                      )}

                                      <span className="font-medium">
                                        {t.testType === "RUNTIME"
                                          ? "Runtime Error"
                                          : `Test case ${t.testCaseNumber ?? idx + 1}`}
                                      </span>
                                    </div>

                                    <Badge variant={passed ? "success" : "destructive"}>
                                      {passed ? "Passed" : "Failed"}
                                    </Badge>
                                  </div>

                                  {testError && (
                                    <pre className="whitespace-pre-wrap break-words rounded-md bg-secondary/40 p-2 font-mono text-xs text-rose-400">
                                      {testError}
                                    </pre>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>

                      {execution.errorMessage && !compilationError && (
                        <pre className="overflow-x-auto rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 font-mono text-xs text-rose-300">
                          {execution.errorMessage}
                        </pre>
                      )}
                    </TabsContent>
                  )}

                  {codingReview && (
                    <TabsContent value="review" className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-muted-foreground">
                          AI Evaluation Summary
                        </span>
                        <Badge variant="default">
                          Score: {codingReview.score ?? "—"}/10
                        </Badge>
                      </div>
                      <p className="text-sm leading-relaxed text-foreground">
                        {pickVal(
                          codingReview as Record<string, unknown>,
                          ["overallFeedback", "feedback"],
                          "Review completed.",
                        )}
                      </p>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-3">
                          <div className="mb-2 text-xs font-semibold text-emerald-400">
                            Strengths
                          </div>
                          <ul className="space-y-1.5 text-xs text-muted-foreground">
                            {asArray<string>(codingReview.strengths).length ? (
                              asArray<string>(codingReview.strengths).map(
                                (item, i) => <li key={i}>• {item}</li>,
                              )
                            ) : (
                              <li>No specific highlights returned.</li>
                            )}
                          </ul>
                        </div>
                        <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-3">
                          <div className="mb-2 text-xs font-semibold text-amber-400">
                            Improvements
                          </div>
                          <ul className="space-y-1.5 text-xs text-muted-foreground">
                            {asArray<string>(codingReview.improvements).length ? (
                              asArray<string>(codingReview.improvements).map(
                                (item, i) => <li key={i}>• {item}</li>,
                              )
                            ) : (
                              <li>No improvements flagged.</li>
                            )}
                          </ul>
                        </div>
                      </div>
                    </TabsContent>
                  )}
                </Tabs>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
