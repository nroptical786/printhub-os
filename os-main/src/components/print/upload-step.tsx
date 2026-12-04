import { useRef, useState } from "react";
import { motion } from "motion/react";
import { Camera, FileUp, Images, ScanLine, Trash2 } from "lucide-react";
import { toast } from "sonner";

import uploadIllustration from "@/assets/illus-upload.webp";
import { StepShell } from "@/components/print/step-shell";
import { Button } from "@/components/ui/button";
import { acceptedTypes, usePrintSession } from "@/lib/print/store";
import { formatBytes } from "@/lib/print/pricing";
import { cn } from "@/lib/utils";

const MAX_MB = 25;

export function UploadStep() {
  const { files, addFiles, removeFile, goTo, shop } = usePrintSession();
  const fileInput = useRef<HTMLInputElement | null>(null);
  const cameraInput = useRef<HTMLInputElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);

  async function handle(list: FileList | null) {
    if (!list?.length) return;
    const incoming = Array.from(list);
    const tooBig = incoming.filter((f) => f.size > MAX_MB * 1024 * 1024);
    const valid = incoming.filter((f) => f.size <= MAX_MB * 1024 * 1024);
    if (tooBig.length) toast.error(`${tooBig.length} file(s) exceed the ${MAX_MB} MB limit.`);
    if (!valid.length) return;
    setBusy(true);
    const res = await addFiles(valid);
    setBusy(false);
    if (res.ok) {
      toast.success(`${valid.length} file(s) uploaded`);
    } else {
      toast.error(res.error || "Upload failed. Please try again.");
    }
  }

  const actions = [
    { icon: FileUp, label: "Upload Files", onClick: () => fileInput.current?.click() },
    { icon: Camera, label: "Camera", onClick: () => cameraInput.current?.click() },
    { icon: Images, label: "Gallery", onClick: () => fileInput.current?.click() },
    { icon: ScanLine, label: "Scan Document", onClick: () => cameraInput.current?.click() },
  ];

  return (
    <StepShell
      step="upload"
      title="Upload Documents"
      subtitle={shop ? `${shop.name} · PIN ${shop.pin}` : undefined}
      onBack={() => goTo("pin")}
      footer={
        <Button
          variant="hero"
          size="xl"
          className="w-full"
          disabled={files.length === 0 || busy}
          onClick={() => goTo("processing")}
        >
          {files.length === 0
            ? "Add at least one file"
            : `Continue with ${files.length} file${files.length > 1 ? "s" : ""}`}
        </Button>
      }
    >
      <input
        ref={fileInput}
        type="file"
        multiple
        accept={acceptedTypes}
        className="hidden"
        onChange={(e) => void handle(e.target.files)}
      />
      <input
        ref={cameraInput}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(e) => void handle(e.target.files)}
      />

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          void handle(e.dataTransfer.files);
        }}
        className={cn(
          "surface-card flex flex-col items-center px-6 py-8 text-center transition-all",
          dragging && "border-primary shadow-glow",
        )}
      >
        <img
          src={uploadIllustration}
          alt="Documents uploading to the cloud"
          width={912}
          height={800}
          loading="lazy"
          className="w-40"
        />
        <p className="mt-3 text-base font-bold">Drop files here or pick a source</p>
        <p className="mt-1 text-xs text-muted-foreground">
          PDF, DOC, DOCX, PNG, JPG, JPEG, WEBP, HEIC · up to {MAX_MB} MB each
        </p>

        <div className="mt-6 grid w-full grid-cols-2 gap-2 sm:grid-cols-4">
          {actions.map((action) => (
            <button
              key={action.label}
              type="button"
              onClick={action.onClick}
              className="glass flex flex-col items-center gap-2 rounded-3xl px-3 py-4 transition-all hover:-translate-y-0.5 hover:shadow-float active:scale-[0.97]"
            >
              <action.icon className="size-6 text-primary" />
              <span className="text-xs font-semibold">{action.label}</span>
            </button>
          ))}
        </div>
      </div>

      {busy && (
        <div className="surface-card mt-4 p-4">
          <div className="shimmer h-3 w-full rounded-full" />
          <p className="mt-2 text-xs font-semibold text-muted-foreground">Reading your files…</p>
        </div>
      )}

      {files.length > 0 && (
        <div className="mt-4 space-y-2">
          {files.map((file, i) => (
            <motion.div
              key={file.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              className="surface-card flex items-center gap-3 p-3"
            >
              <div className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-primary-soft">
                {file.preview ? (
                  <img src={file.preview} alt="" className="size-full object-cover" />
                ) : (
                  <span className="text-[10px] font-extrabold text-primary">
                    {file.name.split(".").pop()?.toUpperCase().slice(0, 4) ?? "DOC"}
                  </span>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold">{file.name}</p>
                <p className="text-xs text-muted-foreground">
                  {file.pages} page{file.pages > 1 ? "s" : ""} · {formatBytes(file.size)}
                </p>
              </div>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={`Remove ${file.name}`}
                onClick={() => removeFile(file.id)}
              >
                <Trash2 className="text-destructive" />
              </Button>
            </motion.div>
          ))}
        </div>
      )}
    </StepShell>
  );
}
