// Makes the people in public/game/char from the originals in street/char (which are never changed).
//   node tools/build-characters.mjs            all of them
//   node tools/build-characters.mjs me m/me    only these
// Shapes: Meshopt. Pictures: KTX2. Phones ("m/") get fewer triangles. Every person also gets "far": one light mesh with the
// colours in its points, for people who are far away and for all shadows.
import fs from "node:fs";
import path from "node:path";
import { execFile } from "node:child_process";
import { NodeIO } from "@gltf-transform/core";
import { EXTMeshoptCompression, KHRMeshQuantization, KHRTextureBasisu } from "@gltf-transform/extensions";
import { compactPrimitive, meshopt, prune, resample } from "@gltf-transform/functions";
import { encodeToKTX2 } from "ktx2-encoder";
import { MeshoptEncoder, MeshoptSimplifier } from "meshoptimizer";
import sharp from "sharp";

const ROOT = path.join(import.meta.dirname, "..");
const PEOPLE = ["me", "man", "man2", "woman", "girl", "elder", "kaka"];
const ALL = [...PEOPLE, "baby"].flatMap((n) => [n, "m/" + n]);

// How much of each part a phone keeps. strands: whole hairs are left out, the rest is made simpler.
const PHONE = {
  me: { skin: 0.4, chain: 0.2, strands: 0.78, eye: 0.5, cuff: 0.6, shirt: 0.8, pants: 0.8 },
  baby: { skin: 0.17, shirt: 0.2, pants: 0.2, limb: 0.2, trim: 0.25, eye: 0.4, strands: 0.2 },
  other: { skin: 0.75, eye: 0.4, glass: 0.3, leather: 0.6 },
};
// The places in "far" whose colour the game chooses for every person. Same order as FAR in people.js.
const SLOTS = ["skin", "eye", "shirt", "pants", "locks", "leather", "zari", "hair", "cuff", "bun"];
const FAR_TRIANGLES = 2200;

const raw = async (buf, size) => {
  let s = sharp(buf).ensureAlpha();
  if (size) s = s.resize(size[0], size[1]);
  const { data, info } = await s.raw().toBuffer({ resolveWithObject: true });
  return { data: new Uint8Array(data), width: info.width, height: info.height };
};
const linear = (v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);

function simplify(prim, ratio, error = 0.3) {
  const index = new Uint32Array(prim.getIndices().getArray());
  const pos = new Float32Array(prim.getAttribute("POSITION").getArray());
  const nor = new Float32Array(prim.getAttribute("NORMAL").getArray());
  const uv = new Float32Array(prim.getAttribute("TEXCOORD_0").getArray());
  const n = pos.length / 3, attr = new Float32Array(n * 5);
  for (let i = 0; i < n; i++) attr.set([nor[i * 3], nor[i * 3 + 1], nor[i * 3 + 2], uv[i * 2], uv[i * 2 + 1]], i * 5);
  const want = Math.floor((index.length * ratio) / 3) * 3;
  const [out] = MeshoptSimplifier.simplifyWithAttributes(index, pos, 3, attr, 5, [0.15, 0.15, 0.15, 0.4, 0.4], null, want, error, []);
  return out;
}

// keep whole hairs, spread evenly
function thin(prim, ratio) {
  const ix = prim.getIndices().getArray(), n = prim.getAttribute("POSITION").getCount(), up = Int32Array.from({ length: n }, (_, i) => i);
  const top = (i) => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; };
  for (let i = 0; i < ix.length; i += 3) { up[top(ix[i])] = top(ix[i + 1]); up[top(ix[i + 2])] = top(ix[i + 1]); }
  const order = new Map(), out = [];
  for (let i = 0; i < ix.length; i += 3) { const t = top(ix[i]); if (!order.has(t)) order.set(t, order.size); const k = order.get(t); if (Math.floor((k + 1) * ratio) > Math.floor(k * ratio)) out.push(ix[i], ix[i + 1], ix[i + 2]); }
  return new Uint32Array(out);
}

