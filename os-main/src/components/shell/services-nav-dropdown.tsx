import { useEffect, useRef } from "react";
import { useNavigate, useRouterState } from "@tanstack/react-router";
import {
  BookOpen,
  Briefcase,
  Building2,
  Car,
  ChevronDown,
  FileText,
  Fingerprint,
  Globe,
  Grid,
  HeartPulse,
  Landmark,
  MapPin,
  MessageSquareWarning,
  Plane,
  ShoppingBasket,
  Ticket,
  Wrench,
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
  icon: LucideIcon;
  badge?: string;
}

const PRIMARY_NAV_ITEMS: NavSubItem[] = [
  { id: "all", name: "All GOIT Services", type: "domain", icon: Grid },
  { id: "telangana", name: "Telangana Govt Services", type: "domain", icon: Landmark, badge: "State" },
  { id: "central", name: "Central Govt Services", type: "domain", icon: Globe, badge: "National" },
  { id: "forms", name: "Application Forms", type: "domain", icon: FileText, badge: "PDFs" },
  { id: "drivers", name: "Biometric Drivers & Tools", type: "domain", icon: Wrench, badge: "Setup" },
  { id: "travel-temples", name: "Ticket & Temple Bookings", type: "domain", icon: Ticket },
  { id: "meeseva", name: "MeeSeva Franchise Links", type: "category", icon: Building2 },
  { id: "land", name: "Land Records (Bhu Bharati)", type: "category", icon: MapPin },
  { id: "fsc", name: "Civil Supplies (Ration Card)", type: "category", icon: ShoppingBasket },
  { id: "rta", name: "Transport & RTA Services", type: "category", icon: Car },
  { id: "aadhaar", name: "Aadhaar Services (UIDAI)", type: "category", icon: Fingerprint },
  { id: "passport", name: "Passport Seva Portal", type: "category", icon: Plane },
  { id: "education", name: "Student Services & CETs", type: "category", icon: BookOpen },
  { id: "recruitments", name: "Recruitments (TSPSC/UPSC)", type: "category", icon: Briefcase },
  { id: "welfare", name: "Pensions & Health (PMJAY)", type: "category", icon: HeartPulse },
  { id: "grievance", name: "Grievances (CPGRAMS/1930)", type: "category", icon: MessageSquareWarning },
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

  useEffect(() => {
    servicesStore.setExpanded(false);
  }, [pathname]);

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
      <button
        type="button"
        onClick={handleToggle}
        aria-expanded={isExpanded}
        aria-controls="services-sidebar-submenu"
        aria-label={`${label} menu, ${isExpanded ? "expanded" : "collapsed"}`}
        className={cn(
          "group flex w-full items-center justify-between rounded-xl px-3 py-2 text-[13px] font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007AFF]/40",
          isOnServicesRoute
            ? "bg-[#007AFF]/10 font-semibold text-[#007AFF] dark:bg-[#0A84FF]/15 dark:text-[#0A84FF]"
            : "text-[#1D1D1F]/80 hover:bg-black/[0.04] hover:text-[#1D1D1F] dark:text-white/80 dark:hover:bg-white/[0.06] dark:hover:text-white",
        )}
      >
        <div className="flex items-center gap-2.5 truncate">
          <Icon
            className={cn(
              "size-4 shrink-0",
              isOnServicesRoute
                ? "text-[#007AFF] dark:text-[#0A84FF]"
                : "text-[#6E6E73] dark:text-[#8E8E93]",
            )}
            strokeWidth={1.75}
          />
          <span className="truncate">{label}</span>
        </div>

        <ChevronDown
          className={cn(
            "size-4 shrink-0 text-[#8E8E93] transition-transform duration-200",
            isExpanded && "rotate-180 text-[#007AFF] dark:text-[#0A84FF]",
          )}
          strokeWidth={1.75}
        />
      </button>

      {isExpanded && (
        <div
          id="services-sidebar-submenu"
          role="region"
          aria-label="Services directory categories"
          className="relative my-1.5 ml-3 space-y-0.5 border-l border-[#E5E5EA] pl-2.5 max-h-[380px] overflow-y-auto pr-1 dark:border-white/10"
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
                  "group/item relative flex w-full items-center gap-2 rounded-xl px-2.5 py-1.5 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007AFF]/40",
                  isHighlighted
                    ? "bg-[#007AFF] text-white font-semibold shadow-xs dark:bg-[#0A84FF]"
                    : "text-[#6E6E73] hover:bg-black/[0.04] hover:text-[#1D1D1F] dark:text-[#8E8E93] dark:hover:bg-white/[0.06] dark:hover:text-white",
                )}
              >
                <span
                  className={cn(
                    "flex size-6 shrink-0 items-center justify-center rounded-lg",
                    isHighlighted
                      ? "bg-white/20 text-white"
                      : "bg-[#F5F5F7] text-[#6E6E73] dark:bg-[#2C2C2E] dark:text-[#AEAEB2]",
                  )}
                >
                  <ItemIcon className="size-3.5" strokeWidth={1.75} />
                </span>

                <span className="truncate leading-tight font-medium text-[11px]">{item.name}</span>

                {item.badge && !isHighlighted && (
                  <span className="ml-auto rounded-full bg-black/[0.05] px-1.5 py-0.5 text-[9px] font-semibold text-[#6E6E73] dark:bg-white/10 dark:text-[#AEAEB2]">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
