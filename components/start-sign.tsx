"use client";

import { motion } from "motion/react";

export function StartSign({ touch, onPlay, onSettings }: { touch: boolean; onPlay: () => void; onSettings: () => void }) {
  return (
    <motion.section
      aria-labelledby="title"
      className="sign-board absolute bottom-[max(1.25rem,env(safe-area-inset-bottom))] left-5 w-[min(27rem,calc(100vw-2.5rem))] origin-bottom-left px-6 py-5 sm:bottom-10 sm:left-10 sm:px-8 sm:py-7 short:bottom-4 short:py-4"
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0, transition: { delay: 0.9, duration: 0.5 } }}
      exit={{ opacity: 0, y: 16, transition: { duration: 0.2 } }}
    >
      <h1 id="title">
        <span lang="gu" className="block font-sign text-6xl leading-[1.15] text-maroon sm:text-7xl short:text-5xl">
          ડોકેલાવ
        </span>
        <span className="block text-xl font-semibold">Dokelav street in 3D</span>
      </h1>
      <p className="mt-2 max-w-[36ch] text-base/6 short:hidden">
        Walk the lanes, ride the horse, ask a buffalo for milk, and play cricket outside the house.
      </p>
      <div className="mt-5 flex short:mt-3 flex-wrap gap-3">
        <button autoFocus className="paint-button paint-button-big" onClick={onPlay}>
          Play
        </button>
        <button className="paint-button paint-button-dark" onClick={onSettings}>
          Settings
        </button>
      </div>
      <p className="mt-4 short:mt-3 text-[0.95rem]/6">
        {touch
          ? "Left thumb walks, right thumb looks around."
          : "Arrow keys or W A S D to walk and turn, mouse to look, Shift to run, Space to jump."}
      </p>
    </motion.section>
  );
}
