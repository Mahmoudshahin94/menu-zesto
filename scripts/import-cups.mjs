// Turns generated/real product photos into menu cut-outs.
//
//   1. Put images in cup-photos/, named by item key: hot_1.png, iced_3.jpg, desserts_2.webp …
//      (keys are <category>_<order> from db/zesto-menu.json — see CUP-PROMPTS.md)
//   2. node scripts/import-cups.mjs            → public/items/<key>.png (+ points the item at it)
//      node scripts/import-cups.mjs --logo     → also stamps the Zesto logo on cups that lack it
//   3. npm run seed:db                         → loads the new image paths into Neon
//
// Background removal uses macOS's built-in subject lifting (scripts/cutout.swift, macOS 14+).
// Desserts always get a small Zesto badge in the corner; drinks get the logo only with --logo.
import { readdirSync, readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { tmpdir } from "node:os";
import { join, parse } from "node:path";
import sharp from "sharp";

const IN = "cup-photos";
const OUT = "public/items";
const SIZE = 600; // output canvas
const PAD = 24; // transparent margin around the subject
/** Tallest subject expected, as a share of its photo's height (Gemini shots run 0.6–0.87). */
const FRAME = 0.9;
const addLogo = process.argv.includes("--logo");

if (!existsSync(IN)) {
  console.error(`No ${IN}/ folder. Create it and add images named like hot_1.png`);
  process.exit(1);
}
mkdirSync(OUT, { recursive: true });

// Compile the Vision helper once
const work = join(tmpdir(), "zesto-cutout");
mkdirSync(work, { recursive: true });
const bin = join(work, "cutout");
execFileSync("swiftc", ["-O", "scripts/cutout.swift", "-o", bin], { stdio: ["ignore", "ignore", "inherit"] });

const dbPath = new URL("../db/zesto-menu.json", import.meta.url);
const db = JSON.parse(readFileSync(dbPath, "utf8"));
const byKey = new Map(db.items.map((it) => [`${it.category}_${it.order}`, it]));
const logo = sharp("public/logo.png");

const files = readdirSync(IN).filter((f) => /\.(png|jpe?g|webp|heic)$/i.test(f));
let done = 0;
for (const f of files) {
  const key = parse(f).name.toLowerCase();
  const item = byKey.get(key);
  if (!item) {
    console.warn(`skip ${f}: no item with key "${key}"`);
    continue;
  }
  const cut = join(work, `${key}.png`);
  try {
    execFileSync(bin, [join(IN, f), cut], { stdio: ["ignore", "pipe", "pipe"] });
  } catch (e) {
    console.warn(`skip ${f}: background removal failed (${String(e.stdout || e.message).trim()})`);
    continue;
  }

  // Fit the subject into the canvas, bottom-centred (cups stand on the card edge)
  const subject = await sharp(cut).trim({ threshold: 1 }).toBuffer({ resolveWithObject: true });
  // One shared scale relative to the source photo, so a short espresso cup stays smaller than a
  // tall frappe (photos framed alike end up in proportion). Never larger than fits the canvas.
  const srcHeight = (await sharp(join(IN, f)).metadata()).height;
  const shared = (SIZE - PAD) / (FRAME * srcHeight);
  const fit = Math.min((SIZE - PAD * 2) / subject.info.width, (SIZE - PAD) / subject.info.height);
  const scale = Math.min(shared, fit);
  const w = Math.round(subject.info.width * scale);
  const h = Math.round(subject.info.height * scale);
  const left = Math.round((SIZE - w) / 2);
  const top = SIZE - PAD - h;
  const layers = [{ input: await sharp(subject.data).resize(w, h).png().toBuffer(), left, top }];

  const isDessert = item.category === "desserts";
  if (isDessert || addLogo) {
    // Dessert: badge at the lower corner. Drink: logo on the middle of the cup body.
    const d = isDessert ? 110 : Math.round(w * 0.42);
    const cx = isDessert ? left + 64 : SIZE / 2;
    const cy = isDessert ? SIZE - PAD - 64 : top + Math.round(h * 0.58);
    const ring = Buffer.from(`<svg width="${d + 14}" height="${d + 14}"><circle cx="${(d + 14) / 2}" cy="${(d + 14) / 2}" r="${(d + 14) / 2}" fill="#fff"/></svg>`);
    layers.push({ input: ring, left: Math.round(cx - (d + 14) / 2), top: Math.round(cy - (d + 14) / 2) });
    layers.push({ input: await logo.clone().resize(d, d).png().toBuffer(), left: Math.round(cx - d / 2), top: Math.round(cy - d / 2) });
  }

  const png = await sharp({ create: { width: SIZE, height: SIZE, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite(layers)
    .png({ compressionLevel: 9 })
    .toBuffer();
  writeFileSync(join(OUT, `${key}.png`), png);

  // Content hash in the path so browsers and the image CDN never serve a stale copy
  item.image = `/items/${key}.png?v=${createHash("sha1").update(png).digest("hex").slice(0, 8)}`;
  item.photo = true; // keep make-cups.mjs from overwriting this one
  done++;
  console.log(`✓ ${key}  ${item.name_en}`);
}

writeFileSync(dbPath, JSON.stringify(db, null, 2) + "\n");
console.log(`\n${done}/${files.length} images imported into ${OUT}/. Run "npm run seed:db" to load them.`);
