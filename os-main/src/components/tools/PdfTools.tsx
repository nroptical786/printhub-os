import { useState, useRef } from "react";
import { PDFDocument, rgb, degrees, StandardFonts } from "pdf-lib";
import {
  FilePlus,
  Scissors,
  RotateCw,
  Stamp,
  Scan,
  Download,
  Printer,
  Upload,
  Trash2,
  CheckCircle2,
  FileText,
  Loader2,
  Sliders,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function PdfToolsWorkspace({ initialSubtool }: { initialSubtool?: string }) {
  const [subtool, setSubtool] = useState<"merge" | "split" | "rotate" | "watermark" | "autocrop">(
    (initialSubtool as any) || "merge",
  );

  return (
    <div className="space-y-6">
      {/* Subtool Tabs */}
      <div className="flex flex-wrap gap-2 p-1.5 bg-slate-900/80 rounded-2xl border border-slate-800">
        <button
          type="button"
          onClick={() => setSubtool("merge")}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl transition-all ${subtool === "merge"
              ? "bg-blue-600 text-white shadow-md shadow-blue-600/30"
              : "text-slate-400 hover:text-white"
            }`}
        >
          <FilePlus className="size-4" />
          <span>Merge PDF</span>
        </button>
        <button
          type="button"
          onClick={() => setSubtool("split")}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl transition-all ${subtool === "split"
              ? "bg-blue-600 text-white shadow-md shadow-blue-600/30"
              : "text-slate-400 hover:text-white"
            }`}
        >
          <Scissors className="size-4" />
          <span>Split & Extract</span>
        </button>
        <button
          type="button"
          onClick={() => setSubtool("rotate")}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl transition-all ${subtool === "rotate"
              ? "bg-blue-600 text-white shadow-md shadow-blue-600/30"
              : "text-slate-400 hover:text-white"
            }`}
        >
          <RotateCw className="size-4" />
          <span>Rotate & Delete Pages</span>
        </button>
        <button
          type="button"
          onClick={() => setSubtool("watermark")}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl transition-all ${subtool === "watermark"
              ? "bg-blue-600 text-white shadow-md shadow-blue-600/30"
              : "text-slate-400 hover:text-white"
            }`}
        >
          <Stamp className="size-4" />
          <span>Watermark PDF</span>
        </button>
        <button
          type="button"
          onClick={() => setSubtool("autocrop")}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl transition-all ${subtool === "autocrop"
              ? "bg-blue-600 text-white shadow-md shadow-blue-600/30"
              : "text-slate-400 hover:text-white"
            }`}
        >
          <Scan className="size-4" />
          <span>AI Doc Auto-Crop</span>
        </button>
      </div>

      {/* Workspace Panels */}
      {subtool === "merge" && <PdfMergePanel />}
      {subtool === "split" && <PdfSplitPanel />}
      {subtool === "rotate" && <PdfRotatePanel />}
      {subtool === "watermark" && <PdfWatermarkPanel />}
      {subtool === "autocrop" && <DocAutoCropPanel />}
    </div>
  );
}

// ----------------- 1. PDF MERGE -----------------
function PdfMergePanel() {
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);

  const handleAddFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFiles((prev) => [...prev, ...Array.from(e.target.files || [])]);
    }
  };

  const removeFile = (idx: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== idx));
  };

  const mergePdfs = async () => {
    if (files.length < 2) {
      toast.error("Please add at least 2 PDF files to merge.");
      return;
    }
    setBusy(true);
    try {
      const mergedPdf = await PDFDocument.create();
      for (const file of files) {
        const bytes = await file.arrayBuffer();
        const doc = await PDFDocument.load(bytes);
        const copiedPages = await mergedPdf.copyPages(doc, doc.getPageIndices());
        copiedPages.forEach((page) => mergedPdf.addPage(page));
      }
      const pdfBytes = await mergedPdf.save();
      const blob = new Blob([pdfBytes as any], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `merged_${Date.now()}.pdf`;
      a.click();
      toast.success(`Successfully merged ${files.length} PDFs!`);
    } catch (err: any) {
      toast.error(err.message || "Failed to merge PDFs. Ensure files are valid PDFs.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-3xl bg-slate-900 border border-slate-800 p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-bold text-white">Merge Multiple PDF Files</h3>
          <p className="text-xs text-slate-400">
            Drag or select PDF documents to combine into a single printable document.
          </p>
        </div>
        <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-all shadow-md shadow-blue-600/20">
          <Upload className="size-4" />
          <span>Add PDF Files</span>
          <input
            type="file"
            multiple
            accept="application/pdf"
            onChange={handleAddFiles}
            className="hidden"
          />
        </label>
      </div>

      {files.length === 0 ? (
        <div className="border-2 border-dashed border-slate-800 rounded-2xl p-10 text-center space-y-3">
          <div className="size-12 rounded-2xl bg-blue-500/10 text-blue-400 mx-auto flex items-center justify-center">
            <FileText className="size-6" />
          </div>
          <p className="text-sm font-semibold text-slate-300">No PDF files added yet</p>
          <p className="text-xs text-slate-500">
            Click &quot;Add PDF Files&quot; above to begin merging customer documents.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="text-xs font-semibold text-slate-400 flex justify-between">
            <span>Files to merge ({files.length}):</span>
            <button
              type="button"
              onClick={() => setFiles([])}
              className="text-red-400 hover:underline"
            >
              Clear all
            </button>
          </div>
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {files.map((file, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between p-3 rounded-xl bg-slate-950/70 border border-slate-800/80"
              >
                <div className="flex items-center gap-3">
                  <span className="text-xs font-mono font-bold text-slate-500 size-6 rounded-lg bg-slate-900 flex items-center justify-center">
                    {idx + 1}
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-slate-200 truncate max-w-sm">
                      {file.name}
                    </p>
                    <p className="text-[10px] text-slate-500">{(file.size / 1024).toFixed(1)} KB</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => removeFile(idx)}
                  className="text-slate-500 hover:text-red-400 p-1.5 transition-colors"
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-slate-800 flex justify-end">
            <Button
              onClick={mergePdfs}
              disabled={busy || files.length < 2}
              className="bg-blue-600 hover:bg-blue-500 text-white font-bold gap-2 px-6 rounded-xl shadow-lg shadow-blue-600/30"
            >
              {busy ? <Loader2 className="size-4 animate-spin" /> : <Download className="size-4" />}
              <span>Merge & Download PDF</span>
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

// ----------------- 2. PDF SPLIT & EXTRACT -----------------
function PdfSplitPanel() {
  const [file, setFile] = useState<File | null>(null);
  const [totalPages, setTotalPages] = useState<number>(0);
  const [pageRange, setPageRange] = useState<string>("1");
  const [busy, setBusy] = useState(false);

  const handleSelectFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    try {
      const bytes = await f.arrayBuffer();
      const doc = await PDFDocument.load(bytes);
      setTotalPages(doc.getPageCount());
      setPageRange(`1-${doc.getPageCount()}`);
    } catch {
      toast.error("Could not parse PDF. Ensure it is a valid document.");
    }
  };

  const extractPages = async () => {
    if (!file || totalPages === 0) return;
    setBusy(true);
    try {
      const bytes = await file.arrayBuffer();
      const doc = await PDFDocument.load(bytes);
      const newDoc = await PDFDocument.create();

      // Parse range e.g. "1, 3, 5-7"
      const selectedIndices = new Set<number>();
      const parts = pageRange.split(",");
      for (const p of parts) {
        const trimmed = p.trim();
        if (trimmed.includes("-")) {
            const nums = trimmed.split("-").map((n) => parseInt(n.trim(), 10));
            const start = nums[0];
            const end = nums[1];
            if (start !== undefined && end !== undefined && !isNaN(start) && !isNaN(end)) {
              for (let i = start; i <= end; i++) {
                if (i >= 1 && i <= totalPages) selectedIndices.add(i - 1);
              }
            }
          } else {
            const pageNum = parseInt(trimmed, 10);
            if (!isNaN(pageNum) && pageNum >= 1 && pageNum <= totalPages) {
              selectedIndices.add(pageNum - 1);
            }
          }
        }

        const indicesArray = Array.from(selectedIndices).sort((a, b) => a - b);
        if (indicesArray.length === 0) {
          toast.error("Please enter a valid page number or range.");
          setBusy(false);
          return;
        }

        const copied = await newDoc.copyPages(doc, indicesArray);
        copied.forEach((cp) => newDoc.addPage(cp));

        const pdfBytes = await newDoc.save();
        const blob = new Blob([pdfBytes as any], { type: "application/pdf" });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = `extracted_${file.name}`;
        a.click();
        toast.success(`Extracted ${indicesArray.length} pages successfully!`);
      } catch (err: any) {
        toast.error(err.message || "Extraction failed.");
      } finally {
        setBusy(false);
      }
    };

    return (
      <div className="rounded-3xl bg-slate-900 border border-slate-800 p-6 space-y-6">
        <div>
          <h3 className="text-lg font-bold text-white">Split & Extract PDF Pages</h3>
          <p className="text-xs text-slate-400">
            Extract individual pages or custom ranges (e.g. 1, 3, 5-8) into a separate document.
          </p>
        </div>

        {!file ? (
          <label className="border-2 border-dashed border-slate-800 hover:border-blue-500/50 rounded-2xl p-10 text-center space-y-3 cursor-pointer block transition-colors">
            <Upload className="size-8 text-blue-400 mx-auto" />
            <p className="text-sm font-semibold text-slate-300">Click to upload a PDF file</p>
            <p className="text-xs text-slate-500">Supports single and multi-page documents</p>
            <input
              type="file"
              accept="application/pdf"
              onChange={handleSelectFile}
              className="hidden"
            />
          </label>
        ) : (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <FileText className="size-6 text-blue-400" />
                <div>
                  <p className="text-xs font-bold text-slate-200">{file.name}</p>
                  <p className="text-[11px] text-slate-500">
                    Total: {totalPages} Pages • {(file.size / 1024).toFixed(1)} KB
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setFile(null);
                  setTotalPages(0);
                }}
                className="text-xs text-slate-400 hover:text-white"
              >
                Change file
              </button>
            </div>

            <div>
              <Label className="text-xs font-semibold text-slate-300 block mb-1.5">
                Pages to Extract (e.g. 1, 3, 5-8)
              </Label>
              <Input
                value={pageRange}
                onChange={(e) => setPageRange(e.target.value)}
                placeholder="e.g. 1, 3, 5-8"
                className="bg-slate-950 border-slate-800 text-slate-100 rounded-xl"
              />
            </div>

            <div className="flex justify-end pt-2">
              <Button
                onClick={extractPages}
                disabled={busy}
                className="bg-blue-600 hover:bg-blue-500 text-white font-bold gap-2 px-6 rounded-xl shadow-lg shadow-blue-600/30"
              >
                {busy ? <Loader2 className="size-4 animate-spin" /> : <Scissors className="size-4" />}
                <span>Extract & Download</span>
              </Button>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ----------------- 3. PDF ROTATE & DELETE -----------------
  function PdfRotatePanel() {
    const [file, setFile] = useState<File | null>(null);
    const [totalPages, setTotalPages] = useState<number>(0);
    const [targetPage, setTargetPage] = useState<number>(1);
    const [rotation, setRotation] = useState<number>(90);
    const [busy, setBusy] = useState(false);

    const handleSelectFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
      const f = e.target.files?.[0];
      if (!f) return;
      setFile(f);
      try {
        const bytes = await f.arrayBuffer();
        const doc = await PDFDocument.load(bytes);
        setTotalPages(doc.getPageCount());
        setTargetPage(1);
      } catch {
        toast.error("Could not read PDF.");
      }
    };

    const applyRotation = async () => {
      if (!file) return;
      setBusy(true);
      try {
        const bytes = await file.arrayBuffer();
        const doc = await PDFDocument.load(bytes);
        const page = doc.getPage(targetPage - 1);
        const currentRotation = page.getRotation().angle;
        page.setRotation(degrees((currentRotation + rotation) % 360));

        const pdfBytes = await doc.save();
        const blob = new Blob([pdfBytes as any], { type: "application/pdf" });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = `rotated_p${targetPage}_${file.name}`;
        a.click();
        toast.success(`Rotated page ${targetPage} by ${rotation}°!`);
      } catch (err: any) {
        toast.error(err.message || "Rotation failed.");
      } finally {
        setBusy(false);
      }
    };

    const deletePage = async () => {
      if (!file || totalPages <= 1) {
        toast.error("Cannot delete the only page in the document.");
        return;
      }
      setBusy(true);
      try {
        const bytes = await file.arrayBuffer();
        const doc = await PDFDocument.load(bytes);
        doc.removePage(targetPage - 1);

        const pdfBytes = await doc.save();
        const blob = new Blob([pdfBytes as any], { type: "application/pdf" });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = `deleted_p${targetPage}_${file.name}`;
        a.click();
        toast.success(`Page ${targetPage} deleted successfully!`);
        setTotalPages((prev) => prev - 1);
      } catch (err: any) {
        toast.error(err.message || "Delete failed.");
      } finally {
        setBusy(false);
      }
    };

    return (
      <div className="rounded-3xl bg-slate-900 border border-slate-800 p-6 space-y-6">
        <div>
          <h3 className="text-lg font-bold text-white">Rotate & Delete PDF Pages</h3>
          <p className="text-xs text-slate-400">
            Fix upside-down pages scanned by customer phones or delete blank filler pages.
          </p>
        </div>

        {!file ? (
          <label className="border-2 border-dashed border-slate-800 hover:border-blue-500/50 rounded-2xl p-10 text-center space-y-3 cursor-pointer block transition-colors">
            <Upload className="size-8 text-blue-400 mx-auto" />
            <p className="text-sm font-semibold text-slate-300">
              Select PDF to Rotate or Delete Pages
            </p>
            <input
              type="file"
              accept="application/pdf"
              onChange={handleSelectFile}
              className="hidden"
            />
          </label>
        ) : (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <FileText className="size-6 text-blue-400" />
                <div>
                  <p className="text-xs font-bold text-slate-200">{file.name}</p>
                  <p className="text-[11px] text-slate-500">{totalPages} Pages Available</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setFile(null)}
                className="text-xs text-slate-400 hover:text-white"
              >
                Change file
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label className="text-xs font-semibold text-slate-300 block mb-1.5">
                  Target Page (1 to {totalPages})
                </Label>
                <Input
                  type="number"
                  min={1}
                  max={totalPages}
                  value={targetPage}
                  onChange={(e) =>
                    setTargetPage(
                      Math.max(1, Math.min(totalPages, parseInt(e.target.value, 10) || 1)),
                    )
                  }
                  className="bg-slate-950 border-slate-800 text-slate-100 rounded-xl"
                />
              </div>
              <div>
                <Label className="text-xs font-semibold text-slate-300 block mb-1.5">
                  Rotation Angle
                </Label>
                <select
                  value={rotation}
                  onChange={(e) => setRotation(parseInt(e.target.value, 10))}
                  className="w-full bg-slate-950 border border-slate-800 text-slate-100 rounded-xl px-3 py-2 text-xs"
                >
                  <option value={90}>Rotate 90° Clockwise</option>
                  <option value={180}>Rotate 180° Upside Down</option>
                  <option value={270}>Rotate 270° (90° Counter-Clockwise)</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-3 justify-end">
              <Button
                type="button"
                variant="destructive"
                onClick={deletePage}
                disabled={busy || totalPages <= 1}
                className="gap-2 rounded-xl"
              >
                <Trash2 className="size-4" />
                <span>Delete Page {targetPage}</span>
              </Button>
              <Button
                onClick={applyRotation}
                disabled={busy}
                className="bg-blue-600 hover:bg-blue-500 text-white font-bold gap-2 rounded-xl shadow-lg shadow-blue-600/30"
              >
                <RotateCw className="size-4" />
                <span>Rotate Page {targetPage} & Save</span>
              </Button>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ----------------- 4. PDF WATERMARK -----------------
  function PdfWatermarkPanel() {
    const [file, setFile] = useState<File | null>(null);
    const [watermarkText, setWatermarkText] = useState("CONFIDENTIAL");
    const [opacity, setOpacity] = useState(0.25);
    const [fontSize, setFontSize] = useState(48);
    const [busy, setBusy] = useState(false);

    const handleSelectFile = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files?.[0]) setFile(e.target.files[0]);
    };

    const applyWatermark = async () => {
      if (!file || !watermarkText) return;
      setBusy(true);
      try {
        const bytes = await file.arrayBuffer();
        const doc = await PDFDocument.load(bytes);
        const font = await doc.embedFont(StandardFonts.HelveticaBold);
        const pages = doc.getPages();

        for (const page of pages) {
          const { width, height } = page.getSize();
          const textWidth = font.widthOfTextAtSize(watermarkText, fontSize);
          const textHeight = font.heightAtSize(fontSize);

          page.drawText(watermarkText, {
            x: width / 2 - textWidth / 2,
            y: height / 2 - textHeight / 2,
            size: fontSize,
            font,
            color: rgb(0.5, 0.5, 0.5),
            opacity,
            rotate: degrees(45),
          });
        }

        const pdfBytes = await doc.save();
        const blob = new Blob([pdfBytes as any], { type: "application/pdf" });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = `watermarked_${file.name}`;
        a.click();
        toast.success("Watermark applied successfully across all pages!");
      } catch (err: any) {
        toast.error(err.message || "Watermarking failed.");
      } finally {
        setBusy(false);
      }
    };

    return (
      <div className="rounded-3xl bg-slate-900 border border-slate-800 p-6 space-y-6">
        <div>
          <h3 className="text-lg font-bold text-white">Watermark PDF Document</h3>
          <p className="text-xs text-slate-400">
            Stamp confidential marks, shop branding, or copy disclaimers across all pages.
          </p>
        </div>

        {!file ? (
          <label className="border-2 border-dashed border-slate-800 hover:border-blue-500/50 rounded-2xl p-10 text-center space-y-3 cursor-pointer block transition-colors">
            <Upload className="size-8 text-blue-400 mx-auto" />
            <p className="text-sm font-semibold text-slate-300">Select PDF to Watermark</p>
            <input
              type="file"
              accept="application/pdf"
              onChange={handleSelectFile}
              className="hidden"
            />
          </label>
        ) : (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <FileText className="size-6 text-blue-400" />
                <p className="text-xs font-bold text-slate-200">{file.name}</p>
              </div>
              <button
                type="button"
                onClick={() => setFile(null)}
                className="text-xs text-slate-400 hover:text-white"
              >
                Change
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <Label className="text-xs font-semibold text-slate-300 block mb-1.5">
                  Watermark Text
                </Label>
                <Input
                  value={watermarkText}
                  onChange={(e) => setWatermarkText(e.target.value)}
                  placeholder="CONFIDENTIAL, COPY, SAMPLE..."
                  className="bg-slate-950 border-slate-800 text-slate-100 rounded-xl"
                />
              </div>
              <div>
                <Label className="text-xs font-semibold text-slate-300 block mb-1.5">
                  Opacity: {Math.round(opacity * 100)}%
                </Label>
                <input
                  type="range"
                  min="0.05"
                  max="0.8"
                  step="0.05"
                  value={opacity}
                  onChange={(e) => setOpacity(parseFloat(e.target.value))}
                  className="w-full accent-blue-500 mt-2"
                />
              </div>
              <div>
                <Label className="text-xs font-semibold text-slate-300 block mb-1.5">
                  Font Size: {fontSize}pt
                </Label>
                <input
                  type="range"
                  min="24"
                  max="72"
                  step="4"
                  value={fontSize}
                  onChange={(e) => setFontSize(parseInt(e.target.value, 10))}
                  className="w-full accent-blue-500 mt-2"
                />
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <Button
                onClick={applyWatermark}
                disabled={busy || !watermarkText}
                className="bg-blue-600 hover:bg-blue-500 text-white font-bold gap-2 px-6 rounded-xl shadow-lg shadow-blue-600/30"
              >
                <Stamp className="size-4" />
                <span>Stamp Watermark & Download</span>
              </Button>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ----------------- 5. DOC AUTO-CROP & STRAIGHTENER -----------------
  function DocAutoCropPanel() {
    const [imageSrc, setImageSrc] = useState<string | null>(null);
    const [filterMode, setFilterMode] = useState<"bw" | "grayscale" | "enhanced" | "original">("bw");
    const [brightness, setBrightness] = useState<number>(10);
    const [contrast, setContrast] = useState<number>(30);
    const canvasRef = useRef<HTMLCanvasElement | null>(null);

    const handleSelectImage = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        setImageSrc(reader.result as string);
      };
      reader.readAsDataURL(file);
    };

    const processAndDownload = () => {
      if (!imageSrc) return;
      const img = new Image();
      img.src = imageSrc;
      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        // Draw original
        ctx.drawImage(img, 0, 0);

        // Apply pixel thresholding for photocopy look
        if (filterMode === "bw" || filterMode === "grayscale" || filterMode === "enhanced") {
          const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const data = imgData.data;

          // Brightness & contrast multipliers
          const factor = (259 * (contrast + 255)) / (255 * (259 - contrast));

          for (let i = 0; i < data.length; i += 4) {
            let r = data[i];
            let g = data[i + 1];
            let b = data[i + 2];

            // Apply contrast
            r = factor * (r - 128) + 128 + brightness;
            g = factor * (g - 128) + 128 + brightness;
            b = factor * (b - 128) + 128 + brightness;

            // Grayscale
            const gray = 0.299 * r + 0.587 * g + 0.114 * b;

            if (filterMode === "bw") {
              // High contrast B&W photocopy threshold
              const val = gray > 140 ? 255 : 0;
              data[i] = val;
              data[i + 1] = val;
              data[i + 2] = val;
            } else if (filterMode === "grayscale") {
              data[i] = gray;
              data[i + 1] = gray;
              data[i + 2] = gray;
            } else {
              // Enhanced clarity
              data[i] = Math.min(255, Math.max(0, r));
              data[i + 1] = Math.min(255, Math.max(0, g));
              data[i + 2] = Math.min(255, Math.max(0, b));
            }
          }
          ctx.putImageData(imgData, 0, 0);
        }

        const link = document.createElement("a");
        link.href = canvas.toDataURL("image/jpeg", 0.95);
        link.download = `scanned_document_${Date.now()}.jpg`;
        link.click();
        toast.success("Document enhanced and downloaded!");
      };
    };

    return (
      <div className="rounded-3xl bg-slate-900 border border-slate-800 p-6 space-y-6">
        <div>
          <h3 className="text-lg font-bold text-white">AI Document Auto-Crop & Photocopy Filter</h3>
          <p className="text-xs text-slate-400">
            Transform mobile camera snaps of Aadhaar, marksheets, and bills into clean, printable B&W
            photocopy scans.
          </p>
        </div>

        {!imageSrc ? (
          <label className="border-2 border-dashed border-slate-800 hover:border-blue-500/50 rounded-2xl p-10 text-center space-y-3 cursor-pointer block transition-colors">
            <Scan className="size-8 text-blue-400 mx-auto" />
            <p className="text-sm font-semibold text-slate-300">
              Upload Phone Photo of Document / Bill
            </p>
            <p className="text-xs text-slate-500">JPG, PNG, WebP supported</p>
            <input type="file" accept="image/*" onChange={handleSelectImage} className="hidden" />
          </label>
        ) : (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
              {/* Live Preview */}
              <div className="rounded-2xl bg-slate-950 p-4 border border-slate-800 flex items-center justify-center max-h-80 overflow-hidden">
                <img
                  src={imageSrc}
                  alt="Document preview"
                  className="max-h-72 object-contain rounded-lg"
                  style={{
                    filter:
                      filterMode === "bw"
                        ? "grayscale(100%) contrast(200%) brightness(110%)"
                        : filterMode === "grayscale"
                          ? "grayscale(100%)"
                          : filterMode === "enhanced"
                            ? "contrast(130%) brightness(105%)"
                            : "none",
                  }}
                />
              </div>

              {/* Adjustments */}
              <div className="space-y-4">
                <div>
                  <Label className="text-xs font-semibold text-slate-300 block mb-2">
                    Photocopy Filter Mode
                  </Label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setFilterMode("bw")}
                      className={`px-3 py-2 text-xs font-bold rounded-xl border text-left transition-all ${filterMode === "bw"
                          ? "bg-blue-600 border-blue-500 text-white"
                          : "bg-slate-950 border-slate-800 text-slate-400"
                        }`}
                    >
                      📄 B&W Photocopy
                    </button>
                    <button
                      type="button"
                      onClick={() => setFilterMode("grayscale")}
                      className={`px-3 py-2 text-xs font-bold rounded-xl border text-left transition-all ${filterMode === "grayscale"
                          ? "bg-blue-600 border-blue-500 text-white"
                          : "bg-slate-950 border-slate-800 text-slate-400"
                        }`}
                    >
                      ⚙️ Smooth Grayscale
                    </button>
                    <button
                      type="button"
                      onClick={() => setFilterMode("enhanced")}
                      className={`px-3 py-2 text-xs font-bold rounded-xl border text-left transition-all ${filterMode === "enhanced"
                          ? "bg-blue-600 border-blue-500 text-white"
                          : "bg-slate-950 border-slate-800 text-slate-400"
                        }`}
                    >
                      ✨ Color Clarity
                    </button>
                    <button
                      type="button"
                      onClick={() => setFilterMode("original")}
                      className={`px-3 py-2 text-xs font-bold rounded-xl border text-left transition-all ${filterMode === "original"
                          ? "bg-blue-600 border-blue-500 text-white"
                          : "bg-slate-950 border-slate-800 text-slate-400"
                        }`}
                    >
                      Original Photo
                    </button>
                  </div>
                </div>

                <div>
                  <Label className="text-xs font-semibold text-slate-300 block mb-1">
                    Photocopy Contrast Boost: {contrast}%
                  </Label>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={contrast}
                    onChange={(e) => setContrast(parseInt(e.target.value, 10))}
                    className="w-full accent-blue-500"
                  />
                </div>

                <div>
                  <Label className="text-xs font-semibold text-slate-300 block mb-1">
                    Paper Whiteness: {brightness}%
                  </Label>
                  <input
                    type="range"
                    min="-30"
                    max="50"
                    value={brightness}
                    onChange={(e) => setBrightness(parseInt(e.target.value, 10))}
                    className="w-full accent-blue-500"
                  />
                </div>

                <div className="flex gap-2 pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setImageSrc(null)}
                    className="text-xs rounded-xl border-slate-700"
                  >
                    Upload Another
                  </Button>
                  <Button
                    onClick={processAndDownload}
                    className="flex-1 bg-blue-600 hover:bg-blue-500 text-white font-bold gap-2 rounded-xl shadow-lg shadow-blue-600/30"
                  >
                    <Download className="size-4" />
                    <span>Download Print-Ready Doc</span>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }
