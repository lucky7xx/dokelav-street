// Real human movement for everybody in the village: node tools/build-motion.mjs
// Recordings: Carnegie Mellon University Motion Capture Database, mocap.cs.cmu.edu (free to use, also in products).
// It turns them to face forward, fits them to our skeleton, cuts one clean loop, and packs all of them in public/game/motion.bin.
import fs from "node:fs";
import path from "node:path";
import { NodeIO } from "@gltf-transform/core";

const ROOT = path.join(import.meta.dirname, ".."), CACHE = path.join(ROOT, "source/cmu-mocap");
fs.mkdirSync(CACHE, { recursive: true });
// name: recording, kind, and for standing: from which second, how many seconds (calm feet and calm hands)
const CLIPS = {
  walk: ["35_01", "gait"], walkWoman: ["07_01", "gait"], walkOld: ["07_04", "gait"], run: ["09_07", "gait"],
  idle: ["40_11", "stand", 0.5, 5], idle2: ["41_11", "stand", 13.5, 5],
};
// ---------- small maths: quaternions as [x, y, z, w] ----------
const mul = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
const inv = (q) => [-q[0], -q[1], -q[2], q[3]], norm = (v) => { const l = Math.hypot(...v) || 1; return v.map((x) => x / l); };
const rot = (q, v) => { const [x, y, z] = mul(mul(q, [...v, 0]), inv(q)); return [x, y, z]; };
const axis = (k, d) => { const a = (d * Math.PI) / 360, q = [0, 0, 0, Math.cos(a)]; q[k] = Math.sin(a); return q; };
const arc = (a, b) => { a = norm(a); b = norm(b); const c = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; return norm([...c, 1 + a[0] * b[0] + a[1] * b[1] + a[2] * b[2]]); };
const slerp = (a, b, t) => { let d = a.reduce((s, v, i) => s + v * b[i], 0); if (d < 0) { b = b.map((v) => -v); d = -d; } if (d > 0.9995) return norm(a.map((v, i) => v + (b[i] - v) * t)); const o = Math.acos(d), s = Math.sin(o); return a.map((v, i) => (v * Math.sin((1 - t) * o) + b[i] * Math.sin(t * o)) / s); };
const sub = (a, b) => a.map((v, i) => v - b[i]), add = (a, b) => a.map((v, i) => v + b[i]), lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

async function bvh(name) {
  const file = path.join(CACHE, name + ".bvh");
  if (!fs.existsSync(file)) { const r = await fetch(`https://raw.githubusercontent.com/una-dinosauria/cmu-mocap/master/data/${name.split("_")[0].padStart(3, "0")}/${name}.bvh`); if (!r.ok) throw new Error(name + " " + r.status); fs.writeFileSync(file, Buffer.from(await r.arrayBuffer())); }
  const text = fs.readFileSync(file, "latin1"), [head, body] = text.split("MOTION"), T = head.split(/\s+/), J = [], stack = []; let cur = null;
  for (let i = 0; i < T.length; i++) { if (T[i] === "ROOT" || T[i] === "JOINT") J.push((cur = { name: T[i + 1], parent: stack.at(-1) ?? null, ch: [] })); else if (T[i] === "End") cur = { end: true }; else if (T[i] === "{") stack.push(cur.end ? cur : cur); else if (T[i] === "}") stack.pop(); else if (T[i] === "OFFSET" && !cur.end) cur.off = [1, 2, 3].map((k) => +T[i + k]); else if (T[i] === "CHANNELS") cur.ch = T.slice(i + 2, i + 2 + +T[i + 1]); }
  const L = body.trim().split(/\r?\n/), rows = L.slice(2).map((l) => l.trim().split(/\s+/).map(Number)).filter((r) => r.length > 10), K = { X: 0, Y: 1, Z: 2 };
  const pose = (row) => { let i = 0; const W = {}, P = {}; for (const j of J) { let q = [0, 0, 0, 1], p = [...j.off]; for (const c of j.ch) { const v = row[i++]; if (c.endsWith("position")) p[K[c[0]]] = v; else q = mul(q, axis(K[c[0]], v)); } if (j.parent) { W[j.name] = mul(W[j.parent.name], q); P[j.name] = add(P[j.parent.name], rot(W[j.parent.name], p)); } else { W[j.name] = q; P[j.name] = p; } } return { W, P }; };
  return { rows, pose, rest: pose(rows[0]) }; // the first frame of every file is a T pose
}

