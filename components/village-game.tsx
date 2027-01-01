"use client";

import { AnimatePresence, motion, MotionConfig, useReducedMotion } from "motion/react";
import { useGame } from "./use-game";
import { LoadingDoor } from "./loading-door";
import { MenuBoard } from "./menu-board";
import { StartSign } from "./start-sign";

export function VillageGame() {
  const calm = useReducedMotion() ?? false;
  const { frame, model, dispatch, send } = useGame(calm);
  const { phase, menu, info, state } = model;

  const play = () => {
    dispatch({ type: "fly" });
    send({ type: "start", intro: !calm });
    if (calm) frame.current?.contentWindow?.focus();
  };

  return (
    <MotionConfig reducedMotion="user">
      <main className="fixed inset-0 h-dvh overflow-hidden bg-soot">
        <iframe
          ref={frame}
          src={process.env.NEXT_PUBLIC_GAME}
          title="Dokelav street in 3D"
          className="block h-full w-full border-0"
          allow="fullscreen; autoplay"
          inert={phase !== "playing" || menu}
        />

        <AnimatePresence>
          {phase === "start" && info && !menu && (
            <StartSign
              key="sign"
              touch={info.touch}
              onPlay={play}
              onSettings={() => dispatch({ type: "setMenu", open: true })}
            />
          )}

          {phase === "intro" && !calm && (
            <motion.button
              key="skip"
              autoFocus
              className="paint-button paint-button-dark absolute right-[max(1rem,env(safe-area-inset-right))] bottom-[max(1.25rem,env(safe-area-inset-bottom))]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { delay: 0.5 } }}
              exit={{ opacity: 0 }}
              onClick={() => send({ type: "skipIntro" })}
              onKeyDown={(e) => {
                if (e.key === "Escape") send({ type: "skipIntro" });
              }}
            >
              Skip
            </motion.button>
          )}

          {phase === "playing" && !menu && (
            <motion.button
              key="menu"
              className="paint-button paint-button-dark absolute top-3.5 right-3.5"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.1 } }}
              onClick={() => dispatch({ type: "setMenu", open: true })}
            >
              Menu
            </motion.button>
          )}

          {menu && info && state && (
            <MenuBoard
              key="board"
              info={info}
              state={state}
              inGame={phase === "playing"}
              send={send}
              onClose={() => dispatch({ type: "setMenu", open: false })}
            />
          )}

          {(phase === "loading" || phase === "error") && (
            <LoadingDoor
              key="door"
              progress={model.progress}
              label={model.label}
              error={phase === "error" ? model.error : null}
            />
          )}
        </AnimatePresence>
      </main>
    </MotionConfig>
  );
}
