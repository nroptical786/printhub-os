import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { apiFetch } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { AdminShop, PlanTier, RevenuePoint, ShopState } from "./types";

interface ApiShopRow {
  id: string;
  slug: string;
  name: string;
  area?: string;
  city: string;
  owner_name: string;
  owner_email: string;
  plan_tier: PlanTier;
  state: ShopState;
  renews_on?: string | null;
  created_at: string;
  pin_last4?: string;
  jobs_today?: number;
  revenue_month?: number;
  printers_count?: number;
}

interface AdminOverviewResponse {
  ok: boolean;
  totals: {
    shops: number;
    activeShops: number;
    mrr: number;
    jobsToday: number;
    revenueToday: number;
    printers: number;
  };
}

interface CreateShopInput {
  name: string;
  area?: string;
  city: string;
  ownerName: string;
  ownerEmail: string;
  ownerPassword: string;
  planTier: PlanTier;
}

interface AdminContextValue {
  shops: AdminShop[];
  loading: boolean;
  monthlySeries: RevenuePoint[];
  refresh: () => Promise<void>;
  createShop: (input: CreateShopInput) => Promise<{ ok: boolean; initialPin?: string; error?: string }>;
  setPlan: (id: string, plan: PlanTier) => Promise<void>;
  setState: (id: string, state: ShopState) => Promise<void>;
  totals: {
    shops: number;
    active: number;
    jobsToday: number;
    mrr: number;
    revenueMonth: number;
    printers: number;
  };
}

const AdminContext = createContext<AdminContextValue | null>(null);

export const revenueSeries: RevenuePoint[] = [];

export function AdminProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated, user } = useAuth();
  const [shops, setShops] = useState<AdminShop[]>([]);
  const [overview, setOverview] = useState<AdminOverviewResponse["totals"] | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!isAuthenticated || user?.role !== "admin") {
      setLoading(false);
      return;
    }
    try {
      const [ov, sh] = await Promise.all([
        apiFetch<AdminOverviewResponse>("/api/admin/overview"),
        apiFetch<{ ok: boolean; shops: ApiShopRow[] }>("/api/admin/shops"),
      ]);
      setOverview(ov.totals);
      setShops(
        sh.shops.map((s) => ({
          id: s.id,
          name: s.name,
          pin: s.pin_last4 || "••••",
          owner: s.owner_name,
          city: s.city,
          plan: s.plan_tier,
          state: s.state,
          jobsToday: Number(s.jobs_today ?? 0),
          revenueMonth: Number(s.revenue_month ?? 0),
          printers: Number(s.printers_count ?? 0),
          renewsOn: s.renews_on ? new Date(s.renews_on).toLocaleDateString("en-IN") : "—",
          joinedOn: new Date(s.created_at).toLocaleDateString("en-IN"),
        })),
      );
    } catch {
      // Keep current state if transient network error
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, user?.role]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const setPlan = useCallback(
    async (id: string, plan: PlanTier) => {
      await apiFetch(`/api/admin/shops/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ planTier: plan }),
      });
      await refresh();
    },
    [refresh],
  );

  const setStateAction = useCallback(
    async (id: string, state: ShopState) => {
      await apiFetch(`/api/admin/shops/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ state }),
      });
      await refresh();
    },
    [refresh],
  );

  const createShop = useCallback(
    async (input: CreateShopInput) => {
      try {
        const res = await apiFetch<{ ok: boolean; initialPin?: string }>("/api/admin/shops", {
          method: "POST",
          body: JSON.stringify(input),
        });
        await refresh();
        return { ok: true, initialPin: res.initialPin };
      } catch (err) {
        return {
          ok: false,
          error: err instanceof Error ? err.message : "Failed to create shop",
        };
      }
    },
    [refresh],
  );

  const totals = useMemo(() => {
    const activeCount = overview?.activeShops ?? shops.filter((s) => s.state === "active").length;
    return {
      shops: overview?.shops ?? shops.length,
      active: activeCount,
      jobsToday: overview?.jobsToday ?? shops.reduce((sum, s) => sum + s.jobsToday, 0),
      mrr: overview?.mrr ?? 0,
      revenueMonth:
        overview?.revenueToday ?? shops.reduce((sum, s) => sum + s.revenueMonth, 0),
      printers: overview?.printers ?? shops.reduce((sum, s) => sum + s.printers, 0),
    };
  }, [overview, shops]);

  const monthlySeries = useMemo<RevenuePoint[]>(() => {
    const label = new Date().toLocaleDateString("en-IN", { month: "short" });
    return [
      {
        month: label,
        revenue: totals.revenueMonth,
        jobs: totals.jobsToday,
      },
    ];
  }, [totals.jobsToday, totals.revenueMonth]);

  const value = useMemo<AdminContextValue>(
    () => ({
      shops,
      loading,
      monthlySeries,
      refresh,
      createShop,
      setPlan,
      setState: setStateAction,
      totals,
    }),
    [shops, loading, monthlySeries, refresh, createShop, setPlan, setStateAction, totals],
  );

  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>;
}

export function useAdmin() {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error("useAdmin must be used inside <AdminProvider>");
  return ctx;
}
