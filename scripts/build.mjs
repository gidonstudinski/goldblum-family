import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import esbuild from "esbuild";
import config from "../site.config.json" with { type: "json" };

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");
const base = (process.env.SITE_BASE ?? config.base).replace(/\/$/, "");

rmSync(dist, { recursive: true, force: true });
mkdirSync(join(dist, "assets"), { recursive: true });
mkdirSync(join(root, "src/generated"), { recursive: true });

const processed = spawnSync(process.execPath, [join(root, "scripts/process_media.mjs"), root, dist, base], {
  encoding: "utf8",
});
if (processed.status !== 0) {
  process.stderr.write(processed.stderr || "");
  process.stderr.write(processed.stdout || "");
  process.exit(processed.status || 1);
}
const media = JSON.parse(processed.stdout);
writeFileSync(join(root, "src/generated/media.js"), `export const MEDIA = ${JSON.stringify(media, null, 2)};\n`);

const page = readFileSync(join(root, "src/page.tsx"), "utf8");
const missing = [...new Set([...page.matchAll(/asset:([A-Za-z0-9._-]+)/g)].map((match) => match[1]))]
  .filter((name) => !media[name]);
if (missing.length) {
  throw new Error(`These asset: references have no file in images/: ${missing.join(", ")}`);
}

await esbuild.build({
  entryPoints: [join(root, "src/main.jsx")],
  bundle: true,
  format: "esm",
  outfile: join(dist, "assets/app.js"),
  jsx: "automatic",
  minify: true,
  legalComments: "none",
  loader: { ".tsx": "tsx" },
});

await esbuild.build({
  entryPoints: [join(root, "src/styles.css")],
  bundle: true,
  outfile: join(dist, "assets/site.css"),
  minify: true,
  loader: { ".woff": "file", ".woff2": "file", ".png": "file" },
  assetNames: "fonts/[name]-[hash]",
});

await esbuild.build({
  entryPoints: [join(root, "src/ssr.jsx")],
  bundle: true,
  platform: "node",
  format: "esm",
  outfile: join(dist, "server/ssr.js"),
  jsx: "automatic",
  packages: "external",
  loader: { ".tsx": "tsx" },
});

const { render } = await import(pathToFileURL(join(dist, "server/ssr.js")).href);
const favicon = readFileSync(join(root, "public/favicon.svg"));
writeFileSync(join(dist, "favicon.svg"), favicon);

const description = "Gidon's maternal grandparents, Holocaust survivors Tzvi Hirsh (Henek) Goldblum of Lipno and Rachel Goldblum, née Guterman, of Sosnowiec.";

function shell({ lang, html, title, ssr }) {
  const dir = lang === "he" ? "rtl" : "ltr";
  return `<!DOCTYPE html>
<html lang="${lang}" dir="${dir}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="site-base" content="${base}">
<meta name="description" content="${description}">
<title>${title}</title>
<link rel="icon" href="${base}/favicon.svg">
<link rel="stylesheet" href="${base}/assets/site.css">
<script>
(function () {
  var base = ${JSON.stringify(base)};
  var path = location.pathname.replace(/\\/index\\.html$/, "").replace(/\\/+$/, "");
  if (path === base || path === "") {
    try {
      if (localStorage.getItem("goldblum-lang") === "he") location.replace(base + "/he/");
    } catch (e) {}
  }
})();
</script>
</head>
<body>
<div id="root"${ssr ? ' data-ssr="1"' : ""}>${html}</div>
<noscript class="noscript">
  <p>This page needs JavaScript to switch language and to open the records.</p>
  <p dir="rtl" lang="he">הדף צריך JavaScript כדי להחליף שפה ולפתוח את המסמכים.</p>
</noscript>
<script type="module" src="${base}/assets/app.js"></script>
</body>
</html>
`;
}

function writePage(urlPath, html) {
  const parts = urlPath.split("/").filter(Boolean);
  const dir = join(dist, ...parts);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "index.html"), html);
}

const specs = [
  ["home", "life", "about", "records", ""],
  ["tzvi", "life", "about", "records", "tzvi"],
  ["tzvi", "life", "about", "records", "tzvi/life"],
  ["tzvi", "words", "about", "records", "tzvi/words"],
  ["tzvi", "family", "about", "records", "tzvi/family"],
  ["rachel", "life", "about", "records", "rachel"],
  ["rachel", "life", "about", "records", "rachel/about"],
  ["rachel", "life", "family", "records", "rachel/family"],
  ["rachel", "life", "town", "records", "rachel/town"],
  ["tree", "life", "about", "records", "tree"],
  ["timeline", "life", "about", "records", "timeline"],
  ["map", "life", "about", "records", "map"],
  ["sources", "life", "about", "records", "sources"],
  ["sources", "life", "about", "docs", "sources/docs"],
  ["sources", "life", "about", "differ", "sources/differ"],
  ["sources", "life", "about", "todo", "sources/todo"],
  ["sources", "life", "about", "versions", "sources/versions"],
];

const titles = {
  home: ["Home", "בית"],
  tzvi: ["Tzvi", "צבי"],
  rachel: ["Rachel", "רחל"],
  tree: ["Family tree", "עץ המשפחה"],
  timeline: ["Timeline", "ציר הזמן"],
  map: ["Map", "מפה"],
  sources: ["Documents & sources", "מסמכים ומקורות"],
};

for (const lang of ["en", "he"]) {
  for (const [tab, tz, ra, so, path] of specs) {
    const route = { lang, explicit: true, tab, tz, ra, so };
    const html = render(route);
    const pair = titles[tab];
    const title = `${pair[lang === "he" ? 1 : 0]} · ${lang === "he" ? "משפחת גולדבלום" : "The Goldblum family"}`;
    const file = shell({ lang, html, title, ssr: true });
    writePage(`${lang}/${path}`, file);
    if (lang === "en" && path === "") writeFileSync(join(dist, "index.html"), file);
  }
}

writeFileSync(join(dist, "404.html"), shell({
  lang: "en",
  html: "",
  title: "The Goldblum family",
  ssr: false,
}));

const enHome = readFileSync(join(dist, "en/index.html"), "utf8");
const heHome = readFileSync(join(dist, "he/index.html"), "utf8");
const enTimeline = readFileSync(join(dist, "en/timeline/index.html"), "utf8");
const heDocs = readFileSync(join(dist, "he/sources/docs/index.html"), "utf8");
const checks = [
  [enHome.includes("Tzvi Hirsh (Henek) Goldblum"), "English home names Tzvi"],
  [heHome.includes("צבי הירש (הנק) גולדבלום"), "Hebrew home names Tzvi"],
  [heHome.includes('dir="rtl"') || heHome.includes("dir=rtl") || heHome.includes('lang="he"'), "Hebrew page is marked Hebrew"],
  [enTimeline.includes("Showing 52 of 52"), "Timeline has 52 events"],
  [heDocs.includes("כרטיס פיקוח הדואר"), "Hebrew documents include the mail-control card"],
  [enHome.includes("asset:") === false, "Rendered HTML does not leave asset: paths"],
];
const failed = checks.filter((item) => !item[0]);
if (failed.length) {
  throw new Error(`Build checks failed: ${failed.map((item) => item[1]).join("; ")}`);
}

const photoCount = JSON.parse(readFileSync(join(dist, "family-photos/photos.json"), "utf8")).length;
console.log(`Built ${Object.keys(media).length} images, ${photoCount} family photos, base ${base}`);
