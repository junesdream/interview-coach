import type { Metadata } from "next";
import LegalPage from "@/components/LegalPage";

export const metadata: Metadata = { title: "Impressum – Interview Coach" };

const h2 = "pt-2 font-heading text-lg font-bold";

export default function ImpressumPage() {
  return (
    <LegalPage title="Impressum">
      <h2 className={h2}>Provider</h2>
      <p>
        [YOUR NAME]
        <br />
        [ADDRESS]
        <br />
        [POSTAL CODE] [CITY], [COUNTRY]
      </p>

      <h2 className={h2}>Contact</h2>
      <p>
        Email: [EMAIL]
        <br />
        Phone (optional): [PHONE]
      </p>

      <h2 className={h2}>About this project</h2>
      <p className="text-muted">
        Interview Coach is a personal portfolio project by Rainbow Dev. It is free to use and has
        no commercial purpose.
      </p>
    </LegalPage>
  );
}
