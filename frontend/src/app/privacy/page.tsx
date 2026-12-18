import type { Metadata } from "next";
import LegalPage from "@/components/LegalPage";

export const metadata: Metadata = { title: "Privacy – Interview Coach" };

const h2 = "pt-2 font-heading text-lg font-bold";

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy">
      <p className="text-muted">Last updated: December 2026</p>

      <h2 className={h2}>Who is responsible</h2>
      <p>
        RainbowDev, Maybach Ufer, 12042 Berlin, Germany, mail@gmail.com
      </p>

      <h2 className={h2}>Hosting</h2>
      <p className="text-muted">
        The website runs on Vercel and the backend on Render. To deliver the site, these providers
        process technical data such as your IP address and the time of your request.
      </p>

      <h2 className={h2}>Chat</h2>
      <p className="text-muted">
        Your messages, the role and the job description are sent to OpenRouter and to the AI model
        provider you select, so they can write the answers. Our server stores nothing of this. The
        chat only exists in your browser. Do not enter personal or confidential data.
      </p>

      <h2 className={h2}>Sign-in</h2>
      <p className="text-muted">
        Signing in is optional. Supabase (EU, Frankfurt) stores your email address and, if you
        sign in with GitHub, your GitHub name and avatar. This is only used to sign you in. You can
        ask for deletion at mail@mail.com.
      </p>

      <h2 className={h2}>Daily limits</h2>
      <p className="text-muted">
        To limit the daily number of requests, your IP address (or your user id when signed in) is
        counted in the server memory for one day. It is not stored permanently.
      </p>

      <h2 className={h2}>Browser storage</h2>
      <p className="text-muted">
        Your browser stores only your login session and your light/dark choice. There is no
        tracking and there are no analytics cookies.
      </p>

      <h2 className={h2}>Your rights</h2>
      <p className="text-muted">
        You have the right to access, correct and delete your data, and to complain to a
        supervisory authority. Write to mail@mail.com for any request.
      </p>
    </LegalPage>
  );
}
