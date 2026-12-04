export type PaperSize = "A4" | "A3" | "Letter" | "Legal";
export type Orientation = "portrait" | "landscape";
export type ColorMode = "bw" | "color";
export type Sides = "single" | "double";
export type Margins = "none" | "normal" | "wide";
export type Quality = "draft" | "standard" | "high";

export type PrintStep =
  | "pin"
  | "connecting"
  | "upload"
  | "processing"
  | "preview"
  | "editor"
  | "settings"
  | "payment"
  | "receipt"
  | "status";

export interface PageEdit {
  rotate: number;
  flipH: boolean;
  brightness: number;
  contrast: number;
  saturation: number;
  lighting: number;
  grayscale: boolean;
  cropInset: number; // 0..25%
}

export const defaultPageEdit: PageEdit = {
  rotate: 0,
  flipH: false,
  brightness: 100,
  contrast: 100,
  saturation: 100,
  lighting: 100,
  grayscale: false,
  cropInset: 0,
};

export interface PrintFile {
  id: string;
  remoteFileId?: string;
  name: string;
  size: number;
  type: string;
  pages: number;
  /** Data URL or Object URL preview for images/PDFs. */
  preview?: string | undefined;
  rawFile?: File;
  edit: PageEdit;
}

export interface PrintSettings {
  copies: number;
  paperSize: PaperSize;
  orientation: Orientation;
  colorMode: ColorMode;
  sides: Sides;
  margins: Margins;
  quality: Quality;
  pagesPerSheet: 1 | 2 | 3 | 4 | 6 | 9 | 16;
  collate: boolean;
  reverse: boolean;
  coverPage: boolean;
  bindingMargin: boolean;
  notes: string;
}

export const defaultSettings: PrintSettings = {
  copies: 1,
  paperSize: "A4",
  orientation: "portrait",
  colorMode: "bw",
  sides: "single",
  margins: "normal",
  quality: "standard",
  pagesPerSheet: 1,
  collate: true,
  reverse: false,
  coverPage: false,
  bindingMargin: false,
  notes: "",
};

export interface ShopPricingSpec {
  bwSingle?: number;
  bwDouble?: number;
  colorSingle?: number;
  colorDouble?: number;
  binding?: number;
  lamination?: number;
  coverPage?: number;
}

export interface Shop {
  id: string;
  slug?: string;
  pin: string;
  name: string;
  area: string;
  city?: string;
  estimatedMinutes: number;
  gstRate?: number;
  gstEnabled?: boolean;
  pricing?: ShopPricingSpec;
}

export type JobStatus =
  | "received"
  | "queued"
  | "accepted"
  | "preparing"
  | "printing"
  | "printed"
  | "completed"
  | "rejected";

export interface Receipt {
  jobId?: string;
  jobNumber: string;
  token: string;
  trackingSecret?: string;
  invoiceNumber?: string;
  total: number;
  createdAt: string;
}
