import config from "../site.config.json" with { type: "json" };

const envBase = typeof process !== "undefined" && process.env ? process.env.SITE_BASE : undefined;
export const DEFAULT_BASE = (envBase ?? config.base).replace(/\/$/, "");

const TABS = ["home", "tzvi", "rachel", "tree", "timeline", "map", "sources"];

export function siteBase() {
  if (typeof document !== "undefined") {
    const meta = document.querySelector('meta[name="site-base"]');
    if (meta) return (meta.getAttribute("content") || "").replace(/\/$/, "");
  }
  return DEFAULT_BASE;
}

export function parsePath(pathname) {
  const base = siteBase();
  let path = pathname || "/";
  if (base && path.startsWith(base)) path = path.slice(base.length);
  path = path.replace(/\/index\.html$/, "").replace(/\/+$/, "");
  const parts = path.split("/").filter(Boolean);
  let index = 0;
  let lang = "en";
  let explicit = false;
  if (parts[0] === "en" || parts[0] === "he") {
    lang = parts[0];
    explicit = true;
    index = 1;
  }
  const tab = TABS.includes(parts[index]) ? parts[index] : "home";
  if (TABS.includes(parts[index])) index += 1;
  const sub = parts[index] || "";
  const route = { lang, explicit, tab, tz: "life", ra: "about", so: "records" };
  if (tab === "tzvi" && ["life", "words", "family"].includes(sub)) route.tz = sub;
  if (tab === "rachel" && ["about", "family", "town"].includes(sub)) route.ra = sub;
  if (tab === "sources" && ["records", "docs", "differ", "todo", "versions"].includes(sub)) route.so = sub;
  return route;
}

export function buildPath(route, hash) {
  const base = siteBase();
  let path = `${base}/${route.lang}`;
  if (route.tab && route.tab !== "home") path += `/${route.tab}`;
  if (route.tab === "tzvi" && route.tz && route.tz !== "life") path += `/${route.tz}`;
  if (route.tab === "rachel" && route.ra && route.ra !== "about") path += `/${route.ra}`;
  if (route.tab === "sources" && route.so && route.so !== "records") path += `/${route.so}`;
  const id = String(hash || "").replace(/^#/, "");
  return `${path}/` + (id ? `#${id}` : "");
}

export function currentHash() {
  if (typeof window === "undefined") return "";
  return decodeURIComponent((window.location.hash || "").replace(/^#/, ""));
}

export function pathWithHash(pathname, hash) {
  const path = pathname.endsWith("/") ? pathname : `${pathname}/`;
  const id = String(hash || "").replace(/^#/, "");
  return path + (id ? `#${id}` : "");
}

export function routeTitle(route, he) {
  const names = {
    home: ["Home", "בית"],
    tzvi: ["Tzvi", "צבי"],
    rachel: ["Rachel", "רחל"],
    tree: ["Family tree", "עץ המשפחה"],
    timeline: ["Timeline", "ציר הזמן"],
    map: ["Map", "מפה"],
    sources: ["Documents & sources", "מסמכים ומקורות"],
  };
  const pair = names[route.tab] || names.home;
  const family = he ? "משפחת גולדבלום" : "The Goldblum family";
  return `${pair[he ? 1 : 0]} · ${family}`;
}
