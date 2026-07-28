import type { Metadata } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";
import Link from "next/link";
import "./globals.css";
import { profile } from "@/data/profile";

// IBM Plex was designed for technical/engineering contexts, which fits an
// audio-signal-processing portfolio better than a default UI font pairing.
// Mono is used for headlines and labels (a precision-instrument feel),
// Sans carries the body copy.
const displayFont = IBM_Plex_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const bodyFont = IBM_Plex_Sans({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: `${profile.name} — Software Engineer`,
  description: profile.tagline,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${displayFont.variable} ${bodyFont.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <header className="border-b border-[var(--line)] sticky top-0 bg-[var(--paper)] z-10">
          <nav className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
            <Link href="/" className="font-mono font-semibold tracking-tight hover:text-[var(--signal-ink)] transition-colors">
              {profile.name}
            </Link>
            <div className="flex gap-5 text-sm text-neutral-600 mono-label uppercase">
              <Link href="/#projects" className="hover:text-[var(--ink)] transition-colors">
                Projects
              </Link>
              <Link href="/#about" className="hover:text-[var(--ink)] transition-colors">
                About
              </Link>
              <a
                href={profile.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[var(--ink)] transition-colors"
              >
                LinkedIn
              </a>
            </div>
          </nav>
        </header>
        <main className="flex-1">{children}</main>
        <footer className="border-t border-[var(--line)] py-8 text-center text-sm text-neutral-600">
          {profile.name} · {profile.location} ·{" "}
          <a href={`mailto:${profile.email}`} className="hover:text-[var(--ink)] transition-colors">
            {profile.email}
          </a>
        </footer>
      </body>
    </html>
  );
}
