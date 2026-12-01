import { motion } from "motion/react";
import { ArrowDown, ArrowUp, Copy, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { StepShell } from "@/components/print/step-shell";
import { Button } from "@/components/ui/button";
import { usePrintSession } from "@/lib/print/store";
import { formatBytes } from "@/lib/print/pricing";

export function PreviewStep() {
  const { files, goTo, removeFile, renameFile, duplicateFile, moveFile, setActiveFile, shop } =
    usePrintSession();

  const totalPages = files.reduce((sum, f) => sum + f.pages, 0);

  return (
    <StepShell
      step="preview"
      title="Your documents"
      subtitle={`${files.length} file${files.length > 1 ? "s" : ""} · ${totalPages} pages · ${shop?.name ?? ""}`}
      onBack={() => goTo("upload")}
      footer={
        <div className="flex gap-2">
          <Button variant="glass" size="xl" className="flex-1" onClick={() => goTo("upload")}>
            <Plus />
            Upload more
          </Button>
          <Button
            variant="hero"
            size="xl"
            className="flex-[1.4]"
            disabled={files.length === 0}
            onClick={() => goTo("editor")}
          >
            Continue
          </Button>
        </div>
      }
    >
      <div className="grid gap-3 sm:grid-cols-2">
        {files.map((file, index) => (
          <motion.article
            key={file.id}
            layout
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            className="surface-card overflow-hidden"
          >
            <div className="flex h-40 items-center justify-center bg-primary-soft/50">
              {file.preview ? (
                <img
                  src={file.preview}
                  alt={file.name}
                  className="max-h-full w-full object-contain"
                  style={{
                    transform: `rotate(${file.edit.rotate}deg) scaleX(${file.edit.flipH ? -1 : 1})`,
                    filter: `brightness(${file.edit.brightness}%) contrast(${file.edit.contrast}%) saturate(${file.edit.grayscale ? 0 : file.edit.saturation}%)`,
                  }}
                />
              ) : (
                <span className="text-2xl font-extrabold text-primary/60">
                  {file.name.split(".").pop()?.toUpperCase().slice(0, 4) ?? "DOC"}
                </span>
              )}
            </div>
            <div className="p-4">
              <p className="truncate text-sm font-bold">{file.name}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {file.pages} page{file.pages > 1 ? "s" : ""} · {formatBytes(file.size)}
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                <Button
                  variant="glass"
                  size="sm"
                  onClick={() => {
                    setActiveFile(file.id);
                    goTo("editor");
                  }}
                >
                  <Pencil />
                  Edit
                </Button>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Rename"
                  onClick={() => {
                    const name = window.prompt("Rename file", file.name);
                    if (name?.trim()) {
                      renameFile(file.id, name.trim());
                      toast.success("File renamed");
                    }
                  }}
                >
                  <Pencil className="size-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Duplicate"
                  onClick={() => duplicateFile(file.id)}
                >
                  <Copy />
                </Button>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Move up"
                  disabled={index === 0}
                  onClick={() => moveFile(file.id, -1)}
                >
                  <ArrowUp />
                </Button>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Move down"
                  disabled={index === files.length - 1}
                  onClick={() => moveFile(file.id, 1)}
                >
                  <ArrowDown />
                </Button>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Delete"
                  onClick={() => removeFile(file.id)}
                >
                  <Trash2 className="text-destructive" />
                </Button>
              </div>
            </div>
          </motion.article>
        ))}
      </div>
    </StepShell>
  );
}
