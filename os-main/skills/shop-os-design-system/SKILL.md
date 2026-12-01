---
name: shop-os-design-system
description: Official Shop OS White-First Apple-Inspired Design System. Governs color tokens, typography, spacing, cards, buttons, 5-item mobile bottom navigation with center Tools (+), More hub, skeletons, and error states across Customer, Master Admin, Shop Admin, and Staff consoles.
---

# Shop OS Design System & UI Guidelines

## 1. Design Philosophy
- **Apple-Inspired White-First Minimalism**: Crisp off-white canvas (`oklch(0.985 0.006 255)`), pure white elevated cards (`#ffffff`), generous whitespace, subtle 1px hairline borders, and a disciplined Royal Blue accent (`oklch(0.53 0.212 264)` / `#2b4ee6`).
- **One Unified Product**: Customer Kiosk, Master Admin, Shop Admin, and Staff consoles share the exact same white-first visual language, card geometry, typography, and interaction patterns. Never use dark-mode-only themes for Staff or Auth portals.
- **Zero SSR Invisible Content**: Never hide above-the-fold or route content with `initial={{ opacity: 0 }}` in SSR. Content must render immediately at `opacity: 1` with lightweight CSS transitions.

## 2. Color Tokens (from `src/styles.css`)
- **Canvas Background**: `--background: oklch(0.985 0.006 255)`
- **Surface Card**: `--card: oklch(1 0 0)` with subtle border `--border: oklch(0.915 0.014 256)`
- **Primary Accent**: `--primary: oklch(0.53 0.212 264)` (Royal Blue)
- **Primary Soft Tint**: `--primary-soft: oklch(0.93 0.045 262)`
- **Text Primary**: `--foreground: oklch(0.24 0.035 264)`
- **Text Muted**: `--muted-foreground: oklch(0.55 0.035 259)`
- **Semantic Statuses**:
  - Success: `--success: oklch(0.62 0.16 152)` / `--success-soft: oklch(0.945 0.055 152)`
  - Warning: `--warning: oklch(0.72 0.16 62)`
  - Destructive: `--destructive: oklch(0.59 0.225 25)`

## 3. Typography & Hierarchy
- **Font Family**: `Plus Jakarta Sans`, `ui-sans-serif`, `system-ui`, `sans-serif` (loaded with `display=swap`).
- **Page Title**: `text-2xl md:text-3xl font-extrabold tracking-tight text-foreground`
- **Section Heading**: `text-lg font-bold tracking-tight text-foreground`
- **Eyebrow / Label**: `text-xs font-semibold uppercase tracking-wider text-muted-foreground`
- **Body**: `text-sm leading-relaxed text-foreground` / `text-muted-foreground`
- **Numeric / Token / Price**: `font-bold tabular-nums`

## 4. Radii, Elevation & Cards
- **Standard Card**: `rounded-3xl bg-card border border-border/80 shadow-soft p-5`
- **Hero / Primary Container**: `rounded-4xl bg-card border border-border/80 shadow-float p-6`
- **Controls / Inputs / Buttons**: `rounded-2xl` (compact) or `rounded-3xl` (pill/nav)
- **Shadows**:
  - `--shadow-soft` for resting cards
  - `--shadow-float` for navigation bars, modals, and featured containers
  - `--shadow-glow` for active primary buttons and center Tools button

## 5. Five-Item Mobile Bottom Navigation (Mandatory Across All 4 Roles)
Every role-specific mobile layout (`< md`) MUST render a fixed bottom navigation bar with **exactly 5 positions**:
1. **Home** (`/`, `/admin`, `/operator`, `/staff`)
2. **Primary Workflow** (Customer: `Print` | Master Admin: `Shops` | Shop Admin: `Queue` | Staff: `Queue`)
3. **Center Tools (`+` / Tools)** — Visually prominent floating circular/rounded-full blue button (`size-13 -mt-5 gradient-primary text-white shadow-glow ring-4 ring-background`) opening the role-appropriate Tools Hub.
4. **Activity / Reports** (Customer: `Orders` | Master Admin: `Analytics` | Shop Admin: `Staff` | Staff: `History`)
5. **More** — Opens a clean, organized mobile drawer/sheet or More screen containing secondary destinations (Profile, Inventory, Printers, Subscriptions, Settings, Support, Language, Terms, Privacy, About, Contact, Logout).

Desktop (`>= md`) uses the clean floating left sidebar (`w-[252px] rounded-4xl bg-card/95 border border-border/80 shadow-float`) and hides the mobile bottom bar.

## 6. Loading, Empty & Error States
- **Skeleton Loaders**: Match the final card/table geometry using `Skeleton` (`animate-pulse rounded-3xl bg-muted`). Never show indefinite spinners.
- **Empty States**: Centered icon in `bg-primary-soft text-primary rounded-2xl`, clear title, 1-line explanation, and primary CTA.
- **Error Boundaries**: Wrap route outlets and heavy tool workspaces in `<AppErrorBoundary>` with a clear recovery button (`Try again` / `Go home`).

## 7. Accessibility & Touch Targets
- Minimum interactive touch target: `44px × 44px`.
- Visible focus rings (`focus-visible:ring-2 focus-visible:ring-primary`).
- Safe-area bottom padding on mobile: `pb-[max(0.75rem,env(safe-area-inset-bottom))]` and `pb-28 md:pb-10` on `<main>` so bottom nav never overlaps content.
- No horizontal overflow at `360px`, `375px`, `390px`, `430px`, `768px`, `1280px`, `1440px`.
