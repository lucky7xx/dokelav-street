// Puts Three.js next to the game, so that nothing comes from another website: node tools/build-three.mjs
// Only the add-ons that the game uses. GTAOPass was taken out of Three.js after r160, so its old files are kept in tools/three-r160.
import fs from "node:fs";
import path from "node:path";
import { build } from "esbuild";

const ROOT = path.join(import.meta.dirname, ".."), OUT = path.join(ROOT, "public/game/lib/three"), JSM = path.join(ROOT, "node_modules/three/examples/jsm"), OLD = path.join(ROOT, "tools/three-r160");
fs.rmSync(OUT, { recursive: true, force: true });
const ADDONS = ["libs/meshopt_decoder.module.js", "loaders/GLTFLoader.js", "loaders/KTX2Loader.js", "postprocessing/EffectComposer.js", "postprocessing/OutputPass.js", "postprocessing/RenderPass.js", "utils/BufferGeometryUtils.js", "utils/SkeletonUtils.js"];
const common = { bundle: true, format: "esm", minify: true, target: "es2022", legalComments: "inline", logLevel: "warning" };
await build({ ...common, entryPoints: [path.join(ROOT, "node_modules/three/build/three.module.js")], outfile: path.join(OUT, "three.js") });
// the old pass asks for a few files that are still in Three.js
const old = { name: "old", setup(b) { b.onResolve({ filter: /^\.\.?\// }, (a) => { if (!a.importer.startsWith(OLD)) return; const f = path.resolve(a.resolveDir, a.path); return { path: fs.existsSync(f) ? f : path.join(JSM, path.relative(OLD, f)) }; }); } };
await build({ ...common, external: ["three"], splitting: true, outdir: OUT, outbase: JSM, plugins: [old], entryPoints: [...ADDONS.map((f) => ({ in: path.join(JSM, f), out: f.replace(/\.js$/, "") })), { in: path.join(OLD, "postprocessing/GTAOPass.js"), out: "postprocessing/GTAOPass" }] });
const basis = path.join(ROOT, "public/game/lib/basis"); fs.mkdirSync(basis, { recursive: true });
for (const f of ["basis_transcoder.js", "basis_transcoder.wasm"]) fs.copyFileSync(path.join(JSM, "libs/basis", f), path.join(basis, f));
const size = (d) => fs.readdirSync(d, { withFileTypes: true }).reduce((s, e) => s + (e.isDirectory() ? size(path.join(d, e.name)) : fs.statSync(path.join(d, e.name)).size), 0);
console.log("three", JSON.parse(fs.readFileSync(path.join(ROOT, "node_modules/three/package.json"))).version, (size(OUT) / 1e3).toFixed(0) + " KB");
