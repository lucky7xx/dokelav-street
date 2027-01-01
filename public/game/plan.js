// Places measured on Google's satellite picture. The pictures were matched to each other to get the exact scale,
// and checked against the finished main street. Each picture: east and south of its corner in metres, metres per pixel across and down.
const P = { N: [-215.2, -166.8, .15, .1494], W: [-179.4, -28.4, .15, .1494], S: [-179.4, 54.7, .15, .1494], E: [-77, -139.1, .15, .1494], a: [-73.4, -94.6, .0740741], b: [-133.4, -137.3, .0740741], c: [-171.1, -199.1, .0740741], d: [-21.6, -128.5, .0869565], e: [-136.1, 6.2, .0833333], f: [-154.6, 72.1, .0833333], g: [-158.9, -215, .0833333], k: [-102.5, 38.9, .0849], t: [-218.76, 66.95, .0935], u: [-155.1, 83.1, .188], q: [-204.3, -242.66, .292] };
export const at = (p, x, y) => { const q = P[p], e = q[0] + x * q[2], s = q[1] + y * (q[3] || q[2]); return [.9806 * e + .196 * s, .9806 * s - .196 * e]; };
export const metres = (p, d) => d * P[p][2];
export const line = (p, ...q) => q.map(([x, y]) => at(p, x, y));
