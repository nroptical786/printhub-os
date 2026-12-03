import { useState, useRef, useEffect } from "react";
import QRCode from "qrcode";
import {
  QrCode,
  Calculator,
  Printer,
  Download,
  IndianRupee,
  CheckCircle2,
  Plus,
  Trash2,
  Receipt,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function CounterServicesWorkspace({ initialSubtool }: { initialSubtool?: string }) {
  const [subtool, setSubtool] = useState<"upi" | "calculator">((initialSubtool as any) || "upi");

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2 p-1.5 bg-slate-900/80 rounded-2xl border border-slate-800">
        <button
          type="button"
          onClick={() => setSubtool("upi")}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl transition-all ${
            subtool === "upi"
              ? "bg-blue-600 text-white shadow-md shadow-blue-600/30"
              : "text-slate-400 hover:text-white"
          }`}
        >
          <QrCode className="size-4" />
          <span>Dynamic UPI Payment QR</span>
        </button>
        <button
          type="button"
          onClick={() => setSubtool("calculator")}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl transition-all ${
            subtool === "calculator"
              ? "bg-blue-600 text-white shadow-md shadow-blue-600/30"
              : "text-slate-400 hover:text-white"
          }`}
        >
          <Calculator className="size-4" />
          <span>Counter Billing & Rate Calculator</span>
        </button>
      </div>

      {subtool === "upi" && <UpiPaymentQrPanel />}
      {subtool === "calculator" && <CounterCalculatorPanel />}
    </div>
  );
}

