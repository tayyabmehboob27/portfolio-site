"use client";

import Link from "next/link";
import { useState } from "react";
import { scoreResume, type ScoreResult } from "@/lib/atsScore";

export default function AtsChecker() {
  const [cv, setCv] = useState("");
  const [jd, setJd] = useState("");
  const [result, setResult] = useState<ScoreResult | null>(null);

  const runCheck = () => {
    setResult(scoreResume(cv, jd));
  };

  const scoreColor = (score: number) => {
    if (score >= 70) return "text-emerald-400";
    if (score >= 45) return "text-amber-400";
    return "text-red-400";
  };

  return (
    <div className="max-w-3xl mx-auto px-6 py-16">
      <Link href="/#projects" className="text-sm text-neutral-500 hover:text-neutral-300">
        ← Back to projects
      </Link>

      <h1 className="text-3xl font-semibold mt-6 mb-3">ATS Resume Score Checker</h1>
      <p className="text-neutral-400 mb-8 leading-relaxed">
        Paste your CV text and a job description below. This checks keyword
        and skill overlap between the two, the same rough logic most ATS
        keyword parsers use.{" "}
        <strong className="text-neutral-300">
          This is a simplified heuristic I built myself, not a certified ATS
          product
        </strong>{" "}
        — treat the score as a directional signal, not a verdict. Nothing you
        paste here is sent anywhere; it all runs in your browser.
      </p>

      <div className="grid sm:grid-cols-2 gap-4 mb-6">
        <div>
          <label className="block text-sm font-medium mb-2">Your CV text</label>
          <textarea
            value={cv}
            onChange={(e) => setCv(e.target.value)}
            rows={12}
            placeholder="Paste your CV content here…"
            className="w-full rounded-xl bg-neutral-900 border border-neutral-800 p-3 text-sm text-neutral-200 placeholder:text-neutral-600 transition-colors focus:outline-none focus:border-violet-500/60"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-2">Job description</label>
          <textarea
            value={jd}
            onChange={(e) => setJd(e.target.value)}
            rows={12}
            placeholder="Paste the job posting text here…"
            className="w-full rounded-xl bg-neutral-900 border border-neutral-800 p-3 text-sm text-neutral-200 placeholder:text-neutral-600 transition-colors focus:outline-none focus:border-violet-500/60"
          />
        </div>
      </div>

      <button
        onClick={runCheck}
        disabled={!cv.trim() || !jd.trim()}
        className="btn-gradient px-6 py-3 rounded-full text-neutral-950 font-medium disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:transform-none"
      >
        Check score
      </button>

      {result && (
        <div className="glow-card mt-10 rounded-2xl border border-neutral-800 bg-neutral-900/40 p-6">
          {result.jdKeywords.length === 0 ? (
            <p className="text-neutral-400">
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
                <p className="text-sm text-neutral-500 mt-1">
                  {result.matchedKeywords.length} of {result.jdKeywords.length}{" "}
                  detected keywords matched
                </p>
              </div>

              <div className="grid sm:grid-cols-2 gap-6">
                <div>
                  <p className="text-sm font-medium text-emerald-400 mb-2">
                    Matched ({result.matchedKeywords.length})
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {result.matchedKeywords.length === 0 && (
                      <span className="text-sm text-neutral-500">None yet.</span>
                    )}
                    {result.matchedKeywords.map((k) => (
                      <span
                        key={k}
                        className="text-xs px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300"
                      >
                        {k}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-sm font-medium text-red-400 mb-2">
                    Missing ({result.missingKeywords.length})
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {result.missingKeywords.length === 0 && (
                      <span className="text-sm text-neutral-500">
                        Nothing missing — full overlap.
                      </span>
                    )}
                    {result.missingKeywords.map((k) => (
                      <span
                        key={k}
                        className="text-xs px-2.5 py-1 rounded-full bg-red-500/10 border border-red-500/30 text-red-300"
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
