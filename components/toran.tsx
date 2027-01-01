"use client";

import { motion } from "motion/react";

const COUNT = 13;

/** Asopalav leaves and marigolds over the door. One more hangs up as each part of the village arrives. */
export function Toran({ progress }: { progress: number }) {
  return (
    <div aria-hidden className="absolute inset-x-0 top-full flex h-0 justify-around px-1">
      {Array.from({ length: COUNT }, (_, i) => {
        const up = progress >= ((i + 1) / COUNT) * 0.9;
        return (
          <svg
            key={i}
            viewBox="0 0 40 92"
            className={`h-[clamp(3.6rem,11vh,6.5rem)] overflow-visible ${i % 2 ? "max-sm:hidden" : ""}`}
          >
            <circle cx="20" cy="2" r="2.5" className="fill-lime" />
            <motion.g
              style={{ originX: 0.5, originY: 0 }}
              initial={false}
              animate={up ? { opacity: 1, scaleY: 1, rotate: [i % 2 ? 14 : -14, 0] } : { opacity: 0, scaleY: 0.3, rotate: 0 }}
              transition={{ duration: 0.5, rotate: { type: "spring", stiffness: 90, damping: 5 } }}
            >
              <path d="M20 8C31 24 33 44 20 90 7 44 9 24 20 8Z" className={i % 2 ? "fill-leaf-dark" : "fill-leaf"} />
              <path d="M20 14V82" className="stroke-lime/50" strokeWidth="1.2" fill="none" />
              <circle cx="20" cy="9" r="9" className="fill-marigold" />
              <circle cx="20" cy="9" r="5" className="fill-saffron" />
            </motion.g>
          </svg>
        );
      })}
    </div>
  );
}
