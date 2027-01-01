"use client";

import { motion, useReducedMotion } from "motion/react";
import { Toran } from "./toran";

const SWING = { duration: 1.5, ease: [0.6, 0, 0.25, 1] as const };

function Leaf({ side, word, calm }: { side: "left" | "right"; word: string; calm: boolean }) {
  const left = side === "left";
  return (
    <motion.div
      className={`door-leaf ${left ? "origin-left" : "origin-right"}`}
      style={{ transformPerspective: 1800 }}
      initial={false}
      animate={{ rotateY: 0 }}
      exit={calm ? undefined : { rotateY: left ? 92 : -92, transition: SWING }}
    >
      <div className="door-panel grid place-items-center">
        <span lang="gu" className="font-sign text-[clamp(1.75rem,6vw,4rem)] leading-none text-marigold short:hidden">
          {word}
        </span>
      </div>
      <div className="door-panel" />
      <div className="door-panel" />
      <span aria-hidden className={`door-ring ${left ? "right-3 sm:right-5" : "left-3 sm:left-5"}`} />
    </motion.div>
  );
}

export function LoadingDoor({ progress, label, error }: { progress: number; label: string; error: string | null }) {
  const calm = useReducedMotion() ?? false;
  const percent = Math.round(progress * 100);
  return (
    <motion.div
      className="absolute inset-0 flex flex-col overflow-hidden"
      exit={calm ? { opacity: 0, transition: { duration: 0.4 } } : { opacity: 1, transition: { duration: 1.5 } }}
    >
      <motion.div
        className="lintel relative z-10 shrink-0"
        exit={calm ? undefined : { y: "-190%", transition: { ...SWING, delay: 0.25, duration: 1.1 } }}
      >
        <Toran progress={progress} />
      </motion.div>

      <div className="relative flex flex-1">
        <Leaf side="left" word="શુભ" calm={calm} />
        <Leaf side="right" word="લાભ" calm={calm} />

        <motion.div
          className="sign-board absolute top-1/2 left-1/2 w-[min(23rem,84vw)] -translate-x-1/2 -translate-y-1/2 px-6 py-5 text-center"
          exit={{ opacity: 0, transition: { duration: 0.2 } }}
        >
          <p lang="gu" className="font-sign text-5xl leading-tight text-maroon sm:text-6xl">
            ડોકેલાવ
          </p>
          {error === null ? (
            <>
              <p className="mt-1 text-lg font-medium">{label}</p>
              <p
                role="progressbar"
                aria-label="Loading the village"
                aria-valuenow={percent}
                aria-valuemin={0}
                aria-valuemax={100}
                className="text-lg font-semibold tabular-nums"
              >
                {percent}%
              </p>
            </>
          ) : (
            <div role="alert">
              <p className="mt-2 font-medium">The village could not open: {error}</p>
              <button className="paint-button mt-4" onClick={() => window.location.reload()}>
                Try again
              </button>
            </div>
          )}
        </motion.div>
      </div>
    </motion.div>
  );
}
