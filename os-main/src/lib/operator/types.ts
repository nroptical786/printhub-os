import type { ColorMode, JobStatus, PrintSettings } from "@/lib/print/types";

export interface OperatorJob {
  id: string;
  jobNumber: string;
  token: string;
  customerName: string;
  customerPhone: string;
  fileNames: string[];
  pages: number;
  copies: number;
  colorMode: ColorMode;
  paperSize: PrintSettings["paperSize"];
  sides: PrintSettings["sides"];
  total: number;
  paid: boolean;
  status: JobStatus;
  createdAt: string;
  notes?: string;
}

export type PrinterState = "idle" | "printing" | "offline" | "error";

export interface Printer {
  id: string;
  name: string;
  model: string;
  state: PrinterState;
  paperLevel: number;
  tonerLevel: number;
  supportsColor: boolean;
  queued: number;
}

export const statusFlow: JobStatus[] = ["queued", "accepted", "preparing", "printing", "completed"];

export const statusLabel: Record<JobStatus, string> = {
  queued: "Queued",
  accepted: "Accepted",
  preparing: "Preparing",
  printing: "Printing",
  completed: "Completed",
};
