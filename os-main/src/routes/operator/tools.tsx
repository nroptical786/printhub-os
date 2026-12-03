import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense } from "react";

import { AppErrorBoundary } from "@/components/shell/error-boundary";
import { OperatorHeader } from "@/components/shell/operator-shell";
import { Skeleton } from "@/components/ui/skeleton";

const ShopToolsContainer = lazy(() =>
  import("@/components/tools/ShopToolsContainer").then((m) => ({
    default: m.ShopToolsContainer,
  })),
);

export const Route = createFileRoute("/operator/tools")({
  head: () => ({
    meta: [
      { title: "Shop Tools Suite — SkipPrint" },
      { name: "description", content: "PDF, Passport Photo, PVC ID, Resume & Counter tools." },
    ],
  }),
  component: OperatorTools,
});

function OperatorTools() {
  return (
        <div className="mx-auto w-full max-w-6xl px-4 pt-6 md:px-8 md:pt-10 pb-16">
          <OperatorHeader
            title="Shop Tools Suite"
            subtitle="Complete tools ecosystem for printing, document editing, and counter services"
          />
          <div className="mt-6">
            <AppErrorBoundary fallbackTitle="Shop Tools couldn't load">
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
    </div >
  );
}
