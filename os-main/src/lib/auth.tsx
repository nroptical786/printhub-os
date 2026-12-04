import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { apiFetch, getStoredTokens, IS_DEMO_LOGIN_ENABLED, setStoredTokens } from "@/lib/api";
import { DEMO_ACCOUNTS } from "@/demo/seed";
import type { AppRole } from "@/demo/types";

export type { AppRole };
export { DEMO_ACCOUNTS };

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: AppRole | "customer";
  shopId: string | null;
  shopName?: string;
  permissions: string[];
}

interface AuthContextValue {
  session: { user: { id: string; email: string } } | null;
  user: { id: string; email: string } | null;
  demoUser: AuthUser | null;
  roles: Array<AppRole | "customer">;
  loading: boolean;
  hasRole: (role: AppRole) => boolean;
  hasPermission: (permKey: string) => boolean;
  signInWithEmail: (
    email: string,
    password: string,
  ) => Promise<{ ok: true; account: AuthUser } | { ok: false; error: string }>;
  registerAccount: (payload: {
    name: string;
    email: string;
    password: string;
    role: "customer" | "operator";
    shopName?: string;
    city?: string;
    area?: string;
  }) => Promise<{ ok: true; account: AuthUser } | { ok: false; error: string }>;
  signInAsDemo: (role: "admin" | "operator" | "staff") => Promise<AuthUser | null>;
  signOut: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    const { accessToken, refreshToken } = getStoredTokens();
    if (!accessToken && !refreshToken) {
      setAuthUser(null);
      setLoading(false);
      return;
    }
    const res = await apiFetch<{
      ok: boolean;
      user?: {
        sub?: string;
        id?: string;
        email: string;
        name: string;
        role: AppRole | "customer";
        shopId: string | null;
        permissions?: string[];
      };
    }>("/api/auth/me");
    if (res.ok && res.data.user) {
      const u = res.data.user;
      setAuthUser({
        id: u.id || u.sub || "",
        email: u.email,
        name: u.name,
        role: u.role,
        shopId: u.shopId ?? null,
        permissions: u.permissions ?? [],
      });
    } else {
      setStoredTokens(null, null);
      setAuthUser(null);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    void refreshUser();
  }, [refreshUser]);

  const signInWithEmail = useCallback(async (email: string, password: string) => {
    const res = await apiFetch<{
      ok: boolean;
      accessToken?: string;
      refreshToken?: string;
      user?: AuthUser;
      error?: string;
    }>("/api/auth/login", {
      method: "POST",
      skipAuth: true,
      body: JSON.stringify({ email, password }),
    });
    if (!res.ok || !res.data.ok || !res.data.user || !res.data.accessToken) {
      return { ok: false as const, error: res.data.error || "Invalid email or password" };
    }
    setStoredTokens(res.data.accessToken, res.data.refreshToken ?? null);
    setAuthUser(res.data.user);
    return { ok: true as const, account: res.data.user };
  }, []);

  const registerAccount = useCallback(
    async (payload: {
      name: string;
      email: string;
      password: string;
      role: "customer" | "operator";
      shopName?: string;
      city?: string;
      area?: string;
    }) => {
      const res = await apiFetch<{
        ok: boolean;
        accessToken?: string;
        refreshToken?: string;
        user?: AuthUser;
        error?: string;
      }>("/api/auth/register", {
        method: "POST",
        skipAuth: true,
        body: JSON.stringify(payload),
      });
      if (!res.ok || !res.data.ok || !res.data.user || !res.data.accessToken) {
        return { ok: false as const, error: res.data.error || "Registration failed" };
      }
      setStoredTokens(res.data.accessToken, res.data.refreshToken ?? null);
      setAuthUser(res.data.user);
      return { ok: true as const, account: res.data.user };
    },
    [],
  );

  const signInAsDemo = useCallback(async (role: "admin" | "operator" | "staff") => {
    if (!IS_DEMO_LOGIN_ENABLED) return null;
    const acct = DEMO_ACCOUNTS[role];
    const u: AuthUser = {
      id: acct.id,
      email: acct.email,
      name: acct.name,
      role: acct.role,
      shopId: acct.shopId ?? null,
      shopName: acct.shopName,
      permissions:
        acct.role === "staff"
          ? ["pdf_tools", "photo_studio", "pvc_id", "quick_services", "print_queue"]
          : ["pdf_tools", "photo_studio", "pvc_id", "design_studio", "image_tools", "quick_services", "print_queue"],
    };
    setAuthUser(u);
    return u;
  }, []);

  const signOut = useCallback(async () => {
    const { refreshToken } = getStoredTokens();
    if (refreshToken) {
      await apiFetch("/api/auth/logout", {
        method: "POST",
        skipAuth: true,
        body: JSON.stringify({ refreshToken }),
      }).catch(() => {});
    }
    setStoredTokens(null, null);
    setAuthUser(null);
  }, []);

  const roles = useMemo<Array<AppRole | "customer">>(
    () => (authUser ? [authUser.role] : []),
    [authUser],
  );

  const hasRole = useCallback(
    (role: AppRole) => {
      if (!authUser) return false;
      if (authUser.role === "admin") return true;
      return authUser.role === role;
    },
    [authUser],
  );

  const hasPermission = useCallback(
    (permKey: string) => {
      if (!authUser) return false;
      if (authUser.role === "admin" || authUser.role === "operator") return true;
      return authUser.permissions.includes(permKey);
    },
    [authUser],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      session: authUser ? { user: { id: authUser.id, email: authUser.email } } : null,
      user: authUser ? { id: authUser.id, email: authUser.email } : null,
      demoUser: authUser,
      roles,
      loading,
      hasRole,
      hasPermission,
      signInWithEmail,
      registerAccount,
      signInAsDemo,
      signOut,
      refreshUser,
    }),
    [authUser, roles, loading, hasRole, hasPermission, signInWithEmail, registerAccount, signInAsDemo, signOut, refreshUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
