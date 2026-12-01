export type PlanTier = "starter" | "growth" | "enterprise";
export type ShopState = "active" | "trial" | "suspended";

export interface AdminShop {
  id: string;
  name: string;
  pin: string;
  owner: string;
  city: string;
  plan: PlanTier;
  state: ShopState;
  jobsToday: number;
  revenueMonth: number;
  printers: number;
  renewsOn: string;
  joinedOn: string;
}

export interface PlanDefinition {
  tier: PlanTier;
  name: string;
  pricePerMonth: number;
  jobLimit: string;
  features: string[];
}

export interface RevenuePoint {
  month: string;
  revenue: number;
  jobs: number;
}

export const planLabel: Record<PlanTier, string> = {
  starter: "Starter",
  growth: "Growth",
  enterprise: "Enterprise",
};

export const stateLabel: Record<ShopState, string> = {
  active: "Active",
  trial: "Trial",
  suspended: "Suspended",
};

export const plans: PlanDefinition[] = [
  {
    tier: "starter",
    name: "Starter",
    pricePerMonth: 499,
    jobLimit: "Up to 300 jobs / month",
    features: ["1 printer", "Cash payments", "Live queue", "Email support"],
  },
  {
    tier: "growth",
    name: "Growth",
    pricePerMonth: 1299,
    jobLimit: "Up to 2,000 jobs / month",
    features: ["4 printers", "Custom rate card", "Analytics", "Priority support"],
  },
  {
    tier: "enterprise",
    name: "Enterprise",
    pricePerMonth: 3499,
    jobLimit: "Unlimited jobs",
    features: ["Unlimited printers", "Multi-branch", "API access", "Dedicated manager"],
  },
];
