// The rest of the village: dairy quarter, hill road, west side, north road and the east hamlet.
import { land } from './kit.js';
import { at, line as L_, metres } from './plan.js';
import { TREES } from './trees.js';
import { onAround } from './around.js';
import { LITE } from './kit.js';
import { buildGateHouse, onDrive } from './gate.js';
import { buildFarm, onFarm } from './farm.js';
import { buildSouth, onSouth } from './south.js';
import { buildDairy, onDairy } from './dairy.js';
import { buildLanes, onLanes } from './lanes.js';
import { buildHomes, onHomes } from './homes.js';
export const VILLAGE_ROADS = [
  ['dairy road', 3.4, [...L_('b', [372, 785], [341, 720], [338, 640], [370, 500], [398, 400], [402, 290], [394, 150], [376, 0]), ...L_('c', [862, 715], [836, 640], [800, 568], [748, 505]), ...L_('g', [470, 600], [432, 555], [414, 480], [410, 300], [412, 182])], 'old'],
  ['dairy lane', 2.1, [at('g', 409, 590), ...L_('N', [600, 28], [577, 75], [571, 115], [569, 140], [565, 200], [563, 260], [535, 330], [516, 400], [498, 470], [474, 540], [462, 610], [451, 700])], 'old'],
  ['hill road', 2.7, [[-1, 75.2], [-9, 75.2], ...L_('W', [930, 662], [862, 652], [808, 655], [782, 700], [735, 745], [650, 762], [560, 757], [470, 760], [395, 772]), ...L_('S', [388, 250], [394, 330], [394, 420], [400, 500], [385, 545], [345, 612], [322, 700], [300, 800])], 'old'],
  ['back track', 2, L_('W', [400, 318], [470, 335], [540, 378], [606, 430], [622, 560], [632, 690], [640, 762])],
  ['east hamlet lane', 2.2, [[17.3, -70.5], ...L_('E', [800, 503], [885, 514], [958, 500], [980, 430], [978, 330])]],
  ['north road end', 3.4, [[-13.9, -85], ...L_('E', [540, 270], [556, 190], [566, 110])], 'old']];
