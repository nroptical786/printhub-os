import { Link } from "@tanstack/react-router";
import { Lock, ShieldAlert } from "lucide-react";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth, type AppRole } from "@/lib/auth";

  export function RequireRole({
    role,
    requiredPermission,
    children,
  }: {
    role: AppRole;
    requiredPermission?: string;
    children: ReactNode;
  }) {
    const { loading, user, roles, hasRole, hasPermission } = useAuth();

          if (loading) {
    return (
          <div className="mx-auto max-w-5xl space-y-4 px-4 py-10 md:px-8">
            <Skeleton className="h-10 w-64 rounded-2xl" />
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <Skeleton className="h-28 rounded-3xl" />
              <Skeleton className="h-28 rounded-3xl" />
              <Skeleton className="h-28 rounded-3xl" />
              <Skeleton className="h-28 rounded-3xl" />
            </div>
            <Skeleton className="h-64 w-full rounded-4xl" />
          </div>
          );
  }

          if (!user) {
    const roleLabels: Record<AppRole, string> = {
            admin: "Master Admin sign in required",
          operator: "Shop Admin sign in required",
          staff: "Staff sign in required",
          customer: "Sign in required",
    };
          return (
          <Gate
            title={roleLabels[role] || "Sign in required"}
            body="Sign in with one of the demo accounts on the unified login portal to access this dashboard."
            action={
              <Button asChild variant="hero" size="lg">
                <Link to="/auth">Go to Sign In</Link>
              </Button>
            }
          />
          );
  }

            if (!hasRole(role)) {
    return (
          <Gate
            title="Access restricted"
                  body={`This area requires the "${role}" role. You are currently signed in as "${roles[0] ?? "guest"}".`}
                  action={
                    <div className="flex flex-wrap justify-center gap-2">
                      {hasRole("admin") && (
                        <Button asChild variant="hero" size="lg">
                          <Link to="/admin">Master Admin Dashboard</Link>
                        </Button>
            )}
                          {hasRole("operator") && (
                            <Button asChild variant="hero" size="lg">
                              <Link to="/operator">Shop Admin Dashboard</Link>
                            </Button>
            )}
                      {hasRole("staff") && (
                        <Button asChild variant="hero" size="lg">
                          <Link to="/staff">Staff Dashboard</Link>
                        </Button>
                      )}
                      <Button asChild variant="glass" size="lg">
                        <Link to="/">Customer Home</Link>
                      </Button>
                    </div>
        }
      />
                  );
  }

  if (requiredPermission && !hasPermission(requiredPermission)) {
    return (
                        <div className="flex min-h-[60vh] items-center justify-center px-4">
                          <div className="surface-card max-w-md rounded-4xl p-8 text-center shadow-float">
                            <span className="mx-auto inline-flex size-12 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-600">
                              <Lock className="size-6" />
                            </span>
                            <h2 className="mt-4 text-xl font-bold text-foreground">Tool Permission Disabled</h2>
                            <p className="mt-2 text-sm text-muted-foreground">
                              Access to this tool has been disabled by your Shop Admin. Contact your shop manager to enable it.
                            </p>
                            <div className="mt-6 flex justify-center">
                              <Button asChild variant="glass">
                                <Link to="/staff">Back to Staff Dashboard</Link>
                              </Button>
                            </div>
                          </div>
                        </div>
                        );
  }

                        return <>{children}</>;
}

                        function Gate({title, body, action}: {title: string; body: string; action: ReactNode }) {
  return (
                        <div className="flex min-h-[70vh] items-center justify-center px-4">
                          <div className="surface-card w-full max-w-md px-6 py-10 text-center shadow-float">
                            <span className="mx-auto inline-flex size-12 items-center justify-center rounded-2xl bg-primary-soft text-primary">
                              <ShieldAlert className="size-6" />
                            </span>
                            <h1 className="mt-4 text-xl font-extrabold text-foreground">{title}</h1>
                            <p className="mt-2 text-sm text-muted-foreground">{body}</p>
                            <div className="mt-6 flex justify-center">{action}</div>
                          </div>
                        </div>
                        );
}
