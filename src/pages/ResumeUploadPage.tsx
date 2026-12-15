import React, { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  FileCheck2,
  FileText,
  Layers,
  MessageSquare,
  ShieldCheck,
  Sparkles,
  UploadCloud,
  X,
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
import { Progress } from "@/components/ui/progress";
import { PageHeader } from "@/components/shared/PageHeader";
import { useSessionStore } from "@/stores/useSessionStore";
import { useFileBuffer } from "@/stores/useFileBuffer";
import { useUIStore } from "@/stores/useUIStore";
import * as api from "@/lib/api-client";
import { asArray, cn, formatLabel, pickVal } from "@/lib/utils";
import type { ResumeProject } from "@/types/api";

const resumeSchema = z.object({
  file: z
    .custom<File>((v) => v instanceof File, "Please select a resume file.")
    .refine(
      (f) => /\.(pdf|docx)$/i.test(f.name),
      "Only PDF or DOCX files are supported.",
    )
    .refine(
      (f) => f.size <= 15 * 1024 * 1024,
      "File size must be under 15 MB.",
    ),
});

type ResumeFormValues = z.infer<typeof resumeSchema>;

export function ResumeUploadPage() {
  const navigate = useNavigate();
  const { file, setFile } = useFileBuffer();
  const {
    lastResumeAnalysis,
    lastResumeFileName,
    setLastResume,
    startNewSession,
  } = useSessionStore();
  const addNotification = useUIStore((s) => s.addNotification);

  const [dragging, setDragging] = useState(false);
  const [uploadPct, setUploadPct] = useState(0);
  const [busy, setBusy] = useState<"analyze" | "start" | "">("");
  const startLock = useRef(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const {
    setValue,
    handleSubmit,
    formState: { errors },
    clearErrors,
  } = useForm<ResumeFormValues>({
    resolver: zodResolver(resumeSchema),
  });

  const handleFilePick = (picked?: File | null) => {
    if (!picked) return;
    if (!/\.(pdf|docx)$/i.test(picked.name)) {
      toast.error("Choose a PDF or DOCX resume.");
      return;
    }
    setFile(picked);
    setValue("file", picked, { shouldValidate: true });
    clearErrors("file");
    setUploadPct(0);
    toast.success(`${picked.name} ready for analysis`);
  };

  const onDrop = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragging(false);
    const droppedFile = e.dataTransfer.files?.[0];
    handleFilePick(droppedFile);
  };

  const runAnalyze = async () => {
    if (!file) {
      toast.error("Upload a resume first.");
      return;
    }
    setBusy("analyze");
    setUploadPct(10);
    try {
      const res = await api.analyzeResume(file, (evt) => {
        if (evt.total) {
          setUploadPct(Math.min(92, Math.round((evt.loaded / evt.total) * 90)));
        }
      });
      setUploadPct(100);
      setLastResume(file.name, res.data);
      toast.success("Resume intelligence extracted");
      addNotification({
        title: "Resume analysis complete",
        description: `Mapped skills from ${file.name}`,
        type: "success",
        href: "/resume",
      });
    } catch (err) {
      setUploadPct(0);
      toast.error(api.apiError(err, "analyze"));
    } finally {
      setBusy("");
    }
  };

  const runStartInterview = async () => {
    if (!file) {
      toast.error("Select your resume file first to start an interview.");
      return;
    }
    if (startLock.current || busy) return;
    startLock.current = true;
    setBusy("start");
    setUploadPct(15);

    try {
      const res = await api.startInterview(file, (evt) => {
        if (evt.total) {
          setUploadPct(Math.min(92, Math.round((evt.loaded / evt.total) * 90)));
        }
      });
      const data = res.data;
      const newSessionId = data.sessionId || data.session_id || "";
      const firstQuestion = data.question || data.firstQuestion || "";

      if (!newSessionId || !firstQuestion) {
        throw new Error("Server did not return a session and opening question.");
      }

      setUploadPct(100);
      startNewSession({
        sessionId: newSessionId,
        firstQuestion,
        topic: data.topic || data.category,
        fileName: file.name,
        analysis: lastResumeAnalysis,
      });

      toast.success("AI interview session initialized");
      addNotification({
        title: "New interview started",
        description: `Session initialized using ${file.name}`,
        type: "info",
        href: "/interview",
      });
      navigate("/interview");
    } catch (err) {
      setUploadPct(0);
      toast.error(api.apiError(err, "start"));
    } finally {
      startLock.current = false;
      setBusy("");
    }
  };

  const skills = asArray<string>(
    pickVal(
      lastResumeAnalysis as Record<string, unknown> | null,
      ["technicalSkills", "skills"],
      [],
    ),
  );
  const projects = asArray<ResumeProject | string>(lastResumeAnalysis?.projects);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Resume Intelligence"
        title="Resume Upload & Skill Mapping"
        description="Drop your resume to extract technical skills, project depth, and launch an adaptive interview tailored to your background."
      />

      {/* Hero Section */}
      <Card className="relative overflow-hidden border-primary/25 bg-gradient-to-br from-violet-950/50 via-card to-indigo-950/30">
        <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-violet-500/15 blur-3xl" />
        <CardContent className="relative flex flex-col gap-6 p-6 sm:p-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl space-y-3">
            <Badge variant="default" className="w-fit">
              <Sparkles className="h-3 w-3" />
              Context-Aware AI Parsing
            </Badge>
            <h2 className="font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Turn your resume into a precision interview simulation.
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              SkillPilot analyzes your projects, architecture choices, and
              technical stack to generate realistic recruiter and engineering
              panel questions—never generic trivia.
            </p>
          </div>
          <div className="grid shrink-0 grid-cols-2 gap-3 sm:grid-cols-3 lg:w-auto">
            {[
              { icon: Layers, label: "Skill Extraction" },
              { icon: Briefcase, label: "Project Deep-Dives" },
              { icon: ShieldCheck, label: "Private Session" },
            ].map((item) => (
              <div
                key={item.label}
                className="flex flex-col items-start gap-2 rounded-xl border border-border/80 bg-background/50 p-3.5 backdrop-blur-sm"
              >
                <item.icon className="h-4 w-4 text-primary" />
                <span className="text-xs font-medium text-foreground">
                  {item.label}
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Drag & Drop + Explainer */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle>Upload Resume</CardTitle>
            <CardDescription>
              Supports PDF and DOCX documents up to 15 MB.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <form onSubmit={handleSubmit(runAnalyze)} className="space-y-4">
              <label
                onDragEnter={(e) => {
                  e.preventDefault();
                  setDragging(true);
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={(e) => {
                  e.preventDefault();
                  setDragging(false);
                }}
                onDrop={onDrop}
                className={cn(
                  "flex min-h-[210px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 text-center transition-all",
                  dragging
                    ? "border-primary bg-primary/10"
                    : file
                      ? "border-emerald-500/50 bg-emerald-500/5"
                      : "border-border bg-secondary/25 hover:border-primary/60 hover:bg-secondary/50",
                )}
              >
                <input
                  ref={inputRef}
                  type="file"
                  accept=".pdf,.docx"
                  className="hidden"
                  onChange={(e) => handleFilePick(e.target.files?.[0])}
                />

                <div
                  className={cn(
                    "mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border",
                    file
                      ? "border-emerald-500/30 bg-emerald-500/15 text-emerald-400"
                      : "border-primary/25 bg-primary/10 text-primary",
                  )}
                >
                  {file ? (
                    <FileCheck2 className="h-6 w-6" />
                  ) : (
                    <UploadCloud className="h-6 w-6" />
                  )}
                </div>

                {file ? (
                  <div className="space-y-1">
                    <div className="flex items-center justify-center gap-2">
                      <span className="text-sm font-semibold text-foreground">
                        {file.name}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          setFile(null);
                          setUploadPct(0);
                          if (inputRef.current) inputRef.current.value = "";
                        }}
                        className="rounded-full p-1 text-muted-foreground hover:bg-secondary hover:text-foreground"
                        aria-label="Remove file"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {(file.size / 1024).toFixed(1)} KB · Ready for AI analysis
                    </p>
                  </div>
                ) : (
                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-foreground">
                      Drag &amp; drop your resume here, or click to browse
                    </p>
                    <p className="text-xs text-muted-foreground">
                      PDF or DOCX · Max 15 MB
                    </p>
                  </div>
                )}
              </label>

              {errors.file && (
                <p className="text-xs font-medium text-rose-400">
                  {errors.file.message}
                </p>
              )}

              {/* Upload / Processing Progress */}
              {(busy !== "" || uploadPct > 0) && (
                <div className="space-y-2 rounded-xl border border-border bg-secondary/40 p-3.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-foreground">
                      {busy === "analyze"
                        ? "Extracting skills and project context..."
                        : busy === "start"
                          ? "Initializing adaptive AI interviewer..."
                          : "Upload complete"}
                    </span>
                    <span className="font-mono text-muted-foreground">
                      {uploadPct}%
                    </span>
                  </div>
                  <Progress value={uploadPct} />
                </div>
              )}

              <div className="flex flex-col gap-2.5 sm:flex-row">
                <Button
                  type="submit"
                  variant="secondary"
                  disabled={!file || busy !== ""}
                  loading={busy === "analyze"}
                  className="sm:flex-1"
                >
                  <Sparkles className="h-4 w-4" />
                  Analyze Resume
                </Button>
                <Button
                  type="button"
                  disabled={!file || busy !== ""}
                  loading={busy === "start"}
                  onClick={runStartInterview}
                  className="sm:flex-1"
                >
                  <MessageSquare className="h-4 w-4" />
                  Start AI Interview
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Intelligence Guide Card */}
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>What SkillPilot Evaluates</CardTitle>
            <CardDescription>
              How your uploaded profile shapes the assessment.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {[
              {
                title: "Technical Stack Calibration",
                desc: "Identifies languages, frameworks, databases, and cloud primitives to target relevant depth.",
              },
              {
                title: "Project Architecture Probes",
                desc: "Generates follow-up questions around scale, trade-offs, and ownership from your listed projects.",
              },
              {
                title: "Matched Coding Challenges",
                desc: "Links your session to algorithmic challenges in Java or Python with automated verification.",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="flex items-start gap-3 rounded-xl border border-border bg-secondary/25 p-3.5"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <div>
                  <div className="text-sm font-medium text-foreground">
                    {item.title}
                  </div>
                  <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Modern Success State (Analyzed Resume Insights) */}
      {lastResumeAnalysis && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
        >
          <Card className="border-emerald-500/30 bg-gradient-to-br from-emerald-500/5 via-card to-card">
            <CardHeader className="flex flex-col gap-3 border-b border-border sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Badge variant="success">
                    <CheckCircle2 className="h-3 w-3" />
                    Analysis Ready
                  </Badge>
                  {lastResumeFileName && (
                    <span className="text-xs text-muted-foreground">
                      {lastResumeFileName}
                    </span>
                  )}
                </div>
                <CardTitle className="text-lg">
                  Extracted Candidate Profile
                </CardTitle>
              </div>
              <Button
                disabled={!file || busy !== ""}
                loading={busy === "start"}
                onClick={runStartInterview}
              >
                Continue to Interview
                <ArrowRight className="h-4 w-4" />
              </Button>
            </CardHeader>

            <CardContent className="space-y-6 pt-6">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-border bg-secondary/35 p-4">
                  <div className="text-xs text-muted-foreground">
                    Experience Level
                  </div>
                  <div className="mt-1 font-display text-lg font-semibold text-foreground">
                    {formatLabel(
                      pickVal(
                        lastResumeAnalysis as Record<string, unknown>,
                        ["experienceLevel"],
                        "Not specified",
                      ),
                    )}
                  </div>
                </div>
                <div className="rounded-xl border border-border bg-secondary/35 p-4">
                  <div className="text-xs text-muted-foreground">
                    Projects Detected
                  </div>
                  <div className="mt-1 font-display text-lg font-semibold text-foreground">
                    {projects.length}
                  </div>
                </div>
                <div className="rounded-xl border border-border bg-secondary/35 p-4">
                  <div className="text-xs text-muted-foreground">
                    Technical Skills
                  </div>
                  <div className="mt-1 font-display text-lg font-semibold text-foreground">
                    {skills.length}
                  </div>
                </div>
              </div>

              {skills.length > 0 && (
                <div className="space-y-2.5">
                  <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Detected Skill Badges
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {skills.map((skill, idx) => (
                      <Badge key={idx} variant="default" className="px-3 py-1">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {projects.length > 0 && (
                <div className="space-y-2.5">
                  <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Identified Projects
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {projects.slice(0, 4).map((proj, idx) => {
                      const title =
                        typeof proj === "string"
                          ? proj
                          : proj.name || proj.title || `Project ${idx + 1}`;
                      const desc =
                        typeof proj === "string"
                          ? ""
                          : proj.description || proj.summary || "";
                      return (
                        <div
                          key={idx}
                          className="rounded-xl border border-border bg-background/60 p-3.5"
                        >
                          <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                            <FileText className="h-4 w-4 text-primary" />
                            <span className="truncate">{title}</span>
                          </div>
                          {desc && (
                            <p className="mt-1.5 line-clamp-2 text-xs text-muted-foreground">
                              {desc}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  );
}

