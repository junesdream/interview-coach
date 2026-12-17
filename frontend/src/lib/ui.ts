// Shared Tailwind classes, so all inputs and buttons look the same.
// The colors (bg-surface, text-muted, ...) come from the CSS variables in globals.css.
export const inputClass =
  "w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-base text-foreground placeholder:text-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30";

export const buttonClass =
  "rounded-lg bg-accent px-4 py-2.5 text-base font-medium text-accent-fg hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50";

export const secondaryButtonClass =
  "rounded-lg border border-border bg-surface px-4 py-2.5 text-base font-medium text-foreground hover:bg-surface-alt disabled:cursor-not-allowed disabled:opacity-50";

export const cardClass = "rounded-xl border border-border bg-surface p-5 shadow-sm";

export const labelClass = "block text-base text-foreground";

export const errorClass =
  "rounded-lg border border-danger-border bg-danger-bg px-3.5 py-2.5 text-base text-danger-text";

export function formatCost(usd: number): string {
  return `${usd.toFixed(5)} USD`;
}
