"use client";

import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { secondaryButtonClass } from "@/lib/ui";

// false on the server, true in the browser: avoids a hydration mismatch,
// because the server does not know which theme the user has
const subscribe = () => () => {};
const useMounted = () =>
  useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );

export default function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useMounted();
  const isDark = resolvedTheme === "dark";
  const label = isDark ? "Switch to light mode" : "Switch to dark mode";

  return (
    <button
      className={`${secondaryButtonClass} flex size-11 items-center justify-center px-0`}
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label={label}
      title={label}
    >
      {mounted ? isDark ? <Sun className="size-5" /> : <Moon className="size-5" /> : null}
    </button>
  );
}
