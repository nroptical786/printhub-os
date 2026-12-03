import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import {
  Search,
  ArrowLeft,
  Lock,
  ChevronRight,
  Printer,
  Sparkles,
} from "lucide-react";

import { useAuth } from "@/lib/auth";
import {
  TOOL_CATEGORIES,
  ALL_TOOLS,
  getCategoryIconComponent,
  getToolIconComponent,
} from "./types";
import {
  useShopToolsState,
  shopToolsStore,
} from "./tool-navigation-store";
import { PdfToolsWorkspace } from "./PdfTools";
import { PhotoStudioWorkspace } from "./PhotoStudio";
import { IdPvcStudioWorkspace } from "./IdPvcStudio";
import { DesignStudioWorkspace } from "./DesignStudio";
import { ImageToolsWorkspace } from "./ImageTools";
import { CounterServicesWorkspace } from "./CounterServices";
import { cn } from "@/lib/utils";

const CATEGORY_META: Record<string, { title: string; description: string }> = {
  all: {
    title: "All Tools Suite",
    description: "Complete professional workstation for fast document processing, photo sheets, ID cards, designing, image resizing, and counter billing.",
  },
  pdf: {
    title: "1. Document & PDF Suite",
    description: "Combine, split, rotate, watermark, and perspective auto-crop multi-page PDFs with zero quality loss.",
  },
  photo: {
    title: "2. Photo Studio Suite",
    description: "Create official Indian Passport (35×45mm), US Visa (2×2\"), Stamp size layouts on 4×6 / A4 with smart background replacement.",
  },
  pvc: {
    title: "3. ID & PVC Cards Suite",
    description: "CR80 standard auto-alignment (85.6mm × 54mm) with cutting marks for Aadhaar, Voter ID, and PAN card printing.",
  },
  design: {
    title: "4. Design Studio Suite",
    description: "Produce ATS-friendly resumes, formatted marriage biodata with horoscope sections, and high-visibility shop notices.",
  },
  image: {
    title: "5. Image Tools Suite",
    description: "Strict UPSC, SSC, and state recruitment portal target KB compression (<50KB / <20KB) and high-contrast scan filters.",
  },
  print_prep: {
    title: "6. Print Prep Suite",
    description: "Verify duplex orientation, booklet 2-up / 4-up imposition layouts, and ink usage before sending to physical printers.",
  },
  counter: {
    title: "7. Counter & UPI Suite",
    description: "Instant dynamic BharatQR payment requests and transparent counter rate billing for Xerox, lamination, and binding.",
  },
};

