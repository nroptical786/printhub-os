import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import {
  ArrowRight,
  BadgeIndianRupee,
  Clock,
  FileText,
  Headphones,
  Lock,
  MessageCircle,
  Phone,
  Printer,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Store,
  Upload,
  Wallet,
} from "lucide-react";

import heroImage from "@/assets/hero-print.webp";
import { LogoMark } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { cn } from "@/lib/utils";

const title = "Shop OS — Print from your phone at any local print shop";
const description =
  "Enter your shop PIN, upload documents, set print options and pay at the counter. Shop OS gives print shops, Meeseva and CSC centres a smart printing workflow.";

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
            ...reviews.map((r) => ({
              "@type": "Review",
              reviewBody: r.body,
              author: { "@type": "Person", name: r.name },
              itemReviewed: { "@type": "SoftwareApplication", name: "Shop OS" },
            })),
          ],
        }),
      },
    ],
  }),
  component: HomePage,
});

const features = [
  {
    icon: Upload,
    title: "Upload anything",
    body: "PDF, Word, images and phone scans. Reorder, rename and clean up pages before printing.",
  },
  {
    icon: Sparkles,
    title: "Built-in editor",
    body: "Crop, rotate, auto-enhance and convert images to print-ready pages in a few taps.",
  },
  {
    icon: BadgeIndianRupee,
    title: "Live pricing",
    body: "Every setting updates the price instantly. No surprises at the counter.",
  },
  {
    icon: Clock,
    title: "Live job status",
    body: "Watch your job move from queue to printing and collect it with your token.",
  },
];

const steps = [
  { icon: Store, title: "Enter shop PIN", body: "Get the 4-digit PIN from the shop counter." },
  { icon: Upload, title: "Upload documents", body: "Pick files, camera scans or gallery images." },
  {
    icon: Printer,
    title: "Choose settings",
    body: "Paper, copies, colour, sides — price updates live.",
  },
  { icon: Wallet, title: "Pay & collect", body: "Pay cash at the counter and track your token." },
];

const benefits = [
  {
    icon: Clock,
    title: "Fast delivery",
    body: "Most jobs are printed within 10 minutes of submission.",
  },
  {
    icon: BadgeIndianRupee,
    title: "Affordable pricing",
    body: "Transparent per-page rates set by your shop.",
  },
  {
    icon: ShieldCheck,
    title: "Secure printing",
    body: "Files are tied to one job and one shop only.",
  },
  {
    icon: Lock,
    title: "Privacy first",
    body: "Documents are removed automatically after printing.",
  },
  {
    icon: Smartphone,
    title: "Responsive printing",
    body: "Works the same on phone, tablet and desktop.",
  },
  {
    icon: Headphones,
    title: "Real support",
    body: "Shop staff and Ibrahim Labs support are one tap away.",
  },
];

const reviews = [
  {
    name: "Anitha R.",
    role: "Student, Kurnool",
    body: "I printed my project at the shop next door without moving files to a pen drive. Took a minute.",
  },
  {
    name: "Mahesh K.",
    role: "Shop owner, Nandyal",
    body: "Customers now send jobs themselves. My queue is organised and billing errors are gone.",
  },
  {
    name: "Farhan S.",
    role: "Meeseva operator",
    body: "The live price and token system stopped every argument at my counter. Clean and simple.",
  },
];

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

function Section({
  children,
  className,
  id,
}: {
  children: React.ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    <section
      id={id}
      className={cn("mx-auto w-full max-w-6xl px-4 py-12 md:px-8 md:py-16", className)}
    >
      {children}
    </section>
  );
}

function SectionHeading({
  eyebrow,
  title: heading,
  body,
}: {
  eyebrow: string;
  title: string;
  body?: string;
}) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <span className="inline-flex items-center gap-2 rounded-full bg-primary-soft px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-primary">
        {eyebrow}
      </span>
      <h2 className="mt-4 text-3xl font-extrabold md:text-4xl">{heading}</h2>
      {body && <p className="mt-3 text-base leading-relaxed text-muted-foreground">{body}</p>}
    </div>
  );
}

