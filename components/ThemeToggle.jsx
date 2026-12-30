"use client";
// Sun/moon button. The theme lives in the <html data-theme="..."> attribute and in localStorage.
// useSyncExternalStore keeps the icon in sync with that attribute without extra effects.
import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";
import IconButton from "./IconButton";

function subscribe(onChange) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}
const getTheme = () => document.documentElement.dataset.theme || "light";
const getServerTheme = () => "light";

export default function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, getTheme, getServerTheme);

  function toggle() {
    const next = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("theme", next);
    } catch {
      /* private mode: the choice just won't persist */
    }
  }

  return (
    <IconButton onClick={toggle} label={theme === "dark" ? "Switch to day mode" : "Switch to night mode"}>
      {theme === "dark" ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
    </IconButton>
  );
}
