export function headerOffset() {
  if (typeof document === "undefined") return 0;
  const header = document.querySelector(".site-header");
  const height = header ? header.getBoundingClientRect().height : 0;
  return Math.ceil(height + 12);
}

export function scrollToId(id, { smooth = false } = {}) {
  if (!id || typeof document === "undefined") return false;
  const node = document.getElementById(id);
  if (!node) return false;
  const top = Math.max(0, window.scrollY + node.getBoundingClientRect().top - headerOffset());
  window.scrollTo({ top, left: 0, behavior: smooth ? "smooth" : "auto" });
  return true;
}

export function scrollToHash(hash, options) {
  const id = String(hash || "").replace(/^#/, "");
  if (!id) {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    return true;
  }
  return scrollToId(id, options);
}

export function scheduleScroll(hash, { smooth = false } = {}) {
  const id = String(hash || "").replace(/^#/, "");
  let cancelled = false;
  const run = () => {
    if (cancelled) return;
    if (!id) {
      window.scrollTo({ top: 0, left: 0, behavior: "auto" });
      return;
    }
    scrollToId(id, { smooth });
  };
  run();
  const timers = [40, 120, 280, 560].map((ms) => window.setTimeout(run, ms));
  const frame = window.requestAnimationFrame(run);
  return () => {
    cancelled = true;
    timers.forEach((timer) => window.clearTimeout(timer));
    window.cancelAnimationFrame(frame);
  };
}

export function isModifiedClick(event) {
  return event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0;
}

export function internalUrl(href) {
  if (!href || typeof window === "undefined") return null;
  let url;
  try {
    url = new URL(href, window.location.href);
  } catch (e) {
    return null;
  }
  if (url.origin !== window.location.origin) return null;
  if (url.protocol !== "http:" && url.protocol !== "https:") return null;
  return url;
}
