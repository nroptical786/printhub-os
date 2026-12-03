import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Search,
  ExternalLink,
  ShieldCheck,
  Building2,
  CheckCircle2,
  X,
  Info,
  Download,
  FileText,
  Wrench,
  ChevronDown,
  ArrowUpRight,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  ALL_GOV_SERVICES,
  JURISDICTION_DOMAINS,
  TGMF_APPLICATION_FORMS,
  TGMF_DRIVERS_SOFTWARE,
  type GovServiceItem,
  type SubServiceAction,
  type ServiceForm,
} from "@/data/government-services";
import { useServicesState, servicesStore } from "@/components/services/services-navigation-store";

interface GovernmentServicesContainerProps {
  className?: string;
  basePath?: string;
}

export function GovernmentServicesContainer({ className }: GovernmentServicesContainerProps) {
  const { selectedDomain, selectedCategory, searchQuery } = useServicesState();
  const [localSearch, setLocalSearch] = useState(searchQuery);
  const [selectedService, setSelectedService] = useState<GovServiceItem | null>(null);
  const [activeFormDept, setActiveFormDept] = useState<string>("all");
  const [filterDropdownOpen, setFilterDropdownOpen] = useState(false);
  const filterDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!filterDropdownOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (filterDropdownRef.current && !filterDropdownRef.current.contains(e.target as Node)) {
        setFilterDropdownOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setFilterDropdownOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, [filterDropdownOpen]);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setLocalSearch(val);
    servicesStore.setSearchQuery(val);
  };

  const handleClearSearch = () => {
    setLocalSearch("");
    servicesStore.setSearchQuery("");
  };

  const handleSelectDomain = (domainId: string) => {
    servicesStore.setSelectedDomain(domainId);
  };

  // Filter canonical service modules
  const filteredServices = useMemo(() => {
    return ALL_GOV_SERVICES.filter((service) => {
      // Domain filter
      if (selectedDomain === "telangana" && service.jurisdiction !== "Telangana") return false;
      if (selectedDomain === "central" && service.jurisdiction !== "Central") return false;
      if (
        selectedDomain === "travel-temples" &&
        !service.sourceCategory.includes("Ticket Bookings") &&
        !service.sourceCategory.includes("Temple")
      )
        return false;

      // Category filter (if specific category was clicked in sidebar)
      if (selectedCategory !== "all") {
        const catLower = selectedCategory.toLowerCase();
        const matchesCategory =
          service.sourceCategory.toLowerCase().includes(catLower) ||
          service.subcategory.toLowerCase().includes(catLower) ||
          service.tags.includes(catLower);
        if (!matchesCategory) return false;
      }

      // Search filter
      const query = (localSearch || "").trim().toLowerCase();
      if (!query) return true;

      const matchName = service.name.toLowerCase().includes(query);
      const matchDept = service.department.toLowerCase().includes(query);
      const matchCat = service.categoryName.toLowerCase().includes(query);
      const matchActions = service.actions.some((a) => a.label.toLowerCase().includes(query));
      const matchForms = service.forms?.some((f) => f.title.toLowerCase().includes(query));
      const matchTags = service.tags.some((t) => t.toLowerCase().includes(query));

      return matchName || matchDept || matchCat || matchActions || matchForms || matchTags;
    });
  }, [selectedDomain, selectedCategory, localSearch]);

  // Filter application forms when on "forms" tab
  const filteredForms = useMemo(() => {
    return TGMF_APPLICATION_FORMS.filter((form) => {
      if (activeFormDept !== "all" && form.departmentOrCategory !== activeFormDept) {
        return false;
      }
      const query = (localSearch || "").trim().toLowerCase();
      if (!query) return true;
      return (
        form.formTitle.toLowerCase().includes(query) ||
        form.departmentOrCategory.toLowerCase().includes(query)
      );
    });
  }, [activeFormDept, localSearch]);

  // Unique departments for application forms
  const formDepartments = useMemo(() => {
    const set = new Set<string>();
    TGMF_APPLICATION_FORMS.forEach((f) => set.add(f.departmentOrCategory));
    return Array.from(set);
  }, []);

  return (
    <div className={cn("space-y-6 pb-12", className)}>
      {/* 1. Official TGMF Header Banner */}
      <section className="relative overflow-hidden rounded-3xl border border-emerald-500/20 bg-linear-to-br from-emerald-500/10 via-card to-background p-6 shadow-sm md:p-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge className="bg-emerald-600/15 text-emerald-700 dark:text-emerald-300 border-none font-semibold text-xs flex items-center gap-1.5 px-3 py-1">
                <ShieldCheck className="size-3.5" /> Telangana MeeSeva Federation (TGMF) Verified
              </Badge>
              <Badge variant="outline" className="border-border/60 text-xs text-muted-foreground">
                Regd. No. 336/2016
              </Badge>
              <Badge variant="outline" className="border-border/60 text-xs text-muted-foreground">
                GOIT Services
              </Badge>
            </div>
            <h1 className="text-2xl font-black tracking-tight text-foreground md:text-3xl">
              GOIT Services
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
              Complete source-audited portal directory for Central and Telangana State services.
              Includes direct citizen applications, tracking, downloadable application forms &
              affidavits, and official biometric driver packages.
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <div className="flex items-center gap-3 rounded-2xl border border-border/60 bg-card/80 p-3 shadow-2xs backdrop-blur-xs">
              <img
                src="/assets/logos/tgmf.jpg"
                alt="Telangana MeeSeva Federation"
                className="size-10 rounded-xl object-contain border border-border/50"
              />
              <img
                src="/assets/logos/telangana-state.svg"
                alt="Government of Telangana"
                className="size-10 object-contain"
              />
              <img
                src="/assets/logos/india-emblem.svg"
                alt="Government of India"
                className="size-10 object-contain"
              />
              <div className="border-l border-border/80 pl-2.5 text-right">
                <p className="text-xs font-bold text-foreground">GOIT Services</p>
                <p className="text-[11px] text-muted-foreground">111 Forms & PDFs</p>
              </div>
            </div>
          </div>
        </div>

        {/* Global Search & Single-Select Service Filter */}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="text"
              value={localSearch}
              onChange={handleSearchChange}
              placeholder="Search across GOIT Services, forms, or departments (e.g. Aadhaar, Dharani, FSC Ration, TSPSC)..."
              className="h-11 rounded-2xl border-border/80 bg-background/90 pl-10 pr-10 text-sm shadow-2xs focus-visible:ring-emerald-500/40"
            />
            {localSearch && (
              <button
                type="button"
                onClick={handleClearSearch}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>

          {/* Mutually Exclusive Single-Select Service Filter Dropdown */}
          <div ref={filterDropdownRef} className="relative">
            <button
              type="button"
              onClick={() => setFilterDropdownOpen((prev) => !prev)}
              aria-expanded={filterDropdownOpen}
              className="flex h-11 items-center gap-2 rounded-2xl border border-border/80 bg-background/90 px-4 text-xs font-bold text-foreground shadow-2xs hover:bg-accent/60"
            >
              <span>
                {selectedCategory !== "all"
                  ? `Service: ${selectedCategory.toUpperCase()}`
                  : "Filter by Service"}
              </span>
              {selectedCategory !== "all" ? (
                <span
                  role="button"
                  tabIndex={0}
                  aria-label="Clear selected service filter"
                  onClick={(e) => {
                    e.stopPropagation();
                    servicesStore.setSelectedCategory("all");
                    setFilterDropdownOpen(false);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.stopPropagation();
                      servicesStore.setSelectedCategory("all");
                      setFilterDropdownOpen(false);
                    }
                  }}
                  className="rounded-full bg-muted p-0.5 text-muted-foreground hover:text-foreground"
                >
                  <X className="size-3" />
                </span>
              ) : (
                <ChevronDown
                  className={cn(
                    "size-3.5 text-muted-foreground transition-transform duration-150",
                    filterDropdownOpen && "rotate-180",
                  )}
                />
              )}
            </button>

            {filterDropdownOpen && (
              <div className="absolute right-0 z-30 mt-2 w-64 rounded-2xl border border-border bg-card p-1.5 shadow-float">
                {[
                  { id: "all", label: "All GOIT Services" },
                  { id: "meeseva", label: "MeeSeva Franchise Links" },
                  { id: "land", label: "Land Records (Bhu Bharati)" },
                  { id: "fsc", label: "Civil Supplies (Ration Card)" },
                  { id: "rta", label: "Transport & RTA Services" },
                  { id: "aadhaar", label: "Aadhaar Services (UIDAI)" },
                  { id: "passport", label: "Passport Seva Portal" },
                  { id: "education", label: "Student Services & CETs" },
                  { id: "recruitments", label: "Recruitments (TSPSC/UPSC)" },
                  { id: "welfare", label: "Pensions & Health (PMJAY)" },
                  { id: "grievance", label: "Grievances (CPGRAMS/1930)" },
                ].map((opt) => {
                  const active = selectedCategory === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        servicesStore.setSelectedCategory(opt.id);
                        setFilterDropdownOpen(false);
                      }}
                      className={cn(
                        "flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-semibold transition-colors",
                        active ? "bg-emerald-600 text-white" : "text-foreground hover:bg-muted/70",
                      )}
                    >
                      <span>{opt.label}</span>
                      {active && <CheckCircle2 className="size-3.5" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {(localSearch || selectedCategory !== "all" || selectedDomain !== "all") && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setLocalSearch("");
                servicesStore.clearFilter();
                setFilterDropdownOpen(false);
              }}
              className="rounded-2xl border-border/60 text-xs font-semibold"
            >
              Clear Filter
            </Button>
          )}
        </div>
      </section>

      {/* 2. High-Level Jurisdiction / Domain Filter Tabs */}
      <section className="space-y-2">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Service Domains & Portals
          </h2>
          <span className="text-xs font-medium text-muted-foreground">
            {selectedDomain === "forms"
              ? `${filteredForms.length} Application Forms`
              : selectedDomain === "drivers"
                ? `${TGMF_DRIVERS_SOFTWARE.length} Driver Packages`
                : `${filteredServices.length} Service Modules (${filteredServices.reduce((acc, s) => acc + s.actions.length, 0)} Links)`}
          </span>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-2 pt-1 no-scrollbar">
          {JURISDICTION_DOMAINS.map((domain) => {
            const isSelected = selectedDomain === domain.id;

            return (
              <button
                key={domain.id}
                type="button"
                onClick={() => handleSelectDomain(domain.id)}
                className={cn(
                  "flex shrink-0 items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-semibold transition-all shadow-2xs",
                  isSelected
                    ? "bg-emerald-600 text-white font-bold shadow-soft"
                    : "border border-border/60 bg-card text-muted-foreground hover:bg-accent/60 hover:text-foreground",
                )}
              >
                <span>{domain.name}</span>
                <span
                  className={cn(
                    "rounded-full px-2 py-0.5 text-[10px] font-bold",
                    isSelected ? "bg-white/20 text-white" : "bg-muted text-muted-foreground",
                  )}
                >
                  {domain.badge}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. Main Content Views */}
      {selectedDomain === "forms" ? (
        /* APPLICATION FORMS TAB VIEW */
        <section className="space-y-4">
          {/* Department Filter for Forms */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar text-xs">
            <span className="text-muted-foreground font-semibold shrink-0 mr-1">Filter Dept:</span>
            <button
              type="button"
              onClick={() => setActiveFormDept("all")}
              className={cn(
                "rounded-xl px-2.5 py-1 font-semibold shrink-0 transition-colors",
                activeFormDept === "all"
                  ? "bg-emerald-600 text-white"
                  : "bg-muted/70 text-muted-foreground hover:text-foreground",
              )}
            >
              All Departments ({TGMF_APPLICATION_FORMS.length})
            </button>
            {formDepartments.map((dept) => (
              <button
                key={dept}
                type="button"
                onClick={() => setActiveFormDept(dept)}
                className={cn(
                  "rounded-xl px-2.5 py-1 font-semibold shrink-0 transition-colors truncate max-w-[220px]",
                  activeFormDept === dept
                    ? "bg-emerald-600 text-white"
                    : "bg-muted/70 text-muted-foreground hover:text-foreground",
                )}
              >
                {dept}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredForms.map((form, idx) => (
              <div
                key={idx}
                className="group flex flex-col justify-between rounded-3xl border border-border/70 bg-card p-4.5 shadow-2xs transition-all hover:border-emerald-500/40 hover:shadow-soft"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <Badge
                      variant="outline"
                      className="text-[10px] bg-emerald-500/5 text-emerald-700 border-emerald-500/20 font-medium"
                    >
                      {form.departmentOrCategory}
                    </Badge>
                    <span className="text-[10px] text-muted-foreground font-semibold">
                      PDF Document
                    </span>
                  </div>
                  <h3 className="mt-2 text-sm font-bold text-foreground leading-snug group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors">
                    {form.formTitle}
                  </h3>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Official MeeSeva application form & affidavit proforma. Ready for counter
                    printing.
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-border/50 flex items-center justify-between gap-2">
                  <a
                    href={form.downloadUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-2xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white transition-all hover:bg-emerald-700 shadow-2xs"
                  >
                    <Download className="size-3.5" />
                    <span>Download Form PDF</span>
                  </a>
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : selectedDomain === "drivers" ? (
        /* BIOMETRIC DRIVERS & TOOLS TAB VIEW */
        <section className="space-y-4">
          <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-4 text-xs">
            <h3 className="font-bold text-foreground flex items-center gap-2">
              <Wrench className="size-4 text-emerald-600" />
              MeeSeva Operator Biometric & System Utility Packages
            </h3>
            <p className="mt-1 text-muted-foreground">
              Official device drivers, RD services, and digital signature components curated by
              Telangana MeeSeva Federation for counter hardware setup.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {TGMF_DRIVERS_SOFTWARE.map((tool, idx) => (
              <div
                key={idx}
                className="group flex flex-col justify-between rounded-3xl border border-border/70 bg-card p-4.5 shadow-2xs transition-all hover:border-emerald-500/40 hover:shadow-soft"
              >
                <div>
                  <div className="flex size-10 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-600">
                    <Wrench className="size-5" />
                  </div>
                  <h3 className="mt-3 text-sm font-bold text-foreground leading-snug">
                    {tool.label}
                  </h3>
                  <p className="mt-1 text-xs text-muted-foreground line-clamp-2">
                    Official driver / signer package for biometric scanners and MeeSeva franchise
                    hardware.
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-border/50">
                  <a
                    href={tool.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex w-full items-center justify-center gap-1.5 rounded-2xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white transition-all hover:bg-emerald-700 shadow-2xs"
                  >
                    <Download className="size-3.5" />
                    <span>Download Package</span>
                  </a>
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : (
        /* CANONICAL SERVICES GRID */
        <section className="space-y-4">
          {filteredServices.length > 0 ? (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {filteredServices.map((service) => (
                <ComprehensiveServiceCard
                  key={service.id}
                  service={service}
                  onOpenDetails={() => setSelectedService(service)}
                />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-border/80 bg-card/60 p-12 text-center">
              <div className="flex size-14 items-center justify-center rounded-full bg-muted/60 text-muted-foreground">
                <Building2 className="size-7" />
              </div>
              <h3 className="mt-4 text-base font-bold text-foreground">No services found</h3>
              <p className="mt-1 max-w-sm text-xs text-muted-foreground">
                Try searching with different keywords or switch to "All Services" domain.
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={handleClearSearch}
                className="mt-4 rounded-2xl text-xs font-semibold"
              >
                Reset Search Filters
              </Button>
            </div>
          )}
        </section>
      )}

      {/* 4. Service Detail Dialog / View */}
      <ServiceDetailDialog
        service={selectedService}
        isOpen={!!selectedService}
        onClose={() => setSelectedService(null)}
      />

      {/* 5. Safe Link Notice */}
      <footer className="mt-8 rounded-2xl border border-border/60 bg-muted/30 p-4 text-[11px] text-muted-foreground flex items-center gap-3">
        <Info className="size-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
        <p>
          <strong>Official Government Link Integrity:</strong> All external links open verified
          government websites (ending in .gov.in, .nic.in, or .org.in). SkipPrint does not intercept
          login credentials or citizen application data.
        </p>
      </footer>
    </div>
  );
}

function ComprehensiveServiceCard({
  service,
  onOpenDetails,
}: {
  service: GovServiceItem;
  onOpenDetails: () => void;
}) {
  const isState = service.jurisdiction === "Telangana";

  return (
    <div className="group relative flex flex-col justify-between rounded-[20px] border border-[#E5E5EA] bg-white p-5 shadow-[0_2px_10px_rgba(0,0,0,0.03)] transition-all duration-150 hover:border-[#007AFF]/40 hover:shadow-[0_6px_20px_rgba(0,0,0,0.06)] dark:border-white/10 dark:bg-[#1C1C1E]">
      <div>
        {/* Top of card */}
        <div className="flex items-start gap-3.5">
          <div
            className={cn(
              "relative flex size-11 shrink-0 items-center justify-center rounded-2xl transition-colors",
              isState
                ? "bg-[#34C759]/12 text-[#248A3D] dark:bg-[#30D158]/15 dark:text-[#30D158]"
                : "bg-[#007AFF]/10 text-[#007AFF] dark:bg-[#0A84FF]/15 dark:text-[#0A84FF]",
            )}
          >
            {isState ? (
              <Building2 className="size-5" strokeWidth={1.75} />
            ) : (
              <ShieldCheck className="size-5" strokeWidth={1.75} />
            )}
          </div>

          <div className="min-w-0 flex-1">
            <h3 className="truncate text-sm font-bold text-foreground group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors">
              {service.name}
            </h3>
            <p className="mt-0.5 line-clamp-1 text-[11px] font-medium text-muted-foreground">
              {service.department}
            </p>
          </div>
        </div>

        {/* Badges */}
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <Badge
            variant="outline"
            className="border-emerald-500/30 bg-emerald-500/5 text-emerald-700 dark:text-emerald-300 text-[10px] font-semibold py-0 px-2 flex items-center gap-1"
          >
            <CheckCircle2 className="size-2.5 text-emerald-600" />
            {service.jurisdiction}
          </Badge>

          <span className="text-[10px] font-semibold rounded-md bg-muted px-1.5 py-0.5 text-muted-foreground">
            {service.actions.length} {service.actions.length === 1 ? "Link" : "Direct Links"}
          </span>

          {service.forms && service.forms.length > 0 && (
            <span className="text-[10px] font-semibold rounded-md bg-emerald-500/10 text-emerald-700 px-1.5 py-0.5 flex items-center gap-0.5">
              <FileText className="size-2.5" />
              {service.forms.length} Forms
            </span>
          )}
        </div>

        {/* Description */}
        <p className="mt-3 text-xs leading-relaxed text-muted-foreground line-clamp-2">
          {service.description}
        </p>

        {/* Quick Action Preview Chips */}
        <div className="mt-3 space-y-1">
          {service.actions.slice(0, 2).map((action, idx) => (
            <a
              key={idx}
              href={action.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between rounded-xl border border-border/50 bg-background/60 px-2.5 py-1.5 text-[11px] font-medium text-foreground hover:bg-emerald-500/5 hover:border-emerald-500/30 transition-colors"
            >
              <span className="truncate max-w-[200px]">{action.label}</span>
              <ArrowUpRight className="size-3 shrink-0 text-muted-foreground" />
            </a>
          ))}
        </div>
      </div>

      {/* Card Actions Footer */}
      <div className="mt-5 pt-3 border-t border-border/50 flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onOpenDetails}
          className="flex-1 rounded-2xl border-border/70 text-xs font-bold hover:bg-emerald-500/10 hover:text-emerald-700"
        >
          View All {service.actions.length} Links & Details
        </Button>

        <a
          href={service.primaryUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-1 rounded-2xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white transition-colors hover:bg-emerald-700 shadow-soft"
          title="Open Primary Official Portal"
        >
          <span>Open</span>
          <ExternalLink className="size-3" />
        </a>
      </div>
    </div>
  );
}

function ServiceDetailDialog({
  service,
  isOpen,
  onClose,
}: {
  service: GovServiceItem | null;
  isOpen: boolean;
  onClose: () => void;
}) {
  if (!service) return null;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-2xl rounded-3xl p-6 sm:p-7 max-h-[85vh] overflow-y-auto">
        <DialogHeader className="text-left space-y-2">
          <div className="flex items-start gap-3.5">
            <div
              className={cn(
                "flex size-12 shrink-0 items-center justify-center rounded-2xl",
                service.jurisdiction === "Telangana"
                  ? "bg-[#34C759]/12 text-[#248A3D] dark:bg-[#30D158]/15 dark:text-[#30D158]"
                  : "bg-[#007AFF]/10 text-[#007AFF] dark:bg-[#0A84FF]/15 dark:text-[#0A84FF]",
              )}
            >
              {service.jurisdiction === "Telangana" ? (
                <Building2 className="size-6" strokeWidth={1.75} />
              ) : (
                <ShieldCheck className="size-6" strokeWidth={1.75} />
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <Badge className="bg-emerald-600 text-white border-none text-[10px] font-bold">
                  {service.jurisdiction}
                </Badge>
                <Badge variant="outline" className="text-[10px] text-muted-foreground">
                  {service.categoryName}
                </Badge>
              </div>
              <DialogTitle className="mt-1 text-lg font-black tracking-tight sm:text-xl">
                {service.name}
              </DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground">
                {service.department}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="mt-4 space-y-5 text-xs">
          {/* Overview */}
          <div>
            <h4 className="font-bold text-foreground uppercase tracking-wider text-[11px]">
              Service Overview
            </h4>
            <p className="mt-1 leading-relaxed text-muted-foreground">{service.description}</p>
          </div>

          {/* All Available Online Actions & Links */}
          <div>
            <h4 className="font-bold text-foreground uppercase tracking-wider text-[11px] flex items-center justify-between">
              <span>Direct Official Links ({service.actions.length})</span>
              <span className="text-[10px] font-normal text-muted-foreground">
                100% TGMF Audited
              </span>
            </h4>
            <div className="mt-2 divide-y divide-border/40 rounded-2xl border border-border/60 bg-card overflow-hidden">
              {service.actions.map((action, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-3 transition-colors hover:bg-muted/40"
                >
                  <div className="min-w-0 pr-3">
                    <p className="font-bold text-foreground truncate">{action.label}</p>
                    <p className="text-[10px] text-muted-foreground truncate">{action.url}</p>
                  </div>
                  <a
                    href={action.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex shrink-0 items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white transition-all hover:bg-emerald-700 shadow-2xs"
                  >
                    <span>Open Link</span>
                    <ExternalLink className="size-3" />
                  </a>
                </div>
              ))}
            </div>
          </div>

          {/* Downloadable Application Forms & Affidavits */}
          {service.forms && service.forms.length > 0 && (
            <div>
              <h4 className="font-bold text-foreground uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                <FileText className="size-3.5 text-emerald-600" />
                Downloadable Forms & Affidavits ({service.forms.length})
              </h4>
              <div className="mt-2 space-y-1.5">
                {service.forms.map((form, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between rounded-2xl border border-border/60 bg-muted/20 p-2.5 px-3"
                  >
                    <div className="min-w-0 pr-2">
                      <p className="font-semibold text-foreground truncate text-xs">{form.title}</p>
                      <span className="text-[10px] text-muted-foreground uppercase">
                        {form.type}
                      </span>
                    </div>
                    <a
                      href={form.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex shrink-0 items-center gap-1 rounded-xl bg-background border border-border/70 px-2.5 py-1 text-xs font-bold text-foreground hover:bg-emerald-500/10 hover:border-emerald-500/30"
                    >
                      <Download className="size-3 text-emerald-600" />
                      <span>PDF</span>
                    </a>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Security note */}
          <div className="rounded-2xl border border-border/50 bg-muted/20 p-3 text-[11px] text-muted-foreground">
            <strong>Security Verified:</strong> This portal opens directly in a new secure browser
            tab. All citizen sessions, credentials, and filings remain strictly on the official
            government server.
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
