// Shared Tailwind classes, so all inputs and buttons look the same.
// The colors (bg-card, text-muted, border-line, ...) come from the CSS variables in globals.css.
// All buttons and inputs are at least 44px high (min-h-11), so they are easy to tap.
export const inputClass =
  "w-full min-h-11 rounded-[10px] border border-line-field bg-field px-3.5 py-2.5 text-base text-foreground placeholder:text-placeholder focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent-soft";

// solid accent button with glow (main action)
export const buttonClass =
  "min-h-11 rounded-[10px] bg-accent px-5 py-2.5 text-base font-medium text-accent-fg shadow-glow enabled:hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-70 disabled:shadow-none";

// silver outline button
export const secondaryButtonClass =
  "min-h-11 rounded-[10px] border border-line bg-transparent px-4 py-2.5 text-base font-medium text-foreground enabled:hover:bg-accent-soft disabled:cursor-not-allowed disabled:opacity-70";

// accent outline button with soft background and glow ("New interview")
export const accentOutlineClass =
  "min-h-11 rounded-[10px] border border-accent bg-accent-soft px-4 py-2.5 text-base font-medium text-accent shadow-glow enabled:hover:bg-accent-glow disabled:cursor-not-allowed disabled:opacity-70 disabled:shadow-none";

// "Finish and get feedback": accent outline, a light glow in dark mode
export const finishButtonClass =
  "min-h-11 rounded-[10px] border border-accent bg-transparent px-4 py-2.5 text-base font-medium text-accent shadow-finish enabled:hover:bg-accent-soft disabled:cursor-not-allowed disabled:opacity-70 disabled:shadow-none";

// example starter buttons in the empty chat (see starter-btn in globals.css)
export const starterClass = "min-h-11 rounded-[10px] px-4 py-2.5 text-base font-medium starter-btn";

export const cardClass = "rounded-[14px] border border-line bg-card p-5 shadow-card";

// small rounded label, e.g. role and seniority in the top bar
export const chipClass =
  "inline-flex items-center rounded-full border border-line px-3 py-1 text-sm text-muted";

export const labelClass = "block text-base text-foreground";

export const errorClass =
  "rounded-[10px] border border-danger-border bg-danger-bg px-3.5 py-2.5 text-base text-danger-text";

export function formatCost(usd: number): string {
  return `${usd.toFixed(5)} USD`;
}