export function ShopToolsContainer() {
  const { hasPermission } = useAuth();
  const { selectedCategory, searchQuery, activeToolId } = useShopToolsState();

  const filteredTools = ALL_TOOLS.filter((t) => {
    const matchesCat = selectedCategory === "all" || t.category === selectedCategory;
    const matchesSearch =
      searchQuery.trim() === "" ||
      t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const activeTool = ALL_TOOLS.find((t) => t.id === activeToolId);
  const currentCategoryInfo = CATEGORY_META[selectedCategory] ?? CATEGORY_META["all"]!;
  const ActiveCategoryIcon = getCategoryIconComponent(selectedCategory);

  return (
    <div className="space-y-6">
      {/* If a tool is active, show the active tool workspace with back button */}
      {activeTool ? (
        <div className="space-y-4">
          <div className="apple-card flex flex-wrap items-center justify-between gap-3 p-4">
            <button
              type="button"
              onClick={() => shopToolsStore.setActiveToolId(null)}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-[#E5E5EA] bg-[#F5F5F7] px-4 py-2 text-xs font-semibold text-[#1D1D1F] transition-colors hover:bg-[#E5E5EA]/70"
            >
              <ArrowLeft className="size-4" strokeWidth={1.75} />
              <span>Back to Tools Catalog</span>
            </button>

            <div className="flex items-center gap-2 text-xs font-medium text-[#6E6E73]">
              <span>Category:</span>
              <span className="uppercase text-[#007AFF] font-semibold">{activeTool.category}</span>
              <span className="text-[#D1D1D6]">/</span>
              <span className="text-[#1D1D1F] font-semibold">{activeTool.name}</span>
            </div>
          </div>

          {/* Render Active Tool Panel */}
          {activeTool.category === "pdf" && (
            <PdfToolsWorkspace
              initialSubtool={
                activeTool.id === "pdf_split"
                  ? "split"
                  : activeTool.id === "pdf_rotate"
                    ? "rotate"
                    : activeTool.id === "pdf_watermark"
                      ? "watermark"
                      : activeTool.id === "doc_autocrop"
                        ? "autocrop"
                        : "merge"
              }
            />
          )}

          {activeTool.category === "photo" && (
            <PhotoStudioWorkspace
              initialSubtool={
                activeTool.id === "photo_bg_remover"
                  ? "bg"
                  : activeTool.id === "photo_notary"
                    ? "notary"
                    : "passport"
              }
            />
          )}

          {activeTool.category === "pvc" && <IdPvcStudioWorkspace />}

          {activeTool.category === "design" && (
            <DesignStudioWorkspace
              initialSubtool={
                activeTool.id === "design_biodata"
                  ? "biodata"
                  : activeTool.id === "design_notices"
                    ? "notices"
                    : "resume"
              }
            />
          )}

          {activeTool.category === "image" && (
            <ImageToolsWorkspace
              initialSubtool={activeTool.id === "image_converter" ? "converter" : "resizer"}
            />
          )}

          {activeTool.category === "counter" && (
            <CounterServicesWorkspace
              initialSubtool={activeTool.id === "counter_calculator" ? "calculator" : "upi"}
            />
          )}

          {activeTool.category === "print_prep" && (
            <div className="surface-card p-10 text-center space-y-4 max-w-xl mx-auto">
              <span className="inline-flex size-14 items-center justify-center rounded-2xl bg-primary-soft text-primary mx-auto">
                <Printer className="size-8" />
              </span>
              <h3 className="text-xl font-bold text-foreground">Print Preparation Suite</h3>
              <p className="text-xs text-muted-foreground max-w-md mx-auto leading-relaxed">
                Automatic Duplex alignment, 2-up & 4-up booklet layout simulation, and CMYK ink
                estimation.
              </p>
              <div className="pt-2 flex justify-center">
                <button
                  type="button"
                  onClick={() => shopToolsStore.setActiveToolId("pdf_merge")}
                  className="gradient-primary text-primary-foreground text-xs font-bold px-6 py-3 rounded-2xl shadow-glow transition-transform active:scale-95"
                >
                  Open PDF Document Preparation
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Tools Catalog Grid */
        <div className="space-y-6">
          {/* Top Filter and Search Bar */}
          <div className="space-y-4">
            <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
              {/* Search Input */}
              <div className="relative w-full md:w-80">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-[#8E8E93]" strokeWidth={1.75} />
                <input
                  type="text"
                  placeholder="Search tools (passport, merge, aadhaar, resize)..."
                  value={searchQuery}
                  onChange={(e) => shopToolsStore.setSearchQuery(e.target.value)}
                  className="h-11 w-full rounded-full border border-transparent bg-[#E5E5EA]/65 pl-10 pr-4 text-xs text-[#1D1D1F] placeholder:text-[#8E8E93] outline-none transition-all focus:border-[#007AFF]/40 focus:bg-white focus:ring-2 focus:ring-[#007AFF]/15"
                />
              </div>

              {/* Status Indicator */}
              <div className="hidden sm:flex items-center gap-2 text-xs font-medium text-[#6E6E73]">
                <span className="inline-flex size-2 rounded-full bg-[#34C759]" />
                <span>
                  Showing <strong className="text-[#1D1D1F]">{filteredTools.length}</strong> of{" "}
                  {ALL_TOOLS.length} tools
                </span>
              </div>
            </div>

            {/* Seven Category Pills in Exact Required Order */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 pt-0.5 no-scrollbar">
              {TOOL_CATEGORIES.map((cat) => {
                const CatIcon = getCategoryIconComponent(cat.id);
                const isSelected = selectedCategory === cat.id;

                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => shopToolsStore.setSelectedCategory(cat.id)}
                    className={cn(
                      "flex min-h-[38px] items-center gap-2 px-3.5 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007AFF]/40",
                      isSelected
                        ? "bg-[#007AFF] text-white shadow-[0_2px_10px_rgba(0,122,255,0.25)]"
                        : "bg-white border border-[#E5E5EA] text-[#6E6E73] hover:bg-[#F5F5F7] hover:text-[#1D1D1F]",
                    )}
                  >
                    <CatIcon size={15} strokeWidth={1.75} />
                    <span>{cat.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Category Header Banner */}
          <div className="apple-card p-5 md:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-[#007AFF]/10 text-[#007AFF]">
                <ActiveCategoryIcon size={24} strokeWidth={1.75} />
              </span>
              <div>
                <h2 className="text-lg font-bold tracking-tight text-[#1D1D1F]">
                  {currentCategoryInfo.title}
                </h2>
                <p className="text-xs text-[#6E6E73] mt-0.5 max-w-2xl leading-relaxed">
                  {currentCategoryInfo.description}
                </p>
              </div>
            </div>

            <div className="shrink-0 flex items-center gap-2">
              <span className="text-[11px] font-semibold px-3 py-1 rounded-full bg-[#007AFF]/10 text-[#007AFF]">
                {filteredTools.length} {filteredTools.length === 1 ? "Tool" : "Tools"}
              </span>
            </div>
          </div>

          {/* Professional Tool Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <AnimatePresence>
              {filteredTools.map((tool, idx) => {
                const isPermitted = hasPermission(tool.permissionKey);
                const ToolIcon = getToolIconComponent(tool.id);

                return (
                  <motion.div
                    key={tool.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.015, duration: 0.2 }}
                    onClick={() => {
                      if (!isPermitted) {
                        toast.error(`Tool access disabled for Staff account by Shop Admin.`);
                        return;
                      }
                      shopToolsStore.setActiveToolId(tool.id);
                    }}
                    className={cn(
                      "group relative rounded-[20px] p-5 border text-left flex flex-col justify-between transition-all duration-150 cursor-pointer h-full",
                      isPermitted
                          ? "bg-white border-[#E5E5EA] shadow-[0_2px_10px_rgba(0,0,0,0.03)] hover:border-[#007AFF]/40 hover:shadow-[0_6px_20px_rgba(0,0,0,0.06)]"
                          : "bg-[#F5F5F7] border-[#E5E5EA] opacity-65 cursor-not-allowed",
                    )}
                  >
                    <div>
                      {/* Top Header with Icon and Badges */}
                      <div className="flex items-center justify-between mb-4">
                        <span
                          className={cn(
                            "size-11 rounded-2xl flex items-center justify-center transition-colors duration-150",
                            isPermitted
                              ? "bg-[#007AFF]/10 text-[#007AFF]"
                              : "bg-[#E5E5EA] text-[#8E8E93]",
                          )}
                        >
                          <ToolIcon size={22} strokeWidth={1.75} />
                        </span>

                        <div className="flex items-center gap-1.5">
                          {tool.badge && (
                            <span className="text-[10px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#007AFF]/10 text-[#007AFF]">
                              {tool.badge}
                            </span>
                          )}
                          {!isPermitted && (
                            <span className="flex items-center gap-1 text-[10px] font-semibold text-[#B25000] bg-[#FF9500]/12 px-2.5 py-0.5 rounded-full">
                              <Lock className="size-3" strokeWidth={1.75} />
                              <span>Disabled</span>
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Tool Title and Description */}
                      <h3 className="text-[15px] font-semibold text-[#1D1D1F] group-hover:text-[#007AFF] transition-colors">
                        {tool.name}
                      </h3>
                      <p className="mt-1 text-xs text-[#6E6E73] leading-relaxed line-clamp-2">
                        {tool.description}
                      </p>
                    </div>

                    {/* Card Footer */}
                    <div className="mt-5 pt-3 border-t border-[#E5E5EA] flex items-center justify-between text-xs font-semibold text-[#007AFF]">
                      <span>{isPermitted ? "Launch Workspace" : "Access Restricted"}</span>
                      <ChevronRight className="size-4 group-hover:translate-x-1 transition-transform" strokeWidth={1.75} />
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>

          {filteredTools.length === 0 && (
            <div className="surface-card text-center py-16 p-8 border-dashed">
              <Search className="size-10 text-muted-foreground mx-auto mb-3" />
              <p className="text-sm font-semibold text-foreground">
                No tools found matching &quot;{searchQuery}&quot;
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Try adjusting your search query or reset the category filter.
              </p>
              <button
                type="button"
                onClick={() => {
                  shopToolsStore.setSearchQuery("");
                  shopToolsStore.setSelectedCategory("all");
                }}
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline"
              >
                Reset filters
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