// front edge A to B (the front looks to the right when walking from A to B), depth in pixels, and the style
const H = [
  ['Dairy', 'N', [668, 125], [672, 60], 75, { m: 'white', t: 'blue', par: 'plain', dairy: 1, gone: 1 }],
  // west lane and the lane to the south
  ['West lane - new white house', 'a', [530, 702], [493, 950], 204, { f: 2, m: 'white', t: 'capPink', bal: 1, par: 'bal', tank: 1, gone: 1 }],
  ['Lane south 1 - grey and cream house', 'a', [360, 1012], [386, 802], 220, { f: 2, m: 'cream', t: 'yellow', bal: 1, par: 'slots', gone: 1 }],
  ['Lane south 2 - tile house', 'a', [342, 1178], [360, 1022], 165, { m: 'mint', roof: 'tile', gone: 1 }],
  ['West lane - rooms behind the long house', 'a', [314, 203], [322, 50], 286, { f: 2, m: 'concWarm', t: 'conc', par: 'slots', gone: 1 }],
  ['Yard house 1', 'b', [182, 1240], [292, 1256], 56, { m: 'peach', roof: 'tile', gone: 1 }],
  ['Yard house 2', 'b', [108, 1160], [235, 1150], 96, { m: 'mud', roof: 'tile', low: 1, gone: 1 }],
  ['Yard house 3 - grey row', 'W', [424, 88], [540, 104], 112, { m: 'white', t: 'conc', par: 'plain', gone: 1 }],
  ['Back lane 5 - twin sheds', 'e', [972, 252], [928, 372], 74, { m: 'brick', roof: 'tile', low: 1, gone: 1 }],
  ['Hill road 2b - side rooms', 'e', [38, 530], [46, 765], 54, { m: 'limeUp', roof: 'tin', low: 1, gone: 1 }],
  ['Hill road 5b - shed', 'f', [472, 458], [479, 548], 98, { m: 'concWarm', roof: 'tin', low: 1, gone: 1 }],
  ['North 1 - balcony house', 'g', [330, 372], [344, 302], 262, { f: 2, m: 'pinkWhite', t: 'redTrim', bal: 1, par: 'bal', gone: 1 }],
  ['North 2 - cream house', 'g', [298, 468], [311, 388], 225, { f: 2, m: 'cream', t: 'capPink', bal: 1, par: 'slots', gone: 1 }],
  ['North 3 - tile house', 'g', [383, 236], [388, 184], 72, { m: 'mauve', roof: 'tile', gone: 1 }],
  ['North 4 - tile house', 'g', [452, 262], [614, 264], 84, { m: 'mud', roof: 'tile', cattle: 1, gone: 1 }],
  ['North 5 - white house', 'g', [668, 286], [914, 302], 118, { f: 2, m: 'white', t: 'redTrim', bal: 1, par: 'plain', gone: 1 }],
  ['North 6 - purple and white house', 'g', [1014, 302], [1206, 340], 138, { f: 2, m: 'white', t: 'plum', pil: 'plum', bal: 1, par: 'rail', tank: 1, gone: 1 }],
  ['Dairy lane 1 - tile house', 'N', [559, 158], [562, 85], 80, { m: 'peach', roof: 'tile', gone: 1 }],
  ['Dairy lane 2 - grey house', 'N', [415, 212], [550, 215], 65, { m: 'limeUp', t: 'conc', par: 'slots', gone: 1 }],
  ['Dairy lane 3 - tile house', 'N', [547, 305], [551, 232], 82, { m: 'mud', roof: 'tile', gone: 1 }],
  ['Dairy lane 4 - long tile house', 'N', [580, 135], [582, 283], 98, { m: 'cream', roof: 'tile', gone: 1 }],
  ['Dairy road - orange balcony house', 'N', [700, 432], [718, 308], 150, { f: 2, m: 'peach', side: 'yellow', t: 'teal', pil: 'plum', bal: 1, par: 'rail', gone: 1 }],
  ['Dairy lane 5 - grey house', 'N', [488, 440], [500, 355], 113, { m: 'concWarm', t: 'conc', par: 'slots', bal: 1, f: 2, gone: 1 }],
  ['Dairy lane 6 - small tile house', 'N', [530, 492], [618, 502], 46, { m: 'mint', roof: 'tile', gone: 1 }],
  ['Dairy lane 7 - white house', 'N', [458, 545], [470, 480], 84, { m: 'white', roof: 'tin', gone: 1 }],
  ['Dairy lane 8 - two-storey house', 'N', [438, 690], [457, 555], 115, { f: 2, m: 'pinkWhite', t: 'redTrim', bal: 1, par: 'bal', gone: 1 }],
  ['Dairy lane 9 - house with long roof', 'N', [493, 530], [470, 690], 128, { f: 2, m: 'skyPale', t: 'tMint', bal: 1, par: 'slots', gone: 1 }],
  ['West field 1 - big cream house', 'N', [238, 680], [247, 555], 143, { f: 2, m: 'cream', t: 'yellow', bal: 1, par: 'rail', tank: 1, gone: 1 }],
  ['West field 2 - tile shed', 'N', [165, 548], [245, 553], 42, { m: 'brick', roof: 'tile', low: 1, gone: 1 }],
  ['West field 3 - grey house', 'N', [325, 757], [205, 747], 90, { m: 'mauve', t: 'conc', par: 'slots', gone: 1 }],
  ['West field 4 - white row', 'N', [175, 275], [313, 278], 60, { m: 'white', roof: 'tin', gone: 1 }],
  ['North field - big white house', 'N', [975, 210], [1090, 240], 150, { f: 2, m: 'white', t: 'tPurple', bal: 1, par: 'rail', tank: 1, gone: 1 }],
  ['North field - cream house', 'N', [1146, 372], [1262, 380], 72, { m: 'cream', t: 'ochre', par: 'plain', gone: 1 }],
  ['North plot - grey house', 'N', [1252, 428], [1140, 418], 92, { m: 'limeUp', t: 'capPink', par: 'slots', gone: 1 }],
  ['Back lane 1 - cream house', 'W', [858, 240], [864, 185], 153, { f: 2, m: 'cream', t: 'capPink', bal: 1, par: 'slots', gone: 1 }],
  ['Back lane 2 - workshop', 'W', [826, 306], [834, 250], 128, { m: 'skyPale', roof: 'tin', gone: 1 }],
  ['Back lane 3 - big tile house', 'W', [803, 425], [823, 312], 140, { m: 'mustard', roof: 'tile', cattle: 1, bikes: 1, gone: 1 }],
  ['Back lane 4 - small grey house', 'W', [866, 303], [836, 350], 62, { m: 'mint', t: 'conc', par: 'plain', gone: 1 }],
  ['Back track 1 - grey house', 'W', [648, 490], [765, 502], 80, { f: 2, m: 'pinkWhite', t: 'conc', bal: 1, par: 'slots', gone: 1 }],
  ['Hill road 1 - white house with the gate', 'k', [250, 155], [250, 325], 245, { f: 2, m: 'lemon', t: 'redTrim', bal: 1, par: 'bal', tank: 1, own: 1 }],
  ['Back track 2 - white row', 'W', [222, 330], [360, 330], 78, { m: 'white', roof: 'tin', bikes: 1, gone: 1 }],
  ['Back track 3 - store', 'W', [440, 303], [490, 288], 30, { m: 'concWarm', roof: 'tin', low: 1, gone: 1 }],
  ['Hill road 2 - big house', 'W', [485, 728], [480, 505], 130, { f: 2, m: 'yellow', t: 'white', bal: 1, par: 'rail', tank: 1, gone: 1 }],
  ['Hill road 3 - tile row', 'S', [662, 214], [655, 350], 62, { m: 'white', roof: 'tile', gone: 1 }],
  ['Hill road 4 - tile cattle house', 'S', [348, 365], [353, 218], 128, { m: 'oldLime', roof: 'tile', cattle: 1, gone: 1 }],
  ['Hill road 5 - new white house with glass balcony', 'S', [462, 440], [437, 588], 155, { f: 2, m: 'white', t: 'pale', bal: 1, par: 'glass', tank: 1, gone: 1 }],
  ['Hill road 6 - old yellow row', 'S', [312, 688], [335, 628], 74, { m: 'ochre', t: 'concDark', par: 'plain', old: 1, gone: 1 }],
  ['Hill road 7 - tile house with tractor', 'S', [440, 652], [368, 640], 135, { m: 'yellow', roof: 'tile', bikes: 1, tractor: 1, gone: 1 }],
  ['Hill road 8 - red roof shed', 'S', [100, 300], [172, 300], 80, { m: 'brick', roof: 'tile', low: 1, gone: 1 }],
  ['North road 1 - grey house', 'E', [519, 320], [530, 215], 115, { m: 'limeUp', t: 'conc', par: 'slots', gone: 1 }],
  ['North road 2 - tile house', 'E', [470, 506], [483, 455], 72, { m: 'mud', roof: 'tile', cattle: 1, gone: 1 }],
  ['North road 3 - unfinished house', 'E', [575, 428], [549, 530], 96, { f: 2, m: 'concWarm', t: 'conc', bal: 1, par: 'none', raw: 1, gone: 1 }],
  ['East hamlet 1 - white house', 'E', [815, 365], [810, 470], 140, { f: 2, m: 'white', t: 'blue', bal: 1, par: 'bal', tank: 1, gone: 1 }],
  ['East hamlet 2 - tile house', 'E', [815, 300], [814, 356], 104, { m: 'mud', roof: 'tile', gone: 1 }],
  ['East hamlet 3 - cream house', 'E', [1008, 300], [1003, 385], 130, { f: 2, m: 'cream', t: 'redTrim', bal: 1, par: 'slots', gone: 1 }],
  ['East hamlet 4 - grey house', 'E', [1007, 432], [1001, 526], 74, { m: 'mauve', t: 'conc', par: 'plain', bikes: 1, gone: 1 }],
  // the farm house in the west has its own file: farm.js
  ['Farm house - tiled', 't', [250, 450], [250, 312], 190, { skip: 1 }], ['Farm house - white', 't', [272, 272], [272, 180], 194, { skip: 1 }]];
