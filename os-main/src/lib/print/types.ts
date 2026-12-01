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
  grayscale: boolean;
}

export const defaultPageEdit: PageEdit = {
  rotate: 0,
  flipH: false,
  brightness: 100,
  contrast: 100,
  saturation: 100,
  grayscale: false,
};

export interface PrintFile {
  id: string;
  name: string;
  size: number;
  type: string;
  pages: number;
  /** Data URL preview for images; undefined for documents. */
  preview?: string | undefined;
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
  pagesPerSheet: 1 | 2 | 4 | 6 | 9 | 16;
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

export interface Shop {
  id: string;
  pin: string;
  name: string;
  area: string;
  estimatedMinutes: number;
}

export type JobStatus = "queued" | "accepted" | "preparing" | "printing" | "completed";

export interface Receipt {
  jobNumber: string;
  token: string;
  createdAt: string;
  total: number;
  method: "cash";
}
