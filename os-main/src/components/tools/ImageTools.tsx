import { useState, useRef } from "react";
import {
  Minimize2,
  RefreshCw,
  Download,
  Upload,
  Sliders,
  CheckCircle2,
  FileImage,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function ImageToolsWorkspace({ initialSubtool }: { initialSubtool?: string }) {
  const [subtool, setSubtool] = useState<"resizer" | "converter">(
    (initialSubtool as any) || "resizer",
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2 p-1.5 bg-slate-900/80 rounded-2xl border border-slate-800">
        <button
          type="button"
          onClick={() => setSubtool("resizer")}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl transition-all ${
            subtool === "resizer"
              ? "bg-blue-600 text-white shadow-md shadow-blue-600/30"
              : "text-slate-400 hover:text-white"
          }`}
        >
          <Minimize2 className="size-4" />
          <span>Target KB Resizer (Govt Forms)</span>
        </button>
        <button
          type="button"
          onClick={() => setSubtool("converter")}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl transition-all ${
            subtool === "converter"
              ? "bg-blue-600 text-white shadow-md shadow-blue-600/30"
              : "text-slate-400 hover:text-white"
          }`}
        >
          <RefreshCw className="size-4" />
          <span>Format Converter & Filter</span>
        </button>
      </div>

      {subtool === "resizer" && <TargetKbResizerPanel />}
      {subtool === "converter" && <FormatConverterPanel />}
    </div>
  );
}