const setIndex = (doc, prim, index) => {
  prim.setIndices(doc.createAccessor().setType("SCALAR").setArray(index).setBuffer(doc.getRoot().listBuffers()[0]));
  compactPrimitive(prim);
};

async function addFar(doc) {
  const parts = [], root = doc.getRoot();
  for (const node of root.listNodes()) for (const prim of node.getMesh()?.listPrimitives() ?? []) {
    const name = prim.getMaterial().getName();
    const slot = SLOTS.indexOf(name.startsWith("hair") ? "hair" : name === "strands" ? "-" : /^shirt/.test(name) ? "shirt" : name);
    if (slot < 0 || name === "zari" || name === "hair1" || name === "hair2" || name === "hair3") continue;
    const tex = prim.getMaterial().getBaseColorTexture(), img = tex && (await raw(tex.getImage(), [256, 256]));
    parts.push({ prim, slot, img, name });
  }
  const P = [], N = [], C = [], U = [], J = [], W = [], I = [];
  for (const { prim, slot, img, name } of parts) {
    const get = (k) => prim.getAttribute(k), ix = prim.getIndices().getArray(), base = P.length / 3, uv = get("TEXCOORD_0"), n = uv.getCount();
    const at = (u, v) => { const w = (x) => Math.min(255, Math.floor((x - Math.floor(x)) * 256)); return (w(v) * 256 + w(u)) * 4; };
    const alpha = [];
    for (let i = 0; i < n; i++) {
      P.push(...get("POSITION").getElement(i, [])); N.push(...get("NORMAL").getElement(i, [])); J.push(...get("JOINTS_0").getElement(i, [])); W.push(...get("WEIGHTS_0").getElement(i, []));
      const c = get("COLOR_0").getElement(i, []), [u, v] = uv.getElement(i, []), o = at(u, v);
      const k = name === "eye" ? [0.22, 0.17, 0.14] : img ? [0, 1, 2].map((q) => linear(img.data[o + q])) : [1, 1, 1];
      alpha.push(img ? img.data[o + 3] : 255); C.push(c[0] * k[0], c[1] * k[1], c[2] * k[2], 1); U.push((slot + 0.5) / 16, 0.5);
    }
    for (let i = 0; i < ix.length; i += 3) if (name !== "locks" || alpha[ix[i]] + alpha[ix[i + 1]] + alpha[ix[i + 2]] > 300) I.push(ix[i] + base, ix[i + 1] + base, ix[i + 2] + base);
  }
  const pos = new Float32Array(P), attr = new Float32Array((P.length / 3) * 4);
  for (let i = 0; i < P.length / 3; i++) attr.set([C[i * 4], C[i * 4 + 1], C[i * 4 + 2], U[i * 2] * 16], i * 4);
  const [out] = MeshoptSimplifier.simplifyWithAttributes(new Uint32Array(I), pos, 3, attr, 4, [0.6, 0.6, 0.6, 1], null, FAR_TRIANGLES * 3, 0.05, ["Permissive"]);
  const buf = root.listBuffers()[0], acc = (type, a) => doc.createAccessor().setType(type).setArray(a).setBuffer(buf);
  const prim = doc.createPrimitive().setMaterial(doc.createMaterial("far")).setIndices(acc("SCALAR", out)).setAttribute("POSITION", acc("VEC3", pos)).setAttribute("NORMAL", acc("VEC3", new Float32Array(N))).setAttribute("COLOR_0", acc("VEC4", new Float32Array(C))).setAttribute("TEXCOORD_0", acc("VEC2", new Float32Array(U))).setAttribute("JOINTS_0", acc("VEC4", new Uint8Array(J))).setAttribute("WEIGHTS_0", acc("VEC4", new Float32Array(W)));
  compactPrimitive(prim);
  const like = root.listNodes().find((n) => n.getMesh() && n.getSkin()), parent = root.listNodes().find((n) => n.listChildren().includes(like));
  const node = doc.createNode("far").setMesh(doc.createMesh("far").addPrimitive(prim)).setSkin(like.getSkin()).setTranslation(like.getTranslation()).setRotation(like.getRotation()).setScale(like.getScale());
  if (parent) parent.addChild(node); else root.listScenes()[0].addChild(node);
  return out.length / 3;
}

