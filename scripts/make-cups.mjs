// Renders a transparent Zesto product image for every item in db/zesto-menu.json
// (cups for drinks, cut-outs for desserts) and stamps the Zesto logo on each one.
//
// Run:  node scripts/make-cups.mjs            → public/items/<category>_<order>.png
//
// Each item's `style` block picks a template and its colours:
//   { "t": "paper"|"espresso"|"iced"|"frappe"|"refresher"|"cake"|"datecake"|"cookie"|"donut"|"brownie", ...options }
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
import sharp from "sharp";

const S = 600; // canvas size
const OUT = "public/items";
const PURPLE = "#4F1BC2";
const DB = new URL("../db/zesto-menu.json", import.meta.url);
const db = JSON.parse(readFileSync(DB, "utf8"));
const { items } = db;
/** Image path with a content hash, so browsers and the image CDN never serve a stale copy. */
const versioned = (key, buf) => `/items/${key}.png?v=${createHash("sha1").update(buf).digest("hex").slice(0, 8)}`;
mkdirSync(OUT, { recursive: true });

/* ── helpers ─────────────────────────────────────────── */
function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) =>
    Math.max(0, Math.min(255, Math.round(amt >= 0 ? v + (255 - v) * amt : v * (1 + amt))))
  );
  return "#" + c.map((v) => v.toString(16).padStart(2, "0")).join("");
}
function rng(seedStr) {
  let s = [...seedStr].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, 7);
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}
const shadow = (cx = 300, cy = 572, rx = 150) =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="16" fill="#1A1523" opacity="0.18" filter="url(#blur)"/>`;
const defs = (extra = "") => `<defs>
  <filter id="blur" x="-30%" y="-200%" width="160%" height="500%"><feGaussianBlur stdDeviation="8"/></filter>
  ${extra}</defs>`;
const svg = (body, extraDefs = "") =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}" viewBox="0 0 ${S} ${S}">${defs(extraDefs)}${body}</svg>`;
/** White ring behind the logo; the logo PNG itself is composited afterwards. */
const ring = (cx, cy, d) => `<circle cx="${cx}" cy="${cy}" r="${d / 2 + 7}" fill="#fff"/>`;

function sprinkles(r, n, x0, x1, y0, y1, colors, w = 10, h = 4) {
  let out = "";
  for (let i = 0; i < n; i++) {
    const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0), a = Math.round(r() * 180);
    out += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w}" height="${h}" rx="${h / 2}" fill="${colors[i % colors.length]}" transform="rotate(${a} ${x.toFixed(1)} ${y.toFixed(1)})"/>`;
  }
  return out;
}
function cream(cy, color = "#FFF9F1") {
  const edge = shade(color, -0.1);
  return `
    <ellipse cx="300" cy="${cy}" rx="128" ry="32" fill="${color}" stroke="${edge}" stroke-width="3"/>
    <ellipse cx="300" cy="${cy - 32}" rx="102" ry="30" fill="${color}" stroke="${edge}" stroke-width="3"/>
    <ellipse cx="300" cy="${cy - 60}" rx="72" ry="26" fill="${color}" stroke="${edge}" stroke-width="3"/>
    <path d="M262,${cy - 74} Q300,${cy - 130} 318,${cy - 96} Q330,${cy - 78} 338,${cy - 74} Z" fill="${color}" stroke="${edge}" stroke-width="3"/>`;
}
function drizzle(cy, color) {
  return `<path d="M200,${cy - 6} L240,${cy - 40} L262,${cy + 2} L292,${cy - 64} L318,${cy - 4} L344,${cy - 58} L370,${cy} L398,${cy - 30}"
    fill="none" stroke="${color}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`;
}
function toppings(o, cy, r) {
  let t = "";
  if (o.drizzle) t += drizzle(cy - 20, o.drizzle);
  if (o.sprinkle) t += sprinkles(r, 22, 205, 395, cy - 115, cy - 5, [o.sprinkle, shade(o.sprinkle, -0.25)], 8, 4);
  if (o.biscuit)
    t += `<g transform="rotate(-18 330 ${cy - 120})"><rect x="290" y="${cy - 150}" width="88" height="58" rx="8" fill="#B8733A" stroke="#8E5527" stroke-width="3"/>
      ${[0, 1, 2].map((i) => `<circle cx="${308 + i * 26}" cy="${cy - 121}" r="5" fill="#8E5527"/>`).join("")}</g>`;
  if (o.crumbs) t += sprinkles(r, 26, 210, 390, cy - 110, cy - 10, [o.crumbs, shade(o.crumbs, 0.3)], 12, 9);
  return t;
}

