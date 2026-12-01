import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense } from "react";
import { ShieldCheck } from "lucide-react";

import { AppErrorBoundary } from "@/components/shell/error-boundary";
import { Skeleton } from "@/components/ui/skeleton";

const ShopToolsContainer = lazy(() =>
  import("@/components/tools/ShopToolsContainer").then((m) => ({
    default: m.ShopToolsContainer,
  })),
);

export const Route = createFileRoute("/staff/tools")({
  head: () => ({
    meta: [
      { title: "Authorized Shop Tools — Staff Console" },
      { name: "description", content: "Access authorized shop tools granted by your Shop Admin." },
    ],
  }),
  component: StaffToolsPage,
});

function StaffToolsPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-6 md:px-8 md:pt-10 pb-16 space-y-6">
        <header className="surface-card flex flex-wrap items-center justify-between gap-4 p-6 shadow-soft">
          <div>
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary">
                <ShieldCheck className="size-4" /> Staff Authorized Tools
              </div>
                <h1 className="mt-1 text-2xl font-extrabold tracking-tight md:text-3xl">
                  Shop Tools Workspace
                </h1>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Only tools enabled by your Shop Admin are available here.
                  </p>
                </div>
        </header>

        <AppErrorBoundary fallbackTitle="Tool workspace couldn't load">
          <Suspense
            fallback={
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <Skeleton className="h-44 rounded-3xl" />
                <Skeleton className="h-44 rounded-3xl" />
                <Skeleton className="h-44 rounded-3xl" />
              </div>
            }
          >
            <ShopToolsContainer />
          </Suspense>
        </AppErrorBoundary>
      </div>
      );
}
