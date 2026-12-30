"use client";
// Sticky pill-shaped navbar: logo, role-aware links, theme toggle, login buttons.
// On mobile the links collapse into a hamburger that opens a slide-down panel.
// `user` is the logged-in user (from the server layout) or null for guests.
import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, X } from "lucide-react";
import Avatar from "./Avatar";
import Button from "./Button";
import IconButton from "./IconButton";
import Ninja from "./Ninja";
import ThemeToggle from "./ThemeToggle";
import { linksForRole } from "@/lib/navLinks";

export default function Navbar({ user = null }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const links = linksForRole(user?.role ?? "guest");

  async function handleLogout() {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      /* if the request fails the cookie stays; the person can simply try again */
    }
    setOpen(false);
    router.push("/");
    router.refresh(); // re-run the server layout so the navbar becomes the guest version
  }

  const linkClass = (href) =>
    `rounded-full px-3 py-2 font-bold transition hover:bg-white/50 dark:hover:bg-white/10 ${
      pathname === href ? "bg-white/70 dark:bg-white/20" : ""
    }`;

  return (
    <header className="sticky top-3 z-50 mx-auto w-[calc(100%-1.5rem)] max-w-6xl">
      <nav aria-label="Main" className={`glass nav-glass px-4 py-2 ${open ? "" : "!rounded-full"}`}>
        <div className="flex items-center justify-between gap-3">
          <Link href="/" className="relative flex items-center gap-2 overflow-hidden rounded-full font-display text-xl whitespace-nowrap shine" onClick={() => setOpen(false)}>
            <Ninja className="h-8 w-8" /> Ninja Rush
          </Link>

          {/* Desktop links */}
          <ul className="hidden items-center gap-1 lg:flex">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className={linkClass(l.href)} aria-current={pathname === l.href ? "page" : undefined}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            {user ? (
              <div className="hidden items-center gap-2 lg:flex">
                <Link href="/profile" className="flex items-center gap-2 rounded-full pr-2 font-bold hover:bg-white/50 dark:hover:bg-white/10">
                  <Avatar src={user.avatarUrl} name={user.username} size={40} />
                  <span className="sr-only xl:not-sr-only xl:max-w-28 xl:truncate">{user.username}</span>
                </Link>
                <Button variant="purple" className="whitespace-nowrap" onClick={handleLogout}>Log out</Button>
              </div>
            ) : (
              <div className="hidden items-center gap-2 lg:flex">
                <Button href="/login" variant="aqua">Log in</Button>
                <Button href="/signup" shine>Sign up</Button>
              </div>
            )}
            <IconButton className="lg:hidden" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="mobile-menu" label={open ? "Close menu" : "Open menu"}>
              {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
            </IconButton>
          </div>
        </div>

        {/* Mobile slide-down panel */}
        {open && (
          <ul id="mobile-menu" className="mt-3 flex flex-col gap-1 border-t-2 border-white/50 pt-3 lg:hidden animate-[drop-in_0.2s_ease-out]">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className={`${linkClass(l.href)} block`} onClick={() => setOpen(false)}>
                  {l.label}
                </Link>
              </li>
            ))}
            <li className="flex gap-2 pt-2">
              {user ? (
                <Button variant="purple" onClick={handleLogout}>Log out ({user.username})</Button>
              ) : (
                <>
                  <Button href="/login" variant="aqua" onClick={() => setOpen(false)}>Log in</Button>
                  <Button href="/signup" onClick={() => setOpen(false)}>Sign up</Button>
                </>
              )}
            </li>
          </ul>
        )}
      </nav>
    </header>
  );
}
