// The mascot: a ninja drawn from simple SVG shapes, with a wiggling scarf.
// Pure decoration, so it is hidden from screen readers.
export default function Ninja({ className = "" }) {
  return (
    <svg viewBox="0 0 160 180" className={className} aria-hidden="true">
      {/* scarf (animated) */}
      <g style={{ transformOrigin: "100px 70px", animation: "scarf 1.2s ease-in-out infinite" }}>
        <path d="M100 68 L152 52 L146 70 L156 84 L100 82 Z" fill="#ff2e93" />
      </g>
      {/* legs and arms */}
      <rect x="62" y="124" width="16" height="40" rx="8" fill="#1b1040" />
      <rect x="86" y="124" width="16" height="40" rx="8" fill="#1b1040" />
      <rect x="40" y="88" width="16" height="36" rx="8" fill="#1b1040" transform="rotate(20 48 88)" />
      <rect x="108" y="88" width="16" height="36" rx="8" fill="#1b1040" transform="rotate(-20 116 88)" />
      {/* body */}
      <rect x="52" y="82" width="60" height="52" rx="22" fill="#7b2fff" />
      <rect x="52" y="108" width="60" height="9" fill="#ffd500" />
      {/* head + face band */}
      <circle cx="82" cy="52" r="34" fill="#1b1040" />
      <rect x="52" y="40" width="60" height="22" rx="11" fill="#ffd9b8" />
      {/* headband */}
      <rect x="48" y="30" width="68" height="9" rx="4" fill="#ff2e93" />
    </svg>
  );
}