// ---------- our skeleton (all seven people have the same one; only the lengths differ) ----------
const doc = await new NodeIO().read(path.join(ROOT, "street/char/me.glb")), joints = doc.getRoot().listSkins()[0].listJoints(), up = {}, at = {}, local = {};
for (const j of joints) { at[j.getName()] = j.getWorldTranslation(); local[j.getName()] = j.getTranslation(); up[j.getName()] = joints.find((p) => p.listChildren().includes(j))?.getName(); }
const FROM = { Hips: "Hips", Spine: "LowerBack", Spine1: "Spine", Spine2: "Spine1", Neck: "Neck", Head: "Head" }; // ours: theirs
const NEXT = { UpLeg: "Leg", Leg: "Foot", Arm: "ForeArm", ForeArm: "Hand" }; // bones whose direction has to match
for (const s of ["Left", "Right"]) for (const b of ["Shoulder", "Arm", "ForeArm", "Hand", "UpLeg", "Leg", "Foot", "ToeBase"]) FROM[s + b] = s + b;
const BONES = joints.map((j) => j.getName()).filter((n) => FROM[n]).sort((a, b) => { const d = (n) => (up[n] ? 1 + d(up[n]) : 0); return d(a) - d(b); });
// fingers: a relaxed hand, taken from the old standing clip
const still = {}; for (const c of doc.getRoot().listAnimations().find((a) => a.getName() === "idle").listChannels()) { const n = c.getTargetNode().getName(); if (/Hand(Thumb|Index|Middle|Ring|Pinky)/.test(n) && c.getTargetPath() === "rotation") still[n] = c.getSampler().getOutput().getElement(0, []); }

function fit(src, frames) {
  const { rest } = src, A = {};
  for (const n of BONES) { const k = Object.keys(NEXT).find((e) => n === "Left" + e || n === "Right" + e), side = n.startsWith("Left") ? "Left" : "Right"; A[n] = k ? arc(sub(at[side + NEXT[k]], at[n]), sub(rest.P[side + NEXT[k]], rest.P[n])) : [0, 0, 0, 1]; if (n.endsWith("Hand")) A[n] = arc(sub(at[side + "HandMiddle1"], at[n]), sub(rest.P[n], rest.P[side + "ForeArm"])); } // the hand goes on in the line of the forearm
  const legs = at.Hips[1] / (rest.P.Hips[1] - Math.min(rest.P.LeftToeBase[1], rest.P.RightToeBase[1]));
  return frames.map((f) => { const { W, P } = src.pose(src.rows[f]), w = {}; for (const n of BONES) w[n] = mul(mul(W[FROM[n]], inv(rest.W[FROM[n]])), A[n]); return { w, hip: P.Hips.map((v) => v * legs) }; });
}
const turnY = (F, a) => { const q = [0, Math.sin(a / 2), 0, Math.cos(a / 2)]; for (const f of F) { for (const n in f.w) f.w[n] = mul(q, f.w[n]); f.hip = rot(q, f.hip); } };
// where a joint is, with our lengths
const reach = (f, n) => { const P = [n]; while (up[P[0]]) P.unshift(up[P[0]]); let p = [...f.hip]; for (let i = 1; i < P.length; i++) p = add(p, rot(f.w[P[i - 1]], local[P[i]])); return p; };
const faceOf = (q) => { const v = rot(q, [0, 0, 1]); return Math.atan2(v[0], v[2]); };
const low = (f) => Math.min(...["Left", "Right"].flatMap((s) => [reach(f, s + "Foot")[1] - at[s + "Foot"][1], reach(f, s + "ToeBase")[1] - at[s + "ToeBase"][1]]));
const smooth = (a, r, loop) => a.map((_, i) => { let s = 0, w = 0; for (let k = -r; k <= r; k++) { let j = i + k; if (loop) j = (j + a.length) % a.length; else if (j < 0 || j >= a.length) continue; const g = Math.exp((-2 * k * k) / (r * r)); s += a[j] * g; w += g; } return s / w; });
const resample = (F, n, a, b) => Array.from({ length: n }, (_, i) => { const t = a + ((b - a) * i) / n, k = Math.floor(t), u = t - k, x = F[k], y = F[Math.min(F.length - 1, k + 1)]; return { w: Object.fromEntries(Object.keys(x.w).map((m) => [m, slerp(x.w[m], y.w[m], u)])), hip: lerp(x.hip, y.hip, u) }; });
// the end runs into the beginning: the small difference is spread over the whole loop
const close = (F, end) => { const n = F.length, e = {}; for (const b in F[0].w) e[b] = mul(F[0].w[b], inv(end.w[b])); return F.map((f, i) => ({ w: Object.fromEntries(Object.keys(f.w).map((b) => [b, mul(slerp([0, 0, 0, 1], e[b], i / n), f.w[b])])), hip: f.hip })); };

