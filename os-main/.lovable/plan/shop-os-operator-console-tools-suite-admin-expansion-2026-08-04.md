# Shop OS — Operator Console, Tools Suite & Admin Expansion

This is a large change request. It keeps the current architecture (TanStack Start routes, existing providers, Lovable Cloud backend, glass/blue design system) and adds the requested surfaces in four shippable phases.

## Phase 1 — Access & shell

- **Profile page login**: replace "Staff Sign In" / "Enter Shop PIN" with two large glass cards — _Shop Operator Login_ (manage print jobs, printers, reports, tools) and _Admin Login_ (shops, subscriptions, pricing, analytics, settings). Large icons, soft entrance motion, mobile-first stacking.
- **First-setup admin**: a server function seeds `admin@shopos.local` / `Admin@123` with the `admin` role only when no admin exists, and marks `must_change_password` on the profile. First successful login redirects to a forced password-change screen; the seed never runs again once an admin row exists.
- **Operator navigation**: floating bottom bar on mobile (Home, Print Centre, Tools, Profile) that becomes a floating left sidebar on tablet/desktop, reusing the existing operator shell's motion pill.

## Phase 2 — Operator dashboard, print centre, printers

- **Home dashboard**: Today's Jobs, Pending, Completed, Today's Revenue, Printer Status, Recent Activity, Notifications, Quick Actions — analytics cards fed by the existing realtime job/printer subscriptions, with skeleton loading.
- **Print Centre**: realtime queue with Accept, Reject, Preview, Edit, Print, Complete, Delete; search, status/date filters, and bulk selection actions.
- **Printer management**: browser-capability detection where available; otherwise a manual printer entry flow with a clear explanation that browsers restrict hardware discovery. Shows name, state (online/offline/busy/idle), default flag, paper size, capabilities; actions for refresh, set default, test print, reconnect.

## Phase 3 — Tools suite

- **Tools page**: three active tools (Resume Builder, Passport Photo Maker, PDF Editor) plus beautiful disabled "Coming Soon" cards for Image Tools, ID Card Maker, Photo Enhancer, Document Scanner, OCR, Invoice Generator, Certificate Maker, GST Tools, More.
- **Live Resume Builder**: split screen (form left, live preview right; stacked with a toggle on mobile). Sections: photo, personal details, professional title, career objective, education, experience, skills, languages, certificates, projects, achievements, references, declaration, signature.
- **AI assistance** via Lovable AI: Generate Professional Summary, Improve Experience / Skills / Project Description / Career Objective. Responses are concise, ATS-friendly, and land in editable fields.
- **Templates**: Minimal, Corporate, Creative, Professional, Fresh Graduate, Modern Blue, ATS Optimized — switchable live.
- **Export**: PDF, JPG, PNG at high quality, plus direct print.
- **Passport Photo Maker**: pluggable background-removal service (AI-backed), background colours (white/blue/red/gray/custom), brightness, contrast, crop, face alignment guides, auto resize, 35×45 mm and 2×2 in presets, sheet layout, download and print.
- **PDF Editor**: open PDF, add text, insert/delete images, highlight, underline, shapes, signature, page rotation and rearrangement, merge, split, compress, export/save/download/print. Text replacement is supported only where the PDF's own structure allows; scanned or protected documents are handled honestly rather than over-promised.

## Phase 4 — Admin panel

Shop management (create, edit, suspend, activate, delete), subscription management, pricing, reports, analytics, revenue, support, notifications, system settings — all backed by the existing Cloud tables, with new tables added where needed.

## Technical notes

- New dependencies: `pdf-lib` and `pdfjs-dist` (PDF editing/rendering), `html2canvas` + `jspdf` (resume export), `react-easy-crop` (photo crop).
- New backend tables: subscriptions/plans, notifications, activity log, support tickets, system settings; each with RLS policies and grants matching the current admin/operator role model.
- AI features run through the Lovable AI gateway from server functions — no user-supplied keys.
- Excluded per your instruction: QR workflow, customer sharing links, public status pages, customer login.

## Suggested order

Phase 1 first (login + navigation are prerequisites for everything else), then 2, 3, 4. Each phase ships working in the preview before the next starts.
