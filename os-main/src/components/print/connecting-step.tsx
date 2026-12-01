import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Check } from "lucide-react";

import { LogoMark } from "@/components/brand/logo";
import { usePrintSession } from "@/lib/print/store";
import { cn } from "@/lib/utils";

const messages = [
  "Connecting...",
  "Preparing your print workspace...",
  "Checking shop configuration...",
  "Loading pricing...",
  "Preparing secure upload...",
];

export function ConnectingStep() {
  const { shop, goTo } = usePrintSession();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const ticker = window.setInterval(() => {
      setIndex((i) => Math.min(messages.length - 1, i + 1));
    }, 750);
    const done = window.setTimeout(() => goTo("upload"), 3800);
    return () => {
      window.clearInterval(ticker);
      window.clearTimeout(done);
    };
  }, [goTo]);

  return (
    <div className="flex min-h-[75vh] flex-col items-center justify-center px-6 text-center">
      <div className="relative">
        <motion.span
          className="absolute inset-0 -m-6 rounded-full bg-primary/25 blur-2xl"
          animate={{ opacity: [0.4, 0.9, 0.4], scale: [0.9, 1.1, 0.9] }}
          transition={{ duration: 2, repeat: Infinity }}
        />
        <motion.div
          className="relative"
          animate={{ scale: [1, 1.06, 1] }}
          transition={{ duration: 1.6, repeat: Infinity }}
        >
          <LogoMark className="size-24 rounded-4xl" />
        </motion.div>
        <motion.span
          className="absolute -inset-4 rounded-full border-[3px] border-primary/25 border-t-primary"
          animate={{ rotate: 360 }}
          transition={{ duration: 1.1, repeat: Infinity, ease: "linear" }}
        />
      </div>

      <h1 className="mt-10 text-2xl font-extrabold">{shop?.name ?? "Connecting"}</h1>
      <p className="mt-1 text-sm text-muted-foreground">{shop?.area}</p>

      <ul className="mt-8 w-full max-w-xs space-y-2 text-left">
        {messages.map((message, i) => (
          <li
            key={message}
            className={cn(
              "flex items-center gap-2.5 text-sm transition-opacity",
              i <= index ? "opacity-100" : "opacity-35",
            )}
          >
            <span
              className={cn(
                "flex size-5 items-center justify-center rounded-full",
                i < index ? "bg-success text-success-foreground" : "bg-primary-soft text-primary",
              )}
            >
              {i < index ? (
                <Check className="size-3" />
              ) : (
                <span className="size-1.5 rounded-full bg-current" />
              )}
            </span>
            <span className="font-medium">{message}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