async function build(name) {
  const phone = name.startsWith("m/"), who = name.replace("m/", ""), src = path.join(ROOT, "street/char", (phone && who !== "baby" ? "m/" : "") + who + ".glb");
  await Promise.all([MeshoptEncoder.ready, MeshoptSimplifier.ready]);
  const io = new NodeIO().registerExtensions([EXTMeshoptCompression, KHRMeshQuantization, KHRTextureBasisu]).registerDependencies({ "meshopt.encoder": MeshoptEncoder });
  const doc = await io.read(src);
  const tri = () => doc.getRoot().listMeshes().flatMap((m) => m.listPrimitives()).reduce((s, p) => s + p.getIndices().getCount() / 3, 0), before = tri();
  const far = who === "baby" ? 0 : await addFar(doc);
  if (phone) {
    const keep = PHONE[who] ?? PHONE.other;
    for (const m of doc.getRoot().listMeshes()) for (const p of m.listPrimitives()) { const n = p.getMaterial().getName(), r = keep[n]; if (r && n !== "far") setIndex(doc, p, n === "strands" ? thin(p, r) : simplify(p, r)); }
  }
  for (const a of doc.getRoot().listAnimations()) a.dispose(); // movement is shared by everybody: tools/build-motion.mjs
  const used = new Map();
  for (const m of doc.getRoot().listMaterials()) { if (m.getBaseColorTexture()) used.set(m.getBaseColorTexture(), "colour"); if (m.getNormalTexture()) used.set(m.getNormalTexture(), "normal"); }
  const log = console.log; console.log = () => {}; // the encoder talks a lot
  for (const [t, kind] of used) {
    let image = t.getImage();
    const meta = await sharp(image).metadata();
    if (phone && who === "baby") image = await sharp(image).resize(512, 512).webp({ quality: 95 }).toBuffer();
    const fine = kind === "normal" || (who === "me" && !phone && meta.width >= 2048); // best quality for the player's own skin and for bumps
    const k = await encodeToKTX2(new Uint8Array(image), { isUASTC: fine, needSupercompression: fine, enableRDO: fine, rdoQualityLevel: kind === "normal" ? 2 : 1.5, qualityLevel: 230, compressionLevel: 2, generateMipmap: true, isPerceptual: kind === "colour", isSetKTX2SRGBTransferFunc: kind === "colour", imageDecoder: (b) => raw(b) });
    t.setImage(k).setMimeType("image/ktx2");
  }
  console.log = log;
  doc.createExtension(KHRTextureBasisu).setRequired(true);
  await doc.transform(resample(), prune({ keepAttributes: true, keepLeaves: true }), meshopt({ encoder: MeshoptEncoder, level: "medium", quantizationVolume: "scene" }));
  const out = path.join(ROOT, "public/game/char", name + ".glb");
  fs.mkdirSync(path.dirname(out), { recursive: true });
  await io.write(out, doc);
  const mb = (f) => (fs.statSync(f).size / 1e6).toFixed(2);
  console.log(`${name}: ${mb(src)} -> ${mb(out)} MB, triangles ${before} -> ${tri() - far}, far ${far}, skins ${doc.getRoot().listSkins().length}`);
}

const names = process.argv.slice(2);
if (names.length === 1) await build(names[0]);
else {
  // a few at a time, each in its own process
  const todo = names.length ? [...names] : [...ALL];
  const work = async () => { for (let n; (n = todo.shift()); ) await new Promise((ok, no) => execFile(process.execPath, [import.meta.filename, n], { maxBuffer: 1e9 }, (e, out, err) => { process.stdout.write(out.split("\n").filter((l) => l.startsWith(n)).join("\n") + "\n"); if (e) no(new Error(err.slice(-800))); else ok(); })); };
  await Promise.all([work(), work(), work(), work()]);
}
