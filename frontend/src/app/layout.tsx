import type { Metadata } from "next";
import { Inter, Noto_Serif_KR, Space_Grotesk } from "next/font/google";
import { ThemeProvider } from "next-themes";
import { AuthProvider } from "@/components/AuthProvider";
import "./globals.css";

// Inter for text, Space Grotesk for headings, Noto Serif KR only for the logo
const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["500", "700"],
});
const notoSerifKR = Noto_Serif_KR({
  variable: "--font-noto-serif-kr",
  weight: "900",
  preload: false, // only a few Hangul characters are used, load them when needed
});

export const metadata: Metadata = {
  title: "Interview Coach",
  description: "Practice job interviews with an AI coach",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${spaceGrotesk.variable} ${notoSerifKR.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full">
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
          <AuthProvider>{children}</AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
