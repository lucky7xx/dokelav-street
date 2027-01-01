"use client";

import { motion } from "motion/react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { Command, GameInfo, GameState, Quality, View } from "@/lib/game-bridge";

const QUALITY: Record<Quality, string> = { fast: "Fast", smooth: "Smooth", high: "High" };
const VIEW: Record<View, string> = { behind: "Behind you", eyes: "Your eyes" };

const KEYS: [string, string][] = [
  ["Arrows, W A S D", "Walk and turn"],
  ["Mouse", "Look around"],
  ["Shift", "Run"],
  ["Space", "Jump"],
  ["E", "Ride, talk, ask for milk"],
  ["F", "Punch"],
  ["C", "Cricket, when offered"],
  ["V", "Change view"],
  ["M", "Sound"],
  ["Esc", "Free the mouse, then menu"],
];
const TOUCHES: [string, string][] = [
  ["Left thumb", "Walk; push far to run"],
  ["Right thumb", "Look around"],
  ["Two fingers", "Zoom"],
  ["Tap the map", "Go to another place"],
];

function clock(hours: number) {
  const h = Math.floor(hours);
  const m = Math.round((hours - h) * 60);
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`;
}

function Choice<T extends string>({
  label,
  name,
  options,
  value,
  onChange,
}: {
  label: string;
  name: string;
  options: [T, string][];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <fieldset>
      <legend className="font-semibold">{label}</legend>
      <div className="mt-1.5 flex border-2 border-maroon">
        {options.map(([v, text]) => (
          <label
            key={v}
            className="grid min-h-11 flex-1 cursor-pointer place-items-center px-2 text-center font-medium has-checked:bg-maroon has-checked:text-lime has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-teal"
          >
            <input type="radio" name={name} className="sr-only" checked={v === value} onChange={() => onChange(v)} />
            {text}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

const onFullscreen = (f: () => void) => {
  document.addEventListener("fullscreenchange", f);
  return () => document.removeEventListener("fullscreenchange", f);
};

export function MenuBoard({
  info,
  state,
  inGame,
  send,
  onClose,
}: {
  info: GameInfo;
  state: GameState;
  inGame: boolean;
  send: (c: Command) => void;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [hours, setHours] = useState(state.hours);
  const full = useSyncExternalStore(onFullscreen, () => !!document.fullscreenElement, () => false);

  useEffect(() => {
    const d = dialog.current;
    d?.showModal();
    return () => d?.close();
  }, []);

  return (
    <motion.dialog
      ref={dialog}
      aria-labelledby="menu-title"
      className="sign-board m-auto max-h-[calc(100dvh-1.5rem)] w-[min(26rem,calc(100vw-1.5rem))] overflow-y-auto overscroll-contain px-6 py-5 backdrop:bg-soot/45 sm:mr-10"
      initial={{ opacity: 0, y: -18 }}
      animate={{ opacity: 1, y: 0, transition: { duration: 0.25 } }}
      exit={{ opacity: 0, transition: { duration: 0.12 } }}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      <h2 id="menu-title" className="font-sign text-4xl text-maroon">
        {inGame ? "Paused" : "Settings"}
      </h2>

      <button autoFocus className="paint-button paint-button-big mt-3 w-full" onClick={onClose}>
        {inGame ? "Continue" : "Done"}
      </button>

      <div className="mt-5 space-y-4">
        <div>
          <label htmlFor="hours" className="flex justify-between font-semibold">
            Time of day <output className="tabular-nums">{clock(hours)}</output>
          </label>
          <input
            id="hours"
            type="range"
            min={6.5}
            max={18.5}
            step={0.25}
            value={hours}
            aria-valuetext={clock(hours)}
            className="sun-slider"
            onChange={(e) => {
              const h = Number(e.target.value);
              setHours(h);
              send({ type: "time", hours: h });
            }}
          />
        </div>

        <Choice
          label="Graphics"
          name="quality"
          options={info.qualities.map((q) => [q, QUALITY[q]] as [Quality, string])}
          value={state.quality}
          onChange={(level) => send({ type: "quality", level })}
        />
        <Choice
          label="View"
          name="view"
          options={Object.entries(VIEW) as [View, string][]}
          value={state.view}
          onChange={(mode) => send({ type: "view", mode })}
        />
        <Choice
          label="Sound"
          name="sound"
          options={[
            ["on", "On"],
            ["off", "Off"],
          ]}
          value={state.sound ? "on" : "off"}
          onChange={(v) => send({ type: "sound", on: v === "on" })}
        />

        {typeof document !== "undefined" && document.fullscreenEnabled && (
          <button
            className="paint-button paint-button-dark w-full"
            onClick={() => {
              const change = full ? document.exitFullscreen() : document.documentElement.requestFullscreen();
              change.catch(() => {});
            }}
          >
            {full ? "Leave full screen" : "Full screen"}
          </button>
        )}
      </div>

      <h3 className="mt-5 font-semibold">Controls</h3>
      <dl className="mt-1 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-[0.95rem]">
        {(info.touch ? TOUCHES : KEYS).map(([k, what]) => (
          <div key={k} className="contents">
            <dt className="font-semibold whitespace-nowrap text-maroon">{k}</dt>
            <dd>{what}</dd>
          </div>
        ))}
      </dl>
    </motion.dialog>
  );
}
