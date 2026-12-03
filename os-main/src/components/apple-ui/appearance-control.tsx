import { Laptop, Moon, Sun } from "lucide-react";

import { AppleCard, AppleSegmentedControl } from "@/components/apple-ui";
import { useTheme, type ThemeMode } from "@/lib/theme";

export function AppearanceControl() {
  const { theme, setTheme } = useTheme();

  return (
    <AppleCard padding="md">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#007AFF]/10 text-[#007AFF] dark:bg-[#0A84FF]/15 dark:text-[#0A84FF]">
            {theme === "dark" ? (
              <Moon className="size-4.5" strokeWidth={1.75} />
            ) : theme === "light" ? (
              <Sun className="size-4.5" strokeWidth={1.75} />
            ) : (
              <Laptop className="size-4.5" strokeWidth={1.75} />
            )}
          </span>
          <div>
            <h2 className="text-sm font-semibold text-[#1D1D1F] dark:text-white">
              Appearance
            </h2>
            <p className="text-xs text-[#6E6E73] dark:text-[#8E8E93]">
              Choose System, Light, or OLED Dark mode
            </p>
          </div>
        </div>

        <AppleSegmentedControl<ThemeMode>
          value={theme}
          onChange={setTheme}
          options={[
            { value: "system", label: "System" },
            { value: "light", label: "Light" },
            { value: "dark", label: "Dark" },
          ]}
        />
      </div>
    </AppleCard>
  );
}
