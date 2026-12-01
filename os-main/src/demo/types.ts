export type AppRole = "admin" | "operator" | "staff" | "customer";

export type PlanTier = "starter" | "growth" | "enterprise";
export type ShopState = "active" | "trial" | "suspended";

export type DemoJobStatus =
  | "queued"
  | "accepted"
  | "preparing"
  | "printing"
  | "completed"
  | "failed"
  | "cancelled";

export type PrinterState = "idle" | "printing" | "offline" | "error";

export interface DemoAccount {
  id: string;
  email: string;
  password: string;
  name: string;
  role: Exclude<AppRole, "customer">;
  shopId?: string;
  shopName?: string;
  title: string;
}

export interface DemoShopPricing {
  bwSingle: number;
  bwDouble: number;
  colorSingle: number;
  colorDouble: number;
  binding: number;
  lamination: number;
}

export interface DemoShop {
  id: string;
  name: string;
  pin: string;
  area: string;
  city: string;
  owner: string;
  ownerEmail: string;
  plan: PlanTier;
  state: ShopState;
  open: boolean;
  acceptingJobs: boolean;
  estimatedMinutes: number;
  renewsOn: string;
  joinedOn: string;
  pricing: DemoShopPricing;
}

export interface DemoStaffMember {
  id: string;
  shopId: string;
  name: string;
  email: string;
  password: string;
  roleTitle: string;
  active: boolean;
  joinedDate: string;
  lastActive: string;
  permissions: string[];
}

export interface DemoJob {
  id: string;
  jobNumber: string;
  token: string;
  shopId: string;
  shopName: string;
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
  paid: boolean;
  paymentMethod: "cash" | "upi";
  status: DemoJobStatus;
  assignedStaffId?: string;
  createdAt: string;
  updatedAt: string;
  notes?: string;
}

export interface DemoPrinter {
  id: string;
  shopId: string;
  name: string;
  model: string;
  state: PrinterState;
  paperLevel: number;
  tonerLevel: number;
  supportsColor: boolean;
  queued: number;
}

export interface DemoInventoryItem {
  id: string;
  shopId: string;
  name: string;
  category: "paper" | "toner" | "pvc_lamination" | "binding";
  stock: number;
  minThreshold: number;
  unit: string;
  unitCost: number;
  supplier: string;
  lastUpdated: string;
}

export interface DemoActivityLog {
  id: string;
  shopId?: string;
  actor: string;
  role: AppRole;
  action: string;
  detail: string;
  timestamp: string;
}

export interface DemoNotification {
  id: string;
  role: Exclude<AppRole, "customer">;
  shopId?: string;
  title: string;
  body: string;
  read: boolean;
  timestamp: string;
}

export interface DemoState {
  shops: DemoShop[];
  staff: DemoStaffMember[];
  jobs: DemoJob[];
  printers: DemoPrinter[];
  inventory: DemoInventoryItem[];
  activities: DemoActivityLog[];
  notifications: DemoNotification[];
  customerOrderIds: string[];
}
