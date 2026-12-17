"use client";

import { useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import { secondaryButtonClass } from "@/lib/ui";

// false on the server, true in the browser -> same HTML on both sides at first
function useMounted() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

export default function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useMounted();

  // before mount: neutral button, because the server does not know the theme
  if (!mounted) {
    return (
      <button className={secondaryButtonClass} aria-label="Toggle theme" title="Toggle theme">
        ◐
      </button>
    );
  }

  const isDark = resolvedTheme === "dark";
  const label = isDark ? "Switch to light mode" : "Switch to dark mode";

  return (
    <button
      className={secondaryButtonClass}
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label={label}
      title={label}
    >
      {isDark ? "☀️" : "🌙"}
    </button>
  );
}
