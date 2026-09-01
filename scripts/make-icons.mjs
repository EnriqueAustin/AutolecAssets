/**
 * Generates the PWA / touch icon set from the Autolec logo.
 *
 * The site previously pointed every icon slot at one 806x683 non-square PNG, so
 * the Android install prompt and iOS home-screen icon were both wrong. Run with:
 *   node scripts/make-icons.mjs
 *
 * Output is committed to public/ — this is a one-off, not part of the build.
 */
import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";

const SOURCE = "src/assets/autolec/autolec-assets-icon.png";
const OUT = "public";

// Brand white; the logo is transparent and needs a ground on a home screen.
const BACKGROUND = { r: 255, g: 255, b: 255, alpha: 1 };

/** Square icons: the logo centred on a white ground, with a little breathing room. */
const SQUARE = [
  { file: "icon-192.png", size: 192, padding: 0.10 },
  { file: "icon-512.png", size: 512, padding: 0.10 },
  { file: "apple-touch-icon.png", size: 180, padding: 0.10 },
  // Maskable icons get cropped to a circle on Android, so the logo needs to sit
  // well inside the "safe zone" — roughly the middle 80% of the canvas.
  { file: "icon-maskable-512.png", size: 512, padding: 0.22 },
];

for (const { file, size, padding } of SQUARE) {
  const inner = Math.round(size * (1 - padding * 2));

  const logo = await sharp(SOURCE)
    .resize(inner, inner, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .toBuffer();

  const out = await sharp({
    create: { width: size, height: size, channels: 4, background: BACKGROUND },
  })
    .composite([{ input: logo, gravity: "centre" }])
    .png({ compressionLevel: 9 })
    .toBuffer();

  await writeFile(join(OUT, file), out);
  console.log(`  ${file.padEnd(24)} ${size}x${size}  ${(out.length / 1024).toFixed(0)} KB`);
}

// A 32px favicon: the 806x683 original was ~35 KB for a 16px tab slot.
const favicon = await sharp(SOURCE)
  .resize(32, 32, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
  .png({ compressionLevel: 9 })
  .toBuffer();
await writeFile(join(OUT, "favicon-32.png"), favicon);
console.log(`  ${"favicon-32.png".padEnd(24)} 32x32    ${(favicon.length / 1024).toFixed(1)} KB`);
