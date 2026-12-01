import { motion } from "motion/react";
import {
  Contrast,
  FlipHorizontal2,
  Palette,
  RotateCcw,
  RotateCw,
  Sparkles,
  Sun,
  Undo2,
  WandSparkles,
} from "lucide-react";
import { toast } from "sonner";

import { StepShell } from "@/components/print/step-shell";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { usePrintSession } from "@/lib/print/store";
import { cn } from "@/lib/utils";

export function EditorStep() {
  const { files, activeFileId, setActiveFile, updateEdit, resetEdit, goTo } = usePrintSession();
  const active = files.find((f) => f.id === activeFileId) ?? files[0];

  if (!active) {
    return (
      <StepShell step="editor" title="Editor" onBack={() => goTo("upload")}>
        <div className="surface-card p-10 text-center">
          <p className="text-sm font-semibold">No documents to edit yet.</p>
          <Button variant="hero" className="mt-4" onClick={() => goTo("upload")}>
            Upload documents
          </Button>
        </div>
      </StepShell>
    );
  }

  const edit = active.edit;
  const previewStyle = {
    transform: `rotate(${edit.rotate}deg) scaleX(${edit.flipH ? -1 : 1})`,
    filter: `brightness(${edit.brightness}%) contrast(${edit.contrast}%) saturate(${edit.grayscale ? 0 : edit.saturation}%)`,
  };

  return (
    <StepShell
      step="editor"
      title="Editor"
      subtitle={active.name}
      onBack={() => goTo("preview")}
      footer={
        <Button variant="hero" size="xl" className="w-full" onClick={() => goTo("settings")}>
          Save & continue to print settings
        </Button>
      }
    >
      <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
        <div className="surface-card flex min-h-[320px] items-center justify-center overflow-hidden p-4">
          {active.preview ? (
            <motion.img
              key={active.id}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              src={active.preview}
              alt={active.name}
              style={previewStyle}
              className="max-h-[52vh] w-auto rounded-2xl object-contain shadow-soft transition-all duration-300"
            />
          ) : (
            <div className="px-8 py-16 text-center">
              <span className="text-3xl font-extrabold text-primary/50">
                {active.name.split(".").pop()?.toUpperCase().slice(0, 4) ?? "DOC"}
              </span>
              <p className="mt-3 text-sm font-semibold">Document ready for printing</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Page-level editing is available for images and scans.
              </p>
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="surface-card p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Transform
            </p>
            <div className="mt-3 grid grid-cols-4 gap-2">
              {[
                {
                  icon: RotateCcw,
                  label: "Rotate left",
                  run: () => updateEdit(active.id, { rotate: edit.rotate - 90 }),
                },
                {
                  icon: RotateCw,
                  label: "Rotate right",
                  run: () => updateEdit(active.id, { rotate: edit.rotate + 90 }),
                },
                {
                  icon: FlipHorizontal2,
                  label: "Flip",
                  run: () => updateEdit(active.id, { flipH: !edit.flipH }),
                },
                { icon: Undo2, label: "Reset", run: () => resetEdit(active.id) },
              ].map((tool) => (
                <button
                  key={tool.label}
                  type="button"
                  aria-label={tool.label}
                  onClick={tool.run}
                  className="glass flex flex-col items-center gap-1.5 rounded-2xl px-2 py-3 transition-all hover:-translate-y-0.5 active:scale-95"
                >
                  <tool.icon className="size-5 text-primary" />
                  <span className="text-[10px] font-semibold">{tool.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="surface-card space-y-5 p-5">
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Adjust
            </p>
            {[
              { icon: Sun, label: "Brightness", key: "brightness" as const },
              { icon: Contrast, label: "Contrast", key: "contrast" as const },
              { icon: Palette, label: "Saturation", key: "saturation" as const },
            ].map((control) => (
              <div key={control.key}>
                <div className="mb-2 flex items-center justify-between text-sm font-semibold">
                  <span className="flex items-center gap-2">
                    <control.icon className="size-4 text-primary" />
                    {control.label}
                  </span>
                  <span className="text-muted-foreground">{edit[control.key]}%</span>
                </div>
                <Slider
                  value={[edit[control.key]]}
                  min={40}
                  max={160}
                  step={1}
                  onValueChange={([value]) =>
                    updateEdit(active.id, { [control.key]: value ?? 100 })
                  }
                />
              </div>
            ))}

            <label className="glass flex items-center justify-between rounded-3xl px-4 py-3">
              <span className="flex items-center gap-2 text-sm font-semibold">
                <WandSparkles className="size-4 text-primary" />
                Grayscale
              </span>
              <Switch
                checked={edit.grayscale}
                onCheckedChange={(checked) => updateEdit(active.id, { grayscale: checked })}
              />
            </label>

            <Button
              variant="glass"
              className="w-full"
              onClick={() => {
                updateEdit(active.id, { brightness: 108, contrast: 118, saturation: 104 });
                toast.success("Auto enhance applied");
              }}
            >
              <Sparkles />
              Auto enhance
            </Button>
          </div>
        </div>
      </div>

      {files.length > 1 && (
        <div className="no-scrollbar mt-4 flex gap-2 overflow-x-auto pb-1">
          {files.map((file) => (
            <button
              key={file.id}
              type="button"
              onClick={() => setActiveFile(file.id)}
              className={cn(
                "flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-2 bg-primary-soft/60 transition-all",
                file.id === active.id ? "border-primary shadow-glow" : "border-transparent",
              )}
            >
              {file.preview ? (
                <img src={file.preview} alt={file.name} className="size-full object-cover" />
              ) : (
                <span className="text-[10px] font-extrabold text-primary">
                  {file.name.split(".").pop()?.toUpperCase().slice(0, 4)}
                </span>
              )}
            </button>
          ))}
        </div>
      )}
    </StepShell>
  );
}
