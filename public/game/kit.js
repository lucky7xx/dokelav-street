import { ZONE_CARDS } from './zone.js';
// Geometry and texture kit. Units are metres. x = east side (+) / west side (-), y = up, z = along the street, south (+).
export function rng(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// ---------- textures: name -> size in metres. Files are tex/NAME.jpg (colour) and tex/NAME_n.jpg (normal map) ----------
export const TEX = { plaster: 3, paint: 3, concrete: 4, dirt: 2.6, field: 4.2, furrow: 2.6, stubble: 2.6, brick: 1.9, cladBrown: 1.4, cladPale: 1.6, cladMono: 1.6, check: .8, groove: 1.6, rust: 3, clay: 2, bark: 1, wood: 1, cloth: 1.1 };
export const CARDS = ['leafA', 'leafB', 'leafDry', 'flowerR', 'flowerP', 'grassT', 'weedT', 'frond', ...ZONE_CARDS];

// ---------- height of the land, metres: flat at the temple, a small rise at the home, then a gentle climb to the last house ----------
const HP = [[-14, 0], [-6, .55], [0, 1.1], [16, 1.65], [24, 2.08], [40, 2.4], [70, 2.8], [122, 3.3]];
const rise = z => { if (z <= HP[0][0]) return 0; const n = HP.length - 1; if (z >= HP[n][0]) return HP[n][1]; let i = 0; while (z > HP[i + 1][0]) i++; const sl = k => (HP[k + 1][1] - HP[k][1]) / (HP[k + 1][0] - HP[k][0]), tan = k => k <= 0 || k >= n ? 0 : 2 / (1 / sl(k - 1) + 1 / sl(k)), [a, p] = HP[i], [b, q] = HP[i + 1], w = b - a, t = (z - a) / w, t2 = t * t, t3 = t2 * t; return p * (2 * t3 - 3 * t2 + 1) + tan(i) * w * (t3 - 2 * t2 + t) + q * (3 * t2 - 2 * t3) + tan(i + 1) * w * (t3 - t2); };
const ease = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// Heights along the hill road come from the real ground heights: the road climbs to the south, then the land falls about 8 m to the farm in the west.
const hill = (x, z) => { const p = -.55 * (x + 14) + .83 * (z - 60); if (p <= 0 || x > -14) return 0; const e = .9806 * x - .196 * z, s = .196 * x + .9806 * z, w = -e - 122 - Math.max(0, s - 90) * .3; // w = metres west of the crest
  return (10.9 * (1 - Math.exp(-p / 42)) * ease(0, 14, p) * ease(-14, -44, x)) * (1 - .74 * ease(3, 50, w)) + 1 * ease(-60, -95, e) * ease(90, 140, s) * (1 - ease(155, 215, s)) * (1 - ease(3, 50, w)) - 1.15 * ease(-121.5, -125, e) * (1 - ease(-146, -154, e)) * ease(89.5, 93, s) * (1 - ease(110, 116, s)); }; // the yard of the blue house lies lower than the road
// around the dairy: the road from the north lies a little lower, the road to the west climbs about 2 m
const north = (x, z) => { const s = .196 * x + .9806 * z; if (s > -92) return 0; const e = .9806 * x - .196 * z, a = ease(-92, -132, s) * ease(-78, -100, e); return a * (-.75 * (1 - ease(-128, -150, e)) * ease(-128, -165, s) + 1.5 * ease(-132, -158, e) + .8 * ease(-184, -202, e)); };
// the back lanes climb faster than the main street (seen from the lane mouth: about 2 m in the first 30 m)
const LN = [[-38, 0], [-34, .55], [-28, 1.1], [-20, 1.7], [-10, 2], [0, 2.2], [20, 2.3], [30, 2.1], [40, .8], [50, 0]];
const lanes = (x, z) => { const s = .196 * x + .9806 * z; if (s <= -38 || s >= 50) return 0; const e = .9806 * x - .196 * z; if (e < -88 || e > -28) return 0; let i = 0; while (s > LN[i + 1][0]) i++; const t = (s - LN[i][0]) / (LN[i + 1][0] - LN[i][0]); return (LN[i][1] + (LN[i + 1][1] - LN[i][1]) * t) * ease(-88, -66, e) * (1 - (s < -14 ? ease(-41, -36.5, e) : ease(-42, -28, e) * ease(-14, -8, s) + (1 - ease(-14, -8, s)) * ease(-41, -36.5, e))); };
// the lake in the south-west: its shore, in metres east and south
export const LAKE = [[-438, 67], [-452, 63], [-475, 66], [-500, 65], [-528, 64], [-538, 46], [-556, 34], [-584, 38], [-602, 62], [-602, 105], [-584, 122], [-559, 135], [-552, 165], [-544, 195], [-532, 215], [-545, 245], [-547, 283], [-500, 290], [-460, 287], [-440, 281], [-413, 262], [-409, 236], [-409, 215], [-409, 178], [-408.5, 140], [-413, 118], [-426, 92]];
// the pond in the south-east
export const POND = [[62, 229], [81, 226], [109, 241], [139, 253], [164, 264], [182, 276], [191, 293], [191, 320], [185, 341], [150, 347], [110, 346], [75, 346], [62, 332], [61, 280]];
export const WATER = 4.98 - .8, LAKES = [[LAKE, WATER, 2.8], [POND, -.72, 2.2]];
// how far you can walk: east and south in metres
export const EDGE = [-598, 312, -438, 474];
const BOX = LAKES.map(([P]) => [0, 1].flatMap(i => [Math.min(...P.map(p => p[i])), Math.max(...P.map(p => p[i]))]));
const lake = (x, z) => { const e = .9806 * x - .196 * z, s = .196 * x + .9806 * z, n = BOX.findIndex(b => e > b[0] && e < b[1] && s > b[2] && s < b[3]); if (n < 0) return 0; const LAKE = LAKES[n][0]; let d = 1e9, c = false; for (let i = 0, j = LAKE.length - 1; i < LAKE.length; j = i++) { const a = LAKE[i], b = LAKE[j], X = b[0] - a[0], Y = b[1] - a[1], u = Math.max(0, Math.min(1, ((e - a[0]) * X + (s - a[1]) * Y) / (X * X + Y * Y))); d = Math.min(d, Math.hypot(e - a[0] - X * u, s - a[1] - Y * u)); if ((a[1] > s) !== (b[1] > s) && e < X * (s - a[1]) / Y + a[0]) c = !c; } return c ? LAKES[n][2] * ease(0, 9, d) : 0; };
export const deep = (x, z) => { const e = .9806 * x - .196 * z, s = .196 * x + .9806 * z, n = BOX.findIndex(b => e > b[0] && e < b[1] && s > b[2] && s < b[3]); return n >= 0 && land(x, z) < LAKES[n][1] - .55; };
export const wet = (x, z) => { const e = .9806 * x - .196 * z, s = .196 * x + .9806 * z, n = BOX.findIndex(b => e > b[0] && e < b[1] && s > b[2] && s < b[3]); return n >= 0 && land(x, z) < LAKES[n][1] + .1; };
export const stay = p => { const e = .9806 * p.x - .196 * p.z, s = .196 * p.x + .9806 * p.z, E = Math.max(EDGE[0], Math.min(EDGE[1], e)), S = Math.max(EDGE[2], Math.min(EDGE[3], s)); if (E !== e || S !== s) { p.x = .9806 * E + .196 * S; p.z = .9806 * S - .196 * E; } };
export const land = (x, z) => -lake(x, z) + rise(z) * (1 - .9 * ease(15, 36, x)) * (1 - .35 * ease(-22, -46, x)) - 2 * ease(-18, -88, x) * (1 - ease(-32, 6, z)) + hill(x, z) + north(x, z) + lanes(x, z); // the west lane goes down 2 m, the hill road climbs to the south-west

// ---------- geometry ----------
// Phones get a lighter build of the same village: the same places and sizes with fewer small pieces.
export const LITE = !!globalThis.LITE;
export class Kit {
  constructor(mats) { this.mats = mats; this.groups = []; this.r = rng(7); this.col = []; this.trees = []; }
  // Everything built inside fn is placed at (x, z) and turned by angle a. Local z runs along (sin a, cos a).
  at(x, z, a, fn) { const o = this.X; this.X = { x, z, c: Math.cos(a), s: Math.sin(a) }; fn(); this.X = o; }
  place(l1, l2, r1, r2, fn) { const a = Math.atan2(l2[0] - l1[0], l2[1] - l1[1]), b = Math.atan2(r2[0] - r1[0], r2[1] - r1[1]), o = this.B; this.B = { l: l1, r: r1, c: Math.cos(b - a), s: Math.sin(b - a) }; fn(); this.B = o; }
  moved(x, z) { const B = this.B; if (!B) return [x, z]; const u = x - B.l[0], v = z - B.l[1]; return [B.r[0] + u * B.c + v * B.s, B.r[1] - u * B.s + v * B.c]; }
  put(p) { const X = this.X; let x = X ? X.x + p[0] * X.c + p[2] * X.s : p[0], z = X ? X.z - p[0] * X.s + p[2] * X.c : p[2]; if (this.B) [x, z] = this.moved(x, z); return [x, p[1] + (this.drape ? land(x, z) : this.lift), z]; }
  turn(n) { const X = this.X, B = this.B, m = X ? [n[0] * X.c + n[2] * X.s, n[1], -n[0] * X.s + n[2] * X.c] : n; return B ? [m[0] * B.c + m[2] * B.s, m[1], -m[0] * B.s + m[2] * B.c] : m; }
  solid(x0, x1, y0, y1, z0, z1) { if (y0 > 9 || y1 < .03 && this.drape) return; const l = this.drape ? 0 : this.lift, B = this.B; let X = this.X; if (B) { const O = X || { x: 0, z: 0, c: 1, s: 0 }, [x, z] = this.moved(O.x, O.z); X = { x, z, c: O.c * B.c - O.s * B.s, s: O.s * B.c + O.c * B.s }; } this.col.push([x0, x1, y0 + l, y1 + l, z0, z1, X, this.drape]); } // for walking into and standing on
  // drape: every point follows the land. Otherwise the whole group is lifted level, and its base goes down into the ground.
  // a finished group is packed into small typed arrays, so that building the village needs less memory
  seal() { const G = this.G; if (G && !G.done) { G.done = 1; for (const m in G.parts) { const p = G.parts[m]; p.p = new Float32Array(p.p); p.n = new Float32Array(p.n); p.u = new Float32Array(p.u); if (p.c) p.c = new Float32Array(p.c); p.i = new Uint32Array(p.i); } } return this.groups; }
  group(name, drape = false, lift = 0) { this.seal(); this.drape = drape; this.lift = lift; this.G = { name, parts: {}, lift }; this.groups.push(this.G); }
  part(m) { if (!this.mats[m]) throw Error('no material ' + m); return this.G.parts[m] ||= { p: [], n: [], u: [], i: [], s: this.mats[m].tex ? TEX[this.mats[m].tex] : 1 }; }
  vert(g, p, n) { const a = Math.abs(n[0]), b = Math.abs(n[1]), c = Math.abs(n[2]); g.p.push(...this.put(p)); g.n.push(...this.turn(n)); if (b > .7) g.u.push(p[0] / g.s, p[2] / g.s); else if (a > c) g.u.push(p[2] / g.s, p[1] / g.s); else g.u.push(p[0] / g.s, p[1] / g.s); }
  poly(m, pts, c) { // flat convex polygon; c = a point inside the solid, to turn the face outwards
    const g = this.part(m), [a, b, d] = pts, u = b.map((x, i) => x - a[i]), v = d.map((x, i) => x - a[i]);
    let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const l = Math.hypot(...n); if (l < 1e-9) return; n = n.map(x => x / l);
    if (c && n[0] * (a[0] - c[0]) + n[1] * (a[1] - c[1]) + n[2] * (a[2] - c[2]) < 0) { pts = [...pts].reverse(); n = n.map(x => -x); }
    const o = g.p.length / 3; for (const p of pts) this.vert(g, p, n); for (let i = 1; i < pts.length - 1; i++) g.i.push(o, o + i, o + i + 1);
  }
  box(m, x0, x1, y0, y1, z0, z1) {
    if (x0 > x1) [x0, x1] = [x1, x0]; if (y0 > y1) [y0, y1] = [y1, y0]; if (z0 > z1) [z0, z1] = [z1, z0]; if (!this.drape && y0 <= .12) y0 -= 1;
    this.solid(x0, x1, y0, y1, z0, z1);
    const c = [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], q = (...p) => this.poly(m, p, c);
    q([x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0]); if (y0 > .02 || this.drape && y0 > 0) q([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]);
    q([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]); q([x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]);
    q([x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [x1, y0, z0]); q([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]);
  }
  prism(m, A, B) { if (!this.drape) { const dn = p => p[1] <= .02 ? [p[0], p[1] - .8, p[2]] : p; A = A.map(dn); B = B.map(dn); } const all = [...A, ...B]; { const lo = i => Math.min(...all.map(p => p[i])), hi = i => Math.max(...all.map(p => p[i])); if (hi(1) - lo(1) > .25) this.solid(lo(0), hi(0), lo(1), hi(1), lo(2), hi(2)); } const c = [0, 1, 2].map(i => all.reduce((s, p) => s + p[i], 0) / all.length); this.poly(m, A, c); this.poly(m, B, c); for (let i = 0; i < A.length; i++) { const j = (i + 1) % A.length; this.poly(m, [A[i], A[j], B[j], B[i]], c); } }
  grid(m, nu, nv, f) { // smooth surface
    const g = this.part(m), o = g.p.length / 3, P = [], e = 1e-3;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const u = i / nu, v = j / nv, p = f(u, v), u0 = Math.max(0, u - e), u1 = Math.min(1, u + e), v0 = Math.max(0, v - e), v1 = Math.min(1, v + e), a = f(u0, v), b = f(u1, v), c = f(u, v0), d = f(u, v1);
      const s = b.map((x, k) => x - a[k]), t = d.map((x, k) => x - c[k]); let n = [s[1] * t[2] - s[2] * t[1], s[2] * t[0] - s[0] * t[2], s[0] * t[1] - s[1] * t[0]]; const l = Math.hypot(...n); n = l > 1e-12 ? n.map(x => x / l) : [0, v > .5 ? 1 : -1, 0]; this.vert(g, p, n);
    }
    const w = nu + 1; for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = o + j * w + i; g.i.push(a, a + 1, a + w, a + 1, a + w + 1, a + w); }
  }
  tube(m, a, b, r, seg = 6, r1 = r) { if (m === 'bark' && r1 < r && r >= .03) { m = 'trunk'; if (r1 >= .04) this.ball(m, ...b, r1 * 1.02, r1 * 1.02, r1 * 1.02, 7, 5); if (r >= .1 && a[1] < .1 && b[1] - a[1] > .8) { if (this.G.name !== 'unused') this.trees.push(this.put(a)); const l = b[1] - a[1], f = h => a.map((v, i) => v + (b[i] - v) * (h - a[1]) / l), H = [[-.15, 2.1], [.1, 1.55], [.36, 1.22], [.85, 1]]; for (let i = 0; i < 3; i++) this.tube(m, f(H[i][0]), f(H[i + 1][0]), r * H[i][1], 9, r * H[i + 1][1]); } } // tapering bark is a tree: rounded joints and a wider foot
    if (LITE) seg = Math.min(seg, r < .05 ? 3 : r < .09 ? 4 : 7); if (!this.drape && Math.abs(a[1]) <= .02 && b[1] - a[1] > .6) a = [a[0], a[1] - .7, a[2]]; if (r >= .035 && Math.abs(b[1] - a[1]) > 1 && Math.hypot(b[0] - a[0], b[2] - a[2]) < .4) this.solid(Math.min(a[0], b[0]) - r, Math.max(a[0], b[0]) + r, Math.min(a[1], b[1]), Math.max(a[1], b[1]), Math.min(a[2], b[2]) - r, Math.max(a[2], b[2]) + r); const d = b.map((x, i) => x - a[i]), l = Math.hypot(...d), t = d.map(x => x / l), h = Math.abs(t[1]) > .9 ? [1, 0, 0] : [0, 1, 0]; let u = [t[1] * h[2] - t[2] * h[1], t[2] * h[0] - t[0] * h[2], t[0] * h[1] - t[1] * h[0]]; const k = Math.hypot(...u); u = u.map(x => x / k); const v = [t[1] * u[2] - t[2] * u[1], t[2] * u[0] - t[0] * u[2], t[0] * u[1] - t[1] * u[0]]; this.grid(m, seg, 1, (p, q) => { const A = p * 2 * Math.PI, R = r + (r1 - r) * q, c = Math.cos(A) * R, s = Math.sin(A) * R; return [0, 1, 2].map(i => a[i] + d[i] * q + u[i] * c + v[i] * s); }); }
  lathe(m, x, y, z, prof, seg = 12) { if (LITE) seg = Math.max(5, Math.ceil(seg * .6)); for (let k = 0; k < prof.length - 1; k++) { const [r0, h0] = prof[k], [r1, h1] = prof[k + 1]; this.grid(m, seg, 1, (u, v) => { const a = -u * 2 * Math.PI, r = r0 + (r1 - r0) * v; return [x + Math.cos(a) * r, y + h0 + (h1 - h0) * v, z + Math.sin(a) * r]; }); } }
  ball(m, x, y, z, rx, ry, rz, a = 10, b = 7) { if (LITE) { a = Math.min(a, 7); b = Math.min(b, 4); } this.grid(m, a, b, (u, v) => { const t = -u * 2 * Math.PI, p = (v - .5) * Math.PI, c = Math.cos(p); return [x + Math.cos(t) * c * rx, y + Math.sin(p) * ry, z + Math.sin(t) * c * rz]; }); }
  wire(a, b, sag, r = .012, n = 10) { let p = a; for (let i = 1; i <= n; i++) { const t = i / n, q = [0, 1, 2].map(k => a[k] + (b[k] - a[k]) * t); q[1] -= sag * 4 * t * (1 - t); this.tube('wire', p, q, r, 3); p = q; } }
  corr(m, a, b, c, d, pitch = .16, amp = .025) { // corrugated sheet: a-b along the waves, a-d down the slope
    const L = Math.hypot(...b.map((x, i) => x - a[i])), n = Math.round(L / pitch * (LITE ? 2 : 4)), at = (u, v) => [0, 1, 2].map(i => (a[i] * (1 - u) + b[i] * u) * (1 - v) + (d[i] * (1 - u) + c[i] * u) * v);
    this.grid(m, n, 1, (u, v) => { const p = at(u, v); p[1] += Math.sin(u * L / pitch * 2 * Math.PI) * amp; return p; });
  }
  tiles(a, b, c, d, m = "clay") { // country clay tiles
    const L = Math.hypot(...b.map((x, i) => x - a[i])), H = Math.hypot(...d.map((x, i) => x - a[i])), big = L > 15, rows = Math.round(H / (LITE ? .62 : big ? .42 : .3)), cols = Math.round(L / (LITE ? .4 : big ? .34 : .2));
    for (let k = 0; k < rows; k++) { const j = this.r() * .03; this.grid(m, cols * (LITE ? 2 : 3), 1, (u, v) => { const t = (k + v * 1.08) / rows, p = [0, 1, 2].map(i => (a[i] * (1 - u) + b[i] * u) * (1 - t) + (d[i] * (1 - u) + c[i] * u) * t); p[1] += Math.abs(Math.sin(u * cols * Math.PI)) * .06 + .05 * (1 - v) * -1 + .05 + j + Math.sin(u * 9 + k) * .015; return p; }); }
  }
  // Twig cards: the base of each picture points to the middle of the crown. Every twig gets its own shade: dark and cool deep inside and below, light and warm outside.
  leaves(m, x, y, z, rx, ry, rz, n, s) {
    if (m === 'leafFar') m = 'leafNeemFar'; if (s <= .5) m = m === 'leafDry' ? 'leafNeemDry' : m === 'leafMango' ? 'leafSprig' : m === 'leaf' || m === 'leafDark' ? y < 2 ? 'leafSprig' : 'leafNeem' : m; // real leaves: neem above, round leaves on bushes
    const g = this.part(m), r = this.r, far = s > .5, S = Math.min(Math.max(.17, s * 2.1) * (far ? 1.05 : s < .105 ? 1.15 : 1.62), .16 + Math.max(rx, rz) * 1.15); n = Math.ceil(n / (far ? 3 : 5.5) * (LITE ? .47 : 1)); const S1 = LITE ? S * 1.28 : S;
    for (let i = 0; i < n; i++) { const a = r() * 6.283, c = r() * 1.75 - .75, q = Math.sqrt(1 - c * c), k = .35 + .6 * Math.sqrt(r()), d = [Math.cos(a) * q, c, Math.sin(a) * q], p = [x + d[0] * rx * k, y + d[1] * ry * k, z + d[2] * rz * k]; let up = [d[0] + (r() - .5) * .9, d[1] * .7 + .55 + (r() - .5) * .5, d[2] + (r() - .5) * .9]; let l = Math.hypot(...up); up = up.map(v => v / l); const A = r() * 6.283, h = [Math.cos(A), (r() - .5) * .7, Math.sin(A)]; let u = [up[1] * h[2] - up[2] * h[1], up[2] * h[0] - up[0] * h[2], up[0] * h[1] - up[1] * h[0]]; l = Math.hypot(...u) || 1; const w = S1 * (.75 + r() * .5); u = u.map(v => v / l * w * .5);
      const e1 = (Math.sin(a * 91.7 + i * 12.9) * 43758.5) % 1, e2 = (Math.sin(A * 57.3 + i * 4.1) * 24634.6) % 1, b = (.4 + .5 * k + .2 * c) * (1 + e1 * .16), wm = e2 * .11 + (k - .6) * .14; this.card(g, p.map((v, e) => v - up[e] * w * .42), u, up.map(v => v * w), [d[0], d[1] * .8 + .35, d[2]], [b * (1 + wm), b, b * (1 - wm * 1.4)]); }
    if (!far && y - ry < .5 && y > .25 && y < 2.6 && m !== 'grass') for (let i = 0; i < 4; i++) { const a = x * 7 + i * 1.7, t = .25 + .12 * i; this.tube('trunk', [x + Math.cos(a) * rx * .08, -.06, z + Math.sin(a) * rz * .08], [x + Math.cos(a) * rx * t, y + ry * (.1 + .1 * i), z + Math.sin(a) * rz * t], .009 + Math.min(.012, rx * .008), 3, .005); } // stems, so that a bush stands on the ground
  }
  card(g, b, u, up, N, C = [1, 1, 1]) { const o = g.p.length / 3, l = Math.hypot(...N), s = g.c ||= []; for (const [e, f] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) { g.p.push(...this.put([b[0] + u[0] * e + up[0] * f, b[1] + u[1] * e + up[1] * f, b[2] + u[2] * e + up[2] * f])); g.n.push(...this.turn([N[0] / l, N[1] / l, N[2] / l])); g.u.push((e + 1) / 2, f); const t = .82 + .24 * f; s.push(C[0] * t, C[1] * t, C[2] * t); } g.i.push(o, o + 1, o + 2, o, o + 2, o + 3); }
  // one tuft in four is a leafy weed instead of grass
  tuft(x, y, z, h) { const id = this.tn = (this.tn || 0) + 1; if (LITE && id % 3) return; const e = Math.abs(Math.sin(x * 12.99 + z * 78.2) * 43758.5) % 1, wd = e < .24, g = this.part(wd ? 'weed' : 'grass'), a = this.r() * 3, q = .78 + e * .4, C = wd ? [q, q, q * .95] : [q * (.72 + e * .42), q, q * (.95 - e * .2)]; const n = LITE || wd ? 2 : 4; for (let i = 0; i < 2; i++) { const A = a + i * 1.5, H = h * (wd ? 1.05 : 1.3) * (LITE ? 1.2 : 1), w = H * (wd ? .5 : .52); this.card(g, [x, y - .015, z], [Math.cos(A) * w, 0, Math.sin(A) * w], [(this.r() - .5) * h * .3, H, (this.r() - .5) * h * .3], [0, 1, 0], C); } for (let i = 2; i < n; i++) { const A = a + i * 2.1, H = h * (.6 + .3 * e), w = H * .6, R = h * (.35 + .4 * e); this.card(g, [x + Math.cos(A) * R, y - .015, z + Math.sin(A) * R], [Math.sin(A) * w, 0, -Math.cos(A) * w], [Math.cos(A) * H * .25, H, Math.sin(A) * H * .25], [0, 1, 0], C.map(v => v * .92)); } }
  // coconut leaf: hangs in a bow, with the picture of the real leaflets on it
  frond(p, a, L, w, rise, fall, C = [1, 1, 1]) { const g = this.part('frond'), s = g.c ||= [], o = g.p.length / 3, n = LITE ? 4 : 7, sx = -Math.sin(a), sz = Math.cos(a); for (let j = 0; j <= n; j++) { const t = j / n, R = L * t * (1 - .12 * t), y = rise * Math.sin(t * 1.6) - fall * t * t, b = [p[0] + Math.cos(a) * R, p[1] + y, p[2] + Math.sin(a) * R]; for (const e of [-1, 0, 1]) { const f = w * .5 * Math.abs(e); g.p.push(...this.put([b[0] + sx * e * w * .5, b[1] - f * .55, b[2] + sz * e * w * .5])); g.n.push(...this.turn([sx * e * .45, .85, sz * e * .45])); g.u.push((e + 1) / 2, t); s.push(...C.map(v => v * (.75 + .35 * t))); } } for (let j = 0; j < n; j++) for (let i = 0; i < 2; i++) { const q = o + j * 3 + i; g.i.push(q, q + 1, q + 3, q + 1, q + 4, q + 3); } }
  tree(x, z, h, r, m = 'leaf', n = 700, s = .2) { const t = h - r * 1.1; this.tube('bark', [x, 0, z], [x + .15, t, z + .1], .13 * h / 5, 7, .07 * h / 5); for (let i = 0; i < 5; i++) { const a = i * 1.26 + x; this.tube('bark', [x + .15, t * .85, z + .1], [x + Math.cos(a) * r * .6, t + r * .5, z + Math.sin(a) * r * .6], .05, 4, .02); this.leaves(m, x + Math.cos(a) * r * .45, t + r * (.35 + .16 * i), z + Math.sin(a) * r * .45, r * .62, r * .5, r * .62, n / 5 | 0, s); } }
  side(sd, T) { return new Side(this, sd, T); }
}