/* ── drink templates ─────────────────────────────────── */
function paper(o, r) {
  const c = o.cup || PURPLE;
  const grad = `<linearGradient id="cup" x1="0" x2="1"><stop offset="0" stop-color="${shade(c, 0.18)}"/>
    <stop offset="0.45" stop-color="${c}"/><stop offset="1" stop-color="${shade(c, -0.3)}"/></linearGradient>`;
  const body = `<path d="M175,200 L425,200 L398,548 Q396,560 384,560 L216,560 Q204,560 202,548 Z" fill="url(#cup)"/>
    <path d="M178,236 L422,236 L419,262 L181,262 Z" fill="#FFC800"/>`;
  let top = "";
  if (o.top === "lid") {
    top = `<path d="M186,182 L203,138 Q300,120 397,138 L414,182 Z" fill="#FFFFFF" stroke="#E2DEEA" stroke-width="3"/>
      <rect x="160" y="176" width="280" height="30" rx="12" fill="#F6F4FA" stroke="#E2DEEA" stroke-width="3"/>
      <ellipse cx="300" cy="136" rx="22" ry="6" fill="#D9D4E3"/>`;
  } else {
    const surface = o.top === "choc" ? "#4A2A1A" : o.surface || "#C79B6A";
    top = `<rect x="166" y="188" width="268" height="20" rx="10" fill="#F6F4FA" stroke="#E2DEEA" stroke-width="3"/>
      <ellipse cx="300" cy="196" rx="124" ry="16" fill="${surface}"/>`;
    if (o.top === "foam")
      top += `<path d="M300,206 C276,186 276,182 290,180 C296,180 300,186 300,188 C300,186 304,180 310,180 C324,182 324,186 300,206 Z" fill="#F7EBDD"/>`;
    if (o.top === "choc") top += `<ellipse cx="300" cy="196" rx="96" ry="10" fill="#6B3E26"/>`;
    if (o.top === "cream") top += cream(196) + toppings(o, 196, r);
  }
  return { svg: svg(shadow() + body + top, grad), logo: { x: 300, y: 400, d: 128 } };
}

function espresso(o) {
  const grad = `<linearGradient id="cer" x1="0" x2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="0.6" stop-color="#F4F2F7"/><stop offset="1" stop-color="#D9D5E0"/></linearGradient>
    <radialGradient id="crema" cx="0.45" cy="0.4" r="0.7"><stop offset="0" stop-color="#D49A5E"/><stop offset="1" stop-color="#7A4824"/></radialGradient>`;
  const body = `
    <ellipse cx="300" cy="512" rx="232" ry="42" fill="url(#cer)" stroke="#DCD8E3" stroke-width="3"/>
    <ellipse cx="300" cy="506" rx="150" ry="22" fill="#ECE9F1"/>
    <path d="M430,330 C510,330 515,440 420,446" fill="none" stroke="url(#cer)" stroke-width="26" stroke-linecap="round"/>
    <path d="M430,330 C510,330 515,440 420,446" fill="none" stroke="#DCD8E3" stroke-width="3"/>
    <path d="M160,300 L440,300 Q436,450 340,496 L260,496 Q164,450 160,300 Z" fill="url(#cer)" stroke="#DCD8E3" stroke-width="3"/>
    <ellipse cx="300" cy="300" rx="140" ry="24" fill="#EDEAF2" stroke="#DCD8E3" stroke-width="3"/>
    <ellipse cx="300" cy="302" rx="124" ry="18" fill="url(#crema)"/>`;
  return { svg: svg(shadow(300, 556, 200) + body, grad), logo: { x: 300, y: 395, d: 96 } };
}

