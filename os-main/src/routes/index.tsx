import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BadgeIndianRupee,
  CheckCircle2,
  Clock,
  Headphones,
  MessageCircle,
  Phone,
  Printer,
  Sparkles,
  Store,
  Ticket,
  Upload,
  Wallet,
} from "lucide-react";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { cn } from "@/lib/utils";

const title = "Shop OS — Print from your phone at any local print shop";
const description =
  "Skip the queue. Print in seconds. Customize your pages, see the exact ₹ price, and collect with your token at local print shops, Meeseva and CSC centres.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:url", content: "/" },
    ],
    links: [{ rel: "canonical", href: "/" }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "Organization",
              name: "Shop OS",
              description,
              publisher: { "@type": "Organization", name: "Ibrahim Labs" },
            },
            {
              "@type": "WebSite",
              name: "Shop OS",
              description,
            },
            {
              "@type": "FAQPage",
              mainEntity: faqs.map((f) => ({
                "@type": "Question",
                name: f.q,
                acceptedAnswer: { "@type": "Answer", text: f.a },
              })),
            },
          ],
        }),
      },
    ],
  }),
  component: HomePage,
});

const bentoFeatures = [
  {
    icon: Upload,
    title: "Upload Anything",
    subtitle: "PDF, Word, photos & scans",
    iconBg: "bg-[#007AFF]/12 text-[#007AFF]",
  },
  {
    icon: Sparkles,
    title: "Auto-Enhance",
    subtitle: "Crop, rotate & sharpen text",
    iconBg: "bg-[#5856D6]/12 text-[#5856D6]",
  },
  {
    icon: BadgeIndianRupee,
    title: "Exact ₹ Price",
    subtitle: "Live cost before you print",
    iconBg: "bg-[#34C759]/12 text-[#34C759]",
  },
  {
    icon: Ticket,
    title: "Token Pickup",
    subtitle: "Track Queued → Ready live",
    iconBg: "bg-[#FF9500]/12 text-[#FF9500]",
  },
] as const;

const steps = [
  { icon: Store, title: "Enter shop PIN", body: "Get the 4-digit PIN displayed at the shop counter." },
  { icon: Upload, title: "Upload documents", body: "Pick PDFs, Word files, camera scans or gallery photos." },
  { icon: Printer, title: "Choose settings", body: "Paper, copies, colour, duplex — price updates live." },
  { icon: Wallet, title: "Pay & collect", body: "Pay at the counter and collect using your token pass." },
] as const;

const faqs = [
  {
    q: "Do I need an account to print?",
    a: "No. Customers only need the 4-digit PIN displayed at the shop. Your job is identified by a token.",
  },
  {
    q: "Which file types are supported?",
    a: "PDF, DOC, DOCX, PNG, JPG, JPEG, WEBP and HEIC. Images are converted into print-ready pages automatically.",
  },
  {
    q: "How do I pay?",
    a: "Cash at the shop counter today. UPI, cards and wallets are coming to Shop OS soon.",
  },
  {
    q: "What happens to my documents?",
    a: "Files stay attached to a single print job at a single shop and are cleared after the job is completed.",
  },
  {
    q: "Can my shop use Shop OS?",
    a: "Yes. Print shops, Xerox shops, Meeseva, CSC centres and internet cafes can run their whole counter on Shop OS.",
  },
];

