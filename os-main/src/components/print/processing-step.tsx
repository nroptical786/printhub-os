import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Check, FileSearch } from "lucide-react";

import { usePrintSession } from "@/lib/print/store";
import { cn } from "@/lib/utils";

const stages = [
  "Verifying documents",
  "Reading pages",
  "Counting pages",
  "Optimizing preview",
  "Preparing editor",
];

export function ProcessingStep() {
  const { goTo, files } = usePrintSession();
  const [stage, setStage] = useState(0);

  useEffect(() => {
    const ticker = window.setInterval(() => setStage((s) => Math.min(stages.length, s + 1)), 520);
    const done = window.setTimeout(() => goTo("preview"), 2800);
    return () => {
      window.clearInterval(ticker);
      window.clearTimeout(done);
    };
  }, [goTo]);

  const progress = (stage / stages.length) * 100;

  return (
    <div className="mx-auto flex min-h-[70vh] w-full max-w-md flex-col items-center justify-center px-4 text-center">
      <motion.span
        className="gradient-primary flex size-20 items-center justify-center rounded-4xl text-primary-foreground shadow-glow"
        animate={{ scale: [1, 1.07, 1] }}
        transition={{ duration: 1.4, repeat: Infinity }}
      >
        <FileSearch className="size-9" />
      </motion.span>
      <h1 className="mt-6 text-2xl font-extrabold">Processing files</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        {files.length} document{files.length > 1 ? "s" : ""} · this takes a moment
      </p>

      <div className="mt-6 h-2 w-full overflow-hidden rounded-full bg-primary-soft">
        <motion.div
          className="gradient-primary h-full rounded-full"
          animate={{ width: `${progress}%` }}
          transition={{ type: "spring", stiffness: 160, damping: 26 }}
        />
      </div>

      <ul className="mt-6 w-full space-y-2 text-left">
        {stages.map((label, i) => (
          <li
            key={label}
            className={cn(
              "glass flex items-center gap-3 rounded-3xl px-4 py-3 text-sm font-medium transition-opacity",
              i <= stage ? "opacity-100" : "opacity-40",
            )}
          >
            <span
              className={cn(
                "flex size-5 items-center justify-center rounded-full",
                i < stage ? "bg-success text-success-foreground" : "bg-primary-soft text-primary",
              )}
            >
              {i < stage ? (
                <Check className="size-3" />
              ) : (
                <span className="size-1.5 rounded-full bg-current" />
              )}
            </span>
            {label}
          </li>
        ))}
      </ul>
    </div>
  );
}
