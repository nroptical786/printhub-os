import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { createInitialDemoState, DEMO_ACCOUNTS } from "./seed";
import type {
  AppRole,
  DemoAccount,
  DemoJob,
  DemoJobStatus,
  DemoPrinter,
  DemoShop,
  DemoShopPricing,
  DemoStaffMember,
  DemoState,
  PlanTier,
  PrinterState,
  ShopState,
} from "./types";

const STATE_KEY = "shopos.demo.state.v2";
const SESSION_KEY = "shopos.demo.session.v2";

function loadState(): DemoState {
  if (typeof window === "undefined") return createInitialDemoState();
  try {
    const raw = window.localStorage.getItem(STATE_KEY);
    if (!raw) return createInitialDemoState();
    const parsed = JSON.parse(raw) as Partial<DemoState>;
    const fallback = createInitialDemoState();
    return {
      shops: parsed.shops?.length ? parsed.shops : fallback.shops,
      staff: parsed.staff?.length ? parsed.staff : fallback.staff,
      jobs: parsed.jobs ?? fallback.jobs,
      printers: parsed.printers ?? fallback.printers,
      inventory: parsed.inventory ?? fallback.inventory,
      activities: parsed.activities ?? fallback.activities,
      notifications: parsed.notifications ?? fallback.notifications,
      customerOrderIds: parsed.customerOrderIds ?? fallback.customerOrderIds,
    };
  } catch {
    return createInitialDemoState();
  }
}

function loadSession(): DemoAccount | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as DemoAccount;
  } catch {
    return null;
  }
}

export interface DemoContextValue {
  state: DemoState;
  session: DemoAccount | null;
  hydrated: boolean;

  // Auth
  login: (email: string, password: string) => { ok: true; account: DemoAccount } | { ok: false; error: string };
  loginAsDemoRole: (role: "admin" | "operator" | "staff") => DemoAccount;
  logout: () => void;
  hasRole: (role: AppRole) => boolean;
  hasPermission: (permission: string) => boolean;

  // Derived scoped data
  currentShop: DemoShop | null;
  scopedJobs: DemoJob[];
  scopedPrinters: DemoPrinter[];
  scopedStaff: DemoStaffMember[];

  // Customer actions
  findShopByPin: (pin: string) => DemoShop | null;
  submitCustomerOrder: (input: {
    shopId: string;
    customerName: string;
    customerPhone: string;
    fileNames: string[];
    pages: number;
    copies: number;
    colorMode: "bw" | "color";
    paperSize: "A4" | "A3" | "Legal" | "Letter";
    sides: "single" | "double";
    pageRange: string;
    pageFit: "fit" | "actual";
    total: number;
    paymentMethod: "cash" | "upi";
    notes?: string;
  }) => DemoJob;

  // Job actions (Shop Admin & Staff)
  updateJobStatus: (jobId: string, status: DemoJobStatus) => void;
  advanceJob: (jobId: string) => void;
  markJobPaid: (jobId: string) => void;
  retryFailedJob: (jobId: string) => void;
  cancelJob: (jobId: string) => void;

  // Printer actions (Simulated)
  setPrinterState: (printerId: string, state: PrinterState) => void;
  addPrinter: (input: { shopId: string; name: string; model: string; supportsColor: boolean }) => void;
  removePrinter: (printerId: string) => void;

  // Inventory actions
  restockInventory: (itemId: string, delta: number) => void;
  addInventoryItem: (input: {
    shopId: string;
    name: string;
    category: "paper" | "toner" | "pvc_lamination" | "binding";
    stock: number;
    minThreshold: number;
    unit: string;
    unitCost: number;
    supplier: string;
  }) => void;

  // Shop Settings (Shop Admin)
  updateShopSettings: (
    shopId: string,
    patch: Partial<Pick<DemoShop, "open" | "acceptingJobs" | "estimatedMinutes" | "name" | "area">> & {
      pricing?: Partial<DemoShopPricing>;
    },
  ) => void;

  // Staff Management (Shop Admin)
  createStaff: (input: { name: string; email: string; roleTitle: string; password?: string }) => DemoStaffMember;
  updateStaff: (staffId: string, patch: Partial<Pick<DemoStaffMember, "name" | "roleTitle" | "email">>) => void;
  toggleStaffPermission: (staffId: string, permKey: string) => void;
  toggleStaffActive: (staffId: string) => void;
  resetStaffPassword: (staffId: string, newPassword: string) => void;

