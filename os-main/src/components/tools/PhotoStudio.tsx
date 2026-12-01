import { useState, useRef, useEffect } from "react";
import {
  Camera,
  Sparkles,
  Stamp,
  Download,
  Printer,
  Upload,
  RotateCw,
  ZoomIn,
  Move,
  Sliders,
  CheckCircle2,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function PhotoStudioWorkspace({ initialSubtool }: { initialSubtool?: string }) {
  const [subtool, setSubtool] = useState<"passport" | "bg" | "notary" | "joint">(
    (initialSubtool as any) || "passport",
  );

  return (
    <div className="space-y-6">
      {/* Subtool Tabs */}
      <div className="flex flex-wrap gap-2 p-1.5 bg-slate-900/80 rounded-2xl border border-slate-800">
        <button
          type="button"
          onClick={() => setSubtool("passport")}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl transition-all ${
            subtool === "passport"
              ? "bg-blue-600 text-white shadow-md shadow-blue-600/30"
              : "text-slate-400 hover:text-white"
          }`}
        >
          <Camera className="size-4" />
          <span>Passport Photo Sheet</span>
        </button>
        <button
          type="button"
          onClick={() => setSubtool("bg")}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl transition-all ${
            subtool === "bg"
              ? "bg-blue-600 text-white shadow-md shadow-blue-600/30"
              : "text-slate-400 hover:text-white"
          }`}
        >
          <Sparkles className="size-4" />
          <span>Background Color Changer</span>
        </button>
        <button
          type="button"
          onClick={() => setSubtool("notary")}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl transition-all ${
            subtool === "notary"
              ? "bg-blue-600 text-white shadow-md shadow-blue-600/30"
              : "text-slate-400 hover:text-white"
          }`}
        >
          <Stamp className="size-4" />
          <span>Notary Photo Maker</span>
        </button>
        <button
          type="button"
          onClick={() => setSubtool("joint")}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl transition-all ${
            subtool === "joint"
              ? "bg-blue-600 text-white shadow-md shadow-blue-600/30"
              : "text-slate-400 hover:text-white"
          }`}
        >
          <Users className="size-4" />
          <span>Joint Couple Photo</span>
        </button>
      </div>

      {subtool === "passport" && <PassportSheetPanel />}
      {subtool === "bg" && <BackgroundChangerPanel />}
      {subtool === "notary" && <NotaryPhotoPanel />}
      {subtool === "joint" && <JointPhotoPanel />}
    </div>
  );
}

