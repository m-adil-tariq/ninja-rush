// Site footer with a wavy top edge. Shown on every page via app/layout.js.
import Link from "next/link";

export default function Footer() {
  return (
    <footer className="mt-20">
      {/* Wavy divider: the SVG fill follows the glass colour */}
      <svg viewBox="0 0 1440 60" preserveAspectRatio="none" className="block h-10 w-full" aria-hidden="true">
        <path d="M0 30 Q 90 0 180 30 T 360 30 T 540 30 T 720 30 T 900 30 T 1080 30 T 1260 30 T 1440 30 V60 H0 Z" fill="var(--glass-bg)" />
      </svg>
      <div className="bg-[var(--glass-bg)] px-6 pb-10 pt-4 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 sm:flex-row">
          <p className="font-bold">made with ❤️ and chaos</p>
          <nav aria-label="Footer">
            <ul className="flex flex-wrap justify-center gap-5 font-bold">
              <li><Link href="/play" className="hover:underline">Play</Link></li>
              <li><Link href="/leaderboard" className="hover:underline">Leaderboard</Link></li>
              <li><Link href="/about" className="hover:underline">About</Link></li>
            </ul>
          </nav>
          <p className="text-sm">&copy; {new Date().getFullYear()} Ninja Rush</p>
        </div>
      </div>
    </footer>
  );
}
