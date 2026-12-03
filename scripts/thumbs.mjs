/**
 * Generates small WebP copies of the images in public/media, so pages can serve a
 * 640px version where a figure is shown small (home page thumbnails, the portrait)
 * and keep the original for full-size views.
 *
 * Runs before every build. Output goes to public/media/_thumbs, which is not committed.
 * If sharp is unavailable the script warns and exits cleanly: the site then simply
 * serves the original images.
 */
import fs from 'node:fs';
import path from 'node:path';

const media = path.join(process.cwd(), 'public', 'media');
const out = path.join(media, '_thumbs');
const WIDTH = 640;
const IMAGE = /\.(webp|png|jpe?g)$/i;

/** The thumbnail file name for a path relative to public/media. Keep in sync with src/lib/content.ts. */
export const thumbName = (relative) => `${relative.replace(/\.[^.]+$/, '').replace(/[\\/]+/g, '--')}-${WIDTH}.webp`;

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return entry.name === '_thumbs' ? [] : walk(full);
    return IMAGE.test(entry.name) ? [full] : [];
  });
}

async function main() {
  if (!fs.existsSync(media)) return;

  let sharp;
  try {
    sharp = (await import('sharp')).default;
  } catch {
    console.warn('thumbs: sharp is not installed, so no thumbnails were generated. The site will serve full-size images.');
    return;
  }

  fs.mkdirSync(out, { recursive: true });
  const wanted = new Set();
  let made = 0;

  for (const file of walk(media)) {
    const target = path.join(out, thumbName(path.relative(media, file)));
    try {
      const { width } = await sharp(file).metadata();
      if (!width || width <= WIDTH * 1.25) continue; // already small enough
      wanted.add(target);
      if (fs.existsSync(target) && fs.statSync(target).mtimeMs >= fs.statSync(file).mtimeMs) continue;
      await sharp(file).rotate().flatten({ background: '#ffffff' }).resize({ width: WIDTH }).webp({ quality: 80 }).toFile(target);
      made++;
    } catch (error) {
      console.warn(`thumbs: skipped ${path.relative(media, file)} (${error.message})`);
    }
  }

  // Remove thumbnails whose source image is gone.
  for (const name of fs.readdirSync(out)) {
    const full = path.join(out, name);
    if (!wanted.has(full)) fs.rmSync(full);
  }

  console.log(`thumbs: ${wanted.size} thumbnail(s) ready, ${made} generated.`);
}

await main();
