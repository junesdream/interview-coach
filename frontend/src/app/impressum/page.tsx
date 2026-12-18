import type { Metadata } from "next";
import LegalPage from "@/components/LegalPage";
import { linkClass } from "@/lib/ui";

export const metadata: Metadata = { title: "Impressum – Interview Coach" };

const h2 = "pt-2 font-heading text-lg font-bold";

export default function ImpressumPage() {
  return (
    <LegalPage title="Impressum">
      <h2 className={h2}>About this project</h2>
      <p className="text-muted">
        Interview Coach is a private, non-commercial portfolio project by Rainbow Dev. It is not a
        commercial service.
      </p>

      <h2 className={h2}>Contact</h2>
      <p className="text-muted">
        Via GitHub:{" "}
        <a href="https://github.com/junesdream" className={linkClass}>
          github.com/junesdream
        </a>
      </p>
    </LegalPage>
  );
}
