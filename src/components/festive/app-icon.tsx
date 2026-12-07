/**
 * The app icon (a wrapped present on pine green), drawn with plain divs so
 * next/og can render it to PNG. Used by app/icon.tsx and app/apple-icon.tsx.
 */
export function AppIconArt({ size }: { size: number }) {
  const u = size / 100; // design on a 100-unit grid
  return (
    <div style={{ width: size, height: size, display: "flex", alignItems: "center", justifyContent: "center", background: "#0E2419" }}>
      <div style={{ position: "relative", width: 64 * u, height: 62 * u, display: "flex" }}>
        {/* box */}
        <div style={{ position: "absolute", left: 4 * u, top: 22 * u, width: 56 * u, height: 40 * u, background: "#C8303F", borderRadius: 4 * u }} />
        {/* lid */}
        <div style={{ position: "absolute", left: 0, top: 14 * u, width: 64 * u, height: 12 * u, background: "#D63D4C", borderRadius: 3 * u }} />
        {/* ribbon */}
        <div style={{ position: "absolute", left: 28 * u, top: 14 * u, width: 8 * u, height: 48 * u, background: "#F2C14E" }} />
        {/* bow */}
        <div style={{ position: "absolute", left: 14 * u, top: 2 * u, width: 18 * u, height: 14 * u, background: "#F2C14E", borderRadius: "50% 50% 10% 50%" }} />
        <div style={{ position: "absolute", left: 32 * u, top: 2 * u, width: 18 * u, height: 14 * u, background: "#E5AE34", borderRadius: "50% 50% 50% 10%" }} />
        <div style={{ position: "absolute", left: 28 * u, top: 8 * u, width: 8 * u, height: 8 * u, background: "#F7D27A", borderRadius: "50%" }} />
      </div>
    </div>
  );
}
