import type { Metadata } from "next";
import LegalPage from "@/components/LegalPage";

export const metadata: Metadata = { title: "Privacy – Interview Coach" };

const h2 = "pt-2 font-heading text-lg font-bold";

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy">
      <h2 className={h2}>Who is responsible</h2>
      <p>
        [YOUR NAME], [ADDRESS], [EMAIL]
      </p>

      <h2 className={h2}>What happens to your text</h2>
      <p className="text-muted">
        When you chat, the text you type (answers, role, job description) is sent to the backend of
        this app. The backend forwards it to OpenRouter and the language model behind it, which
        process the text and return the answer. The app does not have a database and stores
        nothing on the server. The chat only lives in your browser until you close or reset the
        page.
      </p>

      <h2 className={h2}>Hosting</h2>
      <p className="text-muted">
        The website is hosted on Vercel and the backend on Render. These providers may keep
        technical server logs (for example your IP address and the time of the request). Do not
        enter personal or confidential data into the chat.
      </p>

      <h2 className={h2}>Cookies and tracking</h2>
      <p className="text-muted">
        This app does not use tracking or advertising. Your light/dark mode choice is saved in
        your browser (local storage) so it is remembered.
      </p>

      <h2 className={h2}>Sign-in</h2>
      <p className="text-muted">
        If you sign in, your email address is stored by Supabase (EU region, Frankfurt) only to log
        you in.
      </p>

      <h2 className={h2}>Your rights</h2>
      <p className="text-muted">
        You can ask [YOUR NAME] at [EMAIL] about data related to you. Details for your country:
        [ADD LEGAL TEXT].
      </p>
    </LegalPage>
  );
}
