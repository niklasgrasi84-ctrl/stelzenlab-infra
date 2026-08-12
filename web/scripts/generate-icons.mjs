// Regenerates the branded PWA icon set from a single SVG source.
// Run with: node scripts/generate-icons.mjs
import { mkdir, writeFile } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const __dirname = dirname(fileURLToPath(import.meta.url));
const outDir = join(__dirname, "..", "public", "icons");

const ACCENT = "#FF5A1F";
const INK = "#0A0A0A";

function markSvg({ size, radius, padded = false }) {
  const pad = padded ? size * 0.16 : 0;
  const inner = size - pad * 2;
  return `
  <svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
    <rect width="${size}" height="${size}" rx="${radius}" fill="${ACCENT}" />
    <text
      x="50%" y="50%"
      text-anchor="middle"
      dominant-baseline="central"
      font-family="Arial, Helvetica, sans-serif"
      font-weight="700"
      font-size="${inner * 0.46}"
      fill="${INK}"
    >SL</text>
  </svg>`;
}

const targets = [
  { file: "icon-32.png", size: 32, radius: 7 },
  { file: "icon-192.png", size: 192, radius: 40 },
  { file: "icon-512.png", size: 512, radius: 104 },
  { file: "icon-maskable-512.png", size: 512, radius: 0, padded: true },
  { file: "apple-touch-icon.png", size: 180, radius: 40 },
];

await mkdir(outDir, { recursive: true });

// Scalable source icon, also used directly as a favicon.
await writeFile(join(outDir, "icon.svg"), markSvg({ size: 64, radius: 14 }).trim());

for (const t of targets) {
  const svg = markSvg(t);
  await sharp(Buffer.from(svg)).png().toFile(join(outDir, t.file));
  console.log(`generated ${t.file}`);
}

console.log("done.");
