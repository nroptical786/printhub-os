import type React from "react";
import {
  LucideLayoutGrid,
  LucideFileText,
  LucideCamera,
  LucideSparkles,
  LucideMegaphone,
  TablerScissors,
  TablerRotateClockwise,
  TablerLayers,
  TablerStamp,
  PhosphorIdentificationCard,
  PhosphorPalette,
  PhosphorScanViewfinder,
  PhosphorQrCode,
  IconifyArrowsCompress,
  IconifyArrowsExchange,
  IconifyFilePdfPlus,
  IconifyUserCv,
  IconifyHearts,
  IconifyCalculator,
  type IconProps,
} from "@/components/icons/tool-icons";

export type ToolCategory = "pdf" | "photo" | "pvc" | "design" | "image" | "print_prep" | "counter";

export interface ToolItem {
  id: string;
  name: string;
  category: ToolCategory;
  description: string;
  icon: string;
  badge?: string;
  permissionKey: string;
  iconLibrary?: "Lucide" | "Tabler" | "Phosphor" | "Iconify";
}

export const TOOL_CATEGORIES = [
  { id: "all", name: "All Tools", icon: "LayoutGrid", library: "Lucide" as const },
  { id: "pdf", name: "1. Document & PDF", icon: "FileText", library: "Lucide" as const },
  { id: "photo", name: "2. Photo Studio", icon: "Camera", library: "Lucide" as const },
  { id: "pvc", name: "3. ID & PVC Cards", icon: "CreditCard", library: "Phosphor" as const },
  { id: "design", name: "4. Design Studio", icon: "Palette", library: "Phosphor" as const },
  { id: "image", name: "5. Image Tools", icon: "Image", library: "Iconify" as const },
  { id: "print_prep", name: "6. Print Prep", icon: "Printer", library: "Tabler" as const },
  { id: "counter", name: "7. Counter & UPI", icon: "QrCode", library: "Phosphor" as const },
] as const;

export function getCategoryIconComponent(id: string): React.ComponentType<IconProps> {
  switch (id) {
    case "pdf":
      return LucideFileText;
    case "photo":
      return LucideCamera;
    case "pvc":
      return PhosphorIdentificationCard;
    case "design":
      return PhosphorPalette;
    case "image":
      return IconifyArrowsCompress;
    case "print_prep":
      return TablerLayers;
    case "counter":
      return PhosphorQrCode;
    default:
      return LucideLayoutGrid;
  }
}

export function getToolIconComponent(toolId: string): React.ComponentType<IconProps> {
  switch (toolId) {
    case "pdf_merge":
      return IconifyFilePdfPlus;
    case "pdf_split":
      return TablerScissors;
    case "pdf_rotate":
      return TablerRotateClockwise;
    case "pdf_watermark":
      return TablerStamp;
    case "doc_autocrop":
      return PhosphorScanViewfinder;
    case "photo_passport":
      return LucideCamera;
    case "photo_bg_remover":
      return LucideSparkles;
    case "photo_notary":
      return TablerStamp;
    case "pvc_sheet":
      return PhosphorIdentificationCard;
    case "design_resume":
      return IconifyUserCv;
    case "design_biodata":
      return IconifyHearts;
    case "design_notices":
      return LucideMegaphone;
    case "image_resizer":
      return IconifyArrowsCompress;
    case "image_converter":
      return IconifyArrowsExchange;
    case "print_prep":
      return TablerLayers;
    case "counter_upi_qr":
      return PhosphorQrCode;
    case "counter_calculator":
      return IconifyCalculator;
    default:
      return LucideFileText;
  }
}

