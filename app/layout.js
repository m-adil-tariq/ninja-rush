// Shared layout: every page is wrapped in the navbar + footer defined here.
import { Bungee, Fredoka } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { loadUser } from "@/lib/session";

const bungee = Bungee({ weight: "400", subsets: ["latin"], variable: "--font-bungee" });
const fredoka = Fredoka({ subsets: ["latin"], variable: "--font-fredoka" });

export const metadata = {
  title: { default: "Ninja Rush", template: "%s | Ninja Rush" },
  description: "A fast, funky ninja endless runner. Jump, duck, dodge and climb the leaderboard.",
};

// Runs before the page paints, so night mode never flashes the wrong colours.
// Order: saved choice in localStorage, then the device's colour scheme, then light.
const themeScript = `
  try {
    var saved = localStorage.getItem("theme");
    var dark = saved ? saved === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches;
    document.documentElement.dataset.theme = dark ? "dark" : "light";
  } catch (e) {}
`;

export default async function RootLayout({ children }) {
  // Who is logged in? Asked on the server for every page so the navbar can show the right links.
  const user = await loadUser();
  return (
    // suppressHydrationWarning: the script above changes data-theme before React loads
    <html lang="en" className={`${bungee.variable} ${fredoka.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex flex-col">
        {/* Decorative blurred blobs */}
        <div className="blob left-[-6rem] top-20 h-72 w-72 bg-pink" aria-hidden="true" />
        <div className="blob right-[-5rem] top-1/2 h-80 w-80 bg-aqua" style={{ animationDelay: "-3s" }} aria-hidden="true" />
        <div className="blob bottom-10 left-1/3 h-64 w-64 bg-yellow" style={{ animationDelay: "-6s" }} aria-hidden="true" />

        <a href="#content" className="skip-link">Skip to content</a>
        <Navbar user={user} />
        <main id="content" className="mx-auto w-full max-w-6xl flex-1 px-4 pt-10">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
