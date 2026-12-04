import type { PrintFile, PrintSettings, Shop } from "./types";

export const rates = {
  bwPerPage: 2,
  colorPerPage: 10,
  paper: { A4: 0, Letter: 0, Legal: 0, A3: 0 },
  qualityMultiplier: { draft: 1, standard: 1, high: 1 },
  duplexDiscount: 0,
  gstRate: 0.18,
  coverPage: 5,
} as const;

export interface PriceBreakdown {
  sheets: number;
  totalPages: number;
  printing: number;
  paper: number;
  extras: number;
  discount: number;
  subtotal: number;
  gst: number;
  total: number;
}

export function calculatePrice(
  files: PrintFile[],
  s: PrintSettings,
  shop?: Shop | null,
): PriceBreakdown {
  const sourcePages = Math.max(1, files.reduce((sum, f) => sum + f.pages, 0));
  const nUp = Math.max(1, s.pagesPerSheet || 1);
  const logicalPages = Math.max(1, Math.ceil(sourcePages / nUp)) * Math.max(1, s.copies);
  const sheets = s.sides === "double" ? Math.ceil(logicalPages / 2) : logicalPages;

  const p = shop?.pricing ?? {};
  const bwSingle = Number(p.bwSingle ?? 2);
  const bwDouble = Number(p.bwDouble ?? 3);
  const colorSingle = Number(p.colorSingle ?? 10);
  const colorDouble = Number(p.colorDouble ?? 16);
  const coverRate = Number(p.coverPage ?? 5);

  let perPageRate = bwSingle;
  if (s.colorMode === "bw") {
    perPageRate = s.sides === "double" ? bwDouble / 2 : bwSingle;
  } else {
    perPageRate = s.sides === "double" ? colorDouble / 2 : colorSingle;
  }

  const sizeMultiplier = s.paperSize === "A3" ? 2 : 1;
  const printing = logicalPages * perPageRate * sizeMultiplier;
  const extras = s.coverPage ? coverRate * Math.max(1, s.copies) : 0;
  const subtotal = printing + extras;

  const gstEnabled = shop?.gstEnabled ?? true;
  const gstRate = shop?.gstRate ?? 0.18;
  const gst = gstEnabled ? subtotal * gstRate : 0;

  return {
    sheets,
    totalPages: logicalPages,
    printing: round(printing),
    paper: 0,
    extras: round(extras),
    discount: 0,
    subtotal: round(subtotal),
    gst: round(gst),
    total: round(subtotal + gst),
  };
}

function round(n: number) {
  return Math.round(n * 100) / 100;
}

export function formatINR(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
