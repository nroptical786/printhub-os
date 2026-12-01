import { createContext, useContext, useMemo, type ReactNode } from "react";

import { PLAN_PRICING } from "@/demo/seed";
import { useDemo } from "@/demo/store";
import type { AdminShop, PlanTier, RevenuePoint, ShopState } from "./types";

export const revenueSeries: RevenuePoint[] = [
  { month: "Feb", revenue: 118000, jobs: 3120 },
  { month: "Mar", revenue: 142500, jobs: 3680 },
  { month: "Apr", revenue: 136900, jobs: 3510 },
  { month: "May", revenue: 175400, jobs: 4290 },
  { month: "Jun", revenue: 198200, jobs: 4870 },
  { month: "Jul", revenue: 253730, jobs: 5940 },
];

interface AdminContextValue {
  shops: AdminShop[];
  loading: boolean;
  setPlan: (id: string, plan: PlanTier) => void;
  setState: (id: string, state: ShopState) => void;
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

export function AdminProvider({ children }: { children: ReactNode }) {
  const { state, hydrated, setShopPlan, setShopState } = useDemo();

  const shops = useMemo<AdminShop[]>(
    () =>
      state.shops.map((s) => {
        const shopJobs = state.jobs.filter((j) => j.shopId === s.id);
        const shopPrinters = state.printers.filter((p) => p.shopId === s.id);
        const revenueSum = shopJobs.filter((j) => j.paid).reduce((acc, j) => acc + j.total, 0);
        return {
          id: s.id,
          name: s.name,
          pin: s.pin,
          owner: s.owner,
          city: s.city,
          plan: s.plan,
          state: s.state,
          jobsToday: shopJobs.length,
          revenueMonth: revenueSum + (s.plan === "enterprise" ? 68400 : s.plan === "growth" ? 42100 : 18500),
          printers: shopPrinters.length,
          renewsOn: s.renewsOn,
          joinedOn: s.joinedOn,
        };
      }),
    [state.shops, state.jobs, state.printers],
  );

  const totals = useMemo(() => {
    const active = shops.filter((s) => s.state === "active");
    return {
      shops: shops.length,
      active: active.length,
      jobsToday: shops.reduce((sum, s) => sum + s.jobsToday, 0),
      mrr: active.reduce((sum, s) => sum + PLAN_PRICING[s.plan].price, 0),
      revenueMonth: shops.reduce((sum, s) => sum + s.revenueMonth, 0),
      printers: shops.reduce((sum, s) => sum + s.printers, 0),
    };
  }, [shops]);

  const value = useMemo<AdminContextValue>(
      () => ({
        shops,
        loading: !hydrated,
        setPlan: setShopPlan,
        setState: setShopState,
        totals,
      }),
      [shops, hydrated, setShopPlan, setShopState, totals],
    );

  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>;
}

export function useAdmin() {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error("useAdmin must be used inside <AdminProvider>");
  return ctx;
}