async function gait(name) {
  const src = await bvh(name), F = fit(src, src.rows.map((_, i) => i).slice(1)), go = sub(F.at(-10).hip, F[10].hip); turnY(F, -Math.atan2(go[0], go[2]));
  const ahead = smooth(F.map((f) => reach(f, "LeftFoot")[2] - f.hip[2]), 6), hits = []; for (let i = 8; i < F.length - 8; i++) if (ahead[i] === Math.max(...ahead.slice(i - 8, i + 9)) && ahead[i] > 0.1) hits.push(i); // the left foot is furthest in front: about when the heel comes down
  if (hits.length < 2) throw new Error(name + ": no full step, " + hits); let best = null; for (let i = 0; i + 1 < hits.length; i++) { const a = F[hits[i]], b = F[hits[i + 1]], d = Object.keys(a.w).reduce((s, n) => s + 1 - Math.abs(a.w[n].reduce((t, v, k) => t + v * b.w[n][k], 0)), 0); if (!best || d < best[2]) best = [hits[i], hits[i + 1], d]; }
  const [a, b, d] = best, time = (b - a) / 120, n = Math.round(time * 30), move = sub(F[b].hip, F[a].hip), speed = Math.hypot(move[0], move[2]) / time; let L = close(resample(F, n, a, b), F[b]);
  const y0 = F[a].hip; L = L.map((f, i) => ({ w: f.w, hip: [f.hip[0] - y0[0] - (move[0] * i) / n, f.hip[1] - (move[1] * i) / n, f.hip[2] - y0[2] - (move[2] * i) / n] })); const mid = L.reduce((s, f) => add(s, f.hip), [0, 0, 0]).map((v) => v / n); for (const f of L) { f.hip[0] -= mid[0]; f.hip[2] -= mid[2]; }
  const lows = L.map(low), lift = smooth(lows, 3, true), fly = speed > 2.4; for (const [i, f] of L.entries()) f.hip[1] -= fly ? Math.min(...lows) + 0.004 : lift[i]; // feet on the ground; a runner is in the air for a moment
  return { frames: L, time, speed, loop: d };
}
async function stand(name, from, want) {
  const src = await bvh(name), step = 4, F = fit(src, Array.from({ length: Math.floor((src.rows.length - 1) / step) }, (_, i) => 1 + i * step)), n = want * 30, best = [Math.round(from * 30)];
  let L = F.slice(best[0], best[0] + n); const end = F[best[0] + n], yaw = L.reduce((s, f) => s + faceOf(f.w.Hips), 0) / n; turnY([...L, end], -yaw); L = close(L, end); const dh = sub(L[0].hip, end.hip); L = L.map((f, i) => ({ w: f.w, hip: add(f.hip, dh.map((v) => (v * i) / n)) })); const mid = L.reduce((s, f) => add(s, f.hip), [0, 0, 0]).map((v) => v / n); for (const f of L) { f.hip[0] -= mid[0]; f.hip[2] -= mid[2]; } const lift = smooth(L.map(low), 8, true); L.forEach((f, i) => (f.hip[1] -= lift[i]));
  L = L.filter((_, i) => i % 2 === 0); return { frames: L, time: want, speed: 0, loop: Object.keys(end.w).reduce((t, k) => t + 1 - Math.abs(F[best[0]].w[k].reduce((u, v, m) => u + v * end.w[k][m], 0)), 0) };
}