const rects = H.map(([, p, a, b, d]) => { const A = at(p, ...a), B = at(p, ...b), D = metres(p, d), l = Math.hypot(B[0] - A[0], B[1] - A[1]), u = [(B[0] - A[0]) / l, (B[1] - A[1]) / l], n = [-u[1], u[0]]; return { A, B, D, l, u, n, C: [B[0] - n[0] * D, B[1] - n[1] * D], E: [A[0] - n[0] * D, A[1] - n[1] * D] }; });
export const busy = (x, z, m = 2) => onDrive(x, z, m) || onFarm(x, z, m) || onSouth(x, z, m) || onDairy(x, z, m) || onLanes(x, z, m) || onHomes(x, z, m) || rects.some((q, i) => { if (H[i][5].gone) return false; const dx = x - q.A[0], dz = z - q.A[1], s = dx * q.u[0] + dz * q.u[1], o = dx * q.n[0] + dz * q.n[1]; return s > -m && s < q.l + m && o < m + 1.5 && o > -q.D - m; });
export async function buildVillage(k, { tick, bike, buffalo, tractor, pole, nearRoad, rng, spline, car }) {
  const r = rng(42), pick = a => a[Math.floor(r() * a.length)];
  const front = (A, B, fn) => k.at(A[0], A[1], Math.atan2(B[0] - A[0], B[1] - A[1]), () => fn(k.side(1, 0), Math.hypot(B[0] - A[0], B[1] - A[1])));
  // window and door laid on the wall
  const win = (F, a, b, y0, y1, fr, kind = 0) => { F.b(kind === 1 ? 'net' : kind === 2 ? 'glassSky' : 'glassDark', a, b, y0, y1, 0, .015); F.frame(fr, a, b, y0, y1, .06, 0, .05); F.b(fr, (a + b) / 2 - .02, (a + b) / 2 + .02, y0, y1, 0, .04); F.grille('iron', a + .06, b - .06, y0 + .06, y1 - .06, .045, .15, .45, .008); F.b(fr, a - .06, b + .06, y0 - .07, y0, 0, .1); };
  const door = (F, a, b, y0, y1, m, fr) => { F.frame(fr, a, b, y0, y1, .08, 0, .07); const w = (b - a - .16) / 2; for (const i of [0, 1]) { const s = a + .08 + i * w; F.b(m, s + .005, s + w - .005, y0, y1 - .08, 0, .035); for (const [u, v] of [[.12, .42], [.5, .92]]) F.b(m, s + .09, s + w - .09, y0 + (y1 - y0) * u, y0 + (y1 - y0) * v - .1, .03, .055); } F.b('steel', (a + b) / 2 - .05, (a + b) / 2 + .05, y0 + 1, y0 + 1.03, .05, .08); };
  const houses = (row, i) => {
    const [name, , , , , o] = row, q = rects[i], { A, B, C, E, D, l: L } = q, lift = Math.max(land(...A), land(...B), land((A[0] + B[0]) / 2, (A[1] + B[1]) / 2)) + .12, fl = o.f || 1, h = o.low ? 2.1 : 3, side = o.side || o.m, W = pick(['maroon', 'wood', 'tMint', 'blueIron', 'iron']), DM = pick(['wood', 'woodRed', 'woodOrange', 'maroon', 'tGreen']), base = o.t && o.t !== 'conc' ? o.t : 'concDark';
    k.group('Village - ' + name, false, lift);
    front(A, B, F => { F.b('concDark', -.05, L + .05, -4.5, .02, -D - .05, .05); F.b(o.raw ? 'brick' : side, 0, L, 0, h * fl + (fl - 1) * .15, -D, 0); if (side !== o.m) F.b(o.m, .01, L - .01, 0, h * fl + .1, -.02, .02); });
    // openings on all four sides
    const openings = (F, W0, main, seed) => { const n = Math.max(1, Math.floor(W0 / 2.9)), w = W0 / n, dn = main ? Math.floor(n / 2) : -1; for (let g = 0; g < fl; g++) { const y = g * (h + .15); for (let j = 0; j < n; j++) { const c = (j + .5) * w; if (j === dn || (main && g && j === 0 && n > 2)) door(F, c - .55, c + .55, y + .05, y + (o.low ? 1.8 : 2.25), DM, W); else if (main || (j + seed + g) % 2) { const v = main ? .65 : .5; win(F, c - v, c + v, y + (o.low ? .9 : 1.05), y + (o.low ? 1.7 : 2.25), W, main && !o.old ? (j + g) % 3 === 2 ? 1 : fl > 1 && g ? 2 : 0 : 0); if (!o.low && !(main && o.bal)) F.b('conc', c - v - .15, c + v + .15, y + 2.38, y + 2.46, 0, .42); } } } };
    front(A, B, F => { openings(F, L, 1, 0); if (!o.raw) F.b(base, 0, L, 0, .45, 0, .025); F.b('conc', L / 2 - 2, L / 2 + 2, -1.2, .03, 0, 1.3); F.b('conc', L / 2 - 1, L / 2 + 1, -1.2, -.08, 1.3, 1.7); F.meter(L / 2 + .9, 1.6); });
    front(B, C, F => openings(F, D, 0, 1)); front(C, E, F => openings(F, L, 0, 0)); front(E, A, F => openings(F, D, 0, 1));
    if (o.roof === 'tile') { const e = h - .12, H2 = h + Math.min(3, D * .24), mt = pick(['oldTile', 'oldTile', 'clay']); front(A, B, F => { k.tiles(F.P(-.35, e - .1, .75), F.P(L + .35, e - .1, .75), F.P(L + .35, H2, -D / 2), F.P(-.35, H2, -D / 2), mt); k.tiles(F.P(L + .35, e - .1, -D - .6), F.P(-.35, e - .1, -D - .6), F.P(-.35, H2, -D / 2), F.P(L + .35, H2, -D / 2), mt); for (const s of [0, L - .2]) F.prof(side, s, s + .2, [[0, h - .05], [-D / 2, H2 - .1], [-D, h - .05]]); for (let s = .6; s < L; s += 1.5) k.tube('bark', F.P(s, h - .6, .02), F.P(s, e - .12, .66), .03, 4); }); }
    else if (o.roof === 'tin') { const H2 = h + D * .1; front(A, B, F => { k.corr(pick(['rust', 'blueTin', 'steel']), F.P(-.3, h + .05, .7), F.P(L + .3, h + .05, .7), F.P(L + .3, H2, -D / 2), F.P(-.3, H2, -D / 2), .22, .025); k.corr('rust', F.P(L + .3, h + .05, -D - .4), F.P(-.3, h + .05, -D - .4), F.P(-.3, H2, -D / 2), F.P(L + .3, H2, -D / 2), .22, .025); for (const s of [0, L - .18]) F.prof(side, s, s + .18, [[0, h - .05], [-D / 2, H2 - .04], [-D, h - .05]]); }); }
    else { const y = h * fl + (fl - 1) * .15, t = o.t; front(A, B, F => { F.b('conc', -.3, L + .3, y, y + .15, -D - .3, .45);
      const edge = (G, W0, off) => { const u = y + .15; if (o.par === 'none') return; if (o.par === 'slots') G.slots(side, -off, W0 + off, u, u + .85, off, .24, .75, u + .25, u + .62, t); else if (o.par === 'bal') { G.baluster('white', -off, W0 + off, u + .1, u + .72, off - .1, .26); G.b(t, -off, W0 + off, u, u + .1, off - .2, off); G.b('white', -off, W0 + off, u + .72, u + .84, off - .22, off + .02); } else if (o.par === 'rail') { G.b(t, -off, W0 + off, u, u + .3, off - .14, off); G.rail('steel', -off, W0 + off, u + .3, u + .95, off - .07, 3, 1.4, .016); } else if (o.par === 'glass') { G.b('hGlass', -off, W0 + off, u + .06, u + .85, off - .06, off - .04); G.rail('steel', -off, W0 + off, u, u + .92, off - .05, 1, 1.5, .02); } else G.b(side, -off, W0 + off, u, u + .6, off - .14, off); };
      edge(F, L, .3); });
      front(B, C, F => { edge2(F, D); }); front(C, E, F => edge2(F, L)); front(E, A, F => edge2(F, D));
      function edge2(G, W0) { const u = y + .15; if (o.par === 'none') { for (let s = .2; s < W0; s += 2.6) for (const e of [0, .12]) k.tube('rust', G.P(s + e, u, -.3), G.P(s + e, u + .9 + e, -.3), .012, 4); return; } G.b(side, -.3, W0 + .3, u, u + .7, .16, .3); G.b(t, -.3, W0 + .3, u + .7, u + .77, .13, .33); }
      if (o.bal && fl > 1) front(A, B, F => { const v = h + .02; F.b('conc', -.1, L + .1, v, v + .13, 0, 1.35); F.b(t, -.1, L + .1, v - .1, v + .25, 1.25, 1.38); if (o.par === 'glass') { F.b('hGlass', 0, L, v + .3, v + 1.05, 1.3, 1.32); F.rail('steel', 0, L, v + .13, v + 1.1, 1.31, 1, 1.5, .02); } else if (o.par === 'bal') { F.baluster('white', 0, L, v + .25, v + .95, 1.18, .26); F.b('white', -.1, L + .1, v + .95, v + 1.07, 1.12, 1.38); } else if (o.raw) F.b('brick', 0, L * .6, v + .13, v + .9, 1.1, 1.3); else F.rail('steel', 0, L, v + .25, v + 1.05, 1.31, 4, 1.4, .014);
        const pn = Math.max(2, Math.round(L / 4)); for (let j = 0; j <= pn; j++) { const s = j / pn * (L - .3); F.b(o.pil || (o.raw ? 'conc' : 'white'), s, s + .3, 0, h, 1.05, 1.35); if (o.pil) { F.b(o.pil, s - .1, s + .6, h + .15, y + .9, 1.1, 1.42); F.b(t, s + .1, s + .4, h + .6, y + .3, 1.42, 1.45); F.disc('tRose', s + .25, y + .6, 1.42, .16, 0, 6.283, .03, 12); } } F.b('conc', -.1, L + .1, y, y + .12, 0, 1.4); });
      const M = [(A[0] + C[0]) / 2, (A[1] + C[1]) / 2]; if (o.tank) { k.lathe(pick(['tank', 'black', 'pale']), M[0] + 1.6, y + .15, M[1] + 1, [[.55, 0], [.58, .9], [.4, 1.1], [.18, 1.14], [0, 1.2]], 16); } if (fl > 1 && !o.raw) front(A, B, F => { F.b(side, L * .55, L * .9, y + .15, y + 2.4, -D * .8, -D * .5); F.b('conc', L * .55 - .2, L * .9 + .2, y + 2.4, y + 2.52, -D * .8 - .2, -D * .5 + .2); }); if (r() < .6) front(A, B, F => F.dish(L * .2, y + 1.3, -1)); }
    if (o.cattle) front(A, B, F => { const s0 = L * .62, s1 = L - .2; for (const s of [s0, s1]) k.tube('bark', F.P(s, -1, 3.4), F.P(s, 2.1, 3.4), .07, 6); k.corr('rust', F.P(s0 - .3, 2.05, 3.8), F.P(s1 + .3, 2.05, 3.8), F.P(s1 + .3, 2.7, .1), F.P(s0 - .3, 2.7, .1)); });
    if (o.dairy) front(A, B, F => { F.b('blue', .4, L - .4, 2.55, 3.35, .05, .12); for (let j = 0; j < 5; j++) k.lathe('steel', ...F.P(L * .5 + 1 + j * .42, .03, .7), [[.16, 0], [.17, .42], [.1, .52], [.12, .6], [0, .62]], 14); F.steps('conc', L / 2 - 1.2, L / 2 + 1.2, .03, 1, .3, 1.3); });
    const u = q.u, n = q.n, P = (s, e) => [A[0] + u[0] * s + n[0] * e, A[1] + u[1] * s + n[1] * e], ang = Math.atan2(n[0], n[1]); if (o.cattle) { k.lift = land(...P(L * .8, 2)); const c = P(L * .8, 2); buffalo(c[0], c[1], ang + 2.6, pick(['hide', 'hide', 'cowBrown']), .95); }
    // daily things in front of the house
    { const put = (e, fn) => { const s = r() < .5 ? .7 + r() * (L * .5 - 3) : L - .7 - r() * (L * .5 - 3), c = P(Math.max(.5, Math.min(L - .5, s)), e); if (nearRoad(c[0], c[1], .25)) return; k.lift = land(...c); fn(c[0], c[1]); };
      for (let j = 0; j < 4; j++) put(.45, (x, z) => { k.lathe('pot', x, 0, z, [[.11, 0], [.17, .28], [.19, .28], [.19, .33], [.15, .33], [0, .3]], 10); k.leaves(pick(['leaf', 'leafDark', 'flowerPink', 'leafDark']), x, .6, z, .24, .28, .24, 60, .09); });
      if (r() < .55) put(.6, (x, z) => { for (let j = 0; j < 3; j++) k.lathe(j ? 'steel' : 'pot', x + j * .36, 0, z, [[.1, 0], [.18, .12], [.16, .26], [.08, .32], [.11, .38], [0, .37]], 12); });
      if (r() < .5) put(1.9, (x, z) => { const a = ang + pick([0, .3, 1.5]); k.at(x, z, a, () => { for (const [u, v] of [[-.42, -.9], [.42, -.9], [-.42, .9], [.42, .9]]) k.tube('wood', [u, 0, v], [u, .46, v], .032, 6); for (const u of [-.42, .42]) k.tube('wood', [u, .42, -.95], [u, .42, .95], .03, 6); for (const v of [-.9, .9]) k.tube('wood', [-.45, .42, v], [.45, .42, v], .03, 6); for (let j = 0; j < 13; j++) { const v = -.84 + j * .14; k.box('canvas', -.42, .42, .405, .42, v, v + .1); } for (let j = 0; j < 6; j++) k.box('canvas', -.38 + j * .14, -.31 + j * .14, .415, .428, -.88, .88); }); });
      if (r() < .45) put(.8, (x, z) => { for (let j = 0; j < 26; j++) { const a = ang + 1.57 + (r() - .5) * .5, l = .7 + r() * .7; k.tube('bark', [x - Math.sin(a) * l / 2, .05 + r() * .5, z - Math.cos(a) * l / 2], [x + Math.sin(a) * l / 2, .05 + r() * .5, z + Math.cos(a) * l / 2], .015 + r() * .025, 4); } });
      if (r() < .4) put(.55, (x, z) => k.lathe(pick(['blue', 'bucket', 'cyanDrum']), x, 0, z, [[.27, 0], [.29, .3], [.27, .32], [.29, .6], [.27, .85], [.24, .86], [0, .82]], 16)); }
    if (o.tractor) { const c = P(L * .3, 4.2); k.lift = land(...c); tractor(c[0], c[1], ang + 1.6, .02); } if (o.bikes) { const c = P(L * .15 + .4, 1.9); bike(c[0], c[1], ang + 1.2, pick(['bikeBlack', 'bikeRed', 'bikeBlue'])); } };
  let own; H.forEach((row, i) => { if (row[5].skip) return; const c = k.col.length; houses(row, i); if (row[5].own || row[5].gone) { k.groups.pop(); k.col.length = c; if (row[5].own) own = rects[i]; } }); // the house with the gate has its own file: gate.js

  // ---------- ground around the houses, fields ----------
  k.group('Ground of the village yards', true);
  for (const { A, B, D, l } of rects.filter((_, i) => !H[i][5].gone)) front(A, B, () => k.grid('dirt', Math.ceil((D + 8) / 1.3), Math.ceil((l + 5) / 1.3), (u, v) => [(1 - u) * -5.5 + u * (D + 2.5), -.05, -2.5 + v * (l + 5)]));
  const plot = (m, a, b, c, d, y = -.045) => k.grid(m, 26, 26, (u, v) => [0, 1].reduce((s, i) => { const t = (a[i] * (1 - u) + b[i] * u) * (1 - v) + (d[i] * (1 - u) + c[i] * u) * v; s[i * 2] = t; return s; }, [0, y, 0]));
  const quad = (m, p, ...q) => [m, ...L_(p, ...q)], F4 = [quad('crop', 'd', [448, 45], [538, 40], [497, 365], [398, 360]), quad('plough', 'd', [565, 130], [880, 190], [1000, 330], [600, 275]), quad('crop', 'd', [628, 515], [735, 525], [728, 690], [622, 688]), quad('plough', 'd', [1048, 852], [1212, 838], [1222, 1180], [990, 1180]), quad('plough', 'd', [1242, 930], [1420, 900], [1420, 1180], [1238, 1180]), quad('crop', 'g', [485, 340], [945, 340], [935, 595], [510, 600]), quad('plough', 'g', [972, 385], [1300, 405], [1300, 680], [965, 600]), ['crop', [48, 2], [74, -4], [74, 34], [56, 36]], ['plough', [28, 60], [66, 48], [70, 92], [30, 98]], ['crop', [30, 102], [68, 98], [66, 140], [32, 140]]];
  const gF = k.G; k.G = { name: 'unused', parts: {} }; // the fields are measured again in around.js
  for (const [m, a, b, c, d] of F4) { plot(m, a, b, c, d); const inb = (u, v) => [0, 1].map(i => (a[i] * (1 - u) + b[i] * u) * (1 - v) + (d[i] * (1 - u) + c[i] * u) * v); if (m === 'crop') for (let i = 0; i < 700; i++) { const p = inb(r(), r()); k.tuft(p[0], -.06, p[1], .22 + r() * .16); } else for (let i = 1; i < 26; i++) { const p = inb(i / 26, 0), e = inb(i / 26, 1), N = 12; for (let j = 0; j < N; j++) { const f = t => [p[0] + (e[0] - p[0]) * t, -.05, p[1] + (e[1] - p[1]) * t]; k.tube('plough', f(j / N), f((j + 1) / N), .1, 4); } } }

  k.G = gF;

  // ---------- walls along the hill road and the dairy road ----------
  k.group('Village - walls', true);
  const along = (Q, step, fn) => { for (let i = 0; i < Q.length - 1; i++) { const a = Q[i], b = Q[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / step)); for (let j = 0; j < n; j++) { const p = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], e = .012 / l; front(p(j / n - e), p((j + 1) / n + e), (F, w) => fn(F, w, i, j)); } } };
  // the back lane comes out here, beside the house with the gate: no wall across it
  const gap = (fn, E0 = -58.4, S0 = 67, R = 2.9) => (F, w, i, j) => { const p = k.put(F.P(w / 2, 0, 0)), e = .9806 * p[0] - .196 * p[2], s = .196 * p[0] + .9806 * p[2]; if (Math.abs(e - E0) > R || Math.abs(s - S0) > 6) return fn(F, w, i, j); const G = k.G, c = k.col.length; k.G = { name: 'unused', parts: {} }; fn(F, w, i, j); k.G = G; k.col.length = c; };
  along(L_('W', [925, 641], [865, 632], [798, 634], [762, 688], [722, 727]), 2.4, gap((F, w, i, j) => { F.b('concDark', 0, w, 0, .35, -.36, .04); F.b('oldLime', 0, w, .3, 1.35, -.3, 0); F.b('limeUp', 0, w, 1.35, 2.15, -.22, -.03); F.b('conc', 0, w, 2.15, 2.21, -.25, .02); }));
  { const G = k.G, c = k.col.length; k.G = { name: 'unused', parts: {} }; along(L_('W', [820, 676], [800, 718], [755, 768], [700, 783]), 1.3, gap((F, w) => { for (let y = 0; y < 3; y++) for (let s = 0; s < 3; s++) { const q = w / 3; k.ball(r() < .6 ? 'concWarm' : 'concDark', ...F.P((s + .5 + (y % 2) * .3) * q, .12 + y * .22, -.12), .14, .13, q * .56, 7, 5); } F.b('concDark', 0, w, 0, .62, -.2, -.05); })); k.G = G; k.col.length = c; } // the stone wall now stands in climb.js
  along(L_('W', [628, 786], [520, 782], [435, 786]), 2.4, gap((F, w) => { F.b('oldLime', 0, w, 0, 1.2, -.24, 0); F.b('conc', 0, w, 1.2, 1.26, -.27, .03); }, -93.8, 88.9, 2.4));
  along(L_('g', [520, 612], [478, 565], [470, 335]), 2.4, (F, w) => F.b('conc', 0, w, 0, .45, -.45, 0));
  { const V = L_('W', [798, 628], [760, 680], [720, 720]); for (let i = 0; i < 16; i++) { const t = i / 15 * 2, a = Math.min(1, Math.floor(t)), f = t - a; k.leaves(i % 3 ? 'leafDark' : 'leafDry', V[a][0] + (V[a + 1][0] - V[a][0]) * f - .5, 2.3, V[a][1] + (V[a + 1][1] - V[a][1]) * f, .8, .7, .8, 190, .14); } }

  // ---------- trees ----------
  k.group('Village - trees', true);
  const grow = (p, d, l, R, n, T, top = n) => { const q = p.map((v, i) => v + d[i] * l); k.tube('bark', p, q, R, n === top ? 8 : 4, R * .68); if (n <= 1) { T.push(q); if (top < 3) return; } if (!n) return; const a0 = r() * 6.283, m = n === top ? 4 : 3; for (let i = 0; i < m; i++) { const a = a0 + i * 6.283 / m + (r() - .5) * .9, s = .5 + r() * .55, e = [d[0] + Math.cos(a) * s, d[1] * (.55 + r() * .5) + .1, d[2] + Math.sin(a) * s], w = Math.hypot(...e); grow(q, e.map(v => v / w), l * (.52 + r() * .34), R * (.5 + r() * .14), n - 1, T, top); } };
  const neem = (x, z, h, R, m, n = 3) => { const T = []; grow([x, 0, z], [(r() - .5) * .16, .98, (r() - .5) * .16], h * .3, h * .021, n, T); for (const q of T) k.leaves(m, q[0], q[1] + .1, q[2], R * .3, R * .22, R * .3, 60, .17); };
  neem(-98.4, 161.5, 9, 4, 'leafDry'); { const [x, z] = at('S', 560, 300); neem(x, z, 8.5, 4.4, 'leafDark'); }
  const CORNER = at('a', 462, 692);
  // the real trees, from the satellite picture: full ones beside the roads, simpler ones further away
  const gT = k.G, gU = { name: 'unused', parts: {} }; let cT = -1;
  for (const [x, z, far] of TREES) { if (cT >= 0) { k.col.length = cT; cT = -1; } if (onAround(x, z, .6)) { k.G = gU; cT = k.col.length; } else k.G = gT; const m = pick(['leaf', 'leaf', 'leafDark', 'leafDark', 'leafDry']), h = 5.4 + r() * 3.8, R = 2.5 + r() * 1.1; if (busy(x, z, .6) || nearRoad(x, z, .7)) continue;
    if (x > -58 && x < -33 && z > -63 && z < -42 || Math.hypot(x - CORNER[0], z - CORNER[1]) < 4.5) { k.leaves(m, x, .5, z, 1, .6, 1, 220, .15); continue; } // only bushes on the open plot
    if (!far) { const T = []; grow([x, 0, z], [(r() - .5) * .2, .98, (r() - .5) * .2], h * .27, h * .0165, 2, T); for (const q of T) { for (let j = 0; j < 2; j++) { const a = r() * 6.283; k.tube('bark', q, [q[0] + Math.cos(a) * R * .3, q[1] + h * (.05 + r() * .1), q[2] + Math.sin(a) * R * .3], h * .0032, 3); } k.leaves(m, q[0], q[1] + h * .05, q[2], R * .42, R * .32, R * .42, 150, .22); } k.leaves(m, x, h * .72, z, R * .5, R * .4, R * .5, 130, .24); }
    else { k.tube('bark', [x, -.2, z], [x + .2, h * .62, z], .14, 5); const n = far > 1 ? 2 : 3; for (let j = 0; j < n; j++) k.leaves(far > 1 ? 'leafFar' : m, x + (r() - .5) * h * .4, h * (.5 + j * .17), z + (r() - .5) * h * .4, h * .36, h * .26, h * .36, far > 1 ? 60 : 110, far > 1 ? .7 : .52); } }
  if (cT >= 0) k.col.length = cT;
  for (let i = 0; i < 2600; i++) { k.G = gT; const [a, z] = at(pick(['N', 'W', 'S', 'E']), 60 + r() * 1300, r() * 823); if (a < 24 && a > -20 && z > -16) continue; if (busy(a, z, .3) || nearRoad(a, z, .4) || (a > -108 && a < -8 && z > -80 && z < -12)) continue; if (i % 3) k.tuft(a, -.05, z, .25 + r() * .4); else k.leaves(pick(['leaf', 'leafDark', 'leafDry']), a, .45, z, .8 + r() * .7, .5 + r() * .5, .8 + r() * .7, 150, .14); }
  buildGateHouse(k, { front, q: own, along, grow });
  await tick(); buildFarm(k, { front, buffalo, along, grow });
  await tick(); buildDairy(k, { front, buffalo, bike, along, grow, spline });
  await tick(); buildHomes(k, { front, buffalo, bike, along, grow, pole });
  await tick(); buildLanes(k, { front, buffalo, bike, along, grow, pole, car });
  await tick(); buildSouth(k, { front, buffalo, tractor, bike, along, grow });
  k.group('Background - far trees', true);
  const gB = k.G, cB = k.col.length; k.G = { name: 'unused', parts: {} }; // the real woods are in around.js
  for (let i = 0; i < 520; i++) { const x = -240 + r() * 380, z = -215 + r() * 460, h = 5 + r() * 6, e = .9806 * x - .196 * z, s = .196 * x + .9806 * z; if (e > -196 && e < 124 && s > -200 && s < 204) continue; // only outside the satellite picture
    if (busy(x, z, 4) || nearRoad(x, z, 4) || (x > -108 && x < 30 && z > -84 && z < 124) || F4.some(([, a, b, c]) => x > a[0] - 1 && x < c[0] + 3 && z > Math.min(a[1], c[1]) - 1 && z < Math.max(a[1], c[1]) + 1)) continue; k.tube('bark', [x, -.2, z], [x + .2, h * .6, z], .15, 4); for (let j = 0; j < 3; j++) k.leaves(j % 2 ? 'leafFar' : 'leafDark', x + (r() - .5) * h * .5, h * (.52 + j * .14), z + (r() - .5) * h * .5, h * .34, h * .25, h * .34, 70, .66); }

  k.G = gB; k.col.length = cB; k.group('Poles and wires, village', true);
  for (const Q of [[[-97, -51.9], [-119.6, -62.2], [-127, -82], [-129.5, -104], ...[[299, 272], [260, 304], [254, 170], [246, 62], [246, 0], [252, -30]].map(p => at('q', ...p))], [[-2.6, 79.8], [-22.6, 75.7], at('W', 822, 640), at('k', 197, 479), at('W', 420, 738), ...[[209, 64], [226, 197], [205, 288], [148, 436], [101, 686], [80, 818], [64, 988]].map(p => at('u', ...p))]]) { Q.forEach((p, i) => i && pole(p[0], p[1], 7.6)); for (let i = 0; i < Q.length - 1; i++) for (const d of [-.5, 0, .5]) k.wire([Q[i][0] + d, 7.6 - (d ? .3 : -.2), Q[i][1]], [Q[i + 1][0] + d, 7.6 - (d ? .3 : -.2), Q[i + 1][1]], .5, .011, 12); }
}
