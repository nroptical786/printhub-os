import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { HelpCircle, Loader2, Headphones } from "lucide-react";
import { toast } from "sonner";

import pinIllustration from "@/assets/illus-pin.webp";
import { Button } from "@/components/ui/button";
import { usePrintSession } from "@/lib/print/store";
import { cn } from "@/lib/utils";

export function PinStep() {
  const { connect, connectWithQr } = usePrintSession();
  const [digits, setDigits] = useState(["", "", "", ""]);
  const [error, setError] = useState(false);
  const [checking, setChecking] = useState(false);
  const [qrStatus, setQrStatus] = useState<"idle" | "resolving" | "invalid">("idle");
  const [shopSlug, setShopSlug] = useState<string | undefined>(undefined);
  const inputs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const qr = params.get("qr");
      const slug = params.get("shop") || undefined;
      if (slug) setShopSlug(slug);
      if (qr) {
        setQrStatus("resolving");
        void connectWithQr(qr).then((shop) => {
          if (!shop) {
            setQrStatus("invalid");
            toast.error("This shop QR code is invalid or disabled. Enter shop PIN instead.");
          }
        });
        return;
      }
    }
    inputs.current[0]?.focus();
  }, [connectWithQr]);

  const pin = digits.join("");

  async function submit(candidate: string) {
    if (candidate.length !== 4) return;
    setChecking(true);
    setError(false);
    const shop = await connect(candidate, shopSlug);
    if (!shop) {
      setChecking(false);
      setError(true);
      setDigits(["", "", "", ""]);
      inputs.current[0]?.focus();
      toast.error("Wrong PIN. Please check with the shop counter.");
    }
  }

  function setDigit(index: number, value: string) {
    const clean = value.replace(/\D/g, "");
    if (!clean) {
      const next = [...digits];
      next[index] = "";
      setDigits(next);
      return;
    }
    const next = [...digits];
    clean.split("").forEach((char, offset) => {
      if (index + offset < 4) next[index + offset] = char;
    });
    setDigits(next);
    const focusIndex = Math.min(3, index + clean.length);
    inputs.current[focusIndex]?.focus();
    const joined = next.join("");
    if (next.every((entry) => entry !== "")) void submit(joined);
  }

  function onKeyDown(index: number, event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Backspace" && !digits[index] && index > 0) {
      inputs.current[index - 1]?.focus();
    }
  }

  return (
    <div className="mx-auto flex min-h-[70vh] w-full max-w-md flex-col items-center justify-center px-4 py-8">
        <div className="apple-card w-full px-6 py-8 text-center shadow-[0_8px_32px_rgba(0,0,0,0.05)]">
          <img
            src={pinIllustration}
            alt="Print shop counter with a PIN keypad"
            width={912}
            height={800}
            className="mx-auto -mt-2 w-40"
          />
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#1D1D1F] dark:text-white">
            {qrStatus === "resolving" ? "Connecting via Shop QR..." : "Enter Shop PIN"}
          </h1>
          <p className="mx-auto mt-1.5 max-w-xs text-sm text-[#6E6E73] dark:text-[#8E8E93]">
            {qrStatus === "resolving"
              ? "Verifying your shop QR access token..."
              : "Enter the 4-digit PIN provided by your print shop."}
          </p>

          <motion.div
            animate={error ? { x: [0, -10, 10, -6, 6, 0] } : { x: 0 }}
            transition={{ duration: 0.4 }}
            className="mt-7 flex justify-center gap-3"
          >
            {digits.map((digit, index) => (
              <input
                key={index}
                ref={(el) => {
                  inputs.current[index] = el;
                }}
                value={digit}
                onChange={(e) => setDigit(index, e.target.value)}
                onKeyDown={(e) => onKeyDown(index, e)}
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={4}
                aria-label={`PIN digit ${index + 1}`}
                disabled={checking}
                className={cn(
                  "size-14 sm:size-16 rounded-2xl border-2 bg-[#F5F5F7]/70 text-center text-2xl font-bold text-[#1D1D1F] outline-none transition-all",
                  error
                    ? "border-[#FF3B30] bg-[#FF3B30]/5"
                    : "border-[#E5E5EA] focus:border-[#007AFF] focus:bg-white focus:ring-2 focus:ring-[#007AFF]/20",
                )}
              />
            ))}
          </motion.div>

          {error && (
            <p className="mt-3 text-sm font-semibold text-destructive">
              That PIN doesn't match any shop.
            </p>
          )}

          <Button
            variant="hero"
            size="xl"
            className="mt-7 w-full"
            disabled={pin.length !== 4 || checking}
            onClick={() => void submit(pin)}
          >
            {checking ? <Loader2 className="animate-spin" /> : null}
            {checking ? "Verifying PIN" : "Connect"}
          </Button>

          <div className="mt-4 flex justify-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => toast.info("Demo PINs: 1234, 4321, 7788")}
            >
              <HelpCircle />
              Where is my PIN?
            </Button>
            <Button variant="ghost" size="sm" asChild>
              <a href="tel:+919000000000">
                <Headphones />
                Support
              </a>
            </Button>
          </div>
    </div>
    </div >
  );
}
