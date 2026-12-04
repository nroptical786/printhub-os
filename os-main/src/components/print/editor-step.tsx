import { motion } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  Contrast,
  FlipHorizontal2,
  Loader2,
  Palette,
  RotateCcw,
  RotateCw,
  Sparkles,
  Sun,
  Undo2,
  WandSparkles,
} from "lucide-react";
import { degrees, PDFDocument } from "pdf-lib";
import { useState } from "react";
import { toast } from "sonner";

import { StepShell } from "@/components/print/step-shell";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { usePrintSession } from "@/lib/print/store";
import type { PageEdit, PrintFile } from "@/lib/print/types";
import { cn } from "@/lib/utils";

function isEdited(edit: PageEdit): boolean {
  return (
    edit.rotate % 360 !== 0 ||
    edit.flipH ||
    edit.brightness !== 100 ||
    edit.contrast !== 100 ||
    edit.saturation !== 100 ||
    edit.grayscale
  );
}

async function bakeImageEdit(file: PrintFile): Promise<{ file: File; preview: string } | null> {
  if (!file.preview) return null;
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = reject;
    el.src = file.preview!;
  });

  const rad = ((file.edit.rotate % 360) * Math.PI) / 180;
  const swap = Math.abs(file.edit.rotate % 180) === 90;
  const width = swap ? img.naturalHeight : img.naturalWidth;
  const height = swap ? img.naturalWidth : img.naturalHeight;

  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, width);
  canvas.height = Math.max(1, height);
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.filter = `brightness(${file.edit.brightness}%) contrast(${file.edit.contrast}%) saturate(${
    file.edit.grayscale ? 0 : file.edit.saturation
  }%)`;
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.rotate(rad);
  if (file.edit.flipH) ctx.scale(-1, 1);
  ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png", 0.92));
  if (!blob) return null;
  const baseName = file.name.replace(/\.[^.]+$/, "");
  const editedFile = new File([blob], `${baseName}-edited.png`, { type: "image/png" });
  const preview = canvas.toDataURL("image/png", 0.9);
  return { file: editedFile, preview };
}

async function bakePdfRotation(file: PrintFile): Promise<File | null> {
  if (!file.file || file.file.type !== "application/pdf") return null;
  const deg = ((file.edit.rotate % 360) + 360) % 360;
  if (deg === 0) return null;
  const buf = await file.file.arrayBuffer();
  const doc = await PDFDocument.load(buf, { ignoreEncryption: true });
  for (const page of doc.getPages()) {
    const cur = page.getRotation().angle;
    page.setRotation(degrees((cur + deg) % 360));
  }
  const bytes = await doc.save();
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return new File([copy.buffer], file.name, { type: "application/pdf" });
}