// ----------------- 1. DYNAMIC UPI PAYMENT QR -----------------
function UpiPaymentQrPanel() {
  const [amount, setAmount] = useState<string>("45");
  const [upiId, setUpiId] = useState<string>("printhub@upi");
  const [payeeName, setPayeeName] = useState<string>("SkipPrint Express");
  const [orderRef, setOrderRef] = useState<string>(
    "BILL-" + Math.floor(1000 + Math.random() * 9000),
  );
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!canvasRef.current) return;
    const numAmount = parseFloat(amount);
    // Standard NPCI UPI URI Scheme
    let upiUri = `upi://pay?pa=${upiId}&pn=${encodeURIComponent(payeeName)}&cu=INR`;
    if (!isNaN(numAmount) && numAmount > 0) {
      upiUri += `&am=${numAmount.toFixed(2)}&tn=${encodeURIComponent(orderRef)}`;
    }

    QRCode.toCanvas(
      canvasRef.current,
      upiUri,
      {
        width: 260,
        margin: 2,
        color: {
          dark: "#0f172a",
          light: "#ffffff",
        },
      },
      (error) => {
        if (error) console.error(error);
      },
    );
  }, [amount, upiId, payeeName, orderRef]);

  const printQrSlip = () => {
    if (!canvasRef.current) return;
    const dataUrl = canvasRef.current.toDataURL("image/png");
    const win = window.open("");
    if (win) {
      win.document.write(`
        <html>
          <head>
            <title>Scan & Pay - ₹${amount}</title>
            <style>
              body { font-family: sans-serif; text-align: center; padding: 20px; }
              .box { border: 2px solid #0f172a; padding: 15px; border-radius: 12px; display: inline-block; }
              h2 { margin: 0 0 5px; font-size: 18px; }
              .amt { font-size: 24px; font-weight: bold; color: #16a34a; margin: 10px 0; }
              .ref { font-size: 11px; color: #64748b; margin-top: 5px; }
            </style>
          </head>
          <body onload="window.print(); window.close();">
            <div class="box">
              <h2>${payeeName}</h2>
              <div class="amt">₹ ${amount}</div>
              <img src="${dataUrl}" width="200" height="200" />
              <p>Scan with GPay, PhonePe, Paytm, BHIM</p>
              <div class="ref">Token: ${orderRef}</div>
            </div>
          </body>
        </html>
      `);
      win.document.close();
    }
  };

  return (
    <div className="rounded-3xl bg-slate-900 border border-slate-800 p-6 space-y-6">
      <div>
        <h3 className="text-lg font-bold text-white">Dynamic Amount-Locked UPI QR Generator</h3>
        <p className="text-xs text-slate-400">
          Customers frequently make mistakes typing amounts. Generate an instant QR code with the
          exact bill amount locked so customers scan and authenticate in 1 second.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
        {/* Settings */}
        <div className="space-y-4">
          <div>
            <Label className="text-xs font-semibold text-slate-300 block mb-1">
              Bill Amount (₹)
            </Label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-bold">
                ₹
              </span>
              <Input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="45"
                className="pl-8 bg-slate-950 border-slate-800 text-lg font-bold text-emerald-400 rounded-xl"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {["10", "20", "35", "50", "100", "150"].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setAmount(preset)}
                className="px-3 py-1 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-300 font-semibold hover:border-emerald-500/50"
              >
                ₹{preset}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2">
            <div>
              <Label className="text-xs text-slate-400 block mb-1">Shop UPI VPA</Label>
              <Input
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                className="bg-slate-950 border-slate-800 text-xs text-slate-100 rounded-xl font-mono"
              />
            </div>
            <div>
              <Label className="text-xs text-slate-400 block mb-1">Payee Shop Name</Label>
              <Input
                value={payeeName}
                onChange={(e) => setPayeeName(e.target.value)}
                className="bg-slate-950 border-slate-800 text-xs text-slate-100 rounded-xl"
              />
            </div>
          </div>

          <div>
            <Label className="text-xs text-slate-400 block mb-1">Bill / Token Reference</Label>
            <Input
              value={orderRef}
              onChange={(e) => setOrderRef(e.target.value)}
              className="bg-slate-950 border-slate-800 text-xs text-slate-100 rounded-xl font-mono"
            />
          </div>

          <Button
            onClick={printQrSlip}
            className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold gap-2 rounded-xl shadow-lg shadow-emerald-600/30"
          >
            <Printer className="size-4" />
            <span>Print Counter Payment Slip</span>
          </Button>
        </div>

        {/* Live QR Display Box */}
        <div className="flex flex-col items-center">
          <div className="p-6 bg-white rounded-3xl shadow-2xl text-center space-y-3 border-4 border-emerald-500">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-600">
              {payeeName}
            </div>
            <div className="text-3xl font-black text-slate-950">₹ {amount || "0"}</div>
            <div className="p-2 bg-white rounded-2xl flex items-center justify-center">
              <canvas ref={canvasRef} className="rounded-xl" />
            </div>
            <div className="text-[11px] font-semibold text-slate-500">
              Scan with GPay, PhonePe, Paytm, or BHIM
            </div>
            <div className="text-[10px] font-mono text-slate-400 border-t border-slate-200 pt-2">
              Ref: {orderRef}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ----------------- 2. COUNTER RATE CALCULATOR -----------------
interface ServiceItem {
  id: string;
  name: string;
  rate: number;
  qty: number;
}

function CounterCalculatorPanel() {
  const [items, setItems] = useState<ServiceItem[]>([
    { id: "1", name: "B&W Photocopy / Xerox", rate: 2, qty: 10 },
    { id: "2", name: "Color Document Print", rate: 10, qty: 2 },
    { id: "3", name: "A4 Lamination", rate: 20, qty: 1 },
    { id: "4", name: "Spiral Binding", rate: 35, qty: 0 },
    { id: "5", name: "Document Scan to PDF", rate: 10, qty: 0 },
    { id: "6", name: "PVC Card Print", rate: 50, qty: 0 },
  ]);

  const [discount, setDiscount] = useState<number>(0);
  const [cashGiven, setCashGiven] = useState<number>(100);

  const subtotal = items.reduce((acc, it) => acc + it.rate * it.qty, 0);
  const total = Math.max(0, subtotal - discount);
  const changeToReturn = Math.max(0, cashGiven - total);

  const updateQty = (id: string, delta: number) => {
    setItems((prev) =>
      prev.map((it) => (it.id === id ? { ...it, qty: Math.max(0, it.qty + delta) } : it)),
    );
  };

  const printBill = () => {
    const activeItems = items.filter((it) => it.qty > 0);
    const win = window.open("");
    if (win) {
      win.document.write(`
        <html>
          <head>
            <title>Counter Receipt</title>
            <style>
              body { font-family: 'Courier New', monospace; width: 280px; margin: 0 auto; padding: 10px; }
              .center { text-align: center; }
              .line { border-bottom: 1px dashed #000; margin: 8px 0; }
              .row { display: flex; justify-content: space-between; font-size: 12px; margin: 3px 0; }
              .bold { font-weight: bold; }
              .total { font-size: 16px; font-weight: bold; }
            </style>
          </head>
          <body onload="window.print(); window.close();">
            <div class="center">
              <h3>SKIPPRINT COUNTER</h3>
              <p style="font-size: 10px; margin: 0;">Date: ${new Date().toLocaleString("en-GB")}</p>
            </div>
            <div class="line"></div>
            ${activeItems
              .map(
                (it) => `
              <div class="row">
                <span>${it.name} (x${it.qty})</span>
                <span>₹${it.rate * it.qty}</span>
              </div>
            `,
              )
              .join("")}
            <div class="line"></div>
            <div class="row">
              <span>Subtotal:</span>
              <span>₹${subtotal}</span>
            </div>
            ${discount > 0 ? `<div class="row"><span>Discount:</span><span>-₹${discount}</span></div>` : ""}
            <div class="line"></div>
            <div class="row total">
              <span>TOTAL DUE:</span>
              <span>₹${total}</span>
            </div>
            <div class="row">
              <span>Cash Received:</span>
              <span>₹${cashGiven}</span>
            </div>
            <div class="row bold">
              <span>Change Return:</span>
              <span>₹${changeToReturn}</span>
            </div>
            <div class="line"></div>
            <div class="center" style="font-size: 11px;">Thank You! Please Visit Again.</div>
          </body>
        </html>
      `);
      win.document.close();
      toast.success("Receipt printed!");
    }
  };

  return (
    <div className="rounded-3xl bg-slate-900 border border-slate-800 p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-bold text-white">Counter Billing & Rate Calculator</h3>
          <p className="text-xs text-slate-400">
            Calculate customer jobs, print thermal receipts, and compute cash change accurately.
          </p>
        </div>
        <Button
          onClick={printBill}
          className="bg-blue-600 hover:bg-blue-500 text-white font-bold gap-2 rounded-xl"
        >
          <Receipt className="size-4" />
          <span>Print Receipt</span>
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Service Rate Items */}
        <div className="lg:col-span-7 space-y-2">
          {items.map((it) => (
            <div
              key={it.id}
              className={`p-3 rounded-2xl border transition-all flex items-center justify-between ${
                it.qty > 0
                  ? "bg-slate-950 border-blue-500/50"
                  : "bg-slate-950/60 border-slate-800/80"
              }`}
            >
              <div>
                <p className="text-xs font-bold text-slate-200">{it.name}</p>
                <p className="text-[11px] text-slate-500">₹{it.rate} per unit</p>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 bg-slate-900 px-2 py-1 rounded-xl border border-slate-800">
                  <button
                    type="button"
                    onClick={() => updateQty(it.id, -1)}
                    className="size-6 rounded-lg bg-slate-800 text-slate-300 flex items-center justify-center font-bold hover:bg-slate-700"
                  >
                    -
                  </button>
                  <span className="w-8 text-center font-mono text-xs font-bold text-white">
                    {it.qty}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateQty(it.id, 1)}
                    className="size-6 rounded-lg bg-slate-800 text-slate-300 flex items-center justify-center font-bold hover:bg-slate-700"
                  >
                    +
                  </button>
                </div>
                <div className="w-16 text-right font-mono text-xs font-bold text-emerald-400">
                  ₹{it.rate * it.qty}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Bill Summary */}
        <div className="lg:col-span-5 rounded-2xl bg-slate-950 border border-slate-800 p-6 space-y-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Bill Summary
          </h4>

          <div className="space-y-2 text-xs border-b border-slate-800 pb-3">
            <div className="flex justify-between text-slate-300">
              <span>Subtotal:</span>
              <span className="font-mono">₹{subtotal}</span>
            </div>
            <div className="flex justify-between text-slate-300 items-center">
              <span>Discount (₹):</span>
              <input
                type="number"
                value={discount}
                onChange={(e) => setDiscount(Math.max(0, parseInt(e.target.value, 10) || 0))}
                className="w-20 bg-slate-900 border border-slate-800 rounded-lg px-2 py-1 text-right font-mono text-slate-200 text-xs"
              />
            </div>
          </div>

          <div className="flex justify-between items-center text-lg font-black text-white pt-1">
            <span>Total Payable:</span>
            <span className="font-mono text-2xl text-emerald-400">₹{total}</span>
          </div>

          <div className="pt-3 border-t border-slate-800 space-y-2">
            <div className="flex justify-between text-xs text-slate-400 items-center">
              <span>Cash Given by Customer:</span>
              <input
                type="number"
                value={cashGiven}
                onChange={(e) => setCashGiven(Math.max(0, parseInt(e.target.value, 10) || 0))}
                className="w-24 bg-slate-900 border border-slate-800 rounded-lg px-2 py-1 text-right font-mono text-white text-xs font-bold"
              />
            </div>
            <div className="flex justify-between text-xs font-bold text-amber-400">
              <span>Change to Return:</span>
              <span className="font-mono text-base">₹{changeToReturn}</span>
            </div>
          </div>

          <Button
            onClick={printBill}
            className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold gap-2 rounded-xl mt-4"
          >
            <Receipt className="size-4" />
            <span>Print Receipt & Token</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
