import React from "react";

export interface IconProps extends React.SVGProps<SVGSVGElement> {
  size?: number;
  strokeWidth?: number;
}

/* =========================================================================
   1. LUCIDE ICONS (https://lucide.dev/icons)
   Clean modern outline geometry
   ========================================================================= */

// All Tools
export function LucideLayoutGrid({ size = 20, strokeWidth = 2, className, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      <rect width="7" height="7" x="3" y="3" rx="1" />
      <rect width="7" height="7" x="14" y="3" rx="1" />
      <rect width="7" height="7" x="14" y="14" rx="1" />
      <rect width="7" height="7" x="3" y="14" rx="1" />
    </svg>
  );
}

// Document & PDF
export function LucideFileText({ size = 20, strokeWidth = 2, className, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
      <path d="M14 2v4a2 2 0 0 0 2 2h4" />
      <path d="M10 9H8" />
      <path d="M16 13H8" />
      <path d="M16 17H8" />
    </svg>
  );
}

// Photo Studio / Camera
export function LucideCamera({ size = 20, strokeWidth = 2, className, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
      <circle cx="12" cy="13" r="3" />
    </svg>
  );
}

// Sparkles / Magic Background Remover
export function LucideSparkles({ size = 20, strokeWidth = 2, className, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
      <path d="M5 3v4" />
      <path d="M19 17v4" />
      <path d="M3 5h4" />
      <path d="M17 19h4" />
    </svg>
  );
}

// Megaphone / Shop Notices & Posters
export function LucideMegaphone({ size = 20, strokeWidth = 2, className, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      <path d="m3 11 18-5v12L3 13v-2z" />
      <path d="M11.6 16.8a3 3 0 1 1-5.8-1.6" />
    </svg>
  );
}

/* =========================================================================
   2. TABLER ICONS (https://tabler.io/icons)
   Specialized paper-craft, mechanical cuts, rotating & stamping
   ========================================================================= */

// Split & Extract (Tabler Scissors)
export function TablerScissors({ size = 20, strokeWidth = 2, className, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      <circle cx="6" cy="7" r="3" />
      <circle cx="6" cy="17" r="3" />
      <path d="m8.6 8.6 10.8 10.8" />
      <path d="m14.3 9.7 5.1-5.1" />
      <path d="m8.6 15.4 3.7-3.7" />
    </svg>
  );
}

// Rotate & Delete (Tabler Rotate Clockwise)
export function TablerRotateClockwise({ size = 20, strokeWidth = 2, className, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      <path d="M4.05 11a8 8 0 1 1 .5 4m-.5 5v-5h5" />
    </svg>
  );
}

// Print Prep / Layers (Tabler Layers Linked)
export function TablerLayers({ size = 20, strokeWidth = 2, className, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      <path d="m12 2 8 4-8 4-8-4 8-4z" />
      <path d="m4 10 8 4 8-4" />
      <path d="m4 14 8 4 8-4" />
      <path d="m4 18 8 4 8-4" />
    </svg>
  );
}

// Watermark & Notary (Tabler Stamp)
export function TablerStamp({ size = 20, strokeWidth = 2, className, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      <path d="M5 17h14a2 2 0 0 1 2 2v1a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-1a2 2 0 0 1 2-2z" />
      <path d="M8 17v-4a4 4 0 0 1 8 0v4" />
      <path d="M12 9V5a2 2 0 0 0-4 0v1" />
      <circle cx="10" cy="5" r="2" />
    </svg>
  );
}

/* =========================================================================
   3. PHOSPHOR ICONS (https://phosphoricons.com)
   Identities, badges, artist palettes, scanner viewfinders & QR
   ========================================================================= */

// ID Card & PVC (Phosphor Identification Card)
export function PhosphorIdentificationCard({ size = 20, strokeWidth = 2, className, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      <rect width="18" height="14" x="3" y="5" rx="2" />
      <circle cx="8.5" cy="11.5" r="2.5" />
      <path d="M14 9h4" />
      <path d="M14 13h4" />
      <path d="M5.5 16a3.5 3.5 0 0 1 6 0" />
    </svg>
  );
}

