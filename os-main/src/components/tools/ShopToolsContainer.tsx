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
          <div className="surface-card flex flex-wrap items-center justify-between gap-3 p-4">
            <button
              type="button"
              onClick={() => shopToolsStore.setActiveToolId(null)}
              className="inline-flex items-center gap-2 text-xs font-bold text-foreground bg-secondary hover:bg-secondary/80 px-4 py-2 rounded-2xl border border-border/80 transition-colors shadow-xs"
            >
              <ArrowLeft className="size-4" />
              <span>Back to Tools Catalog</span>
            </button>

            <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
              <span>Category:</span>
              <span className="uppercase text-primary font-bold">{activeTool.category}</span>
              <span className="text-border">/</span>
              <span className="text-foreground font-bold">{activeTool.name}</span>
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
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search tools (passport, merge, aadhaar, resize)..."
                  value={searchQuery}
                  onChange={(e) => shopToolsStore.setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-card border border-border/80 focus:border-primary focus:ring-2 focus:ring-primary/20 text-xs text-foreground placeholder:text-muted-foreground rounded-2xl outline-none transition-all shadow-xs"
                />
              </div>

              {/* Status Indicator */}
              <div className="hidden sm:flex items-center gap-2 text-xs font-semibold text-muted-foreground">
                <span className="inline-flex size-2 rounded-full bg-success" />
                <span>
                  Showing <strong className="text-foreground">{filteredTools.length}</strong> of{" "}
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
                      "flex items-center gap-2 px-3.5 py-2 rounded-2xl text-xs font-semibold whitespace-nowrap transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
                      isSelected
                        ? "gradient-primary text-primary-foreground font-bold shadow-soft"
                        : "bg-card border border-border/80 text-muted-foreground hover:bg-accent/60 hover:text-foreground shadow-xs",
                    )}
                  >
                    <CatIcon size={15} strokeWidth={2} />
                    <span>{cat.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Category Header Banner */}
          <div className="surface-card p-5 md:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-primary-soft text-primary shadow-xs">
                <ActiveCategoryIcon size={24} strokeWidth={2} />
              </span>
              <div>
                <h2 className="text-lg font-bold text-foreground">
                  {currentCategoryInfo.title}
                </h2>
                <p className="text-xs text-muted-foreground mt-0.5 max-w-2xl leading-relaxed">
                  {currentCategoryInfo.description}
                </p>
              </div>
            </div>

            <div className="shrink-0 flex items-center gap-2">
              <span className="text-[11px] font-bold px-3 py-1 rounded-full bg-primary-soft text-primary">
                {filteredTools.length} {filteredTools.length === 1 ? "Tool" : "Tools"}
              </span>
            </div>
          </div>

          {/* Professional Tool Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            <AnimatePresence>
              {filteredTools.map((tool, idx) => {
                const isPermitted = hasPermission(tool.permissionKey);
                const ToolIcon = getToolIconComponent(tool.id);

                return (
                  <motion.div
                    key={tool.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.02, duration: 0.2 }}
                    onClick={() => {
                      if (!isPermitted) {
                        toast.error(`Tool access disabled for Staff account by Shop Admin.`);
                        return;
                      }
                      shopToolsStore.setActiveToolId(tool.id);
                    }}
                    className={cn(
                      "group relative rounded-3xl p-5 border text-left flex flex-col justify-between transition-all duration-200 cursor-pointer h-full",
                      isPermitted
                          ? "bg-card border-border/80 hover:border-primary/50 hover:shadow-float shadow-soft"
                          : "bg-muted/40 border-border/60 opacity-65 cursor-not-allowed",
                    )}
                  >
                    <div>
                      {/* Top Header with Icon and Badges */}
                      <div className="flex items-center justify-between mb-4">
                        <span
                          className={cn(
                            "size-12 rounded-2xl flex items-center justify-center transition-colors duration-150",
                            isPermitted
                              ? "bg-primary-soft text-primary shadow-xs"
                              : "bg-muted text-muted-foreground",
                          )}
                        >
                          <ToolIcon size={24} strokeWidth={2} />
                        </span>

                        <div className="flex items-center gap-1.5">
                          {tool.badge && (
                            <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-primary-soft text-primary border border-primary/20">
                              {tool.badge}
                            </span>
                          )}
                          {!isPermitted && (
                            <span className="flex items-center gap-1 text-[10px] font-bold text-amber-600 bg-amber-500/10 border border-amber-500/20 px-2.5 py-0.5 rounded-full">
                              <Lock className="size-3" />
                              <span>Disabled</span>
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Tool Title and Description */}
                      <h3 className="text-base font-bold text-foreground group-hover:text-primary transition-colors">
                        {tool.name}
                      </h3>
                      <p className="mt-1.5 text-xs text-muted-foreground leading-relaxed line-clamp-2">
                        {tool.description}
                      </p>
                    </div>

                    {/* Card Footer */}
                    <div className="mt-5 pt-3.5 border-t border-border/60 flex items-center justify-between text-xs font-semibold text-primary group-hover:text-primary transition-colors">
                      <span>{isPermitted ? "Launch Workspace" : "Access Restricted"}</span>
                      <ChevronRight className="size-4 group-hover:translate-x-1 transition-transform" />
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
