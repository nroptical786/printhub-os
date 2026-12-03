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
          className="group relative flex flex-col justify-between rounded-[24px] border border-[#E5E5EA] bg-white p-6 text-left shadow-[0_2px_10px_rgba(0,0,0,0.03)] transition-all duration-150 hover:border-[#007AFF]/40 hover:shadow-[0_8px_24px_rgba(0,0,0,0.06)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007AFF]/40 md:col-span-2 lg:col-span-2"
        >
          <div>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-[#007AFF]/10 text-[#007AFF]">
                <FloatingClipboardIcon className="size-6" />
              </span>

              <div className="flex flex-wrap items-center gap-2">
                <Badge
                  variant="outline"
                  className="rounded-full border-[#E5E5EA] bg-[#F5F5F7] text-[11px] font-semibold text-[#1D1D1F] flex items-center gap-1"
                >
                  <Laptop className="size-3" strokeWidth={1.75} /> Windows Desktop Companion
                </Badge>
                <Badge
                  className={cn(
                    "rounded-full border-none text-[11px] font-semibold flex items-center gap-1",
                    entitled === false
                      ? "bg-[#FF9500]/12 text-[#B25000]"
                      : "bg-[#34C759]/12 text-[#248A3D]",
                  )}
                >
                  {entitled === false ? <Lock className="size-3" strokeWidth={1.75} /> : <Unlock className="size-3" strokeWidth={1.75} />}
                  {planLabel}
                </Badge>
              </div>
            </div>

            <h2 className="mt-4 text-xl font-bold tracking-tight text-[#1D1D1F] group-hover:text-[#007AFF] transition-colors">
              Floating Clipboard Manager
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#6E6E73]">
              Edge-docked Windows floating quick bar that captures text, images, and copied file
              references across Notepad, Microsoft Word, WhatsApp, Chrome, and Print Hub with
              local-first storage and native drag-and-drop.
            </p>

            {/* 3 Cohesive Category Preview Pills */}
            <div className="mt-5 grid grid-cols-3 gap-2.5">
              <div className="rounded-2xl border border-[#E5E5EA] bg-[#F5F5F7]/70 p-3">
                <FloatingClipboardIcon className="size-4 text-[#007AFF]" />
                <p className="mt-1.5 text-xs font-semibold text-[#1D1D1F]">Copy</p>
                <p className="text-[11px] text-[#6E6E73]">Text history</p>
              </div>
              <div className="rounded-2xl border border-[#E5E5EA] bg-[#F5F5F7]/70 p-3">
                <ImagesAndFilesIcon className="size-4 text-[#34C759]" />
                <p className="mt-1.5 text-xs font-semibold text-[#1D1D1F]">Images & Files</p>
                <p className="text-[11px] text-[#6E6E73]">Bitmaps & PDFs</p>
              </div>
              <div className="rounded-2xl border border-[#E5E5EA] bg-[#F5F5F7]/70 p-3">
                <PinnedVaultIcon className="size-4 text-[#FF9500]" />
                <p className="mt-1.5 text-xs font-semibold text-[#1D1D1F]">Pinned</p>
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
