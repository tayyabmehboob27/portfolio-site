// A signature visual motif for this specific portfolio: a drifting sine trace,
// standing in for the audio signal at the center of the spatial-audio work.
// Used both as a hero mark and as the divider between sections, in place of
// a plain horizontal rule. Pure SVG + CSS animation, no dependencies, and it
// respects prefers-reduced-motion.

function buildWavePath(width: number, height: number, amplitude: number) {
  const steps = 64;
  const points: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = t * width;
    const y =
      height / 2 +
      Math.sin(t * Math.PI * 6) * amplitude * Math.sin(t * Math.PI * 0.9 + 0.4);
    points.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }
  return `M${points.join(" L")}`;
}

export default function Waveform({
  height = 22,
  amplitude = 5,
  opacity = 0.5,
  className = "",
}: {
  height?: number;
  amplitude?: number;
  opacity?: number;
  className?: string;
}) {
  const width = 800;
  const path = buildWavePath(width, height, amplitude);

  return (
    <div className={`waveform ${className}`} style={{ height }} aria-hidden="true">
      <svg
        className="waveform-track"
        style={{ height }}
        viewBox={`0 0 ${width * 2} ${height}`}
        preserveAspectRatio="none"
      >
        <path d={path} fill="none" stroke="var(--signal)" strokeWidth="1.25" opacity={opacity} />
        <path
          d={path}
          fill="none"
          stroke="var(--signal)"
          strokeWidth="1.25"
          opacity={opacity}
          transform={`translate(${width},0)`}
        />
      </svg>
    </div>
  );
}
