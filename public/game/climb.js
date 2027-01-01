// The lane beside the lime green house and the climb behind it, from the 360 view: the dark wall along the house, the low green wall that closes it
// in front, and the rough stone wall with bushes on the left side all the way up the hill.
export function buildClimb(k, LITE, rng) {
  const r = rng(411), kr = k.r; k.r = rng(412);
  const pts = (Q, step) => { const o = []; for (let i = 0; i < Q.length - 1; i++) { const [a, b] = [Q[i], Q[i + 1]], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / step)); for (let j = 0; j < n; j++) o.push([a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n]); } o.push(Q[Q.length - 1]); return o; };
  const round = Q => { for (let n = 0; n < 2; n++) { const o = [Q[0]]; for (let i = 0; i < Q.length - 1; i++) { const [a, b] = [Q[i], Q[i + 1]], f = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; o.push(f(.25), f(.75)); } o.push(Q[Q.length - 1]); Q = o; } return Q; };
  // each piece in its own frame: s runs along the wall, t across it, positive t = left when you walk along it
  const run = (Q, fn) => { for (let i = 0; i < Q.length - 1; i++) { const [a, b] = [Q[i], Q[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]); k.at(a[0], a[1], Math.atan2(b[0] - a[0], b[1] - a[1]), () => fn(L, i)); } };
  // ---------- along the green house ----------
  k.group('Village - walls, lane beside the green house', true);
  run(pts([[-4.35, 75.3], [-16.8, 75.3]], 2), (L, i) => { k.box('concDark', -.11, .11, -.3, 1.32, -.01, L + .01); k.box('concWarm', -.13, .13, 1.32, 1.37, -.01, L + .01); if (!i) k.box('lime', -.13, .13, -.3, 1.4, -.09, .02); });
  run(pts([[-16.8, 75.3], [-21, 74.8], [-26.6, 74.05]], 2), L => { k.box('concDark', -.11, .11, -.4, 1.05, -.02, L + .02); k.box('concWarm', -.13, .13, 1.05, 1.1, -.02, L + .02); });
  k.box('lime', -4.46, -4.24, -.3, .5, 73.95, 75.25); k.box('concWarm', -4.48, -4.22, .5, .55, 73.95, 75.25); k.box('lime', -5.5, -4.4, -.3, .5, 73.95, 74.17); k.box('concWarm', -5.5, -4.38, .5, .55, 73.93, 74.19);
  // ---------- stone wall on the left of the climb ----------
  k.group('Village - walls, stone wall of the climb', true);
  const Q = round([[-17.6, 79.75], [-23, 79.35], [-30, 79.6], [-36, 80.1], [-40.4, 81.2], [-42, 85], [-43.1, 89.4], [-47.9, 97.6], [-55.6, 101.4]]), M = ['concWarm', 'mud', 'concDark', 'concWarm', 'sGravel', 'mud', 'dirt'], step = LITE ? 1.5 : .95;
  let far = 0; run(pts(Q, step), (L, i) => { const h = .92 + .1 * Math.sin(i * 1.3) + .06 * Math.sin(i * 2.9); // built like a real rubble wall: core, stones in rows, rough mortar on top
    k.box('concWarm', -.215, .215, -.5, h - .05, -.03, L + .03); k.solid(-.24, .24, -.2, h, 0, L);
    for (const e of [1, -1]) for (let y = .02, row = 0; y < h - .08; row++) { const H = .15 + r() * .07; for (let s = -r() * .12; s < L - .02;) { const w = (LITE ? .32 : .2) + r() * .2; if (e > 0 || !LITE) k.ball(M[Math.floor(r() * M.length)], e * (.2 + r() * .02), y + H / 2 + (r() - .5) * .04, s + w / 2, .04 + r() * .035, H * (.42 + r() * .14), w * (.44 + r() * .1), 6, 4); s += w; } y += H; }
    for (let s = 0; s < L; s += .3) k.ball(r() < .6 ? 'concWarm' : 'conc', (r() - .5) * .1, h - .03 + r() * .03, s + .15, .21 + r() * .05, .045 + r() * .035, .2, 7, 4);
    far += L; });
  // bushes and creepers on the wall, thick at the bend and thinner further up
  let n = 0; for (const [x, z] of pts(Q, 1.25)) { const t = n++ / 1, low = x > -21, bend = Math.exp(-(((x + 36) / 7) ** 2)), up = z > 90; if (low || (up && n % 3)) continue; const R = .45 + bend * .5 + r() * .25; k.leaves(n % 4 ? 'leaf' : 'leafDark', x + (r() - .5) * .3 + .1, .95 + bend * .25, z + .55 + bend * .3, R, .35 + bend * .35, R, LITE ? 110 : 260, .11); if (n % 2) k.leaves('leafDark', x, .62, z - .12, .4, .32, .22, LITE ? 30 : 80, .08); k.tuft(x + .3, -.03, z - .5, .2 + r() * .25); }
  k.group('Village - trees of the climb', true); k.tree(-37.6, 82.4, 6.2, 1.5, 'leaf', LITE ? 300 : 700, .17); k.tree(-31.5, 82.2, 3.6, 1.3, 'leafDark', LITE ? 250 : 600, .17);
  k.r = kr;
}
