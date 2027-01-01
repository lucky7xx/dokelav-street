// The realistic surfaces and leaves of the home street: node tools/build-street.mjs
// Surfaces: CC0 photos from Poly Haven, or your own photo: put photos/<layer>.jpg and it is used for the colour of that layer.
// Every layer gets three pictures: _c colour, _n bumps, _a (red: shade in the cracks, green: roughness, blue: height, or how much paint is left).
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.join(import.meta.dirname, ".."), CACHE = path.join(ROOT, "source/polyhaven"), TO = path.join(ROOT, "public/game/tex");
// layer: [Poly Haven name, old picture whose average colour it takes over, how much of the photo's own colour stays, what blue means]
export const LAYERS = {
  road: ["dirt_floor", "dirt", 0.75, "height"],
  gravel: ["gravelly_sand", "dirt", 0.7, "height"],
  litter: ["dry_decay_leaves", null, 1, "height"],
  plaster: ["grey_plaster_03", "plaster", 0.5, "height"],
  peel: ["peeling_painted_wall", "plaster", 0.25, "paint"],
  concrete: ["cracked_concrete_02", "concrete", 0.6, "height"],
  worn: ["concrete_floor_damaged_01", "concrete", 0.6, "height"],
  brick: ["brick_wall_006", "brick", 1, "height"],
  wood: ["wood_peeling_paint_weathered", "wood", 0.25, "paint"],
  rust: ["rusty_metal_04", "rust", 1, "height"],
  bark: ["bark_brown_02", "bark", 0.5, "height"],
};
const agent = { headers: { "User-Agent": "asset-script/1.0" } };
fs.mkdirSync(CACHE, { recursive: true });
for (const d of ["st", "m/st"]) fs.mkdirSync(path.join(TO, d), { recursive: true });

async function fetched(name, kind) {
  const file = path.join(CACHE, `${name}_${kind}.jpg`);
  if (!fs.existsSync(file)) {
    const r = await fetch(`https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/${name}/${name}_${kind}_1k.jpg`, agent);
    if (!r.ok) throw new Error(`${name} ${kind}: ${r.status}`);
    fs.writeFileSync(file, Buffer.from(await r.arrayBuffer()));
  }
  return file;
}
const N = 1024;
const pixels = async (src, blur) => { let s = sharp(src).resize(N, N, { fit: "cover" }).removeAlpha().toColourspace("srgb"); if (blur) s = s.blur(blur); return s.raw().toBuffer(); };
const write = async (buf, name, ch, q, phoneQ) => {
  const img = () => sharp(buf, { raw: { width: N, height: N, channels: ch } });
  const opt = { alphaQuality: 90, exact: true, effort: 5, smartSubsample: true };
  await img().webp({ quality: q, ...opt }).toFile(path.join(TO, name + ".webp"));
  await img().resize(512, 512).webp({ quality: phoneQ, ...opt }).toFile(path.join(TO, "m", name + ".webp"));
};
const clamp = (v) => (v < 0 ? 0 : v > 255 ? 255 : v), mean = (p) => { const m = [0, 0, 0]; for (let i = 0; i < p.length; i += 3) for (let c = 0; c < 3; c++) m[c] += p[i + c]; return m.map((v) => (v * 3) / p.length); };

async function surface(layer, [name, like, keep, blue]) {
  const own = ["jpg", "jpeg", "png", "webp"].map((e) => path.join(ROOT, "photos", `${layer}.${e}`)).find((f) => fs.existsSync(f));
  const [dif, nor, arm, dis] = await Promise.all([fetched(name, "diff"), fetched(name, "nor_gl"), fetched(name, "arm"), blue === "height" ? fetched(name, "disp") : null]);
  const c = await pixels(own ?? dif), low = await pixels(own ?? dif, 90), a = await pixels(arm), raw = await pixels(dif), h = dis && (await pixels(dis));
  const target = like ? mean(await pixels(path.join(ROOT, "street/tex", like + ".jpg"))) : null, avg = mean(c), out = Buffer.alloc(c.length);
  let lo = 255, hi = 0; if (h) for (let i = 0; i < h.length; i += 97 * 3) { lo = Math.min(lo, h[i]); hi = Math.max(hi, h[i]); }
  for (let i = 0; i < c.length; i += 3) {
    const r = [0, 1, 2].map((k) => (c[i + k] / avg[k]) * (avg[k] / Math.max(low[i + k], 4)) ** 0.5), l = r[0] * 0.3 + r[1] * 0.59 + r[2] * 0.11; // photos are never lit evenly: take half of that out
    for (let k = 0; k < 3; k++) out[i + k] = clamp(target ? (l + (r[k] - l) * keep) * target[k] : c[i + k]);
    if (blue === "paint") { const [R, G, B] = [raw[i], raw[i + 1], raw[i + 2]]; a[i + 2] = layer === "wood" ? clamp(128 + (B - R) * 5 + 40) : clamp(((R - (G + B) / 2) / Math.max(R, 30)) * 900 - 60); } else a[i + 2] = clamp(((h[i] - lo) / Math.max(1, hi - lo)) * 255);
  }
  await write(out, `st/${layer}_c`, 3, 82, 78); await write(await pixels(nor), `st/${layer}_n`, 3, 83, 76); await write(a, `st/${layer}_a`, 3, 78, 74);
  console.log(layer, own ? "from your photo" : "from Poly Haven " + name);
}

