import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BarChart3,
  Code2,
  FileText,
  History,
  LayoutDashboard,
  MessageSquare,
  Moon,
  Search,
  Settings,
  Sparkles,
  Sun,
} from "lucide-react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useUIStore } from "@/stores/useUIStore";
import { useSessionStore } from "@/stores/useSessionStore";

export function CommandPalette() {
  const navigate = useNavigate();
  const { commandOpen, setCommandOpen, theme, toggleTheme } = useUIStore();
  const { sessions, setActiveSession } = useSessionStore();
  const [query, setQuery] = useState("");

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandOpen(!commandOpen);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [commandOpen, setCommandOpen]);

  const actions = useMemo(() => {
    const base = [
      {
        id: "nav-dashboard",
        label: "Go to Dashboard",
        group: "Navigation",
        icon: LayoutDashboard,
        run: () => navigate("/"),
      },
      {
        id: "nav-resume",
        label: "Upload & Analyze Resume",
        group: "Navigation",
        icon: FileText,
        run: () => navigate("/resume"),
      },
      {
        id: "nav-interview",
        label: "Open AI Interview Session",
        group: "Navigation",
        icon: MessageSquare,
        run: () => navigate("/interview"),
      },
      {
        id: "nav-coding",
        label: "Open Coding Studio",
        group: "Navigation",
        icon: Code2,
        run: () => navigate("/coding"),
      },
      {
        id: "nav-coach",
        label: "Open AI Interview Coach Chat",
        group: "Navigation",
        icon: Sparkles,
        run: () => navigate("/coach"),
      },
      {
        id: "nav-report",
        label: "View Performance Report",
        group: "Navigation",
        icon: BarChart3,
        run: () => navigate("/report"),
      },
      {
        id: "nav-history",
        label: "Browse Session History",
        group: "Navigation",
        icon: History,
        run: () => navigate("/history"),
      },
      {
        id: "nav-settings",
        label: "Open Settings & Profile",
        group: "Navigation",
        icon: Settings,
        run: () => navigate("/settings"),
      },
      {
        id: "toggle-theme",
        label: `Switch to ${theme === "dark" ? "Light" : "Dark"} Mode`,
        group: "Preferences",
        icon: theme === "dark" ? Sun : Moon,
        run: () => toggleTheme(),
      },
    ];

    const sessionItems = Object.values(sessions)
      .slice(0, 5)
      .map((s) => ({
        id: `session-${s.sessionId}`,
        label: `Resume Session: ${s.fileName || s.sessionId.slice(0, 8)} (${s.turns.length} Q&A)`,
        group: "Recent Sessions",
        icon: MessageSquare,
        run: () => {
          setActiveSession(s.sessionId);
          navigate("/interview");
        },
      }));

    return [...base, ...sessionItems].filter((item) =>
      item.label.toLowerCase().includes(query.toLowerCase()),
    );
  }, [navigate, query, sessions, setActiveSession, theme, toggleTheme]);

  return (
    <Dialog
      open={commandOpen}
      onOpenChange={(open) => {
        setCommandOpen(open);
        if (!open) setQuery("");
      }}
    >
      <DialogContent className="max-w-lg overflow-hidden p-0">
        <div className="flex items-center border-b border-border px-3.5">
          <Search className="h-4 w-4 text-muted-foreground" />
          <Input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type a command or search sessions..."
            className="border-0 bg-transparent focus-visible:ring-0"
          />
        </div>
        <div className="max-h-72 overflow-y-auto p-2">
          {actions.length === 0 ? (
            <div className="py-8 text-center text-sm text-muted-foreground">
              No matching commands.
            </div>
          ) : (
            actions.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    item.run();
                    setCommandOpen(false);
                    setQuery("");
                  }}
                  className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm transition-colors hover:bg-secondary"
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4 text-muted-foreground" />
                    <span>{item.label}</span>
                  </span>
                  <span className="text-[11px] text-muted-foreground">
                    {item.group}
                  </span>
                </button>
              );
            })
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

