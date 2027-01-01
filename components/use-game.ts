"use client";

import { useCallback, useEffect, useReducer, useRef } from "react";
import {
  readGameEvent,
  sendToGame,
  type Command,
  type GameEvent,
  type GameInfo,
  type GameState,
} from "@/lib/game-bridge";

export type Phase = "loading" | "start" | "intro" | "playing" | "error";

type Model = {
  phase: Phase;
  menu: boolean;
  progress: number;
  label: string;
  error: string;
  info: GameInfo | null;
  state: GameState | null;
};

type Action = GameEvent | { type: "fly" } | { type: "setMenu"; open: boolean };

const initial: Model = {
  phase: "loading",
  menu: false,
  progress: 0,
  label: "Opening the village",
  error: "",
  info: null,
  state: null,
};

function reduce(m: Model, a: Action): Model {
  switch (a.type) {
    case "progress":
      return m.phase === "loading"
        ? { ...m, progress: Math.max(m.progress, a.value), label: a.label }
        : m;
    case "ready":
      return m.phase === "loading"
        ? {
            ...m,
            phase: "start",
            progress: 1,
            info: { touch: a.touch, phone: a.phone, qualities: a.qualities },
            state: a.state,
          }
        : m;
    case "fly":
      return m.phase === "start" ? { ...m, phase: "intro" } : m;
    case "started":
      return { ...m, phase: "playing" };
    case "menu":
      return m.phase === "playing" ? { ...m, menu: true } : m;
    case "setMenu":
      return { ...m, menu: a.open };
    case "state":
      return { ...m, state: a.state };
    case "error":
      return m.phase === "loading"
        ? { ...m, phase: "error", error: a.message }
        : m;
  }
}

export function useGame(calm: boolean) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [model, dispatch] = useReducer(reduce, initial);
  const send = useCallback((c: Command) => sendToGame(frame.current, c), []);

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      const event = readGameEvent(e, frame.current);
      if (event) dispatch(event);
    };
    window.addEventListener("message", onMessage);
    send({ type: "hello", calm });
    return () => window.removeEventListener("message", onMessage);
  }, [calm, send]);

  // The world stands still while the menu is open over the game.
  const pausing = model.menu && model.phase === "playing";
  useEffect(() => {
    if (!pausing) return;
    const game = frame.current?.contentWindow;
    send({ type: "pause" });
    return () => {
      game?.focus();
      send({ type: "resume" });
    };
  }, [pausing, send]);

  return { frame, model, dispatch, send };
}