// Design Studio (Phosphor Palette)
export function PhosphorPalette({ size = 20, strokeWidth = 2, className, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      <path d="M12 2C6.5 2 2 6.5 2 12c0 3.6 2 6.5 5 7.5.5.2.8-.2.8-.6v-1.1c0-1.8 1.5-3.3 3.3-3.3h1.4c3.9 0 7-3.1 7-7 0-4.4-3.4-7.5-7.5-7.5z" />
      <circle cx="7.5" cy="9.5" r="1.5" fill="currentColor" />
      <circle cx="11.5" cy="6.5" r="1.5" fill="currentColor" />
      <circle cx="16.5" cy="9.5" r="1.5" fill="currentColor" />
    </svg>
  );
}

// Doc Auto-Crop / Scan (Phosphor Scan Viewfinder)
export function PhosphorScanViewfinder({ size = 20, strokeWidth = 2, className, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      <path d="M4 8V5a1 1 0 0 1 1-1h3" />
      <path d="M16 4h3a1 1 0 0 1 1 1v3" />
      <path d="M20 16v3a1 1 0 0 1-1 1h-3" />
      <path d="M8 20H5a1 1 0 0 1-1-1v-3" />
      <line x1="4" y1="12" x2="20" y2="12" strokeDasharray="3 3" />
    </svg>
  );
}

// UPI QR / Fast Pay (Phosphor QR Code Matrix)
export function PhosphorQrCode({ size = 20, strokeWidth = 2, className, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="5.5" y="5.5" width="2" height="2" fill="currentColor" />
      <rect x="16.5" y="5.5" width="2" height="2" fill="currentColor" />
      <rect x="5.5" y="16.5" width="2" height="2" fill="currentColor" />
      <path d="M14 14h3v3h-3z" />
      <path d="M20 14v3h-3" />
      <path d="M14 20h6" />
    </svg>
  );
}

/* =========================================================================
   4. ICONIFY (https://icon-sets.iconify.design)
   Compress target KB, Format converter, PDF Plus, Resume CV & Marriage Hearts
   ========================================================================= */

// Image Target KB Resizer (Iconify Inward Compress)
export function IconifyArrowsCompress({ size = 20, strokeWidth = 2, className, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      <path d="M4 14h6v6" />
      <path d="m10 14-7 7" />
      <path d="M20 10h-6V4" />
      <path d="m14 10 7-7" />
      <path d="M14 20v-6h6" />
      <path d="m14 14 7 7" />
      <path d="M10 4v6H4" />
      <path d="m10 10-7-7" />
    </svg>
  );
}

// Format Converter & Filter (Iconify Reverse Arrows Exchange)
export function IconifyArrowsExchange({ size = 20, strokeWidth = 2, className, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      <path d="M7 10h14l-4-4" />
      <path d="M17 14H3l4 4" />
    </svg>
  );
}

// Merge PDF (Iconify PDF Document Plus)
export function IconifyFilePdfPlus({ size = 20, strokeWidth = 2, className, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="12" y1="12" x2="12" y2="18" />
      <line x1="9" y1="15" x2="15" y2="15" />
    </svg>
  );
}

// Resume / CV Builder (Iconify User CV Profile)
export function IconifyUserCv({ size = 20, strokeWidth = 2, className, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <line x1="17" y1="8" x2="22" y2="8" />
      <line x1="17" y1="12" x2="22" y2="12" />
      <line x1="17" y1="16" x2="21" y2="16" />
    </svg>
  );
}

// Marriage Biodata (Iconify Decorative Linked Hearts)
export function IconifyHearts({ size = 20, strokeWidth = 2, className, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      <path d="M19.5 12.572l-7.5 7.428l-7.5 -7.428a5 5 0 1 1 7.5 -6.566a5 5 0 1 1 7.5 6.572" />
      <path d="M12 7.5a2.5 2.5 0 0 1 2.5 2.5" />
    </svg>
  );
}

// Counter Rate Calculator (Iconify Register Calculator & Currency)
export function IconifyCalculator({ size = 20, strokeWidth = 2, className, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      <rect width="16" height="20" x="4" y="2" rx="2" />
      <line x1="8" y1="6" x2="16" y2="6" />
      <line x1="16" y1="14" x2="16" y2="18" />
      <path d="M16 10h.01" />
      <path d="M12 10h.01" />
      <path d="M8 10h.01" />
      <path d="M12 14h.01" />
      <path d="M8 14h.01" />
      <path d="M12 18h.01" />
      <path d="M8 18h.01" />
    </svg>
  );
}
