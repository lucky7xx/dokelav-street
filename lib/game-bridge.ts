// Messages between this page and the game in the iframe, same origin only.
// The game's side is public/game/bridge.js and the end of public/game/game.js.

export type Quality = "fast" | "smooth" | "high";
export type View = "behind" | "eyes";

export type GameState = {
  hours: number;
  sound: boolean;
  quality: Quality;
  view: View;
  paused: boolean;
};

export type GameInfo = { touch: boolean; phone: boolean; qualities: Quality[] };

/** Page to game */
export type Command =
  | { type: "hello"; calm: boolean }
  | { type: "start"; intro: boolean }
  | { type: "skipIntro" }
  | { type: "pause" }
  | { type: "resume" }
  | { type: "time"; hours: number }
  | { type: "sound"; on: boolean }
  | { type: "quality"; level: Quality }
  | { type: "view"; mode: View };

/** Game to page */
export type GameEvent =
  | { type: "progress"; value: number; label: string }
  | ({ type: "ready"; state: GameState } & GameInfo)
  | { type: "started" }
  | { type: "menu" }
  | { type: "state"; state: GameState }
  | { type: "error"; message: string };

const TAG = "dokelav";
const EVENTS: Record<GameEvent["type"], true> = {
  progress: true,
  ready: true,
  started: true,
  menu: true,
  state: true,
  error: true,
};

export function sendToGame(frame: HTMLIFrameElement | null, command: Command) {
  frame?.contentWindow?.postMessage(
    { tag: TAG, ...command },
    window.location.origin,
  );
}

/** The message as a game event, or null when it is not from our own iframe. */
export function readGameEvent(
  e: MessageEvent,
  frame: HTMLIFrameElement | null,
): GameEvent | null {
  if (e.origin !== window.location.origin) return null;
  if (!frame || e.source !== frame.contentWindow) return null;
  const m: unknown = e.data;
  if (typeof m !== "object" || m === null) return null;
  const { tag, type } = m as { tag?: unknown; type?: unknown };
  if (tag !== TAG || typeof type !== "string" || !Object.hasOwn(EVENTS, type))
    return null;
  return m as GameEvent;
}
