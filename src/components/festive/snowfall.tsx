/**
 * Gentle falling snow behind the page. Pure CSS (no JS on the client), hidden
 * for people who prefer reduced motion. Flakes are generated deterministically
 * so server and client render the same markup.
 */
const FLAKES = Array.from({ length: 36 }, (_, i) => {
  // Cheap deterministic pseudo-random from the index.
  const r = (n: number) => {
    const x = Math.sin(i * 12.9898 + n * 78.233) * 43758.5453;
    return x - Math.floor(x);
  };
  return {
    left: `${(r(1) * 100).toFixed(2)}%`,
    size: 2 + r(2) * 4,
    duration: 12 + r(3) * 16,
    delay: -r(4) * 28,
    drift: `${Math.round((r(5) - 0.5) * 120)}px`,
    opacity: 0.25 + r(6) * 0.5,
  };
});

export function Snowfall({ density = 1 }: { density?: number }) {
  const flakes = FLAKES.slice(0, Math.round(FLAKES.length * density));
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      {flakes.map((f, i) => (
        <span
          key={i}
          className="snowflake"
          style={
            {
              left: f.left,
              width: f.size,
              height: f.size,
              opacity: f.opacity,
              animationDuration: `${f.duration}s`,
              animationDelay: `${f.delay}s`,
              "--drift": f.drift,
              filter: f.size > 4.5 ? "blur(0.5px)" : undefined,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}
