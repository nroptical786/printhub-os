import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import {
  ChevronRight,
  ClipboardList,
  FileText,
  Globe,
  Headphones,
  Info,
  LogIn,
  Phone,
  Printer,
  RotateCcw,
  ShieldCheck,
  User,
} from "lucide-react";
import { toast } from "sonner";

import { LogoMark } from "@/components/brand/logo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useDemo } from "@/demo/store";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { title: "Profile & Support — Shop OS" },
      {
        name: "description",
        content:
          "Guest profile, demo order history, language preferences, support, terms, privacy, and Shop OS information.",
      },
    ],
  }),
  component: ProfilePage,
});

type InfoModalKey = "support" | "language" | "terms" | "privacy" | "about" | "contact" | null;

function ProfilePage() {
  const { user, roles, signOut } = useAuth();
  const { state, resetDemoData } = useDemo();
  const [modal, setModal] = useState<InfoModalKey>(null);
  const [language, setLanguage] = useState("English (India)");

  const customerOrders = state.jobs.filter((j) => state.customerOrderIds.includes(j.id));

  const rows: {
    key: Exclude<InfoModalKey, null>;
    icon: typeof Headphones;
    label: string;
    detail: string;
  }[] = [
      { key: "support", icon: Headphones, label: "Support", detail: "24/7 helpdesk & counter support" },
      { key: "language", icon: Globe, label: "Language", detail: language },
      { key: "terms", icon: FileText, label: "Terms of Service", detail: "Usage & printing terms" },
      { key: "privacy", icon: ShieldCheck, label: "Privacy Policy", detail: "Document handling & security" },
      { key: "about", icon: Info, label: "About Shop OS", detail: "Built by Ibrahim Labs • Demo v2" },
      { key: "contact", icon: Phone, label: "Contact", detail: "+91 90000 00000" },
    ];

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-8 md:px-8 md:py-12 space-y-5">
      {/* Guest / Active Account Card */}
      <header className="surface-card flex flex-col items-center px-6 py-8 text-center shadow-float">
        <LogoMark className="size-16" />
        <div className="mt-4 flex items-center gap-2">
          <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
            {user ? user.email : "Guest Customer"}
          </h1>
          <Badge className="rounded-full bg-primary-soft text-primary border-none text-[10px] font-bold">
            {user ? roles[0]?.toUpperCase() : "PUBLIC"}
          </Badge>
        </div>
        <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">
          {user
            ? "You are signed into a Shop OS role account. You can still preview customer workflows."
            : "No login required to print documents. Track your tokens and manage preferences below."}
        </p>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
          <Button asChild variant="hero" size="lg" className="rounded-2xl gap-2">
            <Link to="/print">
              <Printer className="size-4" /> Print Documents
            </Link>
          </Button>
          <Button asChild variant="glass" size="lg" className="rounded-2xl gap-2">
              <a href="#orders">
                <ClipboardList className="size-4" /> Orders ({customerOrders.length})
          </a>
        </Button>
        {user && (
          <Button
            variant="outline"
            size="lg"
            className="rounded-2xl"
            onClick={async () => {
              await signOut();
              toast.success("Signed out");
            }}
          >
            Sign out
          </Button>
        )}
    </div>
                </header >

    {/* Recent Order History Preview */ }
        <section id="orders" className="surface-card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-foreground flex items-center gap-2">
              <User className="size-4 text-primary" /> My Print Orders ({customerOrders.length})
            </h2>
            <span className="text-xs font-semibold text-muted-foreground">Live Status</span>
          </div>
          {customerOrders.length === 0 ? (
            <p className="text-xs text-muted-foreground py-2">
              No orders submitted yet. Start a print job on the Print tab to receive a pickup token.
            </p>
          ) : (
            <div className="space-y-2">
              {customerOrders.map((order) => (
              <div
                key={order.id}
                className="flex items-center justify-between rounded-2xl bg-muted/50 px-3.5 py-2.5 text-xs"
              >
                <div>
                  <p className="font-bold text-foreground">
                    Token <span className="text-primary font-mono font-extrabold">{order.token}</span> · {order.fileNames[0]}
                  </p>
                  <p className="text-[11px] text-muted-foreground">{order.shopName} · {order.pages}p × {order.copies} copies</p>
                </div>
                <Badge variant="secondary" className="capitalize font-bold">
                  {order.status}
                </Badge>
              </div>
          ))}
      </div>
        )
}
      </section >

  {/* Support & App Info Rows */ }
  < section className = "surface-card divide-y divide-border/70 overflow-hidden" >
  {
    rows.map(({ key, icon: Icon, label, detail }) => (
      <button
        key={key}
        type="button"
        onClick={() => setModal(key)}
        className="flex w-full items-center justify-between px-5 py-4 text-left transition-colors hover:bg-muted/50"
      >
        <div className="flex items-center gap-3.5">
          <span className="inline-flex size-10 items-center justify-center rounded-2xl bg-primary-soft text-primary">
            <Icon className="size-4" />
          </span>
          <div>
            <p className="text-sm font-bold text-foreground">{label}</p>
            {detail && <p className="text-xs text-muted-foreground">{detail}</p>}
          </div>
        </div>
        <ChevronRight className="size-4 text-muted-foreground" />
      </button>
    ))
  }
      </section >

  {/* Unified Staff / Shop / Admin Login Link */ }
  < section className = "surface-card flex flex-wrap items-center justify-between gap-3 p-5" >
              <div>
                <p className="text-sm font-extrabold text-foreground">Shop Owner, Staff, or Master Admin?</p>
                <p className="text-xs text-muted-foreground">
                  Sign in through the unified portal to manage queues, tools, and shops.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="rounded-2xl gap-1.5"
                  onClick={() => {
                    resetDemoData();
                    toast.success("Demo data reset");
                  }}
                >
                  <RotateCcw className="size-3.5" /> Reset Demo
                </Button>
                <Button asChild variant="hero" size="sm" className="rounded-2xl gap-1.5">
                  <Link to="/auth">
                    <LogIn className="size-3.5" /> Sign In
                  </Link>
                </Button>
              </div>
            </section >

  {/* Interactive Modal for Support / Language / Terms / Privacy / About / Contact */ }
  < Dialog open = { modal !== null} onOpenChange = {(o) => !o && setModal(null)}>
    <DialogContent className="rounded-4xl max-w-md">
      {modal === "support" && (
        <>
          <DialogHeader>
            <DialogTitle>Shop OS Support</DialogTitle>
            <DialogDescription>Need help with a print job or counter PIN?</DialogDescription>
          </DialogHeader>
          <div className="space-y-2 text-sm text-muted-foreground">
            <p>Call counter helpdesk: <strong className="text-foreground">+91 90000 00000</strong></p>
            <p>Email: <strong className="text-foreground">support@ibrahimlabs.dev</strong></p>
            <p>Demo Shop PINs: <strong className="text-foreground">1234, 4321, 7788</strong></p>
          </div>
        </>
      )}
      {modal === "language" && (
        <>
          <DialogHeader>
            <DialogTitle>Select Language</DialogTitle>
            <DialogDescription>Choose your preferred interface language.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-2 pt-2">
            {["English (India)", "हिन्दी (Hindi)", "తెలుగు (Telugu)"].map((lang) => (
              <Button
                key={lang}
                variant={language === lang ? "hero" : "outline"}
                className="justify-start rounded-2xl"
                onClick={() => {
                  setLanguage(lang);
                  setModal(null);
                  toast.success(`Language set to ${lang}`);
                }}
              >
                {lang}
              </Button>
            ))}
          </div>
        </>
      )}
      {modal === "terms" && (
        <>
          <DialogHeader>
            <DialogTitle>Terms of Service</DialogTitle>
            <DialogDescription>Shop OS Demo Platform Terms</DialogDescription>
          </DialogHeader>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Documents uploaded in Shop OS Demo are processed locally in your browser session.
            In live shops, files are automatically purged after print completion.
          </p>
        </>
      )}
      {modal === "privacy" && (
        <>
          <DialogHeader>
            <DialogTitle>Privacy Policy</DialogTitle>
            <DialogDescription>Zero-retention document processing</DialogDescription>
          </DialogHeader>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Shop OS stores demo order metadata in your browser&apos;s local storage solely for
            demonstration. No personal documents are transmitted to external servers.
          </p>
        </>
      )}
      {modal === "about" && (
        <>
          <DialogHeader>
            <DialogTitle>About Shop OS</DialogTitle>
            <DialogDescription>Smart Print. Simple Workflow. Better Business.</DialogDescription>
          </DialogHeader>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Shop OS is built by Ibrahim Labs to give local print shops, CSCs, and Meeseva
            centres a unified self-service kiosk, counter queue, and printing tools ecosystem.
          </p>
        </>
      )}
      {modal === "contact" && (
        <>
          <DialogHeader>
            <DialogTitle>Contact Ibrahim Labs</DialogTitle>
            <DialogDescription>Partner onboarding & support</DialogDescription>
          </DialogHeader>
          <div className="space-y-2 text-xs text-muted-foreground">
            <p>Phone: <strong className="text-foreground">+91 90000 00000</strong></p>
            <p>Email: <strong className="text-foreground">support@ibrahimlabs.dev</strong></p>
            <p>Location: Hyderabad, Telangana, India</p>
          </div>
        </>
      )}
    </DialogContent>
            </Dialog >
        </div >
        );
}
