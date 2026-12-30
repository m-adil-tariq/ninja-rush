// One list of navbar links. `minRole` decides who sees each link.
import { hasRole } from "./roles";

export const NAV_LINKS = [
  { href: "/", label: "Home", minRole: "guest" },
  { href: "/play", label: "Play", minRole: "guest" },
  { href: "/leaderboard", label: "Leaderboard", minRole: "guest" },
  { href: "/about", label: "About", minRole: "guest" },
  { href: "/profile", label: "Profile", minRole: "user" },
  { href: "/dashboard", label: "Dashboard", minRole: "worker" },
  { href: "/admin", label: "Admin", minRole: "admin" },
];

export function linksForRole(role) {
  return NAV_LINKS.filter((link) => hasRole(role, link.minRole));
}
