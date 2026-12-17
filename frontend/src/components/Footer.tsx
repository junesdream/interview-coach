const linkClass = "text-accent underline-offset-4 hover:underline";

export default function Footer() {
  return (
    <footer className="mx-auto mt-10 w-full max-w-6xl border-t border-border px-4 py-6 text-sm text-muted sm:px-6">
      <p>
        Built by Joon ·{" "}
        <a className={linkClass} href="https://github.com/junesdream/interview-coach">
          GitHub
        </a>{" "}
        ·{" "}
        <a className={linkClass} href="https://pulse-link-henna.vercel.app/profile">
          Profile
        </a>
      </p>
      <p className="mt-1">AI can make mistakes. Check important information.</p>
    </footer>
  );
}
