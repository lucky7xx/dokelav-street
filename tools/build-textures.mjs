// Makes the pictures in public/game/tex from the originals in street/tex (which are never changed): node tools/build-textures.mjs
// light*.png are measurements, not photos: they are kept almost exact (at most 2 steps of 255 away).
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.join(import.meta.dirname, ".."), FROM = path.join(ROOT, "street/tex"), TO = path.join(ROOT, "public/game/tex");
const SKIP = new Set(["shirt_n.jpg", "weave.jpg"]); // the game does not use these
let a = 0, b = 0;
const one = async (dir, f) => {
  const src = fs.readFileSync(path.join(FROM, dir, f)), phone = dir === "m";
  const how = /^light/.test(f) ? { nearLossless: true, quality: 60, effort: 3 } : { quality: /_n\./.test(f) ? (phone ? 88 : 92) : phone ? 84 : 90, alphaQuality: 100, effort: 5, exact: true, smartSubsample: true };
  const out = await sharp(src).webp(how).toBuffer();
  fs.mkdirSync(path.join(TO, dir), { recursive: true });
  fs.writeFileSync(path.join(TO, dir, f.replace(/\.\w+$/, ".webp")), out);
  a += src.length; b += out.length;
};
const jobs = ["", "m"].flatMap((d) => fs.readdirSync(path.join(FROM, d)).filter((f) => /\.(jpg|png)$/.test(f) && !SKIP.has(f)).map((f) => [d, f]));
await Promise.all(Array.from({ length: 6 }, async () => { for (let j; (j = jobs.pop()); ) await one(...j); }));
console.log(`textures: ${(a / 1e6).toFixed(1)} -> ${(b / 1e6).toFixed(1)} MB`);
