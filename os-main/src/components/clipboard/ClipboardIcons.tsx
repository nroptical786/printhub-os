import type { SVGProps } from "react";

export function FloatingClipboardIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.85}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <rect x="5" y="3" width="12" height="18" rx="3" />
      <rect
        x="7.8"
        y="6.8"
        width="6.4"
        height="3.8"
        rx="1"
        fill="currentColor"
        stroke="none"
        opacity={0.9}
      />
      <path d="M8 13.5h6" />
      <path d="M8 16.5h4" opacity={0.65} />
      <path d="M19.5 11.5v5" strokeWidth={2} />
      <circle cx="19.5" cy="7.5" r="1.1" fill="#4C7DFF" stroke="none" />
    </svg>
  );
}

/**
 * Cohesive single combined Image-and-Document SVG icon for "Images & Files".
 */
export function ImagesAndFilesIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.85}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M14 2H7a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7z" />
      <polyline points="14 2 14 7 19 7" />
      <rect x="8" y="10.5" width="8" height="6.5" rx="1.2" />
      <circle cx="10.2" cy="12.6" r="0.8" fill="currentColor" stroke="none" />
      <path d="M8.4 16.5l2.2-2.2 1.6 1.5 1.4-1.2 2 1.9" />
    </svg>
  );
}

export function PinnedVaultIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.85}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M12 17v5" />
      <path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16h14v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z" />
    </svg>
  );
}
