import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { BarChart3, History, Search } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/shared/EmptyState";
import { PageHeader } from "@/components/shared/PageHeader";
import { useSessionStore } from "@/stores/useSessionStore";
import * as api from "@/lib/api-client";
import type { SessionHistoryItem } from "@/types/api";
import { cn, formatRelativeTime } from "@/lib/utils";

export function HistoryPage() {
  const navigate = useNavigate();
  const { activeSessionId, setActiveSession } = useSessionStore();
  const [items, setItems] = useState<SessionHistoryItem[]>([]);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "active" | "completed">("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    api.fetchSessionHistory()
      .then((response) => { if (!cancelled) setItems(response.data || []); })
      .catch((error) => { if (!cancelled) toast.error(api.apiError(error, "general")); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  const filtered = useMemo(() => items.filter((item) => {
    if (filter === "completed" && !item.completed) return false;
    if (filter === "active" && item.completed) return false;
    return `${item.sessionId} ${item.currentTopic}`.toLowerCase().includes(query.toLowerCase());
  }), [items, query, filter]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Session Archive"
        title="Interview & Assessment History"
        description="Your sessions are loaded from the SkillPilot backend and linked to your signed-in account."
        action={<Button onClick={() => navigate("/resume")}>New Assessment</Button>}
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative max-w-sm flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Filter by session ID or topic..." className="pl-9" />
        </div>
        <div className="inline-flex rounded-lg border border-border bg-secondary/50 p-1">
          {(["all", "active", "completed"] as const).map((tab) => (
            <button key={tab} type="button" onClick={() => setFilter(tab)} className={cn("rounded-md px-3 py-1 text-xs font-medium capitalize transition-colors", filter === tab ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground")}>
              {tab}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <Card><CardContent className="p-6 text-sm text-muted-foreground">Loading your saved sessions…</CardContent></Card>
      ) : filtered.length === 0 ? (
        <EmptyState icon={History} title="No saved sessions yet" description="Complete an interview and your account-linked sessions will appear here." action={<Button onClick={() => navigate("/resume")}>Upload Resume</Button>} />
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => (
            <Card key={item.sessionId} className={cn("transition-colors hover:border-primary/40", item.sessionId === activeSessionId && "border-primary/40")}>
              <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="truncate font-display text-sm font-semibold text-foreground">{item.currentTopic || "Resume-based interview"}</span>
                    <Badge variant={item.completed ? "success" : "default"}>{item.completed ? "completed" : "in progress"}</Badge>
                    {item.sessionId === activeSessionId && <Badge variant="outline">Current</Badge>}
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                    <span>{item.totalInterviewQuestions} evaluated answers</span>
                    <span>·</span>
                    <span>{formatRelativeTime(item.updatedAt)}</span>
                    <span>·</span>
                    <span className="font-medium text-foreground">Average: {Number(item.interviewAverageScore || 0).toFixed(1)}/10</span>
                  </div>
                  <p className="truncate text-[11px] text-muted-foreground">Session ID: {item.sessionId}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Button size="sm" variant="secondary" onClick={() => { setActiveSession(item.sessionId); navigate("/report"); }}>
                    <BarChart3 className="h-3.5 w-3.5" /> View Report
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
