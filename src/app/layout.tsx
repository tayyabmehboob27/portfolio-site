import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";
import { profile } from "@/data/profile";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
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
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-neutral-950 text-neutral-100">
        <div className="bg-ambient pulse-slow" aria-hidden="true" />
        <header className="border-b border-neutral-800/80 sticky top-0 bg-neutral-950/80 backdrop-blur-md z-10">
          <nav className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
            <Link
              href="/"
              className="font-semibold tracking-tight hover:opacity-80 transition-opacity"
            >
              {profile.name}
            </Link>
            <div className="flex gap-5 text-sm text-neutral-400">
              <Link href="/#projects" className="hover:text-neutral-100 transition-colors">
                Projects
              </Link>
              <Link href="/#about" className="hover:text-neutral-100 transition-colors">
                About
              </Link>
              <a
                href={profile.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-neutral-100 transition-colors"
              >
                LinkedIn
              </a>
            </div>
          </nav>
        </header>
        <main className="flex-1">{children}</main>
        <footer className="border-t border-neutral-800/80 py-8 text-center text-sm text-neutral-500">
          {profile.name} · {profile.location} ·{" "}
          <a
            href={`mailto:${profile.email}`}
            className="hover:text-neutral-300 transition-colors"
          >
            {profile.email}
          </a>
        </footer>
      </body>
    </html>
  );
}
