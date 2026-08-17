import Link from "next/link";
import { profile } from "@/data/profile";
import Reveal from "@/components/Reveal";
import Waveform from "@/components/Waveform";

const kindLabel: Record<string, string> = {
  demo: "Live demo",
  research: "Research",
  project: "Project",
};

export default function Home() {
  return (
    <div>
      {/* Hero */}
      <section className="max-w-4xl mx-auto px-6 pt-24 pb-14">
        <Reveal>
          <p className="mono-label uppercase text-xs text-[var(--signal-ink)] mb-4">
            {profile.location}
          </p>
          <h1 className="font-mono text-4xl sm:text-5xl font-semibold tracking-tight mb-6 leading-[1.15]">
            {profile.name}
          </h1>
          <p className="text-lg text-neutral-700 max-w-2xl mb-8 leading-relaxed">
            {profile.tagline}
          </p>
          <Waveform height={36} amplitude={10} opacity={0.55} className="max-w-md mb-8" />
          <div className="flex flex-wrap gap-3">
            <a href={`mailto:${profile.email}`} className="btn-primary px-5 py-2.5 text-sm font-medium">
              Get in touch
            </a>
            <a
              href={profile.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary px-5 py-2.5 text-sm font-medium"
            >
              LinkedIn
            </a>
            <Link href="#projects" className="btn-secondary px-5 py-2.5 text-sm font-medium">
              See projects
            </Link>
          </div>
        </Reveal>
      </section>

      <Waveform amplitude={4} opacity={0.3} />

      {/* Projects */}
      <section id="projects" className="max-w-4xl mx-auto px-6 py-16">
        <Reveal>
          <h2 className="font-mono text-2xl font-semibold mb-2">Projects</h2>
          <p className="text-neutral-600 mb-2 max-w-2xl">
            Three of these are live tools you can try right now. The rest is real project
            work too.
          </p>
          <p className="text-xs text-neutral-500 mb-10 max-w-2xl">
            The live demos run on free hosting tiers, so the first load after a while idle can
            take 20-30 seconds to spin back up.
          </p>
        </Reveal>
        <div>
          {profile.featuredProjects.map((p, i) => (
            <Reveal key={p.slug} delay={i * 50}>
              <div className="project-row py-6">
                <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
                  <h3 className="text-xl font-medium">{p.name}</h3>
                  <span
                    className="mono-label text-xs uppercase"
                    style={{ color: p.kind === "demo" ? "var(--signal-ink)" : "var(--mute)" }}
                  >
                    [ {kindLabel[p.kind]} ] · {p.year}
                  </span>
                </div>
                <p className="text-neutral-700 mb-4 leading-relaxed max-w-[68ch]">{p.summary}</p>
                <div className="flex flex-wrap items-center gap-2 mb-4">
                  {p.stack.map((s) => (
                    <span
                      key={s}
                      className="mono-label text-xs px-2 py-1 border border-[var(--line)] text-neutral-600"
                    >
                      {s}
                    </span>
                  ))}
                </div>
                {p.href && (
                  p.href.startsWith("http") ? (
                    <a
                      href={p.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="link-signal inline-block text-sm font-medium underline underline-offset-4 decoration-[var(--signal)] hover:decoration-2 transition-all"
                    >
                      {p.cta} →
                    </a>
                  ) : (
                    <Link
                      href={p.href}
                      className="link-signal inline-block text-sm font-medium underline underline-offset-4 decoration-[var(--signal)] hover:decoration-2 transition-all"
                    >
                      {p.cta} →
                    </Link>
                  )
                )}
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <Waveform amplitude={4} opacity={0.3} />

      {/* About */}
      <section id="about" className="max-w-4xl mx-auto px-6 py-16">
        <Reveal>
          <h2 className="font-mono text-2xl font-semibold mb-6">About</h2>
        </Reveal>
        <div className="grid sm:grid-cols-3 gap-10">
          <Reveal className="sm:col-span-2 space-y-4 text-neutral-700 leading-relaxed" delay={40}>
            {profile.bio.map((para, i) => (
              <p key={i}>{para}</p>
            ))}

            <div className="pt-4">
              <h3 className="mono-label text-xs uppercase text-neutral-600 mb-3">Education</h3>
              <div className="space-y-3">
                {profile.education.map((e) => (
                  <div key={e.degree}>
                    <p className="font-medium text-[var(--ink)]">
                      {e.degree} <span className="text-neutral-600 font-normal">at {e.school}</span>
                    </p>
                    <p className="text-sm text-neutral-600">{e.dates}</p>
                    <p className="text-sm text-neutral-700">{e.detail}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-4">
              <h3 className="mono-label text-xs uppercase text-neutral-600 mb-3">Experience</h3>
              <div className="space-y-3">
                {profile.experience.map((e) => (
                  <div key={e.title}>
                    <p className="font-medium text-[var(--ink)]">{e.title}</p>
                    <p className="text-sm text-neutral-600">
                      {e.company} · {e.dates}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>

          <Reveal delay={80}>
            <h3 className="mono-label text-xs uppercase text-neutral-600 mb-3">Languages</h3>
            <div className="space-y-2 mb-8">
              {profile.languages.map((l) => (
                <div key={l.name} className="text-sm">
                  <span className="font-medium text-[var(--ink)]">{l.name}</span>
                  <span className="text-neutral-600">: {l.level}</span>
                </div>
              ))}
            </div>

            <h3 className="mono-label text-xs uppercase text-neutral-600 mb-3">Skills</h3>
            <div className="space-y-4">
              {profile.skills.map((group) => (
                <div key={group.category}>
                  <p className="text-sm font-medium text-[var(--ink)] mb-1.5">{group.category}</p>
                  <ul className="text-sm text-neutral-600 space-y-1">
                    {group.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <Waveform amplitude={4} opacity={0.3} />

      {/* Contact */}
      <section className="max-w-4xl mx-auto px-6 py-20 text-center">
        <Reveal>
          <h2 className="font-mono text-2xl font-semibold mb-3">Let&apos;s talk</h2>
          <p className="text-neutral-600 mb-6">
            Open to junior software engineering roles across Germany.
          </p>
          <a href={`mailto:${profile.email}`} className="btn-primary inline-block px-6 py-3 font-medium">
            {profile.email}
          </a>
        </Reveal>
      </section>
    </div>
  );
}
