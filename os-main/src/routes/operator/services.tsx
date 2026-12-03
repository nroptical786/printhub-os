import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense } from "react";

import { AppErrorBoundary } from "@/components/shell/error-boundary";
import { OperatorHeader } from "@/components/shell/operator-shell";
import { Skeleton } from "@/components/ui/skeleton";

const GovernmentServicesContainer = lazy(() =>
  import("@/components/services/GovernmentServicesContainer").then((m) => ({
    default: m.GovernmentServicesContainer,
  })),
);

export const Route = createFileRoute("/operator/services")({
  head: () => ({
    meta: [
      { title: "Government Services Directory — SkipPrint" },
      { name: "description", content: "Direct official portals for MeeSeva, TG services, exams, pensions, and welfare." },
    ],
  }),
  component: OperatorServices,
});

function OperatorServices() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-6 md:px-8 md:pt-10 pb-16">
      <OperatorHeader
        title="Government Services Directory"
        subtitle="13 Official Categories from TGMF Useful Links with verified government portals"
      />
      <div className="mt-6">
        <AppErrorBoundary fallbackTitle="Government Services Directory couldn't load">
          <Suspense
            fallback={
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <Skeleton className="h-44 rounded-3xl" />
                <Skeleton className="h-44 rounded-3xl" />
                <Skeleton className="h-44 rounded-3xl" />
              </div>
            }
          >
            <GovernmentServicesContainer basePath="/operator/services" />
          </Suspense>
        </AppErrorBoundary>
      </div>
    </div>
  );
}

