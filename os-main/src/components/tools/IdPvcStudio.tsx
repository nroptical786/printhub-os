import { useState, useRef, useEffect } from "react";
import {
  CreditCard,
  Download,
  Printer,
  Upload,
  CheckCircle2,
  Sliders,
  Sparkles,
  Layers,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

export function IdPvcStudioWorkspace() {
  const [frontImg, setFrontImg] = useState<string | null>(null);
  const [backImg, setBackImg] = useState<string | null>(null);
  const [layoutMode, setLayoutMode] = useState<
    "2_side_by_side" | "1_single" | "5_cards" | "10_cards"
  >("2_side_by_side");
  const [contrastBoost, setContrastBoost] = useState<number>(20);
  const [showCutLines, setShowCutLines] = useState<boolean>(true);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Render on changes
  useEffect(() => {
    if (!canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // A4 dimensions at 300 DPI: 2480 x 3508 pixels (210mm x 297mm)
    const mmToPx = (mm: number) => Math.round(mm * 11.811);
    const a4W = mmToPx(210);
    const a4H = mmToPx(297);

    // CR80 card dimensions: 85.6mm x 54mm
    const cardW = mmToPx(85.6);
    const cardH = mmToPx(54);

    canvas.width = a4W;
    canvas.height = a4H;

    // White paper
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, a4W, a4H);

    const fImage = frontImg ? new Image() : null;
    const bImage = backImg ? new Image() : null;

    if (fImage) fImage.src = frontImg!;
    if (bImage) bImage.src = backImg!;

    const drawCard = (x: number, y: number, img: HTMLImageElement | null, label: string) => {
      // Draw card background
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(x, y, cardW, cardH);

      if (img && img.complete) {
        ctx.save();
        ctx.filter = `contrast(${100 + contrastBoost}%) brightness(102%)`;
        ctx.drawImage(img, x, y, cardW, cardH);
        ctx.restore();
      } else {
        ctx.fillStyle = "#64748b";
        ctx.textAlign = "center";
        ctx.font = "bold 28px sans-serif";
        ctx.fillText(label, x + cardW / 2, y + cardH / 2);
      }

      // Border / cutting outline
      if (showCutLines) {
        ctx.strokeStyle = "#94a3b8";
        ctx.lineWidth = 2;
        ctx.setLineDash([8, 6]);
        ctx.strokeRect(x, y, cardW, cardH);
        ctx.setLineDash([]);
      }
    };

    const render = () => {
      if (layoutMode === "2_side_by_side") {
        // Front and back centered on top of A4
        const totalW = cardW * 2 + mmToPx(10);
        const startX = (a4W - totalW) / 2;
        const startY = mmToPx(40);

        drawCard(startX, startY, fImage, "FRONT SIDE (UPLOAD)");
        drawCard(startX + cardW + mmToPx(10), startY, bImage, "BACK SIDE (UPLOAD)");
      } else if (layoutMode === "1_single") {
        const startX = (a4W - cardW) / 2;
        const startY = mmToPx(40);
        drawCard(startX, startY, fImage, "FRONT SIDE (UPLOAD)");
      } else if (layoutMode === "5_cards") {
        // 5 cards stacked vertically
        const startX = (a4W - cardW) / 2;
        for (let i = 0; i < 5; i++) {
          const y = mmToPx(20 + i * 54);
          drawCard(startX, y, i % 2 === 0 ? fImage : bImage, `CARD ${i + 1}`);
        }
      } else if (layoutMode === "10_cards") {
        // 2 cols x 5 rows
        const gapX = mmToPx(10);
        const totalW = cardW * 2 + gapX;
        const startX = (a4W - totalW) / 2;
        for (let r = 0; r < 5; r++) {
          const y = mmToPx(15 + r * 54);
          drawCard(startX, y, fImage, `FRONT ${r + 1}`);
          drawCard(startX + cardW + gapX, y, bImage, `BACK ${r + 1}`);
        }
      }
    };

    if (fImage) fImage.onload = render;
    if (bImage) bImage.onload = render;
    render();
  }, [frontImg, backImg, layoutMode, contrastBoost, showCutLines]);

  const downloadSheet = () => {
    if (!canvasRef.current) return;
    const a = document.createElement("a");
    a.href = canvasRef.current.toDataURL("image/jpeg", 0.98);
    a.download = `pvc_id_card_sheet_${Date.now()}.jpg`;
    a.click();
    toast.success("CR80 ID card print sheet downloaded at 300 DPI!");
  };

  const printSheet = () => {
    if (!canvasRef.current) return;
    const dataUrl = canvasRef.current.toDataURL("image/jpeg", 0.98);
    const win = window.open("");
    if (win) {
      win.document.write(`
        <html>
          <head>
            <title>Print ID Card Sheet</title>
            <style>
              @page { size: A4; margin: 0; }
              body { margin: 0; display: flex; align-items: center; justify-content: center; }
              img { width: 100%; height: auto; }
            </style>
          </head>
          <body onload="window.print(); window.close();">
            <img src="${dataUrl}" />
          </body>
        </html>
      `);
      win.document.close();
    }
  };

  return (
    <div className="rounded-3xl bg-slate-900 border border-slate-800 p-6 space-y-6">
      <div>
        <h3 className="text-lg font-bold text-white">ID Card & PVC Print Studio (CR80 Standard)</h3>
        <p className="text-xs text-slate-400">
          Upload Front & Back of Aadhaar, PAN, Voter ID, or Driving License. Auto-aligns to standard
          85.6mm × 54mm with cutting guides.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Controls */}
        <div className="lg:col-span-5 space-y-4">
          {/* Upload Cards */}
          <div className="grid grid-cols-2 gap-3">
            <label className="p-4 rounded-2xl border-2 border-dashed border-slate-800 hover:border-blue-500/50 bg-slate-950 text-center cursor-pointer block transition-colors">
              <CreditCard className="size-6 text-blue-400 mx-auto mb-1.5" />
              <span className="text-xs font-bold text-slate-200 block">
                {frontImg ? "Front Uploaded ✓" : "Upload Front Side"}
              </span>
              <span className="text-[10px] text-slate-500">Aadhaar / Voter / PAN</span>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  const r = new FileReader();
                  r.onload = () => setFrontImg(r.result as string);
                  r.readAsDataURL(f);
                }}
                className="hidden"
              />
            </label>

            <label className="p-4 rounded-2xl border-2 border-dashed border-slate-800 hover:border-blue-500/50 bg-slate-950 text-center cursor-pointer block transition-colors">
              <CreditCard className="size-6 text-blue-400 mx-auto mb-1.5" />
              <span className="text-xs font-bold text-slate-200 block">
                {backImg ? "Back Uploaded ✓" : "Upload Back Side"}
              </span>
              <span className="text-[10px] text-slate-500">Address / QR Code</span>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  const r = new FileReader();
                  r.onload = () => setBackImg(r.result as string);
                  r.readAsDataURL(f);
                }}
                className="hidden"
              />
            </label>
          </div>

          <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
            <div>
              <Label className="text-xs font-semibold text-slate-300 block mb-1.5">
                Print Layout Preset
              </Label>
              <select
                value={layoutMode}
                onChange={(e) => setLayoutMode(e.target.value as any)}
                className="w-full bg-slate-900 border border-slate-800 text-slate-200 rounded-xl px-3 py-2 text-xs"
              >
                <option value="2_side_by_side">2 Cards (Front & Back Side-by-Side)</option>
                <option value="1_single">1 Card (Front Side Only)</option>
                <option value="5_cards">5 Cards (A4 Vertical Strip)</option>
                <option value="10_cards">10 Cards (Full A4 2×5 Sheet)</option>
              </select>
            </div>

            <div>
              <div className="flex justify-between items-center text-xs mb-1">
                <span className="text-slate-400">PVC Thermal Contrast Boost</span>
                <span className="font-mono text-slate-300">+{contrastBoost}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="60"
                value={contrastBoost}
                onChange={(e) => setContrastBoost(parseInt(e.target.value, 10))}
                className="w-full accent-blue-500"
              />
            </div>

            <div className="flex items-center justify-between pt-1">
              <span className="text-xs text-slate-300">Show Dotted Cutting Guides</span>
              <input
                type="checkbox"
                checked={showCutLines}
                onChange={(e) => setShowCutLines(e.target.checked)}
                className="size-4 accent-blue-600 rounded"
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setFrontImg(null);
                setBackImg(null);
              }}
              className="text-xs rounded-xl border-slate-700"
            >
              Clear
            </Button>
            <Button
              type="button"
              onClick={printSheet}
              className="bg-slate-800 hover:bg-slate-700 text-white font-bold gap-1.5 rounded-xl text-xs"
            >
              <Printer className="size-4" />
              <span>Print A4</span>
            </Button>
            <Button
              type="button"
              onClick={downloadSheet}
              className="flex-1 bg-blue-600 hover:bg-blue-500 text-white font-bold gap-1.5 rounded-xl text-xs shadow-lg shadow-blue-600/30"
            >
              <Download className="size-4" />
              <span>Download 300 DPI</span>
            </Button>
          </div>
        </div>

        {/* Live Sheet Preview */}
        <div className="lg:col-span-7 flex flex-col items-center">
          <div className="p-3 bg-slate-950 rounded-2xl border border-slate-800 w-full flex items-center justify-center overflow-auto max-h-[500px]">
            <canvas
              ref={canvasRef}
              className="max-h-[460px] max-w-full rounded shadow-2xl border border-slate-700"
            />
          </div>
          <p className="text-[11px] text-slate-500 mt-2 text-center">
            CR80 standard 85.6 × 54 mm sizing rendered accurately for Epson L805 / Canon / PVC card
            trays.
          </p>
        </div>
      </div>
    </div>
  );
}
