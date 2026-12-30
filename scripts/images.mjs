import sharp from "sharp";
import { existsSync } from "node:fs";
import { imageWidths } from "../src/components/imageWidths.mjs";
import { mkdir, readdir } from "node:fs/promises";

const source = "docs/design/handoff/images";
await mkdir("public/projects", { recursive: true });
for (const file of await readdir(source)) {
  if (!file.endsWith(".png")) continue;
  const image = sharp(`${source}/${file}`);
  const { width } = await image.metadata();
  for (const size of imageWidths(width)) {
    await image.clone().resize(size).webp({ quality: 92 })
      .toFile(`public/projects/${file.slice(0,-4)}-${size}.webp`);
  }
}

const portrait = "assets/photo.jpg";
if (existsSync(portrait)) {
  // Largest desktop frame is 8 by 9.5 rem at the 140% root cap.
  // Apply EXIF orientation before Sharp strips metadata on output.
  for (const density of [1, 2, 3]) {
    await sharp(portrait).autoOrient()
      .resize(Math.ceil(128 * 1.4 * density), Math.ceil(152 * 1.4 * density), { fit: "cover" })
      .webp({ quality: 92 }).toFile(`public/photo-${density}x.webp`);
  }
}