// people look ahead: the head markers of the recordings sit a little wrong, so the average tilt of the head is taken out
function level(F) { const tilt = F.reduce((s, f) => { const v = rot(f.w.Head, [0, 0, 1]); return s + Math.asin(Math.max(-1, Math.min(1, v[1]))); }, 0) / F.length, a = tilt + 0.05; for (const f of F) for (const [n, k] of [["Neck", 0.45], ["Head", 1]]) { const side = norm(rot(f.w[n], [1, 0, 0])), h = (a * k) / 2; f.w[n] = mul([side[0] * Math.sin(h), side[1] * Math.sin(h), side[2] * Math.sin(h), Math.cos(h)], f.w[n]); } return (tilt * 180) / Math.PI; }

const index = {}, parts = []; let offset = 0;
for (const [name, [rec, kind, from, want]] of Object.entries(CLIPS)) {
  const c = kind === "gait" ? await gait(rec) : await stand(rec, from, want), n = c.frames.length, data = new Int16Array(n * (BONES.length * 4 + 3)); let p = 0; const last = {};
  // our people are a little broader than the actors: shoulders 6 degrees lower, arms 8 degrees away from the body
  for (const f of c.frames) { const z = rot(f.w.Spine2, [0, 0, 1]), by = (n, d) => { const h = (d * Math.PI) / 360; f.w[n] = mul([...z.map((v) => v * Math.sin(h)), Math.cos(h)], f.w[n]); }; for (const [s, k] of [["Left", 1], ["Right", -1]]) { by(s + "Shoulder", -6 * k); for (const b of ["Arm", "ForeArm", "Hand"]) by(s + b, 8 * k); } }
  const tilt = level(c.frames);
  for (const f of c.frames) { for (const b of BONES) { let q = up[b] && f.w[up[b]] ? mul(inv(f.w[up[b]]), f.w[b]) : f.w[b]; if (last[b] && last[b].reduce((s, v, i) => s + v * q[i], 0) < 0) q = q.map((v) => -v); last[b] = q; for (const v of q) data[p++] = Math.round(v * 32767); } for (const v of f.hip) data[p++] = Math.round((v / at.Hips[1]) * 16384); } // the hips in parts of their height, so that it fits tall and short people
  index[name] = { at: offset, n, time: +c.time.toFixed(3), speed: +c.speed.toFixed(3) }; parts.push(Buffer.from(data.buffer)); offset += data.byteLength;
  console.log(name.padEnd(10), rec, `${c.time.toFixed(2)} s, ${n} pictures, ${c.speed.toFixed(2)} m/s, loop gap ${c.loop.toFixed(3)}`, `head was ${tilt.toFixed(0)} degrees up`, `arms ${["Left", "Right"].map((s) => reach(c.frames[0], s + "Hand").map((v) => v.toFixed(2)).join(" ")).join(" | ")}`);
}
fs.writeFileSync(path.join(ROOT, "public/game/motion.bin"), Buffer.concat(parts));
fs.writeFileSync(path.join(ROOT, "public/game/motiondata.js"), `// made by tools/build-motion.mjs from the CMU Motion Capture Database (mocap.cs.cmu.edu)\nexport const BONES = ${JSON.stringify(BONES)};\nexport const CLIPS = ${JSON.stringify(index)};\nexport const HANDS = ${JSON.stringify(Object.fromEntries(Object.entries(still).map(([k, q]) => [k, q.map((v) => +v.toFixed(4))])))};\n`);
console.log("motion.bin", (offset / 1e3).toFixed(0) + " KB");
