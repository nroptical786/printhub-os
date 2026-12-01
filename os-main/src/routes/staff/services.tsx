import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense } from "react";
import { Landmark } from "lucide-react";

import { AppErrorBoundary } from "@/components/shell/error-boundary";
import { Skeleton } from "@/components/ui/skeleton";

const GovernmentServicesContainer = lazy(() =>
  import("@/components/services/GovernmentServicesContainer").then((m) => ({
    default: m.GovernmentServicesContainer,
  })),
);

export const Route = createFileRoute("/staff/services")({
  head: () => ({
    meta: [
      { title: "Government Services Directory — Staff Console" },
      { name: "description", content: "Access official government service portals and useful links." },
    ],
  }),
  component: StaffServicesPage,
});

function StaffServicesPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-6 md:px-8 md:pt-10 pb-16 space-y-6">
      <header className="surface-card flex flex-wrap items-center justify-between gap-4 p-6 shadow-soft">
        <div>
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-600">
            <Landmark className="size-4" /> Official Government Portals
          </div>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight md:text-3xl">
            Government Services Directory
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Direct access to official Telangana state and Central portals for citizen and business services.
          </p>
        </div>
      </header>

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
          <GovernmentServicesContainer basePath="/staff/services" />
        </Suspense>
      </AppErrorBoundary>
    </div>
  );
}

