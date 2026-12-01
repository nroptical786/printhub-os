import { Component, type ErrorInfo, type ReactNode } from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";

interface Props {
  children: ReactNode;
  fallbackTitle?: string;
}

interface State {
  hasError: boolean;
  message: string;
}

export class AppErrorBoundary extends Component<Props, State> {
  override state: State = { hasError: false, message: "" };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || "Unexpected rendering error" };
  }

  override componentDidCatch(error: Error, info: ErrorInfo) {
      console.error("AppErrorBoundary caught:", error, info);
    }

  override render() {
        if (this.state.hasError) {
          return (
            <div className="flex min-h-[45vh] items-center justify-center px-4 py-10">
              <div className="surface-card w-full max-w-md p-6 text-center shadow-float">
                <span className="mx-auto inline-flex size-12 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
                  <AlertTriangle className="size-6" />
                </span>
                <h2 className="mt-4 text-lg font-extrabold text-foreground">
                  {this.props.fallbackTitle ?? "Something didn't load"}
                </h2>
                <p className="mt-1.5 text-xs text-muted-foreground">{this.state.message}</p>
                <div className="mt-5 flex justify-center gap-2">
                  <Button
                    variant="hero"
                    size="sm"
                    onClick={() => this.setState({ hasError: false, message: "" })}
                    className="gap-1.5"
                  >
                    <RotateCcw className="size-3.5" /> Try again
                  </Button>
                </div>
              </div>
            </div>
          );
        }
        return this.props.children;
      }
    }
