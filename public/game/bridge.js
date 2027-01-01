// Talks to the React page around the game with postMessage, same origin only.
// The message types are written down in lib/game-bridge.ts: keep the two files in step.
// Opened directly (/game/index.html), the game keeps its own start screen and nothing is sent.
export const EMBED = !!self.EMBED;
const TAG = 'dokelav', early = []; let last = null, ready = null, handlers = null;
const post = m => { if (EMBED) parent.postMessage({ tag: TAG, ...m }, location.origin); };

export const app = {
  calm: false, // the person asked their device for less motion
  progress(value, label) { post(last = { type: 'progress', value: Math.min(1, value), label }); },
  ready(info) { post(ready = { type: 'ready', ...info }); },
  send(type, data) { if (ready && type === 'state') ready.state = data.state; post({ type, ...data }); },
  listen(h) { handlers = h; for (const m of early.splice(0)) run(m); },
};
const run = m => { if (Object.hasOwn(handlers, m.type)) handlers[m.type](m); };
if (EMBED) addEventListener('message', e => {
  const m = e.data; if (e.origin !== location.origin || e.source !== parent || !m || m.tag !== TAG || typeof m.type !== 'string') return;
  if (m.type === 'hello') { app.calm = m.calm === true; if (ready) post(ready); else if (last) post(last); return; } // the page may wake up after the game has already started to load
  if (handlers) run(m); else early.push(m);
});
