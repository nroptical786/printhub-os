import { useEffect } from "react";
import { useNavigate, useRouterState } from "@tanstack/react-router";
import { ChevronDown, Wrench, type LucideIcon } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

import { cn } from "@/lib/utils";
import { TOOL_CATEGORIES, getCategoryIconComponent } from "@/components/tools/types";
import { useShopToolsState, shopToolsStore } from "@/components/tools/tool-navigation-store";

interface ShopToolsNavDropdownProps {
  toolsBasePath: string;
  icon?: LucideIcon;
  label?: string;
  onItemClick?: () => void;
  className?: string;
}

export function ShopToolsNavDropdown({
  toolsBasePath,
  icon: Icon = Wrench,
  label = "Shop Tools",
  onItemClick,
  className,
}: ShopToolsNavDropdownProps) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const navigate = useNavigate();
  const { selectedCategory, isExpanded } = useShopToolsState();

  const isOnToolsRoute = pathname === toolsBasePath || pathname.startsWith(`${toolsBasePath}/`);

  // Auto-expand if the user visits the tools route directly
  useEffect(() => {
    if (isOnToolsRoute && !isExpanded) {
      shopToolsStore.setExpanded(true);
    }
  }, [isOnToolsRoute, isExpanded]);

  const handleToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    shopToolsStore.toggleExpanded();
  };

  const handleSelectCategory = (catId: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    shopToolsStore.setSelectedCategory(catId);

    // If not currently on the tools route, smoothly navigate to it without refreshing
    if (!isOnToolsRoute) {
      void navigate({ to: toolsBasePath });
    }

    onItemClick?.();
  };

  return (
    <div className={cn("w-full transition-all duration-200", className)}>
      {/* Dedicated Shop Tools navigation item in the sidebar */}
      <button
        type="button"
        onClick={handleToggle}
        aria-expanded={isExpanded}
        aria-controls="shop-tools-submenu"
        aria-label={`${label} menu, ${isExpanded ? "expanded" : "collapsed"}`}
        className={cn(
          "group flex w-full items-center justify-between rounded-xl px-3 py-2 text-[13px] font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007AFF]/40",
          isOnToolsRoute
            ? "bg-[#007AFF]/10 font-semibold text-[#007AFF] dark:bg-[#0A84FF]/15 dark:text-[#0A84FF]"
            : "text-[#1D1D1F]/80 hover:bg-black/[0.04] hover:text-[#1D1D1F] dark:text-white/80 dark:hover:bg-white/[0.06] dark:hover:text-white",
        )}
      >
        <div className="flex items-center gap-2.5 truncate">
          <Icon
            className={cn(
              "size-4 shrink-0",
              isOnToolsRoute
                ? "text-[#007AFF] dark:text-[#0A84FF]"
                : "text-[#6E6E73] dark:text-[#8E8E93]",
            )}
            strokeWidth={1.75}
          />
          <span className="truncate">{label}</span>
        </div>

        <div className="flex items-center gap-1.5 ml-2">
          {isOnToolsRoute && (
            <span className="size-1.5 rounded-full bg-primary" />
          )}
          <ChevronDown
            className={cn(
              "size-4 shrink-0 text-muted-foreground transition-transform duration-250 ease-out",
              isExpanded && "rotate-180 text-primary",
            )}
            strokeWidth={2}
          />
        </div>
      </button>

      {/* Expandable Submenu - strictly inline, pushes following items downward */}
      <AnimatePresence initial={false}>
        {isExpanded && (
          <motion.div
            id="shop-tools-submenu"
            role="region"
            aria-label="Shop Tools categories"
            initial={{ opacity: 0, height: 0 }}
            animate={{
              opacity: 1,
              height: "auto",
              transition: {
                height: { duration: 0.22, ease: "easeOut" },
                opacity: { duration: 0.18, delay: 0.04 },
              },
            }}
            exit={{
              opacity: 0,
              height: 0,
              transition: {
                height: { duration: 0.18, ease: "easeIn" },
                opacity: { duration: 0.12 },
              },
            }}
            className="overflow-hidden"
          >
            <div className="relative my-1.5 ml-3.5 space-y-0.5 border-l-2 border-primary/25 pl-2.5">
              {TOOL_CATEGORIES.map((cat) => {
                const CatIcon = getCategoryIconComponent(cat.id);
                const isSelected = selectedCategory === cat.id;
                const isHighlighted = isSelected && isOnToolsRoute;

                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={(e) => handleSelectCategory(cat.id, e)}
                    aria-current={isHighlighted ? "page" : undefined}
                    className={cn(
                      "group/item relative flex w-full items-center gap-2.5 rounded-2xl px-3 py-1.5 text-xs font-semibold text-left transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
                      isHighlighted
                        ? "gradient-primary text-primary-foreground font-bold shadow-soft"
                        : "text-muted-foreground hover:bg-accent/60 hover:text-foreground",
                    )}
                  >
                    <span
                      className={cn(
                        "flex size-6 shrink-0 items-center justify-center rounded-lg transition-colors",
                        isHighlighted
                          ? "bg-primary-foreground/20 text-white"
                          : "bg-muted/70 text-muted-foreground group-hover/item:text-foreground",
                      )}
                    >
                      <CatIcon size={14} strokeWidth={2} />
                    </span>

                    <span className="truncate leading-tight">{cat.name}</span>

                    {/* Active pill dot indicator */}
                    {isHighlighted && (
                      <span className="ml-auto size-1.5 shrink-0 rounded-full bg-white shadow-xs" />
                    )}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
