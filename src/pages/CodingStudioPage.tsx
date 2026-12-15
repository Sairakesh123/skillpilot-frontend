import { useNavigate } from "react-router-dom";
import { BarChart3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/shared/PageHeader";
import { CodingWorkspace } from "@/components/coding/CodingWorkspace";
import { useSessionStore } from "@/stores/useSessionStore";

export function CodingStudioPage() {
  const navigate = useNavigate();
  const activeSessionId = useSessionStore((s) => s.activeSessionId);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Coding Assessment"
        title="Coding Studio"
        description="Solve personalized algorithmic challenges, run sandboxed test suites, and receive AI code reviews."
        action={
          activeSessionId && (
            <Button variant="outline" onClick={() => navigate("/report")}>
              <BarChart3 className="h-4 w-4" />
              View Report
            </Button>
          )
        }
      />
      <CodingWorkspace />
    </div>
  );
}

