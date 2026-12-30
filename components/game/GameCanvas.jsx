"use client";
// The game on the page: the canvas, a Play button, pause and mute buttons, and the game-over card.
// This component only connects the engine (lib/game/engine.js) to React. All game rules live in the engine.
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Pause, Play, Sword, Volume2, VolumeX } from "lucide-react";
import Button from "@/components/Button";
import IconButton from "@/components/IconButton";
import GameOverCard from "@/components/game/GameOverCard";
import { GameEngine } from "@/lib/game/engine";
import { bindInput } from "@/lib/game/input";
import { isMuted, setMuted, subscribeMuted } from "@/lib/game/sound";

const BEST_KEY = "ninja-rush-best"; // guests' best on this device

function readBest() {
  try {
    return Number(localStorage.getItem(BEST_KEY)) || 0;
  } catch {
    return 0; // storage blocked: the best just won't be remembered
  }
}

function saveBest(value) {
  try {
    localStorage.setItem(BEST_KEY, String(value));
  } catch {
    /* storage blocked */
  }
}

// The site theme lives on <html data-theme="dark|light">; the game calls its skies "night" and "day".
const readTheme = () => (document.documentElement.dataset.theme === "dark" ? "night" : "day");

export default function GameCanvas({ user = null }) {
  const canvasRef = useRef(null);
  const engineRef = useRef(null);
  const [state, setState] = useState("menu");
  const [result, setResult] = useState(null);
  const [configFailed, setConfigFailed] = useState(false);
  const [attempt, setAttempt] = useState(0); // bumped by Retry
  const muted = useSyncExternalStore(subscribeMuted, isMuted, () => false);

  // Create the engine when the component appears, and tear everything down when it goes away.
  useEffect(() => {
    const canvas = canvasRef.current;
    // next/font gives the font a hashed name, stored in a CSS variable. Canvas text needs the real name.
    const family = getComputedStyle(canvas).getPropertyValue("--font-bungee").trim();
    const font = family ? `${family}, system-ui, sans-serif` : "system-ui, sans-serif";
    document.fonts?.load(`20px ${font}`).catch(() => {}); // make sure the font is downloaded before the canvas needs it

    let best = user ? user.bestScore : readBest(); // logged in: the saved best, not this device's
    const engine = new GameEngine(canvas, {
      theme: readTheme(),
      personalBest: best,
      fontFamily: font,
      onStateChange: setState,
      onGameOver: (run) => {
        best = Math.max(best, run.score);
        if (!user) saveBest(best);
        engine.setPersonalBest(best);
        setResult({ ...run, best });
      },
    });
    engineRef.current = engine;

    // Keep the canvas sharp: its bitmap is (CSS width x device pixel ratio) pixels wide.
    const resizeObserver = new ResizeObserver(([entry]) => engine.resize(entry.contentRect.width, window.devicePixelRatio));
    resizeObserver.observe(canvas);
    engine.resize(canvas.getBoundingClientRect().width, window.devicePixelRatio);

    // Follow the day/night toggle in the navbar.
    const themeObserver = new MutationObserver(() => engine.setTheme(readTheme()));
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    const unbindInput = bindInput(canvas, engine);
    engine.run();

    return () => {
      engine.destroy();
      unbindInput();
      resizeObserver.disconnect();
      themeObserver.disconnect();
    };
  }, [user?.id]); // eslint-disable-line react-hooks/exhaustive-deps -- rebuild only if the player changes

  // Load the admin's obstacle and twist settings. The game has built-in defaults until then.
  useEffect(() => {
    let active = true;
    fetch("/api/config")
      .then((r) => r.json())
      .then((body) => {
        if (!body.ok) throw new Error(body.error);
        if (!active) return;
        if (body.data.length) engineRef.current?.setConfig(body.data);
        setConfigFailed(false);
      })
      .catch(() => active && setConfigFailed(true));
    return () => {
      active = false;
    };
  }, [user?.id, attempt]);

  const start = () => engineRef.current?.start();
  const togglePause = () => (state === "paused" ? engineRef.current?.resume() : engineRef.current?.pause());

  // Text for screen readers (the canvas itself cannot be read aloud).
  let announcement = "";
  if (state === "paused") announcement = "Paused.";
  if (state === "gameover" && result) announcement = `Game over. You scored ${result.score}.`;

  return (
    <div className="flex flex-col gap-4">
      <div className="relative overflow-hidden rounded-3xl border-4 border-white/60 shadow-xl">
        <canvas
          ref={canvasRef}
          role="img"
          aria-label="Ninja Rush game area. Jump over the shuriken and duck under the flying kunai."
          aria-describedby="game-help"
          className="block aspect-[3/1] w-full touch-none select-none"
        />
        {state === "menu" && (
          <div className="absolute inset-0 grid place-items-center bg-[#1b1040]/25">
            <Button variant="pink" shine onClick={start} className="text-xl">
              <Play aria-hidden="true" /> Play
            </Button>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between gap-4">
        <p id="game-help" className="text-sm">
          <strong>Jump:</strong> Space, ↑, W or tap (hold for higher). <strong>Duck:</strong> ↓, S or swipe down.{" "}
          <strong>Cut:</strong> X, J or the sword button. <strong>Pause:</strong> P or Esc.
        </p>
        <div className="flex gap-2">
          {state === "running" && (
            <IconButton
              onPointerDown={() => engineRef.current?.slash()}
              onClick={(e) => e.detail === 0 && engineRef.current?.slash()}
              className="touch-none !h-16 !w-16"
              label="Swing katana"
            >
              <Sword aria-hidden="true" />
            </IconButton>
          )}
          {(state === "running" || state === "paused") && (
            <IconButton onClick={togglePause} label={state === "paused" ? "Resume game" : "Pause game"}>
              {state === "paused" ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
            </IconButton>
          )}
          <IconButton onClick={() => setMuted(!muted)} label={muted ? "Turn sound on" : "Turn sound off"} aria-pressed={muted}>
            {muted ? <VolumeX aria-hidden="true" /> : <Volume2 aria-hidden="true" />}
          </IconButton>
        </div>
      </div>

      {configFailed && (
        <p role="alert" className="font-bold">
          Using default game settings.{" "}
          <button className="min-h-11 underline" onClick={() => setAttempt(attempt + 1)}>Retry</button>
        </p>
      )}

      <p className="sr-only" aria-live="polite">{announcement}</p>

      {state === "gameover" && result && <GameOverCard result={result} user={user} onPlayAgain={start} />}
    </div>
  );
}
