// Round red seal with the seniority in it (shown in the top bar)
export default function LevelStamp({ level }: { level: string }) {
  return (
    <div
      aria-label={`Seniority: ${level}`}
      className="size-16 shrink-0 rounded-full bg-seal p-[3px]"
      style={{ transform: "rotate(-8deg)" }}
    >
      <div className="flex h-full w-full items-center justify-center rounded-full border-[1.5px] border-cream font-logo text-[11px] font-black uppercase tracking-[.06em] text-cream">
        {level}
      </div>
    </div>
  );
}
