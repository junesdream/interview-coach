// Shared Tailwind classes, so all inputs and buttons look the same.
// The colors (bg-card, text-muted, border-line, ...) come from the CSS variables in globals.css.
// All buttons and inputs are at least 44px high (min-h-11), so they are easy to tap.
// The red stamp buttons are in components/StampButton.tsx.
export const inputClass =
  "w-full min-h-11 rounded-[10px] border-[1.5px] border-line-field bg-field px-3.5 py-2.5 text-base text-foreground placeholder:text-placeholder focus:border-line-focus focus:outline-none focus:ring-2 focus:ring-focus";

// silver outline button
export const secondaryButtonClass =
  "min-h-11 rounded-[10px] border border-line bg-transparent px-4 py-2.5 text-base font-medium text-foreground enabled:hover:bg-hover-soft disabled:cursor-not-allowed disabled:opacity-70";

// example starter buttons in the empty chat (see starter-btn in globals.css)
export const starterClass = "min-h-11 rounded-[10px] px-4 py-2.5 text-base font-medium starter-btn";

export const cardClass = "rounded-[14px] border-[1.5px] border-line bg-card p-5 shadow-card";

// small rounded label, e.g. the role in the top bar
export const chipClass =
  "inline-flex items-center rounded-full border border-line px-3 py-1 text-sm text-muted";

export const labelClass = "block text-base text-foreground";

// links: silver in dark mode, ink in light mode, always underlined
export const linkClass = "text-silver underline underline-offset-4 hover:text-heading";

export function formatCost(usd: number): string {
  return `${usd.toFixed(5)} USD`;
}
