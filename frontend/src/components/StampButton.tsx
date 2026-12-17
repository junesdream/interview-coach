import type { ButtonHTMLAttributes } from "react";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant: "filled" | "outline";
};

// Buttons that look like a red ink stamp.
// filled: red with a cream frame inside. outline: red border with a second red line inside.
export default function StampButton({
  variant,
  type = "button",
  className = "",
  children,
  ...props
}: Props) {
  const base =
    "min-h-11 select-none rounded-[10px] disabled:cursor-not-allowed disabled:opacity-70 enabled:active:scale-[.97]";

  if (variant === "outline") {
    return (
      <button
        {...props}
        type={type}
        className={`${base} stamp-outline px-5 text-[15px] font-semibold ${className}`}
      >
        {children}
      </button>
    );
  }

  return (
    <button
      {...props}
      type={type}
      className={`${base} bg-seal p-1 enabled:hover:bg-seal-hover ${className}`}
    >
      <span className="flex min-h-9 items-center justify-center gap-2 rounded-[7px] border-[1.5px] border-cream px-4 text-[15px] font-semibold text-cream">
        {children}
      </span>
    </button>
  );
}
