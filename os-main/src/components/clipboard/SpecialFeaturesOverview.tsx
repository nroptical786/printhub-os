import { Link } from "@tanstack/react-router";
import { ArrowRight, Laptop, Lock, ShieldCheck, Unlock } from "lucide-react";
import { useEffect, useState } from "react";

import {
  FloatingClipboardIcon,
  ImagesAndFilesIcon,
  PinnedVaultIcon,
} from "@/components/clipboard/ClipboardIcons";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/lib/auth";
import { cn } from "@/lib/utils";

interface SpecialFeaturesOverviewProps {
  clipboardPath: string;
}

export function SpecialFeaturesOverview({ clipboardPath }: SpecialFeaturesOverviewProps) {
  const { user, demoUser } = useAuth();
  const userId = user?.id || demoUser?.id || "demo-operator-01";
  const [entitled, setEntitled] = useState<boolean | null>(null);
  const [planLabel, setPlanLabel] = useState<string>("Membership Required");

  useEffect(() => {
    let active = true;
    fetch(`/api/companion/devices?userId=${encodeURIComponent(userId)}`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!active || !data) return;
        setEntitled(Boolean(data.entitlement?.unlocked));
        if (data.membership?.planTier) {
          setPlanLabel(
            `${String(data.membership.planTier).toUpperCase()} · ${data.entitlement?.unlocked ? "Unlocked" : "Locked"}`,
          );
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [userId]);

  return (
    <div className="space-y-6 pb-12">
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        <Link
          to={clipboardPath}
          className="group relative flex flex-col justify-between rounded-3xl border border-border/80 bg-card p-6 text-left shadow-soft transition-colors duration-150 hover:border-primary/50 hover:shadow-float focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 md:col-span-2 lg:col-span-2"
        >
          <div>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-primary-soft text-primary shadow-xs">
                <FloatingClipboardIcon className="size-6" />
              </span>

              <div className="flex flex-wrap items-center gap-2">
                <Badge
                  variant="outline"
                  className="border-border/70 text-[11px] font-semibold flex items-center gap-1"
                >
                  <Laptop className="size-3" /> Windows Desktop Companion
                </Badge>
                <Badge
                  className={cn(
                    "border-none text-[11px] font-bold flex items-center gap-1",
                    entitled === false
                      ? "bg-amber-500/15 text-amber-700"
                      : "bg-emerald-500/15 text-emerald-700",
                  )}
                >
                  {entitled === false ? <Lock className="size-3" /> : <Unlock className="size-3" />}
                  {planLabel}
                </Badge>
              </div>
            </div>

            <h2 className="mt-4 text-xl font-extrabold tracking-tight text-foreground group-hover:text-primary transition-colors">
              Floating Clipboard Manager
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
              Edge-docked Windows floating quick bar that captures text, images, and copied file
              references across Notepad, Microsoft Word, WhatsApp, Chrome, and Print Hub with
              local-first storage and native drag-and-drop.
            </p>

            {/* 3 Cohesive Category Preview Pills */}
            <div className="mt-5 grid grid-cols-3 gap-2.5">
              <div className="rounded-2xl border border-border/60 bg-background/70 p-3">
                <FloatingClipboardIcon className="size-4 text-primary" />
                <p className="mt-1.5 text-xs font-bold text-foreground">Copy</p>
                <p className="text-[11px] text-muted-foreground">Text history</p>
              </div>
              <div className="rounded-2xl border border-border/60 bg-background/70 p-3">
                <ImagesAndFilesIcon className="size-4 text-emerald-600" />
                <p className="mt-1.5 text-xs font-bold text-foreground">Images & Files</p>
                <p className="text-[11px] text-muted-foreground">Bitmaps & PDFs</p>
              </div>
              <div className="rounded-2xl border border-border/60 bg-background/70 p-3">
                <PinnedVaultIcon className="size-4 text-amber-600" />
                <p className="mt-1.5 text-xs font-bold text-foreground">Pinned</p>
                <p className="text-[11px] text-muted-foreground">Saved vault</p>
              </div>
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-border/60 pt-4">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
              <ShieldCheck className="size-4 text-emerald-600" />
              Local-first SQLite & Windows DPAPI security
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-primary">
              Open Clipboard Manager <ArrowRight className="size-4" />
            </span>
          </div>
        </Link>
      </div>
    </div>
  );
}
