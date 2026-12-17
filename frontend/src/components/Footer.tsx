import Link from "next/link";

const linkClass = "inline-flex min-h-11 items-center hover:text-foreground hover:underline";

export default function Footer() {
  return (
    <footer className="flex flex-wrap items-center justify-between gap-x-6 border-t border-line-divider px-4 py-3 text-[13px] text-subtle sm:px-8">
      <p>
        © 2026 Interview Coach · Made by <span className="text-accent">Rainbow Dev</span>
      </p>
      <nav className="flex flex-wrap items-center gap-x-5">
        <Link className={linkClass} href="/impressum">
          Impressum
        </Link>
        <Link className={linkClass} href="/privacy">
          Privacy
        </Link>
        <a
          className={linkClass}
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
