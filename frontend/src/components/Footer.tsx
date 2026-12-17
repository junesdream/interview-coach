import Link from "next/link";
import { linkClass } from "@/lib/ui";

const footerLink = `inline-flex min-h-11 items-center ${linkClass}`;

export default function Footer() {
  return (
    <footer className="flex flex-wrap items-center justify-between gap-x-6 border-t border-line-divider px-4 py-3 text-[13px] text-subtle sm:px-8">
      <p>
        © 2026 Interview Coach · Made by <span className="font-medium text-heading">Rainbow Dev</span>
      </p>
      <nav className="flex flex-wrap items-center gap-x-5">
        <Link className={footerLink} href="/impressum">
          Impressum
        </Link>
        <Link className={footerLink} href="/privacy">
          Privacy
        </Link>
        <a
          className={footerLink}
          href="https://github.com/junesdream/interview-coach"
          target="_blank"
          rel="noopener noreferrer"
        >
          GitHub
        </a>
        <span>AI can make mistakes.</span>
      </nav>
    </footer>
  );
}
