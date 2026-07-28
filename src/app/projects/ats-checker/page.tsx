"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { scoreResume, type ScoreResult } from "@/lib/atsScore";
import { extractTextFromFile } from "@/lib/extractText";

type CvMode = "paste" | "upload";
type JdMode = "paste" | "link";

const bandLabel: Record<ScoreResult["band"], string> = {
  strong: "Strong match",
  moderate: "Moderate match",
  weak: "Weak match",
};

export default function AtsChecker() {
  const [cvMode, setCvMode] = useState<CvMode>("paste");
  const [cv, setCv] = useState("");
  const [cvFileName, setCvFileName] = useState<string | null>(null);
  const [cvNotice, setCvNotice] = useState<string | null>(null);
  const [fileLoading, setFileLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [jdMode, setJdMode] = useState<JdMode>("paste");
  const [jd, setJd] = useState("");
  const [jdUrl, setJdUrl] = useState("");
  const [jdNotice, setJdNotice] = useState<string | null>(null);
  const [urlLoading, setUrlLoading] = useState(false);

  const [result, setResult] = useState<ScoreResult | null>(null);

  const handleFile = async (file: File) => {
    setFileLoading(true);
    setCvNotice(null);
    try {
      const { text, warning } = await extractTextFromFile(file);
      setCv(text);
      setCvFileName(file.name);
      if (warning) setCvNotice(warning);
    } catch {
      setCvNotice("Couldn't read that file. Try a different one, or paste the text instead.");
    } finally {
      setFileLoading(false);
    }
  };

  const fetchJdFromUrl = async () => {
    if (!jdUrl.trim()) return;
    setUrlLoading(true);
    setJdNotice(null);
    try {
      const res = await fetch("/api/fetch-jd", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: jdUrl.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setJdNotice(data.error ?? "Couldn't fetch that URL.");
        return;
      }
      setJd(data.text);
    } catch {
      setJdNotice("Couldn't reach that URL. Try pasting the text instead.");
    } finally {
      setUrlLoading(false);
    }
  };

  const runCheck = () => {
    setResult(scoreResume(cv, jd));
  };

  const scoreColor = (score: number) => {
    if (score >= 75) return "text-emerald-600";
    if (score >= 50) return "text-amber-600";
    return "text-red-600";
  };

  const canCheck = cv.trim().length > 0 && jd.trim().length > 0 && !fileLoading && !urlLoading;

  return (
    <div className="max-w-3xl mx-auto px-6 py-16">
      <Link href="/#projects" className="text-sm text-neutral-600 hover:text-[var(--ink)]">
        ← Back to projects
      </Link>

      <h1 className="font-mono text-3xl font-semibold mt-6 mb-3">ATS Resume Score Checker</h1>
      <p className="text-neutral-700 mb-8 leading-relaxed max-w-[68ch]">
        Upload or paste your CV and a job description. This scores across the
        same rough factors real ATS platforms use, keyword coverage, job
        title alignment, experience and education requirements,
        certifications, section formatting, and quantified impact, not just
        raw word overlap.{" "}
        <strong className="text-[var(--ink)]">
          Still a simplified heuristic I built myself, not a certified ATS
          product
        </strong>{" "}
        — treat the score as a directional signal, not a verdict. Your CV
        text is processed entirely in your browser. The one exception is the
        optional "paste a link" option for the job description, which goes
        through a small server function just to fetch that page, since
        browsers can't fetch most job sites directly, nothing is logged or
        stored.
      </p>

      <div className="grid sm:grid-cols-2 gap-4 mb-6">
        {/* CV input */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="block text-sm font-medium text-[var(--ink)]">Your CV</label>
            <div className="flex text-xs mono-label uppercase">
              <button
                onClick={() => setCvMode("paste")}
                className={`px-2 py-1 ${cvMode === "paste" ? "text-[var(--signal-ink)]" : "text-neutral-500"}`}
              >
                Paste
              </button>
              <button
                onClick={() => setCvMode("upload")}
                className={`px-2 py-1 ${cvMode === "upload" ? "text-[var(--signal-ink)]" : "text-neutral-500"}`}
              >
                Upload
              </button>
            </div>
          </div>

          {cvMode === "paste" ? (
            <textarea
              value={cv}
              onChange={(e) => {
                setCv(e.target.value);
                setCvFileName(null);
              }}
              rows={12}
              placeholder="Paste your CV content here…"
              className="w-full rounded-md bg-neutral-900 border border-neutral-800 p-3 text-sm text-neutral-100 placeholder:text-neutral-500 transition-colors focus:outline-none focus:border-[var(--signal)]"
            />
          ) : (
            <div className="rounded-md bg-neutral-900 border border-neutral-800 h-[calc(12*1.5rem+1.5rem)] flex flex-col items-center justify-center p-6 text-center">
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.docx,.doc,.txt"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleFile(file);
                }}
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={fileLoading}
                className="btn-secondary-dark px-4 py-2 text-sm mb-3"
              >
                {fileLoading ? "Reading file…" : "Choose PDF or DOCX"}
              </button>
              {cvFileName && !fileLoading && (
                <p className="text-xs text-neutral-400">
                  {cvFileName} — {cv.length.toLocaleString()} characters extracted
                </p>
              )}
              {!cvFileName && !fileLoading && (
                <p className="text-xs text-neutral-500">PDF, DOCX, or plain text</p>
              )}
            </div>
          )}
          {cvNotice && <p className="text-xs text-amber-700 mt-2">{cvNotice}</p>}
        </div>

        {/* JD input */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="block text-sm font-medium text-[var(--ink)]">Job description</label>
            <div className="flex text-xs mono-label uppercase">
              <button
                onClick={() => setJdMode("paste")}
                className={`px-2 py-1 ${jdMode === "paste" ? "text-[var(--signal-ink)]" : "text-neutral-500"}`}
              >
                Paste
              </button>
              <button
                onClick={() => setJdMode("link")}
                className={`px-2 py-1 ${jdMode === "link" ? "text-[var(--signal-ink)]" : "text-neutral-500"}`}
              >
                Link
              </button>
            </div>
          </div>

          {jdMode === "paste" ? (
            <textarea
              value={jd}
              onChange={(e) => setJd(e.target.value)}
              rows={12}
              placeholder="Paste the job posting text here…"
              className="w-full rounded-md bg-neutral-900 border border-neutral-800 p-3 text-sm text-neutral-100 placeholder:text-neutral-500 transition-colors focus:outline-none focus:border-[var(--signal)]"
            />
          ) : (
            <div className="rounded-md bg-neutral-900 border border-neutral-800 h-[calc(12*1.5rem+1.5rem)] flex flex-col p-4">
              <div className="flex gap-2 mb-3">
                <input
                  value={jdUrl}
                  onChange={(e) => setJdUrl(e.target.value)}
                  placeholder="https://company.com/careers/job-posting"
                  className="flex-1 rounded bg-neutral-800 border border-neutral-700 px-3 py-2 text-sm text-neutral-100 placeholder:text-neutral-500 focus:outline-none focus:border-[var(--signal)]"
                />
                <button
                  onClick={fetchJdFromUrl}
                  disabled={urlLoading || !jdUrl.trim()}
                  className="btn-secondary-dark px-3 py-2 text-sm shrink-0 disabled:opacity-40"
                >
                  {urlLoading ? "Fetching…" : "Fetch"}
                </button>
              </div>
              <div className="flex-1 overflow-auto text-xs text-neutral-400 leading-relaxed">
                {jd
                  ? `${jd.slice(0, 600)}${jd.length > 600 ? "…" : ""}`
                  : "Fetched text will preview here. Some job boards render postings with JavaScript and can't be fetched this way — paste the text instead if that happens."}
              </div>
            </div>
          )}
          {jdNotice && <p className="text-xs text-amber-700 mt-2">{jdNotice}</p>}
        </div>
      </div>

      <button
        onClick={runCheck}
        disabled={!canCheck}
        className="btn-primary px-6 py-3 font-medium disabled:opacity-40 disabled:cursor-not-allowed"
      >
        Check score
      </button>

      {result && (
        <div className="card mt-10 p-6">
          {result.jdKeywords.length === 0 ? (
            <p className="text-neutral-700">
              I couldn&apos;t detect any recognizable skill keywords in the job
              description. Try pasting the full posting, including the
              requirements/qualifications section.
            </p>
          ) : (
            <>
              <div className="text-center mb-8">
                <p className={`text-5xl font-semibold ${scoreColor(result.score)}`}>
                  {result.score}
                  <span className="text-xl text-neutral-500">/100</span>
                </p>
                <p className="text-sm text-neutral-600 mt-1">{bandLabel[result.band]}</p>
              </div>

              {/* Category breakdown */}
              <div className="space-y-3 mb-8">
                {result.categories
                  .filter((c) => c.applicable)
                  .map((c) => (
                    <div key={c.key}>
                      <div className="flex items-baseline justify-between text-sm mb-1">
                        <span className="font-medium text-[var(--ink)]">{c.label}</span>
                        <span className="text-neutral-500">{c.score}/100</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-neutral-200 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[var(--signal-ink)]"
                          style={{ width: `${c.score}%` }}
                        />
                      </div>
                      <p className="text-xs text-neutral-500 mt-1">{c.detail}</p>
                    </div>
                  ))}
              </div>

              {result.redFlags.length > 0 && (
                <div className="mb-6 rounded-md border border-red-500/30 bg-red-500/5 p-4">
                  <p className="text-sm font-medium text-red-700 mb-2">Red flags</p>
                  <ul className="text-sm text-red-700 space-y-1 list-disc list-inside">
                    {result.redFlags.map((f, i) => (
                      <li key={i}>{f}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="grid sm:grid-cols-2 gap-6 mb-8">
                <div>
                  <p className="text-sm font-medium text-emerald-700 mb-2">What stands out</p>
                  {result.standoutPoints.length === 0 ? (
                    <p className="text-sm text-neutral-500">Nothing stood out strongly yet.</p>
                  ) : (
                    <ul className="text-sm text-neutral-700 space-y-1.5 list-disc list-inside">
                      {result.standoutPoints.map((p, i) => (
                        <li key={i}>{p}</li>
                      ))}
                    </ul>
                  )}
                </div>
                <div>
                  <p className="text-sm font-medium text-red-700 mb-2">What&apos;s missing</p>
                  {result.missingPoints.length === 0 ? (
                    <p className="text-sm text-neutral-500">Nothing major missing.</p>
                  ) : (
                    <ul className="text-sm text-neutral-700 space-y-1.5 list-disc list-inside">
                      {result.missingPoints.map((p, i) => (
                        <li key={i}>{p}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-6">
                <div>
                  <p className="text-sm font-medium text-emerald-700 mb-2">
                    Matched keywords ({result.matchedKeywords.length})
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {result.matchedKeywords.length === 0 && (
                      <span className="text-sm text-neutral-500">None yet.</span>
                    )}
                    {result.matchedKeywords.map((k) => (
                      <span
                        key={k}
                        className="text-xs px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-700"
                      >
                        {k}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-sm font-medium text-red-700 mb-2">
                    Missing keywords ({result.missingKeywords.length})
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {result.missingKeywords.length === 0 && (
                      <span className="text-sm text-neutral-500">Nothing missing — full overlap.</span>
                    )}
                    {result.missingKeywords.map((k) => (
                      <span
                        key={k}
                        className="text-xs px-2.5 py-1 rounded-full bg-red-500/10 border border-red-500/30 text-red-700"
                      >
                        {k}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
