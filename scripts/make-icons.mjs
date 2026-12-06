// Rasterize the extension icon into the sizes WXT expects.
// In: assets/icon.png. Out: public/icon/*.png at 16/32/48/96/128.
// Run: pnpm icons (only when the source icon changes).
import { mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const source = join(root, "assets", "icon.png");
const outDir = join(root, "public", "icon");

mkdirSync(outDir, { recursive: true });

const sizes = [16, 32, 48, 96, 128];

for (const size of sizes) {
  await sharp(source)
    .resize(size, size, {
      fit: "contain",
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .png({ compressionLevel: 9, adaptiveFiltering: true })
    .toFile(join(outDir, `${size}.png`));

  console.log(`icon/${size}.png`);
}