// ---------- leaves, cut out of photographed plants (Poly Haven models shrub_01, shrub_02, tree_small_02) ----------
const PLANT = path.join(ROOT, "source/2-textures-plants/tmp/ph/gl");
// one leaf: file, box around it in the picture, and its outline: widest part (0 tip .. 1 stem), fullness
const LEAF = {
  n1: ["shrub_02/1k/textures/shrub_02_diff_1k.jpg", 522, 318, 120, 540, 0.55, 0.9], n2: ["shrub_02/1k/textures/shrub_02_diff_1k.jpg", 180, 300, 130, 560, 0.55, 0.85],
  t1: ["tree_small_02/1k/textures/tree_small_02_leaves_diff_1k.jpg", 236, 424, 190, 92, 0, 0], t2: ["tree_small_02/1k/textures/tree_small_02_leaves_diff_1k.jpg", 246, 548, 180, 100, 0, 0],
  y1: ["shrub_01/1k/textures/shrub_01_diff_1k.jpg", 20, 590, 230, 300, 0.62, 1], g1: ["shrub_01/1k/textures/shrub_01_diff_1k.jpg", 210, 420, 260, 340, 0.6, 1],
};
const cut = {};
async function leaf(id) {
  if (cut[id]) return cut[id];
  const [f, x, y, w, h, wide, full] = LEAF[id], side = wide === 0; // the leaves of the tree lie on their side, stem to the right
  let img = sharp(path.join(PLANT, f)).extract({ left: x, top: y, width: w, height: h });
  if (side) img = sharp(await img.png().toBuffer()).rotate(90); // now the stem points down
  const [W, H] = side ? [h, w] : [w, h], p = [];
  const k = side ? 0.5 : wide, e = side ? 0.96 : full;
  for (let s = 0; s <= 40; s++) { const t = s / 40, u = t < k ? t / k : 1 - (t - k) / (1 - k); p.push([t, Math.sin((u * Math.PI) / 2) ** (side ? 0.8 : 1.05) * 0.5 * e]); }
  const d = [...p.map(([t, r]) => [W * (0.5 + r), t * H]), ...p.reverse().map(([t, r]) => [W * (0.5 - r), t * H])].map((q) => q.map((v) => v.toFixed(1)).join(",")).join(" ");
  const mask = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><polygon points="${d}" fill="#fff"/></svg>`);
  const { data } = await sharp(await sharp(await img.png().toBuffer()).ensureAlpha().composite([{ input: mask, blend: "dest-in" }]).png().toBuffer()).raw().toBuffer({ resolveWithObject: true });
  if (side) for (let i = 0; i < data.length; i += 4) if (Math.max(data[i], data[i + 1], data[i + 2]) < 62) data[i + 3] = 0; // the black around the leaf
  return (cut[id] = { buf: await sharp(data, { raw: { width: W, height: H, channels: 4 } }).png().toBuffer(), W, H });
}
let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
// a leaf whose stem is at (x, y), pointing along angle a (0 = up), len pixels long
async function put(list, id, x, y, a, len, wide = 1, light = 1, hue = 0, sat = 1) {
  const { buf, W, H } = await leaf(id), h = Math.max(4, Math.round(len)), w = Math.max(3, Math.round(((len * W) / H) * wide));
  const r = await sharp(await sharp(buf).resize(w, h, { fit: "fill" }).modulate({ brightness: light, saturation: sat, hue: Math.round(hue + 360) % 360 }).png().toBuffer()).rotate((a * 180) / Math.PI, { background: "#0000" }).png().toBuffer({ resolveWithObject: true });
  const cx = x + Math.sin(a) * (h / 2), cy = y - Math.cos(a) * (h / 2), left = Math.round(cx - r.info.width / 2), top = Math.round(cy - r.info.height / 2);
  if (left >= 0 && top >= 0 && left + r.info.width <= N && top + r.info.height <= N) list.push({ input: r.data, left, top });
}
const twig = (pts, w, col) => `<polyline points="${pts.map((p) => p.map((v) => v.toFixed(1)).join(",")).join(" ")}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const CARDS = {
  // neem: every leaf is a thin stalk with six pairs of narrow, slightly bent leaflets; seven such leaves on a twig
  async neem(list) {
    let svg = twig([[512, 1020], [506, 800], [518, 560], [512, 400]], 9, "#6b5a41");
    const S = [[506, 830, -1.25, 400], [512, 790, 1.2, 410], [512, 690, -0.85, 430], [516, 640, 0.9, 430], [516, 560, -0.45, 430], [516, 520, 0.5, 430], [512, 420, 0.04, 380]], leaves = [];
    for (const [x, y, a0, L] of S) { const P = []; let px = x, py = y, a = a0; for (let i = 0; i <= 12; i++) { P.push([px, py, a]); px += Math.sin(a) * L / 12; py -= Math.cos(a) * L / 12; a += Math.sign(a0) * 0.045; }
      svg += twig(P.map((p) => p.slice(0, 2)), 3.4, "#7d8a45");
      for (let i = 2; i <= 12; i += 1.3) { const q = P[Math.floor(i)], big = Math.sin(0.55 + (i / 12) * 2.1) * 148 + rnd() * 14; for (const s of [-1, 1]) leaves.push([rnd() < 0.5 ? "n1" : "n2", q[0], q[1], q[2] + s * (1.02 - i * 0.035) + (rnd() - 0.5) * 0.2, big]); }
      const e = P[12]; leaves.push(["n1", e[0], e[1], e[2], 128]); }
    list.push({ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${N}" height="${N}">${svg}</svg>`), left: 0, top: 0 });
    for (const [id, x, y, a, l] of leaves) await put(list, id, x, y, a, l, 1.3, 0.85 + rnd() * 0.45, -2 + rnd() * 12, 1.9);
  },
  // a bush twig with round leaves
  async sprig(list) {
    let svg = ""; const T = [[[512, 1020], [500, 700], [520, 400], [505, 170]], [[508, 860], [380, 660], [300, 470], [262, 330]], [[504, 780], [640, 600], [735, 430], [770, 290]], [[512, 620], [420, 440], [396, 260]]], leaves = [];
    for (const P of T) { svg += twig(P, 7, "#6a5b40"); for (let j = 0; j < P.length - 1; j++) for (let i = 0; i < 4; i++) { if (!j && i < 2 && P === T[0]) continue; const t = i / 4, x = P[j][0] + (P[j + 1][0] - P[j][0]) * t, y = P[j][1] + (P[j + 1][1] - P[j][1]) * t, a = Math.atan2(P[j + 1][0] - P[j][0], P[j][1] - P[j + 1][1]); for (const s of [-1, 1]) leaves.push([x, y, a + s * (0.7 + rnd() * 0.5)]); } const e = P.at(-1); leaves.push([e[0], e[1], rnd() - 0.5]); }
    list.push({ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${N}" height="${N}">${svg}</svg>`), left: 0, top: 0 });
    for (const [x, y, a] of leaves) await put(list, rnd() < 0.5 ? "t1" : "t2", x, y, a, 135 + rnd() * 45, 1, 0.9 + rnd() * 0.4, -18 + rnd() * 12, 1.25);
  },
  // fallen leaves, seen from above: mostly dry neem leaflets
  async fallen(list) {
    for (let i = 0; i < 120; i++) { const r = Math.sqrt(rnd()) * 430, b = rnd() * 6.283, x = 512 + Math.cos(b) * r, y = 512 + Math.sin(b) * r, k = rnd(); if (k < 0.12) await put(list, "y1", x, y, rnd() * 6.28, 60 + rnd() * 30, 1, 0.8 + rnd() * 0.3, 0, 0.8); else await put(list, rnd() < 0.5 ? "n1" : "n2", x, y, rnd() * 6.28, 62 + rnd() * 34, 1.1, k < 0.25 ? 1.1 : 0.9 + rnd() * 0.6, k < 0.25 ? 0 : -52 + rnd() * 14, k < 0.25 ? 1.5 : 1.5); }
  },
};
async function card(name) {
  const list = []; await CARDS[name](list);
  const p = await sharp({ create: { width: N, height: N, channels: 4, background: "#0000" } }).composite(list).raw().toBuffer();
  const m = [0, 0, 0]; let n = 0; for (let i = 0; i < p.length; i += 4) if (p[i + 3] > 200) { n++; for (let k = 0; k < 3; k++) m[k] += p[i + k]; }
  for (let i = 0; i < p.length; i += 4) if (p[i + 3] < 40) for (let k = 0; k < 3; k++) p[i + k] = m[k] / n; // no dark edges when the picture is made small
  await write(p, name, 4, 88, 80); console.log("leaves:", name, Math.round((n / N / N) * 100) + "% covered", m.map((v) => Math.round(v / n)).join());
}

if (process.argv[2] !== "leaves") await Promise.all(Object.entries(LAYERS).map(([k, v]) => surface(k, v)));
for (const n of Object.keys(CARDS)) await card(n);
