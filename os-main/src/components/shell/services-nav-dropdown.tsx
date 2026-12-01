import { useEffect, useRef } from "react";
import { useNavigate, useRouterState } from "@tanstack/react-router";
import {
  ChevronDown,
  Landmark,
  Grid,
  FileText,
  Wrench,
  Ticket,
  Building2,
  type LucideIcon,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { useServicesState, servicesStore } from "@/components/services/services-navigation-store";

interface ServicesNavDropdownProps {
  servicesBasePath: string;
  icon?: LucideIcon;
  label?: string;
  onItemClick?: () => void;
  className?: string;
}

interface NavSubItem {
  id: string;
  name: string;
  type: "domain" | "category";
  icon?: LucideIcon;
  logoUrl?: string;
  badge?: string;
}

const PRIMARY_NAV_ITEMS: NavSubItem[] = [
  { id: "all", name: "All GOIT Services", type: "domain", icon: Grid },
  {
    id: "telangana",
    name: "Telangana Govt Services",
    type: "domain",
    logoUrl: "/assets/logos/telangana-state.svg",
    badge: "State",
  },
  {
    id: "central",
    name: "Central Govt Services",
    type: "domain",
    logoUrl: "/assets/logos/india-emblem.svg",
    badge: "National",
  },
  { id: "forms", name: "Application Forms", type: "domain", icon: FileText, badge: "PDFs" },
  {
    id: "drivers",
    name: "Biometric Drivers & Tools",
    type: "domain",
    icon: Wrench,
    badge: "Setup",
  },
  { id: "travel-temples", name: "Ticket & Temple Bookings", type: "domain", icon: Ticket },
  {
    id: "meeseva",
    name: "MeeSeva Franchise Links",
    type: "category",
    logoUrl: "/assets/logos/tgmf.jpg",
  },
  {
    id: "land",
    name: "Land Records (Bhu Bharati)",
    type: "category",
    logoUrl: "/assets/logos/telangana-state.svg",
  },
  {
    id: "fsc",
    name: "Civil Supplies (Ration Card)",
    type: "category",
    logoUrl: "/assets/logos/telangana-state.svg",
  },
  {
    id: "rta",
    name: "Transport & RTA Services",
    type: "category",
    logoUrl: "/assets/logos/parivahan.svg",
  },
  {
    id: "aadhaar",
    name: "Aadhaar Services (UIDAI)",
    type: "category",
    logoUrl: "/assets/logos/uidai.svg",
  },
  {
    id: "passport",
    name: "Passport Seva Portal",
    type: "category",
    logoUrl: "/assets/logos/passport-seva.svg",
  },
  {
    id: "education",
    name: "Student Services & CETs",
    type: "category",
    logoUrl: "/assets/logos/digilocker-abc.svg",
  },
  {
    id: "recruitments",
    name: "Recruitments (TSPSC/UPSC)",
    type: "category",
    logoUrl: "/assets/logos/tspsc.svg",
  },
  {
    id: "welfare",
    name: "Pensions & Health (PMJAY)",
    type: "category",
    logoUrl: "/assets/logos/ayushman-bharat.svg",
  },
  {
    id: "grievance",
    name: "Grievances (CPGRAMS/1930)",
    type: "category",
    logoUrl: "/assets/logos/cpgrams.svg",
  },
];

export function ServicesNavDropdown({
  servicesBasePath,
  icon: Icon = Landmark,
  label = "Services",
  onItemClick,
  className,
}: ServicesNavDropdownProps) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const navigate = useNavigate();
  const { selectedDomain, selectedCategory, isExpanded } = useServicesState();
  const containerRef = useRef<HTMLDivElement>(null);

  const isOnServicesRoute =
    pathname === servicesBasePath || pathname.startsWith(`${servicesBasePath}/`);

  // Close dropdown whenever route changes (navigating elsewhere)
  useEffect(() => {
    servicesStore.setExpanded(false);
  }, [pathname]);

  // Close dropdown on outside click or Escape key
  useEffect(() => {
    if (!isExpanded) return;

    const handleOutsideClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        servicesStore.setExpanded(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        servicesStore.setExpanded(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isExpanded]);

  const handleToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    servicesStore.toggleExpanded();
  };

  const handleSelectNav = (item: NavSubItem, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (item.type === "domain") {
      servicesStore.setSelectedDomain(item.id);
    } else {
      servicesStore.setSelectedCategory(item.id);
    }

    if (!isOnServicesRoute) {
      void navigate({ to: servicesBasePath });
    }

    onItemClick?.();
  };

  return (
    <div ref={containerRef} className={cn("w-full", className)}>
      {/* Main Services Navigation Item in Sidebar (no 360+ badge) */}
      <button
        type="button"
        onClick={handleToggle}
        aria-expanded={isExpanded}
        aria-controls="services-sidebar-submenu"
        aria-label={`${label} menu, ${isExpanded ? "expanded" : "collapsed"}`}
        className={cn(
          "group flex w-full items-center justify-between rounded-3xl px-4 py-2.5 text-sm font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50",
          isOnServicesRoute
            ? "bg-primary-soft text-primary font-bold shadow-xs border border-primary/20"
            : "text-muted-foreground hover:bg-accent/60 hover:text-foreground",
        )}
      >
        <div className="flex items-center gap-3 truncate">
          <Icon
            className="size-4 shrink-0 text-emerald-600 dark:text-emerald-400"
            strokeWidth={2}
          />
          <span className="truncate">{label}</span>
        </div>

        <ChevronDown
          className={cn(
            "size-4 shrink-0 text-muted-foreground transition-transform duration-200",
            isExpanded && "rotate-180 text-primary",
          )}
          strokeWidth={2}
        />
      </button>

      {/* Expandable Submenu - strictly inline, closes immediately on selection */}
      {isExpanded && (
        <div
          id="services-sidebar-submenu"
          role="region"
          aria-label="Services directory categories"
          className="relative my-1.5 ml-3.5 space-y-0.5 border-l-2 border-emerald-500/30 pl-2.5 max-h-[380px] overflow-y-auto pr-1"
        >
          {PRIMARY_NAV_ITEMS.map((item) => {
            const isSelected =
              item.type === "domain"
                ? selectedCategory === "all" && selectedDomain === item.id
                : selectedCategory === item.id;

            const isHighlighted = isSelected && isOnServicesRoute;
            const ItemIcon = item.icon;

            return (
              <button
                key={item.id}
                type="button"
                onClick={(e) => handleSelectNav(item, e)}
                aria-current={isHighlighted ? "page" : undefined}
                title={item.name}
                className={cn(
                  "group/item relative flex w-full items-center gap-2 rounded-2xl px-2.5 py-1.5 text-xs font-semibold text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
                  isHighlighted
                    ? "gradient-primary text-primary-foreground font-bold shadow-soft"
                    : "text-muted-foreground hover:bg-accent/60 hover:text-foreground",
                )}
              >
                <span
                  className={cn(
                    "flex size-5.5 shrink-0 items-center justify-center rounded-lg overflow-hidden border border-border/40 bg-white/95 p-0.5 shadow-2xs",
                    isHighlighted && "border-white/40 ring-1 ring-white/50",
                  )}
                >
                  {item.logoUrl ? (
                    <img
                      src={item.logoUrl}
                      alt=""
                      className="size-full object-contain"
                      loading="lazy"
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).style.display = "none";
                      }}
                    />
                  ) : ItemIcon ? (
                    <ItemIcon size={12} className="text-emerald-700" strokeWidth={2} />
                  ) : (
                    <Building2 size={12} className="text-muted-foreground" />
                  )}
                </span>

                <span className="truncate leading-tight font-medium text-[11px]">{item.name}</span>

                {item.badge && !isHighlighted && (
                  <span className="ml-auto rounded-full bg-muted/80 px-1.5 py-0.2 text-[9px] font-semibold text-muted-foreground">
                    {item.badge}
                  </span>
                )}

                {isHighlighted && (
                  <span className="ml-auto size-1.5 shrink-0 rounded-full bg-white shadow-xs" />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