// ----------------- 1. PASSPORT PHOTO SHEET MAKER -----------------
function PassportSheetPanel() {
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [photoPreset, setPhotoPreset] = useState<"35x45" | "51x51" | "stamp">("35x45");
  const [sheetType, setSheetType] = useState<"4x6_6" | "4x6_8" | "a4_16" | "a4_32" | "single">(
    "4x6_8",
  );

  // Adjustments
  const [zoom, setZoom] = useState(1);
  const [panX, setPanX] = useState(0);
  const [panY, setPanY] = useState(0);
  const [brightness, setBrightness] = useState(0);
  const [contrast, setContrast] = useState(0);
  const [borderWidth, setBorderWidth] = useState(1);

  // Name & Date stamp
  const [enableStamp, setEnableStamp] = useState(false);
  const [stampName, setStampName] = useState("");
  const [stampDate, setStampDate] = useState("");

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const handleSelectImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setImageSrc(reader.result as string);
    reader.readAsDataURL(file);
  };

  // Re-draw canvas on parameters change
  useEffect(() => {
    if (!imageSrc || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const img = new Image();
    img.src = imageSrc;
    img.onload = () => {
      // Dimensions in mm converted to 300 DPI pixels (1 mm = 11.81 pixels at 300 DPI)
      const mmToPx = (mm: number) => Math.round(mm * 11.811);

      // Single photo dimensions
      let photoW = mmToPx(35);
      let photoH = mmToPx(45);
      if (photoPreset === "51x51") {
        photoW = mmToPx(51);
        photoH = mmToPx(51);
      } else if (photoPreset === "stamp") {
        photoW = mmToPx(25);
        photoH = mmToPx(35);
      }

      // Sheet layout configuration
      let cols = 4;
      let rows = 2;
      let canvasW = mmToPx(152.4); // 4x6" width (6 inches = 152.4mm)
      let canvasH = mmToPx(101.6); // 4x6" height (4 inches = 101.6mm)

      if (sheetType === "4x6_6") {
        cols = 3;
        rows = 2;
        canvasW = mmToPx(152.4);
        canvasH = mmToPx(101.6);
      } else if (sheetType === "4x6_8") {
        cols = 4;
        rows = 2;
        canvasW = mmToPx(152.4);
        canvasH = mmToPx(101.6);
      } else if (sheetType === "a4_16") {
        cols = 4;
        rows = 4;
        canvasW = mmToPx(210);
        canvasH = mmToPx(297);
      } else if (sheetType === "a4_32") {
        cols = 4;
        rows = 8;
        canvasW = mmToPx(210);
        canvasH = mmToPx(297);
      } else if (sheetType === "single") {
        cols = 1;
        rows = 1;
        canvasW = photoW + 40;
        canvasH = photoH + 40;
      }

      canvas.width = canvasW;
      canvas.height = canvasH;

      // Draw white sheet background
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvasW, canvasH);

      // Draw cutting guide marks and photos
      const gapX = (canvasW - cols * photoW) / (cols + 1);
      const gapY = (canvasH - rows * photoH) / (rows + 1);

      // Create an offscreen canvas for a single cropped adjusted photo
      const singleCanvas = document.createElement("canvas");
      singleCanvas.width = photoW;
      singleCanvas.height = photoH;
      const sCtx = singleCanvas.getContext("2d");
      if (!sCtx) return;

      sCtx.save();
      // Apply brightness & contrast
      sCtx.filter = `brightness(${100 + brightness}%) contrast(${100 + contrast}%)`;

      // Center, zoom, and pan
      const baseScale = Math.max(photoW / img.width, photoH / img.height);
      const finalScale = baseScale * zoom;
      const drawW = img.width * finalScale;
      const drawH = img.height * finalScale;
      const posX = (photoW - drawW) / 2 + panX;
      const posY = (photoH - drawH) / 2 + panY;

      sCtx.drawImage(img, posX, posY, drawW, drawH);
      sCtx.restore();

      // Border
      if (borderWidth > 0) {
        sCtx.strokeStyle = "#000000";
        sCtx.lineWidth = borderWidth * 2;
        sCtx.strokeRect(0, 0, photoW, photoH);
      }

      // Name & DOB stamp banner
      if (enableStamp && (stampName || stampDate)) {
        const bannerH = mmToPx(6);
        sCtx.fillStyle = "#ffffff";
        sCtx.fillRect(0, photoH - bannerH, photoW, bannerH);
        sCtx.fillStyle = "#000000";
        sCtx.textAlign = "center";
        sCtx.font = `bold ${Math.round(bannerH * 0.4)}px sans-serif`;

        if (stampName && stampDate) {
          sCtx.fillText(stampName.toUpperCase(), photoW / 2, photoH - bannerH * 0.55);
          sCtx.fillText(stampDate, photoW / 2, photoH - bannerH * 0.15);
        } else {
          sCtx.fillText(
            (stampName || stampDate).toUpperCase(),
            photoW / 2,
            photoH - bannerH * 0.35,
          );
        }
      }

      // Place singleCanvas into all grid cells
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = Math.round(gapX + c * (photoW + gapX));
          const y = Math.round(gapY + r * (photoH + gapY));

          ctx.drawImage(singleCanvas, x, y);

          // Cutting guide crosshairs
          ctx.strokeStyle = "#d1d5db";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(x - 5, y);
          ctx.lineTo(x + photoW + 5, y);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(x, y - 5);
          ctx.lineTo(x, y + photoH + 5);
          ctx.stroke();
        }
      }
    };
  }, [
    imageSrc,
    photoPreset,
    sheetType,
    zoom,
    panX,
    panY,
    brightness,
    contrast,
    borderWidth,
    enableStamp,
    stampName,
    stampDate,
  ]);

  const downloadSheet = () => {
    if (!canvasRef.current) return;
    const a = document.createElement("a");
    a.href = canvasRef.current.toDataURL("image/jpeg", 0.98);
    a.download = `passport_sheet_${sheetType}_${Date.now()}.jpg`;
    a.click();
    toast.success("Passport photo sheet downloaded at 300 DPI ready for printing!");
  };

  const printSheet = () => {
    if (!canvasRef.current) return;
    const dataUrl = canvasRef.current.toDataURL("image/jpeg", 0.98);
    const win = window.open("");
    if (win) {
      win.document.write(`
        <html>
          <head>
            <title>Print Passport Photo Sheet</title>
            <style>
              @page { size: auto; margin: 0; }
              body { margin: 0; display: flex; align-items: center; justify-content: center; }
              img { max-width: 100%; height: auto; }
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
        <h3 className="text-lg font-bold text-white">Passport Photo Sheet Generator</h3>
        <p className="text-xs text-slate-400">
          Generate 4x6&quot; or A4 photo sheets for India, US Visa, Schengen, or Stamp sizes with
          cutting guides and DOB/DOP text.
        </p>
      </div>

      {!imageSrc ? (
        <label className="border-2 border-dashed border-slate-800 hover:border-blue-500/50 rounded-2xl p-10 text-center space-y-3 cursor-pointer block transition-colors">
          <Camera className="size-8 text-blue-400 mx-auto" />
          <p className="text-sm font-semibold text-slate-300">Upload Customer Portrait / Photo</p>
          <p className="text-xs text-slate-500">
            Supports JPG, PNG, WebP from mobile camera or studio camera
          </p>
          <input type="file" accept="image/*" onChange={handleSelectImage} className="hidden" />
        </label>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Controls Column */}
          <div className="lg:col-span-5 space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs font-semibold text-slate-300 block mb-1.5">
                  Photo Size
                </Label>
                <select
                  value={photoPreset}
                  onChange={(e) => setPhotoPreset(e.target.value as any)}
                  className="w-full bg-slate-950 border border-slate-800 text-slate-200 rounded-xl px-3 py-2 text-xs"
                >
                  <option value="35x45">35 × 45 mm (India / EU)</option>
                  <option value="51x51">51 × 51 mm (2×2&quot; US Visa)</option>
                  <option value="stamp">25 × 35 mm (Stamp Size)</option>
                </select>
              </div>
              <div>
                <Label className="text-xs font-semibold text-slate-300 block mb-1.5">
                  Print Sheet Layout
                </Label>
                <select
                  value={sheetType}
                  onChange={(e) => setSheetType(e.target.value as any)}
                  className="w-full bg-slate-950 border border-slate-800 text-slate-200 rounded-xl px-3 py-2 text-xs"
                >
                  <option value="4x6_8">4×6&quot; Sheet (8 Photos)</option>
                  <option value="4x6_6">4×6&quot; Sheet (6 Photos)</option>
                  <option value="a4_16">A4 Sheet (16 Photos)</option>
                  <option value="a4_32">A4 Sheet (32 Photos)</option>
                  <option value="single">Single Photo (1 Photo)</option>
                </select>
              </div>
            </div>

            {/* Sliders */}
            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400">Zoom / Scale</span>
                <span className="font-mono text-slate-300">{Math.round(zoom * 100)}%</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="2.5"
                step="0.05"
                value={zoom}
                onChange={(e) => setZoom(parseFloat(e.target.value))}
                className="w-full accent-blue-500"
              />

              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <span className="text-[11px] text-slate-400 block mb-1">Pan Horizontal</span>
                  <input
                    type="range"
                    min="-150"
                    max="150"
                    value={panX}
                    onChange={(e) => setPanX(parseInt(e.target.value, 10))}
                    className="w-full accent-blue-500"
                  />
                </div>
                <div>
                  <span className="text-[11px] text-slate-400 block mb-1">Pan Vertical</span>
                  <input
                    type="range"
                    min="-150"
                    max="150"
                    value={panY}
                    onChange={(e) => setPanY(parseInt(e.target.value, 10))}
                    className="w-full accent-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <span className="text-[11px] text-slate-400 block mb-1">
                    Brightness ({brightness})
                  </span>
                  <input
                    type="range"
                    min="-40"
                    max="40"
                    value={brightness}
                    onChange={(e) => setBrightness(parseInt(e.target.value, 10))}
                    className="w-full accent-blue-500"
                  />
                </div>
                <div>
                  <span className="text-[11px] text-slate-400 block mb-1">
                    Contrast ({contrast})
                  </span>
                  <input
                    type="range"
                    min="-40"
                    max="40"
                    value={contrast}
                    onChange={(e) => setContrast(parseInt(e.target.value, 10))}
                    className="w-full accent-blue-500"
                  />
                </div>
              </div>
            </div>

            {/* Name / Date Stamp */}
            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-300">Name & DOB / DOP Stamp</span>
                <input
                  type="checkbox"
                  checked={enableStamp}
                  onChange={(e) => setEnableStamp(e.target.checked)}
                  className="size-4 accent-blue-600 rounded"
                />
              </div>
              {enableStamp && (
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <Input
                    placeholder="NAME (e.g. RAHUL S.)"
                    value={stampName}
                    onChange={(e) => setStampName(e.target.value)}
                    className="bg-slate-900 border-slate-800 text-xs text-slate-100 rounded-xl"
                  />
                  <Input
                    placeholder="DOB / DOP (DD-MM-YYYY)"
                    value={stampDate}
                    onChange={(e) => setStampDate(e.target.value)}
                    className="bg-slate-900 border-slate-800 text-xs text-slate-100 rounded-xl"
                  />
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setImageSrc(null)}
                className="text-xs rounded-xl border-slate-700"
              >
                Change Photo
              </Button>
              <Button
                type="button"
                onClick={printSheet}
                className="bg-slate-800 hover:bg-slate-700 text-white font-bold gap-1.5 rounded-xl text-xs"
              >
                <Printer className="size-4" />
                <span>Print</span>
              </Button>
              <Button
                type="button"
                onClick={downloadSheet}
                className="flex-1 bg-blue-600 hover:bg-blue-500 text-white font-bold gap-1.5 rounded-xl text-xs shadow-lg shadow-blue-600/30"
              >
                <Download className="size-4" />
                <span>Save 300 DPI</span>
              </Button>
            </div>
          </div>

          {/* Live High-Res Sheet Preview */}
          <div className="lg:col-span-7 flex flex-col items-center">
            <div className="p-3 bg-slate-950 rounded-2xl border border-slate-800 w-full flex items-center justify-center overflow-auto max-h-[500px]">
              <canvas
                ref={canvasRef}
                className="max-h-[460px] max-w-full rounded shadow-2xl border border-slate-700"
              />
            </div>
            <p className="text-[11px] text-slate-500 mt-2 text-center">
              Real-time 300 DPI print canvas with professional border guides.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

// ----------------- 2. MAGIC BACKGROUND CHANGER -----------------
function BackgroundChangerPanel() {
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [bgColor, setBgColor] = useState<string>("#ffffff");
  const [tolerance, setTolerance] = useState<number>(35);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const handleSelectImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setImageSrc(reader.result as string);
    reader.readAsDataURL(file);
  };

  useEffect(() => {
    if (!imageSrc || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const img = new Image();
    img.src = imageSrc;
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;

      // Draw original
      ctx.drawImage(img, 0, 0);

      // Simple flood/corner sample background segmentation
      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imgData.data;

      // Sample top-left corner pixel as reference background color
      const bgR = data[0];
      const bgG = data[1];
      const bgB = data[2];

      // Convert target hex to rgb
      const targetR = parseInt(bgColor.slice(1, 3), 16) || 255;
      const targetG = parseInt(bgColor.slice(3, 5), 16) || 255;
      const targetB = parseInt(bgColor.slice(5, 7), 16) || 255;

      for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];

        // Euclidean color distance from sample corner
        const dist = Math.sqrt((r - bgR) ** 2 + (g - bgG) ** 2 + (b - bgB) ** 2);
        if (dist < tolerance * 2) {
          data[i] = targetR;
          data[i + 1] = targetG;
          data[i + 2] = targetB;
        }
      }

      ctx.putImageData(imgData, 0, 0);
    };
  }, [imageSrc, bgColor, tolerance]);

  const downloadBg = () => {
    if (!canvasRef.current) return;
    const a = document.createElement("a");
    a.href = canvasRef.current.toDataURL("image/jpeg", 0.95);
    a.download = `bg_changed_${Date.now()}.jpg`;
    a.click();
    toast.success("Photo saved with new background color!");
  };

  return (
    <div className="rounded-3xl bg-slate-900 border border-slate-800 p-6 space-y-6">
      <div>
        <h3 className="text-lg font-bold text-white">Background Color Changer</h3>
        <p className="text-xs text-slate-400">
          Instantly replace photo backdrop with Solid White (Passport/Visa), Sky Blue, or Light
          Grey.
        </p>
      </div>

      {!imageSrc ? (
        <label className="border-2 border-dashed border-slate-800 hover:border-blue-500/50 rounded-2xl p-10 text-center space-y-3 cursor-pointer block transition-colors">
          <Sparkles className="size-8 text-blue-400 mx-auto" />
          <p className="text-sm font-semibold text-slate-300">Upload Photo to Change Background</p>
          <input type="file" accept="image/*" onChange={handleSelectImage} className="hidden" />
        </label>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
          <div className="p-3 bg-slate-950 rounded-2xl border border-slate-800 flex items-center justify-center max-h-80 overflow-hidden">
            <canvas ref={canvasRef} className="max-h-72 max-w-full rounded shadow-xl" />
          </div>

          <div className="space-y-4">
            <div>
              <Label className="text-xs font-semibold text-slate-300 block mb-2">
                Select Replacement Backdrop
              </Label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setBgColor("#ffffff")}
                  className={`p-3 rounded-xl border flex flex-col items-center gap-1 text-xs font-bold transition-all ${
                    bgColor === "#ffffff"
                      ? "border-blue-500 bg-blue-500/10 text-white"
                      : "border-slate-800 bg-slate-950 text-slate-400"
                  }`}
                >
                  <span className="size-5 rounded-full bg-white border border-slate-300" />
                  <span>Solid White</span>
                </button>
                <button
                  type="button"
                  onClick={() => setBgColor("#38bdf8")}
                  className={`p-3 rounded-xl border flex flex-col items-center gap-1 text-xs font-bold transition-all ${
                    bgColor === "#38bdf8"
                      ? "border-blue-500 bg-blue-500/10 text-white"
                      : "border-slate-800 bg-slate-950 text-slate-400"
                  }`}
                >
                  <span className="size-5 rounded-full bg-sky-400 border border-slate-400" />
                  <span>Sky Blue</span>
                </button>
                <button
                  type="button"
                  onClick={() => setBgColor("#e2e8f0")}
                  className={`p-3 rounded-xl border flex flex-col items-center gap-1 text-xs font-bold transition-all ${
                    bgColor === "#e2e8f0"
                      ? "border-blue-500 bg-blue-500/10 text-white"
                      : "border-slate-800 bg-slate-950 text-slate-400"
                  }`}
                >
                  <span className="size-5 rounded-full bg-slate-200 border border-slate-400" />
                  <span>Light Grey</span>
                </button>
              </div>
            </div>

            <div>
              <Label className="text-xs font-semibold text-slate-300 block mb-1">
                Color Edge Sensitivity: {tolerance}%
              </Label>
              <input
                type="range"
                min="10"
                max="80"
                value={tolerance}
                onChange={(e) => setTolerance(parseInt(e.target.value, 10))}
                className="w-full accent-blue-500"
              />
            </div>

            <div className="flex gap-2 pt-2">
              <Button
                variant="outline"
                onClick={() => setImageSrc(null)}
                className="text-xs rounded-xl border-slate-700"
              >
                Change Photo
              </Button>
              <Button
                onClick={downloadBg}
                className="flex-1 bg-blue-600 hover:bg-blue-500 text-white font-bold gap-2 rounded-xl"
              >
                <Download className="size-4" />
                <span>Save Clean Photo</span>
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ----------------- 3. NOTARY PHOTO MAKER -----------------
function NotaryPhotoPanel() {
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [advocateName, setAdvocateName] = useState("ADVOCATE & NOTARY");
  const [notaryCity, setNotaryCity] = useState("GOVT. OF INDIA");
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const handleSelectImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setImageSrc(reader.result as string);
    reader.readAsDataURL(file);
  };

  useEffect(() => {
    if (!imageSrc || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const img = new Image();
    img.src = imageSrc;
    img.onload = () => {
      canvas.width = 450;
      canvas.height = 550;

      // White base
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Red Notary Outer Box
      ctx.strokeStyle = "#dc2626";
      ctx.lineWidth = 4;
      ctx.strokeRect(15, 15, canvas.width - 30, canvas.height - 30);

      // Draw photo in center
      const pW = 320;
      const pH = 380;
      const pX = (canvas.width - pW) / 2;
      const pY = 40;
      ctx.drawImage(img, pX, pY, pW, pH);

      // Red inner frame
      ctx.strokeStyle = "#dc2626";
      ctx.lineWidth = 2;
      ctx.strokeRect(pX, pY, pW, pH);

      // Notary Official Stamp Text
      ctx.fillStyle = "#dc2626";
      ctx.textAlign = "center";
      ctx.font = "bold 15px serif";
      ctx.fillText("★ ATTESTED BEFORE ME ★", canvas.width / 2, 455);
      ctx.font = "bold 13px sans-serif";
      ctx.fillText(advocateName.toUpperCase(), canvas.width / 2, 480);
      ctx.font = "11px sans-serif";
      ctx.fillText(notaryCity.toUpperCase(), canvas.width / 2, 500);
      ctx.fillText(`DATE: ${new Date().toLocaleDateString("en-GB")}`, canvas.width / 2, 520);
    };
  }, [imageSrc, advocateName, notaryCity]);

  const downloadNotary = () => {
    if (!canvasRef.current) return;
    const a = document.createElement("a");
    a.href = canvasRef.current.toDataURL("image/jpeg", 0.95);
    a.download = `notary_photo_${Date.now()}.jpg`;
    a.click();
    toast.success("Notary affidavit photo generated!");
  };

  return (
    <div className="rounded-3xl bg-slate-900 border border-slate-800 p-6 space-y-6">
      <div>
        <h3 className="text-lg font-bold text-white">Notary Affidavit Photo Maker</h3>
        <p className="text-xs text-slate-400">
          Generate legal affidavit photos with the mandatory red notary border, advocate stamp, and
          date line.
        </p>
      </div>

      {!imageSrc ? (
        <label className="border-2 border-dashed border-slate-800 hover:border-blue-500/50 rounded-2xl p-10 text-center space-y-3 cursor-pointer block transition-colors">
          <Stamp className="size-8 text-blue-400 mx-auto" />
          <p className="text-sm font-semibold text-slate-300">Upload Photo for Notary Stamp</p>
          <input type="file" accept="image/*" onChange={handleSelectImage} className="hidden" />
        </label>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
          <div className="p-3 bg-slate-950 rounded-2xl border border-slate-800 flex items-center justify-center max-h-80 overflow-hidden">
            <canvas ref={canvasRef} className="max-h-72 max-w-full rounded shadow-xl" />
          </div>

          <div className="space-y-4">
            <div>
              <Label className="text-xs font-semibold text-slate-300 block mb-1">
                Advocate / Notary Designation
              </Label>
              <Input
                value={advocateName}
                onChange={(e) => setAdvocateName(e.target.value)}
                className="bg-slate-950 border-slate-800 text-xs text-slate-100 rounded-xl"
              />
            </div>
            <div>
              <Label className="text-xs font-semibold text-slate-300 block mb-1">
                Jurisdiction / City
              </Label>
              <Input
                value={notaryCity}
                onChange={(e) => setNotaryCity(e.target.value)}
                className="bg-slate-950 border-slate-800 text-xs text-slate-100 rounded-xl"
              />
            </div>
            <div className="flex gap-2 pt-2">
              <Button
                variant="outline"
                onClick={() => setImageSrc(null)}
                className="text-xs rounded-xl border-slate-700"
              >
                Change Photo
              </Button>
              <Button
                onClick={downloadNotary}
                className="flex-1 bg-red-600 hover:bg-red-500 text-white font-bold gap-2 rounded-xl"
              >
                <Download className="size-4" />
                <span>Save Notary Photo</span>
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ----------------- 4. JOINT COUPLE PHOTO -----------------
function JointPhotoPanel() {
  const [photo1, setPhoto1] = useState<string | null>(null);
  const [photo2, setPhoto2] = useState<string | null>(null);
  const [coupleTitle, setCoupleTitle] = useState("JOINT PHOTOGRAPH");
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = 600;
    canvas.height = 400;

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = "#000000";
    ctx.lineWidth = 3;
    ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);

    const slotW = 260;
    const slotH = 320;

    if (photo1) {
      const img1 = new Image();
      img1.src = photo1;
      img1.onload = () => {
        ctx.drawImage(img1, 25, 25, slotW, slotH);
        ctx.strokeRect(25, 25, slotW, slotH);
      };
    } else {
      ctx.fillStyle = "#f1f5f9";
      ctx.fillRect(25, 25, slotW, slotH);
      ctx.fillStyle = "#94a3b8";
      ctx.textAlign = "center";
      ctx.font = "12px sans-serif";
      ctx.fillText("Photo 1 (Groom / Partner 1)", 25 + slotW / 2, 25 + slotH / 2);
    }

    if (photo2) {
      const img2 = new Image();
      img2.src = photo2;
      img2.onload = () => {
        ctx.drawImage(img2, 315, 25, slotW, slotH);
        ctx.strokeRect(315, 25, slotW, slotH);
      };
    } else {
      ctx.fillStyle = "#f1f5f9";
      ctx.fillRect(315, 25, slotW, slotH);
      ctx.fillStyle = "#94a3b8";
      ctx.textAlign = "center";
      ctx.font = "12px sans-serif";
      ctx.fillText("Photo 2 (Bride / Partner 2)", 315 + slotW / 2, 25 + slotH / 2);
    }

    ctx.fillStyle = "#000000";
    ctx.textAlign = "center";
    ctx.font = "bold 14px sans-serif";
    ctx.fillText(coupleTitle.toUpperCase(), canvas.width / 2, 375);
  }, [photo1, photo2, coupleTitle]);

  const downloadJoint = () => {
    if (!canvasRef.current) return;
    const a = document.createElement("a");
    a.href = canvasRef.current.toDataURL("image/jpeg", 0.95);
    a.download = `joint_couple_photo_${Date.now()}.jpg`;
    a.click();
    toast.success("Joint couple photo sheet downloaded!");
  };

  return (
    <div className="rounded-3xl bg-slate-900 border border-slate-800 p-6 space-y-6">
      <div>
        <h3 className="text-lg font-bold text-white">Joint Couple Photo Maker</h3>
        <p className="text-xs text-slate-400">
          Combine two separate customer photos side-by-side into a single joint portrait for
          passport, marriage registration, or pension.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
        <div className="p-3 bg-slate-950 rounded-2xl border border-slate-800 flex items-center justify-center max-h-80 overflow-hidden">
          <canvas ref={canvasRef} className="max-h-72 max-w-full rounded shadow-xl" />
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <label className="p-4 border-2 border-dashed border-slate-800 hover:border-blue-500/50 rounded-2xl text-center cursor-pointer block transition-colors bg-slate-950">
              <Camera className="size-5 text-blue-400 mx-auto mb-1" />
              <span className="text-xs font-semibold text-slate-300 block">
                {photo1 ? "Change Photo 1" : "Upload Photo 1"}
              </span>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  const r = new FileReader();
                  r.onload = () => setPhoto1(r.result as string);
                  r.readAsDataURL(f);
                }}
                className="hidden"
              />
            </label>

            <label className="p-4 border-2 border-dashed border-slate-800 hover:border-blue-500/50 rounded-2xl text-center cursor-pointer block transition-colors bg-slate-950">
              <Camera className="size-5 text-blue-400 mx-auto mb-1" />
              <span className="text-xs font-semibold text-slate-300 block">
                {photo2 ? "Change Photo 2" : "Upload Photo 2"}
              </span>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  const r = new FileReader();
                  r.onload = () => setPhoto2(r.result as string);
                  r.readAsDataURL(f);
                }}
                className="hidden"
              />
            </label>
          </div>

          <div>
            <Label className="text-xs font-semibold text-slate-300 block mb-1">
              Bottom Label / Names
            </Label>
            <Input
              value={coupleTitle}
              onChange={(e) => setCoupleTitle(e.target.value)}
              className="bg-slate-950 border-slate-800 text-xs text-slate-100 rounded-xl"
            />
          </div>

          <div className="pt-2 flex justify-end">
            <Button
              onClick={downloadJoint}
              disabled={!photo1 && !photo2}
              className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold gap-2 rounded-xl shadow-lg shadow-blue-600/30"
            >
              <Download className="size-4" />
              <span>Download Joint Photo</span>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