export const ALL_TOOLS: ToolItem[] = [
  // 1. PDF
  {
    id: "pdf_merge",
    name: "Merge PDF",
    category: "pdf",
    description: "Combine multiple PDF files into one clean document.",
    icon: "FilePlus",
    permissionKey: "pdf_tools",
  },
  {
    id: "pdf_split",
    name: "Split & Extract PDF",
    category: "pdf",
    description: "Extract specific pages or page ranges into a separate PDF.",
    icon: "Scissors",
    permissionKey: "pdf_tools",
  },
  {
    id: "pdf_rotate",
    name: "Rotate & Delete Pages",
    category: "pdf",
    description: "Rotate inverted pages and remove unnecessary pages before printing.",
    icon: "RotateCw",
    permissionKey: "pdf_tools",
  },
  {
    id: "pdf_watermark",
    name: "Watermark PDF",
    category: "pdf",
    description: "Stamp CONFIDENTIAL, COPY, or custom shop watermark on pages.",
    icon: "Stamp",
    permissionKey: "pdf_tools",
  },
  {
    id: "doc_autocrop",
    name: "Doc Auto-Crop & Straightener",
    category: "pdf",
    description: "Quad-corner perspective crop & B&W photocopy filter for customer phone captures.",
    icon: "Scan",
    badge: "AI Filter",
    permissionKey: "pdf_tools",
  },

  // 2. Photo Studio
  {
    id: "photo_passport",
    name: "Passport Photo Maker",
    category: "photo",
    description:
      'Official 35x45mm, 2x2" US Visa, stamp size on 4x6 or A4 sheets with Name/DOB stamp.',
    icon: "Camera",
    badge: "Most Used",
    permissionKey: "photo_studio",
  },
  {
    id: "photo_bg_remover",
    name: "Magic Background Remover",
    category: "photo",
    description: "Chroma/contrast background removal with White, Sky Blue, and Grey replacements.",
    icon: "Sparkles",
    permissionKey: "photo_studio",
  },
  {
    id: "photo_notary",
    name: "Notary & Joint Photo Maker",
    category: "photo",
    description: "Red box notary witness borders and couple joint photos for affidavits.",
    icon: "Stamp",
    permissionKey: "photo_studio",
  },

  // 3. ID & PVC
  {
    id: "pvc_sheet",
    name: "ID Card Print Sheet (CR80)",
    category: "pvc",
    description:
      "Aadhaar, Voter ID, PAN front+back auto-aligned on A4 (1, 2, 5, 10 cards) or PVC tray.",
    icon: "CreditCard",
    badge: "High Margin",
    permissionKey: "pvc_id",
  },

  // 4. Design Studio
  {
    id: "design_resume",
    name: "Resume / CV Builder",
    category: "design",
    description: "ATS-friendly modern resume editor with live paper print preview & export.",
    icon: "FileSpreadsheet",
    permissionKey: "design_studio",
  },
  {
    id: "design_biodata",
    name: "Marriage Biodata Maker",
    category: "design",
    description: "Traditional formatted biodata with decorative borders, horoscope, and photo.",
    icon: "HeartHandshake",
    permissionKey: "design_studio",
  },
  {
    id: "design_notices",
    name: "Shop Notice & Poster Maker",
    category: "design",
    description: "Instant bold shop signs: Xerox ₹2, Online Forms, Lunch Time, UPI Accepted.",
    icon: "Megaphone",
    permissionKey: "design_studio",
  },

  // 5. Image Tools
  {
    id: "image_resizer",
    name: "Target KB Resizer",
    category: "image",
    description: "Compress images strictly below 50KB, 20KB, 100KB for UPSC, SSC & Govt portals.",
    icon: "Minimize2",
    badge: "Govt Forms",
    permissionKey: "image_tools",
  },
  {
    id: "image_converter",
    name: "Format Converter & Filter",
    category: "image",
    description: "Convert JPG/PNG/WebP and apply High-Contrast document scan filter.",
    icon: "RefreshCw",
    permissionKey: "image_tools",
  },

  // 6. Print Prep
  {
    id: "print_prep",
    name: "N-up & Duplex Print Prep",
    category: "print_prep",
    description: "2-up / 4-up page layout simulation, long/short edge duplex flip check.",
    icon: "Layers",
    permissionKey: "print_prep",
  },

  // 7. Counter & UPI
  {
    id: "counter_upi_qr",
    name: "Dynamic UPI Payment QR",
    category: "counter",
    description:
      "Generate instant BharatQR with locked amount (e.g. ₹45) for quick counter collection.",
    icon: "QrCode",
    badge: "Fast Pay",
    permissionKey: "quick_services",
  },
  {
    id: "counter_calculator",
    name: "Counter Rate Calculator",
    category: "counter",
    description:
      "Calculate Xerox, color prints, lamination, binding, scanning with printed token bill.",
    icon: "Calculator",
    permissionKey: "quick_services",
  },
];
