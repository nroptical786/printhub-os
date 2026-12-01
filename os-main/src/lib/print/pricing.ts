import type { PrintFile, PrintSettings } from "./types";

/** Shop rate card. In later phases this comes from the shop's pricing config. */
export const rates = {
  bwPerPage: 2,
  colorPerPage: 8,
  paper: { A4: 0.5, Letter: 0.5, Legal: 0.8, A3: 1.6 },
  qualityMultiplier: { draft: 0.85, standard: 1, high: 1.25 },
  duplexDiscount: 0.1,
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

export function calculatePrice(files: PrintFile[], s: PrintSettings): PriceBreakdown {
  const docPages = files.reduce((sum, f) => sum + f.pages, 0);
  const totalPages = docPages * s.copies;
  const sheetsPerCopy = Math.ceil(docPages / s.pagesPerSheet) / (s.sides === "double" ? 2 : 1);
  const sheets = Math.max(1, Math.ceil(sheetsPerCopy * s.copies));

  const perPage = s.colorMode === "color" ? rates.colorPerPage : rates.bwPerPage;
  const printing = totalPages * perPage * rates.qualityMultiplier[s.quality];
  const paper = sheets * rates.paper[s.paperSize];
  const extras = (s.coverPage ? rates.coverPage : 0) * s.copies;
  const discount = s.sides === "double" ? printing * rates.duplexDiscount : 0;

  const subtotal = printing + paper + extras - discount;
  const gst = subtotal * rates.gstRate;

  return {
    sheets,
    totalPages,
    printing: round(printing),
    paper: round(paper),
    extras: round(extras),
    discount: round(discount),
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
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
