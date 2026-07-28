import Link from "next/link";
import { profile } from "@/data/profile";

const kindLabel: Record<string, string> = {
  demo: "Live demo",
  research: "Research",
  project: "Project",
};

export default function Home() {
  return (
    <div>
      {/* Hero */}
      <section className="max-w-4xl mx-auto px-6 pt-20 pb-16">
        <p className="text-sm uppercase tracking-widest text-neutral-500 mb-4">
          {profile.location}
        </p>
        <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight mb-6">
          {profile.name}
        </h1>
        <p className="text-lg text-neutral-300 max-w-2xl mb-8">
          {profile.tagline}
        </p>
        <div className="flex flex-wrap gap-3">
          <a
            href={`mailto:${profile.email}`}
            className="px-5 py-2.5 rounded-full bg-neutral-100 text-neutral-900 text-sm font-medium hover:bg-white transition"
          >
            Get in touch
          </a>
          <a
            href={profile.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="px-5 py-2.5 rounded-full border border-neutral-700 text-sm font-medium hover:border-neutral-500 transition"
          >
            LinkedIn
          </a>
          <Link
            href="#projects"
            className="px-5 py-2.5 rounded-full border border-neutral-700 text-sm font-medium hover:border-neutral-500 transition"
          >
            See projects
          </Link>
        </div>
      </section>

      {/* Projects */}
      <section id="projects" className="max-w-4xl mx-auto px-6 py-16 border-t border-neutral-800">
        <h2 className="text-2xl font-semibold mb-2">Projects</h2>
        <p className="text-neutral-400 mb-10 max-w-2xl">
          Two of these are live tools you can try right now. The rest are real
          work, described honestly, no invented metrics.
        </p>
        <div className="grid gap-6">
          {profile.featuredProjects.map((p) => (
            <div
              key={p.slug}
              className="rounded-2xl border border-neutral-800 p-6 hover:border-neutral-700 transition"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
                <h3 className="text-xl font-medium">{p.name}</h3>
                <span className="text-xs uppercase tracking-wide text-neutral-500">
                  {kindLabel[p.kind]} · {p.year}
                </span>
              </div>
              <p className="text-neutral-300 mb-4 leading-relaxed">{p.summary}</p>
              <div className="flex flex-wrap items-center gap-2 mb-4">
                {p.stack.map((s) => (
                  <span
                    key={s}
                    className="text-xs px-2.5 py-1 rounded-full bg-neutral-900 border border-neutral-800 text-neutral-400"
                  >
                    {s}
                  </span>
                ))}
              </div>
              {p.href && (
                <Link
                  href={p.href}
                  className="inline-block text-sm font-medium text-neutral-100 underline underline-offset-4 decoration-neutral-600 hover:decoration-neutral-300"
                >
                  {p.cta} →
                </Link>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* About */}
      <section id="about" className="max-w-4xl mx-auto px-6 py-16 border-t border-neutral-800">
        <h2 className="text-2xl font-semibold mb-6">About</h2>
        <div className="grid sm:grid-cols-3 gap-10">
          <div className="sm:col-span-2 space-y-4 text-neutral-300 leading-relaxed">
            {profile.bio.map((para, i) => (
              <p key={i}>{para}</p>
            ))}

            <div className="pt-4">
              <h3 className="text-sm uppercase tracking-widest text-neutral-500 mb-3">
                Education
              </h3>
              <div className="space-y-3">
                {profile.education.map((e) => (
                  <div key={e.degree}>
                    <p className="font-medium">
                      {e.degree} <span className="text-neutral-500 font-normal">— {e.school}</span>
                    </p>
                    <p className="text-sm text-neutral-500">{e.dates}</p>
                    <p className="text-sm text-neutral-400">{e.detail}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-4">
              <h3 className="text-sm uppercase tracking-widest text-neutral-500 mb-3">
                Experience
              </h3>
              <div className="space-y-3">
                {profile.experience.map((e) => (
                  <div key={e.title}>
                    <p className="font-medium">{e.title}</p>
                    <p className="text-sm text-neutral-500">
                      {e.company} · {e.dates}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-sm uppercase tracking-widest text-neutral-500 mb-3">
              Languages
            </h3>
            <div className="space-y-2 mb-8">
              {profile.languages.map((l) => (
                <div key={l.name} className="text-sm">
                  <span className="font-medium">{l.name}</span>
                  <span className="text-neutral-500"> — {l.level}</span>
                </div>
              ))}
            </div>

            <h3 className="text-sm uppercase tracking-widest text-neutral-500 mb-3">
              Skills
            </h3>
            <div className="space-y-4">
              {profile.skills.map((group) => (
                <div key={group.category}>
                  <p className="text-sm font-medium mb-1.5">{group.category}</p>
                  <ul className="text-sm text-neutral-400 space-y-1">
                    {group.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Contact */}
      <section className="max-w-4xl mx-auto px-6 py-20 border-t border-neutral-800 text-center">
        <h2 className="text-2xl font-semibold mb-3">Let&apos;s talk</h2>
        <p className="text-neutral-400 mb-6">
          Open to junior software engineering roles across Germany.
        </p>
        <a
          href={`mailto:${profile.email}`}
          className="inline-block px-6 py-3 rounded-full bg-neutral-100 text-neutral-900 font-medium hover:bg-white transition"
        >
          {profile.email}
        </a>
      </section>
    </div>
  );
}
