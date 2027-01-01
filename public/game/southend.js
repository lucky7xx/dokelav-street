// The south end of the main street, from the 360 view and the satellite picture: the street runs up to a grey two-storey house that stands on the
// right; a lane passes on its left, and the green and white house stands further back on that lane.
import { land } from './kit.js';
export function buildSouthEnd(k, LITE, rng, flowers, part) {
  const kr = k.r, r = rng(521 + part); k.r = rng(531 + part);
  const front = (A, B, fn) => k.at(A[0], A[1], Math.atan2(B[0] - A[0], B[1] - A[1]), () => fn(k.side(1, 0), Math.hypot(B[0] - A[0], B[1] - A[1])));
  if (part === 0) {
    // ---------- grey house at the end; the front looks up the street ----------
    const G = 'concWarm', D = 19.6, y = 3.35, T = 6.4;
    front([-1.7, 104.3], [-10.7, 104.3], (F, L) => {
      F.b('concDark', 0, L, -1.5, .22, -D, .15); F.b('conc', 0, L, .2, .26, -2.6, .2); F.b('concDark', .3, 3, 0, .13, .2, .7);
      // ground floor: open porch, the rooms start behind it
      F.shell(G, 0, L, .2, y, D - 2.6, [[1, 3.2, .25, 2.5], [4.1, 5.2, .25, 2.35], [6.2, 8, 1, 2.4]], 'conc', 'black', -2.6); F.b('rust', 4.12, 5.18, .25, 2.33, -2.75, -2.7); F.win(6.2, 8, 1, 2.4, 'maroon', 1, 'hDark'); F.b('mauve', 1.05, 2.1, .3, 2.45, -2.62, -2.56);
      for (const s of [0, 4.35, L - .3]) F.b(G, s, s + .3, .2, y, -.32, 0); F.b(G, 0, .16, .2, 1.15, -2.6, -.3); F.b(G, L - .16, L, .2, y, -2.6, -.3);
      // band of rings under the balcony
      F.b(G, 0, L, 2.92, y, -.24, -.02); F.b(G, 0, L, 2.42, 2.5, -.22, -.04); for (let s = .42; s < L - .3; s += .31) { F.ring(G, s, 2.71, -.13, .125, .028, 0, 6.283, LITE ? 7 : 12); F.b(G, s + .14, s + .17, 2.5, 2.92, -.16, -.1); }
      // upper floor: solid balcony wall with small upright slots, two wide dark openings behind it
      F.b('conc', -.05, L + .05, y, y + .16, -2.6, .55); F.slots(G, -.02, L + .02, y + .1, y + 1.12, .55, .12, .44, y + .42, y + .84, null, .14); F.b('conc', -.05, L + .05, y + 1.1, y + 1.17, .38, .58); for (const s of [0, L - .13]) F.b(G, s, s + .13, y + .1, y + 1.12, -1.3, .5);
      F.shell(G, 0, L, y, T, D - 1.4, [[1.15, 3.55, y + 1.05, y + 2.45], [5.2, 7.7, y + 1.05, y + 2.45]], 'conc', 'black', -1.4); for (const [a, b] of [[1.15, 3.55], [5.2, 7.7]]) F.b('concDark', (a + b) / 2 - .05, (a + b) / 2 + .05, y + 1.05, y + 2.45, -1.6, -1.45); F.b('concDark', 4.2, 4.3, y, T, -1.42, -1.36);
      // thin roof that reaches out, with a pipe holding its corner
      F.b('conc', -.25, L + 1.3, T, T + .13, -D - .2, .75); k.tube('iron', F.P(L + 1.15, y + .1, .5), F.P(L + 1.15, T, .5), .035, 6); F.b('conc', L, L + 1.2, y, y + .1, -1.4, .55); k.corr('tin', F.P(-.2, T + .3, .7), F.P(L + 1.2, T + .3, .7), F.P(L + 1.2, T + .62, -D), F.P(-.2, T + .62, -D));
      // sacks on the porch
      for (const [s, o, h] of [[3.5, .35, .3], [3.95, .42, .26], [3.7, .3, .62]]) k.ball('white', ...F.P(s, h, -.35 + o * .4), .34, .2, .25, 10, 6);
    });
    // long side along the lane
    front([-1.7, 123.9], [-1.7, 104.3], (F, L) => { for (const s of [3, 7.5, 12]) { F.b('hDark', s, s + 1.2, 1.2, 2.4, 0, .02); F.frame('maroon', s, s + 1.2, 1.2, 2.4, .06, 0, .05); F.b('hDark', s, s + 1.2, y + 1, y + 2.2, 0, .02); F.frame('concDark', s, s + 1.2, y + 1, y + 2.2, .06, 0, .05); F.b('conc', s - .15, s + 1.35, y + 2.3, y + 2.36, 0, .4); } });
  }
  if (part === 1) {
    // ---------- dark mud house with old country tiles: the gable looks up the street, the low eave is on the street ----------
    const z0 = 90.4, z1 = 97.4, x0 = -4.9, xr = -11, x1 = -17, e = 2.25, h = 4.75;
    front([x0, z0], [x1, z0], (F, L) => { const m = -x0 + xr; F.prof; k.prism('mud', [F.P(0, -.6, 0), F.P(L, -.6, 0), F.P(L, e, 0), F.P(6.1, h, 0), F.P(0, e, 0)], [F.P(0, -.6, -7), F.P(L, -.6, -7), F.P(L, e, -7), F.P(6.1, h, -7), F.P(0, e, -7)]);
      F.b('concDark', 0, L, -.6, .5, 0, .06); for (const [s, y0, w, q] of [[2.4, 1.1, 2.3, .55], [5.4, 1.55, 1.6, .35], [3.6, .7, 1.3, .3]]) F.b('oldLime', s, s + w, y0, y0 + q, 0, .012); F.b('black', 5.9, 6.15, 3.55, 3.85, 0, .02); // patches of old lime
    });
    const P = (x, y, z) => [x, y, z]; k.tiles(P(x0 + .95, e - .22, z1 + .3), P(x0 + .95, e - .22, z0 - .35), P(xr, h + .1, z0 - .35), P(xr, h + .1, z1 + .3), 'oldTile'); k.tiles(P(x1 - .6, e - .12, z0 - .35), P(x1 - .6, e - .12, z1 + .3), P(xr, h + .1, z1 + .3), P(xr, h + .1, z0 - .35), 'oldTile'); k.tube('oldTile', [xr, h + .13, z0 - .4], [xr, h + .13, z1 + .35], .12, 7);
    for (let i = 0; i < 6; i++) { const z = z0 + .3 + i * 1.25; k.tube('wood', [x0 + .85, e - .3, z], [x0 - .1, e - .02, z], .035, 5); k.tube('wood', [x0 + .75, e - .34, z], [x0, 1.55, z], .03, 5); }
    front([x0, z0], [x0, z1], (F, L) => { }); front([x0, z1], [x0, z0], (F, L) => { F.b('oldLime', 0, L, 0, e - .1, 0, .03); F.b('wood', 2.6, 3.7, .1, 1.95, .03, .07); F.frame('maroon', 2.5, 3.8, .05, 2.05, .08, .02, .1); F.b('concWarm', 0, L, -.6, .3, 0, 1); F.b('hDark', 5, 5.8, 1, 1.7, .03, .05); });
    k.box('oldLime', -15.6, -9.4, -1, 3, 97.6, 103.2); k.box('conc', -15.9, -9.1, 3, 3.14, 97.4, 103.4);
    k.box('concDark', -4.2, -2.9, -.6, .5, 90.2, 91.6); k.box('concDark', -3.9, -2.7, -.6, .25, 88.2, 90.2);
  }
  if (part === 2) {
    // ---------- green and white house, further back on the left of the lane ----------
    k.group('Far south - green and white house', false, land(2, 112) + .1); const H = 3.25, T = 6.35, W = 'hWhite', M = 'tGreen';
    front([3.5, 108.6], [3.5, 120], (F, L) => { const D = 9.6;
      F.b('conc', -.1, L + .1, -1.5, .22, -D, .9); F.shell('mint', 0, L, .2, H, D - 1.5, [[1, 2.1, .22, 2.4], [2.9, 4.4, 1, 2.35], [5.6, 6.8, .22, 2.4], [7.8, 9.4, 1, 2.35]], 'conc', 'black', -1.5); for (const [a, b] of [[1, 2.1], [5.6, 6.8]]) F.b('maroon', a, b, .22, 2.4, -1.68, -1.62); for (const s of [0, 3.6, 7.4, L - .28]) F.b(W, s, s + .28, .2, H, -.3, 0); F.b('mint', 0, .16, .2, H, -1.5, -.3);
      F.b(W, -.1, L + .1, H, H + .32, -1.6, .75); F.slots(W, -.1, L + .1, H + .3, H + 1.2, .75, .16, .7, H + .52, H + .98, 'tMint', .13); F.b(M, 1.1, 3.1, H + .36, H + 1.22, .76, .775); for (const s of [-.1, L - .03]) F.b(W, s, s + .13, H + .3, H + 1.2, -1.5, .7);
      F.shell(W, 0, L, H, T, D - 1.5, [[1, 2.1, H + .2, H + 2.4], [3, 4.6, H + .9, H + 2.3], [5.8, 6.9, H + .2, H + 2.4], [8, 9.6, H + .9, H + 2.3]], 'conc', 'black', -1.5); for (const s of [0, 3.7, 7.5, L - .26]) F.b(W, s, s + .26, H + 1.2, T, .4, .66);
      F.b(W, -.2, L + .2, T, T + .2, -D, 1.1); F.slots(W, -.2, L + .2, T + .2, T + 1.15, 1.1, .16, .62, T + .45, T + .85, null, .14); for (const s of [-.2, L + .06]) F.b(W, s, s + .14, T + .2, T + 1.15, -D, 1); F.b(W, -.2, L + .2, T + .2, T + 1.15, -D, -D + .14); F.b('conc', 7, 9.8, T + 1.9, T + 2.05, -4.5, 1.5); for (const s of [7.1, 9.55]) for (const o of [-4.3, .8]) F.b(W, s, s + .2, T + .2, T + 1.9, o, o + .2); });
    front([13, 108.6], [3.5, 108.6], (F, L) => { F.b(M, L - 3.4, L, H + .3, T, 0, .015); F.b('oldLime', 0, L, .2, 1.1, 0, .014); for (const s of [2, 6]) { F.b('hDark', s, s + 1.1, 1.1, 2.3, 0, .02); F.frame('maroon', s, s + 1.1, 1.1, 2.3, .06, 0, .05); } F.b('hDark', 2, 3.2, H + 1, H + 2.3, 0, .02); F.frame(W, 2, 3.2, H + 1, H + 2.3, .07, 0, .05); });
    k.group('Far south - cream house at the back', false, land(17, 113)); front([21.4, 110.2], [13.6, 110.2], (F, L) => { F.shell('cream', 0, L, -1.2, 3.3, 8, [[1.2, 2.4, 1, 2.2], [3.6, 4.6, .1, 2.2]], 'conc'); F.win(1.2, 2.4, 1, 2.2); F.door(3.6, 4.6, .1, 2.2); F.b('white', -.1, L + .1, 3.3, 3.9, -8, .1); });
    // ---------- walls, shade cloth and plants ----------
    k.group('Village - walls, south end of the street', true); const wall = (m, a, b, h, th = .12, cap = 'conc') => { const L0 = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L0 / 1.8)); for (let i = 0; i < n; i++) { const f = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], p = f(i / n), q = f((i + 1) / n), L = L0 / n; k.at(p[0], p[1], Math.atan2(q[0] - p[0], q[1] - p[1]), () => { k.box(m, -th, th, -.4, h, -.01, L + .01); if (cap) k.box(cap, -th - .03, th + .03, h, h + .05, -.02, L + .02); }); } };
    wall('concWarm', [-.55, 100.2], [-1.2, 103.3], 1.75, .16); wall('concDark', [-1.2, 103.3], [-3.6, 104.1], 1.55, .1); wall('mud', [3.1, 104.9], [8.6, 105.6], 1.5, .13, null); wall('concWarm', [3.2, 104.9], [3.4, 108.4], 1.3);
    k.group('Village - shade cloth over the lane', false, land(0, 106)); const A = [2.6, 4.0, 110.6], B = [2.6, 4.0, 113.4], C = [-1.75, 3.0, 108.2], E = [-1.75, 3.0, 105]; k.grid('tGreen', 14, 8, (u, v) => { const q = [0, 1, 2].map(i => (A[i] * (1 - u) + E[i] * u) * (1 - v) + (B[i] * (1 - u) + C[i] * u) * v); q[1] -= .42 * Math.sin(Math.PI * u) * (.6 + .4 * Math.sin(Math.PI * v)); return q; });
    // concrete track in the middle of the street
    k.group('Ground, track at the south end', true); k.grid('slab', 6, 60, (u, v) => { const z = 75 + 45 * v + (1 - v) ** 30 * Math.sin(u * 7 + 1) * .7, w = 1.55 + .12 * Math.sin(z * .7), c = .15 + (z > 101 ? (z - 101) * .035 : 0); return [c + (u * 2 - 1) * w, .05 - (u < .01 || u > .99 || v < .001 || v > .999 ? .07 : 0), z]; });
    // plants: dark red bushes, the yellow-green tree, a thin young tree and the big trees behind
    k.group('Village - trees of the south end', true); const bush = (x, z, R, h, m = 'flowerPink') => { k.leaves('leafDark', x, h * .5, z, R, h * .5, R, LITE ? 200 : 520, .1); k.leaves(m, x, h * .62, z, R * .95, h * .42, R * .95, LITE ? 150 : 400, .08); };
    bush(-3.3, 92.4, .75, 1.7); bush(-3.6, 94.3, .7, 1.3, 'flowerRed'); bush(-3.1, 96.2, .8, 1); bush(3.7, 88.3, .7, 1.7); bush(4.1, 90, .6, 1.2); bush(3.3, 91, .5, .9, 'flowerPink'); k.leaves('leafDry', -2.6, .25, 98.3, 1, .3, 1.6, LITE ? 80 : 200, .1);
    k.tree(-2.9, 98.8, 3.6, .9, 'leaf', 420, .14); k.tree(4.3, 103.4, 4, 1.5, 'leaf', 700, .2); k.leaves('leafDry', 4.5, 3, 103.2, 1.2, .7, 1.2, 220, .16); k.tree(3.3, 131.5, 9, 3, 'leafDark', 1500, .24); for (const [x, y, z, R, h] of [[3.6, 2.4, 131, 2.4, 2.2], [-1.6, 4.6, 129, 2.6, 2.2], [2.6, 4.4, 129.4, 2.4, 2.2], [.4, 6.8, 129, 2.7, 1.8], [3.6, 1.6, 127, 1.6, 1.4]]) k.leaves('leafDark', x, y, z, R, h, R, LITE ? 260 : 800, .22); k.tree(-5, 129, 8, 2.8, 'leafDark', 1300, .24); k.tree(-14.5, 109, 7.5, 2.6, 'leafDark', 1200, .24); k.tree(-14, 117, 7, 2.5, 'leaf', 1100, .24); k.tree(9, 125, 6, 2.2, 'leafDark', 900, .22); k.leaves('leafDark', 2.9, .8, 122.8, 1, .9, 1, 260, .13);
    for (let i = 0; i < 26; i++) { const s = r() < .5; k.tuft(s ? -1.9 - r() * 1.2 : 2 + r() * 1.3, -.02, 90 + r() * 12, .16 + r() * .25); }
  }
  k.r = kr;
}
