import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense } from "react";

import { AdminHeader } from "@/components/shell/admin-shell";
import { AppErrorBoundary } from "@/components/shell/error-boundary";
import { Skeleton } from "@/components/ui/skeleton";

const ShopToolsContainer = lazy(() =>
  import("@/components/tools/ShopToolsContainer").then((m) => ({
    default: m.ShopToolsContainer,
  })),
);

export const Route = createFileRoute("/admin/tools")({
  head: () => ({
    meta: [
      { title: "Global Shop Tools — Master Admin — SkipPrint" },
      { name: "description", content: "Master Admin access to the complete Shop Tools ecosystem." },
    ],
  }),
  component: AdminToolsPage,
});

function AdminToolsPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-6 md:px-8 md:pt-10 pb-16">
      <AdminHeader
        title="Global Shop Tools"
        subtitle="Platform-wide access to all PDF, Photo, PVC ID, Design, and Counter tools"
      />
      <div className="mt-6">
        <AppErrorBoundary fallbackTitle="Global Shop Tools couldn't load">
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
    </div>
  );
}
