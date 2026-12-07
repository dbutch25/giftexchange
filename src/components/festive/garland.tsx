/**
 * A string of twinkling Christmas lights draped across the top of the page.
 * The wire is drawn once and stretched; bulbs sit on the sag of each loop.
 */
const COLORS = ["#E8414F", "#F2C14E", "#6FD3A8", "#7DB4FF", "#F59AC4"];
const LOOPS = 12;

export function Garland({ className = "" }: { className?: string }) {
  const bulbs = Array.from({ length: LOOPS * 2 }, (_, i) => {
    const x = ((i + 0.5) / (LOOPS * 2)) * 100;
    // Each loop sags to 18px in the middle; follow that curve.
    const t = (x / (100 / LOOPS)) % 1;
    const y = 4 + Math.sin(t * Math.PI) * 14;
    return { x, y, color: COLORS[i % COLORS.length], delay: `${(i % 5) * 0.45}s` };
  });

  return (
    <div aria-hidden="true" className={`pointer-events-none relative h-9 w-full overflow-hidden ${className}`}>
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 36" preserveAspectRatio="none">
        <path
          d={Array.from({ length: LOOPS }, (_, i) => {
            const w = 100 / LOOPS;
            return `M${i * w},4 Q${i * w + w / 2},36 ${(i + 1) * w},4`;
          }).join(" ")}
          fill="none"
          stroke="#2B4A3B"
          strokeWidth="1.2"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      {bulbs.map((b, i) => (
        <span
          key={i}
          // Every other bulb hides on phones so the string doesn't look crowded.
          className={`bulb absolute block ${i % 2 ? "max-sm:hidden" : ""}`}
          style={{ left: `${b.x}%`, top: b.y, color: b.color, animationDelay: b.delay }}
        >
          <span className="mx-auto block h-1 w-1.5 rounded-sm bg-[#3d5a4c]" />
          <span className="block h-3 w-2 rounded-b-full rounded-t-[40%]" style={{ background: b.color }} />
        </span>
      ))}
    </div>
  );
}