  // Master Admin actions
  createShop: (input: { name: string; pin: string; area: string; city: string; owner: string; ownerEmail: string; plan: PlanTier }) => DemoShop;
  updateShop: (shopId: string, patch: Partial<Pick<DemoShop, "name" | "owner" | "area" | "city" | "plan" | "state">>) => void;
  setShopPlan: (shopId: string, plan: PlanTier) => void;
  setShopState: (shopId: string, shopState: ShopState) => void;

  // Notifications & Demo Data Controls
  markNotificationRead: (id: string) => void;
  resetDemoData: () => void;
  seedDemoData: () => void;
}

const DemoContext = createContext<DemoContextValue | null>(null);

const STATUS_FLOW: DemoJobStatus[] = ["queued", "accepted", "preparing", "printing", "completed"];

export function DemoProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<DemoState>(createInitialDemoState);
  const [session, setSession] = useState<DemoAccount | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setState(loadState());
    setSession(loadSession());
    setHydrated(true);

    const onStorage = (e: StorageEvent) => {
      if (e.key === STATE_KEY && e.newValue) {
        try {
          setState(JSON.parse(e.newValue) as DemoState);
        } catch { }
      }
      if (e.key === SESSION_KEY) {
        setSession(e.newValue ? (JSON.parse(e.newValue) as DemoAccount) : null);
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const persistState = useCallback((updater: (prev: DemoState) => DemoState) => {
    setState((prev) => {
      const next = updater(prev);
      if (typeof window !== "undefined") {
        try {
          window.localStorage.setItem(STATE_KEY, JSON.stringify(next));
        } catch { }
      }
      return next;
    });
  }, []);

  const persistSession = useCallback((acct: DemoAccount | null) => {
    setSession(acct);
    if (typeof window !== "undefined") {
      try {
        if (acct) window.localStorage.setItem(SESSION_KEY, JSON.stringify(acct));
        else window.localStorage.removeItem(SESSION_KEY);
      } catch { }
    }
  }, []);

  const login = useCallback(
    (email: string, password: string) => {
      const cleanEmail = email.trim().toLowerCase();
      // Check primary 3 demo accounts
      const primary = Object.values(DEMO_ACCOUNTS).find(
        (a) => a.email.toLowerCase() === cleanEmail && a.password === password,
      );
      if (primary) {
        persistSession(primary);
        return { ok: true as const, account: primary };
      }
      // Check created staff accounts in demo state
      const staffMatch = state.staff.find(
        (s) => s.email.toLowerCase() === cleanEmail && s.password === password,
      );
      if (staffMatch) {
        if (!staffMatch.active) {
          return { ok: false as const, error: "This staff account is deactivated by Shop Admin." };
        }
        const shop = state.shops.find((sh) => sh.id === staffMatch.shopId);
        const acct: DemoAccount = {
          id: staffMatch.id,
          email: staffMatch.email,
          password: staffMatch.password,
          name: staffMatch.name,
          role: "staff",
          shopId: staffMatch.shopId,
          shopName: shop?.name ?? "SkipPrint Partner",
          title: staffMatch.roleTitle,
        };
        persistSession(acct);
        return { ok: true as const, account: acct };
      }
      return { ok: false as const, error: "Invalid email or password. Use one of the demo accounts below." };
    },
    [state.staff, state.shops, persistSession],
  );

  const loginAsDemoRole = useCallback(
    (role: "admin" | "operator" | "staff") => {
      const acct = DEMO_ACCOUNTS[role];
      persistSession(acct);
      return acct;
    },
    [persistSession],
  );

  const logout = useCallback(() => {
    persistSession(null);
  }, [persistSession]);

  const hasRole = useCallback(
    (role: AppRole) => {
      if (role === "customer") return true;
      if (!session) return false;
      // Strict role enforcement: Master Admin -> admin, Shop Admin -> operator, Staff -> staff
      // Staff cannot access /admin or /operator; Shop Admin cannot access /admin.
      if (session.role === "admin") return role === "admin";
      if (session.role === "operator") return role === "operator";
      if (session.role === "staff") return role === "staff";
      return false;
    },
    [session],
  );

  const hasPermission = useCallback(
    (permission: string) => {
      if (!session) return false;
      if (session.role === "admin" || session.role === "operator") return true;
      const staffRecord = state.staff.find((s) => s.id === session.id || s.email === session.email);
      if (!staffRecord || !staffRecord.active) return false;
      return staffRecord.permissions.includes(permission);
    },
    [session, state.staff],
  );

  const activeShopId = session?.shopId ?? "shop-001";

  const currentShop = useMemo(
    () => state.shops.find((s) => s.id === activeShopId) ?? state.shops[0] ?? null,
    [state.shops, activeShopId],
  );

  const scopedJobs = useMemo(() => {
    if (session?.role === "admin") return state.jobs;
    return state.jobs.filter((j) => j.shopId === activeShopId);
  }, [state.jobs, session?.role, activeShopId]);

  const scopedPrinters = useMemo(() => {
    if (session?.role === "admin") return state.printers;
    return state.printers.filter((p) => p.shopId === activeShopId);
  }, [state.printers, session?.role, activeShopId]);

  const scopedStaff = useMemo(() => {
    if (session?.role === "admin") return state.staff;
    return state.staff.filter((s) => s.shopId === activeShopId);
  }, [state.staff, session?.role, activeShopId]);

  const findShopByPin = useCallback(
    (pin: string) => {
      const clean = pin.trim();
      return state.shops.find((s) => s.pin === clean && s.state !== "suspended") ?? null;
    },
    [state.shops],
  );

  const submitCustomerOrder = useCallback(
    (input: {
      shopId: string;
      customerName: string;
      customerPhone: string;
      fileNames: string[];
      pages: number;
      copies: number;
      colorMode: "bw" | "color";
      paperSize: "A4" | "A3" | "Legal" | "Letter";
      sides: "single" | "double";
      pageRange: string;
      pageFit: "fit" | "actual";
      total: number;
      paymentMethod: "cash" | "upi";
      notes?: string;
    }) => {
      const shop = state.shops.find((s) => s.id === input.shopId);
      const now = new Date().toISOString();
      const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
      const token = Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
      const job: DemoJob = {
        id: `job-${Date.now()}`,
        jobNumber: `SO-${Math.floor(100000 + Math.random() * 899999)}`,
        token,
        shopId: input.shopId,
        shopName: shop?.name ?? "PrintHub Central Express",
        customerName: input.customerName.trim() || "Walk-in Customer",
        customerPhone: input.customerPhone.trim() || "—",
        fileNames: input.fileNames,
        pages: input.pages,
        copies: input.copies,
        colorMode: input.colorMode,
        paperSize: input.paperSize,
        sides: input.sides,
        pageRange: input.pageRange || "All",
        pageFit: input.pageFit,
        total: input.total,
        paid: input.paymentMethod === "upi",
        paymentMethod: input.paymentMethod,
        status: "queued",
        createdAt: now,
        updatedAt: now,
        ...(input.notes ? { notes: input.notes } : {}),
      };
      persistState((prev) => ({
        ...prev,
        jobs: [job, ...prev.jobs],
        customerOrderIds: [job.id, ...prev.customerOrderIds],
        activities: [
          {
            id: `act-${Date.now()}`,
            shopId: job.shopId,
            actor: job.customerName,
            role: "customer",
            action: "Submitted print order",
            detail: `Token ${job.token} — ${job.fileNames.join(", ")} (₹${job.total})`,
            timestamp: now,
          },
          ...prev.activities,
        ],
        notifications: [
          {
            id: `notif-${Date.now()}`,
            role: "staff",
            shopId: job.shopId,
            title: `New order Token ${job.token}`,
            body: `${job.customerName} sent ${job.fileNames.length} file(s) • ₹${job.total}`,
            read: false,
            timestamp: now,
          },
          ...prev.notifications,
        ],
      }));
      return job;
    },
    [state.shops, persistState],
  );

  const updateJobStatus = useCallback(
    (jobId: string, status: DemoJobStatus) => {
      const now = new Date().toISOString();
      persistState((prev) => {
        const target = prev.jobs.find((j) => j.id === jobId);
        return {
          ...prev,
          jobs: prev.jobs.map((j) => (j.id === jobId ? { ...j, status, updatedAt: now } : j)),
          activities: target
            ? [
              {
                id: `act-${Date.now()}`,
                shopId: target.shopId,
                actor: session?.name ?? "Counter",
                role: session?.role ?? "staff",
                action: `Marked job ${status}`,
                detail: `${target.jobNumber} (Token ${target.token})`,
                timestamp: now,
              },
              ...prev.activities,
            ]
            : prev.activities,
        };
      });
    },
    [persistState, session],
  );

  const advanceJob = useCallback(
    (jobId: string) => {
      const job = state.jobs.find((j) => j.id === jobId);
      if (!job) return;
      const idx = STATUS_FLOW.indexOf(job.status);
      if (idx === -1 || idx >= STATUS_FLOW.length - 1) return;
      updateJobStatus(jobId, STATUS_FLOW[idx + 1]!);
    },
    [state.jobs, updateJobStatus],
  );

  const markJobPaid = useCallback(
    (jobId: string) => {
      const now = new Date().toISOString();
      persistState((prev) => ({
        ...prev,
        jobs: prev.jobs.map((j) => (j.id === jobId ? { ...j, paid: true, updatedAt: now } : j)),
      }));
    },
    [persistState],
  );

  const retryFailedJob = useCallback(
    (jobId: string) => {
      updateJobStatus(jobId, "queued");
    },
    [updateJobStatus],
  );

  const cancelJob = useCallback(
    (jobId: string) => {
      updateJobStatus(jobId, "cancelled");
    },
    [updateJobStatus],
  );

  const setPrinterState = useCallback(
    (printerId: string, nextState: PrinterState) => {
      persistState((prev) => ({
        ...prev,
        printers: prev.printers.map((p) => (p.id === printerId ? { ...p, state: nextState } : p)),
      }));
    },
    [persistState],
  );

  const addPrinter = useCallback(
    (input: { shopId: string; name: string; model: string; supportsColor: boolean }) => {
      const printer: DemoPrinter = {
        id: `p-${Date.now()}`,
        shopId: input.shopId,
        name: input.name,
        model: input.model || "Simulated Network Printer",
        state: "idle",
        paperLevel: 100,
        tonerLevel: 100,
        supportsColor: input.supportsColor,
        queued: 0,
      };
      persistState((prev) => ({ ...prev, printers: [...prev.printers, printer] }));
    },
    [persistState],
  );

  const removePrinter = useCallback(
    (printerId: string) => {
      persistState((prev) => ({
        ...prev,
        printers: prev.printers.filter((p) => p.id !== printerId),
      }));
    },
    [persistState],
  );

  const restockInventory = useCallback(
    (itemId: string, delta: number) => {
      const now = new Date().toISOString();
      persistState((prev) => ({
        ...prev,
        inventory: prev.inventory.map((it) =>
          it.id === itemId ? { ...it, stock: Math.max(0, it.stock + delta), lastUpdated: now } : it,
        ),
      }));
    },
    [persistState],
  );

  const addInventoryItem = useCallback(
    (input: {
      shopId: string;
      name: string;
      category: "paper" | "toner" | "pvc_lamination" | "binding";
      stock: number;
      minThreshold: number;
      unit: string;
      unitCost: number;
      supplier: string;
    }) => {
      persistState((prev) => ({
        ...prev,
        inventory: [
          {
            id: `inv-${Date.now()}`,
            ...input,
            lastUpdated: new Date().toISOString(),
          },
          ...prev.inventory,
        ],
      }));
    },
    [persistState],
  );

  const updateShopSettings = useCallback(
    (
      shopId: string,
      patch: Partial<Pick<DemoShop, "open" | "acceptingJobs" | "estimatedMinutes" | "name" | "area">> & {
        pricing?: Partial<DemoShopPricing>;
      },
    ) => {
      persistState((prev) => ({
        ...prev,
        shops: prev.shops.map((s) =>
          s.id === shopId
            ? {
              ...s,
              ...patch,
              pricing: patch.pricing ? { ...s.pricing, ...patch.pricing } : s.pricing,
            }
            : s,
        ),
      }));
    },
    [persistState],
  );

  const createStaff = useCallback(
    (input: { name: string; email: string; roleTitle: string; password?: string }) => {
      const member: DemoStaffMember = {
        id: `staff-${Date.now()}`,
        shopId: activeShopId,
        name: input.name.trim(),
        email: input.email.trim(),
        password: input.password?.trim() || "Staff@123",
        roleTitle: input.roleTitle.trim() || "Counter Operator",
        active: true,
        joinedDate: new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }),
        lastActive: "Just added",
        permissions: ["pdf_tools", "quick_services", "print_queue"],
      };
      persistState((prev) => ({
        ...prev,
        staff: [...prev.staff, member],
      }));
      return member;
    },
    [activeShopId, persistState],
  );

  const updateStaff = useCallback(
    (staffId: string, patch: Partial<Pick<DemoStaffMember, "name" | "roleTitle" | "email">>) => {
      persistState((prev) => ({
        ...prev,
        staff: prev.staff.map((m) => (m.id === staffId ? { ...m, ...patch } : m)),
      }));
    },
    [persistState],
  );

  const toggleStaffPermission = useCallback(
    (staffId: string, permKey: string) => {
      persistState((prev) => ({
        ...prev,
        staff: prev.staff.map((m) => {
          if (m.id !== staffId) return m;
          const exists = m.permissions.includes(permKey);
          return {
            ...m,
            permissions: exists ? m.permissions.filter((p) => p !== permKey) : [...m.permissions, permKey],
          };
        }),
      }));
    },
    [persistState],
  );

  const toggleStaffActive = useCallback(
    (staffId: string) => {
      persistState((prev) => ({
        ...prev,
        staff: prev.staff.map((m) => (m.id === staffId ? { ...m, active: !m.active } : m)),
      }));
    },
    [persistState],
  );

  const resetStaffPassword = useCallback(
    (staffId: string, newPassword: string) => {
      persistState((prev) => ({
        ...prev,
        staff: prev.staff.map((m) => (m.id === staffId ? { ...m, password: newPassword } : m)),
      }));
    },
    [persistState],
  );

  const createShop = useCallback(
    (input: {
      name: string;
      pin: string;
      area: string;
      city: string;
      owner: string;
      ownerEmail: string;
      plan: PlanTier;
    }) => {
      const shop: DemoShop = {
        id: `shop-${Date.now().toString().slice(-4)}`,
        name: input.name.trim(),
        pin: input.pin.trim(),
        area: input.area.trim(),
        city: input.city.trim(),
        owner: input.owner.trim(),
        ownerEmail: input.ownerEmail.trim(),
        plan: input.plan,
        state: "active",
        open: true,
        acceptingJobs: true,
        estimatedMinutes: 5,
        renewsOn: "2027-01-15",
        joinedOn: new Date().toISOString().slice(0, 10),
        pricing: {
          bwSingle: 2,
          bwDouble: 3,
          colorSingle: 10,
          colorDouble: 16,
          binding: 35,
          lamination: 20,
        },
      };
      persistState((prev) => ({
        ...prev,
        shops: [shop, ...prev.shops],
      }));
      return shop;
    },
    [persistState],
  );

  const updateShop = useCallback(
    (shopId: string, patch: Partial<Pick<DemoShop, "name" | "owner" | "area" | "city" | "plan" | "state">>) => {
      persistState((prev) => ({
        ...prev,
        shops: prev.shops.map((s) => (s.id === shopId ? { ...s, ...patch } : s)),
      }));
    },
    [persistState],
  );

  const setShopPlan = useCallback(
    (shopId: string, plan: PlanTier) => {
      updateShop(shopId, { plan });
    },
    [updateShop],
  );

  const setShopState = useCallback(
    (shopId: string, shopState: ShopState) => {
      updateShop(shopId, { state: shopState });
    },
    [updateShop],
  );

  const markNotificationRead = useCallback(
    (id: string) => {
      persistState((prev) => ({
        ...prev,
        notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
      }));
    },
    [persistState],
  );

  const resetDemoData = useCallback(() => {
    const fresh = createInitialDemoState();
    setState(fresh);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(STATE_KEY, JSON.stringify(fresh));
    }
  }, []);

  const seedDemoData = useCallback(() => {
    resetDemoData();
  }, [resetDemoData]);

  const value = useMemo<DemoContextValue>(
    () => ({
      state,
      session,
      hydrated,
      login,
      loginAsDemoRole,
      logout,
      hasRole,
      hasPermission,
      currentShop,
      scopedJobs,
      scopedPrinters,
      scopedStaff,
      findShopByPin,
      submitCustomerOrder,
      updateJobStatus,
      advanceJob,
      markJobPaid,
      retryFailedJob,
      cancelJob,
      setPrinterState,
      addPrinter,
      removePrinter,
      restockInventory,
      addInventoryItem,
      updateShopSettings,
      createStaff,
      updateStaff,
      toggleStaffPermission,
      toggleStaffActive,
      resetStaffPassword,
      createShop,
      updateShop,
      setShopPlan,
      setShopState,
      markNotificationRead,
      resetDemoData,
      seedDemoData,
    }),
    [
      state,
      session,
      hydrated,
      login,
      loginAsDemoRole,
      logout,
      hasRole,
      hasPermission,
      currentShop,
      scopedJobs,
      scopedPrinters,
      scopedStaff,
      findShopByPin,
      submitCustomerOrder,
      updateJobStatus,
      advanceJob,
      markJobPaid,
      retryFailedJob,
      cancelJob,
      setPrinterState,
      addPrinter,
      removePrinter,
      restockInventory,
      addInventoryItem,
      updateShopSettings,
      createStaff,
      updateStaff,
      toggleStaffPermission,
      toggleStaffActive,
      resetStaffPassword,
      createShop,
      updateShop,
      setShopPlan,
      setShopState,
      markNotificationRead,
      resetDemoData,
      seedDemoData,
    ],
  );

  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>;
}

export function useDemo() {
  const ctx = useContext(DemoContext);
  if (!ctx) throw new Error("useDemo must be used inside <DemoProvider>");
  return ctx;
}
