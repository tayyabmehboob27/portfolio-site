"use client";

import Link from "next/link";
import { useRef, useState } from "react";

type Direction = {
  key: string;
  label: string;
  azimuthDeg: number; // 0 = front, 90 = right, 180 = back, 270 = left
};

const DIRECTIONS: Direction[] = [
  { key: "front", label: "Front", azimuthDeg: 0 },
  { key: "front-right", label: "Front Right", azimuthDeg: 45 },
  { key: "right", label: "Right", azimuthDeg: 90 },
  { key: "back-right", label: "Back Right", azimuthDeg: 135 },
  { key: "back", label: "Back", azimuthDeg: 180 },
  { key: "back-left", label: "Back Left", azimuthDeg: 225 },
  { key: "left", label: "Left", azimuthDeg: 270 },
  { key: "front-left", label: "Front Left", azimuthDeg: 315 },
];

// Layout positions around a circle (percent offsets from center), front at top.
const layoutFor = (azimuthDeg: number) => {
  const rad = (azimuthDeg * Math.PI) / 180;
  const x = 50 + 42 * Math.sin(rad);
  const y = 50 - 42 * Math.cos(rad);
  return { left: `${x}%`, top: `${y}%` };
};

export default function SpatialAudioDemo() {
  const audioCtxRef = useRef<AudioContext | null>(null);
  const [target, setTarget] = useState<Direction | null>(null);
  const [guess, setGuess] = useState<Direction | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [score, setScore] = useState({ correct: 0, total: 0 });
  const [playing, setPlaying] = useState(false);

  const getCtx = () => {
    if (!audioCtxRef.current) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      audioCtxRef.current = new AC();
    }
    return audioCtxRef.current;
  };

  const playTone = (azimuthDeg: number) => {
    const ctx = getCtx();
    if (ctx.state === "suspended") ctx.resume();

    const rad = (azimuthDeg * Math.PI) / 180;
    const x = Math.sin(rad);
    const z = -Math.cos(rad);

    const panner = ctx.createPanner();
    panner.panningModel = "HRTF";
    panner.distanceModel = "inverse";
    panner.positionX.value = x;
    panner.positionY.value = 0;
    panner.positionZ.value = z;

    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.value = 480;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.35, ctx.currentTime + 0.02);
    gain.gain.setValueAtTime(0.35, ctx.currentTime + 0.5);
    gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.65);

    osc.connect(gain).connect(panner).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.7);

    setPlaying(true);
    setTimeout(() => setPlaying(false), 700);
  };

  const startRound = () => {
    const next = DIRECTIONS[Math.floor(Math.random() * DIRECTIONS.length)];
    setTarget(next);
    setGuess(null);
    setRevealed(false);
    playTone(next.azimuthDeg);
  };

  const replay = () => {
    if (target) playTone(target.azimuthDeg);
  };

  const submitGuess = (d: Direction) => {
    if (revealed || !target) return;
    setGuess(d);
    setRevealed(true);
    setScore((s) => ({
      correct: s.correct + (d.key === target.key ? 1 : 0),
      total: s.total + 1,
    }));
  };

  return (
    <div className="max-w-2xl mx-auto px-6 py-16">
      <Link href="/#projects" className="text-sm text-neutral-500 hover:text-neutral-300">
        ← Back to projects
      </Link>

      <h1 className="text-3xl font-semibold mt-6 mb-3">Interactive Spatial Audio Demo</h1>
      <p className="text-neutral-400 mb-8 leading-relaxed">
        A lightweight web recreation of the core question behind my Master&apos;s
        thesis: can you tell where a sound is coming from using audio alone,
        no visual cues? This runs on the browser&apos;s built-in HRTF binaural
        panning, not the Meta XR Acoustics SDK I used in the actual VR study,
        so treat it as a fun approximation rather than a lab-grade replication.
        <strong className="text-neutral-300"> Headphones required</strong> — it
        won&apos;t work through speakers.
      </p>

      <div className="rounded-2xl border border-neutral-800 p-8">
        <div className="relative w-64 h-64 mx-auto mb-8 rounded-full border border-neutral-800">
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-neutral-600" />
          <span className="absolute left-1/2 -translate-x-1/2 -top-6 text-xs text-neutral-500">
            front
          </span>
          {DIRECTIONS.map((d) => {
            const pos = layoutFor(d.azimuthDeg);
            const isTarget = revealed && target?.key === d.key;
            const isWrongGuess =
              revealed && guess?.key === d.key && guess.key !== target?.key;
            return (
              <button
                key={d.key}
                onClick={() => submitGuess(d)}
                disabled={!target || revealed}
                style={pos}
                className={`absolute -translate-x-1/2 -translate-y-1/2 w-11 h-11 rounded-full text-[10px] leading-tight flex items-center justify-center border transition
                  ${isTarget ? "bg-emerald-500 border-emerald-400 text-neutral-900 font-semibold" : ""}
                  ${isWrongGuess ? "bg-red-500/80 border-red-400 text-neutral-900 font-semibold" : ""}
                  ${!isTarget && !isWrongGuess ? "bg-neutral-900 border-neutral-700 hover:border-neutral-500 disabled:opacity-40" : ""}
                `}
                title={d.label}
              >
                {d.label.split(" ").map((w) => w[0]).join("")}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col items-center gap-4">
          {!target && (
            <button
              onClick={startRound}
              className="px-6 py-3 rounded-full bg-neutral-100 text-neutral-900 font-medium hover:bg-white transition"
            >
              Play a sound
            </button>
          )}

          {target && !revealed && (
            <div className="text-center">
              <p className="text-neutral-400 text-sm mb-3">
                {playing ? "Playing…" : "Click a point on the circle where you heard it."}
              </p>
              <button
                onClick={replay}
                className="px-4 py-2 rounded-full border border-neutral-700 text-sm hover:border-neutral-500 transition"
              >
                Replay sound
              </button>
            </div>
          )}

          {target && revealed && (
            <div className="text-center">
              <p className="mb-1">
                {guess?.key === target.key ? (
                  <span className="text-emerald-400 font-medium">Correct — it was {target.label}.</span>
                ) : (
                  <span className="text-red-400 font-medium">
                    Not quite — it was {target.label}, you guessed {guess?.label}.
                  </span>
                )}
              </p>
              <button
                onClick={startRound}
                className="mt-3 px-6 py-3 rounded-full bg-neutral-100 text-neutral-900 font-medium hover:bg-white transition"
              >
                Next sound
              </button>
            </div>
          )}
        </div>

        <p className="text-center text-sm text-neutral-500 mt-8">
          Score: {score.correct} / {score.total}
          {score.total > 0 && (
            <span> ({Math.round((score.correct / score.total) * 100)}%)</span>
          )}
        </p>
      </div>

      <p className="text-sm text-neutral-500 mt-8 leading-relaxed">
        For context: in the actual thesis study, 24 participants located sound
        sources in a full VR environment (not just left/right/front/back on a
        flat circle) with <strong className="text-neutral-400">63% accuracy</strong>,
        well above chance. Front-back confusion in particular is a well
        documented, genuine perceptual challenge in binaural audio, not a bug
        in this demo, so don&apos;t worry if those two trip you up.
      </p>
    </div>
  );
}
