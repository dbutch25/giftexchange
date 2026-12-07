/**
 * A wrapped present drawn in SVG: cranberry paper, gold ribbon and bow.
 * The lid and box are separate groups so the reveal can animate them.
 */
export function Present({ className = "", size = 200 }: { className?: string; size?: number }) {
  return (
    <svg
      aria-hidden="true"
      className={`gift-art overflow-visible ${className}`}
      width={size}
      height={size}
      viewBox="0 0 200 200"
    >
      <defs>
        <pattern id="wrap-dots" width="16" height="16" patternUnits="userSpaceOnUse">
          <circle cx="4" cy="4" r="1.6" fill="#fff7ec" opacity="0.28" />
          <circle cx="12" cy="12" r="1.6" fill="#fff7ec" opacity="0.28" />
        </pattern>
        <linearGradient id="box-shade" x1="0" x2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.18" />
        </linearGradient>
      </defs>

      {/* shadow */}
      <ellipse cx="100" cy="186" rx="70" ry="8" fill="#000" opacity="0.25" />

      <g className="gift-box" style={{ transformOrigin: "100px 180px" }}>
        <rect x="34" y="84" width="132" height="98" rx="8" fill="#C8303F" />
        <rect x="34" y="84" width="132" height="98" rx="8" fill="url(#wrap-dots)" />
        <rect x="34" y="84" width="132" height="98" rx="8" fill="url(#box-shade)" />
        <rect x="90" y="84" width="20" height="98" fill="#F2C14E" />
        <rect x="90" y="84" width="6" height="98" fill="#fff7ec" opacity="0.25" />
      </g>

      <g className="gift-lid" style={{ transformOrigin: "100px 80px" }}>
        <rect x="26" y="62" width="148" height="30" rx="7" fill="#D63D4C" />
        <rect x="26" y="62" width="148" height="30" rx="7" fill="url(#wrap-dots)" />
        <rect x="88" y="62" width="24" height="30" fill="#F2C14E" />
        {/* bow */}
        <path d="M100 62 C 72 22, 38 40, 62 60 C 72 66, 90 64, 100 62 Z" fill="#F2C14E" />
        <path d="M100 62 C 128 22, 162 40, 138 60 C 128 66, 110 64, 100 62 Z" fill="#E5AE34" />
        <path d="M96 62 C 86 74, 80 86, 74 96" stroke="#E5AE34" strokeWidth="7" strokeLinecap="round" fill="none" />
        <path d="M104 62 C 114 74, 120 86, 126 96" stroke="#F2C14E" strokeWidth="7" strokeLinecap="round" fill="none" />
        <circle cx="100" cy="61" r="9" fill="#F7D27A" />
      </g>
    </svg>
  );
}