function AppleWalletTokenVisual() {
  return (
    <div className="relative mx-auto flex w-full max-w-[340px] items-center justify-center py-2">
      {/* Crisp Printed Document Sheets behind iPhone */}
      <div
        aria-hidden="true"
        className="absolute -right-2 top-8 hidden h-[220px] w-[156px] rotate-6 rounded-2xl border border-white/15 bg-white/95 p-4 shadow-2xl sm:block"
      >
        <div className="h-2.5 w-16 rounded-full bg-[#1D1D1F]/80" />
        <div className="mt-3 space-y-2">
          <div className="h-1.5 w-full rounded-full bg-[#E5E5EA]" />
          <div className="h-1.5 w-5/6 rounded-full bg-[#E5E5EA]" />
          <div className="h-1.5 w-4/6 rounded-full bg-[#E5E5EA]" />
        </div>
        <div className="mt-5 grid grid-cols-2 gap-2">
          <div className="h-12 rounded-lg bg-[#007AFF]/12" />
          <div className="h-12 rounded-lg bg-[#F2F2F7]" />
        </div>
        <div className="mt-5 flex items-center justify-between border-t border-[#E5E5EA] pt-2">
          <span className="text-[9px] font-bold text-[#6E6E73]">A4 · DUPLEX</span>
          <span className="tabular-nums text-[9px] font-bold text-[#34C759]">READY</span>
        </div>
      </div>

      {/* Matte iPhone Frame with Smart Print Wallet Pass */}
      <div className="relative z-10 w-[248px] rounded-[36px] border border-white/15 bg-[#121214] p-2.5 shadow-[0_24px_60px_rgba(0,0,0,0.55)]">
        {/* Dynamic Island */}
        <div className="mx-auto mb-2.5 h-4 w-20 rounded-full bg-black" />

        {/* Wallet Pass Card */}
        <div className="rounded-[22px] bg-[#1C1C1E] p-4 text-white ring-1 ring-white/10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="flex size-7 items-center justify-center rounded-lg bg-[#0A84FF] text-white">
                <Printer className="size-3.5" />
              </span>
              <span className="text-xs font-semibold tracking-tight text-white/90">Smart Print</span>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#34C759]/20 px-2 py-0.5 text-[10px] font-semibold text-[#34C759]">
              <CheckCircle2 className="size-3" /> Ready
            </span>
          </div>

          <div className="mt-4">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-white/50">
              Pickup Token
            </p>
            <p className="tabular-nums mt-0.5 text-3xl font-bold tracking-tight text-white">
              A8K2
            </p>
            <p className="mt-0.5 text-xs font-medium text-[#34C759]">Ready for Pickup</p>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2 border-t border-white/10 pt-3">
            <div>
              <p className="text-[10px] text-white/50">Print Spec</p>
              <p className="text-xs font-semibold text-white">A4 Duplex</p>
            </div>
            <div className="text-right">
              <p className="text-[10px] text-white/50">Total</p>
              <p className="tabular-nums text-xs font-bold text-[#0A84FF]">₹18.00</p>
            </div>
          </div>
        </div>

        {/* Home Indicator */}
        <div className="mx-auto mt-3 h-1 w-20 rounded-full bg-white/25" />
      </div>
    </div>
  );
}

function HomePage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-4 md:px-6 md:pt-6">
      {/* 1. Dark Obsidian Hero Bento Card */}
      <section className="overflow-hidden rounded-[24px] bg-[#1D1D1F] px-6 py-8 text-white shadow-[0_20px_50px_rgba(0,0,0,0.12)] md:px-12 md:py-12">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h1 className="text-4xl font-bold leading-[1.06] tracking-tight text-white sm:text-5xl lg:text-[56px]">
              Skip the queue.
              <br />
              <span className="text-[#0A84FF]">Print in seconds.</span>
            </h1>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-[#A1A1A6] md:text-lg">
              No WhatsApp forwards. No waiting at the counter. Customize your pages, see the exact ₹
              price, and collect with your token.
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                to="/print"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#0A84FF] px-7 py-3 text-sm font-semibold text-white transition-all hover:bg-[#007AFF] active:scale-[0.98]"
              >
                <Printer className="size-4" />
                Start Printing
              </Link>
              <a
                href="#how-it-works"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-white/15 bg-white/10 px-6 py-3 text-sm font-semibold text-white/90 backdrop-blur-md transition-colors hover:bg-white/15"
              >
                How it works
                <ArrowRight className="size-4" />
              </a>
            </div>
          </div>

          <div className="lg:col-span-5">
            <AppleWalletTokenVisual />
          </div>
        </div>
      </section>

      {/* 2. Scannable 4-Card Semantic Bento Grid */}
      <section aria-label="Core capabilities" className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {bentoFeatures.map((item) => {
          const Icon = item.icon;
          return (
            <article
              key={item.title}
              className="apple-card flex items-start gap-3.5 p-5 transition-transform duration-200 hover:-translate-y-0.5"
            >
              <span
                className={cn(
                  "flex size-10 shrink-0 items-center justify-center rounded-xl",
                  item.iconBg,
                )}
              >
                <Icon className="size-5" strokeWidth={2} />
              </span>
              <div className="min-w-0">
                <h2 className="text-[15px] font-bold tracking-tight text-[#1D1D1F]">{item.title}</h2>
                <p className="mt-0.5 text-[13px] leading-snug text-[#6E6E73]">{item.subtitle}</p>
              </div>
            </article>
          );
        })}
      </section>

      {/* 3. How It Works */}
      <section id="how-it-works" className="mt-12 md:mt-16">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#8E8E93]">
              Workflow
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#1D1D1F] md:text-3xl">
              Four steps, one minute
            </h2>
          </div>
          <Link
            to="/print"
            className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[#007AFF] hover:underline"
          >
            Open print flow <ArrowRight className="size-4" />
          </Link>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, idx) => {
            const Icon = step.icon;
            return (
              <div key={step.title} className="apple-card p-5">
                <div className="flex items-center justify-between">
                  <span className="flex size-9 items-center justify-center rounded-xl bg-[#007AFF]/10 text-[#007AFF]">
                    <Icon className="size-4" />
                  </span>
                  <span className="tabular-nums text-xs font-bold text-[#8E8E93]">0{idx + 1}</span>
                </div>
                <h3 className="mt-3.5 text-[15px] font-bold text-[#1D1D1F]">{step.title}</h3>
                <p className="mt-1 text-[13px] leading-relaxed text-[#6E6E73]">{step.body}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. FAQ & Support */}
      <section id="support" className="mt-12 grid gap-4 md:mt-16 lg:grid-cols-12">
        <div className="apple-card p-6 lg:col-span-7">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#8E8E93]">FAQ</p>
          <h2 className="mt-1 text-xl font-bold tracking-tight text-[#1D1D1F]">Common questions</h2>
          <Accordion type="single" collapsible className="mt-3 divide-y divide-[#E5E5EA]">
            {faqs.map((faq, idx) => (
              <AccordionItem key={faq.q} value={`faq-${idx}`} className="border-none">
                <AccordionTrigger className="py-3.5 text-left text-sm font-semibold text-[#1D1D1F] hover:no-underline">
                  {faq.q}
                </AccordionTrigger>
                <AccordionContent className="pb-3.5 text-[13px] leading-relaxed text-[#6E6E73]">
                  {faq.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>

        <div className="apple-card flex flex-col justify-between p-6 lg:col-span-5">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#8E8E93]">
              Counter Support
            </p>
            <h2 className="mt-1 text-xl font-bold tracking-tight text-[#1D1D1F]">
              Need help with a print job?
            </h2>
            <p className="mt-2 text-[13px] leading-relaxed text-[#6E6E73]">
              Reach our support desk for shop onboarding, printer setup, or token assistance.
            </p>
          </div>

          <div className="mt-6 space-y-2.5">
            <a
              href="tel:+919000000000"
              className="flex min-h-[44px] items-center gap-3 rounded-2xl bg-[#F2F2F7] px-4 py-3 text-sm font-semibold text-[#1D1D1F] transition-colors hover:bg-[#E5E5EA]/70"
            >
              <Phone className="size-4 text-[#007AFF]" />
              +91 90000 00000
            </a>
            <a
              href="#support"
              className="flex min-h-[44px] items-center gap-3 rounded-2xl bg-[#F2F2F7] px-4 py-3 text-sm font-semibold text-[#1D1D1F] transition-colors hover:bg-[#E5E5EA]/70"
            >
              <MessageCircle className="size-4 text-[#34C759]" />
              WhatsApp & Shop Helpdesk
            </a>
            <Link
              to="/auth"
              className="flex min-h-[44px] items-center gap-3 rounded-2xl bg-[#007AFF]/10 px-4 py-3 text-sm font-semibold text-[#007AFF] transition-colors hover:bg-[#007AFF]/15"
            >
              <Headphones className="size-4" />
              Shop Owner & Operator Sign In
            </Link>
          </div>
        </div>
      </section>

      {/* 5. Minimal Apple Footer */}
      <footer className="mt-12 border-t border-[#E5E5EA] py-6 text-center text-xs font-medium text-[#8E8E93]">
        Smart Print · Built for local print shops, Meeseva & CSC centres · Ibrahim Labs
      </footer>
    </div>
  );
}
