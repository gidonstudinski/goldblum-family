#!/usr/bin/env python3
"""Make web, thumbnail and original copies, and print a media map as JSON."""

import json
import sys
from pathlib import Path

from PIL import Image

root = Path(sys.argv[1])
dist = Path(sys.argv[2])
base = sys.argv[3].rstrip("/")


def versions(src: Path, dest_dir: Path, url_key: str):
    dest_dir.mkdir(parents=True, exist_ok=True)
    original_name = src.name
    (dest_dir / original_name).write_bytes(src.read_bytes())
    image = Image.open(src).convert("RGB")
    width, height = image.size

    def resized(max_edge):
        scale = min(1.0, max_edge / max(width, height))
        if scale >= 0.999:
            return image.copy(), width, height
        size = (max(1, round(width * scale)), max(1, round(height * scale)))
        return image.resize(size, Image.Resampling.LANCZOS), size[0], size[1]

    large, large_w, large_h = resized(2000)
    thumb, thumb_w, thumb_h = resized(720)
    large.save(dest_dir / "large.jpg", "JPEG", quality=82, optimize=True, progressive=True)
    thumb.save(dest_dir / "thumb.jpg", "JPEG", quality=76, optimize=True, progressive=True)
    folder = f"{base}/media/{url_key}"
    return {
        "thumb": f"{folder}/thumb.jpg",
        "web": f"{folder}/large.jpg",
        "original": f"{folder}/{original_name}",
        "w": large_w,
        "h": large_h,
        "tw": thumb_w,
        "th": thumb_h,
    }


def pair(value, label):
    if not (isinstance(value, list) and len(value) == 2 and all(isinstance(part, str) and part.strip() for part in value)):
        raise SystemExit(f"{label} must be a two-item list of English and Hebrew text")
    return value


media = {}
for path in sorted((root / "images").glob("*")):
    if path.suffix.lower() not in {".jpg", ".jpeg", ".png", ".webp"}:
        continue
    media[path.name] = versions(path, dist / "media" / path.stem, path.stem)

raw = json.loads((root / "family-photos" / "photos.json").read_text(encoding="utf-8"))
if not isinstance(raw, list):
    raise SystemExit("family-photos/photos.json must be a JSON list")

photos = []
for index, item in enumerate(raw):
    if not isinstance(item, dict) or not item.get("src"):
        raise SystemExit(f"photos.json item {index} needs a src file name")
    name = item["src"]
    if Path(name).name != name or name.startswith("."):
        raise SystemExit(f"photos.json src must be a file name in family-photos/, not a path: {name}")
    source = root / "family-photos" / name
    if not source.is_file():
        raise SystemExit(f"Missing photograph: family-photos/{name}")
    alt = pair(item.get("alt"), f"{name} alt")
    caption = pair(item.get("caption", alt), f"{name} caption")
    key = f"family-{source.stem}"
    info = versions(source, dist / "media" / key, key)
    media[f"{key}{source.suffix.lower()}"] = info
    photos.append({
        "src": info["web"],
        "thumb": info["thumb"],
        "original": info["original"],
        "asset": f"{key}{source.suffix.lower()}",
        "alt": alt,
        "caption": caption,
        "w": info["w"],
        "h": info["h"],
    })

out = dist / "family-photos"
out.mkdir(parents=True, exist_ok=True)
(out / "photos.json").write_text(json.dumps(photos, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
json.dump(media, sys.stdout, ensure_ascii=False)