function clearCup(o, r, { dome = false, lid = true, wall = null, liquidTop = 215 } = {}) {
  const cupPath = "M160,185 L440,185 L405,560 Q403,572 390,572 L210,572 Q197,572 195,560 Z";
  const layers = o.layers || ["#C08A5B", "#6B3F22"];
  const stops = layers.map((col, i) => `<stop offset="${(i / (layers.length - 1)).toFixed(2)}" stop-color="${col}"/>`).join("");
  const extra = `<clipPath id="cupclip"><path d="${cupPath}"/></clipPath>
    <linearGradient id="liq" x1="0" y1="0" x2="0" y2="1">${stops}</linearGradient>`;
  let inside = `<rect x="150" y="${liquidTop}" width="300" height="370" fill="url(#liq)"/>`;
  if (wall)
    inside += [0, 1, 2, 3].map((i) =>
      `<path d="M${185 + i * 70},${liquidTop + 10} q 18,60 -6,120 t 10,140 t -8,110" fill="none" stroke="${wall}" stroke-width="10" stroke-linecap="round" opacity="0.9"/>`).join("");
  if (o.ice)
    inside += [[200, 222, -8], [262, 236, 10], [330, 220, -4], [384, 240, 12], [236, 290, 6], [350, 296, -10]]
      .map(([x, y, a]) => `<rect x="${x}" y="${y}" width="50" height="46" rx="10" fill="#FFFFFF" opacity="0.45" stroke="#FFFFFF" stroke-opacity="0.8" stroke-width="2" transform="rotate(${a} ${x + 25} ${y + 23})"/>`).join("");
  let g = shadow();
  // straw goes behind the lid
  if (o.straw) g += `<rect x="318" y="${dome ? 20 : 40}" width="20" height="240" rx="6" fill="${o.straw}" transform="rotate(10 328 160)"/>`;
  g += `<g clip-path="url(#cupclip)">${inside}<rect x="150" y="175" width="300" height="410" fill="#FFFFFF" opacity="0.08"/></g>
    <path d="${cupPath}" fill="none" stroke="#8C84A0" stroke-opacity="0.35" stroke-width="4"/>
    <path d="M182,205 L210,545" stroke="#FFFFFF" stroke-width="12" stroke-linecap="round" opacity="0.35"/>`;
  if (dome) {
    g += cream(182, o.creamColor || "#FFF9F1") + toppings(o, 182, r);
    g += `<path d="M150,186 Q300,30 450,186 Z" fill="#FFFFFF" fill-opacity="0.22" stroke="#8C84A0" stroke-opacity="0.35" stroke-width="4"/>
      <rect x="146" y="176" width="308" height="20" rx="9" fill="#FFFFFF" fill-opacity="0.75" stroke="#8C84A0" stroke-opacity="0.35" stroke-width="3"/>`;
  } else if (lid) {
    g += `<ellipse cx="300" cy="186" rx="152" ry="18" fill="#FFFFFF" fill-opacity="0.7" stroke="#8C84A0" stroke-opacity="0.35" stroke-width="3"/>`;
  } else {
    g += `<ellipse cx="300" cy="186" rx="140" ry="12" fill="none" stroke="#8C84A0" stroke-opacity="0.35" stroke-width="3"/>`;
  }
  if (o.lemon)
    g += `<g transform="translate(392 178)"><circle r="54" fill="#F5D33A" stroke="#E2B416" stroke-width="5"/><circle r="44" fill="#FBEA8A"/>
      ${[0, 45, 90, 135].map((a) => `<line x1="-44" y1="0" x2="44" y2="0" stroke="#F5D33A" stroke-width="3" transform="rotate(${a})"/>`).join("")}</g>`;
  if (o.mint)
    g += `<ellipse cx="226" cy="170" rx="34" ry="16" fill="#3FA34D" transform="rotate(-30 226 170)"/><ellipse cx="258" cy="156" rx="30" ry="14" fill="#56BC62" transform="rotate(20 258 156)"/>`;
  return { svg: svg(g, extra), logo: { x: 300, y: 410, d: 120 } };
}