function HomePage() {
  return (
    <div>
      <Section className="pt-8 md:pt-14">
        <div className="grid items-center gap-10 md:grid-cols-2">
            <div>
              <div className="flex items-center gap-2.5 md:hidden">
                <LogoMark className="size-11" />
                <div>
                  <p className="text-lg font-extrabold leading-none">Shop OS</p>
                  <p className="text-xs font-medium text-muted-foreground">by Ibrahim Labs</p>
                </div>
              </div>
              <h1 className="mt-6 text-[2.6rem] font-extrabold leading-[1.05] md:mt-0 md:text-6xl">
                Print anything from <span className="text-gradient">your phone</span>
              </h1>
              <p className="mt-4 max-w-md text-base leading-relaxed text-muted-foreground md:text-lg">
                Smart Print. Simple Workflow. Better Business. Send documents straight to your local
                print shop, set exactly how you want them printed, and pay at the counter.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Button asChild variant="hero" size="xl" className="w-full sm:w-auto">
                  <Link to="/print">
                    <Printer />
                    Print Documents
                  </Link>
                </Button>
                <Button asChild variant="glass" size="xl" className="w-full sm:w-auto">
                  <a href="#support">
                    <Headphones />
                    Support
                  </a>
                </Button>
              </div>
              <dl className="mt-9 grid max-w-md grid-cols-3 gap-3">
                {[
                  { k: "Under 1 min", v: "to send a job" },
                  { k: "8 formats", v: "supported" },
                  { k: "Live", v: "price & status" },
                ].map((item) => (
                  <div key={item.k} className="surface-card px-3 py-3.5 text-center">
                    <dt className="text-sm font-extrabold">{item.k}</dt>
                    <dd className="mt-0.5 text-[11px] text-muted-foreground">{item.v}</dd>
                  </div>
                ))}
              </dl>
        </div>

          <div className="relative">
            <div className="absolute inset-8 -z-10 rounded-full bg-primary/20 blur-3xl" />
            <img
              src={heroImage}
              alt="A phone sending documents to a print shop printer"
              width={900}
              height={756}
              className="mx-auto w-full max-w-[520px]"
            />
    </div>
        </div >
      </Section >

      <Section>
        <SectionHeading
          eyebrow="Features"
          title="Everything the counter needs"
          body="A complete printing workflow designed for print shops, Meeseva, CSC centres and internet cafes."
        />
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f, i) => (
            <motion.article
              key={f.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.45, delay: i * 0.06 }}
              className="surface-card p-6 transition-all hover:-translate-y-1 hover:shadow-float"
            >
              <span className="gradient-primary inline-flex size-12 items-center justify-center rounded-2xl text-primary-foreground shadow-glow">
                <f.icon className="size-6" />
              </span>
              <h3 className="mt-4 text-lg font-bold">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.body}</p>
            </motion.article>
          ))}
        </div>
      </Section>

      <Section>
        <SectionHeading eyebrow="How it works" title="Four steps, one minute" />
        <div className="mt-10 grid gap-4 md:grid-cols-4">
          {steps.map((s, i) => (
            <div key={s.title} className="surface-card relative overflow-hidden p-6">
              <span className="absolute right-4 top-3 text-5xl font-extrabold text-primary/10">
                {i + 1}
              </span>
              <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-primary-soft text-primary">
                <s.icon className="size-6" />
              </span>
              <h3 className="mt-4 text-base font-bold">{s.title}</h3>
              <p className="mt-1.5 text-sm text-muted-foreground">{s.body}</p>
            </div>
          ))}
        </div>
        <div className="mt-8 flex justify-center">
          <Button asChild variant="hero" size="lg">
            <Link to="/print">
              Start printing
              <ArrowRight />
            </Link>
          </Button>
        </div>
      </Section>

      <Section>
        <SectionHeading eyebrow="Benefits" title="Why choose Shop OS" />
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {benefits.map((b) => (
            <div key={b.title} className="surface-card flex gap-4 p-5">
              <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary-soft text-primary">
                <b.icon className="size-5" />
              </span>
              <div>
                <h3 className="text-base font-bold">{b.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{b.body}</p>
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section>
        <div className="surface-card overflow-hidden p-8 md:p-12">
          <div className="grid gap-8 md:grid-cols-[1.1fr_1fr] md:items-center">
            <div>
              <SectionHeading
                eyebrow="For business"
                title="Run your shop on Shop OS"
                body="Operators get a realtime print centre, printer management, tools and reports. Owners get subscriptions, pricing control and analytics."
              />
            </div>
            <ul className="grid gap-3">
              {[
                "Permanent 4-digit shop PIN for customers",
                "Realtime job queue with auto-print modes",
                "Printer status, paper and ink monitoring",
                "Daily, weekly and monthly revenue reports",
              ].map((item) => (
                <li key={item} className="glass flex items-center gap-3 rounded-3xl px-4 py-3.5">
                  <FileText className="size-5 shrink-0 text-primary" />
                  <span className="text-sm font-medium">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      <Section>
        <SectionHeading eyebrow="Reviews" title="Loved at the counter" />
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {reviews.map((r) => (
            <figure key={r.name} className="surface-card p-6">
              <blockquote className="text-sm leading-relaxed">“{r.body}”</blockquote>
              <figcaption className="mt-5 flex items-center gap-3">
                <span className="gradient-primary flex size-10 items-center justify-center rounded-2xl text-sm font-bold text-primary-foreground">
                  {r.name.charAt(0)}
                </span>
                <span>
                  <span className="block text-sm font-bold">{r.name}</span>
                  <span className="block text-xs text-muted-foreground">{r.role}</span>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </Section>

      <Section id="faq">
        <SectionHeading eyebrow="FAQ" title="Questions, answered" />
        <div className="surface-card mx-auto mt-8 max-w-3xl px-5 py-2">
          <Accordion type="single" collapsible>
            {faqs.map((f) => (
              <AccordionItem key={f.q} value={f.q} className="border-border/60">
                <AccordionTrigger className="text-left text-base font-bold hover:no-underline">
                  {f.q}
                </AccordionTrigger>
                <AccordionContent className="text-sm leading-relaxed text-muted-foreground">
                  {f.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </Section>

      <Section id="support">
        <div className="surface-card grid gap-6 p-8 md:grid-cols-2 md:p-12">
          <div>
            <SectionHeading eyebrow="Support" title="We're here to help" />
          </div>
          <div className="grid gap-3">
            <a
              href="tel:+919000000000"
              className="glass flex items-center gap-4 rounded-3xl px-5 py-4 transition-all hover:-translate-y-0.5 hover:shadow-float"
            >
              <Phone className="size-5 text-primary" />
              <span>
                <span className="block text-sm font-bold">Call support</span>
                <span className="block text-xs text-muted-foreground">+91 90000 00000</span>
              </span>
            </a>
            <a
              href="mailto:support@ibrahimlabs.dev"
              className="glass flex items-center gap-4 rounded-3xl px-5 py-4 transition-all hover:-translate-y-0.5 hover:shadow-float"
            >
              <MessageCircle className="size-5 text-primary" />
              <span>
                <span className="block text-sm font-bold">Email us</span>
                <span className="block text-xs text-muted-foreground">support@ibrahimlabs.dev</span>
              </span>
            </a>
          </div>
        </div>
      </Section>

      <footer className="mx-auto w-full max-w-6xl px-4 pb-8 md:px-8">
        <div className="glass flex flex-col items-center gap-3 rounded-4xl px-6 py-7 text-center">
          <LogoMark className="size-10" />
          <p className="text-sm font-bold">Shop OS</p>
          <p className="text-xs text-muted-foreground">
            Smart Print. Simple Workflow. Better Business.
          </p>
          <p className="mt-2 text-xs font-semibold text-muted-foreground">Built by Ibrahim Labs</p>
        </div>
      </footer>
    </div >
  );
}
