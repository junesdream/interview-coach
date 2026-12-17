import { ChevronDown } from "lucide-react";

type Props = {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
};

// a row in the sidebar that opens and closes (native <details>, no JavaScript needed)
export default function CollapsibleRow({ icon, title, children }: Props) {
  return (
    <details className="group rounded-[10px] border border-line-divider">
      <summary className="flex min-h-11 cursor-pointer list-none items-center gap-3 px-3 text-base font-medium hover:bg-accent-soft [&::-webkit-details-marker]:hidden">
        <span className="text-accent">{icon}</span>
        <span className="flex-1">{title}</span>
        <ChevronDown className="size-4 text-muted transition-transform group-open:rotate-180" />
      </summary>
      <div className="space-y-4 border-t border-line-divider px-3 py-4">{children}</div>
    </details>
  );
}
