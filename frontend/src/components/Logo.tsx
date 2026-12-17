type Props = {
  size?: number; // size of the seal in px
  showText?: boolean; // app name and "by Rainbow Dev" next to the seal
};

// Korean-style official seal: red square, cream frame, the Hangul text "면접" (interview)
export function Seal({ size = 44 }: { size?: number }) {
  const scale = size / 44; // all measures are made for 44px and scaled
  return (
    <div
      aria-hidden="true"
      className="shrink-0 bg-seal"
      style={{
        width: size,
        height: size,
        borderRadius: 5 * scale,
        padding: 3 * scale,
        transform: "rotate(-3deg)",
      }}
    >
      <div
        className="flex h-full w-full items-center justify-center font-logo text-cream"
        style={{
          border: `${1.5 * scale}px solid var(--cream)`,
          fontSize: 15 * scale,
          fontWeight: 900,
          lineHeight: 1,
        }}
      >
        면접
      </div>
    </div>
  );
}

export default function Logo({ size = 44, showText = true }: Props) {
  return (
    <div className="flex items-center gap-3">
      <Seal size={size} />
      {showText && (
        <div>
          <p
            className="font-heading font-bold leading-tight text-foreground"
            style={{ fontSize: Math.max(18, size * 0.45) }}
          >
            Interview Coach
          </p>
          <p className="text-xs text-subtle">by Rainbow Dev</p>
        </div>
      )}
    </div>
  );
}
