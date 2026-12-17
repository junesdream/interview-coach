import Link from "next/link";
import Logo from "@/components/Logo";
import { linkClass } from "@/lib/ui";

type Props = {
  title: string;
  children: React.ReactNode;
};

// simple page for legal texts (Impressum, Privacy)
export default function LegalPage({ title, children }: Props) {
  return (
    <div className="mx-auto min-h-screen w-full max-w-2xl px-4 py-8 sm:px-8">
      <div className="mb-8 flex items-center justify-between gap-4">
        <Logo size={44} />
        <Link
          href="/"
          className={`inline-flex min-h-11 items-center text-base ${linkClass}`}
        >
          ← Back to Interview Coach
        </Link>
      </div>

      <article className="space-y-4 rounded-[14px] border-[1.5px] border-line bg-card p-6 text-base shadow-card sm:p-8">
        <h1 className="font-heading text-3xl font-bold">{title}</h1>
        <p className="rounded-[10px] border border-line-divider bg-field px-3.5 py-2.5 text-sm text-muted">
          Template: replace the placeholders in [BRACKETS] before publishing. This text is not
          legal advice.
        </p>
        {children}
      </article>
    </div>
  );
}
