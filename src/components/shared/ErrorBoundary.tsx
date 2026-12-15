import React from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: "" };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || "An unexpected UI error occurred.",
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-[60vh] items-center justify-center p-6">
          <Card className="max-w-md border-rose-500/30">
            <CardContent className="space-y-4 p-6 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-400">
                <AlertTriangle className="h-6 w-6" />
              </div>
              <div className="space-y-1">
                <h2 className="font-display text-lg font-semibold text-foreground">
                  Something went wrong
                </h2>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  {this.state.message}
                </p>
              </div>
              <div className="flex justify-center gap-2">
                <Button
                  variant="secondary"
                  onClick={() => {
                    this.setState({ hasError: false, message: "" });
                    window.location.href = "/";
                  }}
                >
                  Return to Dashboard
                </Button>
                <Button onClick={() => window.location.reload()}>
                  <RotateCcw className="h-4 w-4" />
                  Reload App
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      );
    }

    return this.props.children;
  }
}

