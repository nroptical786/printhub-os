import { useMemo, type ReactNode } from "react";

import { DEMO_ACCOUNTS } from "@/demo/seed";
import { useDemo } from "@/demo/store";
import type { AppRole } from "@/demo/types";

export type { AppRole };
export { DEMO_ACCOUNTS };

export function AuthProvider({ children }: { children: ReactNode }) {
  return <>{children}</>;
}

export function useAuth() {
  const { session, hydrated, login, loginAsDemoRole, logout, hasRole, hasPermission } = useDemo();

  const roles = useMemo<AppRole[]>(() => (session ? [session.role] : []), [session]);

        return {
          session: session ? { user: { id: session.id, email: session.email } } : null,
          user: session ? { id: session.id, email: session.email } : null,
          demoUser: session,
          roles,
          loading: !hydrated,
          hasRole,
          hasPermission,
    signInWithEmail: async (email: string, password: string) => login(email, password),
      signInAsDemo: async (role: "admin" | "operator" | "staff") => loginAsDemoRole(role),
        signOut: async () => logout(),
  };
}
