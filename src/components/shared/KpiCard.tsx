import React from "react";
import { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

interface KpiCardProps {
  icon: LucideIcon;
  label: string;
  value: React.ReactNode;
  hint?: string;
  trend?: string;
  accent?: "violet" | "emerald" | "sky" | "amber";
  loading?: boolean;
  className?: string;
}

const accentMap = {
  violet: "bg-violet-500/10 text-violet-400 border-violet-500/20",
  emerald: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  sky: "bg-sky-500/10 text-sky-400 border-sky-500/20",
  amber: "bg-amber-500/10 text-amber-400 border-amber-500/20",
};

export function KpiCard({
  icon: Icon,
  label,
  value,
  hint,
  trend,
  accent = "violet",
  loading = false,
  className,
}: KpiCardProps) {
  if (loading) {
    return (
      <Card className={cn("p-5", className)}>
        <Skeleton className="mb-4 h-9 w-9 rounded-lg" />
        <Skeleton className="mb-2 h-3 w-24" />
        <Skeleton className="h-7 w-16" />
      </Card>
    );
  }

  return (
    <Card
      className={cn(
        "group relative overflow-hidden transition-colors hover:border-primary/30",
        className,
      )}
    >
      <CardContent className="p-5">
        <div className="mb-3 flex items-center justify-between">
          <div
            className={cn(
              "flex h-9 w-9 items-center justify-center rounded-lg border",
              accentMap[accent],
            )}
          >
            <Icon className="h-4 w-4" />
          </div>
          {trend && (
            <span className="rounded-full bg-secondary px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
              {trend}
            </span>
          )}
        </div>
        <div className="text-xs font-medium text-muted-foreground">{label}</div>
        <div className="mt-1 font-display text-2xl font-semibold tracking-tight text-foreground tabular-nums">
          {value}
        </div>
        {hint && (
          <div className="mt-1 truncate text-xs text-muted-foreground">
            {hint}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