/* ── dessert templates ───────────────────────────────── */
const plate = `<ellipse cx="300" cy="500" rx="250" ry="56" fill="#FFFFFF" stroke="#E3DFEC" stroke-width="4"/><ellipse cx="300" cy="494" rx="180" ry="34" fill="#F5F3F9"/>`;
function cake(o, r) {
  const sponge = o.sponge || "#7A4A2A", fill = o.filling || "#F3E2C8", top = o.frosting || "#4A2A1A";
  let g = shadow(300, 556, 230) + plate;
  g += `<path d="M120,330 L400,300 L480,330 L480,470 L120,470 Z" fill="${shade(sponge, -0.15)}"/>
    <rect x="120" y="330" width="360" height="140" fill="${sponge}"/>
    <rect x="120" y="372" width="360" height="16" fill="${fill}"/><rect x="120" y="420" width="360" height="16" fill="${fill}"/>
    <path d="M120,330 L400,276 L480,330 Z" fill="${top}"/>
    ${[150, 210, 270, 330, 390, 450].map((x, i) => `<path d="M${x - 18},330 q 18,${26 + (i % 2) * 14} 36,0" fill="${top}"/>`).join("")}`;
  if (o.deco === "ginger")
    g += `<g transform="translate(330 262) rotate(-10)"><circle cx="0" cy="-28" r="18" fill="#C67A3C"/><rect x="-20" y="-12" width="40" height="46" rx="14" fill="#C67A3C"/>
      <rect x="-42" y="-6" width="84" height="16" rx="8" fill="#C67A3C"/><path d="M-12,-30 h6 M6,-30 h6" stroke="#fff" stroke-width="3"/></g>`;
  if (o.deco === "choc") g += sprinkles(r, 18, 180, 440, 290, 320, ["#2A160C", "#6B3E26"], 12, 6);
  return { svg: svg(g), logo: { x: 112, y: 470, d: 104 } };
}
function datecake(o, r) {
  let g = shadow(300, 556, 230) + plate;
  g += `<path d="M120,470 Q120,230 300,226 Q480,230 480,470 Z" fill="#6E3F22"/>
    <path d="M140,460 Q140,250 300,246 Q460,250 460,460 Z" fill="#7D4A28"/>
    ${sprinkles(r, 40, 160, 440, 280, 440, ["#5A3118", "#9A6338"], 14, 8)}
    ${[[250, 238, -20], [300, 228, 0], [350, 240, 20]].map(([x, y, a]) => `<ellipse cx="${x}" cy="${y}" rx="30" ry="16" fill="#3E1F10" transform="rotate(${a} ${x} ${y})"/>`).join("")}
    ${[[280, 214], [326, 216]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="12" ry="8" fill="#E8D3A8"/>`).join("")}`;
  return { svg: svg(g), logo: { x: 112, y: 470, d: 104 } };
}
function cookie(o, r) {
  let g = shadow(300, 548, 200);
  for (const [cx, cy, rr, rot] of [[250, 380, 150, -6], [360, 330, 150, 8]]) {
    g += `<g transform="rotate(${rot} ${cx} ${cy})"><circle cx="${cx}" cy="${cy}" r="${rr}" fill="#B9773E"/><circle cx="${cx}" cy="${cy}" r="${rr - 12}" fill="#D9A066"/>
      ${sprinkles(r, 14, cx - rr + 30, cx + rr - 40, cy - rr + 30, cy + rr - 40, ["#3B2010", "#5A3118"], 22, 16)}</g>`;
  }
  return { svg: svg(g), logo: { x: 112, y: 470, d: 104 } };
}
function donut(o, r) {
  const icing = o.icing || "#5A3118";
  let g = shadow(300, 556, 210);
  g += `<path d="M300,140 a180,180 0 1,0 0.1,0 Z M300,268 a52,52 0 1,1 -0.1,0 Z" fill="#D59A5E" fill-rule="evenodd"/>
    <path d="M300,160 C380,150 470,220 462,300 C470,330 450,350 466,380 C440,460 360,480 300,470 C240,486 150,450 140,380 C150,350 128,330 140,300 C134,220 220,150 300,160 Z M300,262 a58,58 0 1,1 -0.1,0 Z" fill="${icing}" fill-rule="evenodd"/>
    ${sprinkles(r, 46, 170, 430, 180, 440, ["#FFC800", "#FFFFFF", "#7E4DE0", "#FF6B8B", "#3EC6A8"], 14, 6)}
    <circle cx="300" cy="320" r="60" fill="#FFFFFF" opacity="0"/>`;
  return { svg: svg(g), logo: { x: 112, y: 470, d: 104 } };
}
function brownie(o, r) {
  let g = shadow(300, 556, 230) + plate;
  g += `<path d="M130,300 L380,270 L470,310 L470,450 L220,480 L130,440 Z" fill="#3E2314"/>
    <path d="M130,300 L380,270 L470,310 L220,340 Z" fill="#5A3420"/>
    <path d="M220,340 L470,310 L470,450 L220,480 Z" fill="#4A2A18"/>
    ${sprinkles(r, 16, 170, 430, 280, 330, ["#2A160C", "#7A4A2A"], 18, 12)}
    ${sprinkles(r, 10, 240, 450, 360, 450, ["#2A160C"], 14, 10)}`;
  return { svg: svg(g), logo: { x: 112, y: 470, d: 104 } };
}

const TEMPLATES = {
  paper,
  espresso,
  iced: (o, r) => clearCup({ ice: true, straw: o.straw ?? PURPLE, ...o }, r, { lid: true }),
  frappe: (o, r) => clearCup({ straw: o.straw ?? PURPLE, ...o }, r, { dome: true, wall: o.drizzle, liquidTop: 200 }),
  refresher: (o, r) => clearCup({ ice: true, straw: o.straw ?? "#FFC800", lemon: true, mint: true, ...o }, r, { lid: false, liquidTop: 230 }),
  cake,
  datecake,
  cookie,
  donut,
  brownie,
};

/* ── render ──────────────────────────────────────────── */
const logoPng = sharp("public/logo.png");
let count = 0;
for (const it of items) {
  if (!it.style || it.photo) continue; // photo = real image imported by import-cups.mjs
  const key = `${it.category}_${it.order}`;
  const tpl = TEMPLATES[it.style.t];
  if (!tpl) throw new Error(`Unknown template "${it.style.t}" for ${key}`);
  const { svg: markup, logo } = tpl(it.style, rng(key));
  // white ring under the logo, then the logo itself
  const withRing = markup.replace("</svg>", `${ring(logo.x, logo.y, logo.d)}</svg>`);
  const logoBuf = await logoPng.clone().resize(logo.d, logo.d).png().toBuffer();
  const png = await sharp(Buffer.from(withRing))
    .composite([{ input: logoBuf, left: Math.round(logo.x - logo.d / 2), top: Math.round(logo.y - logo.d / 2) }])
    .png({ compressionLevel: 9 })
    .toBuffer();
  writeFileSync(`${OUT}/${key}.png`, png);
  it.image = versioned(key, png);
  count++;
}
writeFileSync(DB, JSON.stringify(db, null, 2) + "\n");
console.log(`${count} item images written to ${OUT}/ (run "npm run seed:db" to load new paths)`);
