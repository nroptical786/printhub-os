import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import {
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

import {
  AppleCard,
  AppleInsetList,
  AppleInsetRow,
  AppleStatusPill,
} from "@/components/apple-ui";
import { AppearanceControl } from "@/components/apple-ui/appearance-control";
import { LogoMark } from "@/components/brand/logo";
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
      { title: "Profile & Support — SkipPrint" },
      {
        name: "description",
        content:
          "Guest profile, demo order history, language preferences, support, terms, privacy, and SkipPrint information.",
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
      { key: "about", icon: Info, label: "About SkipPrint", detail: "Built by Ibrahim Labs • Demo v2" },
      { key: "contact", icon: Phone, label: "Contact", detail: "+91 90000 00000" },
    ];

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-6 md:px-8 md:py-10 space-y-5">
      {/* Apple ID-style Guest / Active Account Card */}
      <AppleCard padding="lg" className="flex flex-col items-center text-center">
        <LogoMark className="size-14" />
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          <h1 className="text-2xl font-bold tracking-tight text-[#1D1D1F]">
            {user ? user.email : "Guest Customer"}
          </h1>
          <AppleStatusPill tone="blue">
            {user ? roles[0]?.toUpperCase() : "PUBLIC"}
          </AppleStatusPill>
        </div>
        <p className="mt-1.5 max-w-sm text-sm text-[#6E6E73]">
          {user
            ? "You are signed into a SkipPrint role account. You can still preview customer workflows."
            : "No login required to print documents. Track your tokens and manage preferences below."}
        </p>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
          <Button asChild size="lg" className="min-h-[44px] rounded-full bg-[#007AFF] px-5 text-sm font-semibold text-white hover:bg-[#0066CC] gap-2">
            <Link to="/print">
              <Printer className="size-4" strokeWidth={1.75} /> Print Documents
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg" className="min-h-[44px] rounded-full border-[#E5E5EA] bg-[#F5F5F7] px-5 text-sm font-semibold text-[#1D1D1F] hover:bg-[#E5E5EA]/70 gap-2">
            <a href="#orders">
              <ClipboardList className="size-4" strokeWidth={1.75} /> Orders ({customerOrders.length})
            </a>
          </Button>
          {user && (
            <Button
              variant="outline"
              size="lg"
              className="min-h-[44px] rounded-full border-[#E5E5EA] bg-white px-5 text-sm font-semibold text-[#FF3B30] hover:bg-[#FF3B30]/5"
              onClick={async () => {
                await signOut();
                toast.success("Signed out");
              }}
            >
              Sign out
            </Button>
          )}
        </div>
      </AppleCard>

      {/* Recent Order History Preview */}
      <AppleCard padding="md" className="space-y-3">
        <div id="orders" className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-[#1D1D1F] flex items-center gap-2">
            <User className="size-4 text-[#007AFF]" strokeWidth={1.75} /> My Print Orders ({customerOrders.length})
          </h2>
          <span className="text-xs font-medium text-[#6E6E73]">Live Status</span>
        </div>
        {customerOrders.length === 0 ? (
          <p className="py-2 text-xs text-[#6E6E73]">
            No orders submitted yet. Start a print job on the Print tab to receive a pickup token.
          </p>
        ) : (
          <div className="divide-y divide-[#E5E5EA]/70 overflow-hidden rounded-2xl border border-[#E5E5EA] bg-[#F5F5F7]/50">
            {customerOrders.map((order) => (
              <div
                key={order.id}
                className="flex items-center justify-between px-3.5 py-2.5 text-xs"
              >
                <div className="min-w-0 pr-2">
                  <p className="truncate font-semibold text-[#1D1D1F]">
                    Token <span className="font-mono font-bold text-[#007AFF]">{order.token}</span> · {order.fileNames[0]}
                  </p>
                  <p className="truncate text-[11px] text-[#6E6E73]">
                    {order.shopName} · {order.pages}p × {order.copies} copies
                  </p>
                </div>
                <AppleStatusPill
                  tone={order.status === "completed" ? "green" : order.status === "printing" ? "blue" : "amber"}
                  className="capitalize"
                >
                  {order.status}
                </AppleStatusPill>
              </div>
            ))}
          </div>
        )}
      </AppleCard>

      {/* Support & App Info Rows (iOS Settings Inset Grouped List) */}
      <AppearanceControl />

      <AppleInsetList title="Preferences & Support">
        {rows.map(({ key, icon, label, detail }) => (
          <AppleInsetRow
            key={key}
            icon={icon}
            title={label}
            subtitle={detail}
            chevron
            onClick={() => setModal(key)}
          />
        ))}
      </AppleInsetList>

      {/* Unified Staff / Shop / Admin Login Link */}
      <AppleCard padding="md" className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-[#1D1D1F]">Shop Owner, Staff, or Master Admin?</p>
          <p className="text-xs text-[#6E6E73]">
            Sign in through the unified portal to manage queues, tools, and shops.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="min-h-[40px] rounded-full border-[#E5E5EA] bg-[#F5F5F7] px-3.5 text-xs font-semibold text-[#1D1D1F] gap-1.5"
            onClick={() => {
              resetDemoData();
              toast.success("Demo data reset");
            }}
          >
            <RotateCcw className="size-3.5" strokeWidth={1.75} /> Reset Demo
          </Button>
          <Button asChild size="sm" className="min-h-[40px] rounded-full bg-[#1D1D1F] px-4 text-xs font-semibold text-white hover:bg-[#3A3A3C] gap-1.5">
            <Link to="/auth">
              <LogIn className="size-3.5" strokeWidth={1.75} /> Sign In
            </Link>
          </Button>
        </div>
      </AppleCard>

  {/* Interactive Modal for Support / Language / Terms / Privacy / About / Contact */ }
  < Dialog open = { modal !== null} onOpenChange = {(o) => !o && setModal(null)}>
    <DialogContent className="rounded-4xl max-w-md">
      {modal === "support" && (
        <>
          <DialogHeader>
            <DialogTitle>SkipPrint Support</DialogTitle>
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
            <DialogDescription>SkipPrint Demo Platform Terms</DialogDescription>
          </DialogHeader>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Documents uploaded in SkipPrint Demo are processed locally in your browser session.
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
            SkipPrint stores demo order metadata in your browser&apos;s local storage solely for
            demonstration. No personal documents are transmitted to external servers.
          </p>
        </>
      )}
      {modal === "about" && (
        <>
          <DialogHeader>
            <DialogTitle>About SkipPrint</DialogTitle>
            <DialogDescription>Skip the line. Skip manual work.</DialogDescription>
          </DialogHeader>
          <p className="text-xs leading-relaxed text-muted-foreground">
            SkipPrint is built by Ibrahim Labs to give local print shops, CSCs, and Meeseva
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
