import { copyFileSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, extname, join } from "node:path";
import sharp from "sharp";

const root = process.argv[2];
const dist = process.argv[3];
const base = String(process.argv[4] || "").replace(/\/$/, "");

async function versions(src, destDir, urlKey) {
  mkdirSync(destDir, { recursive: true });
  const originalName = basename(src);
  copyFileSync(src, join(destDir, originalName));
  const image = sharp(src).toColourspace("srgb");
  const meta = await image.metadata();
  const width = meta.width || 1;
  const height = meta.height || 1;

  async function resized(maxEdge) {
    const scale = Math.min(1, maxEdge / Math.max(width, height));
    if (scale >= 0.999) return { width, height, pipeline: sharp(src).toColourspace("srgb") };
    const nextW = Math.max(1, Math.round(width * scale));
    const nextH = Math.max(1, Math.round(height * scale));
    return {
      width: nextW,
      height: nextH,
      pipeline: sharp(src).toColourspace("srgb").resize(nextW, nextH, { fit: "fill" }),
    };
  }

  const large = await resized(2000);
  const thumb = await resized(720);
  await large.pipeline.jpeg({ quality: 82, progressive: true, mozjpeg: true }).toFile(join(destDir, "large.jpg"));
  await thumb.pipeline.jpeg({ quality: 76, progressive: true, mozjpeg: true }).toFile(join(destDir, "thumb.jpg"));
  const folder = `${base}/media/${urlKey}`;
  return {
    thumb: `${folder}/thumb.jpg`,
    web: `${folder}/large.jpg`,
    original: `${folder}/${originalName}`,
    w: large.width,
    h: large.height,
    tw: thumb.width,
    th: thumb.height,
  };
}

function pair(value, label) {
  if (!(Array.isArray(value) && value.length === 2 && value.every((part) => typeof part === "string" && part.trim()))) {
    throw new Error(`${label} must be a two-item list of English and Hebrew text`);
  }
  return value;
}

const media = {};
const imageDir = join(root, "images");
for (const name of readdirSync(imageDir).sort()) {
  const ext = extname(name).toLowerCase();
  if (![".jpg", ".jpeg", ".png", ".webp"].includes(ext)) continue;
  media[name] = await versions(join(imageDir, name), join(dist, "media", name.slice(0, -ext.length)), name.slice(0, -ext.length));
}

const raw = JSON.parse(readFileSync(join(root, "family-photos", "photos.json"), "utf8"));
if (!Array.isArray(raw)) throw new Error("family-photos/photos.json must be a JSON list");

const photos = [];
for (const [index, item] of raw.entries()) {
  if (!item || typeof item !== "object" || !item.src) throw new Error(`photos.json item ${index} needs a src file name`);
  const name = item.src;
  if (basename(name) !== name || name.startsWith(".")) {
    throw new Error(`photos.json src must be a file name in family-photos/, not a path: ${name}`);
  }
  const source = join(root, "family-photos", name);
  const alt = pair(item.alt, `${name} alt`);
  const caption = pair(item.caption ?? alt, `${name} caption`);
  const key = `family-${basename(name, extname(name))}`;
  const info = await versions(source, join(dist, "media", key), key);
  media[`${key}${extname(name).toLowerCase()}`] = info;
  photos.push({
    src: info.web,
    thumb: info.thumb,
    original: info.original,
    asset: `${key}${extname(name).toLowerCase()}`,
    alt,
    caption,
    w: info.w,
    h: info.h,
  });
}

mkdirSync(join(dist, "family-photos"), { recursive: true });
writeFileSync(join(dist, "family-photos", "photos.json"), `${JSON.stringify(photos, null, 2)}\n`);
process.stdout.write(JSON.stringify(media));
