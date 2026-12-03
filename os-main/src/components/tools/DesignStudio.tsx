import { useState, useRef } from "react";
import {
  FileSpreadsheet,
  HeartHandshake,
  Megaphone,
  Download,
  Printer,
  Sparkles,
  CheckCircle2,
  Plus,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function DesignStudioWorkspace({ initialSubtool }: { initialSubtool?: string }) {
  const [subtool, setSubtool] = useState<"resume" | "biodata" | "notices">(
    (initialSubtool as any) || "resume",
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2 p-1.5 bg-slate-900/80 rounded-2xl border border-slate-800">
        <button
          type="button"
          onClick={() => setSubtool("resume")}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl transition-all ${
            subtool === "resume"
              ? "bg-blue-600 text-white shadow-md shadow-blue-600/30"
              : "text-slate-400 hover:text-white"
          }`}
        >
          <FileSpreadsheet className="size-4" />
          <span>Resume / CV Builder</span>
        </button>
        <button
          type="button"
          onClick={() => setSubtool("biodata")}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl transition-all ${
            subtool === "biodata"
              ? "bg-blue-600 text-white shadow-md shadow-blue-600/30"
              : "text-slate-400 hover:text-white"
          }`}
        >
          <HeartHandshake className="size-4" />
          <span>Marriage Biodata Maker</span>
        </button>
        <button
          type="button"
          onClick={() => setSubtool("notices")}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl transition-all ${
            subtool === "notices"
              ? "bg-blue-600 text-white shadow-md shadow-blue-600/30"
              : "text-slate-400 hover:text-white"
          }`}
        >
          <Megaphone className="size-4" />
          <span>Shop Notice & Poster Maker</span>
        </button>
      </div>

      {subtool === "resume" && <ResumeBuilderPanel />}
      {subtool === "biodata" && <MarriageBiodataPanel />}
      {subtool === "notices" && <ShopNoticePanel />}
    </div>
  );
}

// ----------------- 1. RESUME / CV BUILDER -----------------
function ResumeBuilderPanel() {
  const [name, setName] = useState("Amit Sharma");
  const [title, setTitle] = useState("Senior Computer Operator & Accountant");
  const [email, setEmail] = useState("amit.sharma@email.com");
  const [phone, setPhone] = useState("+91 98765 43210");
  const [location, setLocation] = useState("Hyderabad, India");
  const [summary, setSummary] = useState(
    "Experienced operations specialist with 4+ years managing high-volume print counters, digital documentation, billing portals, and computer accounting systems.",
  );
  const [experience, setExperience] = useState(
    "Senior Operator at Central Meeseva & SkipPrint (2022 - Present)\n- Managed online portal registrations, PAN/Aadhaar/EPFO submissions.\n- Operated commercial digital laser presses, Xerox, and PVC ID badge laminators.",
  );
  const [education, setEducation] = useState(
    "Bachelor of Commerce (B.Com) — Osmania University (2021)\nDiploma in Computer Applications (DCA) — MS Office, Tally Prime",
  );
  const [skills, setSkills] = useState(
    "MS Office, Photoshop, Tally Prime, Speed Typing 45 WPM, Hardware Troubleshooting",
  );

  const printResume = () => {
    const win = window.open("");
    if (win) {
      win.document.write(`
        <html>
          <head>
            <title>${name} - Resume</title>
            <style>
              @page { size: A4; margin: 15mm; }
              body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; color: #1e293b; line-height: 1.5; margin: 0; }
              .header { border-bottom: 2px solid #2563eb; padding-bottom: 12px; margin-bottom: 16px; }
              h1 { font-size: 26px; margin: 0; color: #0f172a; text-transform: uppercase; letter-spacing: 0.5px; }
              .title { font-size: 14px; font-weight: 600; color: #2563eb; margin-top: 4px; }
              .contact { font-size: 11px; color: #64748b; margin-top: 6px; }
              .section { margin-bottom: 16px; }
              .section-title { font-size: 13px; font-weight: 700; color: #0f172a; text-transform: uppercase; border-bottom: 1px solid #cbd5e1; padding-bottom: 3px; margin-bottom: 6px; letter-spacing: 0.5px; }
              p, pre { font-size: 12px; margin: 0; white-space: pre-wrap; font-family: inherit; }
            </style>
          </head>
          <body onload="window.print(); window.close();">
            <div class="header">
              <h1>${name}</h1>
              <div class="title">${title}</div>
              <div class="contact">${email} | ${phone} | ${location}</div>
            </div>
            <div class="section">
              <div class="section-title">Professional Summary</div>
              <p>${summary}</p>
            </div>
            <div class="section">
              <div class="section-title">Work Experience</div>
              <p>${experience}</p>
            </div>
            <div class="section">
              <div class="section-title">Education & Certifications</div>
              <p>${education}</p>
            </div>
            <div class="section">
              <div class="section-title">Key Skills</div>
              <p>${skills}</p>
            </div>
          </body>
        </html>
      `);
      win.document.close();
      toast.success("Resume print dialog ready!");
    }
  };

  return (
    <div className="rounded-3xl bg-slate-900 border border-slate-800 p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-bold text-white">Instant Resume / CV Builder</h3>
          <p className="text-xs text-slate-400">
            Fill in walk-in customer details to generate and print a clean ATS resume in seconds.
          </p>
        </div>
        <Button
          onClick={printResume}
          className="bg-blue-600 hover:bg-blue-500 text-white font-bold gap-2 rounded-xl"
        >
          <Printer className="size-4" />
          <span>Print / Export PDF</span>
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Form Inputs */}
        <div className="lg:col-span-6 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs text-slate-400 block mb-1">Full Name</Label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="bg-slate-950 border-slate-800 text-xs text-slate-100 rounded-xl"
              />
            </div>
            <div>
              <Label className="text-xs text-slate-400 block mb-1">Professional Title</Label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="bg-slate-950 border-slate-800 text-xs text-slate-100 rounded-xl"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <Label className="text-xs text-slate-400 block mb-1">Phone</Label>
              <Input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="bg-slate-950 border-slate-800 text-xs text-slate-100 rounded-xl"
              />
            </div>
            <div>
              <Label className="text-xs text-slate-400 block mb-1">Email</Label>
              <Input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-slate-950 border-slate-800 text-xs text-slate-100 rounded-xl"
              />
            </div>
            <div>
              <Label className="text-xs text-slate-400 block mb-1">Location</Label>
              <Input
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="bg-slate-950 border-slate-800 text-xs text-slate-100 rounded-xl"
              />
            </div>
          </div>

          <div>
            <Label className="text-xs text-slate-400 block mb-1">Professional Summary</Label>
            <textarea
              rows={3}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 text-xs text-slate-100 rounded-xl p-2.5"
            />
          </div>

          <div>
            <Label className="text-xs text-slate-400 block mb-1">Experience</Label>
            <textarea
              rows={4}
              value={experience}
              onChange={(e) => setExperience(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 text-xs text-slate-100 rounded-xl p-2.5 font-mono"
            />
          </div>

          <div>
            <Label className="text-xs text-slate-400 block mb-1">Education</Label>
            <textarea
              rows={3}
              value={education}
              onChange={(e) => setEducation(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 text-xs text-slate-100 rounded-xl p-2.5"
            />
          </div>

          <div>
            <Label className="text-xs text-slate-400 block mb-1">Key Skills</Label>
            <Input
              value={skills}
              onChange={(e) => setSkills(e.target.value)}
              className="bg-slate-950 border-slate-800 text-xs text-slate-100 rounded-xl"
            />
          </div>
        </div>

        {/* Live A4 Sheet Preview */}
        <div className="lg:col-span-6 bg-white text-slate-900 rounded-2xl p-8 shadow-2xl border border-slate-700 min-h-[500px]">
          <div className="border-b-2 border-blue-600 pb-3 mb-4">
            <h2 className="text-2xl font-extrabold uppercase tracking-tight text-slate-900">
              {name || "Full Name"}
            </h2>
            <div className="text-xs font-bold text-blue-600 mt-0.5">
              {title || "Professional Role"}
            </div>
            <div className="text-[11px] text-slate-500 mt-1">
              {email} • {phone} • {location}
            </div>
          </div>

          <div className="space-y-4 text-xs">
            <div>
              <div className="font-bold uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-1 mb-1.5 text-[11px]">
                Summary
              </div>
              <p className="text-slate-700 leading-relaxed text-[11px]">{summary}</p>
            </div>

            <div>
              <div className="font-bold uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-1 mb-1.5 text-[11px]">
                Experience
              </div>
              <pre className="text-slate-700 font-sans whitespace-pre-wrap leading-relaxed text-[11px]">
                {experience}
              </pre>
            </div>

            <div>
              <div className="font-bold uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-1 mb-1.5 text-[11px]">
                Education
              </div>
              <pre className="text-slate-700 font-sans whitespace-pre-wrap leading-relaxed text-[11px]">
                {education}
              </pre>
            </div>

            <div>
              <div className="font-bold uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-1 mb-1.5 text-[11px]">
                Key Skills
              </div>
              <p className="text-slate-700 text-[11px]">{skills}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ----------------- 2. MARRIAGE BIODATA MAKER -----------------
function MarriageBiodataPanel() {
  const [fullName, setFullName] = useState("Priya Sharma");
  const [dob, setDob] = useState("14 November 1998");
  const [birthPlace, setBirthPlace] = useState("Hyderabad, Telangana");
  const [height, setHeight] = useState("5 ft 4 in");
  const [education, setEducation] = useState("B.Tech (Computer Science)");
  const [occupation, setOccupation] = useState("Software Engineer at MNC");
  const [rashi, setRashi] = useState("Tula (Libra)");
  const [father, setFather] = useState("Shri Ramesh Sharma (Business)");
  const [mother, setMother] = useState("Smt. Sunita Sharma (Homemaker)");
  const [siblings, setSiblings] = useState("1 Younger Brother (Studying)");
  const [contact, setContact] = useState("+91 98765 12345");

  const printBiodata = () => {
    const win = window.open("");
    if (win) {
      win.document.write(`
        <html>
          <head>
            <title>Marriage Biodata - ${fullName}</title>
            <style>
              @page { size: A4; margin: 15mm; }
              body { font-family: 'Georgia', serif; color: #451a03; background: #fffbeb; padding: 20px; }
              .frame { border: 4px double #b45309; padding: 25px; border-radius: 12px; background: #ffffff; }
              .header { text-align: center; margin-bottom: 24px; }
              .symbol { font-size: 28px; color: #b45309; margin-bottom: 4px; }
              h1 { font-size: 24px; color: #78350f; margin: 0; text-transform: uppercase; }
              .section-title { font-size: 15px; font-weight: bold; color: #b45309; border-bottom: 2px solid #fde68a; padding-bottom: 4px; margin-top: 18px; margin-bottom: 10px; }
              table { width: 100%; border-collapse: collapse; font-size: 13px; }
              td { padding: 5px 8px; vertical-align: top; }
              td.label { width: 35%; font-weight: bold; color: #78350f; }
              td.sep { width: 5%; font-weight: bold; }
              td.val { width: 60%; color: #1e293b; }
            </style>
          </head>
          <body onload="window.print(); window.close();">
            <div class="frame">
              <div class="header">
                <div class="symbol">卐 || श्री गणेशाय नमः || 卐</div>
                <h1>Marriage Biodata</h1>
              </div>
              <div class="section-title">Personal Details</div>
              <table>
                <tr><td class="label">Full Name</td><td class="sep">:</td><td class="val">${fullName}</td></tr>
                <tr><td class="label">Date of Birth</td><td class="sep">:</td><td class="val">${dob}</td></tr>
                <tr><td class="label">Place of Birth</td><td class="sep">:</td><td class="val">${birthPlace}</td></tr>
                <tr><td class="label">Height</td><td class="sep">:</td><td class="val">${height}</td></tr>
                <tr><td class="label">Rashi / Nakshatra</td><td class="sep">:</td><td class="val">${rashi}</td></tr>
              </table>
              <div class="section-title">Educational & Professional Details</div>
              <table>
                <tr><td class="label">Education</td><td class="sep">:</td><td class="val">${education}</td></tr>
                <tr><td class="label">Occupation</td><td class="sep">:</td><td class="val">${occupation}</td></tr>
              </table>
              <div class="section-title">Family Details</div>
              <table>
                <tr><td class="label">Father's Name</td><td class="sep">:</td><td class="val">${father}</td></tr>
                <tr><td class="label">Mother's Name</td><td class="sep">:</td><td class="val">${mother}</td></tr>
                <tr><td class="label">Siblings</td><td class="sep">:</td><td class="val">${siblings}</td></tr>
                <tr><td class="label">Contact Number</td><td class="sep">:</td><td class="val">${contact}</td></tr>
              </table>
            </div>
          </body>
        </html>
      `);
      win.document.close();
      toast.success("Biodata ready to print!");
    }
  };

  return (
    <div className="rounded-3xl bg-slate-900 border border-slate-800 p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-bold text-white">Marriage Biodata Maker</h3>
          <p className="text-xs text-slate-400">
            Traditional Indian matrimonial profile generator with horoscope and family details.
          </p>
        </div>
        <Button
          onClick={printBiodata}
          className="bg-amber-600 hover:bg-amber-500 text-white font-bold gap-2 rounded-xl"
        >
          <Printer className="size-4" />
          <span>Print Traditional Biodata</span>
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs text-slate-400 block mb-1">Full Name</Label>
              <Input
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="bg-slate-950 border-slate-800 text-xs text-slate-100 rounded-xl"
              />
            </div>
            <div>
              <Label className="text-xs text-slate-400 block mb-1">Date of Birth</Label>
              <Input
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                className="bg-slate-950 border-slate-800 text-xs text-slate-100 rounded-xl"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <Label className="text-xs text-slate-400 block mb-1">Place of Birth</Label>
              <Input
                value={birthPlace}
                onChange={(e) => setBirthPlace(e.target.value)}
                className="bg-slate-950 border-slate-800 text-xs text-slate-100 rounded-xl"
              />
            </div>
            <div>
              <Label className="text-xs text-slate-400 block mb-1">Height</Label>
              <Input
                value={height}
                onChange={(e) => setHeight(e.target.value)}
                className="bg-slate-950 border-slate-800 text-xs text-slate-100 rounded-xl"
              />
            </div>
            <div>
              <Label className="text-xs text-slate-400 block mb-1">Rashi / Nakshatra</Label>
              <Input
                value={rashi}
                onChange={(e) => setRashi(e.target.value)}
                className="bg-slate-950 border-slate-800 text-xs text-slate-100 rounded-xl"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs text-slate-400 block mb-1">Education</Label>
              <Input
                value={education}
                onChange={(e) => setEducation(e.target.value)}
                className="bg-slate-950 border-slate-800 text-xs text-slate-100 rounded-xl"
              />
            </div>
            <div>
              <Label className="text-xs text-slate-400 block mb-1">Occupation</Label>
              <Input
                value={occupation}
                onChange={(e) => setOccupation(e.target.value)}
                className="bg-slate-950 border-slate-800 text-xs text-slate-100 rounded-xl"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs text-slate-400 block mb-1">
                Father&apos;s Name & Profession
              </Label>
              <Input
                value={father}
                onChange={(e) => setFather(e.target.value)}
                className="bg-slate-950 border-slate-800 text-xs text-slate-100 rounded-xl"
              />
            </div>
            <div>
              <Label className="text-xs text-slate-400 block mb-1">Mother&apos;s Name</Label>
              <Input
                value={mother}
                onChange={(e) => setMother(e.target.value)}
                className="bg-slate-950 border-slate-800 text-xs text-slate-100 rounded-xl"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs text-slate-400 block mb-1">Siblings</Label>
              <Input
                value={siblings}
                onChange={(e) => setSiblings(e.target.value)}
                className="bg-slate-950 border-slate-800 text-xs text-slate-100 rounded-xl"
              />
            </div>
            <div>
              <Label className="text-xs text-slate-400 block mb-1">Contact Phone</Label>
              <Input
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                className="bg-slate-950 border-slate-800 text-xs text-slate-100 rounded-xl"
              />
            </div>
          </div>
        </div>

        {/* Live Traditional Preview */}
        <div className="bg-amber-50 text-amber-950 rounded-2xl p-6 border-4 border-double border-amber-600 shadow-xl">
          <div className="text-center mb-4">
            <div className="text-amber-800 font-serif text-lg font-bold">
              卐 || श्री गणेशाय नमः || 卐
            </div>
            <h2 className="text-xl font-bold uppercase tracking-wider text-amber-900 mt-1">
              Marriage Biodata
            </h2>
          </div>

          <div className="space-y-3 text-xs">
            <div className="font-bold text-amber-800 border-b border-amber-300 pb-0.5">
              Personal Details
            </div>
            <div className="grid grid-cols-2 gap-1.5 pl-2 text-slate-800">
              <span className="font-semibold text-amber-900">Name:</span> <span>{fullName}</span>
              <span className="font-semibold text-amber-900">DOB:</span> <span>{dob}</span>
              <span className="font-semibold text-amber-900">Birth Place:</span>{" "}
              <span>{birthPlace}</span>
              <span className="font-semibold text-amber-900">Height:</span> <span>{height}</span>
              <span className="font-semibold text-amber-900">Rashi:</span> <span>{rashi}</span>
            </div>

            <div className="font-bold text-amber-800 border-b border-amber-300 pb-0.5 pt-2">
              Career & Education
            </div>
            <div className="grid grid-cols-2 gap-1.5 pl-2 text-slate-800">
              <span className="font-semibold text-amber-900">Education:</span>{" "}
              <span>{education}</span>
              <span className="font-semibold text-amber-900">Occupation:</span>{" "}
              <span>{occupation}</span>
            </div>

            <div className="font-bold text-amber-800 border-b border-amber-300 pb-0.5 pt-2">
              Family & Contact
            </div>
            <div className="grid grid-cols-2 gap-1.5 pl-2 text-slate-800">
              <span className="font-semibold text-amber-900">Father:</span> <span>{father}</span>
              <span className="font-semibold text-amber-900">Mother:</span> <span>{mother}</span>
              <span className="font-semibold text-amber-900">Siblings:</span>{" "}
              <span>{siblings}</span>
              <span className="font-semibold text-amber-900">Contact:</span> <span>{contact}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ----------------- 3. SHOP NOTICE & POSTER MAKER -----------------
function ShopNoticePanel() {
  const [headline, setHeadline] = useState("PHOTOCOPY & XEROX");
  const [subline, setSubline] = useState("₹2 / PAGE (B&W) • ₹10 (COLOR)");
  const [footer, setFooter] = useState("ALL ONLINE FORMS FILLED HERE • UPI ACCEPTED");
  const [accentColor, setAccentColor] = useState("#2563eb");

  const presets = [
    {
      h: "PHOTOCOPY & XEROX",
      s: "₹2 / PAGE (B&W) • ₹10 (COLOR)",
      f: "FAST SERVICE • HIGH SPEED XEROX",
      c: "#2563eb",
    },
    {
      h: "ONLINE FORMS & MEESEVA",
      s: "PAN CARD • AADHAAR • EPFO • PASSPORT",
      f: "GOVT. PORTAL SERVICES AVAILABLE",
      c: "#16a34a",
    },
    {
      h: "LUNCH BREAK",
      s: "SHOP CLOSED FOR 45 MINUTES",
      f: "RE-OPENS PROMPTLY AT 2:00 PM",
      c: "#dc2626",
    },
    {
      h: "PAYMENT ACCEPTED HERE",
      s: "SCAN & PAY VIA ANY UPI APP",
      f: "PHONEPE • GPAY • PAYTM • BHIM",
      c: "#9333ea",
    },
  ];

  const printPoster = () => {
    const win = window.open("");
    if (win) {
      win.document.write(`
        <html>
          <head>
            <title>Shop Notice - ${headline}</title>
            <style>
              @page { size: A4 portrait; margin: 10mm; }
              body { margin: 0; font-family: 'Arial Black', Impact, sans-serif; display: flex; align-items: center; justify-content: center; height: 95vh; }
              .poster { width: 95%; height: 95%; border: 12px solid ${accentColor}; border-radius: 20px; display: flex; flex-direction: column; justify-content: space-between; align-items: center; text-align: center; padding: 40px; box-sizing: border-box; }
              .headline { font-size: 56px; color: ${accentColor}; text-transform: uppercase; line-height: 1.1; margin-top: 40px; }
              .subline { font-size: 38px; color: #0f172a; margin: 40px 0; line-height: 1.3; }
              .footer { font-size: 24px; color: #475569; border-top: 4px solid #cbd5e1; width: 100%; padding-top: 25px; margin-bottom: 20px; }
            </style>
          </head>
          <body onload="window.print(); window.close();">
            <div class="poster">
              <div class="headline">${headline}</div>
              <div class="subline">${subline}</div>
              <div class="footer">${footer}</div>
            </div>
          </body>
        </html>
      `);
      win.document.close();
      toast.success("Shop notice ready to print on A4!");
    }
  };

  return (
    <div className="rounded-3xl bg-slate-900 border border-slate-800 p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-bold text-white">Shop Notice & Poster Maker</h3>
          <p className="text-xs text-slate-400">
            Generate high-visibility bold window posters and counter signs ready to print on A4.
          </p>
        </div>
        <Button
          onClick={printPoster}
          className="bg-blue-600 hover:bg-blue-500 text-white font-bold gap-2 rounded-xl"
        >
          <Printer className="size-4" />
          <span>Print A4 Poster</span>
        </Button>
      </div>

      <div className="space-y-4">
        {/* Preset Pills */}
        <div>
          <span className="text-xs text-slate-400 block mb-2">Quick 1-Click Presets</span>
          <div className="flex flex-wrap gap-2">
            {presets.map((p, i) => (
              <button
                key={i}
                type="button"
                onClick={() => {
                  setHeadline(p.h);
                  setSubline(p.s);
                  setFooter(p.f);
                  setAccentColor(p.c);
                }}
                className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 hover:border-slate-700 text-xs font-semibold text-slate-300 transition-colors"
              >
                {p.h}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-center">
          <div className="space-y-3">
            <div>
              <Label className="text-xs text-slate-400 block mb-1">Headline (Big Bold Text)</Label>
              <Input
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                className="bg-slate-950 border-slate-800 text-xs text-slate-100 rounded-xl"
              />
            </div>
            <div>
              <Label className="text-xs text-slate-400 block mb-1">Subline / Pricing Details</Label>
              <Input
                value={subline}
                onChange={(e) => setSubline(e.target.value)}
                className="bg-slate-950 border-slate-800 text-xs text-slate-100 rounded-xl"
              />
            </div>
            <div>
              <Label className="text-xs text-slate-400 block mb-1">Footer / Timing Note</Label>
              <Input
                value={footer}
                onChange={(e) => setFooter(e.target.value)}
                className="bg-slate-950 border-slate-800 text-xs text-slate-100 rounded-xl"
              />
            </div>
            <div>
              <Label className="text-xs text-slate-400 block mb-1">Poster Border Color</Label>
              <div className="flex gap-2">
                {["#2563eb", "#16a34a", "#dc2626", "#9333ea", "#ea580c"].map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setAccentColor(c)}
                    style={{ backgroundColor: c }}
                    className={`size-7 rounded-full border-2 transition-transform ${
                      accentColor === c ? "scale-110 border-white" : "border-transparent"
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Live Preview */}
          <div
            className="bg-white rounded-2xl p-6 shadow-2xl flex flex-col justify-between items-center text-center min-h-[320px]"
            style={{ border: `8px solid ${accentColor}` }}
          >
            <div
              className="text-2xl font-black uppercase text-slate-900 mt-2"
              style={{ color: accentColor }}
            >
              {headline}
            </div>
            <div className="text-base font-extrabold text-slate-800 my-4">{subline}</div>
            <div className="text-xs font-semibold text-slate-500 border-t border-slate-300 w-full pt-3">
              {footer}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