export function EditorStep() {
  const {
    files,
    activeFileId,
    setActiveFile,
    moveFile,
    updateEdit,
    resetEdit,
    replaceEditedFile,
    goTo,
  } = usePrintSession();
  const active = files.find((f) => f.id === activeFileId) ?? files[0];
  const [undoStack, setUndoStack] = useState<Record<string, PageEdit[]>>({});
  const [saving, setSaving] = useState(false);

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
  const historyForActive = undoStack[active.id] ?? [];

  const applyEdit = (patch: Partial<PageEdit>) => {
    setUndoStack((prev) => ({
      ...prev,
      [active.id]: [...(prev[active.id] ?? []).slice(-14), { ...edit }],
    }));
    updateEdit(active.id, patch);
  };

  const handleUndo = () => {
    const stack = undoStack[active.id] ?? [];
    const last = stack[stack.length - 1];
    if (!last) return;
    setUndoStack((prev) => ({ ...prev, [active.id]: stack.slice(0, -1) }));
    updateEdit(active.id, last);
  };

  const handleSaveAndContinue = async () => {
    const editedFiles = files.filter((f) => isEdited(f.edit));
    if (editedFiles.length === 0) {
      goTo("settings");
      return;
    }

    setSaving(true);
    try {
      for (const f of editedFiles) {
        if (f.preview) {
          const baked = await bakeImageEdit(f);
          if (baked) {
            const ok = await replaceEditedFile(f.id, baked.file, baked.preview);
            if (!ok) throw new Error(`Failed to upload edited ${f.name}`);
          }
        } else if (f.file?.type === "application/pdf" && f.edit.rotate % 360 !== 0) {
          const bakedPdf = await bakePdfRotation(f);
          if (bakedPdf) {
            const ok = await replaceEditedFile(f.id, bakedPdf);
            if (!ok) throw new Error(`Failed to upload rotated ${f.name}`);
          }
        }
      }
      toast.success("Document edits saved for printing");
      goTo("settings");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save edits");
    } finally {
      setSaving(false);
    }
  };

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
        <Button
          variant="hero"
          size="xl"
          className="w-full"
          disabled={saving}
          onClick={() => void handleSaveAndContinue()}
        >
          {saving ? <Loader2 className="size-4 animate-spin" /> : null}
          {saving ? "Saving edited document..." : "Save & continue to print settings"}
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
            <div className="px-8 py-16 text-center" style={{ transform: `rotate(${edit.rotate}deg)` }}>
              <span className="text-3xl font-extrabold text-primary/50">
                {active.name.split(".").pop()?.toUpperCase().slice(0, 4) ?? "DOC"}
              </span>
              <p className="mt-3 text-sm font-semibold">
                {active.pages} {active.pages === 1 ? "page" : "pages"} ready for printing
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                PDF rotation is applied directly to the printable file.
              </p>
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="surface-card p-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Transform
              </p>
              {historyForActive.length > 0 && (
                <button
                  type="button"
                  onClick={handleUndo}
                  className="text-xs font-semibold text-primary hover:underline"
                >
                  Undo last
                </button>
              )}
            </div>
            <div className="mt-3 grid grid-cols-4 gap-2">
              {[
                {
                  icon: RotateCcw,
                  label: "Rotate left",
                  run: () => applyEdit({ rotate: edit.rotate - 90 }),
                },
                {
                  icon: RotateCw,
                  label: "Rotate right",
                  run: () => applyEdit({ rotate: edit.rotate + 90 }),
                },
                {
                  icon: FlipHorizontal2,
                  label: "Flip",
                  run: () => applyEdit({ flipH: !edit.flipH }),
                },
                {
                  icon: Undo2,
                  label: "Reset",
                  run: () => {
                    setUndoStack((prev) => ({ ...prev, [active.id]: [] }));
                    resetEdit(active.id);
                  },
                },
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
                  onValueChange={([value]) => applyEdit({ [control.key]: value ?? 100 })}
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
                onCheckedChange={(checked) => applyEdit({ grayscale: checked })}
              />
            </label>

            <Button
              variant="glass"
              className="w-full"
              onClick={() => {
                applyEdit({ brightness: 108, contrast: 118, saturation: 104 });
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
        <div className="no-scrollbar mt-4 flex gap-3 overflow-x-auto pb-1">
          {files.map((file, idx) => (
            <div key={file.id} className="flex shrink-0 flex-col items-center gap-1">
              <button
                type="button"
                onClick={() => setActiveFile(file.id)}
                className={cn(
                  "flex size-20 items-center justify-center overflow-hidden rounded-2xl border-2 bg-primary-soft/60 transition-all",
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
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => moveFile(file.id, -1)}
                  className="rounded-md p-1 text-muted-foreground hover:bg-muted disabled:opacity-30"
                  aria-label="Move earlier"
                >
                  <ArrowLeft className="size-3" />
                </button>
                <span className="text-[10px] font-semibold text-muted-foreground">#{idx + 1}</span>
                <button
                  type="button"
                  disabled={idx === files.length - 1}
                  onClick={() => moveFile(file.id, 1)}
                  className="rounded-md p-1 text-muted-foreground hover:bg-muted disabled:opacity-30"
                  aria-label="Move later"
                >
                  <ArrowRight className="size-3" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </StepShell>
  );
}