// A facade frame. s = metres along the street, y = height, o = metres out from the facade towards the road (negative = inside).
class Side {
  constructor(k, sd, T) { Object.assign(this, { k, sd, T }); }
  P(s, y, o) { return [this.sd * (this.T - o), y, s]; }
  b(m, s0, s1, y0, y1, o0, o1) { this.k.box(m, this.sd * (this.T - o0), this.sd * (this.T - o1), y0, y1, s0, s1); }
  face(m, o0, o1, pts) { this.k.prism(m, pts.map(p => this.P(p[0], p[1], o0)), pts.map(p => this.P(p[0], p[1], o1))); }
  prof(m, s0, s1, pts) { this.k.prism(m, pts.map(p => this.P(s0, p[1], p[0])), pts.map(p => this.P(s1, p[1], p[0]))); }
  wall(m, s0, s1, y0, y1, o0, o1, holes = []) {
    const Y = [...new Set([y0, y1, ...holes.flatMap(h => [h[2], h[3]])])].filter(y => y >= y0 && y <= y1).sort((a, b) => a - b);
    for (let j = 0; j < Y.length - 1; j++) { const mid = (Y[j] + Y[j + 1]) / 2, hs = holes.filter(h => h[2] < mid && h[3] > mid).sort((a, b) => a[0] - b[0]); let s = s0; for (const h of hs) { if (h[0] > s + .001) this.b(m, s, h[0], Y[j], Y[j + 1], o0, o1); s = Math.max(s, h[1]); } if (s < s1 - .001) this.b(m, s, s1, Y[j], Y[j + 1], o0, o1); }
  }
  shell(m, s0, s1, y0, y1, dep, holes = [], roof = 'conc', room = 'room', o = 0) {
    this.wall(m, s0, s1, y0, y1, o - .22, o, holes); this.b(m, s0, s0 + .22, y0, y1, o - dep, o - .22); this.b(m, s1 - .22, s1, y0, y1, o - dep, o - .22); this.b(m, s0, s1, y0, y1, o - dep - .2, o - dep);
    this.b(roof, s0, s1, y1, y1 + .14, o - dep - .2, o); if (holes.length) this.b(room, s0 + .22, s1 - .22, y0, y1, o - 3.2, o - 3.1);
  }
  frame(m, s0, s1, y0, y1, w = .07, o0 = -.16, o1 = .03) { this.b(m, s0, s0 + w, y0, y1, o0, o1); this.b(m, s1 - w, s1, y0, y1, o0, o1); this.b(m, s0, s1, y1 - w, y1, o0, o1); this.b(m, s0, s1, y0, y0 + w, o0, o1); }
  grille(m, s0, s1, y0, y1, o, ps = .13, py = .3, t = .012) { if (LITE) { ps *= 1.7; py *= 1.6; t *= 1.25; } const n = Math.max(1, Math.round((s1 - s0) / ps)), q = Math.max(1, Math.round((y1 - y0) / py)); for (let i = 0; i <= n; i++) { const s = s0 + (s1 - s0) * i / n; this.b(m, s - t, s + t, y0, y1, o - t, o + t); } for (let i = 0; i <= q; i++) { const y = y0 + (y1 - y0) * i / q; this.b(m, s0, s1, y - t, y + t, o - t, o + t); } }
  lattice(m, s0, s1, y0, y1, o, p = .2, r = .01) { if (LITE) { p *= 1.7; r *= 1.3; } const h = y1 - y0; for (let s = s0 - h; s < s1; s += p) for (const d of [1, -1]) { let a = s, b = s + h, ya = d > 0 ? y0 : y1, yb = d > 0 ? y1 : y0; if (a < s0) { ya += d * (s0 - a); a = s0; } if (b > s1) { yb -= d * (b - s1); b = s1; } if (b - a > .02) this.k.tube(m, this.P(a, ya, o), this.P(b, yb, o), r, 3); } }
  win(s0, s1, y0, y1, fr = 'maroon', bars = 1, pane = 'glassDark') { this.frame(fr, s0, s1, y0, y1); this.b(pane, s0, s1, y0, y1, -.17, -.15); const n = Math.max(2, Math.round((s1 - s0) / .55)); for (let i = 1; i < n; i++) { const s = s0 + (s1 - s0) * i / n; this.b(fr, s - .025, s + .025, y0, y1, -.15, -.02); } if (bars) this.grille('iron', s0 + .05, s1 - .05, y0 + .05, y1 - .05, -.04, .14, .45, .008); this.b(fr, s0 - .08, s1 + .08, y0 - .07, y0, -.02, .08); }
  door(s0, s1, y0, y1, m = 'wood', fr = 'maroon', n = 2, panel) { this.frame(fr, s0, s1, y0, y1, .08); const w = (s1 - s0 - .16) / n; for (let i = 0; i < n; i++) { const a = s0 + .08 + i * w, b = a + w - .015; this.b(m, a, b, y0 + .05, y1 - .08, -.13, -.08); const mid = y0 + (y1 - y0) * .42; this.b(panel || m, a + .08, b - .08, mid + .08, y1 - .2, -.08, -.055); this.b(m, a + .08, b - .08, y0 + .2, mid - .06, -.08, -.055); } this.b('steel', (s0 + s1) / 2 - .1, (s0 + s1) / 2 + .1, y0 + 1.05, y0 + 1.09, -.055, -.03); }
  rail(m, s0, s1, y0, y1, o, n = 4, gap = 1.1, r = .02) { const c = Math.max(1, Math.round((s1 - s0) / gap)); for (let i = 0; i <= c; i++) { const s = s0 + (s1 - s0) * i / c; this.k.tube(m, this.P(s, y0, o), this.P(s, y1, o), r * 1.2, 5); } for (let i = 1; i <= n; i++) { const y = y0 + (y1 - y0) * i / n; this.k.tube(m, this.P(s0, y, o), this.P(s1, y, o), i === n ? r * 1.4 : r, 5); } }
  slots(m, s0, s1, y0, y1, o, w, pitch, a, b, trim, th = .14) { const n = Math.floor((s1 - s0 - .1) / pitch), pad = (s1 - s0 - n * pitch) / 2, H = []; for (let i = 0; i < n; i++) { const c = s0 + pad + (i + .5) * pitch; H.push([c - w / 2, c + w / 2, a, b]); if (trim) this.frame(trim, c - w / 2 - .035, c + w / 2 + .035, a - .035, b + .035, .045, o - .02, o + .03); } this.wall(m, s0, s1, y0, y1, o - th, o, H); }
  steps(m, s0, s1, top, n, run, o = 0) { for (let i = 0; i < n; i++) this.b(m, s0, s1, 0, top * (n - i) / n, o, o + run * (i + 1)); }
  disc(m, s, y, o, r, a0 = 0, a1 = 2 * Math.PI, th = .05, n = 14) { const p = []; for (let i = 0; i <= n - (a1 - a0 > 6.2 ? 1 : 0); i++) { const a = a0 + (a1 - a0) * i / n; p.push([s + Math.cos(a) * r, y + Math.sin(a) * r]); } this.face(m, o, o + th, p); }
  ring(m, s, y, o, r, t = .015, a0 = 0, a1 = 6.283, n = 12) { for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n; this.k.tube(m, this.P(s + Math.cos(a) * r, y + Math.sin(a) * r, o), this.P(s + Math.cos(b) * r, y + Math.sin(b) * r, o), t, 3); } }
  flower(m, s, y, o, r, th = .025) { for (let i = 0; i < 4; i++) this.disc(m, s + Math.cos(i * Math.PI / 2) * r * .5, y + Math.sin(i * Math.PI / 2) * r * .5, o, r * .5, 0, 6.283, th, 8); }
  baluster(m, s0, s1, y0, y1, o, p = .22, r = .07) { const n = Math.max(1, Math.round((s1 - s0) / p)), h = y1 - y0; for (let i = 0; i < n; i++) { const [x, , z] = this.P(s0 + (i + .5) * (s1 - s0) / n, 0, o); this.k.lathe(m, x, y0, z, [[r, 0], [r * .5, h * .15], [r, h * .35], [r * .45, h * .6], [r * .9, h * .8], [r, h]], 6); } }
  meter(s, y) { this.b('cream', s, s + .22, y, y + .32, 0, .12); this.b('glassDark', s + .05, s + .17, y + .16, y + .27, .12, .125); }
  dish(s, y, o, m = 'pale') { const p = this.P(s, y, o); this.k.tube('steel', this.P(s, y - .7, o - .1), p, .025, 5); this.k.grid(m, 14, 4, (u, v) => { const a = u * 6.283, r = v * .42, d = v * v * .1; return [p[0] - this.sd * (d + .05) - Math.sin(a) * r * .25, p[1] + Math.sin(a) * r * .85 + d * .6, p[2] + Math.cos(a) * r + d]; }); this.k.tube('steel', p, [p[0] - this.sd * .4, p[1] + .1, p[2] + .1], .012, 4); }
}
