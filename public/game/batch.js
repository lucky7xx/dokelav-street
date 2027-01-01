// The whole village in a few draw calls. All wall, road and roof pictures are stacked in one texture array, all leaf pictures in another,
// so everything solid shares one material and everything leafy shares a second one. Every house is a "chunk": a piece of a big index list.
// For each picture we tell the graphics chip which pieces to draw (WEBGL_multi_draw): only what is near enough and in view, nearest first.
import * as THREE from 'three';
import { patch } from './shade.js';
import { SURFACES, zonePars, zoneColor, zoneNormal, zoneShade, zoneWind, zoneThrough } from './zone.js';
import { MeshoptSimplifier } from './lib/meshopt_simplifier.js';

const ROUGH = [.15, .5, .92], METAL = [0, .2, .6], GRIME = [0, .4, .85], SOIL = new Set(['dirt', 'field']), TILE = 45, PLAIN = LITE => LITE ? 20 : 45, V3 = THREE.Vector3;
const list = a => `float[](${a.map(v => v.toFixed(3)).join(',')})`;

// One texture array from pictures that are already loaded. They stay upside down in there; the shader turns them.
function stack(R, pics, size, srgb, aniso) {
  const gl = R.getContext(), t = new THREE.DataArrayTexture(null, size, size, pics.length), tex = gl.createTexture(), A = gl.TEXTURE_2D_ARRAY;
  gl.bindTexture(A, tex); gl.texStorage3D(A, Math.log2(size) + 1, srgb ? gl.SRGB8_ALPHA8 : gl.RGBA8, size, size, pics.length);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
  pics.forEach((img, i) => { if (img.width !== size || img.height !== size) { const c = document.createElement('canvas'); c.width = c.height = size; const q = c.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(img, 0, 0, size, size); img = c; } gl.texSubImage3D(A, 0, 0, 0, i, size, size, 1, gl.RGBA, gl.UNSIGNED_BYTE, img); });
  gl.generateMipmap(A); gl.texParameteri(A, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(A, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(A, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(A, gl.TEXTURE_WRAP_T, gl.REPEAT);
  const x = R.extensions.get('EXT_texture_filter_anisotropic'); if (x) gl.texParameterf(A, x.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(aniso, R.capabilities.getMaxAnisotropy()));
  gl.bindTexture(A, null); R.resetState(); const p = R.properties.get(t); p.__webglTexture = tex; p.__webglInit = true; return t;
}

const dot = (r, g, b) => { const t = new THREE.DataTexture(new Uint8Array([r, g, b, 255]), 1, 1); t.needsUpdate = true; return t; };
// Three.js has its own batching that needs a matrix for every piece. Ours stand still in the world, so that part is switched off.
export const plainBatch = s => { s.vertexShader = '#undef USE_BATCHING\n' + s.vertexShader; };
const CODE = { head: '#include <common>\nflat varying int vCode;', set: 'vCode=int(color.a*65535.+.5);' };

function materials(R, T, solid, cards, LITE, uWays) {
  const size = LITE ? 512 : 1024, an = LITE ? 6 : 8, pic = n => T[n].image, NS = solid.map(n => ({ dirt: .9, field: .7, concrete: .8, cloth: .5 })[n] ?? .75);
  const A = { uMapA: { value: stack(R, solid.map(pic), size, true, an) }, uNrmA: { value: stack(R, solid.map(n => pic(n + '_n')), size, false, an) } }, Z = Object.fromEntries([['uStC', 'c', true], ['uStN', 'n', false], ['uStA', 'a', false]].map(([u, k, srgb]) => [u, { value: stack(R, SURFACES.map(n => pic(`st/${n}_${k}`)), size, srgb, an) }])), B = { uCardA: { value: stack(R, cards.map(pic), size, true, an) } };
  const white = dot(255, 255, 255), flat = dot(128, 128, 255), pars = 'precision highp sampler2DArray;flat varying int vCode;';
  const wrap = (m, edit, key) => { const first = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { first(s, r); plainBatch(s); s.vertexShader = s.vertexShader.replace('#include <common>', CODE.head).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + CODE.set); edit(s); }; m.customProgramCacheKey = () => key; return m; };
  const body = wrap(patch(new THREE.MeshStandardMaterial({ vertexColors: true, map: white, normalMap: flat, side: THREE.DoubleSide }), { grime: 'vGr' }), s => { Object.assign(s.uniforms, A, Z, { uWays });
    const at = (uv, t = 'uMapA') => `texture(${t},vec3(${uv},float(ly-1)))`;
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${pars}uniform sampler2DArray uMapA;uniform sampler2DArray uNrmA;const float RO[3]=${list(ROUGH)};const float ME[3]=${list(METAL)};const float GR[3]=${list(GRIME)};const float NS[${NS.length}]=${list(NS)};`).replace('uniform vec3 uBounce;', `uniform vec3 uBounce;\n${LITE ? '#define PHONE\n' : ''}${zonePars(LITE)}`)
      .replace('#include <map_fragment>', `int ly=vCode&31;float vGr=GR[(vCode>>9)&3];vec2 mu=vec2(vMapUv.x,-vMapUv.y);
        if(((vCode>>11)&1)==1){ ${soilCode(at('mu'), at('vec2(vMapUv.y,-vMapUv.x)*.41+vec2(.31,-.31)'))} } else if(ly>0) diffuseColor.rgb*=${at('mu')}.rgb;`)
      .replace('#include <color_fragment>', zoneColor).replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(RO[(vCode>>5)&3],zr,zw);').replace('#include <aomap_fragment>', '#include <aomap_fragment>\n' + zoneShade).replace('#include <metalnessmap_fragment>', 'float metalnessFactor=ME[(vCode>>7)&3];')
      .replace('#include <normal_fragment_maps>', `if(ly>0){ vec3 mapN=${at('mu', 'uNrmA')}.xyz*2.-1.; mapN.xy*=NS[ly-1]; normal=normalize(tbn*mapN); } ${zoneNormal}`); }, 'packed-solid');
  const card = (uv = 'vMapUv') => `texture(uCardA,vec3(${uv}.x,1.-${uv}.y,float(vCode&31)))`;
  const leaf = wrap(patch(new THREE.MeshStandardMaterial({ vertexColors: true, map: white, alphaTest: .42, side: THREE.DoubleSide, roughness: .75, envMapIntensity: .7 }), { leaf: 1 }), s => { Object.assign(s.uniforms, B); s.vertexShader = s.vertexShader.replace('float sw=uv.y*.035;', 'float sw=(vCode&31)>=8?0.:uv.y*.035;').replace('#include <project_vertex>', zoneWind + '\n#include <project_vertex>'); s.fragmentShader = s.fragmentShader.replace('#if NUM_DIR_LIGHTS > 0\n{ float thru', '#if NUM_DIR_LIGHTS > 0\n' + zoneThrough + '\n{ float thru');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${pars}uniform sampler2DArray uCardA;`).replace('#include <map_fragment>', `diffuseColor*=${card()};`).replace('textureSize(map,0)', 'textureSize(uCardA,0).xy').replace('#include <color_fragment>', 'diffuseColor.rgb*=vColor.rgb;'); }, 'packed-leaf');
  const dBody = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }), dLeaf = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: white, alphaTest: .42 });
  dBody.onBeforeCompile = plainBatch; dBody.customProgramCacheKey = () => 'packed-depth';
  dLeaf.onBeforeCompile = s => { plainBatch(s); Object.assign(s.uniforms, B); s.vertexShader = s.vertexShader.replace('#include <common>', CODE.head + '\nattribute vec4 color;').replace('#include <begin_vertex>', '#include <begin_vertex>\n' + CODE.set); s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${pars}uniform sampler2DArray uCardA;`).replace('#include <map_fragment>', `diffuseColor*=${card()};`); }; dLeaf.customProgramCacheKey = () => 'packed-leaf-depth';
  return [[body, dBody], [leaf, dLeaf]];
}
// the ground: two sizes of the same picture mixed by slow noise, so that it does not repeat
const soilCode = (a, b) => `vec4 a=${a},b=${b}; vec3 n=texture2D(uGrime,vWP.xz*.043).rgb,w=texture2D(uGrime,vWP.xz*.0119+.2).rgb; vec3 c=mix(a.rgb,b.rgb,smoothstep(.40,.60,n.b)); float l=dot(c,vec3(.3,.59,.11)); c=mix(c,vec3(l)*vec3(1.09,1.,.87),.35*smoothstep(.35,.75,w.b)); c=mix(vec3(l),c,1.12); c*=1.+(l-.62)*.9; c*=.80+.42*mix(n.b,w.b,.6); c*=1.-.16*w.g*n.b; diffuseColor.rgb*=c;`;

// groups: what the village builder made. tick: called now and then, so that the page can breathe.
// For every metre of the village: how far the middle of the nearest road is (red, 4 m = 1), and how much falls from the trees there (green).
function waysMap(roads, spline, trees) {
  const X = 1116, Z = 1122, d = new Uint8Array(X * Z * 2), put = (x, z, reach, f) => { for (let j = Math.max(0, Math.floor(z - reach)); j <= Math.min(Z - 1, z + reach); j++) for (let i = Math.max(0, Math.floor(x - reach)); i <= Math.min(X - 1, x + reach); i++) f((j * X + i) * 2, Math.hypot(i + .5 - x, j + .5 - z)); }; for (let i = 0; i < d.length; i += 2) d[i] = 255;
  for (const [, w, P] of roads) { let L = 0; for (let i = 1; i < P.length; i++) L += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); const n = Math.ceil(L / .4), s = Math.max(.6, Math.min(1.3, 4.7 / w)); for (let i = 0; i <= n; i++) { const [x, z] = spline(P, i / n); put(x + 696, z + 516, 4.2 / s, (o, r) => { const v = r * s / 4 * 255; if (v < d[o]) d[o] = v; }); } }
  for (const [x, , z] of trees) put(x + 696, z + 516, 4, (o, r) => { const v = 255 * Math.exp(-r * r / 4.5); if (v > d[o + 1]) d[o + 1] = v; });
  const t = new THREE.DataTexture(d, X, Z, THREE.RGFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; return t;
}
// how worn a house is, 0 (new) to 7 (old): known for some, a fixed chance number for the others
const worn = name => { if (/Temple|temple/.test(name)) return 0; if (/^West 03|^Home street - things on the west/.test(name)) return 1; if (/^East 03|^Home street/.test(name)) return 7; if (/^West 04/.test(name)) return 4; if (/^East 04/.test(name)) return 5; if (/\bnew\b|modern|hall, |Gram Panchayat|health/.test(name)) return 2; if (/old|ruin|mud|broken|fallen|shed/.test(name)) return 7; if (/wall/.test(name)) return 5; let h = 7; for (const c of name) h = (h * 31 + c.charCodeAt(0)) % 9973; return 2 + h % 6; };

export async function packVillage({ R, groups, T, TEX, CARDS, MATS, GR, SMALL, LITE, freed, tick }) {
  const solid = Object.keys(TEX), [[body, dBody], [leaf, dLeaf]] = materials(R, T, solid, CARDS, LITE, { value: waysMap(groups.roads, groups.spline, groups.trees) }), SIZE = LITE ? 75 : 160, regions = new Map(), chunks = [], root = new THREE.Group(); root.name = 'packed village';
  const code = (n, m, G) => { if (m.card) return CARDS.indexOf(m.card); const t = m.tex, g = /^hLeaf/.test(n) ? 0 : m.grime ?? (GR[t] || 0); return (t ? solid.indexOf(t) + 1 : 0) | (m.rough < .28 ? 0 : m.rough < .66 ? 1 : 2) << 5 | (m.metal > .4 ? 2 : m.metal > .12 ? 1 : 0) << 7 | (g < .1 ? 0 : g < .55 ? 1 : 2) << 9 | (SOIL.has(t) ? 1 : 0) << 11 | G.worn << 12; }; for (const G of groups.list) G.worn = worn(G.name);
  let n = 0; for (const G of groups.list) { if (++n % 12 === 0) await tick(n / groups.list.length * .5);
    const wide = (() => { let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (const k in G.parts) { const p = G.parts[k].p; for (let i = 0; i < p.length; i += 3) { a = Math.min(a, p[i]); b = Math.max(b, p[i]); c = Math.min(c, p[i + 2]); d = Math.max(d, p[i + 2]); } } return Math.max(b - a, d - c) > 60; })(), back = /Background|Ground/.test(G.name), bins = new Map();
    for (const name in G.parts) { const P = G.parts[name], m = MATS[name]; if (!P.i.length || m.car) continue; const s = SMALL.has(name) ? 1 : 0, cls = m.card ? 1 : 0, put = (k, x) => { let c = bins.get(k); if (!c) bins.set(k, c = { cls, small: s, G, cast: !back && (!s || !LITE), ground: /Ground/.test(G.name), far: G.far ? G.far * (LITE ? 1.1 : 1) : /^Poles and wires/.test(G.name) ? 170 : s ? LITE ? 30 : 50 : !wide ? 210 : /trees/.test(G.name) ? 170 : /vehicles|Yard house|poles/.test(G.name) ? 110 : /yards/.test(G.name) ? 150 : 210, tall: /tower/.test(G.name), items: [], box: new THREE.Box3() }); let it = c.items.at(-1); if (it?.P !== P) c.items.push(it = { P, name, tri: x === null ? null : [] }); if (x !== null) it.tri.push(x); };
      if (!wide) put(cls * 2 + s, null); else for (let i = 0; i < P.i.length; i += 3) { const a = P.i[i] * 3, b = P.i[i + 1] * 3, c = P.i[i + 2] * 3, x = Math.floor((P.p[a] + P.p[b] + P.p[c]) / 3 / TILE), z = Math.floor((P.p[a + 2] + P.p[b + 2] + P.p[c + 2]) / 3 / TILE); put((x + 500) * 4000 + (z + 500) * 4 + cls * 2 + s, i); } }
    for (const c of bins.values()) { const B = c.box, v = new V3(); for (const { P, tri } of c.items) if (tri) for (const i of tri) for (let j = 0; j < 3; j++) { const a = P.i[i + j] * 3; B.expandByPoint(v.set(P.p[a], P.p[a + 1], P.p[a + 2])); } else for (let i = 0; i < P.p.length; i += 3) B.expandByPoint(v.set(P.p[i], P.p[i + 1], P.p[i + 2]));
      B.getCenter(v); const k = c.cls + '|' + Math.floor(v.x / SIZE) + '|' + Math.floor(v.z / SIZE); (regions.get(k) || regions.set(k, { cls: c.cls, list: [] }).get(k)).list.push(c); chunks.push(c); } }
  await MeshoptSimplifier.ready; let most = 0; for (const r of regions.values()) for (const c of r.list) for (const { P } of c.items) most = Math.max(most, P.p.length / 3); const map = new Int32Array(most), meshes = []; n = 0; const col = new THREE.Color();
  for (const r of regions.values()) { if (++n % 4 === 0) await tick(.5 + n / regions.size * .5); let V = 0, I = 0;
    for (const c of r.list) for (const it of c.items) { const { P, tri } = it; I += tri ? tri.length * 3 : P.i.length; if (!tri) { V += P.p.length / 3; continue; } map.fill(-1, 0, P.p.length / 3); it.use = []; for (const i of tri) for (let j = 0; j < 3; j++) { const a = P.i[i + j]; if (map[a] < 0) { map[a] = it.use.length; it.use.push(a); } } V += it.use.length; }
    const p = new Float32Array(V * 3), nn = new Int8Array(V * 4), u = new Float32Array(V * 2), cc = new Uint16Array(V * 4), whole = V > 65535 ? new Uint32Array(I) : new Uint16Array(I), plain = []; let ix = whole, v = 0, i = 0;
    for (const c of r.list) { const v0 = v; c.start = i * ix.BYTES_PER_ELEMENT; for (const { P, name, tri, use } of c.items) { const m = MATS[name], q = code(name, m, c.G), k = tri ? use.length : P.p.length / 3; col.set(m.color);
        for (let j = 0; j < k; j++) { const a = tri ? use[j] : j, o = v + j; for (let w = 0; w < 3; w++) { p[o * 3 + w] = P.p[a * 3 + w]; nn[o * 4 + w] = P.n[a * 3 + w] * 127; } u[o * 2] = P.u[a * 2]; u[o * 2 + 1] = P.u[a * 2 + 1]; cc[o * 4] = Math.min(1, col.r * (P.c ? P.c[a * 3] : 1)) * 65535; cc[o * 4 + 1] = Math.min(1, col.g * (P.c ? P.c[a * 3 + 1] : 1)) * 65535; cc[o * 4 + 2] = Math.min(1, col.b * (P.c ? P.c[a * 3 + 2] : 1)) * 65535; cc[o * 4 + 3] = q; }
        if (tri) { use.forEach((a, j) => map[a] = j); for (const t of tri) for (let j = 0; j < 3; j++) ix[i++] = map[P.i[t + j]] + v; } else for (let j = 0; j < P.i.length; j++) ix[i++] = P.i[j] + v; v += k; } c.count = i - c.start / ix.BYTES_PER_ELEMENT; c.items = null; const from = i - c.count;
      if (r.cls) { // leaves: mixed like cards, so that the first half of them is still a whole tree
        const q = Math.floor(c.count / 6); let s = 7; const t = new Uint32Array(6); for (let a = q - 1; a > 0; a--) { s = s * 16807 % 2147483647; const b = s % (a + 1), A = from + a * 6, B = from + b * 6; t.set(ix.subarray(A, A + 6)); ix.copyWithin(A, B, B + 6); ix.set(t, B); } c.start2 = c.start; c.count2 = Math.ceil(q * .55) * 6; }
      else if (c.count > 600) { // houses: a plainer shape of the same points for far away, never more than 4 cm off
        const own = new Uint32Array(c.count); for (let a = 0; a < c.count; a++) own[a] = ix[from + a] - v0; const [out] = MeshoptSimplifier.simplify(own, p.subarray(v0 * 3, v * 3), 3, 0, .04, ['ErrorAbsolute', 'Prune']); if (out.length < c.count * .85) { for (let a = 0; a < out.length; a++) out[a] += v0; plain.push([c, out]); } } }
    { const more = plain.reduce((a, [, o]) => a + o.length, 0); ix = new whole.constructor(I + more); ix.set(whole); for (const [c, o] of plain) { ix.set(o, i); c.start2 = i * ix.BYTES_PER_ELEMENT; c.count2 = o.length; i += o.length; } }
    const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.BufferAttribute(p, 3)); b.setAttribute('normal', new THREE.BufferAttribute(nn, 4, true)); b.setAttribute('uv', new THREE.BufferAttribute(u, 2)); b.setAttribute('color', new THREE.BufferAttribute(cc, 4, true)); b.setIndex(new THREE.BufferAttribute(ix, 1));
    const box = r.list.reduce((a, c) => a.union(c.box), new THREE.Box3()); b.boundingBox = box; b.boundingSphere = box.getBoundingSphere(new THREE.Sphere()); freed(b);
    const o = new THREE.Mesh(b, r.cls ? leaf : body), N = r.list.length, set = () => ({ at: new Int32Array(N), n: new Int32Array(N), k: 0 }); o.customDepthMaterial = r.cls ? dLeaf : dBody; o.isBatchedMesh = true; o._colorsTexture = null; o.frustumCulled = o.matrixAutoUpdate = false; o.castShadow = r.list.some(c => c.cast); o.receiveShadow = true; o.name = r.cls ? 'leaves' : 'solid';
    o.eye = set(); o.sun = set(); o.list = r.list; o.box = box; const use = s => { o._multiDrawStarts = s.at; o._multiDrawCounts = s.n; o._multiDrawCount = s.k; }; use(o.eye); o.onBeforeShadow = () => use(o.sun); o.onBeforeRender = () => use(o.skip?.() ? { at: o.eye.at, n: o.eye.n, k: 0 } : o.eye); root.add(o); meshes.push(o); }
  root.matrixAutoUpdate = root.matrixWorldAutoUpdate = false;
  const L = [], fill = (o, s, pos, k, see, sun) => { L.length = 0; if (o.box.distanceToPoint(pos) < 210 * k && (!see || see.intersectsBox(o.box))) for (const c of o.list) { if (sun && !c.cast) continue; const d = c.box.distanceToPoint(pos); if (d < (c.tall ? 210 : c.far) * k && (!see || see.intersectsBox(c.box))) { c.d = d + (c.ground ? 60 : 0); L.push(c); } } if (!sun) L.sort((a, b) => a.d - b.d); s.k = L.length; for (let i = 0; i < L.length; i++) { const c = L[i], plain = c.count2 !== undefined && (sun && LITE) || c.count2 !== undefined && c.d - (c.ground ? 60 : 0) > PLAIN(LITE) * (k > .7 ? 1.3 : 1); s.at[i] = plain ? c.start2 : c.start; s.n[i] = plain ? c.count2 : c.count; } return L.length ? L[0].d : 1e9; };
  return { root, meshes, chunks, leaves: meshes.filter(o => o.material === leaf), body, leaf,
    // what the camera sees; see = null takes everything around
    eye(pos, k, see) { for (const o of meshes) { o.near = fill(o, o.eye, pos, k, see, false) + (o.material === leaf ? 500 : 0); o.visible = o.eye.k > 0; } },
    // what throws a shadow into the lit square
    sun(pos, k, see) { for (const o of meshes) { if (o.castShadow) fill(o, o.sun, pos, k, see, true); else o.sun.k = 0; o.visible = o.sun.k > 0 || o.eye.k > 0; } },
    // the nearest piece that the graphics chip does not have yet: visible for one picture with nothing to draw, which sends its data
    send(pos, reach) { let b = null, m = reach; for (const o of meshes) if (!o.sent) { const d = o.box.distanceToPoint(pos); if (o.visible) o.sent = true; else if (d < m) { m = d; b = o; } } if (b) { b.sent = true; b.visible = true; } },
    // once, while loading: send everything to the graphics chip
    all() { for (const o of meshes) o.visible = true; } };
}
