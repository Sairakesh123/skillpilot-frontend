import { lazy, Suspense, useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import { Toaster } from "sonner";
import { AppShell } from "@/components/layout/AppShell";
import { ErrorBoundary } from "@/components/shared/ErrorBoundary";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuthStore } from "@/stores/useAuthStore";
import { useSessionStore } from "@/stores/useSessionStore";
import { useUIStore } from "@/stores/useUIStore";

const DashboardPage = lazy(() =>
  import("@/pages/DashboardPage").then((m) => ({ default: m.DashboardPage })),
);
const ResumeUploadPage = lazy(() =>
  import("@/pages/ResumeUploadPage").then((m) => ({
    default: m.ResumeUploadPage,
  })),
);
const InterviewSessionPage = lazy(() =>
  import("@/pages/InterviewSessionPage").then((m) => ({
    default: m.InterviewSessionPage,
  })),
);
const CodingStudioPage = lazy(() =>
  import("@/pages/CodingStudioPage").then((m) => ({
    default: m.CodingStudioPage,
  })),
);
const ReportPage = lazy(() =>
  import("@/pages/ReportPage").then((m) => ({ default: m.ReportPage })),
);
const HistoryPage = lazy(() =>
  import("@/pages/HistoryPage").then((m) => ({ default: m.HistoryPage })),
);
const SettingsPage = lazy(() =>
  import("@/pages/SettingsPage").then((m) => ({ default: m.SettingsPage })),
);
const CoachChatPage = lazy(() =>
  import("@/pages/CoachChatPage").then((m) => ({ default: m.CoachChatPage })),
);

function PageFallback() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-8 w-64" />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, idx) => (
          <Skeleton key={idx} className="h-32 w-full rounded-xl" />
        ))}
      </div>
      <Skeleton className="h-72 w-full rounded-xl" />
    </div>
  );
}

export function App() {
  const hydrateAuth = useAuthStore((s) => s.hydrateAuth);
  const theme = useUIStore((s) => s.theme);
  const { activeSessionId, setActiveSession } = useSessionStore();

  useEffect(() => {
    hydrateAuth();
  }, [hydrateAuth]);

  // Sync legacy localStorage key if present without overwriting existing store
  useEffect(() => {
    const legacy = localStorage.getItem("skillpilot_session");
    if (legacy && !activeSessionId) {
      setActiveSession(legacy);
    }
  }, [activeSessionId, setActiveSession]);

  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <AppShell>
          <ErrorBoundary>
            <Suspense fallback={<PageFallback />}>
              <Routes>
                <Route path="/" element={<DashboardPage />} />
                <Route path="/resume" element={<ResumeUploadPage />} />
                <Route path="/interview" element={<InterviewSessionPage />} />
                <Route path="/coding" element={<CodingStudioPage />} />
                <Route path="/coach" element={<CoachChatPage />} />
                <Route path="/report" element={<ReportPage />} />
                <Route path="/history" element={<HistoryPage />} />
                <Route path="/settings" element={<SettingsPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </ErrorBoundary>
        </AppShell>
      </BrowserRouter>
      <Toaster
        theme={theme}
        position="bottom-right"
        richColors
        closeButton
      />
    </MotionConfig>
  );
}

export default App;