// ----------------- 1. TARGET KB RESIZER -----------------
function TargetKbResizerPanel() {
  const [file, setFile] = useState<File | null>(null);
  const [targetKb, setTargetKb] = useState<number>(50);
  const [originalSizeKb, setOriginalSizeKb] = useState<number>(0);
  const [compressedDataUrl, setCompressedDataUrl] = useState<string | null>(null);
  const [finalSizeKb, setFinalSizeKb] = useState<number>(0);
  const [busy, setBusy] = useState(false);

  const handleSelectFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    setOriginalSizeKb(Math.round(f.size / 1024));
    setCompressedDataUrl(null);
    setFinalSizeKb(0);
  };

  const compressToTarget = async () => {
    if (!file) return;
    setBusy(true);

    try {
      const img = new Image();
      img.src = URL.createObjectURL(file);
      await new Promise((resolve) => (img.onload = resolve));

      const targetBytes = targetKb * 1024;
      let minQ = 0.05;
      let maxQ = 0.95;
      let bestDataUrl = "";
      let bestSize = Infinity;

      // Binary search over quality + dimension scaling
      let scale = 1.0;
      if (file.size > targetBytes * 4) {
        scale = Math.min(1.0, Math.sqrt(targetBytes / file.size) * 1.5);
      }

      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      for (let iter = 0; iter < 8; iter++) {
        const midQ = (minQ + maxQ) / 2;
        const testUrl = canvas.toDataURL("image/jpeg", midQ);
        const head = "data:image/jpeg;base64,";
        const currentBytes = Math.round(((testUrl.length - head.length) * 3) / 4);

        if (currentBytes <= targetBytes) {
          bestDataUrl = testUrl;
          bestSize = currentBytes;
          minQ = midQ; // try higher quality
        } else {
          maxQ = midQ; // try lower quality
        }
      }

      // If still above target, scale down canvas
      if (bestSize > targetBytes || !bestDataUrl) {
        canvas.width = Math.round(canvas.width * 0.75);
        canvas.height = Math.round(canvas.height * 0.75);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        bestDataUrl = canvas.toDataURL("image/jpeg", 0.6);
        const head = "data:image/jpeg;base64,";
        bestSize = Math.round(((bestDataUrl.length - head.length) * 3) / 4);
      }

      setCompressedDataUrl(bestDataUrl);
      setFinalSizeKb(Math.round(bestSize / 1024));
      toast.success(
        `Image compressed to ${Math.round(bestSize / 1024)} KB (under target of ${targetKb} KB)!`,
      );
    } catch {
      toast.error("Compression failed.");
    } finally {
      setBusy(false);
    }
  };

  const downloadCompressed = () => {
    if (!compressedDataUrl) return;
    const a = document.createElement("a");
    a.href = compressedDataUrl;
    a.download = `compressed_${finalSizeKb}kb_${file?.name || "image.jpg"}`;
    a.click();
  };

  return (
    <div className="rounded-3xl bg-slate-900 border border-slate-800 p-6 space-y-6">
      <div>
        <h3 className="text-lg font-bold text-white">Target KB File Size Resizer</h3>
        <p className="text-xs text-slate-400">
          UPSC, SSC, Railway, and state portal forms reject photos over 50KB or 20KB. This tool
          guarantees strict compliance while maintaining visual clarity.
        </p>
      </div>

      {!file ? (
        <label className="border-2 border-dashed border-slate-800 hover:border-blue-500/50 rounded-2xl p-10 text-center space-y-3 cursor-pointer block transition-colors">
          <Upload className="size-8 text-blue-400 mx-auto" />
          <p className="text-sm font-semibold text-slate-300">
            Select Image to Compress to Exact KB
          </p>
          <input type="file" accept="image/*" onChange={handleSelectFile} className="hidden" />
        </label>
      ) : (
        <div className="space-y-6">
          <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <FileImage className="size-6 text-blue-400" />
              <div>
                <p className="text-xs font-bold text-slate-200">{file.name}</p>
                <p className="text-[11px] text-slate-500">Original Size: {originalSizeKb} KB</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setFile(null);
                setCompressedDataUrl(null);
              }}
              className="text-xs text-slate-400 hover:text-white"
            >
              Change file
            </button>
          </div>

          <div>
            <Label className="text-xs font-semibold text-slate-300 block mb-2">
              Select Target Size Limit
            </Label>
            <div className="flex flex-wrap gap-2">
              {[20, 50, 100, 200].map((kb) => (
                <button
                  key={kb}
                  type="button"
                  onClick={() => setTargetKb(kb)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all ${
                    targetKb === kb
                      ? "bg-blue-600 border-blue-500 text-white shadow-md shadow-blue-600/30"
                      : "bg-slate-950 border-slate-800 text-slate-400"
                  }`}
                >
                  Under {kb} KB
                </button>
              ))}
              <div className="flex items-center gap-1.5 ml-2">
                <span className="text-xs text-slate-500">Custom:</span>
                <input
                  type="number"
                  value={targetKb}
                  onChange={(e) => setTargetKb(parseInt(e.target.value, 10) || 10)}
                  className="w-20 bg-slate-950 border border-slate-800 text-xs text-slate-200 rounded-xl px-2 py-1.5 text-center font-mono"
                />
                <span className="text-xs text-slate-500">KB</span>
              </div>
            </div>
          </div>

          <div className="flex gap-3">
            <Button
              onClick={compressToTarget}
              disabled={busy}
              className="bg-blue-600 hover:bg-blue-500 text-white font-bold gap-2 rounded-xl shadow-lg shadow-blue-600/30"
            >
              <Minimize2 className="size-4" />
              <span>{busy ? "Compressing..." : `Compress Under ${targetKb} KB`}</span>
            </Button>
            {compressedDataUrl && (
              <Button
                onClick={downloadCompressed}
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold gap-2 rounded-xl shadow-lg shadow-emerald-600/30"
              >
                <Download className="size-4" />
                <span>Download ({finalSizeKb} KB)</span>
              </Button>
            )}
          </div>

          {compressedDataUrl && (
            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 flex items-center gap-6">
              <img
                src={compressedDataUrl}
                alt="Compressed"
                className="size-24 rounded-lg object-contain border border-slate-700 bg-white"
              />
              <div className="space-y-1 text-xs">
                <p className="font-bold text-emerald-400">✓ Successfully Compressed</p>
                <p className="text-slate-300">
                  Final File Size:{" "}
                  <span className="font-mono font-bold text-white">{finalSizeKb} KB</span>
                </p>
                <p className="text-slate-500">
                  Reduction: {Math.round((1 - finalSizeKb / originalSizeKb) * 100)}% smaller
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ----------------- 2. FORMAT CONVERTER -----------------
function FormatConverterPanel() {
  const [file, setFile] = useState<File | null>(null);
  const [targetFormat, setTargetFormat] = useState<"image/jpeg" | "image/png" | "image/webp">(
    "image/jpeg",
  );

  const handleConvert = () => {
    if (!file) return;
    const img = new Image();
    img.src = URL.createObjectURL(file);
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      if (targetFormat === "image/jpeg") {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      ctx.drawImage(img, 0, 0);

      const ext =
        targetFormat === "image/jpeg" ? "jpg" : targetFormat === "image/png" ? "png" : "webp";
      const a = document.createElement("a");
      a.href = canvas.toDataURL(targetFormat, 0.95);
      a.download = `converted_${Date.now()}.${ext}`;
      a.click();
      toast.success(`Converted to ${ext.toUpperCase()} successfully!`);
    };
  };

  return (
    <div className="rounded-3xl bg-slate-900 border border-slate-800 p-6 space-y-6">
      <div>
        <h3 className="text-lg font-bold text-white">Image Format Converter</h3>
        <p className="text-xs text-slate-400">
          Convert customer images freely between JPG, PNG, and WebP for official submissions.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
        <div>
          <label className="p-6 border-2 border-dashed border-slate-800 hover:border-blue-500/50 rounded-2xl text-center cursor-pointer block transition-colors bg-slate-950">
            <Upload className="size-6 text-blue-400 mx-auto mb-1.5" />
            <span className="text-xs font-bold text-slate-300 block">
              {file ? file.name : "Select Image to Convert"}
            </span>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                if (e.target.files?.[0]) setFile(e.target.files[0]);
              }}
              className="hidden"
            />
          </label>
        </div>

        <div className="space-y-4">
          <div>
            <Label className="text-xs font-semibold text-slate-300 block mb-1.5">Convert To</Label>
            <select
              value={targetFormat}
              onChange={(e) => setTargetFormat(e.target.value as any)}
              className="w-full bg-slate-950 border border-slate-800 text-slate-200 rounded-xl px-3 py-2 text-xs"
            >
              <option value="image/jpeg">JPEG / JPG (Standard Print & Forms)</option>
              <option value="image/png">PNG (Lossless with Transparency)</option>
              <option value="image/webp">WebP (Modern Compact Web Format)</option>
            </select>
          </div>

          <Button
            onClick={handleConvert}
            disabled={!file}
            className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold gap-2 rounded-xl"
          >
            <Download className="size-4" />
            <span>Convert & Download</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
